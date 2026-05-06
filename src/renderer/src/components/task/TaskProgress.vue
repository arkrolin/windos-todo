<template>
  <div class="task-progress">
    <a-slider
      :model-value="modelValue"
      :min="0"
      :max="100"
      :step="5"
      :tooltip="{ formatter: (v) => v + '%' }"
      style="flex: 1; margin: 0 8px"
      @change="$emit('update:modelValue', $event)"
    />
    <a-input-number
      :model-value="modelValue"
      :min="0"
      :max="100"
      :step="5"
      size="small"
      style="width: 64px"
      @change="$emit('update:modelValue', $event)"
    />
  </div>
</template>

<script setup>
defineProps({
  modelValue: {
    type: Number,
    default: 0
  }
})

defineEmits(['update:modelValue'])
</script>

<style scoped>
.task-progress {
  display: flex;
  align-items: center;
}
</style>
