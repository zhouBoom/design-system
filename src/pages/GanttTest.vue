<template>
  <div class="gantt-test-page">
    <h1>甘特图组件测试</h1>
    
    <div class="controls">
      <button @click="addRandomTask">添加随机任务</button>
      <button @click="resetTasks">重置任务</button>
      <label>
        时间单位:
        <select v-model="unit" @change="updateUnit">
          <option value="day">天</option>
          <option value="hour">小时</option>
          <option value="minute">分钟</option>
        </select>
      </label>
      <label>
        每单位像素:
        <input type="number" v-model.number="pixelsPerUnit" @change="updatePixelsPerUnit" min="20" max="200">
      </label>
      <label>
        磁吸效果:
        <input type="checkbox" v-model="snapToGrid" @change="updateSnapToGrid">
      </label>
    </div>

    <GanttChart
      :tasks="tasks"
      :row-height="40"
      :left-panel-width="200"
      :unit="unit"
      :pixels-per-unit="pixelsPerUnit"
      :snap-to-grid="snapToGrid"
      :start-time="computedStartTime"
      :end-time="computedEndTime"
      @task-update="handleTaskUpdate"
    />

    <div class="task-info">
      <h3>任务信息</h3>
      <pre>{{ JSON.stringify(tasks, null, 2) }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import GanttChart, { GanttTask } from '../components/GanttChart.vue';
import type { TimeUnit } from '../components/useTimeScale';

const unit = ref<TimeUnit>('day');
const pixelsPerUnit = ref(60);
const snapToGrid = ref(true);

const startTime = ref(new Date());
const endTime = ref(new Date());

endTime.value.setDate(endTime.value.getDate() + 30);

const computedStartTime = computed(() => new Date(startTime.value));
const computedEndTime = computed(() => new Date(endTime.value));

const tasks = ref<GanttTask[]>([
  {
    id: 1,
    name: '项目规划',
    startTime: new Date(startTime.value.getTime() + 0 * 24 * 60 * 60 * 1000),
    endTime: new Date(startTime.value.getTime() + 3 * 24 * 60 * 60 * 1000),
    color: '#3b82f6',
    progress: 100
  },
  {
    id: 2,
    name: '需求分析',
    startTime: new Date(startTime.value.getTime() + 2 * 24 * 60 * 60 * 1000),
    endTime: new Date(startTime.value.getTime() + 5 * 24 * 60 * 60 * 1000),
    color: '#10b981',
    progress: 100
  },
  {
    id: 3,
    name: 'UI设计',
    startTime: new Date(startTime.value.getTime() + 5 * 24 * 60 * 60 * 1000),
    endTime: new Date(startTime.value.getTime() + 8 * 24 * 60 * 60 * 1000),
    color: '#8b5cf6',
    progress: 80
  },
  {
    id: 4,
    name: '前端开发',
    startTime: new Date(startTime.value.getTime() + 8 * 24 * 60 * 60 * 1000),
    endTime: new Date(startTime.value.getTime() + 15 * 24 * 60 * 60 * 1000),
    color: '#f59e0b',
    progress: 60
  },
  {
    id: 5,
    name: '后端开发',
    startTime: new Date(startTime.value.getTime() + 8 * 24 * 60 * 60 * 1000),
    endTime: new Date(startTime.value.getTime() + 18 * 24 * 60 * 60 * 1000),
    color: '#ef4444',
    progress: 50
  },
  {
    id: 6,
    name: '测试',
    startTime: new Date(startTime.value.getTime() + 15 * 24 * 60 * 60 * 1000),
    endTime: new Date(startTime.value.getTime() + 20 * 24 * 60 * 60 * 1000),
    color: '#ec4899',
    progress: 20
  },
  {
    id: 7,
    name: '部署上线',
    startTime: new Date(startTime.value.getTime() + 20 * 24 * 60 * 60 * 1000),
    endTime: new Date(startTime.value.getTime() + 22 * 24 * 60 * 60 * 1000),
    color: '#6366f1',
    progress: 0
  }
]);

const handleTaskUpdate = (task: GanttTask) => {
  console.log('任务更新:', task);
};

const addRandomTask = () => {
  const newId = tasks.value.length + 1;
  const startOffset = Math.floor(Math.random() * 20);
  const duration = Math.floor(Math.random() * 5) + 2;
  
  const colors = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899', '#6366f1'];
  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  const randomProgress = Math.floor(Math.random() * 101);
  
  const newTask: GanttTask = {
    id: newId,
    name: `新任务 ${newId}`,
    startTime: new Date(startTime.value.getTime() + startOffset * 24 * 60 * 60 * 1000),
    endTime: new Date(startTime.value.getTime() + (startOffset + duration) * 24 * 60 * 60 * 1000),
    color: randomColor,
    progress: randomProgress
  };
  
  tasks.value.push(newTask);
};

const resetTasks = () => {
  tasks.value = [
    {
      id: 1,
      name: '项目规划',
      startTime: new Date(startTime.value.getTime() + 0 * 24 * 60 * 60 * 1000),
      endTime: new Date(startTime.value.getTime() + 3 * 24 * 60 * 60 * 1000),
      color: '#3b82f6',
      progress: 100
    },
    {
      id: 2,
      name: '需求分析',
      startTime: new Date(startTime.value.getTime() + 2 * 24 * 60 * 60 * 1000),
      endTime: new Date(startTime.value.getTime() + 5 * 24 * 60 * 60 * 1000),
      color: '#10b981',
      progress: 100
    },
    {
      id: 3,
      name: 'UI设计',
      startTime: new Date(startTime.value.getTime() + 5 * 24 * 60 * 60 * 1000),
      endTime: new Date(startTime.value.getTime() + 8 * 24 * 60 * 60 * 1000),
      color: '#8b5cf6',
      progress: 80
    },
    {
      id: 4,
      name: '前端开发',
      startTime: new Date(startTime.value.getTime() + 8 * 24 * 60 * 60 * 1000),
      endTime: new Date(startTime.value.getTime() + 15 * 24 * 60 * 60 * 1000),
      color: '#f59e0b',
      progress: 60
    },
    {
      id: 5,
      name: '后端开发',
      startTime: new Date(startTime.value.getTime() + 8 * 24 * 60 * 60 * 1000),
      endTime: new Date(startTime.value.getTime() + 18 * 24 * 60 * 60 * 1000),
      color: '#ef4444',
      progress: 50
    },
    {
      id: 6,
      name: '测试',
      startTime: new Date(startTime.value.getTime() + 15 * 24 * 60 * 60 * 1000),
      endTime: new Date(startTime.value.getTime() + 20 * 24 * 60 * 60 * 1000),
      color: '#ec4899',
      progress: 20
    },
    {
      id: 7,
      name: '部署上线',
      startTime: new Date(startTime.value.getTime() + 20 * 24 * 60 * 60 * 1000),
      endTime: new Date(startTime.value.getTime() + 22 * 24 * 60 * 60 * 1000),
      color: '#6366f1',
      progress: 0
    }
  ];
};

const updateUnit = () => {
  console.log('时间单位更新为:', unit.value);
};

const updatePixelsPerUnit = () => {
  console.log('每单位像素更新为:', pixelsPerUnit.value);
};

const updateSnapToGrid = () => {
  console.log('磁吸效果更新为:', snapToGrid.value);
};
</script>

<style scoped>
.gantt-test-page {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

h1 {
  margin-bottom: 20px;
  color: #374151;
}

.controls {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f9fafb;
  border-radius: 8px;
  display: flex;
  gap: 15px;
  align-items: center;
  flex-wrap: wrap;
}

.controls button {
  padding: 8px 16px;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.controls button:hover {
  background-color: #2563eb;
}

.controls label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #374151;
}

.controls select,
.controls input[type="number"] {
  padding: 6px 10px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 14px;
}

.task-info {
  margin-top: 20px;
  padding: 15px;
  background-color: #f9fafb;
  border-radius: 8px;
}

.task-info h3 {
  margin-top: 0;
  margin-bottom: 10px;
  color: #374151;
}

.task-info pre {
  background-color: #ffffff;
  padding: 15px;
  border-radius: 4px;
  border: 1px solid #e5e7eb;
  overflow-x: auto;
  font-size: 12px;
  max-height: 300px;
}
</style>
