import type { Ref } from 'vue'
import type { TodoItem, Note } from '~/types/notes'
import { DELETE_NOTE_MODAL } from '~/constants/modalConfig'

export type EditNoteFormProps = {
  mode: 'create' | 'edit'
  note?: Note | null
}

export interface EditNoteFormForm {
  localTitle: Ref<string>
  localTodos: Ref<TodoItem[]>
  showAlert: (message: string, title?: string) => void
}

export interface EditNoteFormModals {
  showCancelModal: Ref<boolean>
  showDeleteModal: Ref<boolean>
}

export function useEditNoteForm(
  props: EditNoteFormProps,
  form: EditNoteFormForm,
  modals: EditNoteFormModals,
  emit: {
    (e: 'save', payload: { title: string; todos: TodoItem[] }): void
    (e: 'cancel'): void
    (e: 'delete'): void
  }
) {
  watch(
    () => props.mode,
    () => {
      modals.showCancelModal.value = false
      modals.showDeleteModal.value = false
    },
    { immediate: true }
  )

  function hasUnsavedChanges(): boolean {
    const { localTitle, localTodos } = form
    if (props.mode === 'create') {
      return !!localTitle.value.trim() || localTodos.value.length > 0
    }
    const note = props.note
    if (!note) return false
    return (
      JSON.stringify({ title: localTitle.value, todos: localTodos.value }) !==
      JSON.stringify({ title: note.title, todos: note.todos })
    )
  }

  function handleCancel() {
    if (hasUnsavedChanges()) {
      modals.showCancelModal.value = true
    } else {
      emit('cancel')
    }
  }

  function confirmCancel() {
    modals.showCancelModal.value = false
    emit('cancel')
  }

  function confirmDelete() {
    modals.showDeleteModal.value = false
    emit('delete')
  }

  function openDeleteModal() {
    modals.showDeleteModal.value = true
  }

  function closeCancelModal() {
    modals.showCancelModal.value = false
  }

  function closeDeleteModal() {
    modals.showDeleteModal.value = false
  }

  function handleSave() {
    const { localTitle, localTodos, showAlert } = form
    if (!localTitle.value.trim()) {
      showAlert('Пожалуйста, введите название заметки')
      return
    }
    if (props.mode === 'edit' && !props.note) {
      showAlert('Заметка не найдена')
      return
    }
    emit('save', {
      title: localTitle.value.trim(),
      todos: localTodos.value
    })
  }

  return {
    handleCancel,
    confirmCancel,
    confirmDelete,
    openDeleteModal,
    closeCancelModal,
    closeDeleteModal,
    handleSave,
    deleteModalConfig: DELETE_NOTE_MODAL
  }
}
