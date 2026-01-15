<template>
  <div class="grid-layout" ref="containerRef" @mousemove="handleMouseMove" @mouseup="handleMouseUp" @mouseleave="handleMouseUp" @touchmove="handleTouchMove" @touchend="handleTouchEnd">
    <!-- 网格背景 -->
    <div class="grid-background" :style="gridBackgroundStyle"></div>
    
    <!-- 可拖拽的组件项 -->
    <div
      v-for="item in items"
      :key="item.id"
      class="grid-item"
      :class="{ 'grid-item-dragging': draggingItemId === item.id }"
      :style="getItemStyle(item)"
      @mousedown="handleMouseDown($event, item)"
      @touchstart="handleTouchStart($event, item)"
      @click="handleItemClick(item)"
    >
      <div class="grid-item-content">
        <slot :item="item" name="item">{{ item.content }}</slot>
      </div>
      <!-- 调整大小手柄 -->
      <div class="grid-item-resize-handle" @mousedown="handleResizeStart($event, item)" @touchstart="handleResizeStart($event, item)"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue';

interface GridItem {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  content?: string;
}

interface Props {
  items: GridItem[];
  gridSize?: number;
  containerWidth?: number;
  containerHeight?: number;
}

const props = withDefaults(defineProps<Props>(), {
  gridSize: 10,
  containerWidth: 800,
  containerHeight: 600
});

const emit = defineEmits<{
  (e: 'update:items', items: GridItem[]): void;
  (e: 'item-click', item: GridItem): void;
}>();

const containerRef = ref<HTMLDivElement | null>(null);
const itemsRef = ref<GridItem[]>([...props.items]);
const draggingItemId = ref<string | null>(null);
const resizingItemId = ref<string | null>(null);
const dragStartPos = ref({ x: 0, y: 0 });
const dragStartItemPos = ref({ x: 0, y: 0, width: 0, height: 0 });

// 计算网格背景样式
const gridBackgroundStyle = computed(() => {
  return {
    width: props.containerWidth + 'px',
    height: props.containerHeight + 'px',
    backgroundSize: props.gridSize + 'px ' + props.gridSize + 'px'
  };
});

// 获取组件项的样式
const getItemStyle = (item: GridItem) => {
  return {
    left: item.x * props.gridSize + 'px',
    top: item.y * props.gridSize + 'px',
    width: item.width * props.gridSize + 'px',
    height: item.height * props.gridSize + 'px'
  };
};

// 网格对齐
const snapToGrid = (value: number) => {
  return Math.round(value / props.gridSize) * props.gridSize;
};

const snapToGridUnits = (value: number) => {
  return Math.round(value);
};

// 碰撞检测
const checkCollision = (item: GridItem, newX: number, newY: number, newWidth: number, newHeight: number, excludeId?: string): GridItem | null => {
  for (const otherItem of itemsRef.value) {
    if (excludeId && otherItem.id === excludeId) continue;
    
    const itemRight = newX + newWidth;
    const itemBottom = newY + newHeight;
    const otherRight = otherItem.x + otherItem.width;
    const otherBottom = otherItem.y + otherItem.height;
    
    // 检查是否重叠
    if (newX < otherRight && itemRight > otherItem.x && newY < otherBottom && itemBottom > otherItem.y) {
      return otherItem;
    }
  }
  return null;
};

