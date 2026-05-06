import { contextBridge, ipcRenderer } from 'electron'
import {
  TASK_GET_BY_DATE, TASK_CREATE, TASK_UPDATE, TASK_DELETE, TASK_GET_MIGRATED,
  MIGRATION_CHECK, MIGRATION_TRIGGER, MIGRATION_GET_LOGS,
  CONFIG_GET, CONFIG_SET, CONFIG_GET_DEADLINE_RULES, CONFIG_SET_DEADLINE_RULES,
  WINDOW_TOGGLE_PANEL, WINDOW_MOVE_BOTH, WINDOW_MOVE_PANEL, WINDOW_SAVE_OFFSET, WINDOW_GET_ROLE,
  FILE_SCAN_IMAGES, FILE_VALIDATE_DIRECTORY, IMAGE_SET_DIRECTORY, DIALOG_OPEN_DIRECTORY,
  TOAST_SHOW, MIGRATION_OCCURRED
} from '../shared/ipc-channels.js'

contextBridge.exposeInMainWorld('electronAPI', {
  // Task
  getTasksByDate: (date, includeCompleted) =>
    ipcRenderer.invoke(TASK_GET_BY_DATE, date, includeCompleted),
  createTask: (fields) => ipcRenderer.invoke(TASK_CREATE, fields),
  updateTask: (id, updates) => ipcRenderer.invoke(TASK_UPDATE, id, updates),
  deleteTask: (id) => ipcRenderer.invoke(TASK_DELETE, id),
  getMigratedTasks: (date) => ipcRenderer.invoke(TASK_GET_MIGRATED, date),

  // Migration
  checkMigration: () => ipcRenderer.invoke(MIGRATION_CHECK),
  triggerMigration: () => ipcRenderer.invoke(MIGRATION_TRIGGER),
  getMigrationLogs: () => ipcRenderer.invoke(MIGRATION_GET_LOGS),

  // Config
  getConfig: (key) => ipcRenderer.invoke(CONFIG_GET, key),
  setConfig: (key, value) => ipcRenderer.invoke(CONFIG_SET, key, value),
  getDeadlineRules: () => ipcRenderer.invoke(CONFIG_GET_DEADLINE_RULES),
  setDeadlineRules: (rules) => ipcRenderer.invoke(CONFIG_SET_DEADLINE_RULES, rules),

  // Window (dual-window)
  togglePanel: () => ipcRenderer.invoke(WINDOW_TOGGLE_PANEL),
  moveBoth: (dx, dy) => ipcRenderer.invoke(WINDOW_MOVE_BOTH, dx, dy),
  movePanel: (x, y) => ipcRenderer.invoke(WINDOW_MOVE_PANEL, x, y),
  saveOffset: () => ipcRenderer.invoke(WINDOW_SAVE_OFFSET),
  getWindowRole: () => ipcRenderer.invoke(WINDOW_GET_ROLE),

  // File system
  scanImages: (dir) => ipcRenderer.invoke(FILE_SCAN_IMAGES, dir),
  validateDirectory: (dir) => ipcRenderer.invoke(FILE_VALIDATE_DIRECTORY, dir),
  setImageDirectory: (dir) => ipcRenderer.invoke(IMAGE_SET_DIRECTORY, dir),
  showOpenDialog: () => ipcRenderer.invoke(DIALOG_OPEN_DIRECTORY),

  // Push events
  onToast: (callback) => {
    const handler = (_e, data) => callback(data)
    ipcRenderer.on(TOAST_SHOW, handler)
    return () => ipcRenderer.removeListener(TOAST_SHOW, handler)
  },
  onMigrationOccurred: (callback) => {
    const handler = (_e, data) => callback(data)
    ipcRenderer.on(MIGRATION_OCCURRED, handler)
    return () => ipcRenderer.removeListener(MIGRATION_OCCURRED, handler)
  }
})
