<template>
  <div class="settings-view">
    <div class="settings-header">
      <a-button type="text" size="small" @click="$router.back()"><ArrowLeftOutlined /></a-button>
      <span class="settings-title">{{ $t('settings.title') }}</span>
    </div>

    <div class="settings-section">
      <div class="section-title">{{ $t('settings.language') }}</div>
      <a-select v-model:value="currentLang" style="width: 200px" @change="changeLanguage">
        <a-select-option value="zh-CN">{{ $t('settings.chinese') }}</a-select-option>
        <a-select-option value="en">{{ $t('settings.english') }}</a-select-option>
      </a-select>
    </div>

    <IconStyleConfig />
    <ImageDirectoryConfig />
    <DeadlineColorConfig />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowLeftOutlined } from '@ant-design/icons-vue'
import DeadlineColorConfig from '../components/settings/DeadlineColorConfig.vue'
import ImageDirectoryConfig from '../components/settings/ImageDirectoryConfig.vue'
import IconStyleConfig from '../components/settings/IconStyleConfig.vue'

const { locale } = useI18n()
const currentLang = ref(locale.value)

async function changeLanguage(lang) {
  locale.value = lang
  await window.electronAPI.setConfig('language', lang)
}
</script>

<style scoped>
.settings-view { display: flex; flex-direction: column; gap: 14px; padding-bottom: 20px; }
.settings-header { display: flex; align-items: center; gap: 8px; }
.settings-title { font-weight: 600; font-size: 16px; }
.settings-section {
  background: #fff; border-radius: 8px; padding: 16px; border: 1px solid #f0f0f0;
}
.section-title { font-weight: 600; font-size: 14px; margin-bottom: 10px; }
</style>
