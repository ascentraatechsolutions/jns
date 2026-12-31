// Every /api request is handled by the Express app in server/, running inside Next.js.
export { app as default } from '../../../server/app.js'

// Express reads the request itself, with its own size limits, and may send pictures and resumes of a few MB.
export const config = { api: { bodyParser: false, externalResolver: true, responseLimit: false } }
