import { ref, nextTick } from 'vue'
import type { TodoItem } from '~/types/notes'
import { useHistory } from '~/composables/useHistory'
import { useKeyboardShortcuts } from '~/composables/useKeyboardShortcuts'
import { generateId } from '~/utils/id'

function deepCloneTodos(todos: TodoItem[]): TodoItem[] {
  return JSON.parse(JSON.stringify(todos))
}

export function useNoteForm(options: {
  initialTitle?: string
  initialTodos?: TodoItem[]
  onInitialize?: () => void
}) {
  const localTitle = ref(options.initialTitle ?? '')
  const localTodos = ref<TodoItem[]>(options.initialTodos ? deepCloneTodos(options.initialTodos) : [])
  const showAlertModal = ref(false)
  const alertMessage = ref('')
  const alertTitle = ref('Ошибка')
  const newlyAddedTodoId = ref<string | null>(null)

  const { canUndo, canRedo, saveToHistory, undo: performUndo, redo: performRedo } = useHistory()

  const undo = () => {
    const state = performUndo()
    if (state) {
      localTitle.value = state.title
      localTodos.value = deepCloneTodos(state.todos)
    }
  }

  const redo = () => {
    const state = performRedo()
    if (state) {
      localTitle.value = state.title
      localTodos.value = deepCloneTodos(state.todos)
    }
  }

  const pushToHistory = () => {
    saveToHistory({
      title: localTitle.value,
      todos: deepCloneTodos(localTodos.value)
    })
  }

  const handleChange = () => {
    pushToHistory()
  }

  const addTodo = () => {
    const newTodo: TodoItem = {
      id: generateId(),
      text: '',
      completed: false
    }
    localTodos.value = [...localTodos.value, newTodo]
    newlyAddedTodoId.value = newTodo.id
    nextTick(() => {
      setTimeout(() => {
        newlyAddedTodoId.value = null
      }, 200)
    })
    pushToHistory()
  }

  const updateTodoText = (id: string, text: string) => {
    const todo = localTodos.value.find(t => t.id === id)
    if (todo) {
      localTodos.value = localTodos.value.map(t =>
        t.id === id ? { ...t, text } : t
      )
      pushToHistory()
    }
  }

  const updateTodoCompleted = (id: string, completed: boolean) => {
    const todo = localTodos.value.find(t => t.id === id)
    if (todo) {
      localTodos.value = localTodos.value.map(t =>
        t.id === id ? { ...t, completed } : t
      )
      pushToHistory()
    }
  }

  const deleteTodo = (id: string) => {
    const index = localTodos.value.findIndex(t => t.id === id)
    if (index !== -1) {
      localTodos.value = localTodos.value.filter(t => t.id !== id)
      pushToHistory()
    }
  }

  const showAlert = (message: string, title = 'Ошибка') => {
    alertMessage.value = message
    alertTitle.value = title
    showAlertModal.value = true
  }

  const closeAlert = () => {
    showAlertModal.value = false
  }

  const initializeFromNote = (title: string, todos: TodoItem[]) => {
    localTitle.value = title
    localTodos.value = deepCloneTodos(todos)
    pushToHistory()
  }

  useKeyboardShortcuts({
    onUndo: undo,
    onRedo: redo
  })

  return {
    localTitle,
    localTodos,
    canUndo,
    canRedo,
    undo,
    redo,
    handleChange,
    addTodo,
    updateTodoText,
    updateTodoCompleted,
    deleteTodo,
    pushToHistory,
    showAlertModal,
    alertMessage,
    alertTitle,
    showAlert,
    closeAlert,
    newlyAddedTodoId,
    initializeFromNote
  }
}
