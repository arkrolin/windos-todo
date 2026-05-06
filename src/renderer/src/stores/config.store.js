import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useConfigStore = defineStore('config', () => {
  const deadlineRules = ref([
    { id: 1, rule_type: 'overdue', days_before: null, color: '#FF0000', label: 'Overdue', sort_order: 10 },
    { id: 2, rule_type: 'due_today', days_before: 0, color: '#FF4500', label: 'Due today', sort_order: 20 },
    { id: 3, rule_type: 'nearing', days_before: 3, color: '#FF8C00', label: 'Nearing deadline', sort_order: 30 },
    { id: 4, rule_type: 'normal', days_before: null, color: '#888888', label: 'Normal', sort_order: 40 }
  ])

  async function fetchRules() {
    try {
      const rules = await window.electronAPI.getDeadlineRules()
      if (rules && rules.length > 0) {
        deadlineRules.value = rules
      }
    } catch (_) {
      // Use defaults
    }
  }

  async function saveRules(rules) {
    await window.electronAPI.setDeadlineRules(rules)
    deadlineRules.value = rules
  }

  return {
    deadlineRules,
    fetchRules,
    saveRules
  }
})
