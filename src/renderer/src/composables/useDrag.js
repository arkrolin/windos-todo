import { onMounted, onUnmounted, ref } from 'vue'

/**
 * @param {Ref} elementRef - template ref
 * @param {'move-both'|'move-panel'} mode - drag mode
 */
export function useDrag(elementRef, mode = 'move-both') {
  const isDragging = ref(false)
  let startScreenX = 0
  let startScreenY = 0
  let dragged = false
  const DRAG_THRESHOLD = 3

  function onMouseDown(e) {
    if (e.button !== 0) return
    startScreenX = e.screenX
    startScreenY = e.screenY
    dragged = false
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
    e.preventDefault()
  }

  function onMouseMove(e) {
    const dx = e.screenX - startScreenX
    const dy = e.screenY - startScreenY
    if (!dragged && (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD)) {
      dragged = true
      isDragging.value = true
    }
    if (!dragged) return

    if (mode === 'move-both') {
      // Update start to current so we send incremental deltas
      startScreenX = e.screenX
      startScreenY = e.screenY
      window.electronAPI.moveBoth(dx, dy)
    } else if (mode === 'move-panel') {
      startScreenX = e.screenX
      startScreenY = e.screenY
      window.electronAPI.movePanel(e.screenX, e.screenY)
    }
  }

  function onMouseUp() {
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
    isDragging.value = false
    if (dragged) {
      window.electronAPI.saveOffset()
    }
  }

  onMounted(() => {
    const el = elementRef.value
    if (!el) return
    el.addEventListener('mousedown', onMouseDown)
  })

  onUnmounted(() => {
    const el = elementRef.value
    if (el) el.removeEventListener('mousedown', onMouseDown)
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
  })

  return { isDragging, wasDragged: () => dragged }
}
