<template>
  <div class="components-page">
    <div class="container">
      <div class="page-header">
        <h1>组件库文档</h1>
        <p>完整的设计系统组件库和使用指南</p>
      </div>

      <!-- 可拖拽网格布局组件 -->
      <section class="component-section">
        <h2>可拖拽网格布局 Draggable Grid Layout</h2>
        <p>支持网格对齐、碰撞检测与自动吸附的可拖拽网格布局系统。</p>
        <div class="grid-layout-demo">
          <GridLayout
            :items="gridItems"
            :config="gridConfig"
            :components="registeredComponents"
            @update:items="handleGridUpdate"
          />
        </div>
        <div class="code-example">
          <pre><code>&lt;template&gt;
  &lt;GridLayout
    :items="gridItems"
    :config="gridConfig"
    :components="registeredComponents"
    @update:items="handleGridUpdate"
  /&gt;
&lt;/template&gt;

&lt;script setup&gt;
import { ref } from 'vue'
import { GridLayout } from './components/grid-layout'
import { GanttChart } from './components/gantt'
import SampleCard from './components/SampleCard.vue'

const gridItems = ref([
  {
    id: 'gantt-1',
    x: 0,
    y: 0,
    width: 8,
    height: 6,
    component: 'GanttChart',
    props: { tasks, columns, startDate, endDate }
  },
  {
    id: 'card-1',
    x: 8,
    y: 0,
    width: 4,
    height: 3,
    component: 'SampleCard',
    props: { title: '统计卡片' }
  }
])

const gridConfig = {
  columnCount: 12,
  rowHeight: 50,
  columnWidth: 80,
  gap: 10
}

const registeredComponents = {
  GanttChart,
  SampleCard
}
&lt;/script&gt;</code></pre>
        </div>
      </section>

      <!-- 按钮组件 -->
      <section class="component-section">
        <h2>按钮 Buttons</h2>
        <div class="component-demo">
          <div class="demo-group">
            <button class="btn btn-primary">主要按钮</button>
            <button class="btn btn-secondary">次要按钮</button>
            <button class="btn btn-outline">边框按钮</button>
          </div>
          <div class="demo-group">
            <button class="btn btn-primary btn-sm">小按钮</button>
            <button class="btn btn-primary">默认按钮</button>
            <button class="btn btn-primary btn-lg">大按钮</button>
          </div>
        </div>
        <div class="code-example">
          <pre><code>&lt;button class="btn btn-primary"&gt;主要按钮&lt;/button&gt;
&lt;button class="btn btn-secondary"&gt;次要按钮&lt;/button&gt;
&lt;button class="btn btn-outline"&gt;边框按钮&lt;/button&gt;</code></pre>
        </div>
      </section>

      <!-- 卡片组件 -->
      <section class="component-section">
        <h2>卡片 Cards</h2>
        <div class="grid grid-3">
          <div class="card">
            <h3>基础卡片</h3>
            <p>这是一个基础卡片组件，包含标题和内容。</p>
          </div>
          <div class="card">
            <div class="card-icon">📊</div>
            <h3>图标卡片</h3>
            <p>带有图标的卡片组件。</p>
          </div>
          <div class="card">
            <h3>交互卡片</h3>
            <p>悬停时有动画效果的卡片。</p>
            <button class="btn btn-primary btn-sm">了解更多</button>
          </div>
        </div>
        <div class="code-example">
          <pre><code>&lt;div class="card"&gt;
  &lt;h3&gt;卡片标题&lt;/h3&gt;
  &lt;p&gt;卡片内容&lt;/p&gt;
