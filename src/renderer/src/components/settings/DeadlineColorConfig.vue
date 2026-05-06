<template>
  <div class="deadline-config">
    <div class="section-title">{{ $t('settings.deadlineRules') }}</div>
    <p class="section-desc">{{ $t('settings.deadlineRulesDesc') }}</p>
    <div class="rules-list">
      <div v-for="(rule, i) in localRules" :key="i" class="rule-row">
        <span class="rule-label">{{ $t('deadlineRules.' + rule.rule_type) }}</span>
        <div v-if="rule.rule_type === 'nearing'" class="rule-days">
          <span>{{ $t('deadlineRules.within') }}</span>
          <a-input-number v-model:value="rule.days_before" :min="1" :max="30" size="small" style="width: 70px" />
          <span>{{ $t('deadlineRules.days') }}</span>
        </div>
        <div class="rule-color">
          <div class="color-swatch" :style="{ backgroundColor: rule.color }" />
          <a-input v-model:value="rule.color" size="small" style="width: 90px" placeholder="#HEX" />
        </div>
      </div>
    </div>
    <a-button type="primary" size="small" :loading="saving" @click="save" style="margin-top: 16px; width: 100%">
      {{ $t('settings.saveRules') }}
    </a-button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useConfigStore } from '../../stores/config.store.js'
import { message } from 'ant-design-vue'

const configStore = useConfigStore()
const localRules = ref([])
const saving = ref(false)

onMounted(async () => {
  await configStore.fetchRules()
  localRules.value = configStore.deadlineRules.map(r => ({ ...r }))
})

async function save() {
  saving.value = true
  try { await configStore.saveRules(localRules.value); message.success('OK') }
  catch (_) { message.error('Failed') }
  finally { saving.value = false }
}
</script>

<style scoped>
.deadline-config { background: #fff; border-radius: 8px; padding: 16px; border: 1px solid #f0f0f0; }
.section-title { font-weight: 600; font-size: 14px; margin-bottom: 4px; }
.section-desc { font-size: 12px; color: #999; margin-bottom: 12px; }
.rules-list { display: flex; flex-direction: column; gap: 8px; }
.rule-row { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid #f5f5f5; }
.rule-label { width: 80px; font-size: 12px; font-weight: 500; text-transform: uppercase; }
.rule-days { display: flex; align-items: center; gap: 4px; font-size: 12px; color: #666; }
.rule-color { display: flex; align-items: center; gap: 6px; margin-left: auto; }
.color-swatch { width: 20px; height: 20px; border-radius: 4px; border: 1px solid #d9d9d9; }
</style>
