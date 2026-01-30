<template>
  <div class="drag-test">
    <h1>拖拽逻辑测试</h1>
    
    <div class="test-description">
      <p>测试拖拽逻辑，确保组件不会无故移动到最上方。</p>
    </div>
    
    <div class="test-controls">
      <button @click="resetItems">重置布局</button>
      <button @click="addNewItem">添加新项目</button>
      <label>
        <input type="checkbox" v-model="autoSnap" />
        自动向上吸附
      </label>
    </div>
    
    <div class="grid-container">
      <DraggableGridLayout
        :items="items"
        :cell-size="50"
        :grid-cols="12"
        :grid-rows="8"
        :width="600"
        :height="400"
        :auto-snap="autoSnap"
        @update:items="handleItemsUpdate"
        @item-move="handleItemMove"
      >
        <template #default="{ item }">
          <div class="test-item" :style="{ backgroundColor: item.color }">
            <div class="item-header">{{ item.title }}</div>
            <div class="item-position">({{ item.x }}, {{ item.y }})</div>
          </div>
        </template>
      </DraggableGridLayout>
    </div>
    
    <div class="event-log">
      <h3>事件日志</h3>
      <div class="log-container">
        <div v-for="(log, index) in eventLogs" :key="index" class="log-entry">
          {{ log }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { DraggableGridLayout } from '../components/grid'

const autoSnap = ref(true)
const eventLogs = ref([])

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
    y: 2,
    width: 2,
    height: 2,
    title: '项目 2',
    color: '#34A853'
  },
  {
    id: 'item-3',
    x: 6,
    y: 4,
    width: 2,
    height: 2,
    title: '项目 3',
    color: '#FBBC05'
  }
])

let itemIdCounter = 4

const handleItemsUpdate = (updatedItems) => {
  items.value = updatedItems
  addLog('项目位置已更新')
}

const handleItemMove = (item, oldX, oldY, newX, newY) => {
  addLog(`${item.title} 从 (${oldX}, ${oldY}) 移动到 (${newX}, ${newY})`)
}

const addLog = (message) => {
  const timestamp = new Date().toLocaleTimeString()
  eventLogs.value.unshift(`[${timestamp}] ${message}`)
  
  // 限制日志数量
  if (eventLogs.value.length > 20) {
    eventLogs.value = eventLogs.value.slice(0, 20)
  }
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
      y: 2,
      width: 2,
      height: 2,
      title: '项目 2',
      color: '#34A853'
    },
    {
      id: 'item-3',
      x: 6,
      y: 4,
      width: 2,
      height: 2,
      title: '项目 3',
      color: '#FBBC05'
    }
  ]
  itemIdCounter = 4
  eventLogs.value = []
  addLog('布局已重置')
}

const addNewItem = () => {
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
  addLog(`添加了新项目: ${newItem.title}`)
}
</script>

<style scoped>
.drag-test {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

.test-description {
  margin-bottom: 20px;
  padding: 10px;
  background-color: #f5f5f5;
  border-radius: 4px;
}

.test-controls {
  margin-bottom: 20px;
  display: flex;
  gap: 15px;
  align-items: center;
}

.test-controls button {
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

.grid-container {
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

.item-header {
  font-weight: bold;
  margin-bottom: 5px;
}

.item-position {
  font-size: 12px;
  opacity: 0.8;
}

.event-log {
  margin-top: 20px;
}

.log-container {
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid #ddd;
  padding: 10px;
  background-color: #f9f9f9;
}

.log-entry {
  padding: 5px;
  border-bottom: 1px solid #eee;
  font-family: monospace;
  font-size: 12px;
}

.log-entry:last-child {
  border-bottom: none;
}
</style>