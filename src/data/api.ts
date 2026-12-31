export class ApiError extends Error {
  status: number
  fields: Record<string, string>
  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined })
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your connection.')
  }
  if (response.status === 204) return undefined as T
  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) throw new ApiError(response.status, data?.error ?? 'The request could not be completed.', data?.errors)
  return data as T
}

/** Sends a picture and returns the address it is served from. */
export async function uploadImage(file: Blob) {
  let response: Response
  try {
    response = await fetch('/api/admin/media', { method: 'POST', headers: { 'Content-Type': file.type }, body: file })
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your connection.')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) throw new ApiError(response.status, data?.error ?? 'The picture could not be uploaded.')
  return data.url as string
}
