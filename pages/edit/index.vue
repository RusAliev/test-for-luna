<template>
  <div class="container">
    <EditNoteForm
      key="create"
      page-title="Создание новой заметки"
      mode="create"
      :cancel-modal-title="'Отменить создание?'"
      :cancel-modal-message="'Вы уверены, что хотите отменить создание заметки? Все введенные данные будут потеряны.'"
      cancel-modal-confirm-text="Отменить"
      cancel-modal-cancel-text="Продолжить создание"
      @save="onSave"
      @cancel="goHome"
    />
  </div>
</template>

<script setup lang="ts">
import { useNotesStore } from '~/stores/notes'
import EditNoteForm from '~/components/EditNoteForm.vue'

useHead({
  title: 'Новая заметка'
})

const notesStore = useNotesStore()

function onSave(payload: { title: string; todos: { id: string; text: string; completed: boolean }[] }) {
  notesStore.createNote(payload.title, payload.todos)
  goHome()
}

function goHome() {
  navigateTo('/')
}
</script>
