export function runMigrations(db) {
  const current = db.exec('SELECT MAX(version) as v FROM _schema_version')
  const version = (current.length > 0 && current[0].values.length > 0)
    ? (current[0].values[0][0] ?? 0) : 0

  const migrations = [
    {
      version: 2,
      up() {
        // Check if columns already exist
        const cols = db.exec("PRAGMA table_info('tasks')")
        const colNames = cols.length > 0
          ? cols[0].values.map(r => r[1])
          : []

        if (!colNames.includes('background_image')) {
          db.run('ALTER TABLE tasks ADD COLUMN background_image TEXT DEFAULT NULL')
        }
        if (!colNames.includes('image_display_mode')) {
          db.run("ALTER TABLE tasks ADD COLUMN image_display_mode TEXT DEFAULT 'fit'")
        }
      }
    }
  ]

  for (const migration of migrations) {
    if (migration.version > version) {
      migration.up(db)
      db.run('INSERT INTO _schema_version (version) VALUES (?)', [migration.version])
    }
  }

  db.save()
}
