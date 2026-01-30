<template>
  <div class="test-page">
    <h1>网格布局测试</h1>
    
    <div class="test-controls">
      <button @click="addItem">添加项目</button>
      <button @click="resetItems">重置</button>
    </div>
    
    <div class="test-container">
      <DraggableGridLayout
        :items="items"
        :cell-size="50"
        :grid-cols="12"
        :grid-rows="8"
        :width="600"
        :height="400"
        :auto-snap="true"
        @update:items="handleItemsUpdate"
      >
        <template #default="{ item }">
          <div class="test-item" :style="{ backgroundColor: item.color }">
            <strong>{{ item.title }}</strong>
            <span>{{ item.id }}</span>
          </div>
        </template>
      </DraggableGridLayout>
    </div>
    
    <div class="debug-info">
      <h3>当前项目状态:</h3>
      <pre>{{ JSON.stringify(items, null, 2) }}</pre>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { DraggableGridLayout } from '../components/grid'

const items = ref([
  {
    id: 'item-1',
    x: 0,
    y: 0,
    width: 2,
    height: 2,
    title: '项目 1',
    color: '#4285F4'
  },
  {
    id: 'item-2',
    x: 3,
    y: 0,
    width: 2,
    height: 2,
    title: '项目 2',
    color: '#34A853'
  },
  {
    id: 'item-3',
    x: 6,
    y: 0,
    width: 2,
    height: 2,
    title: '项目 3',
    color: '#FBBC05'
  }
])

let itemIdCounter = 4

const handleItemsUpdate = (updatedItems) => {
  items.value = updatedItems
}

const addItem = () => {
  const colors = ['#4285F4', '#34A853', '#FBBC05', '#EA4335', '#9C27B0']
  const newItem = {
    id: `item-${itemIdCounter++}`,
    x: Math.floor(Math.random() * 8),
    y: Math.floor(Math.random() * 4),
    width: Math.floor(Math.random() * 2) + 1,
    height: Math.floor(Math.random() * 2) + 1,
    title: `项目 ${itemIdCounter - 1}`,
    color: colors[Math.floor(Math.random() * colors.length)]
  }
  items.value.push(newItem)
}

const resetItems = () => {
  items.value = [
    {
      id: 'item-1',
      x: 0,
      y: 0,
      width: 2,
      height: 2,
      title: '项目 1',
      color: '#4285F4'
    },
    {
      id: 'item-2',
      x: 3,
      y: 0,
      width: 2,
      height: 2,
      title: '项目 2',
      color: '#34A853'
    },
    {
      id: 'item-3',
      x: 6,
      y: 0,
      width: 2,
      height: 2,
      title: '项目 3',
      color: '#FBBC05'
    }
  ]
  itemIdCounter = 4
}
</script>

<style scoped>
.test-page {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

.test-controls {
  margin-bottom: 20px;
}

.test-controls button {
  margin-right: 10px;
  padding: 8px 16px;
  background: #4285F4;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.test-controls button:hover {
  background: #3367d6;
}

.test-container {
  margin-bottom: 20px;
  border: 1px solid #ddd;
  padding: 10px;
}

.test-item {
  padding: 10px;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: white;
  border-radius: 4px;
}

.debug-info {
  background: #f5f5f5;
  padding: 15px;
  border-radius: 4px;
}

.debug-info pre {
  white-space: pre-wrap;
  word-wrap: break-word;
}
</style>