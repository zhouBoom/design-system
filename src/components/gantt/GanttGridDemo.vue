<template>
  <div class="gantt-grid-demo">
    <h2 class="demo-title">甘特图与网格布局集成演示</h2>
    
    <div class="demo-controls">
      <button class="btn btn-primary" @click="addNewTask">添加任务</button>
      <button class="btn btn-secondary" @click="toggleGridMode">
        {{ gridMode ? '切换到甘特图模式' : '切换到网格模式' }}
      </button>
      <button class="btn btn-secondary" @click="snapUpwards">向上吸附</button>
      <button class="btn btn-secondary" @click="compressGrid">压缩网格</button>
    </div>
    
    <div class="demo-container">
      <!-- 网格布局模式 -->
      <div v-if="gridMode" class="grid-layout-container">
        <DraggableGridLayout
          ref="gridLayoutRef"
          :items="gridItems"
          :cell-size="cellSize"
          :grid-cols="gridCols"
          :grid-rows="gridRows"
          :width="gridWidth"
          :height="gridHeight"
          :auto-snap="true"
          @update:items="handleGridItemsUpdate"
          @item-move="handleItemMove"
        >
          <template #default="{ item }">
            <div class="grid-item-content">
              <h4>{{ item.title }}</h4>
              <p>{{ item.description }}</p>
              <div class="item-progress">
                <div class="progress-bar" :style="{ width: `${item.progress || 0}%` }"></div>
              </div>
            </div>
          </template>
        </DraggableGridLayout>
      </div>
      
      <!-- 甘特图模式 -->
      <div v-else class="gantt-chart-container">
        <GanttChart
          ref="ganttChartRef"
          :tasks="ganttTasks"
          :columns="ganttColumns"
          :start-date="ganttStartDate"
          :end-date="ganttEndDate"
          :row-height="40"
          @task-update="handleTaskUpdate"
          @task-select="handleTaskSelect"
        />
      </div>
    </div>
    
    <!-- 任务详情面板 -->
    <div v-if="selectedTask" class="task-details-panel">
      <h3>任务详情</h3>
      <div class="task-detail">
        <label>任务名称:</label>
        <input v-model="selectedTask.title" type="text" @input="updateSelectedTask" />
      </div>
      <div class="task-detail">
        <label>描述:</label>
        <textarea v-model="selectedTask.description" @input="updateSelectedTask"></textarea>
      </div>
      <div class="task-detail">
        <label>进度:</label>
        <input v-model.number="selectedTask.progress" type="range" min="0" max="100" @input="updateSelectedTask" />
        <span>{{ selectedTask.progress }}%</span>
      </div>
      <div class="task-detail">
        <label>开始日期:</label>
        <input v-model="selectedTaskStartDate" type="date" @input="updateSelectedTask" />
      </div>
      <div class="task-detail">
        <label>结束日期:</label>
        <input v-model="selectedTaskEndDate" type="date" @input="updateSelectedTask" />
      </div>
      <div class="task-actions">
        <button class="btn btn-danger" @click="deleteSelectedTask">删除任务</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { DraggableGridLayout } from '../grid'
import { GanttChart } from '../gantt'
import type { GridItem } from '../grid/types'
import type { GanttTask, GanttColumn } from '../gantt/types'

// 网格布局相关
const gridLayoutRef = ref()
const gridMode = ref(true)
const cellSize = 40
const gridCols = 20
const gridRows = 15
const gridWidth = gridCols * cellSize
const gridHeight = gridRows * cellSize

// 甘特图相关
const ganttChartRef = ref()
const ganttStartDate = new Date('2023-01-01')
const ganttEndDate = new Date('2023-12-31')

const ganttColumns: GanttColumn[] = [
  { key: 'title', title: '任务名称', width: 200, sortable: true },
  { key: 'assignee', title: '负责人', width: 120, sortable: true },
  { key: 'progress', title: '进度', width: 80, sortable: true },
  { key: 'startDate', title: '开始日期', width: 100, sortable: true },
  { key: 'endDate', title: '结束日期', width: 100, sortable: true }
]

// 任务数据
const tasks = ref([
  {
    id: 'task-1',
    title: '项目规划',
    description: '制定项目整体规划和时间表',
    assignee: '张三',
    progress: 100,
    startDate: new Date('2023-01-01'),
    endDate: new Date('2023-01-15'),
    dependencies: [],
    color: '#4285F4'
  },
  {
    id: 'task-2',
    title: '需求分析',
    description: '收集和分析用户需求',
    assignee: '李四',
    progress: 100,
    startDate: new Date('2023-01-16'),
    endDate: new Date('2023-02-15'),
    dependencies: ['task-1'],
    color: '#34A853'
  },
  {
    id: 'task-3',
    title: '系统设计',
    description: '设计系统架构和界面',
    assignee: '王五',
    progress: 80,
    startDate: new Date('2023-02-01'),
    endDate: new Date('2023-03-15'),
    dependencies: ['task-2'],
    color: '#FBBC05'
  },
  {
    id: 'task-4',
    title: '开发实现',
    description: '实现系统功能',
    assignee: '赵六',
    progress: 60,
    startDate: new Date('2023-03-01'),
    endDate: new Date('2023-06-30'),
    dependencies: ['task-3'],
    color: '#EA4335'
  },
  {
    id: 'task-5',
    title: '测试验证',
    description: '系统测试和问题修复',
    assignee: '钱七',
    progress: 30,
    startDate: new Date('2023-06-01'),
    endDate: new Date('2023-08-31'),
    dependencies: ['task-4'],
    color: '#9C27B0'
  },
  {
    id: 'task-6',
    title: '部署上线',
    description: '系统部署和上线',
    assignee: '孙八',
    progress: 0,
    startDate: new Date('2023-09-01'),
    endDate: new Date('2023-09-30'),
    dependencies: ['task-5'],
    color: '#FF9800'
  }
])

