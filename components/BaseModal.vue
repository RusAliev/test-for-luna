<template>
  <Teleport to="body">
    <div
      ref="overlayRef"
      class="modal-overlay"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      :aria-describedby="bodyId"
      @click.self="handleOverlayClick"
      @keydown.escape="handleEscape"
    >
      <div
        ref="modalRef"
        class="modal"
        :class="modalClass"
        tabindex="-1"
        @keydown.tab="handleTab"
      >
        <div v-if="$slots.header || title" class="modal__header">
          <slot name="header">
            <h2 :id="titleId" class="modal__title">{{ title }}</h2>
          </slot>
        </div>
        <div v-if="$slots.default" :id="bodyId" class="modal__body">
          <slot />
        </div>
        <div v-if="$slots.footer" class="modal__footer">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'

interface Props {
  title?: string
  modalClass?: string
  closeOnOverlay?: boolean
  closeOnEscape?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  closeOnOverlay: false,
  closeOnEscape: true
})

const emit = defineEmits<{
  close: []
}>()

const overlayRef = ref<HTMLElement | null>(null)
const modalRef = ref<HTMLElement | null>(null)
const titleId = `modal-title-${Math.random().toString(36).slice(2, 9)}`
const bodyId = `modal-body-${Math.random().toString(36).slice(2, 9)}`
const focusableSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

let previousActiveElement: HTMLElement | null = null

const handleOverlayClick = () => {
  if (props.closeOnOverlay) {
    emit('close')
  }
}

const handleEscape = (e: KeyboardEvent) => {
  if (props.closeOnEscape && e.key === 'Escape') {
    emit('close')
  }
}

const getFocusableElements = () => {
  if (!modalRef.value) return []
  return Array.from(modalRef.value.querySelectorAll<HTMLElement>(focusableSelector))
}

const handleTab = (e: KeyboardEvent) => {
  if (e.key !== 'Tab') return
  const focusable = getFocusableElements()
  if (focusable.length === 0) return

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (!first || !last) return

  if (e.shiftKey) {
    if (document.activeElement === first) {
      e.preventDefault()
      last.focus()
    }
  } else {
    if (document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }
}

onMounted(() => {
  previousActiveElement = document.activeElement as HTMLElement | null
  document.body.style.overflow = 'hidden'

  nextTick(() => {
    modalRef.value?.focus()
    const focusable = getFocusableElements()
    const firstFocusable = focusable[0]
    if (firstFocusable) {
      firstFocusable.focus()
    }
  })
})

onUnmounted(() => {
  document.body.style.overflow = ''
  previousActiveElement?.focus()
})
</script>

<style scoped lang="scss">
@use '~/assets/scss/variables' as *;
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.modal {
  background: $card-bg;
  border-radius: 8px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  max-width: 500px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideUp 0.2s ease;
  outline: none;

  @media (max-width: 768px) {
    max-width: 100%;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal__header {
  padding: 20px 24px;
  border-bottom: 1px solid $border-color;
}

.modal__title {
  font-size: 20px;
  font-weight: 600;
  color: $text-color;
  margin: 0;
}

.modal__body {
  padding: 24px;
}

.modal__message {
  font-size: 15px;
  color: $text-color;
  line-height: 1.5;
  margin: 0;
}

.modal__footer {
  padding: 20px 24px;
  border-top: 1px solid $border-color;
  display: flex;
  justify-content: flex-end;
  gap: 10px;

  @media (max-width: 768px) {
    flex-direction: column-reverse;

    :deep(.btn) {
      width: 100%;
    }
  }
}
</style>
