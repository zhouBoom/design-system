<template>
  <div class="gantt-timeline" ref="timelineContainer">
    <div class="gantt-timeline-header" ref="timelineHeader">
      <div class="gantt-timeline-grid" :style="{ width: `${totalWidth}px` }">
        <div
          v-for="gridLine in timeGridLines"
          :key="gridLine.date.getTime()"
          :style="{ left: `${gridLine.position}px` }"
          class="gantt-grid-line"
          :class="{ primary: gridLine.type === 'primary', secondary: gridLine.type === 'secondary' }"
        >
          <div class="gantt-grid-label">{{ gridLine.label }}</div>
        </div>
      </div>
    </div>
    
    <div class="gantt-timeline-body" ref="timelineBody" @scroll="handleScroll">
      <div class="gantt-timeline-content" :style="{ height: `${contentHeight}px`, width: `${totalWidth}px` }">
        <div class="gantt-timeline-grid" :style="{ height: `${contentHeight}px` }">
          <div
            v-for="gridLine in verticalGridLines"
            :key="gridLine.date.getTime()"
            :style="{ left: `${gridLine.position}px`, height: '100%' }"
            class="gantt-vertical-grid-line"
            :class="{ primary: gridLine.type === 'primary', secondary: gridLine.type === 'secondary' }"
          />
        </div>
        
        <div
          v-for="task in visibleTasks"
          :key="task.id"
          :style="{
            top: `${task.top}px`,
            height: `${rowHeight - 4}px`,
            left: `${task.position.left}px`,
            width: `${task.position.width}px`,
            backgroundColor: task.color || 'var(--primary)'
          }"
          class="gantt-task-bar"
          :class="{ selected: selectedTaskId === task.id }"
          @mousedown="handleTaskMouseDown($event, task)"
        >
          <div class="gantt-task-progress" :style="{ width: `${(task.progress || 0) * 100}%` }" />
          <div class="gantt-task-label">{{ task.name }}</div>
          
          <div class="gantt-task-resize-handle left" @mousedown.stop="handleResizeStart($event, task, 'start')" />
          <div class="gantt-task-resize-handle right" @mousedown.stop="handleResizeStart($event, task, 'end')" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useTimeScale } from './useTimeScale'
import type { GanttTask, TimeGrid } from './types'

interface Props {
  tasks: GanttTask[]
  startDate: Date
  endDate: Date
  rowHeight: number
  containerHeight: number
  selectedTaskId?: string
  scrollTop: number
  timeScale: ReturnType<typeof useTimeScale>
}

