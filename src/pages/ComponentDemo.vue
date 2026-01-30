<template>
  <div class="component-demo">
    <h1>组件库演示</h1>
    
    <div class="demo-tabs">
      <button 
        v-for="tab in tabs" 
        :key="tab.id"
        :class="['tab-button', { active: activeTab === tab.id }]"
        @click="activeTab = tab.id"
      >
        {{ tab.name }}
      </button>
    </div>
    
    <div class="demo-content">
      <!-- 网格布局演示 -->
      <div v-if="activeTab === 'grid'" class="demo-section">
        <h2>可拖拽网格布局组件</h2>
        <div class="demo-description">
          <p>这是一个支持拖拽、碰撞检测和自动吸附的网格布局组件。</p>
          <ul>
            <li>网格对齐：拖拽过程中实时对齐网格</li>
            <li>碰撞检测：当组件移动到其他组件位置时，自动挤压其他组件</li>
            <li>自动吸附：当组件被移走后，下方组件自动向上浮动填补空缺</li>
          </ul>
        </div>
        
        <div class="demo-controls">
          <button class="btn btn-primary" @click="addGridItem">添加项目</button>
          <button class="btn btn-secondary" @click="snapUpwards">向上吸附</button>
          <button class="btn btn-secondary" @click="compressGrid">压缩网格</button>
          <button class="btn btn-danger" @click="clearGrid">清空网格</button>
        </div>
        
        <div class="grid-demo-container">
          <DraggableGridLayout
            ref="gridLayoutRef"
            :items="gridItems"
            :cell-size="40"
            :grid-cols="20"
            :grid-rows="15"
            :width="800"
            :height="600"
            :auto-snap="true"
            @update:items="handleGridItemsUpdate"
            @item-move="handleItemMove"
          >
            <template #default="{ item }">
              <div class="grid-item-content">
                <h4>{{ item.title }}</h4>
                <p>{{ item.content }}</p>
                <div class="item-color" :style="{ backgroundColor: item.color }"></div>
              </div>
            </template>
          </DraggableGridLayout>
        </div>
      </div>
      
      <!-- 甘特图演示 -->
      <div v-if="activeTab === 'gantt'" class="demo-section">
        <h2>甘特图组件</h2>
        <div class="demo-description">
          <p>这是一个功能完整的甘特图组件，支持任务管理、时间轴缩放和拖拽调整。</p>
        </div>
        
        <div class="demo-controls">
          <button class="btn btn-primary" @click="addGanttTask">添加任务</button>
          <button class="btn btn-secondary" @click="zoomIn">放大</button>
          <button class="btn btn-secondary" @click="zoomOut">缩小</button>
          <button class="btn btn-secondary" @click="fitToScreen">适应屏幕</button>
        </div>
        
        <div class="gantt-demo-container">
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
      
      <!-- 集成演示 -->
      <div v-if="activeTab === 'integration'" class="demo-section">
        <h2>甘特图与网格布局集成演示</h2>
        <div class="demo-description">
          <p>这个演示展示了如何将甘特图和网格布局组件结合使用，实现灵活的项目管理界面。</p>
        </div>
        
        <GanttGridDemo />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { DraggableGridLayout } from '../components/grid'
import { GanttChart, GanttGridDemo } from '../components/gantt'
import type { GridItem } from '../components/grid/types'
import type { GanttTask, GanttColumn } from '../components/gantt/types'

// 标签页管理
const tabs = [
  { id: 'grid', name: '网格布局' },
  { id: 'gantt', name: '甘特图' },
  { id: 'integration', name: '集成演示' }
]
const activeTab = ref('grid')

// 网格布局相关
const gridLayoutRef = ref()
const gridItems = ref<GridItem[]>([
  {
    id: 'item-1',
    x: 0,
    y: 0,
    width: 4,
    height: 3,
    title: '项目规划',
    content: '制定项目整体规划和时间表',
    color: '#4285F4'
  },
  {
    id: 'item-2',
    x: 5,
    y: 0,
    width: 4,
    height: 3,
    title: '需求分析',
    content: '收集和分析用户需求',
    color: '#34A853'
  },
  {
    id: 'item-3',
    x: 10,
    y: 0,
    width: 4,
    height: 3,
    title: '系统设计',
    content: '设计系统架构和界面',
    color: '#FBBC05'
  },
  {
    id: 'item-4',
    x: 0,
    y: 4,
    width: 6,
    height: 3,
    title: '开发实现',
    content: '实现系统功能',
    color: '#EA4335'
  },
  {
    id: 'item-5',
    x: 7,
    y: 4,
    width: 6,
    height: 3,
    title: '测试验证',
    content: '系统测试和问题修复',
    color: '#9C27B0'
  }
])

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

