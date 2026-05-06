<template>
  <div class="migration-banner" v-if="info">
    <a-alert
      type="warning"
      :message="$t('migration.tasksMigrated', { count: info.count, date: info.fromDate })"
      :description="$t('migration.description')"
      show-icon closable
      @close="dismiss"
    />
  </div>
</template>

<script setup>
import { useUIStore } from '../../stores/ui.store.js'
const props = defineProps({ info: { type: Object, default: null } })
const uiStore = useUIStore()
function dismiss() { uiStore.setMigrationInfo(null) }
</script>
