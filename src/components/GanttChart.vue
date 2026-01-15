<template>
  <div class="gantt-container">
    <div class="gantt-header">
      <div class="gantt-header-left" :style="{ width: leftPanelWidth + 'px' }">
        <div class="gantt-header-cell">任务名称</div>
      </div>
      <div class="gantt-header-right" ref="headerRightRef">
        <div 
          class="gantt-timeline-header" 
          :style="{ width: totalWidth + 'px' }"
        >
          <div 
            v-for="gridLine in gridLines" 
            :key="gridLine.time.getTime()"
            class="gantt-timeline-grid-header"
            :style="{ left: gridLine.position + 'px' }"
          >
            {{ formatTimeLabel(gridLine.time) }}
          </div>
        </div>
      </div>
    </div>
    
    <div class="gantt-body" ref="bodyRef">
      <div class="gantt-body-left" :style="{ width: leftPanelWidth + 'px' }">
        <div 
          class="gantt-task-list" 
          :style="{ height: totalHeight + 'px', paddingTop: visibleStart * rowHeight + 'px' }"
        >
          <div
            v-for="task in visibleTasks"
            :key="task.id"
            class="gantt-task-row"
            :style="{ height: rowHeight + 'px' }"
          >
            <div class="gantt-task-name">{{ task.name }}</div>
          </div>
        </div>
      </div>
      
      <div class="gantt-body-right" ref="bodyRightRef">
        <div 
          class="gantt-timeline" 
          :style="{ width: totalWidth + 'px', height: totalHeight + 'px', paddingTop: visibleStart * rowHeight + 'px' }"
          @mousedown="handleTimelineMouseDown"
        >
          <div 
            v-for="gridLine in gridLines" 
            :key="'grid-' + gridLine.time.getTime()"
            class="gantt-timeline-grid-line"
            :style="{ left: gridLine.position + 'px', height: totalHeight + 'px' }"
          ></div>
          
          <div
            v-for="task in visibleTasks"
            :key="task.id"
            class="gantt-task-bar"
            :style="getTaskBarStyle(task)"
            @mousedown.stop="handleTaskMouseDown($event, task)"
          >
            <div class="gantt-task-bar-progress" :style="{ width: (task.progress || 0) + '%' }"></div>
            <div class="gantt-task-bar-content">{{ task.name }}</div>
          </div>
          
          <div 
            v-if="snapIndicator.visible"
            class="gantt-snap-indicator"
            :style="{ left: snapIndicator.left + 'px' }"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, toRef } from 'vue';
import useTimeScale, { TimeUnit } from './useTimeScale';

export interface GanttTask {
  id: string | number;
  name: string;
  startTime: Date;
  endTime: Date;
  color?: string;
  progress?: number;
}

interface Props {
  tasks: GanttTask[];
  rowHeight?: number;
  leftPanelWidth?: number;
  unit?: TimeUnit;
  pixelsPerUnit?: number;
  snapToGrid?: boolean;
  startTime?: Date;
  endTime?: Date;
}

const props = withDefaults(defineProps<Props>(), {
  rowHeight: 40,
  leftPanelWidth: 200,
  unit: 'day',
  pixelsPerUnit: 60,
  snapToGrid: true,
  startTime: () => new Date(),
  endTime: () => {
    const date = new Date();
    date.setDate(date.getDate() + 30);
    return date;
  }
});

const emit = defineEmits<{
  taskUpdate: [task: GanttTask];
}>();

const bodyRef = ref<HTMLDivElement | null>(null);
const bodyRightRef = ref<HTMLDivElement | null>(null);
const headerRightRef = ref<HTMLDivElement | null>(null);

const scrollLeft = ref(0);
const scrollTop = ref(0);
const visibleStart = ref(0);
const visibleEnd = ref(0);

const containerHeight = ref(0);
const containerWidth = ref(0);

const timeScaleConfig = computed(() => ({
  unit: props.unit,
  pixelsPerUnit: props.pixelsPerUnit,
  snapToGrid: props.snapToGrid,
  startTime: props.startTime || new Date()
}));

