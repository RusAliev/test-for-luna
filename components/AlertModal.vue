<template>
  <BaseModal
    :title="title"
    :close-on-overlay="closeOnOverlay"
    @close="$emit('close')"
  >
    <template #default>
      <p class="modal__message">{{ message }}</p>
    </template>
    <template #footer>
      <button class="btn btn--primary" @click="$emit('close')">
        {{ buttonText }}
      </button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
interface Props {
  title?: string
  message: string
  buttonText?: string
  closeOnOverlay?: boolean
}

withDefaults(defineProps<Props>(), {
  title: 'Внимание',
  buttonText: 'ОК',
  closeOnOverlay: true
})

defineEmits<{
  close: []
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
