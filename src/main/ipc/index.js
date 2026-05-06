import { registerTaskHandlers } from './task.handler.js'
import { registerMigrationHandlers } from './migration.handler.js'
import { registerConfigHandlers } from './config.handler.js'
import { registerWindowHandlers } from './window.handler.js'
import { registerFileHandlers } from './file.handler.js'

export function registerAllHandlers() {
  registerTaskHandlers()
  registerMigrationHandlers()
  registerConfigHandlers()
  registerWindowHandlers()
  registerFileHandlers()
}
