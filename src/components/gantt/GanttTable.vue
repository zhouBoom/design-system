<template>
  <div class="gantt-table" :style="{ width: width + 'px' }">
    <div class="table-header" :style="{ height: headerHeight + 'px' }">
      <div class="header-row">
        <div class="header-cell">任务名称</div>
        <div class="header-cell">开始时间</div>
        <div class="header-cell">结束时间</div>
        <div class="header-cell">进度</div>
      </div>
    </div>
    <div class="table-body scrollable" ref="bodyRef">
      <div
        v-for="task in visibleTasks"
        :key="task.id"
        class="task-row"
        :style="{ height: rowHeight + 'px' }"
      >
        <div class="task-cell">{{ task.name }}</div>
        <div class="task-cell">{{ formatDate(task.startDate) }}</div>
        <div class="task-cell">{{ formatDate(task.endDate) }}</div>
        <div class="task-cell">
          <div class="progress-bar">
            <div
              class="progress-fill"
              :style="{ width: task.progress + '%' }"
            ></div>
          </div>
        </div>
      </div>
      <div
        class="virtual-scroll-placeholder"
        :style="{ height: totalHeight + 'px' }"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">import { ref, computed } from 'vue';
import type { GanttTask } from './type';
const props = defineProps<{
 tasks: GanttTask[];
 visibleTasks: GanttTask[];
 rowHeight: number;
 headerHeight: number;
 width: number;
}>();
const bodyRef = ref<HTMLElement | null>(null);
const totalHeight = computed(() => props.tasks.length * props.rowHeight);
function formatDate(date: Date): string {
 const year = date.getFullYear();
 const month = String(date.getMonth() + 1).padStart(2, '0');
 const day = String(date.getDate()).padStart(2, '0');
 return `${year}-${month}-${day}`;
}
</script>

<style scoped>
.gantt-table {
  display: flex;
  flex-direction: column;
  background: #ffffff;
}

.table-header {
  flex-shrink: 0;
  background: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-row {
  display: flex;
  height: 100%;
}

.header-cell {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 0 12px;
  font-weight: 600;
  font-size: 14px;
  color: #333;
  border-right: 1px solid #e0e0e0;
}

.header-cell:last-child {
  border-right: none;
}

.table-body {
  flex: 1;
  overflow-y: auto;
}

.task-row {
  display: flex;
  border-bottom: 1px solid #e8e8e8;
}

.task-cell {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 0 12px;
  font-size: 13px;
  color: #333;
  border-right: 1px solid #e8e8e8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-cell:last-child {
  border-right: none;
}

.progress-bar {
  width: 100px;
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #1890ff;
  transition: width 0.3s ease;
}

.virtual-scroll-placeholder {
  pointer-events: none;
}

.scrollable {
  scrollbar-width: thin;
  scrollbar-color: #ccc #f5f5f5;
}

.scrollable::-webkit-scrollbar {
  width: 8px;
}

.scrollable::-webkit-scrollbar-track {
  background: #f5f5f5;
}

.scrollable::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 4px;
}

.scrollable::-webkit-scrollbar-thumb:hover {
  background: #999;
}
</style>
