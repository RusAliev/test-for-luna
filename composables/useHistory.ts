import { ref, computed } from 'vue'
import type { HistoryState } from '~/types/notes'

export function useHistory(maxSize = 50) {
  const history = ref<HistoryState[]>([])
  const historyIndex = ref(-1)

  const canUndo = computed(() => historyIndex.value > 0)
  const canRedo = computed(() => historyIndex.value < history.value.length - 1)

  const saveToHistory = (state: HistoryState) => {
    if (historyIndex.value < history.value.length - 1) {
      history.value = history.value.slice(0, historyIndex.value + 1)
    }

    history.value.push(state)
    historyIndex.value = history.value.length - 1

    if (history.value.length > maxSize) {
      history.value.shift()
      historyIndex.value--
    }
  }

  const undo = (): HistoryState | null => {
    if (canUndo.value && historyIndex.value > 0) {
      historyIndex.value--
      const state = history.value[historyIndex.value]
      if (state) {
        return state
      }
    }
    return null
  }

  const redo = (): HistoryState | null => {
    if (canRedo.value && historyIndex.value < history.value.length - 1) {
      historyIndex.value++
      const state = history.value[historyIndex.value]
      if (state) {
        return state
      }
    }
    return null
  }

  const resetHistory = () => {
    history.value = []
    historyIndex.value = -1
  }

  return {
    history,
    historyIndex,
    canUndo,
    canRedo,
    saveToHistory,
    undo,
    redo,
    resetHistory
  }
}