const {
  timeToPixels,
  pixelsToTime,
  calculateTaskPosition,
  snapToGrid: snapTimeToGrid,
  snapPixelsToGrid,
  getGridLines,
  formatTimeLabel,
  getTotalWidth
} = useTimeScale(timeScaleConfig);

const totalHeight = computed(() => props.tasks.length * props.rowHeight);
const totalWidth = computed(() => {
  if (props.tasks.length === 0) return containerWidth.value;
  
  const maxTime = new Date(Math.max(...props.tasks.map(t => t.endTime.getTime())));
  const maxPixel = getTotalWidth(maxTime);
  
  return Math.max(containerWidth.value, maxPixel + 200);
});

watch(() => props.tasks.length, () => {
  calculateVisibleRange();
});

const visibleTasks = computed(() => {
  return props.tasks.slice(visibleStart.value, visibleEnd.value);
});

const gridLines = computed(() => {
  if (!containerWidth.value || props.tasks.length === 0) return [];
  
  const minTime = new Date(Math.min(...props.tasks.map(t => t.startTime.getTime())));
  const maxTime = new Date(Math.max(...props.tasks.map(t => t.endTime.getTime())));
  
  return getGridLines(containerWidth.value, scrollLeft.value, { minTime, maxTime });
});

const getTaskBarStyle = (task: GanttTask) => {
  if (!task || !task.startTime || !task.endTime) {
    return {
      left: '0px',
      width: '0px',
      top: '0px',
      height: '0px',
      marginTop: '0px',
      backgroundColor: '#3b82f6'
    };
  }
  
  const position = calculateTaskPosition(task.startTime, task.endTime);
  const index = taskIndex(task);
  
  if (index === -1) {
    return {
      left: '0px',
      width: '0px',
      top: '0px',
      height: '0px',
      marginTop: '0px',
      backgroundColor: '#3b82f6'
    };
  }
  
  return {
    left: position.left - scrollLeft.value + 'px',
    width: position.width + 'px',
    top: (index - visibleStart.value) * props.rowHeight + 'px',
    height: (props.rowHeight - 8) + 'px',
    marginTop: '4px',
    backgroundColor: task.color || '#3b82f6'
  };
};

const taskIndex = (task: GanttTask): number => {
  return props.tasks.findIndex(t => t.id === task.id);
};

const calculateVisibleRange = () => {
  if (!bodyRef.value) return;

  const viewportHeight = bodyRef.value.clientHeight;
  const start = Math.floor(scrollTop.value / props.rowHeight);
  const end = Math.ceil((scrollTop.value + viewportHeight) / props.rowHeight) + 1;

  visibleStart.value = Math.max(0, start);
  visibleEnd.value = Math.min(props.tasks.length, end);
};

const handleScroll = () => {
  if (!bodyRightRef.value) return;

  scrollLeft.value = bodyRightRef.value.scrollLeft;
  scrollTop.value = bodyRightRef.value.scrollTop;

  if (headerRightRef.value) {
    headerRightRef.value.scrollLeft = scrollLeft.value;
  }

  calculateVisibleRange();
};

const handleTimelineMouseDown = (e: MouseEvent) => {
  e.preventDefault();
  e.stopPropagation();
};

const draggingTask = ref<GanttTask | null>(null);
const dragStartX = ref(0);
const dragStartTime = ref<Date | null>(null);
const snapIndicator = ref<{ left: number; visible: boolean }>({ left: 0, visible: false });

const handleTaskMouseDown = (e: MouseEvent, task: GanttTask) => {
  draggingTask.value = task;
  dragStartX.value = e.clientX;
  dragStartTime.value = new Date(task.startTime);

  document.addEventListener('mousemove', handleMouseMove);
  document.addEventListener('mouseup', handleMouseUp);
};

