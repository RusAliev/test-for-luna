<template>
  <div class="container">
    <div class="header">
      <h1>Мои заметки</h1>
      <button class="btn btn--primary" @click="goToCreate">
        <span>+</span> Создать заметку
      </button>
    </div>

    <div v-if="notes.length === 0" class="empty-state">
      <p>У вас пока нет заметок</p>
      <button class="btn btn--primary" @click="goToCreate">
        Создать первую заметку
      </button>
    </div>

    <div v-else class="notes-grid">
      <NoteCard
        v-for="note in notes"
        :key="note.id"
        :note="note"
        @edit="goToEdit(note.id)"
        @delete="handleDelete(note.id)"
      />
    </div>

    <ConfirmModal
      v-if="showDeleteModal"
      title="Удалить заметку?"
      message="Вы уверены, что хотите удалить эту заметку? Это действие нельзя отменить."
      confirm-text="Удалить"
      cancel-text="Отмена"
      type="danger"
      @confirm="confirmDelete"
      @cancel="showDeleteModal = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useNotesStore } from '~/stores/notes'
import NoteCard from '~/components/NoteCard.vue'
import ConfirmModal from '~/components/ConfirmModal.vue'

useHead({
  title: 'Мои заметки'
})

const notesStore = useNotesStore()
const notes = computed(() => notesStore.notes)

const showDeleteModal = ref(false)
const noteToDelete = ref<string | null>(null)

const goToCreate = () => {
  navigateTo('/edit')
}

const goToEdit = (id: string) => {
  navigateTo(`/edit/${id}`)
}

const handleDelete = (id: string) => {
  noteToDelete.value = id
  showDeleteModal.value = true
}

const confirmDelete = () => {
  if (noteToDelete.value) {
    notesStore.deleteNote(noteToDelete.value)
    noteToDelete.value = null
  }
  showDeleteModal.value = false
}
</script>

<style scoped lang="scss">
@use '~/assets/scss/variables' as *;
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;

  h1 {
    font-size: 32px;
    color: $text-color;
  }

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 20px;
    align-items: flex-start;

    h1 {
      font-size: 24px;
    }
  }
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: $text-light;

  p {
    font-size: 18px;
    margin-bottom: 20px;
  }
}

.notes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}
</style>
