import { defineStore } from 'pinia'
import { ref } from 'vue'
import dayjs from 'dayjs'

export const useTaskStore = defineStore('task', () => {
  const tasks = ref([])
  const loading = ref(false)
  const importanceFilter = ref('all')

  async function fetchTasks(date) {
    loading.value = true
    try { tasks.value = await window.electronAPI.getTasksByDate(date, false) }
    finally { loading.value = false }
  }

  async function fetchAllTasks(date) {
    loading.value = true
    try { tasks.value = await window.electronAPI.getTasksByDate(date, true) }
    finally { loading.value = false }
  }

  async function createTask(taskData) {
    const date = taskData.target_date || dayjs().format('YYYY-MM-DD')
    const task = await window.electronAPI.createTask({
      title: taskData.title, description: taskData.description || '',
      progress: taskData.progress ?? 0, importance: taskData.importance || 'medium',
      deadline: taskData.deadline || null, reminder_time: taskData.reminder_time || null,
      target_date: date,
      background_image: taskData.background_image || null,
      image_display_mode: taskData.image_display_mode || 'fit'
    })
    tasks.value.unshift(task)
    return task
  }

  async function updateTask(id, updates) {
    const updated = await window.electronAPI.updateTask(id, updates)
    const idx = tasks.value.findIndex(t => t.id === id)
    if (idx >= 0) tasks.value[idx] = updated
    return updated
  }

  async function deleteTask(id) {
    await window.electronAPI.deleteTask(id)
    tasks.value = tasks.value.filter(t => t.id !== id)
  }

  async function toggleComplete(task) {
    await updateTask(task.id, { is_completed: task.is_completed ? 0 : 1 })
  }

  async function assignRandomImage() {
    try {
      const dir = await window.electronAPI.getConfig('image-directory')
      if (!dir) return null
      const result = await window.electronAPI.scanImages(dir)
      if (!result.success || result.files.length === 0) return null
      return result.files[Math.floor(Math.random() * result.files.length)]
    } catch { return null }
  }

  const activeTasks = () => tasks.value.filter(t => !t.is_completed)
  const completedTasks = () => tasks.value.filter(t => t.is_completed)
  const filteredTasks = () => {
    if (importanceFilter.value === 'all') return activeTasks()
    return activeTasks().filter(t => t.importance === importanceFilter.value)
  }

  return { tasks, loading, importanceFilter, fetchTasks, fetchAllTasks, createTask,
    updateTask, deleteTask, toggleComplete, assignRandomImage,
    activeTasks, completedTasks, filteredTasks }
})
