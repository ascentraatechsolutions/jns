import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { db } from './db.js'

const derive = promisify(scrypt)
const COOKIE = 'jns_admin'
const HOURS = 8

export async function hashPassword(password) {
  const salt = randomBytes(16)
  const key = await derive(password, salt, 64)
  return `${salt.toString('hex')}:${key.toString('hex')}`
}

async function verifyPassword(password, stored) {
  const [salt, key] = stored.split(':')
  const expected = Buffer.from(key, 'hex')
  const actual = await derive(password, Buffer.from(salt, 'hex'), expected.length)
  return timingSafeEqual(actual, expected)
}

function sign(payload) {
  const secret = process.env.SESSION_SECRET
  if (!secret || secret.length < 32) throw new Error('SESSION_SECRET is missing. Run "npm run db:setup".')
  return createHmac('sha256', secret).update(payload).digest('base64url')
}

/** Changes with the password, so a new one signs out every other session. */
const stamp = (passwordHash) => sign(passwordHash).slice(0, 16)

const findAdmin = async (email) => (await db().execute('SELECT email, password_hash FROM admins WHERE email = ?', [email]))[0][0]

function readSession(req) {
  const token = req.headers.cookie?.split('; ').find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1)
  if (!token) return null
  const [payload, signature = ''] = token.split('.')
  const expected = Buffer.from(sign(payload))
  const given = Buffer.from(signature)
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null
  const session = JSON.parse(Buffer.from(payload, 'base64url').toString())
  return session.exp > Date.now() ? session : null
}

const cookieOptions = () => ({ httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/api' })

// Slows password guessing: five failures per address in a quarter of an hour.
const failures = new Map()
const WINDOW = 15 * 60 * 1000

export async function login(req, res) {
  const ip = req.socket.remoteAddress
  const record = failures.get(ip)
  if (record && record.count >= 5 && Date.now() - record.since < WINDOW) return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' })

  const email = String(req.body?.email ?? '').trim()
  const password = String(req.body?.password ?? '')
  const admin = await findAdmin(email)
  if (!admin || !(await verifyPassword(password, admin.password_hash))) {
    const fresh = !record || Date.now() - record.since >= WINDOW
    failures.set(ip, fresh ? { count: 1, since: Date.now() } : { ...record, count: record.count + 1 })
    return res.status(401).json({ error: 'Wrong email or password.' })
  }

  failures.delete(ip)
  startSession(res, admin)
  res.json({ email: admin.email })
}

function startSession(res, admin) {
  const payload = Buffer.from(JSON.stringify({ email: admin.email, stamp: stamp(admin.password_hash), exp: Date.now() + HOURS * 3600_000 })).toString('base64url')
  res.cookie(COOKIE, `${payload}.${sign(payload)}`, { ...cookieOptions(), maxAge: HOURS * 3600_000 })
}

export async function changePassword(req, res) {
  const current = String(req.body?.currentPassword ?? '')
  const next = String(req.body?.newPassword ?? '')
  if (next.length < 8 || next.length > 200) return res.status(400).json({ errors: { newPassword: 'Use 8 to 200 characters.' } })
  const admin = await findAdmin(req.admin.email)
  // 400 rather than 401: the session is fine, only the typed password is wrong.
  if (!(await verifyPassword(current, admin.password_hash))) return res.status(400).json({ errors: { currentPassword: 'That is not your current password.' } })
  if (next === current) return res.status(400).json({ errors: { newPassword: 'Choose a password different from the current one.' } })
  const password_hash = await hashPassword(next)
  await db().execute('UPDATE admins SET password_hash = ? WHERE email = ?', [password_hash, admin.email])
  startSession(res, { email: admin.email, password_hash })
  res.status(204).end()
}

export function logout(_req, res) {
  res.clearCookie(COOKIE, cookieOptions())
  res.status(204).end()
}

export async function requireAdmin(req, res, next) {
  const session = readSession(req)
  const admin = session && (await findAdmin(session.email))
  if (!admin || session.stamp !== stamp(admin.password_hash)) return res.status(401).json({ error: 'Please sign in.' })
  req.admin = session
  next()
}
