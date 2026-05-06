export const TASK_GET_BY_DATE = 'task:get-by-date'
export const TASK_CREATE = 'task:create'
export const TASK_UPDATE = 'task:update'
export const TASK_DELETE = 'task:delete'
export const TASK_GET_MIGRATED = 'task:get-migrated'

export const MIGRATION_CHECK = 'migration:check'
export const MIGRATION_TRIGGER = 'migration:trigger'
export const MIGRATION_GET_LOGS = 'migration:get-logs'

export const CONFIG_GET = 'config:get'
export const CONFIG_SET = 'config:set'
export const CONFIG_GET_DEADLINE_RULES = 'config:get-deadline-rules'
export const CONFIG_SET_DEADLINE_RULES = 'config:set-deadline-rules'

// Window (dual-window architecture)
export const WINDOW_TOGGLE_PANEL = 'window:toggle-panel'
export const WINDOW_MOVE_BOTH = 'window:move-both'
export const WINDOW_MOVE_PANEL = 'window:move-panel'
export const WINDOW_SAVE_OFFSET = 'window:save-offset'
export const WINDOW_GET_ROLE = 'window:get-role'

// File system
export const FILE_SCAN_IMAGES = 'file:scan-images'
export const FILE_VALIDATE_DIRECTORY = 'file:validate-directory'
export const IMAGE_SET_DIRECTORY = 'image:set-directory'
export const DIALOG_OPEN_DIRECTORY = 'dialog:open-directory'

// Main -> Renderer push events
export const TOAST_SHOW = 'toast:show'
export const MIGRATION_OCCURRED = 'migration:occurred'
