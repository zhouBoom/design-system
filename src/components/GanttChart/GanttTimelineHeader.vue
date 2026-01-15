<template>
  <div class="timeline-header" :style="{ width: timeScale.totalWidth + 'px', transform: `translateX(${-scrollLeft}px)` }">
    <div class="months-container">
      <div 
        v-for="month in months" 
        :key="month.label"
        class="month-cell"
        :style="{ width: month.width + 'px', left: month.left + 'px' }"
      >
        <span class="month-label">{{ month.label }}</span>
      </div>
    </div>
    <div class="days-container">
      <div 
        v-for="day in days" 
        :key="day.dateString"
        class="day-cell"
        :style="{ width: day.width + 'px', left: day.left + 'px' }"
        :class="{ weekend: day.isWeekend }"
      >
        <span class="day-number">{{ day.day }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TimeScaleConfig } from './types'

const props = defineProps<{
  timeScale: {
    config: TimeScaleConfig
    dateToPixel: (date: Date) => number
    totalWidth: number
  }
  scrollLeft: number
}>()

const emit = defineEmits<{
  'update:scroll-left': [value: number]
}>()

const months = computed(() => {
  const result = []
  let current = new Date(props.timeScale.config.start)
  current.setDate(1)
  
  while (current <= props.timeScale.config.end) {
    const monthStart = new Date(current.getFullYear(), current.getMonth(), 1)
    const monthEnd = new Date(current.getFullYear(), current.getMonth() + 1, 0)
    const end = monthEnd > props.timeScale.config.end 
      ? props.timeScale.config.end 
      : monthEnd
    
    const left = props.timeScale.dateToPixel(monthStart)
    const right = props.timeScale.dateToPixel(end)
    
    result.push({
      label: `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}`,
      left,
      width: right - left
    })
    
    current.setMonth(current.getMonth() + 1)
  }
  
  return result
})

const days = computed(() => {
  const result = []
  const current = new Date(props.timeScale.config.start)
  current.setHours(0, 0, 0, 0)
  
  while (current <= props.timeScale.config.end) {
    const nextDay = new Date(current)
    nextDay.setDate(nextDay.getDate() + 1)
    
    const left = props.timeScale.dateToPixel(current)
    const right = props.timeScale.dateToPixel(nextDay)
    
    const dayOfWeek = current.getDay()
    
    result.push({
      date: new Date(current),
      dateString: current.toISOString().split('T')[0],
      day: current.getDate(),
      left,
      width: right - left,
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6
    })
    
    current.setDate(current.getDate() + 1)
  }
  
  return result
})
</script>

<style scoped>
.timeline-header {
  display: flex;
  flex-direction: column;
  height: 100%;
  position: relative;
  user-select: none;
}

.months-container {
  height: 50%;
  border-bottom: 1px solid #e5e7eb;
  position: relative;
}

.month-cell {
  position: absolute;
  display: flex;
  align-items: center;
  padding-left: 8px;
  border-right: 1px solid #e5e7eb;
  height: 100%;
}

.month-label {
  font-size: 12px;
  font-weight: 600;
  color: #374151;
}

.days-container {
  height: 50%;
  position: relative;
}

.day-cell {
  position: absolute;
  display: flex;
  align-items: center;
  padding-left: 4px;
  border-right: 1px solid #e5e7eb;
  height: 100%;
  font-size: 11px;
  color: #6b7280;
}

.day-cell.weekend {
  background-color: #f9fafb;
}

.day-number {
  font-weight: 500;
}
</style>
