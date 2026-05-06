import { defineStore } from 'pinia'
import { ref } from 'vue'
import dayjs from 'dayjs'

export const useUIStore = defineStore('ui', () => {
  const isExpanded = ref(false)
  const activeDate = ref(dayjs().format('YYYY-MM-DD'))
  const hasMigratedTasks = ref(false)
  const migrationInfo = ref(null)
  const taskCount = ref(0)
  const iconColor = ref('#667eea')
  const iconOpacity = ref(100)

  function setExpanded(val) { isExpanded.value = val }
  function setActiveDate(date) { activeDate.value = date }
  function setMigrationInfo(info) {
    migrationInfo.value = info
    hasMigratedTasks.value = info !== null && info.count > 0
  }
  function setTaskCount(count) { taskCount.value = count }
  function setIconColor(color) { iconColor.value = color }
  function setIconOpacity(opacity) { iconOpacity.value = opacity }

  return {
    isExpanded, activeDate, hasMigratedTasks, migrationInfo, taskCount,
    iconColor, iconOpacity,
    setExpanded, setActiveDate, setMigrationInfo, setTaskCount,
    setIconColor, setIconOpacity
  }
})
