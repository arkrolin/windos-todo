import { BrowserWindow, screen } from 'electron'
import path from 'path'
import { getDatabase } from './database/connection.js'
import { stmtGet, stmtRun } from './database/helpers.js'

let instance = null

const ICON_SIZE = 72
const PANEL_W = 400
const PANEL_H = 650
const DEFAULT_OFFSET_X = 80   // 8px gap to the right of icon
const DEFAULT_OFFSET_Y = -289 // vertically center panel relative to icon

class WindowManager {
  constructor() {
    this.iconWindow = null
    this.panelWindow = null
    this.panelVisible = false
    this.panelOffsetX = DEFAULT_OFFSET_X
    this.panelOffsetY = DEFAULT_OFFSET_Y
  }

  get preloadPath() {
    return path.join(__dirname, '../preload/preload.js')
  }

  get rendererUrl() {
    if (process.env.ELECTRON_RENDERER_URL) {
      return process.env.ELECTRON_RENDERER_URL
    }
    return `file://${path.join(__dirname, '../renderer/index.html')}`
  }

  createIconWindow() {
    const { width: screenW } = screen.getPrimaryDisplay().workAreaSize
    const pos = this._loadIconPosition()

    this.iconWindow = new BrowserWindow({
      width: ICON_SIZE,
      height: ICON_SIZE,
      x: pos.x ?? screenW - 152,
      y: pos.y ?? 100,
      frame: false,
      transparent: true,
      alwaysOnTop: true,
      skipTaskbar: true,
      resizable: false,
      hasShadow: false,
      webPreferences: {
        preload: this.preloadPath,
        contextIsolation: true,
        nodeIntegration: false
      }
    })

    // Pass role via query string so renderer knows which window it is
    const url = new URL(this.rendererUrl)
    url.searchParams.set('role', 'icon')
    this.iconWindow.loadURL(url.toString())

    this.iconWindow.setAlwaysOnTop(true, 'screen-saver')
    this.iconWindow.on('closed', () => { this.iconWindow = null })

    instance = this
  }

  createPanelWindow() {
    const pos = this._loadIconPosition()
    const [ix, iy] = this._getIconPos(pos)

    this.panelWindow = new BrowserWindow({
      width: PANEL_W,
      height: PANEL_H,
      x: ix + this.panelOffsetX,
      y: iy + this.panelOffsetY,
      frame: false,
      transparent: false,
      alwaysOnTop: true,
      skipTaskbar: false,
      resizable: false,
      hasShadow: true,
      backgroundColor: '#ffffff',
      webPreferences: {
        preload: this.preloadPath,
        contextIsolation: true,
        nodeIntegration: false
      }
    })

    const url = new URL(this.rendererUrl)
    url.searchParams.set('role', 'panel')
    this.panelWindow.loadURL(url.toString())

    this.panelWindow.setAlwaysOnTop(true)
    this.panelWindow.on('closed', () => { this.panelWindow = null })
  }

  _getIconPos(pos) {
    if (this.iconWindow && !this.iconWindow.isDestroyed()) {
      return this.iconWindow.getPosition()
    }
    const { width: screenW } = screen.getPrimaryDisplay().workAreaSize
    return [pos.x ?? screenW - 152, pos.y ?? 100]
  }

  showPanel() {
    if (this.panelVisible) return
    if (!this.panelWindow || this.panelWindow.isDestroyed()) {
      this.createPanelWindow()
    }
    const [ix, iy] = this._getIconPos()
    const px = ix + this.panelOffsetX
    const py = Math.max(0, Math.min(iy + this.panelOffsetY,
      screen.getPrimaryDisplay().workAreaSize.height - PANEL_H))
    this.panelWindow.setPosition(px, py)
    this.panelWindow.show()
    this.panelWindow.focus()
    this.panelVisible = true
  }

  hidePanel() {
    if (!this.panelVisible) return
    if (this.panelWindow && !this.panelWindow.isDestroyed()) {
      this.panelWindow.hide()
    }
    this.panelVisible = false
  }

