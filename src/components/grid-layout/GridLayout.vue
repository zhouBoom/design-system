<template>
  <div
    class="grid-layout"
    ref="layoutRef"
    @mousemove="handleMouseMove"
    @mouseup="handleMouseUp"
    @mouseleave="handleMouseUp"
  >
    <div
      class="grid-background"
      :style="gridBackgroundStyle"
    >
      <div
        v-for="(item, index) in layoutItems"
        :key="item.id"
        class="grid-item-wrapper"
        :class="{
          'is-dragging': draggingId === item.id,
          'is-resizing': resizingId === item.id
        }"
        :style="getItemStyle(item)"
      >
        <div
          class="grid-item-content"
          @mousedown="handleDragStart($event, item)"
        >
          <component
            :is="getComponent(item.component)"
            v-bind="item.props"
          />
        </div>
        <div
          class="grid-item-resize"
          @mousedown.stop="handleResizeStart($event, item)"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22 22H20V20H22V22ZM22 18H20V16H22V18ZM18 22H16V20H18V22ZM22 14H20V12H22V14ZM18 18H16V16H18V18ZM14 22H12V20H14V22Z" />
          </svg>
        </div>
        <div class="grid-item-handle">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="8" cy="8" r="2" />
            <circle cx="16" cy="8" r="2" />
            <circle cx="8" cy="16" r="2" />
            <circle cx="16" cy="16" r="2" />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, markRaw } from 'vue'

const props = defineProps({
  items: {
    type: Array,
    required: true
  },
  config: {
    type: Object,
    default: () => ({})
  },
  components: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['update:items', 'item-move', 'item-resize'])

const defaultConfig = {
  columnCount: 12,
  rowHeight: 50,
  columnWidth: 80,
  gap: 10,
  containerPadding: 20
}

const layoutConfig = computed(() => ({
  ...defaultConfig,
  ...props.config
}))

const layoutItems = ref([...props.items])
const layoutRef = ref()
const draggingId = ref(null)
const resizingId = ref(null)
const dragStartPos = ref({ x: 0, y: 0 })
const itemStartPos = ref({ x: 0, y: 0 })
const itemStartSize = ref({ width: 0, height: 0 })

const getComponent = (name) => {
  return markRaw(props.components[name])
}

const totalWidth = computed(() => {
  const { columnCount, columnWidth, gap, containerPadding } = layoutConfig.value
  return columnCount * columnWidth + (columnCount - 1) * gap + containerPadding * 2
})

const gridBackgroundStyle = computed(() => {
  const { columnCount, rowHeight, columnWidth, gap, containerPadding } = layoutConfig.value
  const gridCellWidth = columnWidth + gap
  const gridCellHeight = rowHeight + gap

  return {
    width: `${totalWidth.value}px`,
    minHeight: '400px',
    padding: `${containerPadding}px`,
    backgroundSize: `${gridCellWidth}px ${gridCellHeight}px`,
    backgroundImage: `
      linear-gradient(to right, rgba(200, 200, 200, 0.3) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(200, 200, 200, 0.3) 1px, transparent 1px)
    `,
    backgroundPosition: `${containerPadding}px ${containerPadding}px`
  }
})

const getItemStyle = (item) => {
  const { columnWidth, rowHeight, gap, containerPadding } = layoutConfig.value
  const x = containerPadding + item.x * (columnWidth + gap)
  const y = containerPadding + item.y * (rowHeight + gap)
  const width = item.width * columnWidth + (item.width - 1) * gap
  const height = item.height * rowHeight + (item.height - 1) * gap

  return {
    left: `${x}px`,
    top: `${y}px`,
    width: `${width}px`,
    height: `${height}px`
  }
}

const snapToGrid = (value, gridSize) => {
  return Math.round(value / gridSize)
}

const getGridPosition = (clientX, clientY) => {
  if (!layoutRef.value) return { x: 0, y: 0 }
  const rect = layoutRef.value.getBoundingClientRect()
  const { columnWidth, rowHeight, gap, containerPadding } = layoutConfig.value

  const x = clientX - rect.left - containerPadding
  const y = clientY - rect.top - containerPadding

  return {
    x: snapToGrid(x, columnWidth + gap),
    y: snapToGrid(y, rowHeight + gap)
  }
}

const checkCollision = (item, newX, newY, newWidth, newHeight) => {
  const width = newWidth ?? item.width
  const height = newHeight ?? item.height

  for (const other of layoutItems.value) {
    if (other.id === item.id) continue

    const itemRight = newX + width
    const itemBottom = newY + height
    const otherRight = other.x + other.width
    const otherBottom = other.y + other.height

    if (
      newX < otherRight &&
      itemRight > other.x &&
      newY < otherBottom &&
      itemBottom > other.y
    ) {
      return other
    }
  }
  return null
}

const pushItems = (movingItem, newX, newY, visited = new Set()) => {
  const width = movingItem.width
  const height = movingItem.height
  const itemRight = newX + width
  const itemBottom = newY + height

  for (const other of layoutItems.value) {
    if (other.id === movingItem.id || visited.has(other.id)) continue

    const otherRight = other.x + other.width
    const otherBottom = other.y + other.height

    if (
      newX < otherRight &&
      itemRight > other.x &&
      newY < otherBottom &&
      itemBottom > other.y
    ) {
      visited.add(other.id)

      const overlapLeft = itemRight - other.x
      const overlapRight = otherRight - newX
      const overlapTop = itemBottom - other.y
      const overlapBottom = otherBottom - newY

      const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom)

      let newOtherX = other.x
      let newOtherY = other.y

      if (minOverlap === overlapTop) {
        newOtherY = Math.max(0, newY - other.height)
      } else if (minOverlap === overlapBottom) {
        newOtherY = newY + height
      } else if (minOverlap === overlapLeft) {
        newOtherX = Math.max(0, newX - other.width)
      } else {
        newOtherX = newX + width
      }

      if (!pushItems(other, newOtherX, newOtherY, visited)) {
        return false
      }

      other.x = newOtherX
      other.y = newOtherY
    }
  }

  return true
}