const ganttTasks = ref<GanttTask[]>([
  {
    id: 'task-1',
    title: '项目规划',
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
    assignee: '钱七',
    progress: 30,
    startDate: new Date('2023-06-01'),
    endDate: new Date('2023-08-31'),
    dependencies: ['task-4'],
    color: '#9C27B0'
  }
])

// 网格布局方法
const addGridItem = () => {
  const colors = ['#4285F4', '#34A853', '#FBBC05', '#EA4335', '#9C27B0', '#FF9800']
  const newItem: GridItem = {
    id: `item-${Date.now()}`,
    x: Math.floor(Math.random() * 10),
    y: Math.floor(Math.random() * 8),
    width: Math.floor(Math.random() * 4) + 2,
    height: Math.floor(Math.random() * 3) + 2,
    title: `新项目 ${gridItems.value.length + 1}`,
    content: '这是一个新添加的项目',
    color: colors[Math.floor(Math.random() * colors.length)]
  }
  
  gridItems.value.push(newItem)
}

const handleGridItemsUpdate = (updatedItems: GridItem[]) => {
  gridItems.value = updatedItems
}

const handleItemMove = (item: GridItem, oldX: number, oldY: number, newX: number, newY: number) => {
  console.log(`项目 ${item.id} 从 (${oldX}, ${oldY}) 移动到 (${newX}, ${newY})`)
}

const snapUpwards = () => {
  if (gridLayoutRef.value) {
    gridLayoutRef.value.snapUpwards()
  }
}

const compressGrid = () => {
  if (gridLayoutRef.value) {
    gridLayoutRef.value.compressGrid()
  }
}

const clearGrid = () => {
  gridItems.value = []
}

// 甘特图方法
const addGanttTask = () => {
  const colors = ['#4285F4', '#34A853', '#FBBC05', '#EA4335', '#9C27B0', '#FF9800']
  const lastTask = ganttTasks.value[ganttTasks.value.length - 1]
  const startDate = lastTask ? new Date(lastTask.endDate.getTime() + 24 * 60 * 60 * 1000) : new Date()
  const endDate = new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000)
  
  const newTask: GanttTask = {
    id: `task-${Date.now()}`,
    title: `新任务 ${ganttTasks.value.length + 1}`,
    assignee: '未分配',
    progress: 0,
    startDate,
    endDate,
    dependencies: lastTask ? [lastTask.id] : [],
    color: colors[Math.floor(Math.random() * colors.length)]
  }
  
  ganttTasks.value.push(newTask)
}

const handleTaskUpdate = (taskId: string, startDate: Date, endDate: Date) => {
  const task = ganttTasks.value.find(t => t.id === taskId)
  if (task) {
    task.startDate = startDate
    task.endDate = endDate
  }
}

const handleTaskSelect = (taskId: string) => {
  console.log('选中任务:', taskId)
}

const zoomIn = () => {
  if (ganttChartRef.value) {
    ganttChartRef.value.zoomIn()
  }
}

const zoomOut = () => {
  if (ganttChartRef.value) {
    ganttChartRef.value.zoomOut()
  }
}

const fitToScreen = () => {
  if (ganttChartRef.value) {
    ganttChartRef.value.fitToScreen()
  }
}

onMounted(() => {
  // 初始化逻辑
})
</script>

<style scoped>
.component-demo {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.demo-tabs {
  display: flex;
  margin-bottom: 20px;
  border-bottom: 1px solid #ddd;
}

.tab-button {
  padding: 10px 20px;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.2s;
}

.tab-button.active {
  border-bottom-color: #4285F4;
  color: #4285F4;
  font-weight: bold;
}

.tab-button:hover {
  background-color: #f5f5f5;
}

.demo-content {
  margin-top: 20px;
}

.demo-section {
  margin-bottom: 40px;
}

.demo-section h2 {
  color: #333;
  margin-bottom: 15px;
}

.demo-description {
  background-color: #f9f9f9;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.demo-description ul {
  margin-top: 10px;
  padding-left: 20px;
}

.demo-description li {
  margin-bottom: 5px;
}

.demo-controls {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.grid-demo-container,
.gantt-demo-container {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
}

.grid-item-content {
  padding: 8px;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
}

.grid-item-content h4 {
  margin: 0 0 5px 0;
  font-size: 14px;
  color: #333;
}

.grid-item-content p {
  margin: 0;
  font-size: 12px;
  color: #666;
  flex: 1;
}

.item-color {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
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