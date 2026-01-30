<template>
  <div class="gantt-task-table" ref="tableContainer">
    <div class="gantt-table-header">
      <div class="gantt-table-row">
        <div
          v-for="column in columns"
          :key="column.key"
          :style="{ width: `${column.width}px` }"
          class="gantt-table-header-cell"
          @click="handleSort(column)"
        >
          {{ column.label }}
          <span v-if="column.sortable && sortKey === column.key" class="sort-indicator">
            {{ sortOrder === 'asc' ? '↑' : '↓' }}
          </span>
        </div>
      </div>
    </div>
    
    <div class="gantt-table-body" ref="tableBody" @scroll="handleScroll">
      <div class="gantt-table-content" :style="{ height: `${contentHeight}px` }">
        <div
          v-for="task in visibleTasks"
          :key="task.id"
          :style="{ height: `${rowHeight}px` }"
          class="gantt-table-row"
          :class="{ selected: selectedTaskId === task.id }"
          @click="selectTask(task.id)"
        >
          <div
            v-for="column in columns"
            :key="column.key"
            :style="{ width: `${column.width}px` }"
            class="gantt-table-cell"
          >
            {{ formatCellValue(task[column.key], task, column) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import type { GanttTask, GanttColumn } from './types'

interface Props {
  tasks: GanttTask[]
  columns: GanttColumn[]
  rowHeight: number
  containerHeight: number
  selectedTaskId?: string
}

interface Emits {
  (e: 'task-select', taskId: string): void
  (e: 'scroll', scrollTop: number): void
  (e: 'sort', key: string, order: 'asc' | 'desc'): void
}

const props = withDefaults(defineProps<Props>(), {
  selectedTaskId: ''
})

const emit = defineEmits<Emits>()

const tableContainer = ref<HTMLElement>()
const tableBody = ref<HTMLElement>()
const scrollTop = ref(0)
const sortKey = ref('')
const sortOrder = ref<'asc' | 'desc'>('asc')

const contentHeight = computed(() => props.tasks.length * props.rowHeight)

const visibleTasks = computed(() => {
  const startIndex = Math.floor(scrollTop.value / props.rowHeight)
  const endIndex = Math.min(
    startIndex + Math.ceil(props.containerHeight / props.rowHeight) + 1,
    props.tasks.length
  )
  return props.tasks.slice(startIndex, endIndex)
})

const formatCellValue = (value: any, task: GanttTask, column: GanttColumn) => {
  if (column.formatter) {
    return column.formatter(value, task)
  }
  
  if (column.key === 'startDate' || column.key === 'endDate') {
    if (!value) return ''
    const date = new Date(value)
    return date.toLocaleDateString()
  }
  
  if (column.key === 'progress' && value !== undefined) {
    return `${Math.round(value * 100)}%`
  }
  
  return value || ''
}

const selectTask = (taskId: string) => {
  emit('task-select', taskId)
}

const handleScroll = (event: Event) => {
  const target = event.target as HTMLElement
  scrollTop.value = target.scrollTop
  emit('scroll', target.scrollTop)
}

const handleSort = (column: GanttColumn) => {
  if (!column.sortable) return
  
  if (sortKey.value === column.key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = column.key
    sortOrder.value = 'asc'
  }
  
  emit('sort', sortKey.value, sortOrder.value)
}

const scrollToTask = (taskId: string) => {
  const taskIndex = props.tasks.findIndex(task => task.id === taskId)
  if (taskIndex >= 0 && tableBody.value) {
    const targetScrollTop = taskIndex * props.rowHeight
    tableBody.value.scrollTop = targetScrollTop
  }
}

const updateScrollPosition = (top: number) => {
  if (tableBody.value) {
    tableBody.value.scrollTop = top
  }
}

defineExpose({
  scrollToTask,
  updateScrollPosition
})
</script>

<style scoped>
.gantt-task-table {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-right: 1px solid var(--gray-200);
}

.gantt-table-header {
  background: var(--gray-50);
  border-bottom: 1px solid var(--gray-200);
  position: sticky;
  top: 0;
  z-index: 10;
}

.gantt-table-row {
  display: flex;
  min-height: 40px;
}

.gantt-table-header-cell {
  padding: var(--space-md);
  font-weight: 600;
  color: var(--gray-700);
  border-right: 1px solid var(--gray-200);
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  user-select: none;
}

.gantt-table-header-cell:hover {
  background: var(--gray-100);
}

.sort-indicator {
  font-size: var(--text-sm);
  color: var(--primary);
}

.gantt-table-body {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}

.gantt-table-content {
  position: relative;
}

.gantt-table-cell {
  padding: var(--space-md);
  border-right: 1px solid var(--gray-200);
  border-bottom: 1px solid var(--gray-200);
  display: flex;
  align-items: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gantt-table-row:hover {
  background: var(--gray-50);
}

.gantt-table-row.selected {
  background: rgba(37, 99, 235, 0.1);
}

.gantt-table-row.selected .gantt-table-cell {
  border-bottom-color: var(--primary);
}
</style>