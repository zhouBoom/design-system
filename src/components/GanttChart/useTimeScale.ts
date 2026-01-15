import { ref, computed, reactive } from 'vue'
import type { TimeScaleConfig } from './types'

export function useTimeScale(initialConfig: Partial<TimeScaleConfig> = {}) {
  const config = reactive<TimeScaleConfig>({
    start: initialConfig.start ?? new Date(),
    end: initialConfig.end ?? new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    pixelsPerDay: initialConfig.pixelsPerDay ?? 40,
    zoomLevel: initialConfig.zoomLevel ?? 1
  })

  const totalDays = computed(() => {
    const diff = config.end.getTime() - config.start.getTime()
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
  })

  const totalWidth = computed(() => {
    return totalDays.value * config.pixelsPerDay * config.zoomLevel
  })

  const dateToPixel = (date: Date): number => {
    const diff = date.getTime() - config.start.getTime()
    const days = diff / (1000 * 60 * 60 * 24)
    return days * config.pixelsPerDay * config.zoomLevel
  }

  const pixelToDate = (pixel: number): Date => {
    const days = pixel / (config.pixelsPerDay * config.zoomLevel)
    return new Date(config.start.getTime() + days * 1000 * 60 * 60 * 24)
  }

  const getTaskBarStyle = (start: Date, end: Date) => {
    const left = dateToPixel(start)
    const width = dateToPixel(end) - left
    return { left, width }
  }

  const zoomIn = () => {
    config.zoomLevel = Math.min(config.zoomLevel * 1.5, 10)
  }

  const zoomOut = () => {
    config.zoomLevel = Math.max(config.zoomLevel / 1.5, 0.2)
  }

  const setViewRange = (start: Date, end: Date) => {
    config.start = start
    config.end = end
  }

  return {
    config,
    totalDays,
    totalWidth,
    dateToPixel,
    pixelToDate,
    getTaskBarStyle,
    zoomIn,
    zoomOut,
    setViewRange
  }
}
