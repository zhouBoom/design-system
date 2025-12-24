# 高性能 Tree 组件使用指南

## 1. 组件介绍

本组件是一个基于 Vue 3 (Script Setup) + TypeScript 开发的高性能 Tree 组件，内置虚拟滚动（Virtual Scroll）功能，解决了大数据量下的 DOM 卡顿问题。

## 2. 快速开始

### 2.1 安装组件

```bash
npm install
```

### 2.2 运行项目

```bash
npm run dev
```

访问 `http://localhost:3002/` 可以查看组件展示页面，访问 `http://localhost:3002/tree-test` 可以查看性能测试页面。

## 3. 基本用法

### 3.1 导入组件

```vue
<template>
  <Tree :data="treeData" @click="handleTreeClick" />
</template>

<script setup lang="ts">
import Tree from './components/Tree.vue';
```

### 3.2 准备数据

```typescript
const treeData = [
  {
    id: 1,
    label: '文件系统',
    children: [
      { id: 2, label: '文档' },
      { id: 3, label: '图片' }
    ]
  }
];
```

### 3.3 处理事件

```typescript
const handleTreeClick = (item: any) => {
  console.log('点击了节点:', item);
};
```

## 4. 自定义配置

### 4.1 基本配置

```vue
<template>
  <Tree 
    :data="treeData" 
    :item-height="40" 
    :indent="25" 
    :default-expanded-keys="[1, 2]"
    @click="handleTreeClick" 
  />
</template>
```

### 4.2 配置项说明

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| data | TreeData[] | [] | 树形数据 |
| itemHeight | number | 32 | 每个节点的高度（单位：px） |
| indent | number | 20 | 每个层级的缩进（单位：px） |
| defaultExpandedKeys | (string \| number)[] | [] | 默认展开的节点 ID 数组 |

### 4.3 事件说明

| 事件 | 参数 | 说明 |
|------|------|------|
| click | item: FlattenedTreeItem | 节点点击事件 |

## 5. 数据结构

### 5.1 TreeData 接口

```typescript
interface TreeData {
  id: string | number;
  label: string;
  children?: TreeData[];
}
```

### 5.2 FlattenedTreeItem 接口

```typescript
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
```

## 6. 性能测试

### 6.1 测试页面

访问 `http://localhost:3002/tree-test` 可以查看性能测试页面。

### 6.2 测试功能

- 生成 100 条数据
- 生成 10000 条数据
- 实时显示数据量
- 节点点击事件反馈

## 7. 性能优化建议

### 7.1 大数据量处理

- 使用虚拟滚动，只渲染可见区域的节点
- 扁平化数据处理，提高渲染效率
- 避免递归组件，减少 DOM 嵌套

### 7.2 节点操作优化

- 直接操作扁平数组，高效插入/移除子节点
- 保持 Vue 的响应式追踪，确保数据变化及时更新
- 优化节点展开/收起时的性能

## 8. 总结

本组件是一个高性能的 Tree 组件，解决了大数据量下的 DOM 卡顿问题。通过虚拟滚动和扁平化数据处理，确保在处理大量数据时依然保持流畅的用户体验。组件采用 Vue 3 (Script Setup) + TypeScript 开发，类型安全，易于维护。