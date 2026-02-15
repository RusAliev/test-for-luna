<template>
  <div class="note-card">
    <div class="note-card__header">
      <h3 class="note-card__title">{{ note.title }}</h3>
      <div class="note-card__actions">
        <button
          class="btn-icon"
          title="Редактировать"
          aria-label="Редактировать"
          @click="$emit('edit')"
        >
          ✏️
        </button>
        <button
          class="btn-icon btn-icon--danger"
          title="Удалить"
          aria-label="Удалить"
          @click="$emit('delete')"
        >
          🗑️
        </button>
      </div>
    </div>
    <div class="note-card__content">
      <div v-if="note.todos.length === 0" class="note-card__empty">
        Нет задач
      </div>
      <ul v-else class="note-card__todos">
        <li
          v-for="todo in displayedTodos"
          :key="todo.id"
          class="todo-preview"
          :class="{ 'todo-preview--completed': todo.completed }"
        >
          <span class="todo-preview__checkbox">☐</span>
          <span class="todo-preview__text">{{ todo.text || '(Без названия)' }}</span>
        </li>
        <li v-if="note.todos.length > maxDisplay" class="todo-preview todo-preview--more">
          ... и еще {{ note.todos.length - maxDisplay }} {{ pluralize(note.todos.length - maxDisplay) }}
        </li>
      </ul>
    </div>
    <div class="note-card__footer">
      <span class="note-card__date">
        {{ formatDate(note.updatedAt) }}
      </span>
      <span class="note-card__stats">
        {{ completedCount }}/{{ note.todos.length }} выполнено
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Note } from '~/types/notes'

interface Props {
  note: Note
}

const props = defineProps<Props>()

defineEmits<{
  edit: []
  delete: []
}>()

const maxDisplay = 3

const displayedTodos = computed(() => {
  return props.note.todos.slice(0, maxDisplay)
})

const completedCount = computed(() => {
  return props.note.todos.filter(todo => todo.completed).length
})

const formatDate = (timestamp: number) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) {
    return 'Сегодня'
  } else if (days === 1) {
    return 'Вчера'
  } else if (days < 7) {
    return `${days} дня назад`
  } else {
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    })
  }
}

const pluralize = (count: number) => {
  const lastDigit = count % 10
  const lastTwoDigits = count % 100

  if (lastTwoDigits >= 11 && lastTwoDigits <= 19) {
    return 'задач'
  } else if (lastDigit === 1) {
    return 'задача'
  } else if (lastDigit >= 2 && lastDigit <= 4) {
    return 'задачи'
  } else {
    return 'задач'
  }
}
</script>

<style scoped lang="scss">
@use '~/assets/scss/variables' as *;
@use '~/assets/scss/mixins' as *;
.note-card {
  @include card;
  display: flex;
  flex-direction: column;
  height: 100%;
  cursor: pointer;
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-2px);
  }
}

.note-card__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
  gap: 10px;
}

.note-card__title {
  font-size: 20px;
  font-weight: 600;
  color: $text-color;
  flex: 1;
  margin: 0;
  word-break: break-word;
}

.note-card__actions {
  display: flex;
  gap: 5px;
  flex-shrink: 0;
}

.btn-icon {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 5px;
  border-radius: 4px;
  transition: background-color 0.2s ease;
  opacity: 0.7;

  &:hover {
    opacity: 1;
    background-color: rgba(0, 0, 0, 0.05);
  }

  &--danger:hover {
    background-color: rgba(231, 76, 60, 0.1);
  }
}

.note-card__content {
  flex: 1;
  margin-bottom: 15px;
}

.note-card__empty {
  color: $text-light;
  font-style: italic;
  padding: 10px 0;
}

.note-card__todos {
  list-style: none;
  padding: 0;
  margin: 0;
}

.todo-preview {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  font-size: 14px;
  color: $text-color;

  &--completed {
    opacity: 0.6;
    text-decoration: line-through;
  }

  &--more {
    color: $text-light;
    font-style: italic;
  }
}

.todo-preview__checkbox {
  font-size: 16px;
  flex-shrink: 0;
}

.todo-preview__text {
  flex: 1;
  word-break: break-word;
}

.note-card__footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 15px;
  border-top: 1px solid $border-color;
  font-size: 12px;
  color: $text-light;
}

.note-card__date {
  flex: 1;
}

.note-card__stats {
  font-weight: 500;
}
</style>
