<template>
  <div class="todo-item">
    <input
      :id="`todo-${todo.id}`"
      type="checkbox"
      :checked="todo.completed"
      class="todo-item__checkbox"
      @change="handleToggle"
    />
    <label :for="`todo-${todo.id}`" class="todo-item__label">
      <input
        v-if="isEditing"
        ref="inputRef"
        v-model="editText"
        type="text"
        class="todo-item__input"
        @blur="finishEdit"
        @keydown.enter="finishEdit"
        @keydown.escape="cancelEdit"
      />
      <div
        v-else
        class="todo-item__text-wrapper"
        @click="handleTextClick"
      >
        <span
          class="todo-item__text"
          :class="{ 'todo-item__text--completed': todo.completed }"
        >
          {{ todo.text || '(Без названия)' }}
        </span>
      </div>
    </label>
    <button
      v-if="!isEditing && !todo.completed"
      class="todo-item__edit"
      title="Редактировать задачу"
      aria-label="Редактировать задачу"
      @click="startEdit"
    >
      ✏️
    </button>
    <button
      class="todo-item__delete"
      title="Удалить задачу"
      aria-label="Удалить задачу"
      @click="$emit('delete')"
    >
      ×
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch, onMounted } from 'vue'
import type { TodoItem } from '~/types/notes'

interface Props {
  todo: TodoItem
  autoEdit?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  autoEdit: false
})

const emit = defineEmits<{
  'update:text': [text: string]
  'update:completed': [completed: boolean]
  delete: []
}>()

const isEditing = ref(false)
const editText = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

const startEdit = () => {
  if (!props.todo.completed) {
    isEditing.value = true
    editText.value = props.todo.text
    nextTick(() => {
      inputRef.value?.focus()
      inputRef.value?.select()
    })
  }
}

const handleTextClick = () => {
  if (!props.todo.completed) {
    startEdit()
  }
}

// Auto-start editing for new empty todos
watch(() => props.autoEdit, (newValue) => {
  if (newValue && !props.todo.text && !props.todo.completed && !isEditing.value) {
    // Use nextTick with a small delay to ensure DOM is ready
    nextTick(() => {
      setTimeout(() => {
        if (!isEditing.value) {
          startEdit()
        }
      }, 50)
    })
  }
}, { immediate: true })

// Also check on mount in case autoEdit is already true
onMounted(() => {
  if (props.autoEdit && !props.todo.text && !props.todo.completed && !isEditing.value) {
    setTimeout(() => {
      if (!isEditing.value) {
        startEdit()
      }
    }, 50)
  }
})

const finishEdit = () => {
  if (isEditing.value) {
    emit('update:text', editText.value.trim())
    isEditing.value = false
  }
}

const cancelEdit = () => {
  editText.value = props.todo.text
  isEditing.value = false
}

const handleToggle = (e: Event) => {
  const target = e.target as HTMLInputElement
  emit('update:completed', target.checked)
}
</script>

<style scoped lang="scss">
@use '~/assets/scss/variables' as *;
.todo-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background-color: #fafafa;
  border-radius: 6px;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: #f0f0f0;

    .todo-item__delete {
      opacity: 1;
    }

    .todo-item__edit {
      opacity: 1;
    }
  }
}

.todo-item__checkbox {
  width: 20px;
  height: 20px;
  cursor: pointer;
  flex-shrink: 0;
  accent-color: $primary-color;
}

.todo-item__label {
  flex: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  min-height: 24px;
}

.todo-item__text-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: text;
}

.todo-item__text {
  flex: 1;
  font-size: 15px;
  color: $text-color;
  word-break: break-word;
  user-select: none;

  &--completed {
    text-decoration: line-through;
    opacity: 0.6;
  }
}

.todo-item__edit {
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
  padding: 4px;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  opacity: 0;
  transition: all 0.2s ease;
  flex-shrink: 0;

  &:hover {
    background-color: rgba(74, 144, 226, 0.1);
    opacity: 1;
  }

  &:active {
    transform: scale(0.9);
  }
}


.todo-item__input {
  flex: 1;
  padding: 4px 8px;
  border: 2px solid $primary-color;
  border-radius: 4px;
  font-size: 15px;
  font-family: inherit;
  background: white;

  &:focus {
    outline: none;
  }
}

.todo-item__delete {
  background: none;
  border: none;
  font-size: 24px;
  color: $danger-color;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  opacity: 0;
  transition: all 0.2s ease;
  flex-shrink: 0;

  &:hover {
    background-color: rgba(231, 76, 60, 0.1);
  }

  &:active {
    transform: scale(0.9);
  }
}
</style>
