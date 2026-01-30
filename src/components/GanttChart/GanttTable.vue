<template>
  <div class="gantt-table" ref="tableRef">
    <div class="table-rows" :style="rowsStyle">
      <div
        v-for="task in visibleTasks"
        :key="task.id"
        class="table-row"
        :style="{ height: `${rowHeight}px`, paddingLeft: `${(task._level || 0) * 20}px` }"
      >
        <div class="table-cell">
          <span v-if="task.children && task.children.length > 0" class="expand-icon" @click="$emit('expand', task.id)">
            {{ task._expanded === false ? '▶' : '▼' }}
          </span>
          <span class="task-name">{{ task.name }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { GanttTask } from './types'

const props = defineProps<{
  visibleTasks: GanttTask[]
  rowHeight: number
  totalHeight: number
}>()

defineEmits<{
  expand: [taskId: string | number]
}>()

const rowsStyle = computed(() => ({
  minHeight: `${props.totalHeight}px`
}))
</script>

<style scoped>
.gantt-table {
  width: var(--table-width, 200px);
}

.table-rows {
  position: relative;
}

.table-row {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #f1f5f9;
  box-sizing: border-box;
}

.table-cell {
  flex: 1;
  padding: 0 12px;
  overflow: hidden;
  display: flex;
  align-items: center;
  gap: 4px;
}

.expand-icon {
  cursor: pointer;
  font-size: 10px;
  color: #64748b;
  user-select: none;
  width: 16px;
  text-align: center;
}

.task-name {
  font-size: 13px;
  color: #334155;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
