<template>
  <div class="gantt-chart" ref="containerRef">
    <div class="gantt-header">
      <div class="gantt-table-header" :style="{ width: tableWidth + 'px' }">
        <div class="header-cell">任务名称</div>
      </div>
      <div class="gantt-timeline-header" ref="timelineHeaderRef">
        <GanttTimelineHeader 
          :time-scale="timeScale"
          :scroll-left="scrollLeft"
          @update:scroll-left="handleTimelineScroll"
        />
      </div>
    </div>
    
    <div class="gantt-body" ref="bodyRef" @scroll="handleBodyScroll">
      <div class="gantt-table" :style="{ width: tableWidth + 'px' }">
        <div 
          class="table-content"
          :style="{ 
            height: totalHeight + 'px',
            transform: `translateY(${offsetY}px)` 
          }"
        >
          <GanttTaskRow
            v-for="task in visibleTasks"
            :key="task.id"
            :task="task"
            :index="getTaskIndex(task.id)"
            :row-height="rowHeight"
            @update:task="handleTaskUpdate"
          />
        </div>
      </div>
      
      <div class="gantt-timeline" ref="timelineRef">
        <div 
          class="timeline-content"
          :style="{ 
            height: totalHeight + 'px',
            width: timeScale.totalWidth + 'px',
            transform: `translateY(${offsetY}px) translateX(${-scrollLeft}px)` 
          }"
        >
          <GanttTaskBar
            v-for="task in visibleTasks"
            :key="task.id"
            :task="task"
            :index="getTaskIndex(task.id)"
            :row-height="rowHeight"
            :task-bar-height="taskBarHeight"
            :time-scale="timeScale"
            :magnet-threshold="magnetThreshold"
            @update:task="handleTaskUpdate"
          />
        </div>
      </div>
    </div>
    
    <div class="gantt-controls">
      <button @click="timeScale.zoomIn">放大</button>
      <button @click="timeScale.zoomOut">缩小</button>
      <button @click="addRandomTask">添加任务</button>
      <button @click="randomizeProgress">随机进度</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { Task, GanttChartConfig } from './types'
import { useTimeScale } from './useTimeScale'
import GanttTimelineHeader from './GanttTimelineHeader.vue'
import GanttTaskRow from './GanttTaskRow.vue'
import GanttTaskBar from './GanttTaskBar.vue'

const props = withDefaults(defineProps<{
  tasks: Task[]
  config?: Partial<GanttChartConfig>
}>(), {
  config: () => ({})
})

const emit = defineEmits<{
  'update:tasks': [tasks: Task[]]
}>()

const containerRef = ref<HTMLElement>()
const bodyRef = ref<HTMLElement>()
const timelineRef = ref<HTMLElement>()
const timelineHeaderRef = ref<HTMLElement>()

const config = computed<GanttChartConfig>(() => ({
  rowHeight: props.config?.rowHeight ?? 50,
  headerHeight: props.config?.headerHeight ?? 40,
  tableWidth: props.config?.tableWidth ?? 200,
  taskBarHeight: props.config?.taskBarHeight ?? 30,
  magnetThreshold: props.config?.magnetThreshold ?? 5
}))

const rowHeight = computed(() => config.value.rowHeight)
const headerHeight = computed(() => config.value.headerHeight)
const tableWidth = computed(() => config.value.tableWidth)
const taskBarHeight = computed(() => config.value.taskBarHeight)
const magnetThreshold = computed(() => config.value.magnetThreshold)

const timeScale = useTimeScale({
  start: getEarliestTaskDate(props.tasks),
  end: getLatestTaskDate(props.tasks)
})

const scrollLeft = ref(0)
const scrollTop = ref(0)
const visibleStartIndex = ref(0)
const visibleEndIndex = ref(10)

const flatTasks = computed(() => flattenTasks(props.tasks))

const totalHeight = computed(() => flatTasks.value.length * rowHeight.value)

const visibleTasks = computed(() => {
  return flatTasks.value.slice(visibleStartIndex.value, visibleEndIndex.value)
})

const offsetY = computed(() => {
  return -scrollTop.value + (visibleStartIndex.value * rowHeight.value)
})

function getEarliestTaskDate(tasks: Task[]): Date {
  let earliest = new Date()
  tasks.forEach(task => {
    if (task.start < earliest) earliest = task.start
    if (task.children) {
      const childEarliest = getEarliestTaskDate(task.children)
      if (childEarliest < earliest) earliest = childEarliest
    }
  })
  return new Date(earliest.getTime() - 7 * 24 * 60 * 60 * 1000)
}

