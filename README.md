# Windos Todo

A Windows desktop todo application with a floating icon, daily task migration, and visual deadline tracking.

## Features

- **Floating Icon** — 72×72 desktop widget with live task count badge, always on top
- **Dual-Window Panel** — Click the icon to open a 400×650 panel to the right; icon stays visible
- **Drag & Dock** — Drag the icon to reposition both windows together; drag the panel title bar to adjust its position independently. Relative offset is remembered.
- **Task CRUD** — Create, edit, delete tasks with progress tracking (0-100%), importance labels (High / Medium / Low), and deadlines
- **Daily Migration** — Unfinished tasks automatically carry forward to the current day with progress preserved. Migrated tasks are highlighted in red with full provenance history.
- **Deadline Colors** — Customizable color rules (Overdue / Due Today / Nearing / Normal) with user-defined thresholds and hex colors
- **Reminder Notifications** — Dual notification: Windows native toast + in-app alert, with configurable trigger times
- **Card-Style UI** — Each task rendered as an elevated card with importance-colored accent border, hover effects, and optional background images
- **Background Images** — Set a local image directory; new todos randomly pick a background. Supports fit / stretch / original pixel display modes
- **i18n** — Full Chinese (zh-CN) and English (en) support, switchable in Settings
- **Icon Customization** — Adjust icon color and transparency in Settings

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Desktop Shell | Electron |
| Build | Vite (electron-vite) |
| UI | Vue 3 (Composition API) + Ant Design Vue |
| State | Pinia |
| Routing | Vue Router |
| i18n | vue-i18n |
| Database | sql.js (WASM SQLite) |
| Date | dayjs |

## Getting Started

```bash
# Install dependencies
npm install

# Development (hot-reload)
npm run dev

# Production build
npm run build

# Package NSIS installer
npm run package
```

## Project Structure

```
src/
├── main/                    # Electron main process
│   ├── index.js             # App entry, lifecycle
│   ├── window-manager.js    # Dual-window management (icon + panel)
│   ├── tray.js              # System tray
│   ├── preload.js           # contextBridge IPC API
│   ├── database/            # SQLite schema, helpers, migrations
│   ├── ipc/                 # IPC handlers (task, migration, config, window, file)
│   └── services/            # Migration, notification, reminder, image protocol
├── renderer/                # Vue 3 renderer
│   └── src/
│       ├── App.vue          # Root: role-based rendering (icon vs panel)
│       ├── components/      # layout/, task/, migration/, settings/
│       ├── views/           # MainView, SettingsView
│       ├── stores/          # Pinia: task, ui, config
│       ├── composables/     # useDrag, useDeadlineColor
│       ├── locales/         # zh-CN.json, en.json
│       └── router/          # Vue Router config
└── shared/                  # Shared constants
    └── ipc-channels.js      # IPC channel name constants
```

## Architecture

Two independent `BrowserWindow` instances:

- **Icon Window** — 72×72, frameless, transparent, always-on-top, skip-taskbar. Dragging it calls `moveBoth(dx, dy)` to move both windows in sync.
- **Panel Window** — 400×650, frameless, positioned relative to the icon window. Dragging its title bar calls `movePanel(x, y)`, updating the stored offset. The offset is persisted in `app_config` and restored on next open.

The renderer detects its role via `window.electronAPI.getWindowRole()` and renders either `FloatingIcon` or `TaskPanel` accordingly.

## License

MIT
