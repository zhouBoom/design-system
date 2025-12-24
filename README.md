# 高性能 Tree 组件设计系统

一个基于 Vue 3 + TypeScript 实现的高性能 Tree 组件，内置虚拟滚动（Virtual Scroll）功能，解决大数据量下的性能问题。

## 核心特性

- **虚拟滚动**：只渲染可见区域内的节点，支持处理 10000+ 条数据
- **扁平化数据处理**：将树形数据在内部转换为一维数组，避免递归组件
- **无递归组件设计**：使用普通组件实现，避免递归调用的性能问题
- **高效节点展开/收起**：通过操作扁平化数组实现，保证 Vue 能追踪到变化
- **类型安全**：完整的 TypeScript 类型定义，提供良好的开发体验

## 技术栈

- Vue 3 (Script Setup)
- TypeScript
- Vite
- Vue Router

## 项目结构

```
/Users/tal/Desktop/swan03/design-system
├── src/
│   ├── components/
│   │   ├── Tree.vue          # 核心 Tree 组件
│   │   ├── TreeTest.vue      # 性能测试组件
│   │   ├── Components.vue    # 组件库展示页面
│   │   ├── Home.vue          # 首页
│   │   ├── Products.vue      # 产品展示页面
│   │   └── About.vue         # 关于页面
│   ├── App.vue              # 根组件
│   ├── main.js              # 入口文件
│   └── style.css            # 全局样式
├── public/
│   └── index.html           # HTML 模板
├── vite.config.ts           # Vite 配置
├── tsconfig.json            # TypeScript 配置
├── package.json             # 项目依赖
├── README.md                # 项目说明
├── FEATURES.md              # 功能说明
├── IMPLEMENTATION.md        # 实现文档
├── USAGE.md                 # 使用指南
├── CHANGELOG.md             # 变更日志
├── CONTRIBUTING.md          # 贡献指南
├── LICENSE                  # 许可证
├── PULL_REQUEST_TEMPLATE.md # PR 模板
├── ISSUE_TEMPLATE.md        # Issue 模板
└── .gitignore               # Git 忽略规则
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 运行开发服务器

```bash
npm run dev
```

访问 http://localhost:3002/ 查看应用。

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## Tree 组件使用示例

```vue
<template>
  <Tree :data="treeData" />
</template>

<script setup lang="ts">
import Tree from './components/Tree.vue';

const treeData = [
  {
    id: 1,
    label: 'Root 1',
    children: [
      { id: 2, label: 'Child 1-1' },
      { id: 3, label: 'Child 1-2' }
    ]
  },
  { id: 4, label: 'Root 2' }
];
</script>
```

## 性能测试

访问 http://localhost:3002/tree-test 可以进行性能测试，支持生成 100 条和 10000 条测试数据。

## 文档说明

- **FEATURES.md**：详细介绍了 Tree 组件的核心功能和实现细节
- **IMPLEMENTATION.md**：深入讲解了 Tree 组件的技术实现原理
- **USAGE.md**：提供了 Tree 组件的完整使用指南
- **CHANGELOG.md**：记录了项目的变更历史
- **CONTRIBUTING.md**：提供了贡献指南

## 许可证

MIT License