&lt;/div&gt;</code></pre>
        </div>
      </section>

      <!-- 表单组件 -->
      <section class="component-section">
        <h2>表单 Forms</h2>
        <div class="component-demo">
          <div class="form-group">
            <label>文本输入框</label>
            <input type="text" class="input" placeholder="请输入内容">
          </div>
          <div class="form-group">
            <label>邮箱输入框</label>
            <input type="email" class="input" placeholder="your@email.com">
          </div>
          <div class="form-group">
            <label>文本域</label>
            <textarea class="input" rows="3" placeholder="请输入详细内容"></textarea>
          </div>
        </div>
        <div class="code-example">
          <pre><code>&lt;input type="text" class="input" placeholder="请输入内容"&gt;</code></pre>
        </div>
      </section>

      <!-- 标签组件 -->
      <section class="component-section">
        <h2>标签 Badges</h2>
        <div class="component-demo">
          <span class="badge">默认标签</span>
          <span class="badge badge-primary">主要标签</span>
          <span class="badge badge-success">成功标签</span>
        </div>
        <div class="code-example">
          <pre><code>&lt;span class="badge"&gt;默认标签&lt;/span&gt;
&lt;span class="badge badge-primary"&gt;主要标签&lt;/span&gt;</code></pre>
        </div>
      </section>

      <!-- 网格系统 -->
      <section class="component-section">
        <h2>网格系统 Grid</h2>
        <div class="grid grid-3">
          <div class="grid-demo-item">列 1</div>
          <div class="grid-demo-item">列 2</div>
          <div class="grid-demo-item">列 3</div>
        </div>
        <div class="code-example">
          <pre><code>&lt;div class="grid grid-3"&gt;
  &lt;div&gt;列 1&lt;/div&gt;
  &lt;div&gt;列 2&lt;/div&gt;
  &lt;div&gt;列 3&lt;/div&gt;
&lt;/div&gt;</code></pre>
        </div>
      </section>

      <!-- 甘特图组件 -->
      <section class="component-section">
        <h2>甘特图 Gantt Chart</h2>
        <p>基于 Vue 3 + TypeScript 的轻量级甘特图组件，支持双向同步虚拟滚动、任务拖拽与磁吸效果。</p>
        <div class="component-demo">
          <div class="demo-description">
            <h3>主要特性</h3>
            <ul>
              <li>双向同步虚拟滚动：左侧表格和右侧时间轴共享垂直滚动条</li>
              <li>基于时间的任务条定位：使用 useTimeScale 逻辑函数计算任务条位置</li>
              <li>任务条拖拽与磁吸：支持拖拽调整任务时间，带有磁吸效果</li>
              <li>响应式设计：自适应不同屏幕尺寸</li>
              <li>TypeScript 支持：完整的类型定义</li>
            </ul>
          </div>
          <div class="demo-actions">
            <router-link to="/gantt" class="btn btn-primary">查看甘特图演示</router-link>
          </div>
        </div>
        <div class="code-example">
          <pre><code>&lt;template&gt;
  &lt;GanttChart
    :tasks="tasks"
    :columns="columns"
    :start-date="startDate"
    :end-date="endDate"
    @task-update="handleTaskUpdate"
    @task-select="handleTaskSelect"
  /&gt;
&lt;/template&gt;

&lt;script setup&gt;
import { GanttChart } from './components/gantt'
import type { GanttTask, GanttColumn } from './components/gantt/types'

const columns: GanttColumn[] = [
  { key: 'name', label: '任务名称', width: 200, sortable: true },
  { key: 'assignee', label: '负责人', width: 120, sortable: true },
  { key: 'startDate', label: '开始日期', width: 120, sortable: true },
  { key: 'endDate', label: '结束日期', width: 120, sortable: true },
  { key: 'progress', label: '进度', width: 80, sortable: true }
]

