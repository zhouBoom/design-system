<template>
  <div class="grid-layout-container" ref="containerRef">
    <div
      class="grid-layout"
      :style="{
        width: totalWidth + 'px',
        height: totalHeight + 'px',
        gap: gap + 'px'
      }"
      @mousemove="handleMouseMove"
      @mouseup="handleMouseUp"
      @mouseleave="handleMouseUp"
    >
      <div class="grid-background">
        <div
          v-for="row in rows"
          :key="'row-' + row"
          class="grid-row"
          :style="{ top: (row - 1) * (cellHeight + gap) + 'px' }"
        >
          <div
            v-for="col in columns"
            :key="'cell-' + row + '-' + col"
            class="grid-cell"
            :class="{
              'hovered': hoveredCell?.x === col - 1 && hoveredCell?.y === row - 1
            }"
            :style="{
              width: cellWidth + 'px',
              height: cellHeight + 'px',
              left: (col - 1) * (cellWidth + gap) + 'px'
            }"
          ></div>
        </div>
      </div>

      <div
        v-for="item in displayItems"
        :key="item.id"
        class="grid-item"
        :class="{ 'dragging': draggingItem?.id === item.id }"
        :style="getItemStyle(item)"
        @mousedown="handleMouseDown($event, item)"
      >
        <slot name="item" :item="item">
          <div class="grid-item-content">
            {{ item.content || item.id }}
          </div>
        </slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useGridLayout } from './useGridLayout';
import type { GridItem, GridLayoutConfig } from './types';

interface Props {
  config: GridLayoutConfig;
  initialItems?: GridItem[];
}

const props = withDefaults(defineProps<Props>(), {
  initialItems: () => []
});

const emit = defineEmits<{
  'item-update': [item: GridItem];
  'item-add': [item: GridItem];
  'item-remove': [itemId: string];
}>();

const containerRef = ref<HTMLElement | null>(null);

const {
  items,
  draggingItem,
  hoveredCell,
  totalWidth,
  totalHeight,
  addItem,
  updateItem,
  removeItem,
  startDrag,
  onDrag,
  endDrag,
  autoFloatUp
} = useGridLayout(props.config);

const { cellWidth, cellHeight, columns, rows, gap = 0 } = props.config;

const displayItems = computed(() => {
  if (draggingItem.value) {
    return items.value.map(item =>
      item.id === draggingItem.value!.id ? draggingItem.value! : item
    );
  }
  return items.value;
});

const getItemStyle = (item: GridItem) => {
  return {
    width: item.width * cellWidth + (item.width - 1) * gap + 'px',
    height: item.height * cellHeight + (item.height - 1) * gap + 'px',
    left: item.x * (cellWidth + gap) + 'px',
    top: item.y * (cellHeight + gap) + 'px'
  };
};

const handleMouseDown = (event: MouseEvent, item: GridItem) => {
  if (event.button !== 0) return;

  const rect = (event.target as HTMLElement).getBoundingClientRect();
  const offsetX = event.clientX - rect.left;
  const offsetY = event.clientY - rect.top;

  startDrag(item, offsetX, offsetY);
};

const handleMouseMove = (event: MouseEvent) => {
  if (!draggingItem.value || !containerRef.value) return;

  const containerRect = containerRef.value.getBoundingClientRect();
  onDrag(event.clientX, event.clientY, containerRect);
};

const handleMouseUp = () => {
  if (draggingItem.value) {
    const oldItem = items.value.find(i => i.id === draggingItem.value!.id);
    endDrag();

    if (oldItem) {
      const newItem = items.value.find(i => i.id === oldItem.id);
      if (newItem && (newItem.x !== oldItem.x || newItem.y !== oldItem.y)) {
        emit('item-update', newItem);
      }
    }
  }
};

onMounted(() => {
  if (props.initialItems.length > 0) {
    props.initialItems.forEach(item => addItem(item));
  }

  document.addEventListener('mousemove', handleMouseMove);
  document.addEventListener('mouseup', handleMouseUp);
});

onUnmounted(() => {
  document.removeEventListener('mousemove', handleMouseMove);
  document.removeEventListener('mouseup', handleMouseUp);
});

defineExpose({
  addItem,
  updateItem,
  removeItem,
  items,
  autoFloatUp
});
</script>

<style scoped>
.grid-layout-container {
  width: 100%;
  height: 100%;
  overflow: auto;
  background-color: #f5f5f5;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 20px;
}

.grid-layout {
  position: relative;
  background-color: #ffffff;
  border: 1px solid #d0d0d0;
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
  position: absolute;
  left: 0;
  width: 100%;
  height: 1px;
}

.grid-cell {
  position: absolute;
  border: 1px dashed #e0e0e0;
  background-color: transparent;
  transition: background-color 0.2s;
}

.grid-cell.hovered {
  background-color: rgba(24, 144, 255, 0.1);
  border-color: #1890ff;
}

.grid-item {
  position: absolute;
  background-color: #ffffff;
  border: 1px solid #d0d0d0;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  cursor: move;
  transition: box-shadow 0.2s, transform 0.1s;
  overflow: hidden;
  z-index: 1;
}

.grid-item:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.grid-item.dragging {
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
  z-index: 100;
  opacity: 0.9;
}

.grid-item-content {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  font-size: 14px;
  color: #333;
  user-select: none;
}
</style>
