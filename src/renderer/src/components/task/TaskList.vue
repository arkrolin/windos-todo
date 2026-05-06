<template>
  <div class="task-list">
    <div v-if="tasks.length === 0" class="empty-state">
      <FileTextOutlined :style="{ fontSize: '36px', color: '#d9d9d9' }" />
      <p>{{ $t('task.noTasks') }}</p>
      <a-button type="primary" size="small" @click="$emit('create')">{{ $t('task.createTask') }}</a-button>
    </div>
    <TransitionGroup name="task" tag="div" v-else>
      <TaskItem
        v-for="task in tasks" :key="task.id" :task="task"
        @edit="$emit('edit', $event)"
        @delete="$emit('delete', $event)"
        @toggle-complete="$emit('toggle-complete', $event)"
        @update-progress="(task, val) => $emit('update-progress', task, val)"
      />
    </TransitionGroup>
  </div>
</template>

<script setup>
import { FileTextOutlined } from '@ant-design/icons-vue'
import TaskItem from './TaskItem.vue'
defineProps({ tasks: { type: Array, default: () => [] } })
defineEmits(['create', 'edit', 'delete', 'toggle-complete', 'update-progress'])
</script>

<style scoped>
.task-list { min-height: 200px; }
.empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 40px 20px; color: #999; gap: 8px; }
.empty-state p { margin: 0; font-size: 13px; }
.task-enter-active, .task-leave-active { transition: all 0.25s ease; }
.task-enter-from { opacity: 0; transform: translateX(-20px); }
.task-leave-to { opacity: 0; transform: translateX(20px); }
</style>
