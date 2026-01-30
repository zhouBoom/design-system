<template>
  <div 
    class="draggable-grid-layout" 
    :style="gridStyle"
    @mousemove="handleMouseMove"
    @mouseup="handleMouseUp"
    @mouseleave="handleMouseUp"
  >
    <div class="grid-background">
      <div 
        v-for="row in gridRows" 
        :key="`row-${row}`"
        class="grid-row"
        :style="{ height: `${cellSize}px` }"
      >
        <div 
          v-for="col in gridCols" 
          :key="`col-${col}`"
          class="grid-cell"
          :style="{ width: `${cellSize}px` }"
        />
      </div>
    </div>
    
    <div 
      v-for="item in items" 
      :key="item.id"
      class="grid-item"
      :class="{ 'dragging': item.id === draggingItemId }"
      :style="getItemStyle(item)"
      @mousedown="handleMouseDown(item, $event)"
    >
      <slot :item="item">{{ item.content }}</slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useGridCollision } from './useGridCollision'
import { useGridSnap } from './useGridSnap'
import type { GridItem } from './types'

interface Props {
  items: GridItem[]
  cellSize?: number
  gridCols?: number
  gridRows?: number
  width?: number
  height?: number
  autoSnap?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  cellSize: 40,
  gridCols: 20,
  gridRows: 20,
  width: 800,
  height: 800,
  autoSnap: true
})

const emit = defineEmits<{
  'update:items': [items: GridItem[]]
  'item-move': [item: GridItem, oldX: number, oldY: number, newX: number, newY: number]
}>()

const draggingItemId = ref<string | null>(null)
const dragOffset = ref({ x: 0, y: 0 })
const dragStartPos = ref({ x: 0, y: 0 })
const currentMousePos = ref({ x: 0, y: 0 })
const containerRect = ref<DOMRect>()
const itemsSnapshot = ref<GridItem[]>([])

const { resolveCollisions: resolveCollisionsUtil } = useGridCollision(props.gridCols, props.gridRows)
const { snapUpwards: snapUpwardsUtil } = useGridSnap(props.gridCols, props.gridRows)

const gridStyle = computed(() => ({
  width: `${props.width}px`,
  height: `${props.height}px`,
  position: 'relative' as const,
  overflow: 'hidden' as const
}))

const getItemStyle = (item: GridItem) => {
  const isDragging = item.id === draggingItemId.value
  
  // 如果是正在拖拽的元素，使用鼠标位置计算
  if (isDragging && containerRect.value) {
    const x = Math.max(0, Math.min(props.gridCols - item.width, 
      getSnappedPosition(currentMousePos.value.x - dragOffset.value.x)))
    const y = Math.max(0, Math.min(props.gridRows - item.height, 
      getSnappedPosition(currentMousePos.value.y - dragOffset.value.y)))
    
    return {
      position: 'absolute' as const,
      left: `${x * props.cellSize}px`,
      top: `${y * props.cellSize}px`,
      width: `${item.width * props.cellSize}px`,
      height: `${item.height * props.cellSize}px`,
      zIndex: isDragging ? 1000 : 1,
      transition: isDragging ? 'none' : 'all 0.2s ease',
      cursor: 'move' as const
    }
  }
  
  // 非拖拽元素使用原始位置
  return {
    position: 'absolute' as const,
    left: `${item.x * props.cellSize}px`,
    top: `${item.y * props.cellSize}px`,
    width: `${item.width * props.cellSize}px`,
    height: `${item.height * props.cellSize}px`,
    zIndex: isDragging ? 1000 : 1,
    transition: isDragging ? 'none' : 'all 0.2s ease',
    cursor: 'move' as const
  }
}

const getSnappedPosition = (pos: number): number => {
  return Math.round(pos / props.cellSize)
}

const handleMouseDown = (item: GridItem, event: MouseEvent) => {
  event.preventDefault()
  draggingItemId.value = item.id
  
  const rect = (event.target as HTMLElement).getBoundingClientRect()
  dragOffset.value = {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top
  }
  
  dragStartPos.value = { x: item.x, y: item.y }
  currentMousePos.value = { x: event.clientX, y: event.clientY }
  
  itemsSnapshot.value = [...props.items]
  
  if (!containerRect.value) {
    containerRect.value = (event.currentTarget as HTMLElement).getBoundingClientRect()
  }
}