// 挤压其他组件
const pushItems = (pushingItem: GridItem, newX: number, newY: number, newWidth: number, newHeight: number): GridItem | null => {
  const collisionItem = checkCollision(pushingItem, newX, newY, newWidth, newHeight, pushingItem.id);
  
  if (!collisionItem) {
    return null;
  }
  
  // 计算推挤方向和距离
  const pushDistanceX = Math.min(
    Math.abs(newX - collisionItem.x),
    Math.abs((newX + newWidth) - (collisionItem.x + collisionItem.width))
  );
  
  const pushDistanceY = Math.min(
    Math.abs(newY - collisionItem.y),
    Math.abs((newY + newHeight) - (collisionItem.y + collisionItem.height))
  );
  
  // 选择推挤距离较小的方向
  if (pushDistanceX < pushDistanceY) {
    // 水平推挤
    const pushDirection = newX < collisionItem.x ? -1 : 1;
    const pushDistance = Math.max(1, snapToGridUnits(pushDistanceX));
    
    const pushedItem = {
      ...collisionItem,
      x: collisionItem.x + pushDistance * pushDirection
    };
    
    // 递归推挤可能被碰撞的其他组件
    const pushedResult = pushItems(pushedItem, pushedItem.x, pushedItem.y, pushedItem.width, pushedItem.height);
    
    const collisionIndex = itemsRef.value.findIndex(item => item.id === collisionItem.id);
    if (collisionIndex !== -1) {
      itemsRef.value[collisionIndex] = pushedResult || pushedItem;
    }
  } else {
    // 垂直推挤
    const pushDirection = newY < collisionItem.y ? -1 : 1;
    const pushDistance = Math.max(1, snapToGridUnits(pushDistanceY));
    
    const pushedItem = {
      ...collisionItem,
      y: collisionItem.y + pushDistance * pushDirection
    };
    
    // 递归推挤可能被碰撞的其他组件
    const pushedResult = pushItems(pushedItem, pushedItem.x, pushedItem.y, pushedItem.width, pushedItem.height);
    
    const collisionIndex = itemsRef.value.findIndex(item => item.id === collisionItem.id);
    if (collisionIndex !== -1) {
      itemsRef.value[collisionIndex] = pushedResult || pushedItem;
    }
  }
  
  return collisionItem;
};

// 自动向上吸附
const autoCompact = () => {
  // 按 y 坐标排序组件
  const sortedItems = [...itemsRef.value].sort((a, b) => a.y - b.y || a.x - b.x);
  
  for (let i = 0; i < sortedItems.length; i++) {
    const item = sortedItems[i];
    const itemIndex = itemsRef.value.findIndex(it => it.id === item.id);
    if (itemIndex === -1) continue;
    
    // 尝试将组件向上移动到最近的空位
    let newY = item.y;
    let hasMoved = false;
    
    while (newY > 0) {
      const checkY = newY - 1;
      if (!checkCollision(item, item.x, checkY, item.width, item.height, item.id)) {
        newY = checkY;
        hasMoved = true;
      } else {
        break;
      }
    }
    
    if (hasMoved) {
      itemsRef.value[itemIndex] = { ...item, y: newY };
    }
  }
};

// 处理组件点击
const handleItemClick = (item: GridItem) => {
  emit('item-click', item);
};

// 更新组件位置
const updateItem = (id: string, updates: Partial<GridItem>) => {
  const index = itemsRef.value.findIndex(item => item.id === id);
  if (index !== -1) {
    itemsRef.value[index] = { ...itemsRef.value[index], ...updates };
    emit('update:items', itemsRef.value);
  }
};

// 鼠标按下开始拖拽
const handleMouseDown = (event: MouseEvent, item: GridItem) => {
  event.preventDefault();
  draggingItemId.value = item.id;
  dragStartPos.value = { x: event.clientX, y: event.clientY };
  dragStartItemPos.value = { x: item.x, y: item.y, width: item.width, height: item.height };
};

// 触摸开始拖拽
const handleTouchStart = (event: TouchEvent, item: GridItem) => {
  const touch = event.touches[0];
  draggingItemId.value = item.id;
  dragStartPos.value = { x: touch.clientX, y: touch.clientY };
  dragStartItemPos.value = { x: item.x, y: item.y, width: item.width, height: item.height };
};

// 鼠标移动
const handleMouseMove = (event: MouseEvent) => {
  if (!draggingItemId.value) return;
  
  const item = itemsRef.value.find(it => it.id === draggingItemId.value);
  if (!item) return;
  
  const deltaX = (event.clientX - dragStartPos.value.x) / props.gridSize;
  const deltaY = (event.clientY - dragStartPos.value.y) / props.gridSize;
  
  const newX = snapToGridUnits(dragStartItemPos.value.x + deltaX);
  const newY = snapToGridUnits(dragStartItemPos.value.y + deltaY);
  
  // 检查边界
  const boundedX = Math.max(0, Math.min(newX, Math.floor(props.containerWidth / props.gridSize) - item.width));
  const boundedY = Math.max(0, Math.min(newY, Math.floor(props.containerHeight / props.gridSize) - item.height));
  
  // 推挤其他组件
  pushItems(item, boundedX, boundedY, item.width, item.height);
  
  // 更新当前组件位置
  updateItem(draggingItemId.value, { x: boundedX, y: boundedY });
};