function getLatestTaskDate(tasks: Task[]): Date {
  let latest = new Date()
  tasks.forEach(task => {
    if (task.end > latest) latest = task.end
    if (task.children) {
      const childLatest = getLatestTaskDate(task.children)
      if (childLatest > latest) latest = childLatest
    }
  })
  return new Date(latest.getTime() + 7 * 24 * 60 * 60 * 1000)
}

function flattenTasks(tasks: Task[], result: Task[] = []): Task[] {
  tasks.forEach(task => {
    result.push(task)
    if (task.children) flattenTasks(task.children, result)
  })
  return result
}

function getTaskIndex(id: string): number {
  return flatTasks.value.findIndex(t => t.id === id)
}

function handleBodyScroll(e: Event) {
  const target = e.target as HTMLElement
  scrollTop.value = target.scrollTop
  scrollLeft.value = target.scrollLeft
  
  updateVisibleRange()
  
  if (timelineHeaderRef.value) {
    timelineHeaderRef.value.scrollLeft = target.scrollLeft
  }
}

function handleTimelineScroll(value: number) {
  scrollLeft.value = value
  if (bodyRef.value) {
    bodyRef.value.scrollLeft = value
  }
}

function updateVisibleRange() {
  if (!bodyRef.value) return
  
  const visibleHeight = bodyRef.value.clientHeight
  visibleStartIndex.value = Math.floor(scrollTop.value / rowHeight.value)
  const visibleRows = Math.ceil(visibleHeight / rowHeight.value)
  visibleEndIndex.value = Math.min(
    visibleStartIndex.value + visibleRows + 2,
    flatTasks.value.length
  )
}

function handleTaskUpdate(updatedTask: Task) {
  const newTasks = updateTaskInList([...props.tasks], updatedTask)
  emit('update:tasks', newTasks)
}

function addRandomTask() {
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#6366f1', '#14b8a6']
  const taskNames = ['新任务 A', '新任务 B', '新任务 C', '新任务 D', '新任务 E']
  const today = new Date()
  const startDays = Math.floor(Math.random() * 30)
  const duration = Math.floor(Math.random() * 20) + 5
  
  const newTask: Task = {
    id: Date.now().toString(),
    name: taskNames[Math.floor(Math.random() * taskNames.length)],
    start: new Date(today.getTime() + startDays * 24 * 60 * 60 * 1000),
    end: new Date(today.getTime() + (startDays + duration) * 24 * 60 * 60 * 1000),
    progress: Math.floor(Math.random() * 100),
    color: colors[Math.floor(Math.random() * colors.length)]
  }
  
  emit('update:tasks', [...props.tasks, newTask])
}

function randomizeProgress() {
  const newTasks = props.tasks.map(task => ({
    ...task,
    progress: Math.floor(Math.random() * 100)
  }))
  emit('update:tasks', newTasks)
}

function updateTaskInList(tasks: Task[], updatedTask: Task): Task[] {
  return tasks.map(task => {
    if (task.id === updatedTask.id) {
      return { ...updatedTask, children: task.children }
    }
    if (task.children) {
      return { ...task, children: updateTaskInList(task.children, updatedTask) }
    }
    return task
  })
}

onMounted(() => {
  updateVisibleRange()
})
</script>

<style scoped>
.gantt-chart {
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
}

.gantt-header {
  display: flex;
  height: 40px;
  background-color: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
  position: sticky;
  top: 0;
  z-index: 10;
}

.gantt-table-header {
  border-right: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
}

.header-cell {
  padding: 0 16px;
  font-weight: 600;
  font-size: 14px;
  color: #374151;
}

.gantt-timeline-header {
  flex: 1;
  overflow: hidden;
}

.gantt-body {
  display: flex;
  flex: 1;
  overflow: auto;
  position: relative;
}

.gantt-table {
  border-right: 1px solid #e5e7eb;
  flex-shrink: 0;
  overflow: hidden;
}

.table-content {
  position: relative;
  width: 100%;
}

.gantt-timeline {
  flex: 1;
  background: linear-gradient(
    to bottom,
    transparent 0%,
    transparent calc(100% - 1px),
    #e5e7eb calc(100% - 1px),
    #e5e7eb 100%
  );
  background-size: 100% 50px;
  overflow: hidden;
}

.timeline-content {
  position: relative;
}

.gantt-controls {
  display: flex;
  gap: 8px;
  padding: 8px 16px;
  background-color: #f9fafb;
  border-top: 1px solid #e5e7eb;
}

.gantt-controls button {
  padding: 4px 12px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  background-color: #fff;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.gantt-controls button:hover {
  background-color: #f3f4f6;
}
</style>
