import express from 'express'
import { changePassword, login, logout, requireAdmin } from './auth.js'
import { listContent, resetContent, saveContent, serveMedia, UPLOAD_LIMIT, UPLOAD_TYPES, uploadMedia } from './content.js'
import { deleteSubmission, downloadResume, listSubmissions, markRead, resendSubmission, submitForm } from './forms.js'
import { createProduct, deleteProduct, listProducts, parseProduct, updateProduct } from './products.js'

const api = express.Router()

api.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})
// A job application carries its resume, so forms may be larger.
api.use('/forms', express.json({ limit: '7mb' }))
api.use(express.json({ limit: '300kb' }))
// A form on another site cannot send JSON or a picture type, which blocks cross-site requests.
api.use((req, res, next) => (['POST', 'PUT'].includes(req.method) && !req.is('application/json') && !['/admin/logout', '/admin/media'].includes(req.path) ? res.status(415).json({ error: 'Send JSON.' }) : next()))

api.get('/products', async (_req, res) => res.json(await listProducts()))
api.get('/content', async (_req, res) => res.json(await listContent()))
api.get('/media/:id', serveMedia)
api.post('/forms/:type', submitForm)

api.get('/admin/submissions', requireAdmin, listSubmissions)
api.put('/admin/submissions/:id/read', requireAdmin, markRead)
api.post('/admin/submissions/:id/email', requireAdmin, resendSubmission)
api.delete('/admin/submissions/:id', requireAdmin, deleteSubmission)
api.get('/admin/submissions/:id/resume', requireAdmin, downloadResume)

api.post('/admin/login', login)
api.post('/admin/logout', logout)
api.get('/admin/me', requireAdmin, (req, res) => res.json({ email: req.admin.email }))
api.put('/admin/password', requireAdmin, changePassword)

api.put('/admin/content/:key', requireAdmin, saveContent)
api.delete('/admin/content/:key', requireAdmin, resetContent)
// The sign-in is checked before the file is read.
api.post('/admin/media', requireAdmin, express.raw({ type: UPLOAD_TYPES, limit: UPLOAD_LIMIT }), uploadMedia)

const DUPLICATE = { errors: { name: 'A product with this name already exists.' } }

api.post('/admin/products', requireAdmin, async (req, res) => {
  const { row, errors } = parseProduct(req.body)
  if (errors) return res.status(400).json({ errors })
  const product = await createProduct(row)
  return product ? res.status(201).json(product) : res.status(409).json(DUPLICATE)
})

api.put('/admin/products/:id', requireAdmin, async (req, res) => {
  const { row, errors } = parseProduct(req.body)
  if (errors) return res.status(400).json({ errors })
  const product = await updateProduct(req.params.id, row)
  if (product === null) return res.status(409).json(DUPLICATE)
  return product ? res.json(product) : res.status(404).json({ error: 'This product no longer exists.' })
})

api.delete('/admin/products/:id', requireAdmin, async (req, res) =>
  (await deleteProduct(req.params.id)) ? res.status(204).end() : res.status(404).json({ error: 'This product no longer exists.' }),
)

api.use((_req, res) => res.status(404).json({ error: 'Not found.' }))
api.use((error, _req, res, _next) => {
  const status = error.status ?? 500
  if (status >= 500) console.error('[api]', error.message)
  const message = status === 413 ? 'That file is too large. The limit is 5 MB.' : 'Invalid request.'
  res.status(status).json({ error: status >= 500 ? 'The server could not complete this. Check that MySQL is running.' : message })
})

/** Also usable as middleware: requests outside /api fall through to the next handler. */
export const app = express()
app.disable('x-powered-by')
app.use('/api', api)
