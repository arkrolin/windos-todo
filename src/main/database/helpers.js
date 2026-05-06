export function stmtAll(db, sql, params = []) {
  const stmt = db.prepare(sql)
  if (params.length > 0) stmt.bind(params)
  const rows = []
  while (stmt.step()) {
    rows.push(stmt.getAsObject())
  }
  stmt.free()
  return rows
}

export function stmtGet(db, sql, params = []) {
  const stmt = db.prepare(sql)
  if (params.length > 0) stmt.bind(params)
  let row = null
  if (stmt.step()) {
    row = stmt.getAsObject()
  }
  stmt.free()
  return row
}

export function stmtRun(db, sql, params = []) {
  db.run(sql, params)
  db.save()
}

export function stmtCount(db, sql, params = []) {
  const row = stmtGet(db, sql, params)
  if (!row) return 0
  return Object.values(row)[0] ?? 0
}