const handleMouseMove = (e: MouseEvent) => {
  if (!draggingTask.value || !dragStartTime.value) return;

  const deltaX = e.clientX - dragStartX.value;
  const deltaTime = pixelsToTime(deltaX);
  
  const newStartTime = new Date(dragStartTime.value.getTime() + deltaTime.getTime());
  const snappedStartTime = snapTimeToGrid(newStartTime);
  
  const duration = draggingTask.value.endTime.getTime() - draggingTask.value.startTime.getTime();
  const newEndTime = new Date(snappedStartTime.getTime() + duration);

  const taskIndex = props.tasks.findIndex(t => t.id === draggingTask.value!.id);
  if (taskIndex !== -1) {
    props.tasks[taskIndex].startTime = snappedStartTime;
    props.tasks[taskIndex].endTime = newEndTime;
    
    emit('taskUpdate', props.tasks[taskIndex]);
  }

  const snappedLeft = timeToPixels(snappedStartTime);
  snapIndicator.value = {
    left: snappedLeft - scrollLeft.value,
    visible: true
  };
};

const handleMouseUp = () => {
  snapIndicator.value.visible = false;
  draggingTask.value = null;
  dragStartTime.value = null;

  document.removeEventListener('mousemove', handleMouseMove);
  document.removeEventListener('mouseup', handleMouseUp);
};

onMounted(() => {
  if (bodyRightRef.value) {
    bodyRightRef.value.addEventListener('scroll', handleScroll);
  }

  containerHeight.value = bodyRef.value?.clientHeight || 0;
  containerWidth.value = bodyRightRef.value?.clientWidth || 0;
  calculateVisibleRange();

  const resizeObserver = new ResizeObserver(() => {
    containerHeight.value = bodyRef.value?.clientHeight || 0;
    containerWidth.value = bodyRightRef.value?.clientWidth || 0;
    calculateVisibleRange();
  });

  if (bodyRef.value) {
    resizeObserver.observe(bodyRef.value);
  }

  if (bodyRightRef.value) {
    resizeObserver.observe(bodyRightRef.value);
  }
});

onUnmounted(() => {
  if (bodyRightRef.value) {
    bodyRightRef.value.removeEventListener('scroll', handleScroll);
  }
});
</script>

<style scoped>
.gantt-container {
  width: 100%;
  height: 600px;
  border: 1px solid #e5e7eb;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.gantt-header {
  display: flex;
  height: 40px;
  border-bottom: 1px solid #e5e7eb;
  background-color: #f9fafb;
  flex-shrink: 0;
}

.gantt-header-left {
  border-right: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.gantt-header-cell {
  height: 100%;
  display: flex;
  align-items: center;
  padding: 0 12px;
  font-weight: 600;
  color: #374151;
  font-size: 14px;
}

.gantt-header-right {
  flex: 1;
  overflow: hidden;
  position: relative;
}

.gantt-timeline-header {
  position: relative;
  height: 100%;
}

.gantt-timeline-grid-header {
  position: absolute;
  top: 0;
  height: 100%;
  display: flex;
  align-items: center;
  padding-left: 4px;
  font-size: 12px;
  color: #6b7280;
  border-left: 1px solid #e5e7eb;
  white-space: nowrap;
}

.gantt-body {
  display: flex;
  flex: 1;
  overflow: hidden;
  position: relative;
}

.gantt-body-left {
  border-right: 1px solid #e5e7eb;
  overflow: hidden;
  flex-shrink: 0;
}

.gantt-task-list {
  position: relative;
}

.gantt-task-row {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #f3f4f6;
}

.gantt-task-name {
  padding: 0 12px;
  font-size: 14px;
  color: #374151;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.gantt-body-right {
  flex: 1;
  overflow: auto;
  position: relative;
}

.gantt-timeline {
  position: relative;
  background-color: #ffffff;
}

.gantt-timeline-grid-line {
  position: absolute;
  top: 0;
  width: 1px;
  background-color: #f3f4f6;
}

.gantt-task-bar {
  position: absolute;
  background-color: #3b82f6;
  border-radius: 4px;
  cursor: move;
  user-select: none;
  overflow: hidden;
  transition: box-shadow 0.2s;
}

.gantt-task-bar-progress {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.3);
  pointer-events: none;
}

.gantt-task-bar:hover {
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.4);
}

.gantt-task-bar-content {
  height: 100%;
  display: flex;
  align-items: center;
  padding: 0 8px;
  font-size: 12px;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.gantt-snap-indicator {
  position: absolute;
  top: 0;
  width: 2px;
  height: 100%;
  background-color: #ef4444;
  z-index: 10;
  pointer-events: none;
}
</style>
