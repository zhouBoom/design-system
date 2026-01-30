import { ref, computed } from 'vue'

export interface TimeScaleOptions {
  startDate: Date
  endDate: Date
  width: number
  pixelsPerDay?: number
  minPixelsPerDay?: number
  maxPixelsPerDay?: number
}

export interface TimePosition {
  left: number
  width: number
}

export function useTimeScale(options: TimeScaleOptions) {
  const {
    startDate,
    endDate,
    width,
    pixelsPerDay = 40,
    minPixelsPerDay = 20,
    maxPixelsPerDay = 100
  } = options

  const scale = ref(pixelsPerDay)
  const viewportStart = ref(new Date(startDate))
  const viewportWidth = ref(width)

  const totalDays = computed(() => {
    const timeDiff = endDate.getTime() - startDate.getTime()
    return Math.ceil(timeDiff / (1000 * 3600 * 24))
  })

  const totalWidth = computed(() => totalDays.value * scale.value)

  const dateToPosition = (date: Date): number => {
    const timeDiff = date.getTime() - startDate.getTime()
    const daysDiff = timeDiff / (1000 * 3600 * 24)
    return daysDiff * scale.value
  }

  const positionToDate = (position: number): Date => {
    const daysDiff = position / scale.value
    const timeDiff = daysDiff * (1000 * 3600 * 24)
    return new Date(startDate.getTime() + timeDiff)
  }

  const getTimePosition = (taskStart: Date, taskEnd: Date): TimePosition => {
    const left = dateToPosition(taskStart)
    const right = dateToPosition(taskEnd)
    return {
      left,
      width: right - left
    }
  }

  const setScale = (newScale: number) => {
    scale.value = Math.max(minPixelsPerDay, Math.min(maxPixelsPerDay, newScale))
  }

  const setViewport = (start: Date, width: number) => {
    viewportStart.value = start
    viewportWidth.value = width
  }

  const zoomIn = () => {
    setScale(scale.value * 1.2)
  }

  const zoomOut = () => {
    setScale(scale.value * 0.8)
  }

  const snapToGrid = (date: Date, gridSize: number = 1): Date => {
    const timeDiff = date.getTime() - startDate.getTime()
    const daysDiff = timeDiff / (1000 * 3600 * 24)
    const snappedDays = Math.round(daysDiff / gridSize) * gridSize
    return new Date(startDate.getTime() + snappedDays * (1000 * 3600 * 24))
  }

  const getVisibleTimeRange = (scrollLeft: number, containerWidth: number) => {
    const visibleStart = positionToDate(scrollLeft)
    const visibleEnd = positionToDate(scrollLeft + containerWidth)
    return { start: visibleStart, end: visibleEnd }
  }

  const formatDateTime = (date: Date, format: 'date' | 'time' | 'datetime' = 'date'): string => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')

    switch (format) {
      case 'date':
        return `${year}-${month}-${day}`
      case 'time':
        return `${hours}:${minutes}`
      case 'datetime':
        return `${year}-${month}-${day} ${hours}:${minutes}`
      default:
        return `${year}-${month}-${day}`
    }
  }

  const getTimeGridLines = (start: Date, end: Date, interval: 'day' | 'week' | 'month' = 'day') => {
    const lines: Array<{ date: Date; position: number; label: string }> = []
    const current = new Date(start)
    
    // 确保从当前时间范围的开始日期开始
    current.setDate(current.getDate() - (current.getDate() % 1))
    current.setHours(0, 0, 0, 0)
    
    while (current <= end) {
      const position = dateToPosition(current)
      let label = ''
      
      switch (interval) {
        case 'day':
          label = `${current.getMonth() + 1}/${current.getDate()}`
          current.setDate(current.getDate() + 1)
          break
        case 'week':
          label = `${current.getMonth() + 1}/${current.getDate()}`
          current.setDate(current.getDate() + 7)
          break
        case 'month':
          label = `${current.getMonth() + 1}月`
          current.setMonth(current.getMonth() + 1)
          break
      }
      
      lines.push({
        date: new Date(current),
        position,
        label
      })
    }

    return lines
  }

  return {
    scale: computed(() => scale.value),
    totalDays,
    totalWidth,
    viewportStart: computed(() => viewportStart.value),
    viewportWidth: computed(() => viewportWidth.value),
    dateToPosition,
    positionToDate,
    getTimePosition,
    setScale,
    setViewport,
    zoomIn,
    zoomOut,
    snapToGrid,
    getVisibleTimeRange,
    formatDateTime,
    getTimeGridLines
  }
}