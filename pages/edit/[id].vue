<template>
  <div class="container">
    <div v-if="!note" class="not-found">
      <h2>Заметка не найдена</h2>
      <button class="btn btn--primary" @click="goHome">Вернуться на главную</button>
    </div>

    <EditNoteForm
      v-else
      :key="`edit-${noteId}`"
      page-title="Редактирование заметки"
      mode="edit"
      :note="note"
      cancel-modal-title="Отменить изменения?"
      cancel-modal-message="У вас есть несохраненные изменения. Вы уверены, что хотите отменить редактирование?"
      cancel-modal-confirm-text="Отменить"
      cancel-modal-cancel-text="Продолжить редактирование"
      @save="onSave"
      @cancel="goHome"
      @delete="onDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useNotesStore } from '~/stores/notes'
import EditNoteForm from '~/components/EditNoteForm.vue'

useHead({
  title: 'Редактирование заметки'
})

const route = useRoute()
const notesStore = useNotesStore()

const noteId = computed(() => route.params.id as string)
const note = computed(() => (noteId.value ? notesStore.getNoteById(noteId.value) : null))

function onSave(payload: { title: string; todos: { id: string; text: string; completed: boolean }[] }) {
  if (!noteId.value || !note.value) return
  notesStore.updateNote(noteId.value, payload.title, payload.todos)
  goHome()
}

function onDelete() {
  if (noteId.value) {
    notesStore.deleteNote(noteId.value)
    goHome()
  }
}

function goHome() {
  navigateTo('/')
}
</script>

<style scoped lang="scss">
@use '~/assets/scss/variables' as *;

.not-found {
  text-align: center;
  padding: 60px 20px;

  h2 {
    margin-bottom: 20px;
    color: $text-color;
  }
}
</style>
