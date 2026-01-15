<template>
  <div class="components-page">
    <h1>甘特图组件演示</h1>
    <div class="gantt-container">
      <GanttChart v-model:tasks="tasks" :config="ganttConfig" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GanttChart from '../components/GanttChart/GanttChart.vue'
import type { Task, GanttChartConfig } from '../components/GanttChart/types'

const today = new Date()

const tasks = ref<Task[]>([
  {
    id: '1',
    name: '需求分析',
    start: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000),
    end: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000),
    progress: 60,
    color: '#3b82f6'
  },
  {
    id: '2',
    name: '系统设计',
    start: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000),
    end: new Date(today.getTime() + 21 * 24 * 60 * 60 * 1000),
    progress: 30,
    color: '#10b981'
  },
  {
    id: '3',
    name: '数据库设计',
    start: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000),
    end: new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000),
    progress: 45,
    color: '#f59e0b'
  },
  {
    id: '4',
    name: '前端开发',
    start: new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000),
    end: new Date(today.getTime() + 42 * 24 * 60 * 60 * 1000),
    progress: 10,
    color: '#8b5cf6'
  },
  {
    id: '5',
    name: '后端开发',
    start: new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000),
    end: new Date(today.getTime() + 42 * 24 * 60 * 60 * 1000),
    progress: 15,
    color: '#ec4899'
  },
  {
    id: '6',
    name: '测试',
    start: new Date(today.getTime() + 35 * 24 * 60 * 60 * 1000),
    end: new Date(today.getTime() + 56 * 24 * 60 * 60 * 1000),
    progress: 0,
    color: '#6366f1'
  },
  {
    id: '7',
    name: '上线部署',
    start: new Date(today.getTime() + 50 * 24 * 60 * 60 * 1000),
    end: new Date(today.getTime() + 56 * 24 * 60 * 60 * 1000),
    progress: 0,
    color: '#14b8a6'
  }
])

const ganttConfig = ref<GanttChartConfig>({
  rowHeight: 50,
  headerHeight: 40,
  tableWidth: 250,
  taskBarHeight: 30,
  magnetThreshold: 5
})
</script>

<style scoped>
.components-page {
  padding: 24px;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f3f4f6;
}

h1 {
  margin-bottom: 24px;
  font-size: 28px;
  font-weight: 600;
  color: #111827;
}

.gantt-container {
  flex: 1;
  min-height: 0;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}
</style>