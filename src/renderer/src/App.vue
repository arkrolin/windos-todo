<template>
  <FloatingIcon v-if="role === 'icon'" />
  <TaskPanel v-else-if="role === 'panel'" />
  <div v-else class="loading">Loading...</div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import FloatingIcon from './components/layout/FloatingIcon.vue'
import TaskPanel from './components/layout/TaskPanel.vue'

const role = ref(null)

onMounted(async () => {
  role.value = await window.electronAPI.getWindowRole()
})
</script>

<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body, #app {
  width: 100%; height: 100%; overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: transparent;
}

.loading {
  display: flex; align-items: center; justify-content: center;
  width: 100%; height: 100%; color: #999; font-size: 12px;
}
</style>
