<template>
  <div class="icon-style-config">
    <div class="section-title">{{ $t('settings.iconStyle') }}</div>

    <div class="style-row">
      <span>{{ $t('settings.iconColor') }}</span>
      <div class="color-picker-row">
        <div class="color-preview" :style="{ backgroundColor: localColor }" />
        <a-input v-model:value="localColor" size="small" style="width: 100px" @change="applyColor" />
        <input type="color" :value="localColor" class="native-picker" @input="onNativeColor" />
      </div>
    </div>

    <div class="style-row">
      <span>{{ $t('settings.iconOpacity') }}</span>
      <div class="opacity-row">
        <a-slider v-model:value="localOpacity" :min="30" :max="100" :step="5" style="flex: 1" @change="applyOpacity" />
        <span class="opacity-value">{{ localOpacity }}%</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUIStore } from '../../stores/ui.store.js'

const uiStore = useUIStore()
const localColor = ref('#667eea')
const localOpacity = ref(100)

onMounted(async () => {
  try {
    const color = await window.electronAPI.getConfig('icon-color')
    if (color) localColor.value = color
    const opacity = await window.electronAPI.getConfig('icon-opacity')
    if (opacity) localOpacity.value = parseInt(opacity)
  } catch (_) {}
  uiStore.setIconColor(localColor.value)
  uiStore.setIconOpacity(localOpacity.value)
})

function applyColor() {
  window.electronAPI.setConfig('icon-color', localColor.value)
  uiStore.setIconColor(localColor.value)
}

function onNativeColor(e) {
  localColor.value = e.target.value
  applyColor()
}

function applyOpacity() {
  window.electronAPI.setConfig('icon-opacity', String(localOpacity.value))
  uiStore.setIconOpacity(localOpacity.value)
}
</script>

<style scoped>
.icon-style-config {
  background: #fff; border-radius: 8px; padding: 16px; border: 1px solid #f0f0f0;
}
.section-title { font-weight: 600; font-size: 14px; margin-bottom: 12px; }
.style-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; font-size: 13px; }
.color-picker-row { display: flex; align-items: center; gap: 8px; }
.color-preview { width: 24px; height: 24px; border-radius: 50%; border: 1px solid #d9d9d9; flex-shrink: 0; }
.native-picker { width: 28px; height: 28px; border: none; cursor: pointer; padding: 0; }
.opacity-row { display: flex; align-items: center; gap: 8px; width: 200px; }
.opacity-value { font-size: 12px; color: #999; width: 36px; text-align: right; }
</style>
