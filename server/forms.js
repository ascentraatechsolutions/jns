// The public website forms, and the dashboard's list of what was sent.
import { db } from './db.js'
import { sendSubmission } from './mail.js'
import { isEmail, isPhone, isQuantity, resumeError } from '../src/utils/validators.ts'

// [name, label, required, longest]
const FIELDS = {
  contact: [['fullName', 'Full name', true], ['email', 'Email', true], ['phone', 'Phone', true], ['company', 'Company'], ['subject', 'Subject', true], ['message', 'Message', true, 5000]],
  career: [['fullName', 'Full name', true], ['email', 'Email', true], ['phone', 'Phone', true], ['position', 'Position of interest', true], ['experience', 'Experience'], ['message', 'Message', false, 5000]],
  quote: [['product', 'Product', true], ['name', 'Name', true], ['email', 'Email', true], ['qty', 'Quantity', true, 20], ['unit', 'Unit', true, 10], ['comment', 'Comment', false, 5000]],
}

// A resume's first bytes must match its extension.
const SIGNATURES = { pdf: '25504446', doc: 'd0cf11e0', docx: '504b0304' }

// Stops one address filling the inbox: 30 messages in ten minutes.
const recent = new Map()
const tooMany = (ip) => {
  const times = (recent.get(ip) ?? []).filter((t) => Date.now() - t < 10 * 60 * 1000)
  recent.set(ip, [...times, Date.now()])
  return times.length >= 30
}

function readResume(input) {
  const name = String(input?.name ?? '').replace(/[^\w. ()-]/g, '_').slice(-150)
  const bytes = Buffer.from(String(input?.data ?? ''), 'base64')
  const problem = resumeError(input ? { name, size: bytes.length } : null)
  if (problem) return { problem }
  const type = name.split('.').pop().toLowerCase()
  if (bytes.subarray(0, 4).toString('hex') !== SIGNATURES[type]) return { problem: 'That file is not a real PDF, DOC or DOCX document.' }
  return { name, bytes }
}

async function deliver(id) {
  const [[row]] = await db().execute('SELECT * FROM submissions WHERE id = ?', [id])
  if (!row) return null
  const error = await sendSubmission({ ...row, data: typeof row.data === 'string' ? JSON.parse(row.data) : row.data })
  await db().execute('UPDATE submissions SET emailed = ?, email_error = ? WHERE id = ?', [!error, error || null, id])
  return error
}

export async function submitForm(req, res) {
  const fields = FIELDS[req.params.type]
  if (!fields) return res.status(404).json({ error: 'There is no such form.' })
  if (tooMany(req.socket.remoteAddress)) return res.status(429).json({ error: 'Too many messages. Please try again in a few minutes.' })

  const values = {}
  for (const [name, label, required, longest = 300] of fields) {
    const value = String(req.body?.[name] ?? '').trim()
    if (required && !value) return res.status(400).json({ error: `${label} is required.` })
    if (value.length > longest) return res.status(400).json({ error: `${label} is too long.` })
    values[name] = value
  }
  if (!isEmail(values.email)) return res.status(400).json({ error: 'Enter a valid email address.' })
  if (values.phone && !isPhone(values.phone)) return res.status(400).json({ error: 'Enter a valid phone number.' })
  if (req.params.type === 'quote' && !isQuantity(values.qty)) return res.status(400).json({ error: 'Enter a quantity above zero.' })

  let resume
  if (req.params.type === 'career') {
    resume = readResume(req.body?.resume)
    if (resume.problem) return res.status(400).json({ error: resume.problem })
  }

  const data = fields.filter(([name]) => values[name]).map(([name, label]) => [label, values[name]])
  const [result] = await db().execute('INSERT INTO submissions (type, name, email, data, resume_name, resume) VALUES (?, ?, ?, ?, ?, ?)', [req.params.type, values.fullName ?? values.name, values.email, JSON.stringify(data), resume?.name ?? null, resume?.bytes ?? null])
  res.status(201).json({ ok: true })
  // The visitor does not wait for the mail server; the dashboard shows how it went.
  deliver(result.insertId).catch((error) => console.error('[mail]', error.message))
}

export async function listSubmissions(_req, res) {
  const [rows] = await db().query('SELECT id, type, name, email, data, resume_name, is_read, emailed, email_error, created_at FROM submissions ORDER BY id DESC LIMIT 500')
  res.json(rows.map((r) => ({ id: r.id, type: r.type, name: r.name, email: r.email, data: typeof r.data === 'string' ? JSON.parse(r.data) : r.data, resumeName: r.resume_name, read: !!r.is_read, emailed: !!r.emailed, emailError: r.email_error, createdAt: r.created_at })))
}

export async function markRead(req, res) {
  await db().execute('UPDATE submissions SET is_read = TRUE WHERE id = ?', [req.params.id])
  res.status(204).end()
}

export async function deleteSubmission(req, res) {
  await db().execute('DELETE FROM submissions WHERE id = ?', [req.params.id])
  res.status(204).end()
}

export async function resendSubmission(req, res) {
  const error = await deliver(req.params.id)
  if (error === null) return res.status(404).json({ error: 'This message no longer exists.' })
  return error ? res.status(502).json({ error }) : res.json({ ok: true })
}

export async function downloadResume(req, res) {
  const [[row]] = await db().execute('SELECT resume_name, resume FROM submissions WHERE id = ?', [req.params.id])
  if (!row?.resume) return res.status(404).json({ error: 'There is no resume here.' })
  // Always a download, never shown inside the site.
  res.attachment(row.resume_name).type('application/octet-stream').set('X-Content-Type-Options', 'nosniff').send(row.resume)
}
