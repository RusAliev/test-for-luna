<template>
  <div class="edit-page">
    <div class="edit-header">
      <h1>{{ pageTitle }}</h1>
      <div class="header-actions">
        <button
          class="btn btn--secondary"
          :disabled="!canUndo"
          title="Отменить (Ctrl+Z)"
          @click="undo"
        >
          ↶ Отменить
        </button>
        <button
          class="btn btn--secondary"
          :disabled="!canRedo"
          title="Повторить (Shift+Ctrl+Z)"
          @click="redo"
        >
          ↷ Повторить
        </button>
      </div>
    </div>

    <div class="edit-content">
      <div class="form-group">
        <label :for="titleInputId">Название заметки</label>
        <input
          :id="titleInputId"
          v-model="localTitle"
          type="text"
          class="input"
          placeholder="Введите название заметки"
          @input="handleChange"
        />
      </div>

      <div class="form-group">
        <div class="todos-header">
          <label>Список задач</label>
          <button class="btn btn--outline btn--small" type="button" @click="addTodo">
            + Добавить задачу
          </button>
        </div>

        <div v-if="localTodos.length === 0" class="empty-todos">
          <p>Нет задач. Добавьте первую задачу.</p>
        </div>

        <div v-else class="todos-list">
          <TodoItem
            v-for="todo in localTodos"
            :key="todo.id"
            :todo="todo"
            :auto-edit="newlyAddedTodoId === todo.id"
            @update:text="(text: string) => updateTodoText(todo.id, text)"
            @update:completed="(completed: boolean) => updateTodoCompleted(todo.id, completed)"
            @delete="deleteTodo(todo.id)"
          />
        </div>
      </div>
    </div>

    <div :class="{ 'edit-footer': true, 'edit-footer--reverse': props.mode === 'create' }">
      <button
        v-if="props.mode === 'edit'"
        type="button"
        class="btn btn--danger"
        @click="editForm.openDeleteModal"
      >
        Удалить заметку
      </button>
      <div class="footer-actions">
        <button type="button" class="btn btn--secondary" @click="editForm.handleCancel">
          Отмена
        </button>
        <button type="button" class="btn btn--primary" @click="editForm.handleSave">
          Сохранить
        </button>
      </div>
    </div>

    <ConfirmModal
      v-if="showCancelModal"
      :title="cancelModalTitle"
      :message="cancelModalMessage"
      :confirm-text="cancelModalConfirmText"
      :cancel-text="cancelModalCancelText"
      type="danger"
      @confirm="editForm.confirmCancel"
      @cancel="editForm.closeCancelModal"
    />

    <ConfirmModal
      v-if="showDeleteModal && props.mode === 'edit'"
      :title="editForm.deleteModalConfig.title"
      :message="editForm.deleteModalConfig.message"
      :confirm-text="editForm.deleteModalConfig.confirmText"
      :cancel-text="editForm.deleteModalConfig.cancelText"
      type="danger"
      @confirm="editForm.confirmDelete"
      @cancel="editForm.closeDeleteModal"
    />

    <AlertModal
      v-if="showAlertModal"
      :title="alertTitle"
      :message="alertMessage"
      @close="closeAlert"
    />
  </div>
</template>

<script setup lang="ts">
import { watch, onMounted, useId } from 'vue'
import { useNoteForm } from '~/composables/useNoteForm'
import { useEditNoteForm } from '~/composables/useEditNoteForm'
import TodoItem from '~/components/TodoItem.vue'
import ConfirmModal from '~/components/ConfirmModal.vue'
import AlertModal from '~/components/AlertModal.vue'
import type { Note } from '~/types/notes'

const props = withDefaults(
  defineProps<{
    pageTitle: string
    mode: 'create' | 'edit'
    note?: Note | null
    cancelModalTitle?: string
    cancelModalMessage?: string
    cancelModalConfirmText?: string
    cancelModalCancelText?: string
  }>(),
  {
    note: null,
    cancelModalTitle: 'Отменить?',
    cancelModalMessage: 'Несохранённые изменения будут потеряны.',
    cancelModalConfirmText: 'Отменить',
    cancelModalCancelText: 'Продолжить'
  }
)

const emit = defineEmits<{
  save: [payload: { title: string; todos: { id: string; text: string; completed: boolean }[] }]
  cancel: []
  delete: []
}>()

const titleInputId = useId()

const form = useNoteForm({})
const {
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
  showAlertModal,
  alertTitle,
  alertMessage,
  closeAlert,
  newlyAddedTodoId,
  initializeFromNote,
  pushToHistory
} = form

const showCancelModal = ref(false)
const showDeleteModal = ref(false)
const modals = { showCancelModal, showDeleteModal }

const editForm = useEditNoteForm(
  props,
  { localTitle, localTodos, showAlert: form.showAlert },
  modals,
  emit
)

watch(
  () => props.note,
  (newNote) => {
    if (newNote && props.mode === 'edit') {
      initializeFromNote(newNote.title, newNote.todos)
    }
  },
  { immediate: true }
)

onMounted(() => {
  if (props.mode === 'create') {
    pushToHistory()
  }
})
</script>

<style scoped lang="scss">
@use '~/assets/scss/variables' as *;
@use '~/assets/scss/mixins' as *;

.edit-page {
  max-width: 800px;
  margin: 0 auto;
}

.edit-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;

  h1 {
    font-size: 28px;
    color: $text-color;
  }

  .header-actions {
    display: flex;
    gap: 10px;
  }

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;

    h1 {
      font-size: 24px;
    }
  }
}

.edit-content {
  @include card;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 25px;

  &:last-child {
    margin-bottom: 0;
  }

  label {
    display: block;
    margin-bottom: 8px;
    font-weight: 500;
    color: $text-color;
  }
}

.input {
  width: 100%;
  padding: 12px;
  border: 2px solid $border-color;
  border-radius: 6px;
  font-size: 16px;
  transition: border-color 0.2s ease;

  &:focus {
    outline: none;
    border-color: $primary-color;
  }
}

.todos-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}

.btn--small {
  padding: 8px 16px;
  font-size: 13px;
}

.empty-todos {
  padding: 20px;
  text-align: center;
  color: $text-light;
}

.todos-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.edit-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;

  &--reverse {
    flex-direction: row-reverse;
  }

  .footer-actions {
    display: flex;
    gap: 10px;
  }

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 15px;

    .footer-actions {
      width: 100%;

      .btn {
        flex: 1;
      }
    }
  }
}
</style>
