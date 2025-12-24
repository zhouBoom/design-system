<template>
  <div class="tree-container" ref="containerRef" @scroll="handleScroll">
    <div class="tree-list" :style="{ height: totalHeight + 'px', paddingTop: visibleStart * itemHeight + 'px' }">
      <div
        v-for="(item, idx) in visibleItems"
        :key="item.key"
        :style="{ height: itemHeight + 'px', top: idx * itemHeight + 'px' }"
        class="tree-item"
      >
        <div 
          class="tree-item-content" 
          :style="{ paddingLeft: item.level * indent + 'px' }"
          draggable="true"
          @dragstart="(e) => handleDragStart(e, item)"
          @dragover="(e) => handleDragOver(e, item)"
          @dragleave="handleDragLeave"
          @drop="handleDrop"
          @dragend="handleDragEnd"
        >
          <span
            v-if="item.hasChildren"
            :class="['tree-expand-icon', item.expanded ? 'expanded' : '']"
            @click.stop="handleExpand(item)"
          >
            ▶
          </span>
          <span v-else class="tree-empty-icon"> </span>
          <span class="tree-node-text" @click="handleClick(item)">{{ item.label }}</span>
        </div>
      </div>
      <div v-if="dragState.isDragging" class="drag-indicator" :style="indicatorStyle"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick, toRef } from 'vue';
import useTreeDrag from './useTreeDrag';

interface TreeData {
  id: string | number;
  label: string;
  children?: TreeData[];
}

interface FlattenedTreeItem {
  key: string | number;
  label: string;
  level: number;
  hasChildren: boolean;
  expanded: boolean;
  data: TreeData;
  parentKey: string | number | null;
  index: number;
}

interface Props {
  data: TreeData[];
  itemHeight?: number;
  indent?: number;
  defaultExpandedKeys?: (string | number)[];
}

const props = withDefaults(defineProps<Props>(), {
  itemHeight: 32,
  indent: 20,
  defaultExpandedKeys: () => []
});

const emit = defineEmits<{
  click: [item: FlattenedTreeItem];
}>();

const containerRef = ref<HTMLDivElement | null>(null);
const flattenedList = ref<FlattenedTreeItem[]>([]);
const visibleStart = ref(0);
const visibleEnd = ref(0);

const containerHeight = ref(0);
const totalItems = computed(() => flattenedList.value.length);
const totalHeight = computed(() => totalItems.value * props.itemHeight);
const visibleItems = computed(() => {
  return flattenedList.value.slice(visibleStart.value, visibleEnd.value);
});

// 拖拽功能
const { 
  dragState, 
  indicatorStyle, 
  handleDragStart, 
  handleDragOver, 
  handleDragLeave, 
  handleDrop, 
  handleDragEnd 
} = useTreeDrag(flattenedList as Ref<FlattenedTreeItem[]>, toRef(props, 'itemHeight'));

const flattenTree = (data: TreeData[], level = 0, parentKey: string | number | null = null, startIndex = 0): FlattenedTreeItem[] => {
  const result: FlattenedTreeItem[] = [];
  let index = startIndex;

  for (const node of data) {
    const hasChildren = !!(node.children && node.children.length > 0);
    const expanded = props.defaultExpandedKeys.includes(node.id);

    result.push({
      key: node.id,
      label: node.label,
      level,
      hasChildren,
      expanded,
      data: node,
      parentKey,
      index
    });

    index++;

    if (expanded && hasChildren) {
      const children = flattenTree(node.children!, level + 1, node.id, index);
      result.push(...children);
      index += children.length;
    }
  }

  return result;
};

const updateFlattenedList = () => {
  flattenedList.value = flattenTree(props.data);
};

const calculateVisibleRange = () => {
  if (!containerRef.value) return;

  const scrollTop = containerRef.value.scrollTop;
  const viewportHeight = containerRef.value.clientHeight;

  const start = Math.floor(scrollTop / props.itemHeight);
  const end = Math.ceil((scrollTop + viewportHeight) / props.itemHeight) + 1;

  visibleStart.value = Math.max(0, start);
  visibleEnd.value = Math.min(totalItems.value, end);
};

const handleScroll = () => {
  calculateVisibleRange();
};

const handleExpand = (item: FlattenedTreeItem) => {
  const itemIndex = flattenedList.value.findIndex(n => n.key === item.key);
  if (itemIndex === -1) return;

  const updatedItem = { ...item, expanded: !item.expanded };
  flattenedList.value[itemIndex] = updatedItem;

  if (updatedItem.expanded) {
    // Add children
    const children = updatedItem.data.children || [];
    if (children.length > 0) {
      const newChildren = flattenTree(children, updatedItem.level + 1, updatedItem.key, itemIndex + 1);
      flattenedList.value.splice(itemIndex + 1, 0, ...newChildren);
    }
  } else {
    // Remove children
    let removeCount = 0;
    let i = itemIndex + 1;

    while (i < flattenedList.value.length && flattenedList.value[i].level > updatedItem.level) {
      removeCount++;
      i++;
    }

    if (removeCount > 0) {
      flattenedList.value.splice(itemIndex + 1, removeCount);
    }
  }

  // Update indexes
  for (let i = 0; i < flattenedList.value.length; i++) {
    flattenedList.value[i].index = i;
  }

  calculateVisibleRange();
};

const handleClick = (item: FlattenedTreeItem) => {
  emit('click', item);
};

onMounted(() => {
  updateFlattenedList();
  containerHeight.value = containerRef.value?.clientHeight || 0;
  calculateVisibleRange();

  // Watch for container resize
  const resizeObserver = new ResizeObserver(() => {
    containerHeight.value = containerRef.value?.clientHeight || 0;
    calculateVisibleRange();
  });

  if (containerRef.value) {
    resizeObserver.observe(containerRef.value);
  }
});

watch(() => props.data, updateFlattenedList, { deep: true });
</script>

<style scoped>
.tree-container {
  width: 100%;
  height: 400px;
  overflow-y: auto;
  border: 1px solid #e5e7eb;
  background-color: #ffffff;
}

.tree-list {
  position: relative;
}

.tree-item {
  position: absolute;
  width: 100%;
}

.tree-item-content {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 12px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.tree-item-content:hover {
  background-color: #f3f4f6;
}

.tree-expand-icon {
  display: inline-block;
  width: 16px;
  height: 16px;
  line-height: 16px;
  text-align: center;
  cursor: pointer;
  transition: transform 0.2s;
  margin-right: 4px;
  user-select: none;
}

.tree-expand-icon.expanded {
  transform: rotate(90deg);
}

.tree-empty-icon {
  display: inline-block;
  width: 16px;
  margin-right: 4px;
}

.tree-node-text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  user-select: none;
}

.tree-item-content[draggable="true"] {
  cursor: grab;
}

.tree-item-content[draggable="true"]:active {
  cursor: grabbing;
}

.drag-indicator {
  z-index: 10;
  transition: all 0.2s ease;
}
</style>