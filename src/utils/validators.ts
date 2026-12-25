export type Errors<T> = Partial<Record<keyof T, string>>

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

export const isPhone = (v: string) => {
  const digits = v.replace(/\D/g, '')
  return /^\+?[\d\s()\-.]+$/.test(v.trim()) && digits.length >= 7 && digits.length <= 15
}

/** Empty is allowed; anything supplied must be a positive number. */
export const isQuantity = (v: string) => v.trim() === '' || (/^\d*\.?\d+$/.test(v.trim()) && Number(v) > 0)

export const RESUME_MAX_BYTES = 5 * 1024 * 1024

export function resumeError(file: { name: string; size: number } | null) {
  if (!file) return 'Please attach your resume.'
  if (!/\.(pdf|docx?)$/i.test(file.name)) return 'Resume must be a PDF, DOC or DOCX file.'
  if (file.size === 0) return 'That file is empty.'
  if (file.size > RESUME_MAX_BYTES) return 'Resume must be 5 MB or smaller.'
  return ''
}
