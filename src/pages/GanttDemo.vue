<template>
  <div class="gantt-demo-page">
    <div class="container">
      <div class="page-header">
        <h1>甘特图组件演示</h1>
        <p>基于 Vue 3 + TypeScript 的轻量级甘特图组件</p>
      </div>

      <div class="gantt-demo-container">
        <GanttChart
          ref="ganttRef"
          :tasks="tasks"
          :columns="columns"
          :start-date="startDate"
          :end-date="endDate"
          @task-update="handleTaskUpdate"
          @task-select="handleTaskSelect"
        />
      </div>

      <div class="demo-controls">
        <h3>演示控制</h3>
        <div class="control-group">
          <button class="btn btn-primary" @click="addRandomTask">添加随机任务</button>
          <button class="btn btn-secondary" @click="updateRandomTask">更新随机任务</button>
          <button class="btn btn-outline" @click="removeRandomTask">删除随机任务</button>
        </div>
        
        <div class="control-group">
          <label>选中任务: {{ selectedTaskId || '无' }}</label>
        </div>
        
        <div class="control-group">
          <label>任务总数: {{ tasks.length }}</label>
        </div>
      </div>

      <div class="code-example">
        <h3>使用示例</h3>
        <pre><code>{{ usageExample }}</code></pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { GanttChart } from '../components/gantt'
import type { GanttTask, GanttColumn } from '../components/gantt/types'

// 甘特图引用
const ganttRef = ref()

// 选中任务ID
const selectedTaskId = ref('')

// 开始和结束日期
const startDate = new Date('2025-01-01')
const endDate = new Date('2025-12-31')

// 表格列定义
const columns: GanttColumn[] = [
  { key: 'name', label: '任务名称', width: 200, sortable: true }
]

// 示例任务数据
const tasks = ref<GanttTask[]>([
  {
    id: '1',
    name: '项目规划',
    startDate: new Date('2025-01-15'),
    endDate: new Date('2025-02-15'),
    progress: 1.0,
    color: '#2563eb',
    assignee: '张三',
    description: '项目整体规划和需求分析'
  },
  {
    id: '2',
    name: 'UI设计',
    startDate: new Date('2025-02-01'),
    endDate: new Date('2025-03-15'),
    progress: 0.8,
    color: '#10b981',
    assignee: '李四',
    description: '用户界面设计和原型制作'
  },
  {
    id: '3',
    name: '前端开发',
    startDate: new Date('2025-02-20'),
    endDate: new Date('2025-05-30'),
    progress: 0.6,
    color: '#f59e0b',
    assignee: '王五',
    description: '前端功能开发和实现'
  },
  {
    id: '4',
    name: '后端开发',
    startDate: new Date('2025-03-01'),
    endDate: new Date('2025-06-15'),
    progress: 0.5,
    color: '#ef4444',
    assignee: '赵六',
    description: '后端API开发和数据库设计'
  },
  {
    id: '5',
    name: '测试与调试',
    startDate: new Date('2025-05-15'),
    endDate: new Date('2025-07-30'),
    progress: 0.2,
    color: '#8b5cf6',
    assignee: '钱七',
    description: '系统测试和问题修复'
  }
])

// 使用示例代码
const usageExample = `<template>
  <GanttChart
    :tasks="tasks"
    :columns="columns"
    :start-date="startDate"
    :end-date="endDate"
    @task-update="handleTaskUpdate"
    @task-select="handleTaskSelect"
  />
</template>

<script setup>
import { GanttChart } from '../components/gantt'
import type { GanttTask, GanttColumn } from '../components/gantt/types'

// 表格列定义
const columns: GanttColumn[] = [
  { key: 'name', label: '任务名称', width: 200, sortable: true }
]

// 任务数据
const tasks = ref<GanttTask[]>([
  {
    id: '1',
    name: '项目规划',
    startDate: new Date('2025-01-15'),
    endDate: new Date('2025-02-15'),
    progress: 1.0,
    color: '#2563eb',
    assignee: '张三'
  },
  // 更多任务...
])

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
  console.log('选中任务:', taskId)
}
<\/script>`

// 处理任务更新
const handleTaskUpdate = (taskId: string, startDate: Date, endDate: Date) => {
  const task = tasks.value.find(t => t.id === taskId)
  if (task) {
    task.startDate = startDate
    task.endDate = endDate
    console.log('任务更新:', taskId, startDate, endDate)
  }
}

// 处理任务选择
const handleTaskSelect = (taskId: string) => {
  selectedTaskId.value = taskId
  console.log('选中任务:', taskId)
}

// 添加随机任务
const addRandomTask = () => {
  const id = String(Date.now())
  const randomStart = new Date(
    startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime())
  )
  const randomEnd = new Date(
    randomStart.getTime() + (10 + Math.random() * 60) * 24 * 60 * 60 * 1000
  )
  
  const colors = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']
  const assignees = ['张三', '李四', '王五', '赵六', '钱七', '孙八']
  
  tasks.value.push({
    id,
    name: `新任务 ${tasks.value.length + 1}`,
    startDate: randomStart,
    endDate: randomEnd,
    progress: Math.random(),
    color: colors[Math.floor(Math.random() * colors.length)],
    assignee: assignees[Math.floor(Math.random() * assignees.length)],
    description: '这是一个新添加的任务'
  })
}

// 更新随机任务
const updateRandomTask = () => {
  if (tasks.value.length === 0) return
  
  const randomIndex = Math.floor(Math.random() * tasks.value.length)
  const task = tasks.value[randomIndex]
  
  task.progress = Math.random()
  console.log('更新任务进度:', task.id, task.progress)
}

// 删除随机任务
const removeRandomTask = () => {
  if (tasks.value.length === 0) return
  
  const randomIndex = Math.floor(Math.random() * tasks.value.length)
  const removedTask = tasks.value.splice(randomIndex, 1)[0]
  console.log('删除任务:', removedTask.id)
}
</script>

<style scoped>
.gantt-demo-page {
  padding: var(--space-2xl) 0;
}

.page-header {
  text-align: center;
  margin-bottom: var(--space-2xl);
}

.page-header h1 {
  font-size: var(--text-3xl);
  font-weight: 700;
  margin-bottom: var(--space-md);
  color: var(--gray-900);
}

.page-header p {
  font-size: var(--text-lg);
  color: var(--gray-600);
}

.gantt-demo-container {
  height: 600px;
  margin-bottom: var(--space-2xl);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow);
}

.demo-controls {
  background: white;
  padding: var(--space-xl);
  border-radius: var(--radius-lg);
  margin-bottom: var(--space-2xl);
  box-shadow: var(--shadow);
}

.demo-controls h3 {
  font-size: var(--text-xl);
  margin-bottom: var(--space-lg);
  color: var(--gray-800);
}

.control-group {
  display: flex;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
  align-items: center;
}

.control-group label {
  font-weight: 500;
  color: var(--gray-700);
}

.code-example {
  background: white;
  padding: var(--space-xl);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}

.code-example h3 {
  font-size: var(--text-xl);
  margin-bottom: var(--space-lg);
  color: var(--gray-800);
}

.code-example pre {
  background: var(--gray-50);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
  overflow-x: auto;
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--gray-700);
  border: 1px solid var(--gray-200);
}

@media (max-width: 768px) {
  .control-group {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .gantt-demo-container {
    height: 400px;
  }
}
</style>