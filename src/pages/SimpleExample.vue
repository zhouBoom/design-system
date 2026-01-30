<template>
  <div class="simple-example">
    <h1>简单使用示例</h1>
    
    <div class="example-section">
      <h2>网格布局示例</h2>
      <DraggableGridLayout
        :items="gridItems"
        :cell-size="50"
        :grid-cols="16"
        :grid-rows="12"
        :width="800"
        :height="600"
        :auto-snap="true"
        @update:items="handleGridItemsUpdate"
      >
        <template #default="{ item }">
          <div class="example-item" :style="{ backgroundColor: item.color }">
            <strong>{{ item.title }}</strong>
            <p>{{ item.content }}</p>
          </div>
        </template>
      </DraggableGridLayout>
    </div>
    
    <div class="example-section">
      <h2>甘特图示例</h2>
      <GanttChart
        :tasks="ganttTasks"
        :columns="ganttColumns"
        :start-date="ganttStartDate"
        :end-date="ganttEndDate"
        :row-height="40"
        @task-update="handleTaskUpdate"
      />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { DraggableGridLayout } from './components/grid'
import { GanttChart } from './components/gantt'

const gridItems = ref([
  {
    id: '1',
    x: 0,
    y: 0,
    width: 4,
    height: 3,
    title: '任务 1',
    content: '这是第一个任务',
    color: '#4285F4'
  },
  {
    id: '2',
    x: 5,
    y: 0,
    width: 4,
    height: 3,
    title: '任务 2',
    content: '这是第二个任务',
    color: '#34A853'
  },
  {
    id: '3',
    x: 10,
    y: 0,
    width: 4,
    height: 3,
    title: '任务 3',
    content: '这是第三个任务',
    color: '#FBBC05'
  }
])

const ganttStartDate = new Date('2023-01-01')
const ganttEndDate = new Date('2023-12-31')

const ganttColumns = [
  { key: 'title', title: '任务名称', width: 200, sortable: true },
  { key: 'assignee', title: '负责人', width: 120, sortable: true },
  { key: 'progress', title: '进度', width: 80, sortable: true }
]

const ganttTasks = ref([
  {
    id: 'task-1',
    title: '项目启动',
    assignee: '张三',
    progress: 100,
    startDate: new Date('2023-01-01'),
    endDate: new Date('2023-01-31'),
    dependencies: [],
    color: '#4285F4'
  },
  {
    id: 'task-2',
    title: '需求分析',
    assignee: '李四',
    progress: 80,
    startDate: new Date('2023-02-01'),
    endDate: new Date('2023-03-31'),
    dependencies: ['task-1'],
    color: '#34A853'
  }
])

const handleGridItemsUpdate = (updatedItems) => {
  gridItems.value = updatedItems
}

const handleTaskUpdate = (taskId, startDate, endDate) => {
  const task = ganttTasks.value.find(t => t.id === taskId)
  if (task) {
    task.startDate = startDate
    task.endDate = endDate
  }
}
</script>

<style scoped>
.simple-example {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.example-section {
  margin-bottom: 40px;
}

.example-section h2 {
  color: #333;
  margin-bottom: 15px;
}

.example-item {
  padding: 10px;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: white;
  border-radius: 4px;
}

.example-item strong {
  font-size: 16px;
  margin-bottom: 5px;
}

.example-item p {
  margin: 0;
  font-size: 12px;
}
</style>