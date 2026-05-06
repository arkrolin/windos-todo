<template>
  <div class="task-panel">
    <div ref="titleBarRef" class="title-bar">
      <div class="title-left">
        <BarsOutlined />
        <span class="title-text">{{ $t('common.todo') }}</span>
      </div>
      <div class="title-right">
        <a-button type="text" size="small" @click="goSettings">
          <SettingOutlined />
        </a-button>
        <a-button type="text" size="small" @click="collapse">
          <MinusOutlined />
        </a-button>
      </div>
    </div>
    <div class="panel-content">
      <router-view />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDrag } from '../../composables/useDrag.js'
import { BarsOutlined, MinusOutlined, SettingOutlined } from '@ant-design/icons-vue'

const router = useRouter()
const titleBarRef = ref(null)
useDrag(titleBarRef, 'move-panel')

function collapse() { window.electronAPI.togglePanel() }
function goSettings() { router.push('/settings') }
</script>

<style scoped>
.task-panel {
  width: 400px; height: 650px; background: #fff;
  border-radius: 12px; box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  display: flex; flex-direction: column; overflow: hidden;
}
.title-bar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 14px; background: #fff; border-bottom: 1px solid #f0f0f0;
  cursor: grab; flex-shrink: 0;
}
.title-bar:active { cursor: grabbing; }
.title-left {
  display: flex; align-items: center; gap: 8px;
  color: #1677ff; font-size: 15px; pointer-events: none;
}
.title-text { font-weight: 600; }
.title-right { display: flex; align-items: center; gap: 2px; }
.title-right :deep(.ant-btn) { pointer-events: auto; }
.panel-content { flex: 1; overflow-y: auto; padding: 12px; background: #fafafa; }
</style>
