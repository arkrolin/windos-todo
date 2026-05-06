import dayjs from 'dayjs'
import { getDatabase } from '../database/connection.js'
import { stmtAll, stmtGet, stmtRun, stmtCount } from '../database/helpers.js'
import { v4 as uuidv4 } from 'uuid'
import { getWindowManager } from '../window-manager.js'

export class MigrationService {
  check() {
    const db = getDatabase()
    const today = dayjs().format('YYYY-MM-DD')
    const lastOpen = stmtGet(db, "SELECT value FROM app_config WHERE key = 'last-open-date'")
    if (!lastOpen || !lastOpen.value) return { needed: false, lastOpenDate: null, today }
    return { needed: lastOpen.value < today, lastOpenDate: lastOpen.value, today }
  }

  checkAndMigrate() {
    const db = getDatabase()
    const today = dayjs().format('YYYY-MM-DD')
    const lastOpen = stmtGet(db, "SELECT value FROM app_config WHERE key = 'last-open-date'")

    if (!lastOpen || !lastOpen.value) {
      this._setLastOpenDate(today)
      return { migrated: 0, message: 'First launch' }
    }
    if (lastOpen.value >= today) {
      return { migrated: 0, message: 'Already up to date' }
    }
    return this._executeMigration(lastOpen.value, today)
  }

  _executeMigration(fromDate, toDate) {
    const db = getDatabase()
    const uncompleted = stmtAll(db,
      'SELECT * FROM tasks WHERE target_date = ? AND is_completed = 0 ORDER BY sort_order ASC, created_at ASC',
      [fromDate])

    const totalOnSource = stmtCount(db, 'SELECT COUNT(*) as count FROM tasks WHERE target_date = ?', [fromDate])
    const completedCount = stmtCount(db, 'SELECT COUNT(*) as count FROM tasks WHERE target_date = ? AND is_completed = 1', [fromDate])
    const migratedTaskIds = []

    for (const task of uncompleted) {
      const newId = uuidv4()
      stmtRun(db,
        `INSERT INTO tasks (id, title, description, progress, importance, deadline, reminder_time, reminder_sent, is_completed, is_migrated, source_date, target_date, previous_task_id, sort_order, background_image, image_display_mode)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, 1, ?, ?, ?, ?, ?, ?)`,
        [newId, task.title, task.description, task.progress, task.importance,
         task.deadline, task.reminder_time, task.source_date, toDate, task.id, task.sort_order,
         task.background_image, task.image_display_mode])
      stmtRun(db, "UPDATE tasks SET is_completed = 1, updated_at = datetime('now','localtime') WHERE id = ?", [task.id])
      migratedTaskIds.push(newId)
    }

    stmtRun(db,
      "INSERT INTO migration_log (from_date, to_date, total_on_source, completed_count, migrated_count, trigger_type) VALUES (?, ?, ?, ?, ?, 'startup')",
      [fromDate, toDate, totalOnSource, completedCount, migratedTaskIds.length])

    this._setLastOpenDate(toDate)

    if (migratedTaskIds.length > 0) {
      const wm = getWindowManager()
      if (wm?.panelWindow && !wm.panelWindow.isDestroyed()) {
        wm.panelWindow.webContents.send('migration:occurred', {
          count: migratedTaskIds.length, fromDate, toDate
        })
      }
    }
    return { migrated: migratedTaskIds.length, fromDate, toDate }
  }

  _setLastOpenDate(date) {
    stmtRun(getDatabase(), "INSERT OR REPLACE INTO app_config (key, value, updated_at) VALUES ('last-open-date', ?, datetime('now','localtime'))", [date])
  }
}
