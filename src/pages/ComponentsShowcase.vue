<template>
  <div class="components-showcase">
    <h1>组件库展示</h1>
    
    <div class="tabs">
      <button
        :class="{ active: activeTab === 'grid' }"
        @click="activeTab = 'grid'"
      >
        网格布局组件
      </button>
      <button
        :class="{ active: activeTab === 'gantt' }"
        @click="activeTab = 'gantt'"
      >
        甘特图组件
      </button>
    </div>

    <div v-if="activeTab === 'grid'" class="grid-section">
      <h2>可拖拽网格布局</h2>
      <div class="grid-controls">
        <button @click="addGridItem">添加组件</button>
        <button @click="removeLastItem">移除最后一个</button>
        <button @click="resetGridItems">重置</button>
      </div>
      <GridLayout
        ref="gridRef"
        :config="gridConfig"
        :initial-items="initialGridItems"
        @item-update="handleGridItemUpdate"
        @item-add="handleGridItemAdd"
        @item-remove="handleGridItemRemove"
      >
        <template #item="{ item }">
          <div class="custom-grid-item">
            <div class="item-header">
              <span class="item-title">{{ item.content?.title || `组件 ${item.id}` }}</span>
              <button class="remove-btn" @click.stop="removeGridItem(item.id)">×</button>
            </div>
            <div class="item-body">
              {{ item.content?.description || '拖拽移动此组件' }}
            </div>
          </div>
        </template>
      </GridLayout>
    </div>

    <div v-if="activeTab === 'gantt'" class="gantt-section">
      <h2>甘特图组件</h2>
      <GanttChart
        :tasks="tasks"
        :config="ganttConfig"
        :height="600"
        @task-update="handleTaskUpdate"
      />
      <div class="controls">
        <button @click="addTask">添加任务</button>
        <button @click="randomizeProgress">随机进度</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import GridLayout from '../components/gridLayout/GridLayout.vue';
import GanttChart from '../components/gantt/GanttChart.vue';
import type { GridItem, GridLayoutConfig } from '../components/gridLayout/types';
import type { GanttTask, GanttConfig } from '../components/gantt/type';

const activeTab = ref<'grid' | 'gantt'>('grid');
const gridRef = ref<InstanceType<typeof GridLayout> | null>(null);

const gridConfig: GridLayoutConfig = {
  cellWidth: 120,
  cellHeight: 80,
  columns: 6,
  rows: 5,
  gap: 10
};

const initialGridItems: GridItem[] = [
  {
    id: '1',
    x: 0,
    y: 0,
    width: 2,
    height: 1,
    content: {
      title: '任务 A',
      description: '这是一个示例任务'
    }
  },
  {
    id: '2',
    x: 2,
    y: 0,
    width: 1,
    height: 1,
    content: {
      title: '任务 B',
      description: '小任务'
    }
  },
  {
    id: '3',
    x: 0,
    y: 1,
    width: 1,
    height: 2,
    content: {
      title: '任务 C',
      description: '高任务'
    }
  },
  {
    id: '4',
    x: 1,
    y: 1,
    width: 2,
    height: 1,
    content: {
      title: '任务 D',
      description: '宽任务'
    }
  }
];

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
  }
]);

const ganttConfig: GanttConfig = {
  startDate,
  endDate,
  cellWidth: 40,
  cellHeight: 40,
  tableWidth: 400,
  rowHeight: 50
};

let itemCounter = 5;

const addGridItem = () => {
  const newItem: GridItem = {
    id: String(itemCounter++),
    x: 0,
    y: 0,
    width: 1,
    height: 1,
    content: {
      title: `新任务 ${itemCounter - 1}`,
      description: '新添加的组件'
    }
  };
  gridRef.value?.addItem(newItem);
};

const removeLastItem = () => {
  if (gridRef.value && gridRef.value.items.length > 0) {
    const lastItem = gridRef.value.items[gridRef.value.items.length - 1];
    gridRef.value.removeItem(lastItem.id);
  }
};

const removeGridItem = (itemId: string) => {
  gridRef.value?.removeItem(itemId);
};

const resetGridItems = () => {
  if (gridRef.value) {
    gridRef.value.items.forEach(item => {
      gridRef.value?.removeItem(item.id);
    });
    initialGridItems.forEach(item => {
      gridRef.value?.addItem(item);
    });
    itemCounter = 5;
  }
};

const handleGridItemUpdate = (item: GridItem) => {
  console.log('Grid item updated:', item);
};

const handleGridItemAdd = (item: GridItem) => {
  console.log('Grid item added:', item);
};

const handleGridItemRemove = (itemId: string) => {
  console.log('Grid item removed:', itemId);
};

const handleTaskUpdate = (updatedTask: GanttTask) => {
  const index = tasks.value.findIndex(t => t.id === updatedTask.id);
  if (index !== -1) {
    tasks.value[index] = { ...updatedTask };
  }
};

const addTask = () => {
  const newTask: GanttTask = {
    id: String(tasks.value.length + 1),
    name: `新任务 ${tasks.value.length + 1}`,
    startDate: new Date('2024-02-15'),
    endDate: new Date('2024-02-25'),
    progress: 0,
    color: `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`
  };
  tasks.value.push(newTask);
};

const randomizeProgress = () => {
  tasks.value = tasks.value.map(task => ({
    ...task,
    progress: Math.floor(Math.random() * 100)
  }));
};
</script>

<style scoped>
.components-showcase {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

h1 {
  margin-bottom: 20px;
  color: #333;
}

h2 {
  margin-bottom: 15px;
  color: #555;
}

.tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.tabs button {
  padding: 10px 20px;
  font-size: 14px;
  background: #ffffff;
  color: #333;
  border: 1px solid #d0d0d0;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.tabs button:hover {
  background: #f0f0f0;
}

.tabs button.active {
  background: #1890ff;
  color: white;
  border-color: #1890ff;
}

.grid-section,
.gantt-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.grid-controls {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
}

.grid-controls button,
.controls button {
  padding: 10px 20px;
  font-size: 14px;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.2s;
}

.grid-controls button:hover,
.controls button:hover {
  background: #40a9ff;
}

.custom-grid-item {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 4px;
  overflow: hidden;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: rgba(0, 0, 0, 0.1);
  font-weight: 600;
}

.item-title {
  font-size: 14px;
}

.remove-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.remove-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.item-body {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  font-size: 12px;
  text-align: center;
}

.controls {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}
</style>
