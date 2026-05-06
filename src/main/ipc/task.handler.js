import { ipcMain } from 'electron'
import { getDatabase } from '../database/connection.js'
import { stmtAll, stmtGet, stmtRun } from '../database/helpers.js'
import { v4 as uuidv4 } from 'uuid'
import {
  TASK_GET_BY_DATE, TASK_CREATE, TASK_UPDATE, TASK_DELETE, TASK_GET_MIGRATED
} from '../../shared/ipc-channels.js'

export function registerTaskHandlers() {
  ipcMain.handle(TASK_GET_BY_DATE, (_event, date, includeCompleted) => {
    const db = getDatabase()
    const sql = includeCompleted
      ? 'SELECT * FROM tasks WHERE target_date = ? ORDER BY sort_order ASC, created_at ASC'
      : 'SELECT * FROM tasks WHERE target_date = ? AND is_completed = 0 ORDER BY sort_order ASC, created_at ASC'
    return stmtAll(db, sql, [date])
  })

  ipcMain.handle(TASK_CREATE, (_event, fields) => {
    const db = getDatabase()
    const id = uuidv4()
    stmtRun(db,
      `INSERT INTO tasks (id, title, description, progress, importance, deadline, reminder_time, reminder_sent, is_completed, is_migrated, source_date, target_date, previous_task_id, sort_order, background_image, image_display_mode)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?, ?, NULL, ?, ?, ?)`,
      [id, fields.title, fields.description || '', fields.progress ?? 0,
       fields.importance || 'medium', fields.deadline || null, fields.reminder_time || null,
       fields.target_date, fields.target_date, fields.sort_order ?? 0,
       fields.background_image || null, fields.image_display_mode || 'fit']
    )
    return stmtGet(db, 'SELECT * FROM tasks WHERE id = ?', [id])
  })

  ipcMain.handle(TASK_UPDATE, (_event, id, updates) => {
    const db = getDatabase()
    const keys = Object.keys(updates)
    if (keys.length === 0) return stmtGet(db, 'SELECT * FROM tasks WHERE id = ?', [id])
    const setClause = keys.map(k => `${k} = ?`).join(', ')
    const values = keys.map(k => updates[k])
    stmtRun(db, `UPDATE tasks SET ${setClause}, updated_at = datetime('now','localtime') WHERE id = ?`, [...values, id])
    return stmtGet(db, 'SELECT * FROM tasks WHERE id = ?', [id])
  })

  ipcMain.handle(TASK_DELETE, (_event, id) => {
    stmtRun(getDatabase(), 'DELETE FROM tasks WHERE id = ?', [id])
  })

  ipcMain.handle(TASK_GET_MIGRATED, (_event, date) => {
    return stmtAll(getDatabase(),
      'SELECT * FROM tasks WHERE target_date = ? AND is_migrated = 1 ORDER BY sort_order ASC, created_at ASC',
      [date])
  })
}
