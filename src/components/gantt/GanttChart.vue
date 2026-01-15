<template>
  <div class="gantt-chart" ref="chartRef">
    <div class="gantt-container" :style="{ height: height + 'px' }">
      <div class="gantt-table-wrapper" ref="tableWrapperRef">
        <GanttTable
          :tasks="tasks"
          :rowHeight="config.rowHeight"
          :headerHeight="config.cellHeight"
          :width="config.tableWidth"
          :visibleTasks="visibleTasks"
        />
      </div>
      <div class="gantt-timeline-wrapper" ref="timelineWrapperRef">
        <GanttTimeline
          :tasks="tasks"
          :config="config"
          :timeScale="timeScale"
          :visibleTasks="visibleTasks"
          @task-drag-start="handleTaskDragStart"
          @task-drag-end="handleTaskDragEnd"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">import { ref, computed, onMounted, onUnmounted } from 'vue';
import type { GanttTask, GanttConfig } from './type';
import { useTimeScale } from './useTimeScale';
import { useDrag } from './useDrag';
import GanttTable from './GanttTable.vue';
import GanttTimeline from './GanttTimeline.vue';
const props = defineProps<{
 tasks: GanttTask[];
 config: GanttConfig;
 height?: number;
}>();
const emit = defineEmits<{
 (e: 'task-update', task: GanttTask): void;
}>();
const chartRef = ref<HTMLElement | null>(null);
const tableWrapperRef = ref<HTMLElement | null>(null);
const timelineWrapperRef = ref<HTMLElement | null>(null);
const height = ref(props.height || 600);
const scrollTop = ref(0);
const visibleTasks = computed(() => {
 const startIndex = Math.floor(scrollTop.value / props.config.rowHeight);
 const visibleCount = Math.ceil(height.value / props.config.rowHeight) + 1;
 return props.tasks.slice(startIndex, startIndex + visibleCount);
});
const timeScale = useTimeScale({
 startDate: props.config.startDate,
 endDate: props.config.endDate,
 cellWidth: props.config.cellWidth,
 cellHeight: props.config.cellHeight
});
const { isDragging, start: startDrag } = useDrag({
 enabled: true,
 interval: 86400000
});
onMounted(() => {
 if (tableWrapperRef.value && timelineWrapperRef.value) {
 const tableScroll = tableWrapperRef.value.querySelector('.scrollable');
 const timelineScroll = timelineWrapperRef.value.querySelector('.scrollable');
 if (tableScroll && timelineScroll) {
 tableScroll.addEventListener('scroll', handleTableScroll);
 timelineScroll.addEventListener('scroll', handleTimelineScroll);
 }
 }
});
onUnmounted(() => {
 if (tableWrapperRef.value && timelineWrapperRef.value) {
 const tableScroll = tableWrapperRef.value.querySelector('.scrollable');
 const timelineScroll = timelineWrapperRef.value.querySelector('.scrollable');
 if (tableScroll && timelineScroll) {
 tableScroll.removeEventListener('scroll', handleTableScroll);
 timelineScroll.removeEventListener('scroll', handleTimelineScroll);
 }
 }
});
function handleTableScroll(event: Event) {
 const target = event.target as HTMLElement;
 scrollTop.value = target.scrollTop;
 const timelineScroll = timelineWrapperRef.value?.querySelector('.scrollable') as HTMLElement;
 if (timelineScroll && timelineScroll.scrollTop !== target.scrollTop) {
 timelineScroll.scrollTop = target.scrollTop;
 }
}
function handleTimelineScroll(event: Event) {
 const target = event.target as HTMLElement;
 scrollTop.value = target.scrollTop;
 const tableScroll = tableWrapperRef.value?.querySelector('.scrollable') as HTMLElement;
 if (tableScroll && tableScroll.scrollTop !== target.scrollTop) {
 tableScroll.scrollTop = target.scrollTop;
 }
}
function handleTaskDragStart(taskId: string, event: MouseEvent | TouchEvent, task: GanttTask) {
 startDrag(taskId, event, (deltaX, snappedDeltaX) => {
 const msDelta = (snappedDeltaX / props.config.cellWidth) * 86400000;
 const newStart = new Date(task.startDate.getTime() + msDelta);
 const newEnd = new Date(task.endDate.getTime() + msDelta);
 emit('task-update', { ...task, startDate: newStart, endDate: newEnd });
 }, () => {
 });
}
function handleTaskDragEnd() {
}
</script>

<style scoped>
.gantt-chart {
  width: 100%;
  overflow: hidden;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
}

.gantt-container {
  display: flex;
  position: relative;
}

.gantt-table-wrapper {
  flex-shrink: 0;
  overflow: hidden;
  border-right: 1px solid #e0e0e0;
}

.gantt-timeline-wrapper {
  flex: 1;
  overflow: hidden;
  position: relative;
}
</style>
