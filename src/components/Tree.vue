<template>
  <div class="tree-container" ref="containerRef" @scroll="handleScroll">
    <div class="tree-wrapper" :style="{ height: totalHeight + 'px' }">
      <div
        class="tree-item"
        v-for="(node, index) in visibleNodes"
        :key="node.id"
        :style="{ top: `${index * props.itemHeight}px`, transform: `translateX(${node.level ? node.level * 24 : 0}px)` }"
      >
        <div class="tree-item-content" @click.stop="handleExpandToggle(node)">
          <span v-if="node.children" class="tree-expand-icon">
            {{ node.expanded ? '▼' : '▶' }}
          </span>
          <span v-else class="tree-spacer"></span>
          <span class="tree-item-text">{{ node.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';

interface TreeNode {
  id: string;
  label: string;
  children?: TreeNode[];
  parentId?: string;
  level?: number;
  expanded?: boolean;
  visible?: boolean;
}

interface TreeProps {
  data: TreeNode[];
  height?: number;
  itemHeight?: number;
}

const props = withDefaults(defineProps<TreeProps>(), {
  height: 400,
  itemHeight: 32
});

const emit = defineEmits<{
  'node-click': [node: TreeNode];
}>();

const containerRef = ref<HTMLDivElement | null>(null);
const totalHeight = ref(0);
const scrollTop = ref(0);
const visibleNodes = ref<TreeNode[]>([]);
const flatNodes = ref<TreeNode[]>([]);
const expandedKeys = ref<Set<string>>(new Set());

const flattenTree = (nodes: TreeNode[], parentId?: string, level = 0): TreeNode[] => {
  const result: TreeNode[] = [];
  for (const node of nodes) {
    const flatNode: TreeNode = {
      ...node,
      parentId,
      level,
      expanded: expandedKeys.value.has(node.id),
      visible: true
    };
    result.push(flatNode);
    if (node.children && expandedKeys.value.has(node.id)) {
      result.push(...flattenTree(node.children, node.id, level + 1));
    }
  }
  return result;
};

const updateFlatNodes = () => {
  flatNodes.value = flattenTree(props.data);
  totalHeight.value = flatNodes.value.length * props.itemHeight;
};

const calculateVisibleNodes = () => {
  const container = containerRef.value;
  if (!container) return;

  const containerHeight = container.clientHeight;
  const startIndex = Math.floor(scrollTop.value / props.itemHeight);
  const endIndex = Math.min(
    Math.floor((scrollTop.value + containerHeight) / props.itemHeight) + 10,
    flatNodes.value.length - 1
  );

  visibleNodes.value = flatNodes.value.slice(startIndex, endIndex + 1);
};

const handleScroll = (e: Event) => {
  const target = e.target as HTMLDivElement;
  scrollTop.value = target.scrollTop;
  calculateVisibleNodes();
};

const handleExpandToggle = (node: TreeNode) => {
  if (!node.children) return;

  node.expanded = !node.expanded;
  if (node.expanded) {
    expandedKeys.value.add(node.id);
  } else {
    expandedKeys.value.delete(node.id);
  }

  updateFlatNodes();
  calculateVisibleNodes();
};

watch(() => props.data, () => {
  updateFlatNodes();
  calculateVisibleNodes();
}, { deep: true });

onMounted(() => {
  updateFlatNodes();
  calculateVisibleNodes();
});

onBeforeUnmount(() => {
  // Cleanup if needed
});
</script>

<style scoped>
.tree-container {
  width: 100%;
  height: var(--tree-height, 400px);
  overflow-y: auto;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  background: #fff;
}

.tree-wrapper {
  position: relative;
  width: 100%;
}

.tree-item {
  position: absolute;
  width: 100%;
  height: var(--tree-item-height, 32px);
  line-height: var(--tree-item-height, 32px);
  transition: transform 0.1s;
}

.tree-item-content {
  display: flex;
  align-items: center;
  padding: 0 8px;
  cursor: pointer;
  user-select: none;
  transition: background 0.2s;
}

.tree-item-content:hover {
  background: #f3f4f6;
}

.tree-expand-icon {
  display: inline-block;
  width: 16px;
  text-align: center;
  cursor: pointer;
  font-size: 12px;
  color: #6b7280;
}

.tree-spacer {
  display: inline-block;
  width: 16px;
}

.tree-item-text {
  margin-left: 8px;
  color: #111827;
  font-size: 14px;
}
</style>