const floatUp = () => {
  let moved = true
  while (moved) {
    moved = false
    for (const item of layoutItems.value) {
      if (item.y <= 0) continue

      let newY = item.y
      while (newY > 0) {
        const collision = checkCollision(item, item.x, newY - 1)
        if (!collision) {
          newY--
        } else {
          break
        }
      }

      if (newY !== item.y) {
        item.y = newY
        moved = true
      }
    }
  }
}

const handleDragStart = (event, item) => {
  if (event.button !== 0) return
  event.preventDefault()

  draggingId.value = item.id
  dragStartPos.value = { x: event.clientX, y: event.clientY }
  itemStartPos.value = { x: item.x, y: item.y }
}

const handleResizeStart = (event, item) => {
  event.preventDefault()
  resizingId.value = item.id
  dragStartPos.value = { x: event.clientX, y: event.clientY }
  itemStartSize.value = { width: item.width, height: item.height }
}

const handleMouseMove = (event) => {
  if (draggingId.value) {
    const item = layoutItems.value.find(i => i.id === draggingId.value)
    if (!item) return

    const { columnWidth, rowHeight, gap } = layoutConfig.value
    const dx = event.clientX - dragStartPos.value.x
    const dy = event.clientY - dragStartPos.value.y

    const gridDx = Math.round(dx / (columnWidth + gap))
    const gridDy = Math.round(dy / (rowHeight + gap))

    let newX = Math.max(0, itemStartPos.value.x + gridDx)
    let newY = Math.max(0, itemStartPos.value.y + gridDy)

    const { columnCount } = layoutConfig.value
    newX = Math.min(newX, columnCount - item.width)

    pushItems(item, newX, newY)

    const collision = checkCollision(item, newX, newY)
    if (!collision) {
      item.x = newX
      item.y = newY
    }

    emit('item-move', item.id, item.x, item.y)
  }

  if (resizingId.value) {
    const item = layoutItems.value.find(i => i.id === resizingId.value)
    if (!item) return

    const { columnWidth, rowHeight, gap } = layoutConfig.value
    const dx = event.clientX - dragStartPos.value.x
    const dy = event.clientY - dragStartPos.value.y

    const gridDx = Math.round(dx / (columnWidth + gap))
    const gridDy = Math.round(dy / (rowHeight + gap))

    const minWidth = item.minWidth || 1
    const minHeight = item.minHeight || 1
    const maxWidth = item.maxWidth || layoutConfig.value.columnCount - item.x
    const maxHeight = item.maxHeight || 20

    let newWidth = Math.max(minWidth, Math.min(maxWidth, itemStartSize.value.width + gridDx))
    let newHeight = Math.max(minHeight, Math.min(maxHeight, itemStartSize.value.height + gridDy))

    const collision = checkCollision(item, item.x, item.y, newWidth, newHeight)
    if (!collision) {
      item.width = newWidth
      item.height = newHeight
    }

    emit('item-resize', item.id, item.width, item.height)
  }
}

const handleMouseUp = () => {
  if (draggingId.value || resizingId.value) {
    floatUp()
    emit('update:items', [...layoutItems.value])
  }
  draggingId.value = null
  resizingId.value = null
}

watch(() => props.items, (newItems) => {
  layoutItems.value = [...newItems]
}, { deep: true })

onMounted(() => {
  floatUp()
})

onUnmounted(() => {})

defineExpose({
  getItems: () => layoutItems.value,
  floatUp
})
</script>

<style scoped>
.grid-layout {
  position: relative;
  width: 100%;
  overflow: auto;
  background: #f8f9fa;
  border-radius: 8px;
  min-height: 500px;
}

.grid-background {
  position: relative;
  margin: 0 auto;
}

.grid-item-wrapper {
  position: absolute;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.2s, transform 0.1s;
  cursor: move;
  overflow: hidden;
}

.grid-item-wrapper:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.grid-item-wrapper.is-dragging,
.grid-item-wrapper.is-resizing {
  z-index: 1000;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
  transform: scale(1.02);
}

.grid-item-content {
  width: 100%;
  height: 100%;
  overflow: auto;
  padding: 12px;
}

.grid-item-resize {
  position: absolute;
  bottom: 4px;
  right: 4px;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: nwse-resize;
  color: #999;
  opacity: 0;
  transition: opacity 0.2s;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 4px;
}

.grid-item-wrapper:hover .grid-item-resize,
.grid-item-wrapper.is-resizing .grid-item-resize {
  opacity: 1;
}

.grid-item-resize:hover {
  color: #333;
  background: white;
}

.grid-item-handle {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: move;
  color: #ccc;
  opacity: 0;
  transition: opacity 0.2s;
  pointer-events: none;
}

.grid-item-wrapper:hover .grid-item-handle,
.grid-item-wrapper.is-dragging .grid-item-handle {
  opacity: 1;
}

.grid-item-handle svg {
  opacity: 0.5;
}
</style>
