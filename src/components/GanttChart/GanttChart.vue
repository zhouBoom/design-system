<template>
  <div class="gantt-chart-container">
    <div class="gantt-chart-main" ref="mainContainerRef">
      <div class="gantt-chart-left">
        <div class="gantt-chart-left-header" :style="{ height: `${timelineHeaderHeight}px` }">
          <div class="gantt-chart-left-header-content">任务名称</div>
        </div>
        <div
          ref="leftScrollRef"
          class="gantt-chart-left-body"
          :style="{ height: `${bodyHeight}px` }"
          @scroll="handleLeftScroll"
        >
          <GanttTable
            :visible-tasks="visibleTasks"
            :row-height="rowHeight"
            :total-height="totalHeight"
            @expand="handleExpand"
          />
        </div>
      </div>

      <div class="gantt-chart-right">
        <div
          ref="rightHeaderRef"
          class="gantt-chart-right-header"
          :style="{ height: `${timelineHeaderHeight}px` }"
          @scroll="handleRightHeaderScroll"
        >
          <div class="gantt-chart-right-header-content" :style="{ width: `${totalWidth}px` }">
            <div class="gantt-timeline-header">
              <div
                v-for="(unit, index) in headerUnits"
                :key="index"
                class="gantt-timeline-header-unit"
                :style="{
                  left: `${unit.left}px`,
                  width: `${unit.width}px`,
                }"
              >
                {{ unit.label }}
              </div>
            </div>
            <div class="gantt-timeline-subheader">
              <div
                v-for="(unit, index) in subHeaderUnits"
                :key="index"
                class="gantt-timeline-subheader-unit"
                :style="{
                  left: `${unit.left}px`,
                  width: `${unit.width}px`,
                }"
              >
                {{ unit.label }}
                <div
                  v-if="unit.isWeekend"
                  class="gantt-timeline-weekend-marker"
                  :style="{ width: `${unit.width}px` }"
                ></div>
              </div>
            </div>
          </div>
        </div>
        <div
          ref="rightBodyRef"
          class="gantt-chart-right-body"
          :style="{ height: `${bodyHeight}px` }"
          @scroll="handleRightBodyScroll"
        >
          <GanttTimeline
            :tasks="visibleTasks"
            :offset-y="offsetY"
            :total-height="totalHeight"
            :total-width="totalWidth"
            :row-height="rowHeight"
            :scroll-left="scrollLeft"
            :snap-pixels="snapPixels"
            :calculate-task-position="calculateTaskPosition"
            :date-to-pixel="dateToPixel"
            :is-dragging="isDragging"
            :drag-task-id="dragTaskId"
            :drag-type="dragType"
            :get-drag-offset="getDragOffset"
            :handle-mouse-down="handleMouseDown"
            @update-task="handleUpdateTask"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import type { GanttTask, GanttOptions } from './types'
import { useTimeScale } from './useTimeScale'
import { useVirtualScroll } from './useVirtualScroll'
import { useDrag } from './useDrag'
import GanttTable from './GanttTable.vue'
import GanttTimeline from './GanttTimeline.vue'

const props = withDefaults(defineProps<{
  tasks: GanttTask[]
  options?: GanttOptions
}>(), {
  options: () => ({
    rowHeight: 40,
    timelineHeaderHeight: 60,
    cellWidth: 40,
    timeUnit: 'day',
  }),
})

const emit = defineEmits<{
  (e: 'update:tasks', tasks: GanttTask[]): void
  (e: 'task-change', task: GanttTask): void
}>()

const mainContainerRef = ref<HTMLElement>()
const leftScrollRef = ref<HTMLElement>()
const rightHeaderRef = ref<HTMLElement>()
const rightBodyRef = ref<HTMLElement>()

const flatTasks = computed(() => {
  const flatten = (items: GanttTask[], level = 0): GanttTask[] => {
    const result: GanttTask[] = []
    items.forEach((task) => {
      result.push({ ...task, _level: level, _expanded: task._expanded ?? true })
      if (task.children && task._expanded !== false) {
        result.push(...flatten(task.children, level + 1))
      }
    })
    return result
  }
  return flatten(props.tasks)
})

const rowHeight = computed(() => props.options.rowHeight || 40)
const timelineHeaderHeight = computed(() => props.options.timelineHeaderHeight || 60)
const totalHeight = computed(() => flatTasks.value.length * rowHeight.value)

const optionsRef = computed(() => ({
  cellWidth: props.options.cellWidth || 40,
  timeUnit: props.options.timeUnit || 'day',
  tasks: flatTasks,
}))

const {
  totalWidth,
  dateToPixel,
  pixelToDate,
  calculateTaskPosition,
  snapToGrid,
  snapPixels,
  headerUnits,
  subHeaderUnits,
} = useTimeScale(optionsRef)

const {
  scrollTop,
  scrollLeft,
  visibleTasks,
  offsetY,
  handleScroll,
  scrollToTask,
} = useVirtualScroll({
  tasks: flatTasks,
  rowHeight,
  containerHeight: computed(() => bodyHeight.value),
})

