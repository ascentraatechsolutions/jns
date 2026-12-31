import mysql from 'mysql2/promise'

// Next.js reads these itself; the setup script and tests need them loaded here. The first value found wins.
for (const file of ['.env.local', '.env']) {
  try {
    process.loadEnvFile(file)
  } catch {
    // No such file: the variables come from the host environment.
  }
}

export const dbName = () => process.env.DB_NAME || 'jns_organics'

export const connectionOptions = () => ({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  // MySQL 8 sign-in without TLS needs this. Only allowed to a server on this machine.
  allowPublicKeyRetrieval: ['127.0.0.1', 'localhost', '::1'].includes(process.env.DB_HOST || '127.0.0.1'),
})

let pool

/** Connects on first use, so building the site never needs a database. */
export function db() {
  pool ??= mysql.createPool({ ...connectionOptions(), database: dbName(), connectionLimit: 8, charset: 'utf8mb4' })
  return pool
}

export async function closeDb() {
  await pool?.end()
  pool = undefined
}
