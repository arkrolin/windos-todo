import { ipcMain, dialog } from 'electron'
import fs from 'fs'
import path from 'path'
import {
  FILE_SCAN_IMAGES,
  FILE_VALIDATE_DIRECTORY,
  IMAGE_SET_DIRECTORY,
  DIALOG_OPEN_DIRECTORY
} from '../../shared/ipc-channels.js'
import { setImageDirectory } from '../services/image-protocol.service.js'
import { getDatabase } from '../database/connection.js'
import { stmtRun, stmtGet } from '../database/helpers.js'

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'])

export function registerFileHandlers() {
  ipcMain.handle(FILE_SCAN_IMAGES, async (_event, dirPath) => {
    try {
      const files = fs.readdirSync(dirPath)
      const images = files
        .filter(f => IMAGE_EXTENSIONS.has(path.extname(f).toLowerCase()))
        .map(f => path.join(dirPath, f))
      return { success: true, files: images, count: images.length }
    } catch (e) {
      return { success: false, error: e.message, files: [], count: 0 }
    }
  })

  ipcMain.handle(FILE_VALIDATE_DIRECTORY, async (_event, dirPath) => {
    try {
      const stat = fs.statSync(dirPath)
      return { valid: stat.isDirectory() }
    } catch {
      return { valid: false }
    }
  })

  ipcMain.handle(IMAGE_SET_DIRECTORY, async (_event, dirPath) => {
    setImageDirectory(dirPath)
    stmtRun(getDatabase(), "INSERT OR REPLACE INTO app_config (key, value, updated_at) VALUES ('image-directory', ?, datetime('now','localtime'))", [dirPath])
  })

  ipcMain.handle(DIALOG_OPEN_DIRECTORY, async () => {
    const win = require('electron').BrowserWindow.getFocusedWindow()
    const result = await dialog.showOpenDialog(win, {
      properties: ['openDirectory']
    })
    if (!result.canceled && result.filePaths.length > 0) {
      return result.filePaths[0]
    }
    return null
  })

  // Restore saved image directory on init
  try {
    const row = stmtGet(getDatabase(), "SELECT value FROM app_config WHERE key = 'image-directory'")
    if (row?.value) setImageDirectory(row.value)
  } catch (_) {}
}
