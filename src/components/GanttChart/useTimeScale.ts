import { computed, type Ref } from 'vue'
import type { GanttTask, TimeScaleUnit } from './types'

export interface UseTimeScaleOptions {
  cellWidth: number
  timeUnit: TimeScaleUnit
  tasks: Ref<GanttTask[]>
}

export function useTimeScale(options: Ref<UseTimeScaleOptions>) {
  const minDate = computed(() => {
    if (!options.value.tasks.value.length) {
      const now = new Date()
      now.setHours(0, 0, 0, 0)
      return now
    }
    let min = new Date(options.value.tasks.value[0].start)
    for (const task of options.value.tasks.value) {
      const s = new Date(task.start)
      if (s < min) min = s
    }
    min.setDate(min.getDate() - 2)
    min.setHours(0, 0, 0, 0)
    return min
  })

  const maxDate = computed(() => {
    if (!options.value.tasks.value.length) {
      const now = new Date()
      now.setMonth(now.getMonth() + 3)
      now.setHours(23, 59, 59, 999)
      return now
    }
    let max = new Date(options.value.tasks.value[0].end)
    for (const task of options.value.tasks.value) {
      const e = new Date(task.end)
      if (e > max) max = e
    }
    max.setDate(max.getDate() + 5)
    max.setHours(23, 59, 59, 999)
    return max
  })

  const totalDays = computed(() => {
    const diff = maxDate.value.getTime() - minDate.value.getTime()
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
  })

  const totalWidth = computed(() => {
    return totalDays.value * options.value.cellWidth
  })

  const snapPixels = computed(() => options.value.cellWidth)

  const headerUnits = computed(() => {
    const units: { label: string; left: number; width: number }[] = []
    const start = new Date(minDate.value)
    const end = new Date(maxDate.value)
    let current = new Date(start.getFullYear(), start.getMonth(), 1)
    let dayIndex = 0

    while (current <= end) {
      const daysInMonth = new Date(current.getFullYear(), current.getMonth() + 1, 0).getDate()
      const firstDay = new Date(current.getFullYear(), current.getMonth(), 1)
      const lastDay = new Date(current.getFullYear(), current.getMonth(), daysInMonth)
      
      const startDiff = Math.max(0, Math.ceil((firstDay.getTime() - minDate.value.getTime()) / (1000 * 60 * 60 * 24)))
      const endDiff = Math.min(totalDays.value, Math.ceil((lastDay.getTime() - minDate.value.getTime()) / (1000 * 60 * 60 * 24)))
      
      const width = (endDiff - startDiff) * options.value.cellWidth
      const left = startDiff * options.value.cellWidth

      if (width > 0) {
        units.push({
          label: `${current.getFullYear()}/${current.getMonth() + 1}`,
          left,
          width: Math.max(width, options.value.cellWidth)
        })
      }

      current.setMonth(current.getMonth() + 1)
    }

    return units
  })

  const subHeaderUnits = computed(() => {
    const units: { label: string; left: number; width: number; isWeekend: boolean }[] = []
    const start = new Date(minDate.value)
    const end = new Date(maxDate.value)
    let current = new Date(start)
    let dayIndex = 0

    while (current <= end) {
      const isWeekend = current.getDay() === 0 || current.getDay() === 6
      units.push({
        label: `${current.getDate()}`,
        left: dayIndex * options.value.cellWidth,
        width: options.value.cellWidth,
        isWeekend
      })
      current.setDate(current.getDate() + 1)
      dayIndex++
    }

    return units
  })

  function dateToPixel(date: string | Date): number {
    const targetDate = typeof date === 'string' ? new Date(date) : new Date(date)
    targetDate.setHours(0, 0, 0, 0)
    const diff = targetDate.getTime() - minDate.value.getTime()
    const days = Math.round(diff / (1000 * 60 * 60 * 24))
    return days * options.value.cellWidth
  }

  function pixelToDate(pixel: number): Date {
    const days = Math.round(pixel / options.value.cellWidth)
    const result = new Date(minDate.value)
    result.setDate(result.getDate() + days)
    return result
  }

  function calculateTaskPosition(start: string, end: string): { left: number; width: number } {
    const startPixel = dateToPixel(start)
    const endPixel = dateToPixel(end)
    return {
      left: Math.max(0, startPixel),
      width: Math.max(options.value.cellWidth, endPixel - startPixel + options.value.cellWidth)
    }
  }

  function snapToGrid(date: Date): Date {
    const snapped = new Date(date)
    snapped.setHours(0, 0, 0, 0)
    return snapped
  }

  function snapPixelsToGrid(pixels: number): number {
    const unit = options.value.cellWidth
    return Math.round(pixels / unit) * unit
  }

  return {
    totalWidth,
    dateToPixel,
    pixelToDate,
    calculateTaskPosition,
    snapToGrid,
    snapPixels,
    headerUnits,
    subHeaderUnits,
    minDate,
    maxDate,
    totalDays
  }
}
