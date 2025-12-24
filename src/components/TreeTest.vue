<template>
  <div class="tree-test">
    <h2>Tree 组件性能测试</h2>
    <div class="test-controls">
      <button @click="generateLargeData" class="btn btn-primary">生成 10000 条数据</button>
      <button @click="generateMediumData" class="btn btn-warning">生成 2000 条数据</button>
      <button @click="generateSmallData" class="btn btn-secondary">生成 100 条数据</button>
      <span class="data-count">数据量: {{ treeData.length }} 个根节点</span>
    </div>
    <Tree :data="treeData" @click="handleTreeClick" @drag="handleTreeDrag" />
  </div>
</template>

<script setup lang="ts">
import Tree from './Tree.vue';
import { ref } from 'vue';

interface TreeData {
  id: number;
  label: string;
  children?: TreeData[];
}

const treeData = ref<TreeData[]>([]);

const generateSmallData = () => {
  const data: TreeData[] = [];
  for (let i = 0; i < 100; i++) {
    data.push({
      id: i + 1,
      label: `节点 ${i + 1}`,
      children: i % 3 === 0 ? [
        { id: i + 1001, label: `子节点 ${i + 1001}` },
        { id: i + 1002, label: `子节点 ${i + 1002}` }
      ] : undefined
    });
  }
  treeData.value = data;
};

const generateMediumData = () => {
  const data: TreeData[] = [];
  for (let i = 0; i < 2000; i++) {
    data.push({
      id: i + 1,
      label: `节点 ${i + 1}`,
      children: i % 50 === 0 ? [
        { id: i + 2001, label: `子节点 ${i + 2001}` },
        { id: i + 2002, label: `子节点 ${i + 2002}` }
      ] : undefined
    });
  }
  treeData.value = data;
};

const generateLargeData = () => {
  const data: TreeData[] = [];
  for (let i = 0; i < 10000; i++) {
    data.push({
      id: i + 1,
      label: `节点 ${i + 1}`,
      children: i % 100 === 0 ? [
        { id: i + 10001, label: `子节点 ${i + 10001}` },
        { id: i + 10002, label: `子节点 ${i + 10002}` }
      ] : undefined
    });
  }
  treeData.value = data;
};

const handleTreeClick = (item: any) => {
  console.log('点击了节点:', item);
};

const handleTreeDrag = (draggedItem: any, targetItem: any, position: string) => {
  console.log('拖拽完成:', { draggedItem, targetItem, position });
};

// 初始化时生成一些数据
generateSmallData();
</script>

<style scoped>
.tree-test {
  padding: 20px;
}

.test-controls {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  align-items: center;
}

.data-count {
  margin-left: 20px;
  font-weight: 500;
  color: #666;
}
</style>