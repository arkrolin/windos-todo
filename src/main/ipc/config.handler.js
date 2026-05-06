import { ipcMain } from 'electron'
import { getDatabase } from '../database/connection.js'
import { stmtAll, stmtGet, stmtRun } from '../database/helpers.js'
import {
  CONFIG_GET,
  CONFIG_SET,
  CONFIG_GET_DEADLINE_RULES,
  CONFIG_SET_DEADLINE_RULES
} from '../../shared/ipc-channels.js'

export function registerConfigHandlers() {
  ipcMain.handle(CONFIG_GET, (_event, key) => {
    const row = stmtGet(getDatabase(), 'SELECT value FROM app_config WHERE key = ?', [key])
    return row ? row.value : null
  })

  ipcMain.handle(CONFIG_SET, (_event, key, value) => {
    stmtRun(getDatabase(), "INSERT OR REPLACE INTO app_config (key, value, updated_at) VALUES (?, ?, datetime('now','localtime'))", [key, String(value)])
  })

  ipcMain.handle(CONFIG_GET_DEADLINE_RULES, () => {
    return stmtAll(getDatabase(), 'SELECT * FROM deadline_color_rules ORDER BY sort_order ASC')
  })

  ipcMain.handle(CONFIG_SET_DEADLINE_RULES, (_event, rules) => {
    const db = getDatabase()
    stmtRun(db, 'DELETE FROM deadline_color_rules')
    for (const rule of rules) {
      stmtRun(db, 'INSERT INTO deadline_color_rules (rule_type, days_before, color, label, sort_order) VALUES (?, ?, ?, ?, ?)', [
        rule.rule_type, rule.days_before ?? null, rule.color, rule.label || '', rule.sort_order ?? 0
      ])
    }
  })
}
