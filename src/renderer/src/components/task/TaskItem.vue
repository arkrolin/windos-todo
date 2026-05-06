<template>
  <div class="task-card" :class="{ migrated: task.is_migrated, completed: task.is_completed }" :style="cardStyle">
    <div v-if="task.background_image" class="card-bg-image" :class="task.image_display_mode || 'fit'" :style="bgStyle"></div>
    <div class="card-content">
      <div class="card-header">
        <a-checkbox :checked="!!task.is_completed" @change="toggleComplete" />
        <span class="card-title" @click="openEdit">{{ task.title }}</span>
        <a-button type="text" size="small" danger @click="handleDelete"><DeleteOutlined /></a-button>
      </div>
      <div class="card-meta">
        <a-tag :color="importanceColor" size="small">{{ $t('task.' + task.importance) }}</a-tag>
        <a-tag v-if="deadlineInfo.labelKey" :color="deadlineInfo.color" size="small">
          {{ $t(deadlineInfo.labelKey, deadlineInfo.labelParams) }}
        </a-tag>
        <a-tag v-if="task.is_migrated" color="red" size="small">{{ $t('task.migrated') }}</a-tag>
      </div>
      <div v-if="!task.is_completed" class="card-progress">
        <TaskProgress :model-value="task.progress" @update:model-value="updateProgress" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { DeleteOutlined } from '@ant-design/icons-vue'
import TaskProgress from './TaskProgress.vue'
import { useDeadlineColor } from '../../composables/useDeadlineColor.js'

const props = defineProps({ task: { type: Object, required: true } })
const emit = defineEmits(['edit', 'delete', 'toggle-complete', 'update-progress'])

const importanceColor = computed(() => ({ high: '#f5222d', medium: '#faad14', low: '#52c41a' }[props.task.importance] || '#888'))
const deadlineInfo = useDeadlineColor(props.task.deadline)

const cardStyle = computed(() => ({
  borderLeftColor: importanceColor.value
}))

const bgStyle = computed(() => {
  if (!props.task.background_image) return {}
  const encoded = encodeURI(props.task.background_image.replace(/\\/g, '/'))
  return { backgroundImage: `url(todo-img:///${encoded})` }
})

function toggleComplete() { emit('toggle-complete', props.task) }
function updateProgress(val) { emit('update-progress', props.task, val) }
function openEdit() { emit('edit', props.task) }
function handleDelete() { emit('delete', props.task) }
</script>

<style scoped>
.task-card {
  position: relative;
  background: #fff;
  border-radius: 12px;
  padding: 14px 16px;
  margin-bottom: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border-left: 4px solid #888;
  overflow: hidden;
  transition: box-shadow 0.2s, transform 0.2s;
}
.task-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transform: translateY(-1px);
}
.task-card.completed { opacity: 0.55; }
.task-card.migrated { border-left-color: #ff4d4f !important; }

.card-bg-image {
  position: absolute; inset: 0; z-index: 0;
  opacity: 0.12; pointer-events: none;
}
.card-bg-image.fit { background-size: contain; background-repeat: no-repeat; background-position: center; }
.card-bg-image.stretch { background-size: cover; background-position: center; }
.card-bg-image.pixel { background-size: auto; background-repeat: repeat; }

.card-content { position: relative; z-index: 1; }

.card-header {
  display: flex; align-items: center; gap: 8px;
}
.card-title {
  flex: 1; font-size: 14px; font-weight: 500;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer;
}
.card-meta {
  display: flex; gap: 4px; flex-wrap: wrap; margin-top: 8px; padding-left: 28px;
}
.card-progress {
  margin-top: 10px; padding-left: 28px;
}
</style>
