import { db } from './db.js'
import { categories } from '../src/data/categories.ts'
import { slugify } from '../src/utils/formatters.ts'

/** API field name, column name and longest accepted value for each text field. */
const TEXT = [
  ['name', 'name', 200],
  ['category', 'category', 40],
  ['casNumber', 'cas_number', 20],
  ['productCode', 'product_code', 60],
  ['productType', 'product_type', 60],
  ['chemicalName', 'chemical_name', 300],
  ['molecularFormula', 'molecular_formula', 100],
  ['molecularWeight', 'molecular_weight', 20],
  ['description', 'description', 4000],
  ['availabilityStatus', 'availability_status', 20],
  ['image', 'image', 300],
]
const LISTS = [['synonyms', 'synonyms'], ['packagingOptions', 'packaging_options']]

/** Turns untrusted input into column values, or a message per field. */
export function parseProduct(body) {
  const errors = {}
  const row = {}
  for (const [field, column, max] of TEXT) {
    const value = typeof body?.[field] === 'string' ? body[field].trim() : ''
    if (value.length > max) errors[field] = `Use ${max} characters or fewer.`
    row[column] = value || null
  }
  for (const [field, column] of LISTS) {
    const list = Array.isArray(body?.[field]) ? body[field].filter((v) => typeof v === 'string').map((v) => v.trim()).filter(Boolean) : []
    if (list.length > 30 || list.some((v) => v.length > 200)) errors[field] = 'Use up to 30 entries of 200 characters each.'
    row[column] = list.length ? JSON.stringify(list) : null
  }
  row.featured = body?.featured === true

  if (!row.name) errors.name = 'Enter the product name.'
  if (!categories.some((c) => c.id === row.category)) errors.category = 'Choose a category.'
  // Any number is accepted: its check digit is deliberately not verified.
  if (!row.cas_number) errors.casNumber ??= 'Enter the CAS number.'
  // Any number is accepted; the filters need it to be a number rather than text.
  if (!row.molecular_weight) errors.molecularWeight ??= 'Enter the molecular weight.'
  else if (!/^(\d+\.?\d*|\.\d+)$/.test(row.molecular_weight)) errors.molecularWeight ??= 'Enter a number, such as 58.08.'
  if (row.availability_status && !['In Stock', 'Made to Order'].includes(row.availability_status)) errors.availabilityStatus = 'Choose a listed status.'
  // Only our own pictures, so a product can never load one from another site.
  if (row.image && !/^\/(api\/media\/\d+|structures\/[\w-]+\.svg)$/.test(row.image)) errors.image = 'Upload the picture again.'
  return { row, errors: Object.keys(errors).length ? errors : null }
}

function toProduct(row) {
  const product = { id: String(row.id), slug: row.slug, featured: !!row.featured }
  for (const [field, column] of [...TEXT, ...LISTS]) if (row[column] != null) product[field] = row[column]
  return product
}

export async function listProducts() {
  const [rows] = await db().query('SELECT * FROM products ORDER BY name')
  return rows.map(toProduct)
}

async function findById(id) {
  const [[row]] = await db().execute('SELECT * FROM products WHERE id = ?', [id])
  return row && toProduct(row)
}

const duplicateName = (error) => error.code === 'ER_DUP_ENTRY' && error.message.includes('uq_products_name')

export async function createProduct(row) {
  const base = slugify(row.name).slice(0, 200) || 'product'
  // Different names can reduce to one address, e.g. "Copper(I)" and "Copper I".
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`
    const columns = { slug, ...row }
    try {
      const [result] = await db().execute(
        `INSERT INTO products (${Object.keys(columns).join(', ')}) VALUES (${Object.keys(columns).map(() => '?').join(', ')})`,
        Object.values(columns),
      )
      return findById(result.insertId)
    } catch (error) {
      if (duplicateName(error)) return null
      if (error.code !== 'ER_DUP_ENTRY' || n > 50) throw error
    }
  }
}

/** The address (slug) is kept on rename, so links already shared keep working. */
export async function updateProduct(id, row) {
  try {
    await db().execute(`UPDATE products SET ${Object.keys(row).map((c) => `${c} = ?`).join(', ')} WHERE id = ?`, [...Object.values(row), id])
  } catch (error) {
    if (duplicateName(error)) return null
    throw error
  }
  return findById(id)
}

export async function deleteProduct(id) {
  const [result] = await db().execute('DELETE FROM products WHERE id = ?', [id])
  return result.affectedRows > 0
}
