// Creates the database, tables, admin account and starter products.
// ADMIN_PASSWORD is only the starting password; one changed in the dashboard is kept.
// Forgotten it? `npm run db:setup -- --reset-password` puts ADMIN_PASSWORD back.
import { randomBytes } from 'node:crypto'
import { appendFileSync, existsSync, readFileSync } from 'node:fs'
import mysql from 'mysql2/promise'
import { runnerImport } from 'vite'
import { connectionOptions, dbName } from './db.js'
import { hashPassword } from './auth.js'

// Fill in whatever .env.local is missing, so no password is ever written into the code.
const defaults = {
  ADMIN_EMAIL: 'admin@jnsorganics.com',
  ADMIN_PASSWORD: randomBytes(12).toString('base64url'),
  SESSION_SECRET: randomBytes(32).toString('hex'),
}
for (const [key, value] of Object.entries(defaults)) {
  if (process.env[key]) continue
  appendFileSync('.env.local', `\n${key}=${value}`)
  process.env[key] = value
}

const name = dbName()
if (!/^\w+$/.test(name)) throw new Error('DB_NAME may only contain letters, numbers and underscores.')

const connection = await mysql.createConnection({ ...connectionOptions(), multipleStatements: true, charset: 'utf8mb4' })
await connection.query(`CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4`)
await connection.changeUser({ database: name })
await connection.query(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))

// Databases made before products had pictures gain the column.
const [columns] = await connection.query("SHOW COLUMNS FROM products LIKE 'image'")
if (!columns.length) await connection.query('ALTER TABLE products ADD COLUMN image VARCHAR(300)')

const onExisting = process.argv.includes('--reset-password') ? 'password_hash = VALUES(password_hash)' : 'email = email'
await connection.execute(`INSERT INTO admins (email, password_hash) VALUES (?, ?) ON DUPLICATE KEY UPDATE ${onExisting}`, [
  process.env.ADMIN_EMAIL,
  await hashPassword(process.env.ADMIN_PASSWORD),
])

const [[seeded]] = await connection.query("SELECT 1 FROM meta WHERE name = 'seeded'")
if (!seeded) {
  const { module } = await runnerImport('/src/data/products.ts')
  for (const p of module.products) {
    await connection.execute(
      `INSERT IGNORE INTO products (slug, name, category, cas_number, product_code, product_type, chemical_name, synonyms, molecular_formula, molecular_weight, description, featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.slug, p.name, p.category, p.casNumber, p.productCode, p.productType, p.chemicalName, p.synonyms ? JSON.stringify(p.synonyms) : null, p.molecularFormula, p.molecularWeight, p.description, !!p.featured],
    )
  }
  await connection.query("INSERT INTO meta VALUES ('seeded', NOW())")
  console.log(`Loaded ${module.products.length} starter products.`)
}

// Gives the starter products their structure drawings. Once only, so a picture removed in the dashboard stays removed.
const [[drawn]] = await connection.query("SELECT 1 FROM meta WHERE name = 'structures'")
if (!drawn) {
  const { module } = await runnerImport('/src/data/products.ts')
  for (const p of module.products) {
    if (!p.casNumber || !existsSync(`public/structures/${p.casNumber}.svg`)) continue
    // Name, CAS and formula must all match, so an edited product never gets the wrong drawing.
    await connection.execute('UPDATE products SET image = ? WHERE name = ? AND cas_number = ? AND molecular_formula = ? AND image IS NULL', [`/structures/${p.casNumber}.svg`, p.name, p.casNumber, p.molecularFormula])
  }
  await connection.query("INSERT INTO meta VALUES ('structures', NOW())")
}

await connection.end()
console.log(`Database "${name}" is ready. Admin sign-in: ${process.env.ADMIN_EMAIL} (starting password is ADMIN_PASSWORD in .env.local).`)
