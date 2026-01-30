<template>
  <div class="gantt-chart" ref="ganttContainer">
    <div class="gantt-toolbar">
      <div class="gantt-toolbar-group">
        <button class="btn btn-sm" @click="zoomIn">
          <span class="icon">🔍</span> 放大
        </button>
        <button class="btn btn-sm" @click="zoomOut">
          <span class="icon">🔍</span> 缩小
        </button>
        <button class="btn btn-sm" @click="fitToScreen">
          <span class="icon">📐</span> 适应屏幕
        </button>
      </div>
      
      <div class="gantt-toolbar-group">
        <span class="gantt-info">缩放: {{ Math.round((timeScale.scale.value || 40) * 100) }}%</span>
      </div>
    </div>

    <div class="gantt-content">
      <div class="gantt-left-panel" ref="leftPanel">
        <GanttTaskTable
          ref="taskTableRef"
          :tasks="sortedTasks"
          :columns="columns"
          :row-height="rowHeight"
          :container-height="containerHeight"
          :selected-task-id="selectedTaskId"
          @task-select="handleTaskSelect"
          @scroll="handleTableScroll"
          @sort="handleSort"
        />
      </div>
      
      <div class="gantt-right-panel" ref="rightPanel">
        <GanttTimeline
          ref="timelineRef"
          :tasks="sortedTasks"
          :start-date="startDate"
          :end-date="endDate"
          :row-height="rowHeight"
          :container-height="containerHeight"
          :selected-task-id="selectedTaskId"
          :scroll-top="scrollTop"
          :time-scale="timeScale"
          @task-select="handleTaskSelect"
          @scroll="handleTimelineScroll"
          @task-drag-start="handleTaskDragStart"
          @task-update="handleTaskUpdate"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useTimeScale } from './useTimeScale'
import { useGanttDrag } from './useGanttDrag'
import GanttTaskTable from './GanttTaskTable.vue'
import GanttTimeline from './GanttTimeline.vue'
import type { GanttTask, GanttColumn } from './types'

interface Props {
  tasks: GanttTask[]
  columns: GanttColumn[]
  startDate: Date
  endDate: Date
  rowHeight?: number
}

interface Emits {
  (e: 'task-update', taskId: string, startDate: Date, endDate: Date): void
  (e: 'task-select', taskId: string): void
}

const props = withDefaults(defineProps<Props>(), {
  rowHeight: 40
})

const emit = defineEmits<Emits>()

const ganttContainer = ref<HTMLElement>()
const leftPanel = ref<HTMLElement>()
const rightPanel = ref<HTMLElement>()
const taskTableRef = ref()
const timelineRef = ref()

const containerHeight = ref(600)
const scrollTop = ref(0)
const scrollLeft = ref(0)
const selectedTaskId = ref('')
const sortKey = ref('')
const sortOrder = ref<'asc' | 'desc'>('asc')

// 计算容器宽度
const leftPanelWidth = computed(() => {
  return props.columns.reduce((total, column) => total + (column.width || 200), 0)
})

const rightPanelWidth = ref(800)

// 初始化时间轴
const timeScale = useTimeScale({
  startDate: props.startDate,
  endDate: props.endDate,
  width: rightPanelWidth.value
})

// 监听右侧面板宽度变化，更新时间轴
watch(rightPanelWidth, (newWidth) => {
  timeScale.setViewport(props.startDate, newWidth)
})

// 初始化拖拽功能
const { startDrag, updateDrag, endDrag } = useGanttDrag(timeScale)

// 排序任务
const sortedTasks = computed(() => {
  if (!sortKey.value) return props.tasks
  
  return [...props.tasks].sort((a, b) => {
    let aValue = a[sortKey.value]
    let bValue = b[sortKey.value]
    
    if (aValue instanceof Date) aValue = aValue.getTime()
    if (bValue instanceof Date) bValue = bValue.getTime()
    
    if (typeof aValue === 'string') aValue = aValue.toLowerCase()
    if (typeof bValue === 'string') bValue = bValue.toLowerCase()
    
    if (aValue < bValue) return sortOrder.value === 'asc' ? -1 : 1
    if (aValue > bValue) return sortOrder.value === 'asc' ? 1 : -1
    return 0
  })
})

