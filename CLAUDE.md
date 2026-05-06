# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Windows desktop todo application. Two-window architecture: a 72x72 floating icon (always visible, draggable) with task count badge, and a 400x650 panel window that opens to the right of the icon.

## Tech Stack

- **Electron** — desktop shell
- **Vite** (electron-vite) — build tool & dev server
- **Vue 3** (Composition API) — UI framework
- **Ant Design Vue** — UI component library
- **vue-i18n** — internationalization (zh-CN/en)
- **Pinia** — state management
- **Vue Router** — routing (panel window only)
- **sql.js** — SQLite (WASM, no native deps)
- **dayjs** — date utilities

## Commands

```bash
npm run dev      # electron-vite dev (hot-reload for renderer)
npm run build    # electron-vite build
npm run package  # build + electron-builder for NSIS installer
```

## Architecture

### Dual-Window Design (V2)

```
iconWindow (72×72)          panelWindow (400×650)
┌──────────┐                ┌──────────────────────┐
│ 图标+徽章  │                │  CustomTitleBar       │
│  可拖拽    │    offsetX    │  (drag area)          │
│  (全局移动) │<─────────────│  TaskPanel content    │
└──────────┘                └──────────────────────┘
```

- **iconWindow**: Always on top, frameless, transparent. Dragging it moves BOTH windows together (`moveBoth` IPC).
- **panelWindow**: Opens relative to icon. Dragging its title bar moves only the panel, changing the offset (`movePanel` IPC). Offset persisted in `app_config` (`panel-offset-x`, `panel-offset-y`).
- Window role detection: renderer checks `window.electronAPI.getWindowRole()` → `'icon'` or `'panel'`. App.vue conditionally renders FloatingIcon or TaskPanel.

### Main Process (`src/main/`)
- `index.js` — Entry: initDatabase → createIconWindow → createPanelWindow → registerImageProtocol → createTray → registerAllHandlers → migration check → reminder scheduler
- `window-manager.js` — Dual BrowserWindow management (72x72 icon, 400x650 panel), `moveBoth(dx,dy)` for icon drag, `movePanel(x,y)` for panel drag, offset persistence
- `tray.js` — System tray (Show/Hide Icon, Toggle Panel, Show Both, Quit)
- `preload.js` — contextBridge API for all IPC channels
- `database/` — `connection.js` (sql.js singleton with WAL mode), `schema.js` (4 tables), `helpers.js` (stmtAll/stmtGet/stmtRun/stmtCount), `migrations-runner.js` (v2 adds background_image + image_display_mode columns)
- `ipc/` — task/migration/config/window/file handlers
- `services/` — `migration.service.js`, `notification.service.js` (dual: native + in-app), `reminder.service.js`, `image-protocol.service.js` (custom `todo-img://` protocol for local images)

### Renderer Process (`src/renderer/`)
- **Stores**: `task.store.js` (CRUD + assignRandomImage), `ui.store.js` (expand/date/migration/count/iconColor/opacity), `config.store.js` (deadline rules)
- **Router**: `/` → MainView, `/settings` → SettingsView (panel window only)
- **i18n**: `locales/zh-CN.json`, `locales/en.json` — all UI text wrapped with `$t()`
- **Composables**: `useDrag.js` (dual-mode: `move-both` for icon, `move-panel` for title bar), `useDeadlineColor.js` (returns translation keys + params)

### IPC Channels
- Task: `task:get-by-date`, `task:create`, `task:update`, `task:delete`, `task:get-migrated`
- Migration: `migration:check`, `migration:trigger`, `migration:get-logs`
- Config: `config:get`, `config:set`, `config:get-deadline-rules`, `config:set-deadline-rules`
- Window: `window:toggle-panel`, `window:move-both`, `window:move-panel`, `window:save-offset`, `window:get-role`
- File: `file:scan-images`, `file:validate-directory`, `image:set-directory`, `dialog:open-directory`
- Push: `toast:show`, `migration:occurred`

### Database
- File: `%APPDATA%/windos-todo/todo.db`
- Tables: `tasks` (17 columns incl. background_image, image_display_mode), `migration_log`, `app_config`, `deadline_color_rules`, `_schema_version`
- Config keys: `last-open-date`, `window-x`, `window-y`, `panel-offset-x`, `panel-offset-y`, `schema-version`, `language`, `image-directory`, `icon-color`, `icon-opacity`

### Settings
- Language switcher (zh-CN / en) — persisted, instant switch
- Icon style: color picker + opacity slider (30-100%)
- Image directory: folder picker → scans for .jpg/.png/.gif/.webp/.bmp → shows count
- Deadline color rules: overdue/due_today/nearing/normal with customizable hex colors
- Image display mode: fit/stretch/pixel per-task