// 网格布局项目数据
const gridItems = ref<GridItem[]>([])

// 选中的任务
const selectedTaskId = ref('')
const selectedTask = computed(() => 
  tasks.value.find(task => task.id === selectedTaskId.value)
)

const selectedTaskStartDate = computed({
  get: () => selectedTask.value?.startDate ? formatDate(selectedTask.value.startDate) : '',
  set: (value: string) => {
    if (selectedTask.value) {
      selectedTask.value.startDate = new Date(value)
    }
  }
})

const selectedTaskEndDate = computed({
  get: () => selectedTask.value?.endDate ? formatDate(selectedTask.value.endDate) : '',
  set: (value: string) => {
    if (selectedTask.value) {
      selectedTask.value.endDate = new Date(value)
    }
  }
})

// 甘特图任务数据
const ganttTasks = computed(() => 
  tasks.value.map(task => ({
    ...task,
    startDate: task.startDate,
    endDate: task.endDate
  }))
)

// 初始化网格项目
const initializeGridItems = () => {
  gridItems.value = tasks.value.map((task, index) => {
    const row = Math.floor(index / 3)
    const col = index % 3
    
    return {
      id: task.id,
      x: col * 6,
      y: row * 3,
      width: 5,
      height: 2,
      title: task.title,
      description: task.description,
      progress: task.progress,
      color: task.color
    }
  })
}

// 格式化日期
const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0]
}

// 处理网格项目更新
const handleGridItemsUpdate = (updatedItems: GridItem[]) => {
  gridItems.value = updatedItems
}

// 处理项目移动
const handleItemMove = (item: GridItem, oldX: number, oldY: number, newX: number, newY: number) => {
  console.log(`项目 ${item.id} 从 (${oldX}, ${oldY}) 移动到 (${newX}, ${newY})`)
}

// 处理任务更新
const handleTaskUpdate = (taskId: string, startDate: Date, endDate: Date) => {
  const task = tasks.value.find(t => t.id === taskId)
  if (task) {
    task.startDate = startDate
    task.endDate = endDate
  }
}

// 处理任务选择
const handleTaskSelect = (taskId: string) => {
  selectedTaskId.value = taskId
}

// 更新选中的任务
const updateSelectedTask = () => {
  // 任务数据已经通过 v-model 双向绑定更新
}

// 删除选中的任务
const deleteSelectedTask = () => {
  if (!selectedTaskId.value) return
  
  const index = tasks.value.findIndex(task => task.id === selectedTaskId.value)
  if (index !== -1) {
    tasks.value.splice(index, 1)
    selectedTaskId.value = ''
    initializeGridItems()
  }
}

// 添加新任务
const addNewTask = () => {
  const newTask = {
    id: `task-${Date.now()}`,
    title: `新任务 ${tasks.value.length + 1}`,
    description: '这是一个新创建的任务',
    assignee: '未分配',
    progress: 0,
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30天后
    dependencies: [],
    color: `#${Math.floor(Math.random()*16777215).toString(16)}`
  }
  
  tasks.value.push(newTask)
  initializeGridItems()
}

// 切换网格模式
const toggleGridMode = () => {
  gridMode.value = !gridMode.value
}

// 向上吸附
const snapUpwards = () => {
  if (gridLayoutRef.value) {
    gridLayoutRef.value.snapUpwards()
  }
}

// 压缩网格
const compressGrid = () => {
  if (gridLayoutRef.value) {
    gridLayoutRef.value.compressGrid()
  }
}

// 监听任务变化，同步更新网格项目
watch(tasks, () => {
  if (gridMode.value) {
    initializeGridItems()
  }
}, { deep: true })

// 初始化
initializeGridItems()
</script>

<style scoped>
.gantt-grid-demo {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.demo-title {
  margin-bottom: 20px;
  color: #333;
  text-align: center;
}

.demo-controls {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.demo-container {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 20px;
}

.grid-layout-container {
  height: 600px;
  overflow: auto;
}

.gantt-chart-container {
  height: 600px;
}

.grid-item-content {
  padding: 8px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.grid-item-content h4 {
  margin: 0 0 5px 0;
  font-size: 14px;
  color: #333;
}

.grid-item-content p {
  margin: 0 0 8px 0;
  font-size: 12px;
  color: #666;
  flex: 1;
}

.item-progress {
  height: 4px;
  background-color: #eee;
  border-radius: 2px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background-color: #4CAF50;
  transition: width 0.3s ease;
}

.task-details-panel {
  background-color: #f9f9f9;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 20px;
}

.task-details-panel h3 {
  margin-top: 0;
  color: #333;
}

.task-detail {
  margin-bottom: 15px;
}

.task-detail label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  color: #555;
}

.task-detail input,
.task-detail textarea {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.task-detail textarea {
  height: 80px;
  resize: vertical;
}

.task-actions {
  margin-top: 20px;
  text-align: right;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.btn-primary {
  background-color: #4285F4;
  color: white;
}

.btn-primary:hover {
  background-color: #3367D6;
}

.btn-secondary {
  background-color: #f1f1f1;
  color: #333;
}

.btn-secondary:hover {
  background-color: #e1e1e1;
}

.btn-danger {
  background-color: #EA4335;
  color: white;
}

.btn-danger:hover {
  background-color: #D23321;
}
</style>