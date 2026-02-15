<template>
  <BaseModal
    :title="title"
    :modal-class="`modal--${type}`"
    :close-on-overlay="closeOnOverlay"
    :close-on-escape="true"
    @close="$emit('cancel')"
  >
    <template #default>
      <p class="modal__message">{{ message }}</p>
    </template>
    <template #footer>
      <button class="btn btn--secondary" @click="$emit('cancel')">
        {{ cancelText }}
      </button>
      <button
        class="btn"
        :class="type === 'danger' ? 'btn--danger' : 'btn--primary'"
        @click="$emit('confirm')"
      >
        {{ confirmText }}
      </button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
interface Props {
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  type?: 'default' | 'danger'
  closeOnOverlay?: boolean
}

withDefaults(defineProps<Props>(), {
  confirmText: 'Подтвердить',
  cancelText: 'Отмена',
  type: 'default',
  closeOnOverlay: false
})

defineEmits<{
  confirm: []
  cancel: []
}>()
</script>

<style scoped lang="scss">
.modal__message {
  font-size: 15px;
  color: inherit;
  line-height: 1.5;
  margin: 0;
}
</style>