interface Emits {
  (e: 'task-select', taskId: string): void
  (e: 'scroll', scrollTop: number, scrollLeft: number): void
  (e: 'task-drag-start', taskId: string, dragType: 'move' | 'resize-start' | 'resize-end'): void
  (e: 'task-update', taskId: string, startDate: Date, endDate: Date): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const timelineContainer = ref<HTMLElement>()
const timelineHeader = ref<HTMLElement>()
const timelineBody = ref<HTMLElement>()
const scrollLeft = ref(0)

const contentHeight = computed(() => props.tasks.length * props.rowHeight)

// 计算时间轴的总宽度
const totalWidth = computed(() => props.timeScale.totalWidth)

// 监听滚动位置变化，同步时间轴标题
watch(scrollLeft, (newScrollLeft) => {
  if (timelineHeader.value) {
    timelineHeader.value.scrollLeft = newScrollLeft
  }
})

const timeGridLines = computed(() => {
  const containerWidth = timelineContainer.value?.clientWidth || 800
  const visibleRange = props.timeScale.getVisibleTimeRange(scrollLeft.value, containerWidth)
  return props.timeScale.getTimeGridLines(visibleRange.start, visibleRange.end, 'day').map(line => ({
    ...line,
    type: line.date.getDate() === 1 ? 'primary' : 'secondary'
  }))
})

const verticalGridLines = computed(() => {
  // 使用与时间轴相同的网格线，确保对齐
  return timeGridLines.value
})

const visibleTasks = computed(() => {
  const startIndex = Math.floor(props.scrollTop / props.rowHeight)
  const endIndex = Math.min(
    startIndex + Math.ceil(props.containerHeight / props.rowHeight) + 1,
    props.tasks.length
  )
  
  return props.tasks.slice(startIndex, endIndex).map((task, index) => {
    const actualIndex = startIndex + index
    const position = props.timeScale.getTimePosition(task.startDate, task.endDate)
    
    return {
      ...task,
      top: actualIndex * props.rowHeight,
      position
    }
  })
})

const handleScroll = (event: Event) => {
  const target = event.target as HTMLElement
  scrollLeft.value = target.scrollLeft
  emit('scroll', target.scrollTop, target.scrollLeft)
  
  // 同步时间轴标题的滚动位置
  if (timelineHeader.value) {
    timelineHeader.value.scrollLeft = target.scrollLeft
  }
}

const handleTaskMouseDown = (event: MouseEvent, task: GanttTask) => {
  emit('task-select', task.id)
  emit('task-drag-start', task.id, 'move')
}

const handleResizeStart = (event: MouseEvent, task: GanttTask, type: 'start' | 'end') => {
  emit('task-select', task.id)
  emit('task-drag-start', task.id, type === 'start' ? 'resize-start' : 'resize-end')
}

const updateScrollPosition = (top: number, left: number) => {
  if (timelineBody.value) {
    timelineBody.value.scrollTop = top
    timelineBody.value.scrollLeft = left
  }
  
  // 同步时间轴标题的滚动位置
  if (timelineHeader.value) {
    timelineHeader.value.scrollLeft = left
  }
}

const updateHorizontalScroll = (left: number) => {
  if (timelineBody.value) {
    timelineBody.value.scrollLeft = left
  }
  
  // 同步时间轴标题的滚动位置
  if (timelineHeader.value) {
    timelineHeader.value.scrollLeft = left
  }
}

defineExpose({
  updateScrollPosition,
  updateHorizontalScroll
})
</script>

<style scoped>
.gantt-timeline {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}

.gantt-timeline-header {
  height: 40px;
  background: var(--gray-50);
  border-bottom: 1px solid var(--gray-200);
  overflow: hidden;
  position: relative;
}

.gantt-timeline-grid {
  position: absolute;
  height: 100%;
  top: 0;
  left: 0;
}

.gantt-grid-line {
  position: absolute;
  top: 0;
  height: 100%;
  border-left: 1px solid var(--gray-300);
}

.gantt-grid-line.primary {
  border-left-color: var(--gray-400);
  border-left-width: 2px;
}

.gantt-grid-line.secondary {
  border-left-color: var(--gray-200);
}

.gantt-grid-label {
  position: absolute;
  top: 50%;
  left: 4px;
  font-size: var(--text-xs);
  color: var(--gray-600);
  transform: translateY(-50%);
  white-space: nowrap;
  line-height: 1;
}

.gantt-timeline-body {
  flex: 1;
  overflow: auto;
  position: relative;
}

.gantt-timeline-content {
  position: relative;
}

.gantt-vertical-grid-line {
  position: absolute;
  top: 0;
  border-left: 1px solid var(--gray-200);
}

.gantt-vertical-grid-line.primary {
  border-left-color: var(--gray-300);
  border-left-width: 1px;
}

.gantt-vertical-grid-line.secondary {
  border-left-color: var(--gray-100);
  border-left-style: dashed;
}

.gantt-task-bar {
  position: absolute;
  border-radius: var(--radius-sm);
  cursor: pointer;
  user-select: none;
  transition: var(--transition-fast);
  overflow: hidden;
  display: flex;
  align-items: center;
  margin: 2px 0;
  background-color: var(--primary);
  color: white;
  padding: 0 8px;
  font-size: var(--text-sm);
  min-width: 80px;
}

.gantt-task-bar:hover {
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
  z-index: 5;
}

.gantt-task-bar.selected {
  box-shadow: 0 0 0 2px var(--primary);
  z-index: 6;
}

.gantt-task-progress {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: rgba(255, 255, 255, 0.3);
  z-index: 1;
}

.gantt-task-label {
  position: relative;
  z-index: 2;
  padding: 0 var(--space-sm);
  font-size: var(--text-sm);
  color: white;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: calc(100% - 16px);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.gantt-task-resize-handle {
  position: absolute;
  top: 0;
  width: 8px;
  height: 100%;
  cursor: ew-resize;
  z-index: 3;
  opacity: 0;
  transition: opacity 0.2s;
}

.gantt-task-bar:hover .gantt-task-resize-handle {
  opacity: 1;
}

.gantt-task-resize-handle.left {
  left: 0;
}

.gantt-task-resize-handle.right {
  right: 0;
}
</style>