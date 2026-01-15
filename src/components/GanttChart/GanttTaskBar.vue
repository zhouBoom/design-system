<template>
  <div 
    class="task-bar-row" 
    :style="{ height: rowHeight + 'px' }"
  >
    <div 
      class="task-bar-wrapper"
      :style="{ top: (rowHeight - taskBarHeight) / 2 + 'px' }"
    >
      <div 
        class="task-bar"
        :class="{ dragging: isDragging, resizing: isResizing }"
        :style="barStyle"
        @mousedown="startDrag"
      >
        <div class="task-bar-progress" :style="{ width: task.progress + '%' }"></div>
        <div class="task-bar-handle handle-left" @mousedown.stop="startResize('left')"></div>
        <div class="task-bar-handle handle-right" @mousedown.stop="startResize('right')"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { Task, TimeScaleConfig } from './types'

const props = defineProps<{
  task: Task
  index: number
  rowHeight: number
  taskBarHeight: number
  timeScale: {
    config: TimeScaleConfig
    dateToPixel: (date: Date) => number
    pixelToDate: (pixel: number) => Date
  }
  magnetThreshold: number
}>()

const emit = defineEmits<{
  'update:task': [task: Task]
}>()

const isDragging = ref(false)
const isResizing = ref(false)
const resizeHandle = ref<'left' | 'right'>('left')
const dragStart = ref({ x: 0, left: 0, width: 0 })
const taskStart = ref(new Date(props.task.start))
const taskEnd = ref(new Date(props.task.end))

const barStyle = computed(() => {
  const { left, width } = props.timeScale.getTaskBarStyle(taskStart.value, taskEnd.value)
  return {
    left: left + 'px',
    width: width + 'px',
    height: props.taskBarHeight + 'px',
    backgroundColor: props.task.color ?? '#3b82f6'
  }
})

function getSnapDate(date: Date): Date {
  const dayStart = new Date(date)
  dayStart.setHours(0, 0, 0, 0)
  
  const timeInDay = date.getTime() - dayStart.getTime()
  const thresholdMs = props.magnetThreshold * (1000 * 60 * 60 * 24) / (props.timeScale.config.pixelsPerDay * props.timeScale.config.zoomLevel)
  
  if (timeInDay < thresholdMs) {
    return dayStart
  }
  
  const dayEnd = new Date(dayStart)
  dayEnd.setDate(dayEnd.getDate() + 1)
  
  if (dayEnd.getTime() - date.getTime() < thresholdMs) {
    return dayEnd
  }
  
  return date
}

function startDrag(e: MouseEvent) {
  isDragging.value = true
  const bar = e.currentTarget as HTMLElement
  dragStart.value = {
    x: e.clientX,
    left: bar.offsetLeft,
    width: bar.offsetWidth
  }
}

function startResize(handle: 'left' | 'right') {
  isResizing.value = true
  resizeHandle.value = handle
  const bar = document.querySelector('.task-bar.dragging') || document.querySelector('.task-bar')
  if (bar) {
    dragStart.value = {
      x: 0,
      left: (bar as HTMLElement).offsetLeft,
      width: (bar as HTMLElement).offsetWidth
    }
  }
}

function handleMouseMove(e: MouseEvent) {
  if (!isDragging.value && !isResizing.value) return
  
  const deltaX = e.clientX - dragStart.value.x
  const pixelsPerDay = props.timeScale.config.pixelsPerDay * props.timeScale.config.zoomLevel
  const dayMs = 1000 * 60 * 60 * 24
  
  if (isDragging.value) {
    const daysDelta = deltaX / pixelsPerDay
    const start = new Date(taskStart.value.getTime() + daysDelta * dayMs)
    const end = new Date(taskEnd.value.getTime() + daysDelta * dayMs)
    
    taskStart.value = getSnapDate(start)
    taskEnd.value = getSnapDate(end)
  } else if (isResizing.value) {
    if (resizeHandle.value === 'left') {
      const daysDelta = deltaX / pixelsPerDay
      const newStart = new Date(taskStart.value.getTime() + daysDelta * dayMs)
      const snappedStart = getSnapDate(newStart)
      
      if (snappedStart < taskEnd.value) {
        taskStart.value = snappedStart
      }
    } else {
      const daysDelta = deltaX / pixelsPerDay
      const newEnd = new Date(taskEnd.value.getTime() + daysDelta * dayMs)
      const snappedEnd = getSnapDate(newEnd)
      
      if (snappedEnd > taskStart.value) {
        taskEnd.value = snappedEnd
      }
    }
  }
}

function handleMouseUp() {
  if (isDragging.value || isResizing.value) {
    emit('update:task', {
      ...props.task,
      start: taskStart.value,
      end: taskEnd.value
    })
  }
  
  isDragging.value = false
  isResizing.value = false
}

onMounted(() => {
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('mouseup', handleMouseUp)
})

onUnmounted(() => {
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseup', handleMouseUp)
})
</script>

<style scoped>
.task-bar-row {
  position: relative;
  border-bottom: 1px solid #e5e7eb;
}

.task-bar-wrapper {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  pointer-events: none;
}

.task-bar {
  position: absolute;
  border-radius: 4px;
  cursor: move;
  pointer-events: auto;
  display: flex;
  align-items: center;
  transition: box-shadow 0.2s;
  user-select: none;
}

.task-bar:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.task-bar.dragging {
  opacity: 0.8;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  z-index: 100;
}

.task-bar.resizing {
  z-index: 100;
}

.task-bar-progress {
  height: 100%;
  background-color: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.task-bar-handle {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 12px;
  cursor: ew-resize;
  opacity: 0;
  transition: opacity 0.2s;
}

.task-bar:hover .task-bar-handle {
  opacity: 1;
}

.handle-left {
  left: 0;
  transform: translateX(-50%);
  background: linear-gradient(90deg, currentColor 0%, transparent 100%);
  background-size: 100% 100%;
  background-repeat: no-repeat;
}

.handle-right {
  right: 0;
  transform: translateX(50%);
  background: linear-gradient(90deg, transparent 0%, currentColor 100%);
  background-size: 100% 100%;
  background-repeat: no-repeat;
}
</style>
