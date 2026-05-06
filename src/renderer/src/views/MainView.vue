<template>
  <div class="main-view">
    <MigrationBanner :info="uiStore.migrationInfo" />

    <div class="header">
      <a-date-picker
        :value="dayjs(uiStore.activeDate)"
        size="small" style="width: 140px"
        @change="onDateChange"
      />
      <span class="task-count">{{ $t('task.activeCount', { count: taskStore.activeTasks().length }) }}</span>
      <a-button type="primary" size="small" @click="showForm = true">
        <PlusOutlined /> {{ $t('common.create') }}
      </a-button>
    </div>

    <div class="filter-tabs">
      <a-radio-group :value="taskStore.importanceFilter" button-style="solid" size="small" @change="onFilterChange">
        <a-radio-button value="all">{{ $t('filter.all') }}</a-radio-button>
        <a-radio-button value="high">{{ $t('filter.high') }}</a-radio-button>
        <a-radio-button value="medium">{{ $t('filter.medium') }}</a-radio-button>
        <a-radio-button value="low">{{ $t('filter.low') }}</a-radio-button>
      </a-radio-group>
    </div>

    <TaskList
      :tasks="taskStore.filteredTasks()"
      @create="showForm = true"
      @edit="handleEdit"
      @delete="handleDelete"
      @toggle-complete="handleToggleComplete"
      @update-progress="handleUpdateProgress"
    />

    <TaskFormModal
      :visible="showForm" :task="editingTask"
      @update:visible="showForm = $event"
      @submit="handleFormSubmit"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import TaskList from '../components/task/TaskList.vue'
import TaskFormModal from '../components/task/TaskFormModal.vue'
import MigrationBanner from '../components/migration/MigrationBanner.vue'
import { useTaskStore } from '../stores/task.store.js'
import { useUIStore } from '../stores/ui.store.js'

const taskStore = useTaskStore()
const uiStore = useUIStore()
const showForm = ref(false)
const editingTask = ref(null)
let unsubMigration = null

onMounted(async () => {
  await loadTasks()
  unsubMigration = window.electronAPI.onMigrationOccurred((info) => {
    uiStore.setMigrationInfo(info)
    loadTasks()
  })
})
onUnmounted(() => { if (unsubMigration) unsubMigration() })

async function loadTasks() {
  try {
    await taskStore.fetchTasks(uiStore.activeDate)
    const migrated = await window.electronAPI.getMigratedTasks(uiStore.activeDate)
    if (migrated.length > 0) {
      uiStore.setMigrationInfo({ count: migrated.length, fromDate: migrated[0].source_date, toDate: uiStore.activeDate })
    } else {
      uiStore.setMigrationInfo(null)
    }
    uiStore.setTaskCount(taskStore.activeTasks().length)
  } catch (_) {}
}

function onDateChange(date) {
  if (date) { uiStore.setActiveDate(dayjs(date).format('YYYY-MM-DD')); loadTasks() }
}
function onFilterChange(e) { taskStore.importanceFilter = e.target.value }

function handleEdit(task) { editingTask.value = task; showForm.value = true }
async function handleDelete(task) {
  await taskStore.deleteTask(task.id)
  uiStore.setTaskCount(taskStore.activeTasks().length)
}
async function handleToggleComplete(task) {
  await taskStore.toggleComplete(task)
  uiStore.setTaskCount(taskStore.activeTasks().length)
}
async function handleUpdateProgress(task, val) {
  await taskStore.updateTask(task.id, { progress: val })
}
async function handleFormSubmit({ data, editingId }) {
  if (editingId) {
    await taskStore.updateTask(editingId, data)
  } else {
    data.target_date = uiStore.activeDate
    if (!data.background_image) {
      const bg = await taskStore.assignRandomImage()
      if (bg) data.background_image = bg
    }
    await taskStore.createTask(data)
    uiStore.setTaskCount(taskStore.activeTasks().length)
  }
  editingTask.value = null
}
</script>

<style scoped>
.main-view { display: flex; flex-direction: column; gap: 10px; }
.header { display: flex; align-items: center; gap: 8px; }
.task-count { font-size: 12px; color: #999; flex: 1; }
.filter-tabs { display: flex; justify-content: center; }
</style>
