<template>
  <div class="image-config">
    <div class="section-title">{{ $t('settings.imageDirectory') }}</div>
    <p class="section-desc">{{ $t('settings.imageDirectoryDesc') }}</p>

    <div class="dir-row">
      <a-input :value="directory" readonly :placeholder="$t('settings.selectDirectory')" style="flex: 1" size="small" />
      <a-button size="small" @click="selectDirectory">
        {{ directory ? $t('settings.changeDirectory') : $t('settings.selectDirectory') }}
      </a-button>
    </div>

    <div v-if="directory" class="image-info">
      <span v-if="loading">{{ $t('common.loading') }}</span>
      <span v-else>{{ $t('settings.availableImages') }}: {{ imageCount }}</span>
      <a-button v-if="imageCount > 0" type="link" size="small" @click="scan">{{ $t('common.refresh') }}</a-button>
    </div>

    <div v-if="error" class="error-text">{{ error }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { message } from 'ant-design-vue'

const directory = ref('')
const imageCount = ref(0)
const loading = ref(false)
const error = ref('')

onMounted(async () => {
  const saved = await window.electronAPI.getConfig('image-directory')
  if (saved) { directory.value = saved; await scan() }
})

async function scan() {
  loading.value = true; error.value = ''
  try {
    const result = await window.electronAPI.scanImages(directory.value)
    if (result.success) { imageCount.value = result.count }
    else { error.value = result.error }
  } catch (e) { error.value = String(e) }
  finally { loading.value = false }
}

async function selectDirectory() {
  const dir = await window.electronAPI.showOpenDialog()
  if (dir) {
    directory.value = dir
    await window.electronAPI.setImageDirectory(dir)
    await scan()
    message.success('OK')
  }
}
</script>

<style scoped>
.image-config {
  background: #fff; border-radius: 8px; padding: 16px; border: 1px solid #f0f0f0;
}
.section-title { font-weight: 600; font-size: 14px; margin-bottom: 4px; }
.section-desc { font-size: 12px; color: #999; margin-bottom: 12px; }
.dir-row { display: flex; gap: 8px; }
.image-info { margin-top: 8px; font-size: 12px; color: #666; }
.error-text { margin-top: 8px; font-size: 12px; color: #f5222d; }
</style>
