<template>
  <div class="gantt-test-page">
    <h1>甘特图组件测试</h1>
    <GanttChart
      :tasks="tasks"
      :config="config"
      :height="600"
      @task-update="handleTaskUpdate"
    />
    <div class="controls">
      <button @click="addTask">添加任务</button>
      <button @click="randomizeProgress">随机进度</button>
    </div>
  </div>
</template>

<script setup lang="ts">import { ref, reactive } from 'vue';
import GanttChart from '../components/gantt/GanttChart.vue';
import type { GanttTask, GanttConfig } from '../components/gantt/type';
const startDate = new Date('2024-01-01');
const endDate = new Date('2024-03-01');
const tasks = ref<GanttTask[]>([
 {
 id: '1',
 name: '需求分析',
 startDate: new Date('2024-01-01'),
 endDate: new Date('2024-01-10'),
 progress: 80,
 color: '#1890ff'
 },
 {
 id: '2',
 name: '系统设计',
 startDate: new Date('2024-01-08'),
 endDate: new Date('2024-01-20'),
 progress: 60,
 color: '#52c41a'
 },
 {
 id: '3',
 name: '前端开发',
 startDate: new Date('2024-01-15'),
 endDate: new Date('2024-02-10'),
 progress: 45,
 color: '#faad14'
 },
 {
 id: '4',
 name: '后端开发',
 startDate: new Date('2024-01-20'),
 endDate: new Date('2024-02-15'),
 progress: 50,
 color: '#f5222d'
 },
 {
 id: '5',
 name: '测试调试',
 startDate: new Date('2024-02-10'),
 endDate: new Date('2024-02-25'),
 progress: 30,
 color: '#722ed1'
 },
 {
 id: '6',
 name: '上线部署',
 startDate: new Date('2024-02-20'),
 endDate: new Date('2024-02-28'),
 progress: 10,
 color: '#13c2c2'
 },
 {
 id: '7',
 name: '用户培训',
 startDate: new Date('2024-02-25'),
 endDate: new Date('2024-03-05'),
 progress: 5,
 color: '#eb2f96'
 },
 {
 id: '8',
 name: '项目验收',
 startDate: new Date('2024-03-01'),
 endDate: new Date('2024-03-10'),
 progress: 0,
 color: '#2f54eb'
 }
]);
const config = reactive<GanttConfig>({
 startDate,
 endDate,
 cellWidth: 40,
 cellHeight: 40,
 tableWidth: 400,
 rowHeight: 50
});
function handleTaskUpdate(updatedTask: GanttTask) {
 const index = tasks.value.findIndex(t => t.id === updatedTask.id);
 if (index !== -1) {
 tasks.value[index] = { ...updatedTask };
 }
}
function addTask() {
 const newTask: GanttTask = {
 id: String(tasks.value.length + 1),
 name: `新任务 ${tasks.value.length + 1}`,
 startDate: new Date('2024-02-15'),
 endDate: new Date('2024-02-25'),
 progress: 0,
 color: `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`
 };
 tasks.value.push(newTask);
}
function randomizeProgress() {
 tasks.value = tasks.value.map(task => ({
 ...task,
 progress: Math.floor(Math.random() * 100)
 }));
}
</script>

<style scoped>
.gantt-test-page {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

h1 {
  margin-bottom: 20px;
  color: #333;
}

.controls {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}

.controls button {
  padding: 10px 20px;
  font-size: 14px;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.controls button:hover {
  background: #40a9ff;
}
</style>
