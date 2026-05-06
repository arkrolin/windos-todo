import path from 'path'
import fs from 'fs'
import { app } from 'electron'

let db = null

function getDbPath() {
  return path.join(app.getPath('userData'), 'todo.db')
}

export async function initDatabase() {
  const initSqlJs = (await import('sql.js')).default
  const SQL = await initSqlJs()

  const dbPath = getDbPath()
  let buffer = null
  try { buffer = fs.readFileSync(dbPath) } catch (_) {}

  db = new SQL.Database(buffer)

  db.save = () => {
    const data = db.export()
    const dir = path.dirname(dbPath)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(dbPath, Buffer.from(data))
  }

  const { runSchema } = await import('./schema.js')
  runSchema(db)

  const { runMigrations } = await import('./migrations-runner.js')
  runMigrations(db)

  return db
}

export function getDatabase() {
  if (!db) throw new Error('Database not initialized. Call initDatabase() first.')
  return db
}
