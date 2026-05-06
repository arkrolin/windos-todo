export function runSchema(db) {
  db.run(`CREATE TABLE IF NOT EXISTS _schema_version (
    version INTEGER, applied_at TEXT DEFAULT (datetime('now','localtime')))`)

  db.run(`CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    progress INTEGER DEFAULT 0,
    importance TEXT DEFAULT 'medium',
    deadline TEXT,
    reminder_time TEXT,
    reminder_sent INTEGER DEFAULT 0,
    is_completed INTEGER DEFAULT 0,
    is_migrated INTEGER DEFAULT 0,
    source_date TEXT NOT NULL,
    target_date TEXT NOT NULL,
    previous_task_id TEXT,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    updated_at TEXT DEFAULT (datetime('now','localtime')))`)

  db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_target_date ON tasks(target_date)`)
  db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_source_date ON tasks(source_date)`)
  db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_reminder ON tasks(reminder_sent, reminder_time)`)

  db.run(`CREATE TABLE IF NOT EXISTS migration_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    from_date TEXT NOT NULL,
    to_date TEXT NOT NULL,
    total_on_source INTEGER DEFAULT 0,
    completed_count INTEGER DEFAULT 0,
    migrated_count INTEGER DEFAULT 0,
    trigger_type TEXT DEFAULT 'startup',
    created_at TEXT DEFAULT (datetime('now','localtime')))`)

  db.run(`CREATE TABLE IF NOT EXISTS app_config (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT DEFAULT (datetime('now','localtime')))`)

  db.run(`CREATE TABLE IF NOT EXISTS deadline_color_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    rule_type TEXT NOT NULL,
    days_before INTEGER,
    color TEXT DEFAULT '#888888',
    label TEXT DEFAULT '',
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now','localtime')),
    updated_at TEXT DEFAULT (datetime('now','localtime')))`)

  // Seed defaults
  const configCount = db.exec("SELECT COUNT(*) as count FROM app_config")
  const countRow = configCount.length > 0 ? configCount[0] : null
  if (!countRow || countRow.values.length === 0 || countRow.values[0][0] === 0) {
    db.run("INSERT INTO app_config (key, value) VALUES ('last-open-date', '')")
    db.run("INSERT INTO app_config (key, value) VALUES ('window-x', '')")
    db.run("INSERT INTO app_config (key, value) VALUES ('window-y', '')")
    db.run("INSERT INTO app_config (key, value) VALUES ('schema-version', '1')")
  }

  const rulesCount = db.exec('SELECT COUNT(*) as count FROM deadline_color_rules')
  const rulesRow = rulesCount.length > 0 ? rulesCount[0] : null
  if (!rulesRow || rulesRow.values.length === 0 || rulesRow.values[0][0] === 0) {
    db.run("INSERT INTO deadline_color_rules (id, rule_type, days_before, color, label, sort_order) VALUES (1, 'overdue', NULL, '#FF0000', 'Overdue', 10)")
    db.run("INSERT INTO deadline_color_rules (id, rule_type, days_before, color, label, sort_order) VALUES (2, 'due_today', 0, '#FF4500', 'Due today', 20)")
    db.run("INSERT INTO deadline_color_rules (id, rule_type, days_before, color, label, sort_order) VALUES (3, 'nearing', 3, '#FF8C00', 'Nearing deadline', 30)")
    db.run("INSERT INTO deadline_color_rules (id, rule_type, days_before, color, label, sort_order) VALUES (4, 'normal', NULL, '#888888', 'Normal', 40)")
  }

  db.save()
}