  togglePanel() {
    if (this.panelVisible) {
      this.hidePanel()
    } else {
      this.showPanel()
    }
    return this.panelVisible
  }

  moveBoth(dx, dy) {
    // Move icon window
    if (this.iconWindow && !this.iconWindow.isDestroyed()) {
      const [x, y] = this.iconWindow.getPosition()
      this.iconWindow.setPosition(Math.round(x + dx), Math.round(y + dy))
    }
    // Move panel window by same delta
    if (this.panelWindow && !this.panelWindow.isDestroyed() && this.panelVisible) {
      const [x, y] = this.panelWindow.getPosition()
      this.panelWindow.setPosition(Math.round(x + dx), Math.round(y + dy))
    }
    // Save icon position after move
    this._saveIconPosition()
  }

  movePanel(newX, newY) {
    if (!this.panelWindow || this.panelWindow.isDestroyed()) return
    this.panelWindow.setPosition(Math.round(newX), Math.round(newY))
    // Recalculate offset
    const [ix, iy] = this._getIconPos()
    this.panelOffsetX = Math.round(newX - ix)
    this.panelOffsetY = Math.round(newY - iy)
    this._saveOffset()
  }

  saveIconPosition() {
    this._saveIconPosition()
  }

  _loadIconPosition() {
    try {
      const db = getDatabase()
      const xRow = stmtGet(db, "SELECT value FROM app_config WHERE key = 'window-x'")
      const yRow = stmtGet(db, "SELECT value FROM app_config WHERE key = 'window-y'")
      if (xRow?.value && yRow?.value && xRow.value !== '' && yRow.value !== '') {
        return { x: parseInt(xRow.value), y: parseInt(yRow.value) }
      }
    } catch (_) {}
    return { x: null, y: null }
  }

  _saveIconPosition() {
    try {
      if (!this.iconWindow || this.iconWindow.isDestroyed()) return
      const [x, y] = this.iconWindow.getPosition()
      const db = getDatabase()
      stmtRun(db, "INSERT OR REPLACE INTO app_config (key, value, updated_at) VALUES ('window-x', ?, datetime('now','localtime'))", [String(Math.round(x))])
      stmtRun(db, "INSERT OR REPLACE INTO app_config (key, value, updated_at) VALUES ('window-y', ?, datetime('now','localtime'))", [String(Math.round(y))])
    } catch (_) {}
  }

  _saveOffset() {
    try {
      const db = getDatabase()
      stmtRun(db, "INSERT OR REPLACE INTO app_config (key, value, updated_at) VALUES ('panel-offset-x', ?, datetime('now','localtime'))", [String(this.panelOffsetX)])
      stmtRun(db, "INSERT OR REPLACE INTO app_config (key, value, updated_at) VALUES ('panel-offset-y', ?, datetime('now','localtime'))", [String(this.panelOffsetY)])
    } catch (_) {}
  }

  _loadOffset() {
    try {
      const db = getDatabase()
      const ox = stmtGet(db, "SELECT value FROM app_config WHERE key = 'panel-offset-x'")
      const oy = stmtGet(db, "SELECT value FROM app_config WHERE key = 'panel-offset-y'")
      if (ox?.value && ox.value !== '') this.panelOffsetX = parseInt(ox.value)
      if (oy?.value && oy.value !== '') this.panelOffsetY = parseInt(oy.value)
    } catch (_) {}
  }

  showIcon() {
    if (this.iconWindow && !this.iconWindow.isDestroyed()) {
      this.iconWindow.show()
    }
  }
}

export function createIconWindow() {
  const wm = new WindowManager()
  wm.createIconWindow()
  return wm
}

export function createPanelWindow() {
  if (!instance) return
  instance.createPanelWindow()
}

export function getWindowManager() {
  return instance
}

export function getIconWindow() {
  return instance?.iconWindow || null
}

export function getPanelWindow() {
  return instance?.panelWindow || null
}
