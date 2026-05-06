import { ipcMain } from 'electron'
import { getDatabase } from '../database/connection.js'
import { stmtAll } from '../database/helpers.js'
import { MigrationService } from '../services/migration.service.js'
import {
  MIGRATION_CHECK,
  MIGRATION_TRIGGER,
  MIGRATION_GET_LOGS
} from '../../shared/ipc-channels.js'

export function registerMigrationHandlers() {
  ipcMain.handle(MIGRATION_CHECK, () => {
    const migrationService = new MigrationService()
    return migrationService.check()
  })

  ipcMain.handle(MIGRATION_TRIGGER, () => {
    const migrationService = new MigrationService()
    return migrationService.checkAndMigrate()
  })

  ipcMain.handle(MIGRATION_GET_LOGS, () => {
    return stmtAll(getDatabase(), 'SELECT * FROM migration_log ORDER BY created_at DESC LIMIT 30')
  })
}
