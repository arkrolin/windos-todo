import { computed } from 'vue'
import { useConfigStore } from '../stores/config.store.js'
import dayjs from 'dayjs'

export function useDeadlineColor(deadlineDate) {
  const configStore = useConfigStore()

  return computed(() => {
    if (!deadlineDate) return { color: '#888888', labelKey: '', labelParams: {}, daysRemaining: null }

    const today = dayjs().startOf('day')
    const deadline = dayjs(deadlineDate).startOf('day')
    const daysRemaining = deadline.diff(today, 'day')
    const rules = configStore.deadlineRules

    if (daysRemaining < 0) {
      const rule = rules.find(r => r.rule_type === 'overdue') || rules[0]
      return {
        color: rule.color,
        labelKey: 'deadline.overdue',
        labelParams: { days: Math.abs(daysRemaining) },
        daysRemaining
      }
    }
    if (daysRemaining === 0) {
      const rule = rules.find(r => r.rule_type === 'due_today') || rules[1]
      return { color: rule.color, labelKey: 'deadline.dueToday', labelParams: {}, daysRemaining }
    }

    const nearingRule = rules.find(r => r.rule_type === 'nearing')
    if (nearingRule && daysRemaining <= nearingRule.days_before) {
      return {
        color: nearingRule.color,
        labelKey: 'deadline.daysLeft',
        labelParams: { days: daysRemaining },
        daysRemaining
      }
    }

    const normalRule = rules.find(r => r.rule_type === 'normal') || rules[rules.length - 1]
    return {
      color: normalRule.color,
      labelKey: 'deadline.daysLeft',
      labelParams: { days: daysRemaining },
      daysRemaining
    }
  })
}