const {
  isDragging,
  dragType,
  dragTaskId,
  handleMouseDown,
  getDragOffset,
  resetDrag,
} = useDrag({
  snapPixels,
  pixelToDate,
  dateToPixel,
  calculateTaskPosition,
  tasks: flatTasks,
  onTaskChange: (task) => {
    emit('task-change', task)
  },
})

const bodyHeight = ref(400)

const updateBodyHeight = () => {
  if (mainContainerRef.value) {
    bodyHeight.value = Math.max(200, mainContainerRef.value.clientHeight - timelineHeaderHeight.value - 16)
  }
}

let scrollSyncing = false

const handleLeftScroll = (event: Event) => {
  if (scrollSyncing) return
  scrollSyncing = true
  const target = event.target as HTMLElement
  handleScroll({ scrollTop: target.scrollTop, scrollLeft: scrollLeft.value })
  if (rightBodyRef.value) {
    rightBodyRef.value.scrollTop = target.scrollTop
  }
  requestAnimationFrame(() => {
    scrollSyncing = false
  })
}

const handleRightBodyScroll = (event: Event) => {
  if (scrollSyncing) return
  scrollSyncing = true
  const target = event.target as HTMLElement
  handleScroll({ scrollTop: target.scrollTop, scrollLeft: target.scrollLeft })
  if (leftScrollRef.value) {
    leftScrollRef.value.scrollTop = target.scrollTop
  }
  if (rightHeaderRef.value) {
    rightHeaderRef.value.scrollLeft = target.scrollLeft
  }
  requestAnimationFrame(() => {
    scrollSyncing = false
  })
}

const handleRightHeaderScroll = (event: Event) => {
  if (scrollSyncing) return
  scrollSyncing = true
  const target = event.target as HTMLElement
  if (rightBodyRef.value) {
    rightBodyRef.value.scrollLeft = target.scrollLeft
  }
  requestAnimationFrame(() => {
    scrollSyncing = false
  })
}

const handleExpand = (taskId: string | number) => {
  const updateExpand = (items: GanttTask[]): GanttTask[] => {
    return items.map((item) => {
      if (item.id === taskId) {
        return { ...item, _expanded: item._expanded === false }
      }
      if (item.children) {
        return { ...item, children: updateExpand(item.children) }
      }
      return item
    })
  }
  emit('update:tasks', updateExpand(props.tasks))
}

const handleUpdateTask = (task: GanttTask) => {
  emit('task-change', task)
}

watch(scrollTop, (newTop) => {
  if (leftScrollRef.value && leftScrollRef.value.scrollTop !== newTop) {
    leftScrollRef.value.scrollTop = newTop
  }
  if (rightBodyRef.value && rightBodyRef.value.scrollTop !== newTop) {
    rightBodyRef.value.scrollTop = newTop
  }
})

watch(scrollLeft, (newLeft) => {
  if (rightBodyRef.value && rightBodyRef.value.scrollLeft !== newLeft) {
    rightBodyRef.value.scrollLeft = newLeft
  }
  if (rightHeaderRef.value && rightHeaderRef.value.scrollLeft !== newLeft) {
    rightHeaderRef.value.scrollLeft = newLeft
  }
})

onMounted(() => {
  updateBodyHeight()
  window.addEventListener('resize', updateBodyHeight)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateBodyHeight)
})

defineExpose({
  scrollToTask,
  dateToPixel,
  pixelToDate,
})
</script>

<style scoped>
.gantt-chart-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.gantt-chart-main {
  display: flex;
  height: 100%;
  overflow: hidden;
}

.gantt-chart-left {
  flex-shrink: 0;
  border-right: 1px solid #e4e7ed;
  background: #f5f7fa;
}

.gantt-chart-left-header {
  display: flex;
  align-items: center;
  padding: 0 12px;
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
  font-weight: 600;
  font-size: 14px;
  color: #303133;
}

.gantt-chart-left-body {
  overflow: hidden auto;
}

.gantt-chart-right {
  flex: 1;
  overflow: hidden;
}

.gantt-chart-right-header {
  overflow: hidden auto;
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}

.gantt-chart-right-header::-webkit-scrollbar {
  display: none;
}

.gantt-chart-right-header-content {
  position: relative;
  height: 100%;
}

.gantt-chart-right-body {
  overflow: auto;
}

.gantt-timeline-header {
  display: flex;
  height: 30px;
  border-bottom: 1px solid #e4e7ed;
}

.gantt-timeline-header-unit {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  font-size: 13px;
  font-weight: 500;
  color: #606266;
  border-right: 1px solid #e4e7ed;
  box-sizing: border-box;
}

.gantt-timeline-subheader {
  display: flex;
  height: 30px;
}

.gantt-timeline-subheader-unit {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  font-size: 12px;
  color: #909399;
  border-right: 1px solid #e4e7ed;
  box-sizing: border-box;
}

.gantt-timeline-weekend-marker {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: rgba(245, 247, 250, 0.8);
  pointer-events: none;
}
</style>
