import { protocol, net } from 'electron'

let allowedDir = null

export function setImageDirectory(dir) {
  allowedDir = dir ? dir.replace(/\\/g, '/') : null
}

export function getImageDirectory() {
  return allowedDir
}

export function registerImageProtocol() {
  protocol.handle('todo-img', (request) => {
    try {
      const url = new URL(request.url)
      const filePath = decodeURIComponent(url.pathname).replace(/^\//, '')
      const normalized = filePath.replace(/\\/g, '/')
      if (allowedDir && normalized.startsWith(allowedDir)) {
        return net.fetch('file:///' + normalized)
      }
    } catch (_) {}
    return new Response(null, { status: 404 })
  })
}
