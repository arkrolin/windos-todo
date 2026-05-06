import { getDatabase } from '../database/connection.js'
import { stmtAll, stmtRun } from '../database/helpers.js'
import { NotificationService } from './notification.service.js'
import { getWindowManager } from '../window-manager.js'

export class ReminderService {
  constructor() {
    this.intervalId = null
    this.notificationService = null
  }

  start() {
    this.notificationService = new NotificationService(getWindowManager())
    this.intervalId = setInterval(() => this.check(), 60000)
    this.check()
  }

  check() {
    try {
      const db = getDatabase()
      const now = new Date().toISOString()

      const tasks = stmtAll(db,
        `SELECT * FROM tasks
         WHERE reminder_time IS NOT NULL
           AND reminder_time <= ?
           AND reminder_sent = 0
           AND is_completed = 0`,
        [now]
      )

      for (const task of tasks) {
        this.notificationService.send({
          title: 'Task Reminder',
          body: `"${task.title}" - time to check in!`
        })
        this.notificationService.sendInApp({
          type: 'warning',
          message: `Reminder: "${task.title}"`,
          duration: 8
        })
        stmtRun(db, "UPDATE tasks SET reminder_sent = 1, updated_at = datetime('now','localtime') WHERE id = ?", [task.id])
      }
    } catch (_) { /* Ignore */ }
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
  }
}
