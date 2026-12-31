import { execSync } from 'node:child_process'
import mysql from 'mysql2/promise'
import { connectionOptions } from '../server/db.js'

/** Gives every run a fresh copy of the starter catalogue, separate from the real one. */
export default async function setup() {
  const connection = await mysql.createConnection(connectionOptions())
  await connection.query('DROP DATABASE IF EXISTS jns_organics_test')
  await connection.end()
  execSync('node server/setup.js', { stdio: 'inherit' })
}