const tasks: GanttTask[] = [
  {
    id: '1',
    name: '项目规划',
    startDate: new Date('2025-01-15'),
    endDate: new Date('2025-02-15'),
    progress: 1.0,
    color: '#2563eb',
    assignee: '张三'
  },
  // 更多任务...
]
&lt;/script&gt;</code></pre>
        </div>
      </section>

      <!-- 设计令牌 -->
      <section class="component-section">
        <h2>设计令牌 Design Tokens</h2>
        <h3>配色方案</h3>
        <div class="color-palette">
          <div class="color-item">
            <div class="color-swatch" style="background: var(--primary)"></div>
            <div class="color-name">Primary</div>
            <div class="color-value">#2563eb</div>
          </div>
          <div class="color-item">
            <div class="color-swatch" style="background: var(--secondary)"></div>
            <div class="color-name">Secondary</div>
            <div class="color-value">#10b981</div>
          </div>
          <div class="color-item">
            <div class="color-swatch" style="background: var(--accent)"></div>
            <div class="color-name">Accent</div>
            <div class="color-value">#f59e0b</div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.components-page {
  padding: var(--space-3xl) 0;
}

.page-header {
  text-align: center;
  margin-bottom: var(--space-3xl);
}

.page-header h1 {
  font-size: var(--text-4xl);
  font-weight: 700;
  margin-bottom: var(--space-md);
  color: var(--gray-900);
}

.page-header p {
  font-size: var(--text-xl);
  color: var(--gray-600);
}

.component-section {
  margin-bottom: var(--space-3xl);
  padding: var(--space-2xl);
  background: white;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}

.component-section h2 {
  font-size: var(--text-2xl);
  margin-bottom: var(--space-xl);
  color: var(--gray-900);
  padding-bottom: var(--space-md);
  border-bottom: 2px solid var(--gray-200);
}

.component-section h3 {
  font-size: var(--text-xl);
  margin: var(--space-xl) 0 var(--space-md);
  color: var(--gray-800);
}

.component-demo {
  margin-bottom: var(--space-xl);
}

.demo-group {
  display: flex;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
  flex-wrap: wrap;
}

.form-group {
  margin-bottom: var(--space-lg);
}

.form-group label {
  display: block;
  margin-bottom: var(--space-sm);
  font-weight: 500;
  color: var(--gray-700);
}

.code-example {
  background: var(--gray-50);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
  border: 1px solid var(--gray-200);
}

.code-example pre {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--gray-700);
  overflow-x: auto;
}

.code-example code {
  font-family: var(--font-mono);
}

.grid-demo-item {
  background: var(--primary);
  color: white;
  padding: var(--space-xl);
  border-radius: var(--radius-md);
  text-align: center;
  font-weight: 500;
}

.color-palette {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: var(--space-lg);
  margin-top: var(--space-lg);
}

.color-item {
  text-align: center;
}

.color-swatch {
  width: 100%;
  height: 100px;
  border-radius: var(--radius-md);
  margin-bottom: var(--space-md);
  box-shadow: var(--shadow);
}

.color-name {
  font-weight: 600;
  margin-bottom: var(--space-xs);
  color: var(--gray-900);
}

.color-value {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--gray-600);
}

.card-icon {
  font-size: 2.5rem;
  margin-bottom: var(--space-md);
}

.demo-description h3 {
  font-size: var(--text-lg);
  margin-bottom: var(--space-md);
  color: var(--gray-800);
}

.demo-description ul {
  list-style-type: disc;
  margin-left: var(--space-lg);
  color: var(--gray-600);
}

.demo-description li {
  margin-bottom: var(--space-sm);
}

.demo-actions {
  margin-top: var(--space-lg);
}

@media (max-width: 768px) {
  .demo-group {
    flex-direction: column;
  }
}

.grid-layout-demo {
  min-height: 600px;
  margin-bottom: var(--space-xl);
}
</style>

<script setup>
import { ref, markRaw } from 'vue'
import { GridLayout } from '../components/grid-layout'
import { GanttChart } from '../components/gantt'

const ganttColumns = [
  { key: 'name', label: '任务名称', width: 150, sortable: true },
  { key: 'assignee', label: '负责人', width: 100, sortable: true },
  { key: 'startDate', label: '开始日期', width: 100, sortable: true },
  { key: 'endDate', label: '结束日期', width: 100, sortable: true }
]

