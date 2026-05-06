import { app, protocol } from 'electron'
import { initDatabase } from './database/connection.js'
import { registerAllHandlers } from './ipc/index.js'
import { createIconWindow, createPanelWindow, getWindowManager } from './window-manager.js'
import { createTray } from './tray.js'
import { MigrationService } from './services/migration.service.js'
import { ReminderService } from './services/reminder.service.js'
import { setWindowRole } from './ipc/window.handler.js'
import { registerImageProtocol } from './services/image-protocol.service.js'

let reminderService = null

app.whenReady().then(async () => {
  await initDatabase()

  const wm = createIconWindow()
  createPanelWindow()

  // Wait for windows to load, then assign roles
  wm.iconWindow.webContents.on('did-finish-load', () => {
    setWindowRole(wm.iconWindow.webContents.id, 'icon')
  })
  if (wm.panelWindow) {
    wm.panelWindow.webContents.on('did-finish-load', () => {
      setWindowRole(wm.panelWindow.webContents.id, 'panel')
    })
  }

  registerImageProtocol()
  createTray()
  registerAllHandlers()

  const migrationService = new MigrationService()
  await migrationService.checkAndMigrate()

  reminderService = new ReminderService()
  reminderService.start()
})

app.on('window-all-closed', () => {
  // Keep running in tray
})

app.on('before-quit', () => {
  if (reminderService) reminderService.stop()
})
