import { onMounted, onUnmounted } from 'vue'

export function useKeyboardShortcuts(handlers: {
  onUndo?: () => void
  onRedo?: () => void
}) {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      // Check for redo first (Ctrl+Shift+Z or Ctrl+Y)
      if (e.shiftKey && (e.key === 'Z' || e.key === 'z') && handlers.onRedo) {
        e.preventDefault()
        handlers.onRedo()
      } else if (e.key === 'y' && handlers.onRedo) {
        // Also support Ctrl+Y for redo
        e.preventDefault()
        handlers.onRedo()
      } else if (!e.shiftKey && (e.key === 'z' || e.key === 'Z') && handlers.onUndo) {
        // Undo only if Shift is NOT pressed
        e.preventDefault()
        handlers.onUndo()
      }
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeyDown)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown)
  })
}
