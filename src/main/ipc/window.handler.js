import { ipcMain } from 'electron'
import { getWindowManager } from '../window-manager.js'
import {
  WINDOW_TOGGLE_PANEL,
  WINDOW_MOVE_BOTH,
  WINDOW_MOVE_PANEL,
  WINDOW_SAVE_OFFSET,
  WINDOW_GET_ROLE
} from '../../shared/ipc-channels.js'

// We need to detect which window sent the IPC call
// Store role per webContents id
const windowRoles = new Map()

export function setWindowRole(webContentsId, role) {
  windowRoles.set(webContentsId, role)
}

export function getWindowRole(webContentsId) {
  return windowRoles.get(webContentsId) || 'unknown'
}

export function registerWindowHandlers() {
  ipcMain.handle(WINDOW_TOGGLE_PANEL, () => {
    const wm = getWindowManager()
    if (!wm) return false
    return wm.togglePanel()
  })

  ipcMain.handle(WINDOW_MOVE_BOTH, (_event, dx, dy) => {
    const wm = getWindowManager()
    if (!wm) return
    wm.moveBoth(dx, dy)
  })

  ipcMain.handle(WINDOW_MOVE_PANEL, (_event, x, y) => {
    const wm = getWindowManager()
    if (!wm) return
    wm.movePanel(x, y)
  })

  ipcMain.handle(WINDOW_SAVE_OFFSET, () => {
    const wm = getWindowManager()
    if (!wm) return
    wm.saveIconPosition()
  })

  // Return the role for the requesting window
  ipcMain.handle(WINDOW_GET_ROLE, (event) => {
    return getWindowRole(event.sender.id)
  })
}
