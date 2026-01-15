<template>
  <div 
    class="grid-layout" 
    :style="containerStyle"
    @mousemove="handleMouseMove"
    @mouseup="handleMouseUp"
    @mouseleave="handleMouseUp"
    @touchmove="handleTouchMove"
    @touchend="handleTouchEnd"
  >
    <div 
      v-for="item in items" 
      :key="item.id"
      class="grid-item"
      :style="getItemStyle(item)"
      @mousedown="handleItemMouseDown($event, item.id)"
      @touchstart="handleItemTouchStart($event, item.id)"
    >
      <div class="grid-item-content">
        <slot :item="item"></slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { GridItem, GridLayoutConfig } from './type';
import { useGridLayout } from './useGridLayout';

const props = defineProps<{
  items: GridItem[];
  config: GridLayoutConfig;
}>();

const emit = defineEmits<{
  (e: 'update:items', items: GridItem[]): void;
}>();

const localItems = ref<GridItem[]>([...props.items]);

watch(() => props.items, (newItems) => {
  localItems.value = [...newItems];
}, { deep: true });

const { 
  dragState, 
  containerStyle, 
  getItemStyle, 
  startDrag, 
  handleDrag: processDrag, 
  endDrag 
} = useGridLayout(() => localItems.value, props.config);

function handleItemMouseDown(event: MouseEvent, itemId: string) {
  event.preventDefault();
  startDrag(itemId, event);
}

function handleItemTouchStart(event: TouchEvent, itemId: string) {
  startDrag(itemId, event);
}

function handleMouseMove(event: MouseEvent) {
  if (dragState.isDragging) {
    const updatedItems = processDrag(event);
    if (updatedItems) {
      localItems.value = updatedItems;
      emit('update:items', updatedItems);
    }
  }
}

function handleTouchMove(event: TouchEvent) {
  if (dragState.isDragging) {
    const updatedItems = processDrag(event);
    if (updatedItems) {
      localItems.value = updatedItems;
      emit('update:items', updatedItems);
    }
  }
}

function handleMouseUp() {
  endDrag();
}

function handleTouchEnd() {
  endDrag();
}
</script>

<style scoped>
.grid-layout {
  background-color: #f5f5f5;
  min-height: 200px;
  user-select: none;
  touch-action: none;
}

.grid-item {
  background-color: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.grid-item:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.grid-item:active {
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.grid-item-content {
  flex: 1;
  padding: 12px;
  overflow: auto;
}
</style>
