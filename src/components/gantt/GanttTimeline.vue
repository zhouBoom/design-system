<template>
  <div class="gantt-timeline">
    <div class="timeline-header" :style="{ height: config.cellHeight + 'px' }">
      <div class="timeline-header-scroll scrollable" @scroll="handleHeaderScroll">
        <div class="time-cells" :style="{ width: timeScale.totalWidth + 'px' }">
          <div
            v-for="cell in timeCells"
            :key="cell.date.toISOString()"
            class="time-cell"
            :style="{
              width: config.cellWidth + 'px',
              left: cell.x + 'px'
            }"
          >
            <span class="cell-label">{{ cell.label }}</span>
          </div>
        </div>
      </div>
    </div>
    <div
      class="timeline-body scrollable"
      ref="bodyRef"
      @scroll="handleBodyScroll"
    >
      <div
        class="timeline-content"
        :style="{ width: timeScale.totalWidth + 'px' }"
      >
        <svg class="grid-lines" :width="timeScale.totalWidth + config.cellWidth" :height="gridHeight">
          <defs>
            <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse">
              <path d="M-1,1 l2,-2 M0,4 l4,-4 M3,5 l2,-2" stroke="#e0e0e0" stroke-width="0.5"/>
            </pattern>
          </defs>
          <rect
            v-for="(cell, index) in extendedTimeCells"
            :key="index"
            :x="cell.x"
            y="0"
            :width="config.cellWidth"
            :height="gridHeight"
            :fill="index % 7 === 0 ? '#f9f9f9' : '#ffffff'"
            stroke="#e8e8e8"
            stroke-width="0.5"
          />
        </svg>
        <div
          v-for="task in visibleTasks"
          :key="task.id"
          class="task-wrapper"
          :style="{ height: config.rowHeight + 'px' }"
        >
          <div
            class="task-bar"
            :style="{
              left: taskPositionMap[task.id]?.left + 'px',
              width: taskPositionMap[task.id]?.width + 'px',
              backgroundColor: task.color || '#1890ff'
            }"
            @mousedown="handleTaskMouseDown($event, task)"
            @touchstart="handleTaskTouchStart($event, task)"
          >
            <div class="task-progress" :style="{ width: task.progress + '%' }"></div>
            <span class="task-name">{{ task.name }}</span>
          </div>
        </div>
        <div class="virtual-scroll-placeholder" :style="{ height: totalHeight + 'px' }"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { GanttTask, GanttConfig } from './type';
import type { TimeScale } from './useTimeScale';

export type { TimeScale };

const props = defineProps<{
  tasks: GanttTask[];
  visibleTasks: GanttTask[];
  config: GanttConfig;
  timeScale: TimeScale;
}>();

const emit = defineEmits<{
  (e: 'task-drag-start', taskId: string, event: MouseEvent | TouchEvent, task: GanttTask): void;
  (e: 'task-drag-end'): void;
}>();

const bodyRef = ref<HTMLElement | null>(null);
const timeCells = computed(() => props.timeScale.generateTimeCells());
const extendedTimeCells = computed(() => {
  const cells = [...timeCells.value];
  const extraCells = 50;
  const { cellWidth } = props.config;
  for (let i = 0; i < extraCells; i++) {
    const lastCell = cells[cells.length - 1];
    const nextDate = new Date(lastCell.date);
    nextDate.setDate(nextDate.getDate() + 1);
    cells.push({
      date: nextDate,
      x: lastCell.x + cellWidth,
      label: `${nextDate.getMonth() + 1}/${nextDate.getDate()}`
    });
  }
  return cells;
});
const totalHeight = computed(() => props.tasks.length * props.config.rowHeight);
const gridHeight = computed(() => {
  return Math.max(totalHeight.value + 100, 2000);
});

const taskPositionMap = computed(() => {
  const map: Record<string, {
    left: number;
    width: number;
  }> = {};
  for (const task of props.tasks) {
    const pos = props.timeScale.getPosition(task.startDate, task.endDate);
    map[task.id] = pos;
  }
  return map;
});

function handleBodyScroll(event: Event) {
  const target = event.target as HTMLElement;
  const headerScroll = document.querySelector('.timeline-header-scroll') as HTMLElement;
  if (headerScroll && headerScroll.scrollLeft !== target.scrollLeft) {
    headerScroll.scrollLeft = target.scrollLeft;
  }
}

function handleHeaderScroll(event: Event) {
  const target = event.target as HTMLElement;
  if (bodyRef.value && bodyRef.value.scrollLeft !== target.scrollLeft) {
    bodyRef.value.scrollLeft = target.scrollLeft;
  }
}

function handleTaskMouseDown(event: MouseEvent, task: GanttTask) {
  event.preventDefault();
  emit('task-drag-start', task.id, event, task);
}

function handleTaskTouchStart(event: TouchEvent, task: GanttTask) {
  emit('task-drag-start', task.id, event, task);
}
</script>

<style scoped>
.gantt-timeline {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #ffffff;
  position: relative;
}

.timeline-header {
  flex-shrink: 0;
  background: #fafafa;
  border-bottom: 1px solid #e0e0e0;
  position: sticky;
  top: 0;
  z-index: 10;
  overflow: hidden;
}

.timeline-header-scroll {
  width: 100%;
  height: 100%;
  overflow-x: auto;
  overflow-y: hidden;
}

.time-cells {
  position: relative;
  height: 100%;
  min-height: 100%;
}

.time-cell {
  position: absolute;
  top: 0;
  height: 100%;
  border-right: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #666;
  background: #fafafa;
}

.cell-label {
  transform: translateX(-50%);
  white-space: nowrap;
}

.timeline-body {
  flex: 1;
  overflow-y: auto;
  overflow-x: auto;
  position: relative;
}

.timeline-content {
  position: relative;
  min-height: 100%;
}

.grid-lines {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
}

.task-wrapper {
  position: relative;
  border-bottom: 1px solid #f0f0f0;
  background: transparent;
}

.task-bar {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  height: 32px;
  border-radius: 4px;
  cursor: move;
  display: flex;
  align-items: center;
  padding: 0 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.2s;
  min-width: 60px;
}

.task-bar:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.task-bar:active {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.task-progress {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.task-name {
  position: relative;
  z-index: 1;
  color: #fff;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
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
  height: 8px;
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