// 处理任务选择
const handleTaskSelect = (taskId: string) => {
  selectedTaskId.value = taskId
  emit('task-select', taskId)
}

// 处理表格滚动
const handleTableScroll = (top: number) => {
  scrollTop.value = top
  if (timelineRef.value) {
    timelineRef.value.updateScrollPosition(top, scrollLeft.value)
  }
}

// 处理时间轴滚动
const handleTimelineScroll = (top: number, left: number) => {
  scrollTop.value = top
  scrollLeft.value = left
  if (taskTableRef.value) {
    taskTableRef.value.updateScrollPosition(top)
  }
}

// 处理排序
const handleSort = (key: string, order: 'asc' | 'desc') => {
  sortKey.value = key
  sortOrder.value = order
}

// 处理任务拖拽开始
const handleTaskDragStart = (taskId: string, dragType: 'move' | 'resize-start' | 'resize-end') => {
  const task = props.tasks.find(t => t.id === taskId)
  if (!task) return
  
  startDrag(taskId, dragType, 0, task)
  
  // 添加全局鼠标事件监听器
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

// 处理鼠标移动
const handleMouseMove = (event: MouseEvent) => {
  if (!ganttContainer.value) return
  
  const rect = ganttContainer.value.getBoundingClientRect()
  const x = event.clientX - rect.left - leftPanelWidth.value
  
  const update = updateDrag(x, props.tasks)
  if (update) {
    emit('task-update', update.taskId, update.startDate, update.endDate)
  }
}

// 处理鼠标释放
const handleMouseUp = () => {
  endDrag()
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
}

// 处理任务更新
const handleTaskUpdate = (taskId: string, startDate: Date, endDate: Date) => {
  emit('task-update', taskId, startDate, endDate)
}

// 缩放功能
const zoomIn = () => {
  timeScale.zoomIn()
}

const zoomOut = () => {
  timeScale.zoomOut()
}

const fitToScreen = () => {
  if (!ganttContainer.value) return
  
  const containerWidth = rightPanelWidth.value
  const totalDays = timeScale.totalDays.value
  const idealScale = containerWidth / totalDays
  
  timeScale.setScale(idealScale)
}

// 窗口大小变化处理
const handleResize = () => {
  if (!ganttContainer.value) return
  
  const rect = ganttContainer.value.getBoundingClientRect()
  containerHeight.value = rect.height - 60 // 减去工具栏高度
  rightPanelWidth.value = rect.width - leftPanelWidth.value
  
  timeScale.setViewport(props.startDate, rightPanelWidth.value)
}

// 生命周期
onMounted(() => {
  nextTick(() => {
    handleResize()
    window.addEventListener('resize', handleResize)
    
    // 确保时间轴初始化正确
    if (rightPanelWidth.value > 0) {
      timeScale.setViewport(props.startDate, rightPanelWidth.value)
    }
  })
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
})

// 监听任务变化
watch(() => props.tasks, () => {
  // 任务变化时可以执行一些逻辑
}, { deep: true })

// 暴露方法给父组件
defineExpose({
  zoomIn,
  zoomOut,
  fitToScreen,
  scrollToTask: (taskId: string) => {
    if (taskTableRef.value) {
      taskTableRef.value.scrollToTask(taskId)
    }
  }
})
</script>

<style scoped>
.gantt-chart {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: white;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}

.gantt-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-md) var(--space-lg);
  background: var(--gray-50);
  border-bottom: 1px solid var(--gray-200);
}

.gantt-toolbar-group {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.gantt-info {
  font-size: var(--text-sm);
  color: var(--gray-600);
  font-weight: 500;
}

.icon {
  margin-right: var(--space-xs);
}

.gantt-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.gantt-left-panel {
  flex-shrink: 0;
  border-right: 1px solid var(--gray-200);
}

.gantt-right-panel {
  flex: 1;
  overflow: hidden;
}
</style>