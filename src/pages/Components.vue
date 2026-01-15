<script setup lang="ts">
import { ref } from 'vue';
import Tree from '../components/Tree.vue';
import GridLayout from '../components/GridLayout.vue';
import GanttChart from '../components/gantt/GanttChart.vue';

const treeData = [
  {
    id: 1,
    label: '文件系统',
    children: [
      {
        id: 2,
        label: '文档',
        children: [
          { id: 3, label: '工作报告.docx' },
          { id: 4, label: '项目规划.pdf' },
          { id: 5, label: '财务报表.xlsx' }
        ]
      },
      {
        id: 6,
        label: '图片',
        children: [
          { id: 7, label: '风景照' },
          { id: 8, label: '产品截图' },
          { id: 9, label: '头像' }
        ]
      },
      {
        id: 10,
        label: '视频',
        children: [
          { id: 11, label: '会议记录.mp4' },
          { id: 12, label: '产品演示.mov' }
        ]
      }
    ]
  },
  {
    id: 13,
    label: '应用程序',
    children: [
      {
        id: 14,
        label: '开发工具',
        children: [
          { id: 15, label: 'Visual Studio Code' },
          { id: 16, label: 'WebStorm' },
          { id: 17, label: 'Docker' }
        ]
      },
      {
        id: 18,
        label: '办公软件',
        children: [
          { id: 19, label: 'Microsoft Office' },
          { id: 20, label: 'WPS Office' }
        ]
      }
    ]
  }
];

const handleTreeClick = (item: any) => {
  console.log('点击了节点:', item);
};

// 网格布局数据
const gridItems = ref([
  { id: '1', x: 0, y: 0, width: 8, height: 6, content: '组件 1' },
  { id: '2', x: 8, y: 0, width: 8, height: 4, content: '组件 2' },
  { id: '3', x: 16, y: 0, width: 8, height: 5, content: '组件 3' },
  { id: '4', x: 0, y: 6, width: 6, height: 4, content: '组件 4' },
  { id: '5', x: 6, y: 6, width: 10, height: 5, content: '组件 5' },
  { id: '6', x: 16, y: 5, width: 8, height: 6, content: '组件 6' },
  { id: '7', x: 0, y: 10, width: 8, height: 4, content: '组件 7' },
  { id: '8', x: 8, y: 11, width: 8, height: 5, content: '组件 8' },
]);

const handleGridItemClick = (item: any) => {
  console.log('点击了网格项:', item);
};

// 甘特图数据
const ganttTasks = ref([
  {
    id: 'task1',
    name: '需求分析',
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-01-10'),
    progress: 100,
    children: [],
  },
  {
    id: 'task2',
    name: '设计阶段',
    startDate: new Date('2024-01-11'),
    endDate: new Date('2024-01-20'),
    progress: 80,
    children: [],
  },
  {
    id: 'task3',
    name: '开发阶段',
    startDate: new Date('2024-01-21'),
    endDate: new Date('2024-02-15'),
    progress: 60,
    children: [
      {
        id: 'task3-1',
        name: '前端开发',
        startDate: new Date('2024-01-21'),
        endDate: new Date('2024-02-05'),
        progress: 70,
      },
      {
        id: 'task3-2',
        name: '后端开发',
        startDate: new Date('2024-01-28'),
        endDate: new Date('2024-02-15'),
        progress: 50,
      },
    ],
  },
  {
    id: 'task4',
    name: '测试阶段',
    startDate: new Date('2024-02-16'),
    endDate: new Date('2024-02-28'),
    progress: 30,
    children: [],
  },
  {
    id: 'task5',
    name: '上线部署',
    startDate: new Date('2024-02-29'),
    endDate: new Date('2024-03-05'),
    progress: 0,
    children: [],
  },
]);

const ganttConfig = ref({
  startDate: new Date('2024-01-01'),
  endDate: new Date('2024-03-31'),
  cellWidth: 60,
  cellHeight: 30,
  rowHeight: 50,
  tableWidth: 200,
});

const handleTaskUpdate = (task: any) => {
  console.log('任务更新:', task);
  // 更新任务数据
  const updateTask = (tasks: any[], taskId: string, updates: any) => {
    tasks.forEach((t, index) => {
      if (t.id === taskId) {
        tasks[index] = { ...t, ...updates };
      } else if (t.children && t.children.length > 0) {
        updateTask(t.children, taskId, updates);
      }
    });
  };
  updateTask(ganttTasks.value, task.id, task);
};
</script>

<template>
  <div class="components-page">
    <div class="container">
      <div class="page-header">
        <h1>组件库文档</h1>
        <p>完整的设计系统组件库和使用指南</p>
      </div>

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

      <!-- 树形组件 -->
      <section class="component-section">
        <h2>树形组件 Tree</h2>
        <div class="component-demo">
          <Tree :data="treeData" @click="handleTreeClick" />
        </div>
        <div class="code-example">
          <pre><code>&lt;Tree :data="treeData" @click="handleTreeClick" /&gt;</code></pre>
        </div>
      </section>

      <!-- 网格布局组件 -->
      <section class="component-section">
        <h2>网格布局 Grid Layout</h2>
        <p>支持拖拽、网格对齐、碰撞挤压和自动向上吸附功能</p>
        <div class="component-demo">
          <GridLayout 
            v-model:items="gridItems" 
            :grid-size="10" 
            :container-width="800" 
            :container-height="600"
            @item-click="handleGridItemClick"
          />
        </div>
        <div class="code-example">
          <pre><code>&lt;GridLayout 
  v-model:items="gridItems" 
  :grid-size="10" 
  :container-width="800" 
  :container-height="600"
  @item-click="handleGridItemClick"
/&gt;</code></pre>
        </div>
      </section>

      <!-- 甘特图组件 -->
      <section class="component-section">
        <h2>甘特图 Gantt Chart</h2>
        <p>支持任务拖拽、时间轴缩放和进度显示</p>
        <div class="component-demo">
          <GanttChart 
            :tasks="ganttTasks" 
            :config="ganttConfig" 
            height="600"
            @task-update="handleTaskUpdate"
          />
        </div>
        <div class="code-example">
          <pre><code>&lt;GanttChart 
  :tasks="ganttTasks" 
  :config="ganttConfig" 
  height="600"
  @task-update="handleTaskUpdate"
/&gt;</code></pre>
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

.component-demo .grid-layout {
  width: 800px;
  height: 600px;
  margin: 0 auto;
}

.component-demo .gantt-chart {
  width: 100%;
}

.card-icon {
  font-size: 2.5rem;
  margin-bottom: var(--space-md);
}

@media (max-width: 768px) {
  .demo-group {
    flex-direction: column;
  }
  
  .component-demo .grid-layout {
    width: 100%;
    height: 400px;
  }
}
</style>
