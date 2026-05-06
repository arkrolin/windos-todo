<template>
  <div ref="iconRef" class="floating-icon" @mouseup="handleMouseUp">
    <a-badge :count="taskCount" :number-style="{ backgroundColor: '#f5222d' }" :offset="[-2, 2]">
      <div class="icon-circle" :style="circleStyle">
        <CheckSquareOutlined :style="{ fontSize: '24px', color: '#fff' }" />
      </div>
    </a-badge>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { CheckSquareOutlined } from '@ant-design/icons-vue'
import { useDrag } from '../../composables/useDrag.js'
import { useUIStore } from '../../stores/ui.store.js'
import dayjs from 'dayjs'

const iconRef = ref(null)
const uiStore = useUIStore()
const taskCount = ref(0)

// Icon drag uses moveBoth mode - moves both windows together
const { wasDragged } = useDrag(iconRef, 'move-both')

const iconColor = ref('#667eea')
const iconOpacity = ref(1)

const circleStyle = computed(() => ({
  background: `linear-gradient(135deg, ${iconColor.value} 0%, ${iconColor.value}dd 100%)`,
  opacity: iconOpacity.value
}))

function handleMouseUp() {
  if (!wasDragged()) {
    window.electronAPI.togglePanel()
  }
}

async function refreshCount() {
  try {
    const today = dayjs().format('YYYY-MM-DD')
    const tasks = await window.electronAPI.getTasksByDate(today, false)
    taskCount.value = tasks.length
  } catch (_) {}
}

async function loadStyle() {
  try {
    const color = await window.electronAPI.getConfig('icon-color')
    if (color) iconColor.value = color
    const opacity = await window.electronAPI.getConfig('icon-opacity')
    if (opacity) iconOpacity.value = parseFloat(opacity) / 100
  } catch (_) {}
}

onMounted(() => {
  refreshCount()
  loadStyle()
})

watch(() => uiStore.taskCount, (val) => { taskCount.value = val })
watch(() => uiStore.iconColor, (val) => { if (val) iconColor.value = val })
watch(() => uiStore.iconOpacity, (val) => { if (val !== null) iconOpacity.value = val / 100 })
</script>

<style scoped>
.floating-icon {
  width: 72px; height: 72px;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
}

.icon-circle {
  width: 48px; height: 48px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
  transition: transform 0.15s ease, opacity 0.3s ease;
}

.icon-circle:hover {
  transform: scale(1.08);
}
</style>
