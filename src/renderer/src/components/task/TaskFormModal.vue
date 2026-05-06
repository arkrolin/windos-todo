<template>
  <a-modal
    :open="visible"
    :title="editingTask ? $t('task.editTask') : $t('task.newTask')"
    @ok="handleSubmit" @cancel="close"
    :confirm-loading="submitting"
    width="360px"
  >
    <a-form layout="vertical" class="task-form">
      <a-form-item :label="$t('task.title')" required>
        <a-input v-model:value="form.title" :placeholder="$t('task.taskPlaceholder')" />
      </a-form-item>
      <a-form-item :label="$t('task.description')">
        <a-textarea v-model:value="form.description" :placeholder="$t('task.descPlaceholder')" :rows="2" />
      </a-form-item>
      <a-form-item :label="$t('task.importance')">
        <a-radio-group v-model:value="form.importance" button-style="solid" size="small">
          <a-radio-button value="high">{{ $t('task.high') }}</a-radio-button>
          <a-radio-button value="medium">{{ $t('task.medium') }}</a-radio-button>
          <a-radio-button value="low">{{ $t('task.low') }}</a-radio-button>
        </a-radio-group>
      </a-form-item>
      <a-form-item :label="$t('task.progress')">
        <a-slider v-model:value="form.progress" :min="0" :max="100" :step="5" />
      </a-form-item>
      <a-form-item :label="$t('task.deadline')">
        <a-date-picker v-model:value="form.deadline" style="width: 100%" :placeholder="$t('task.noDeadline')" />
      </a-form-item>
      <a-form-item :label="$t('task.reminder')">
        <a-date-picker v-model:value="form.reminder_time" show-time style="width: 100%" :placeholder="$t('task.noReminder')" />
      </a-form-item>
      <a-form-item v-if="editingTask" :label="$t('settings.displayMode')">
        <a-radio-group v-model:value="form.image_display_mode" button-style="solid" size="small">
          <a-radio-button value="fit">{{ $t('settings.fit') }}</a-radio-button>
          <a-radio-button value="stretch">{{ $t('settings.stretch') }}</a-radio-button>
          <a-radio-button value="pixel">{{ $t('settings.pixel') }}</a-radio-button>
        </a-radio-group>
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import dayjs from 'dayjs'

const props = defineProps({ visible: Boolean, task: { type: Object, default: null } })
const emit = defineEmits(['update:visible', 'submit'])

const submitting = ref(false)
const editingTask = ref(null)

const emptyForm = () => ({
  title: '', description: '', progress: 0, importance: 'medium',
  deadline: null, reminder_time: null, image_display_mode: 'fit'
})

const form = reactive(emptyForm())

watch(() => props.visible, (show) => {
  if (show) {
    editingTask.value = props.task
    if (props.task) {
      Object.assign(form, {
        title: props.task.title || '', description: props.task.description || '',
        progress: props.task.progress ?? 0, importance: props.task.importance || 'medium',
        deadline: props.task.deadline ? dayjs(props.task.deadline) : null,
        reminder_time: props.task.reminder_time ? dayjs(props.task.reminder_time) : null,
        image_display_mode: props.task.image_display_mode || 'fit'
      })
    } else {
      Object.assign(form, emptyForm())
    }
  }
})

function close() { emit('update:visible', false) }

async function handleSubmit() {
  if (!form.title.trim()) return
  submitting.value = true
  try {
    emit('submit', {
      data: {
        title: form.title.trim(), description: form.description.trim(),
        progress: form.progress, importance: form.importance,
        deadline: form.deadline ? dayjs(form.deadline).format('YYYY-MM-DD') : null,
        reminder_time: form.reminder_time ? dayjs(form.reminder_time).format('YYYY-MM-DDTHH:mm:ss') : null,
        image_display_mode: form.image_display_mode
      },
      editingId: editingTask.value?.id
    })
    close()
  } finally { submitting.value = false }
}
</script>

<style scoped>
.task-form :deep(.ant-form-item) { margin-bottom: 12px; }
</style>
