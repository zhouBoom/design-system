<template>
  <div class="gantt-timeline" ref="timelineRef">
    <div class="timeline-body" ref="bodyRef">
      <div class="timeline-grid" :style="gridStyle">
        <div class="timeline-grid-bg" :style="{ width: `${totalWidth}px`, height: `${totalHeight}px` }">
        </div>
        <div
          v-for="task in tasks"
          :key="task.id"
          class="timeline-row"
          :style="{ height: `${rowHeight}px`, top: `${(task._index || 0) * rowHeight}px` }"
        >
          <GanttTaskBar
            :task="task"
            :left="getTaskPosition(task).left"
            :width="getTaskPosition(task).width"
            :row-height="rowHeight"
            :is-active-drag="isDragging && dragTaskId === task.id"
            :active-drag-type="isDragging && dragTaskId === task.id ? dragType : null"
            :drag-offset="getDragOffset()"
            @drag-start="(e, type) => handleMouseDown(e, task, type)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { GanttTask } from './types'
import GanttTaskBar from './GanttTaskBar.vue'

const props = defineProps<{
  tasks: GanttTask[]
  offsetY: number
  totalHeight: number
  totalWidth: number
  rowHeight: number
  scrollLeft: number
  snapPixels: number
  calculateTaskPosition: (start: string, end: string) => { left: number; width: number }
  dateToPixel: (date: string | Date) => number
  isDragging: boolean
  dragTaskId: string | number | null
  dragType: 'move' | 'resize-start' | 'resize-end' | null
  getDragOffset: () => number
  handleMouseDown: (event: MouseEvent, task: GanttTask, type: 'move' | 'resize-start' | 'resize-end') => void
}>()

const emit = defineEmits<{
  (e: 'update-task', task: GanttTask): void
}>()

const timelineRef = ref<HTMLElement | null>(null)
const bodyRef = ref<HTMLElement | null>(null)

const gridStyle = computed(() => ({
  transform: `translateY(${props.offsetY}px)`,
  minHeight: `${props.totalHeight}px`
}))

function getTaskPosition(task: GanttTask) {
  return props.calculateTaskPosition(task.start, task.end)
}

defineExpose({
  getBodyElement: () => bodyRef.value
})
</script>

<style scoped>
.gantt-timeline {
  position: relative;
  overflow: hidden;
}

.timeline-grid {
  position: relative;
}

.timeline-row {
  position: absolute;
  left: 0;
  right: 0;
  border-bottom: 1px solid #f1f5f9;
  box-sizing: border-box;
}
</style>