const ganttTasks = [
  {
    id: '1',
    name: '项目规划',
    startDate: new Date(2025, 0, 15),
    endDate: new Date(2025, 1, 15),
    progress: 1.0,
    color: '#2563eb',
    assignee: '张三'
  },
  {
    id: '2',
    name: '设计阶段',
    startDate: new Date(2025, 1, 1),
    endDate: new Date(2025, 2, 15),
    progress: 0.6,
    color: '#10b981',
    assignee: '李四'
  },
  {
    id: '3',
    name: '开发阶段',
    startDate: new Date(2025, 2, 1),
    endDate: new Date(2025, 4, 15),
    progress: 0.3,
    color: '#f59e0b',
    assignee: '王五'
  }
]

const SimpleCard = {
  name: 'SimpleCard',
  props: ['title', 'content'],
  template: `
    <div class="simple-card">
      <h4>{{ title }}</h4>
      <p>{{ content }}</p>
    </div>
  `
}

const SimpleChart = {
  name: 'SimpleChart',
  template: `
    <div class="simple-chart">
      <h4>数据统计</h4>
      <div class="chart-bars">
        <div class="chart-bar" style="height: 60%">60%</div>
        <div class="chart-bar" style="height: 80%">80%</div>
        <div class="chart-bar" style="height: 45%">45%</div>
        <div class="chart-bar" style="height: 90%">90%</div>
      </div>
    </div>
  `
}

const SimpleList = {
  name: 'SimpleList',
  template: `
    <div class="simple-list">
      <h4>任务列表</h4>
      <ul>
        <li>项目需求分析</li>
        <li>架构设计评审</li>
        <li>代码开发</li>
        <li>测试与部署</li>
      </ul>
    </div>
  `
}

const gridItems = ref([
  {
    id: 'gantt-1',
    x: 0,
    y: 0,
    width: 8,
    height: 6,
    component: 'GanttChart',
    props: {
      tasks: ganttTasks,
      columns: ganttColumns,
      startDate: new Date('2025, 0, 1'),
      endDate: new Date('2025, 5, 30')
    }
  },
  {
    id: 'card-1',
    x: 8,
    y: 0,
    width: 4,
    height: 3,
    component: 'SimpleCard',
    props: {
      title: '项目概览',
      content: '这是一个可拖拽的卡片组件，支持网格对齐和碰撞检测。'
    }
  },
  {
    id: 'chart-1',
    x: 8,
    y: 3,
    width: 4,
    height: 3,
    component: 'SimpleChart',
    props: {}
  },
  {
    id: 'list-1',
    x: 0,
    y: 6,
    width: 6,
    height: 3,
    component: 'SimpleList',
    props: {}
  }
])

const gridConfig = {
  columnCount: 12,
  rowHeight: 50,
  columnWidth: 80,
  gap: 10,
  containerPadding: 20
}

const registeredComponents = {
  GanttChart: markRaw(GanttChart),
  SimpleCard,
  SimpleChart,
  SimpleList
}

const handleGridUpdate = (items) => {
  gridItems.value = items
}
</script>

<style scoped>
.simple-card {
  padding: 16px;
}

.simple-card h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.simple-card p {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
  line-height: 1.5;
}

.simple-chart {
  padding: 16px;
}

.simple-chart h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.chart-bars {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  height: 100px;
}

.chart-bar {
  flex: 1;
  background: linear-gradient(to top, #3b82f6, #60a5fa);
  border-radius: 4px 4px 0 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 4px;
  font-size: 12px;
  color: white;
  min-height: 20px;
}

.simple-list {
  padding: 16px;
}

.simple-list h4 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.simple-list ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.simple-list li {
  padding: 8px 0;
  border-bottom: 1px solid #e5e7eb;
  color: #4b5563;
  font-size: 14px;
}

.simple-list li:last-child {
  border-bottom: none;
}
</style>
