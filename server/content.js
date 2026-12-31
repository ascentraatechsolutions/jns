// Edited page content and uploaded pictures.
import { db } from './db.js'
import { SECTIONS, cleanSection } from '../src/content/schema.ts'

/** Only the sections someone has changed; everything else uses the built-in wording. */
export async function listContent() {
  const [rows] = await db().query('SELECT section_key, data FROM content')
  return Object.fromEntries(rows.map((r) => [r.section_key, typeof r.data === 'string' ? JSON.parse(r.data) : r.data]))
}

export async function saveContent(req, res) {
  const section = SECTIONS.get(req.params.key)
  if (!section) return res.status(404).json({ error: 'There is no such section.' })
  const data = cleanSection(section, req.body)
  await db().execute('INSERT INTO content (section_key, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)', [section.key, JSON.stringify(data)])
  res.json(data)
}

export async function resetContent(req, res) {
  await db().execute('DELETE FROM content WHERE section_key = ?', [req.params.key])
  res.status(204).end()
}

// The file's own first bytes decide its type; the name and header are not trusted.
// SVG is left out because it can carry scripts.
const TYPES = [
  ['image/jpeg', (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ['image/png', (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))],
  ['image/webp', (b) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP'],
]
export const UPLOAD_TYPES = TYPES.map(([type]) => type)
export const UPLOAD_LIMIT = 5 * 1024 * 1024

export async function uploadMedia(req, res) {
  const bytes = req.body
  const type = Buffer.isBuffer(bytes) && bytes.length > 12 && TYPES.find(([, matches]) => matches(bytes))?.[0]
  if (!type) return res.status(400).json({ error: 'Choose a JPG, PNG or WEBP picture.' })
  const [result] = await db().execute('INSERT INTO media (mime, bytes) VALUES (?, ?)', [type, bytes])
  res.status(201).json({ url: `/api/media/${result.insertId}` })
}

export async function serveMedia(req, res) {
  const [[row]] = await db().execute('SELECT mime, bytes FROM media WHERE id = ?', [Number(req.params.id) || 0])
  if (!row) return res.status(404).json({ error: 'Picture not found.' })
  // An upload never changes, so browsers may keep it.
  res.set({ 'Content-Type': row.mime, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' })
  res.send(row.bytes)
}
