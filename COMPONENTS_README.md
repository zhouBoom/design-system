# 组件库使用文档

本组件库包含两个主要组件：可拖拽网格布局组件和甘特图组件。

## 安装

```bash
npm install
npm run dev
```

## 组件介绍

### 1. 可拖拽网格布局组件 (DraggableGridLayout)

一个支持拖拽、碰撞检测和自动吸附的网格布局组件。

#### 功能特性

- **网格对齐**：拖拽过程中实时对齐网格
- **碰撞检测**：当组件移动到其他组件位置时，自动挤压其他组件
- **自动吸附**：当组件被移走后，下方组件自动向上浮动填补空缺
- **自定义网格**：可配置网格大小、行列数
- **灵活布局**：支持不同大小的网格项目

#### 基本用法

```vue
<template>
  <DraggableGridLayout
    :items="items"
    :cell-size="40"
    :grid-cols="20"
    :grid-rows="15"
    :width="800"
    :height="600"
    :auto-snap="true"
    @update:items="handleItemsUpdate"
    @item-move="handleItemMove"
  >
    <template #default="{ item }">
      <div class="custom-item">
        <h3>{{ item.title }}</h3>
        <p>{{ item.content }}</p>
      </div>
    </template>
  </DraggableGridLayout>
</template>

<script setup>
import { ref } from 'vue'
import { DraggableGridLayout } from './components/grid'

const items = ref([
  {
    id: 'item-1',
    x: 0,
    y: 0,
    width: 4,
    height: 3,
    title: '项目 1',
    content: '这是项目 1 的内容'
  },
  {
    id: 'item-2',
    x: 5,
    y: 0,
    width: 4,
    height: 3,
    title: '项目 2',
    content: '这是项目 2 的内容'
  }
])

const handleItemsUpdate = (updatedItems) => {
  items.value = updatedItems
}

const handleItemMove = (item, oldX, oldY, newX, newY) => {
  console.log(`项目 ${item.id} 从 (${oldX}, ${oldY}) 移动到 (${newX}, ${newY})`)
}
</script>
```

#### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| items | GridItem[] | [] | 网格项目数组 |
| cellSize | number | 40 | 网格单元格大小（像素） |
| gridCols | number | 20 | 网格列数 |
| gridRows | number | 20 | 网格行数 |
| width | number | 800 | 容器宽度（像素） |
| height | number | 800 | 容器高度（像素） |
| autoSnap | boolean | true | 是否自动吸附 |

#### Events

| 事件 | 参数 | 说明 |
|------|------|------|
| update:items | items: GridItem[] | 网格项目更新时触发 |
| item-move | item, oldX, oldY, newX, newY | 项目移动时触发 |

#### Methods

| 方法 | 说明 |
|------|------|
| snapUpwards() | 向上吸附所有项目 |
| compressGrid() | 压缩网格，消除空隙 |

#### GridItem 类型

```typescript
interface GridItem {
  id: string          // 项目唯一标识
  x: number          // X 坐标（网格单位）
  y: number          // Y 坐标（网格单位）
  width: number      // 宽度（网格单位）
  height: number     // 高度（网格单位）
  content?: string   // 内容
  title?: string     // 标题
  color?: string     // 颜色
  [key: string]: any // 其他自定义属性
}
```

### 2. 甘特图组件 (GanttChart)

一个功能完整的甘特图组件，支持任务管理、时间轴缩放和拖拽调整。

#### 功能特性

- **任务管理**：创建、编辑、删除任务
- **时间轴缩放**：支持放大、缩小、适应屏幕
- **拖拽调整**：拖拽任务条调整时间和持续时间
- **任务依赖**：支持任务依赖关系
- **排序功能**：支持按不同字段排序
- **自定义列**：可配置显示的列

#### 基本用法

