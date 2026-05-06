import { Notification } from 'electron'
import { getWindowManager } from '../window-manager.js'

export class NotificationService {
  constructor(windowManager) {
    this.windowManager = windowManager
  }

  send({ title, body }) {
    const n = new Notification({ title, body, silent: false })
    n.on('click', () => {
      const wm = this.windowManager || getWindowManager()
      if (wm) {
        wm.showIcon()
        wm.showPanel()
      }
    })
    n.show()
  }

  sendInApp({ type, message, duration = 4 }) {
    try {
      const wm = this.windowManager || getWindowManager()
      if (wm?.panelWindow && !wm.panelWindow.isDestroyed()) {
        wm.panelWindow.webContents.send('toast:show', { type, message, duration })
      }
    } catch (_) {}
  }
}