// 触摸移动
const handleTouchMove = (event: TouchEvent) => {
  if (!draggingItemId.value) return;
  
  const touch = event.touches[0];
  const item = itemsRef.value.find(it => it.id === draggingItemId.value);
  if (!item) return;
  
  const deltaX = (touch.clientX - dragStartPos.value.x) / props.gridSize;
  const deltaY = (touch.clientY - dragStartPos.value.y) / props.gridSize;
  
  const newX = snapToGridUnits(dragStartItemPos.value.x + deltaX);
  const newY = snapToGridUnits(dragStartItemPos.value.y + deltaY);
  
  const boundedX = Math.max(0, Math.min(newX, Math.floor(props.containerWidth / props.gridSize) - item.width));
  const boundedY = Math.max(0, Math.min(newY, Math.floor(props.containerHeight / props.gridSize) - item.height));
  
  pushItems(item, boundedX, boundedY, item.width, item.height);
  updateItem(draggingItemId.value, { x: boundedX, y: boundedY });
};

// 鼠标松开
const handleMouseUp = () => {
  if (draggingItemId.value) {
    // 执行自动向上吸附
    autoCompact();
    emit('update:items', itemsRef.value);
  }
  draggingItemId.value = null;
  resizingItemId.value = null;
};

// 触摸结束
const handleTouchEnd = () => {
  if (draggingItemId.value) {
    autoCompact();
    emit('update:items', itemsRef.value);
  }
  draggingItemId.value = null;
  resizingItemId.value = null;
};

// 开始调整大小
const handleResizeStart = (event: MouseEvent | TouchEvent, item: GridItem) => {
  event.preventDefault();
  resizingItemId.value = item.id;
  dragStartPos.value = {
    x: event instanceof MouseEvent ? event.clientX : event.touches[0].clientX,
    y: event instanceof MouseEvent ? event.clientY : event.touches[0].clientY
  };
  dragStartItemPos.value = { x: item.x, y: item.y, width: item.width, height: item.height };
};

// 监听外部 items 变化
watch(() => props.items, (newItems) => {
  itemsRef.value = [...newItems];
}, { deep: true });
</script>

<style scoped>
.grid-layout {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
}

.grid-background {
  position: absolute;
  top: 0;
  left: 0;
  background-image: 
    linear-gradient(to right, #e5e7eb 1px, transparent 1px),
    linear-gradient(to bottom, #e5e7eb 1px, transparent 1px);
  pointer-events: none;
}

.grid-item {
  position: absolute;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  cursor: move;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.grid-item:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  transform: translateY(-2px);
}

.grid-item-dragging {
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  z-index: 1000;
  cursor: grabbing;
  opacity: 0.95;
  border-color: rgba(255, 255, 255, 0.5);
}

.grid-item-content {
  flex: 1;
  padding: 16px;
  overflow: auto;
  color: #ffffff;
  font-size: 14px;
  line-height: 1.5;
  font-weight: 500;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.grid-item-resize-handle {
  position: absolute;
  right: 4px;
  bottom: 4px;
  width: 20px;
  height: 20px;
  background-color: rgba(255, 255, 255, 0.8);
  cursor: se-resize;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: all 0.2s ease;
}

.grid-item-resize-handle::after {
  content: '';
  position: absolute;
  right: 5px;
  bottom: 5px;
  width: 8px;
  height: 8px;
  border-right: 2px solid #667eea;
  border-bottom: 2px solid #667eea;
}

.grid-item-resize-handle:hover {
  background-color: #ffffff;
  transform: scale(1.1);
}
</style>