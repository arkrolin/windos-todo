import { Tray, Menu, nativeImage, app } from 'electron'
import { getWindowManager, getIconWindow } from './window-manager.js'

let tray = null

export function createTray() {
  const icon = nativeImage.createEmpty()
  tray = new Tray(icon.resize({ width: 16, height: 16 }))
  tray.setToolTip('Windos Todo')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show/Hide Icon',
      click: () => {
        const win = getIconWindow()
        if (win && !win.isDestroyed()) {
          win.isVisible() ? win.hide() : win.show()
        }
      }
    },
    {
      label: 'Toggle Panel',
      click: () => {
        const wm = getWindowManager()
        if (wm) wm.togglePanel()
      }
    },
    {
      label: 'Show Both',
      click: () => {
        const wm = getWindowManager()
        if (wm) {
          wm.showIcon()
          wm.showPanel()
        }
      }
    },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() }
  ])

  tray.setContextMenu(contextMenu)

  tray.on('click', () => {
    const wm = getWindowManager()
    if (wm) wm.togglePanel()
  })
}
