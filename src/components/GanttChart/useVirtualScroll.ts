import { ref, computed, type Ref, type ComputedRef } from 'vue'
import type { GanttTask } from './types'

export interface UseVirtualScrollOptions {
  tasks: Ref<GanttTask[]>
  rowHeight: Ref<number> | number
  containerHeight: Ref<number> | number
  bufferSize?: number
}

export function useVirtualScroll(options: UseVirtualScrollOptions) {
  const { tasks, bufferSize = 5 } = options

  const getValue = <T>(v: Ref<T> | T): T => {
    return v && typeof v === 'object' && 'value' in v ? (v as Ref<T>).value : v as T
  }

  const rowHeight = computed(() => getValue(options.rowHeight))
  const containerHeight = computed(() => getValue(options.containerHeight))

  const scrollTop = ref(0)
  const scrollLeft = ref(0)
  const containerWidth = ref(0)

  const totalHeight = computed(() => {
    return tasks.value.length * rowHeight.value
  })

  const visibleStartIndex = computed(() => {
    const index = Math.floor(scrollTop.value / rowHeight.value)
    return Math.max(0, index - bufferSize)
  })

  const visibleEndIndex = computed(() => {
    const visibleCount = Math.ceil(containerHeight.value / rowHeight.value)
    const index = visibleStartIndex.value + visibleCount + bufferSize * 2
    return Math.min(tasks.value.length, index)
  })

  const visibleTasks = computed(() => {
    return tasks.value
      .slice(visibleStartIndex.value, visibleEndIndex.value)
      .map((task, index) => ({
        ...task,
        _index: visibleStartIndex.value + index
      }))
  })

  const offsetY = computed(() => {
    return visibleStartIndex.value * rowHeight.value
  })

  function handleScroll(scrollData: { scrollTop?: number; scrollLeft?: number }) {
    if (scrollData.scrollTop !== undefined) {
      scrollTop.value = scrollData.scrollTop
    }
    if (scrollData.scrollLeft !== undefined) {
      scrollLeft.value = scrollData.scrollLeft
    }
  }

  function scrollToTask(taskId: string | number) {
    const index = tasks.value.findIndex(t => t.id === taskId)
    if (index !== -1) {
      scrollTop.value = index * rowHeight.value
      return scrollTop.value
    }
    return 0
  }

  function scrollToDate(date: string | Date) {
    return 0
  }

  return {
    scrollTop,
    scrollLeft,
    containerHeight,
    containerWidth,
    totalHeight,
    visibleStartIndex,
    visibleEndIndex,
    visibleTasks,
    offsetY,
    handleScroll,
    scrollToTask,
    scrollToDate
  }
}