const handleMouseMove = (event: MouseEvent) => {
  if (!draggingItemId.value) return
  
  if (!containerRect.value) {
    containerRect.value = (event.currentTarget as HTMLElement).getBoundingClientRect()
  }
  
  currentMousePos.value = {
    x: event.clientX - containerRect.value.left,
    y: event.clientY - containerRect.value.top
  }
  
  checkCollisions()
}

const handleMouseUp = () => {
  if (!draggingItemId.value) return
  
  const draggingItem = props.items.find((item: GridItem) => item.id === draggingItemId.value)
  if (draggingItem) {
    const newX = getSnappedPosition(currentMousePos.value.x - dragOffset.value.x)
    const newY = getSnappedPosition(currentMousePos.value.y - dragOffset.value.y)
    
    if (newX !== draggingItem.x || newY !== draggingItem.y) {
      let updatedItems = props.items.map((item: GridItem) => 
        item.id === draggingItemId.value 
          ? { ...item, x: newX, y: newY }
          : item
      )
      
      // 只有在自动吸附开启且拖拽操作确实创造了空间时才执行向上吸附
      if (props.autoSnap && shouldSnapUpwards(draggingItem, newY)) {
        updatedItems = snapUpwardsUtil(updatedItems)
      }
      
      emit('update:items', updatedItems)
      emit('item-move', draggingItem, draggingItem.x, draggingItem.y, newX, newY)
    }
  }
  
  draggingItemId.value = null
}

// 判断是否需要向上吸附
const shouldSnapUpwards = (draggedItem: GridItem, newY: number): boolean => {
  // 如果拖拽项向上移动，则可能需要向上吸附
  if (newY < draggedItem.y) {
    return true
  }
  
  // 如果拖拽项向下移动，检查是否创造了空间
  if (newY > draggedItem.y) {
    // 检查拖拽项原始位置上方是否有其他组件
    const itemsAbove = props.items.filter((item: GridItem) => {
      if (item.id === draggedItem.id) return false
      
      const horizontalOverlap = draggedItem.x < item.x + item.width && 
                               draggedItem.x + draggedItem.width > item.x
      
      return horizontalOverlap && item.y < draggedItem.y
    })
    
    // 如果上方有组件，则可能需要向上吸附
    return itemsAbove.length > 0
  }
  
  return false
}

const checkCollisions = () => {
  if (!draggingItemId.value) return
  
  const draggingItem = props.items.find((item: GridItem) => item.id === draggingItemId.value)
  if (!draggingItem) return
  
  const newX = getSnappedPosition(currentMousePos.value.x - dragOffset.value.x)
  const newY = getSnappedPosition(currentMousePos.value.y - dragOffset.value.y)
  
  const collisions = props.items.filter((item: GridItem) => {
    if (item.id === draggingItemId.value) return false
    
    return !(
      newX >= item.x + item.width ||
      newX + draggingItem.width <= item.x ||
      newY >= item.y + item.height ||
      newY + draggingItem.height <= item.y
    )
  })
  
  if (collisions.length > 0) {
    resolveCollisions(draggingItem, newX, newY, collisions)
  }
}

const resolveCollisions = (draggingItem: GridItem, newX: number, newY: number, collisions: GridItem[]) => {
  const collisionResult = resolveCollisionsUtil(draggingItem, newX, newY, props.items)
  
  if (!collisionResult.hasCollision) return
  
  let updatedItems = [...props.items]
  
  collisionResult.suggestedPositions.forEach((position, itemId) => {
    const itemIndex = updatedItems.findIndex((item: GridItem) => item.id === itemId)
    if (itemIndex !== -1) {
      updatedItems[itemIndex] = {
        ...updatedItems[itemIndex],
        x: position.x,
        y: position.y
      }
    }
  })
  
  emit('update:items', updatedItems)
}

const snapUpwards = () => {
  const updatedItems = snapUpwardsUtil(props.items)
  emit('update:items', updatedItems)
}

onMounted(() => {
  document.addEventListener('mouseup', handleMouseUp)
})

onUnmounted(() => {
  document.removeEventListener('mouseup', handleMouseUp)
})

defineExpose({
  snapUpwards
})
</script>

<style scoped>
.draggable-grid-layout {
  user-select: none;
  position: relative;
}

.grid-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.grid-row {
  display: flex;
}

.grid-cell {
  border-right: 1px solid #e0e0e0;
  border-bottom: 1px solid #e0e0e0;
}

.grid-item {
  background-color: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 8px;
  box-sizing: border-box;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.grid-item:hover {
  background-color: #eeeeee;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.grid-item.dragging {
  opacity: 0.8;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  z-index: 1000;
}
</style>