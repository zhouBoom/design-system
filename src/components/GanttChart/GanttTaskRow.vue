<template>
  <div class="task-row" :style="{ height: rowHeight + 'px' }">
    <div class="task-cell">
      <div class="task-name">{{ task.name }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Task } from './types'

defineProps<{
  task: Task
  index: number
  rowHeight: number
}>()

const emit = defineEmits<{
  'update:task': [task: Task]
}>()
</script>

<style scoped>
.task-row {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #e5e7eb;
  background-color: #fff;
  transition: background-color 0.2s;
}

.task-row:hover {
  background-color: #f9fafb;
}

.task-cell {
  padding: 0 16px;
  width: 100%;
  overflow: hidden;
}

.task-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
  color: #111827;
}
</style>