```vue
<template>
  <GanttChart
    :tasks="tasks"
    :columns="columns"
    :start-date="startDate"
    :end-date="endDate"
    :row-height="40"
    @task-update="handleTaskUpdate"
    @task-select="handleTaskSelect"
  />
</template>

<script setup>
import { ref } from 'vue'
import { GanttChart } from './components/gantt'

const startDate = new Date('2023-01-01')
const endDate = new Date('2023-12-31')

const columns = [
  { key: 'title', title: '任务名称', width: 200, sortable: true },
  { key: 'assignee', title: '负责人', width: 120, sortable: true },
  { key: 'progress', title: '进度', width: 80, sortable: true },
  { key: 'startDate', title: '开始日期', width: 100, sortable: true },
  { key: 'endDate', title: '结束日期', width: 100, sortable: true }
]

const tasks = ref([
  {
    id: 'task-1',
    title: '项目规划',
    assignee: '张三',
    progress: 100,
    startDate: new Date('2023-01-01'),
    endDate: new Date('2023-01-15'),
    dependencies: [],
    color: '#4285F4'
  },
  {
    id: 'task-2',
    title: '需求分析',
    assignee: '李四',
    progress: 80,
    startDate: new Date('2023-01-16'),
    endDate: new Date('2023-02-15'),
    dependencies: ['task-1'],
    color: '#34A853'
  }
])

const handleTaskUpdate = (taskId, startDate, endDate) => {
  const task = tasks.value.find(t => t.id === taskId)
  if (task) {
    task.startDate = startDate
    task.endDate = endDate
  }
}

const handleTaskSelect = (taskId) => {
  console.log('选中任务:', taskId)
}
</script>
```

#### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| tasks | GanttTask[] | [] | 任务数组 |
| columns | GanttColumn[] | [] | 列配置 |
| startDate | Date | - | 开始日期 |
| endDate | Date | - | 结束日期 |
| rowHeight | number | 40 | 行高（像素） |

#### Events

| 事件 | 参数 | 说明 |
|------|------|------|
| task-update | taskId, startDate, endDate | 任务更新时触发 |
| task-select | taskId | 任务选中时触发 |

#### Methods

| 方法 | 说明 |
|------|------|
| zoomIn() | 放大时间轴 |
| zoomOut() | 缩小时间轴 |
| fitToScreen() | 适应屏幕 |
| scrollToTask(taskId) | 滚动到指定任务 |

#### GanttTask 类型

```typescript
interface GanttTask {
  id: string              // 任务唯一标识
  title: string          // 任务标题
  assignee: string       // 负责人
  progress: number       // 进度（0-100）
  startDate: Date        // 开始日期
  endDate: Date          // 结束日期
  dependencies: string[]  // 依赖的任务 ID 数组
  color: string         // 颜色
  [key: string]: any    // 其他自定义属性
}
```

#### GanttColumn 类型

```typescript
interface GanttColumn {
  key: string           // 字段键名
  title: string         // 列标题
  width: number        // 列宽
  sortable?: boolean   // 是否可排序
}
```

### 3. 甘特图与网格布局集成演示 (GanttGridDemo)

展示了如何将甘特图和网格布局组件结合使用，实现灵活的项目管理界面。

#### 功能特性

- **双模式切换**：支持网格布局和甘特图两种视图模式
- **数据同步**：两种模式共享同一数据源
- **任务管理**：完整的任务增删改查功能
- **实时更新**：数据变化实时反映在两个视图中

#### 基本用法

```vue
<template>
  <GanttGridDemo />
</template>

<script setup>
import { GanttGridDemo } from './components/gantt'
</script>
```

## 演示页面

访问以下页面查看组件演示：

- **组件演示页面**: http://localhost:3004/demo
  - 网格布局演示
  - 甘特图演示
  - 集成演示

- **甘特图演示页面**: http://localhost:3004/gantt
  - 完整的甘特图功能演示

## 开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview

# 运行测试
npm run test
```

## 技术栈

- Vue 3
- TypeScript
- Vite
- Vue Router

## 浏览器支持

- Chrome (推荐)
- Firefox
- Safari
- Edge

## 许可证

MIT