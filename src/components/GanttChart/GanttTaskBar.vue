<template>
  <div
    class="gantt-task-bar"
    :class="{
      'is-dragging': isActiveDrag,
      'is-moving': isActiveDrag && activeDragType === 'move'
    }"
    :style="barStyle"
    @mousedown="handleBarDrag($event, 'move')"
  >
    <div
      class="task-bar-content">
      <div class="task-bar-progress" :style="progressStyle"></div>
      <span class="task-bar-label">{{ task.name }}</span>
    </div>
    <div
      class="resize-handle resize-handle-left"
      @mousedown.stop="handleBarDrag($event, 'resize-start')"
    >
      <div class="resize-icon"></div>
    </div>
    <div
      class="resize-handle resize-handle-right"
      @mousedown.stop="handleBarDrag($event, 'resize-end')"
    >
      <div class="resize-icon"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { GanttTask } from './types'

const props = defineProps<{
  task: GanttTask
  left: number
  width: number
  rowHeight: number
  isActiveDrag: boolean
  activeDragType: 'move' | 'resize-start' | 'resize-end' | null
  dragOffset: number
}>()

const emit = defineEmits<{
  dragStart: [event: MouseEvent, task: GanttTask, type: 'move' | 'resize-start' | 'resize-end']
}>()

const barStyle = computed(() => {
  let offsetLeft = props.left
  if (props.isActiveDrag && props.activeDragType && props.activeDragType !== 'resize-start') {
    offsetLeft += props.dragOffset
  }
  
  let barWidth = props.width
  if (props.isActiveDrag) {
    if (props.activeDragType === 'resize-start') {
      offsetLeft += props.dragOffset
      barWidth -= props.dragOffset
    } else if (props.activeDragType === 'resize-end') {
      barWidth += props.dragOffset
    }
  }

  return {
    left: `${offsetLeft}px`,
    width: `${Math.max(30, barWidth)}px`,
    height: `${props.rowHeight - 8}px`,
    backgroundColor: props.task.color || '#3b82f6'
  }
})

const progressStyle = computed(() => {
  const progress = props.task.progress || 0
  return {
    width: `${progress}%`
  }
})

function handleBarDrag(event: MouseEvent, type: 'move' | 'resize-start' | 'resize-end') {
  emit('dragStart', event, props.task, type)
}
</script>

<style scoped>
.gantt-task-bar {
  position: absolute;
  top: 4px;
  display: flex;
  align-items: center;
  border-radius: 4px;
  cursor: move;
  user-select: none;
  transition: box-shadow 0.2s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  z-index: 10;
}

.gantt-task-bar:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  z-index: 20;
}

.gantt-task-bar.is-dragging {
  z-index: 30;
  opacity: 0.9;
}

.task-bar-content {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 4px;
  overflow: hidden;
  display: flex;
  align-items: center;
  padding: 0 8px;
}

.task-bar-progress {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  background: rgba(0, 0, 0, 0.2);
  pointer-events: none;
}

.task-bar-label {
  position: relative;
  color: white;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  pointer-events: none;
}

.resize-handle {
  position: absolute;
  top: 0;
  width: 12px;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: col-resize;
  z-index: 5;
}

.resize-handle-left {
  left: 0;
  border-top-left-radius: 4px;
  border-bottom-left-radius: 4px;
}

.resize-handle-right {
  right: 0;
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
}

.resize-icon {
  width: 3px;
  height: 16px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 2px;
}

.resize-handle:hover .resize-icon {
  background: rgba(255, 255, 255, 0.9);
}
</style>
