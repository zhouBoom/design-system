import { ref, type Ref } from 'vue'
import type { GanttTask } from './types'

export interface UseDragOptions {
  snapPixels: (pixels: number) => number
  pixelToDate: (pixel: number) => Date
  dateToPixel: (date: string | Date) => number
  formatDateISO: (date: Date) => string
  onDragEnd?: (task: GanttTask, start: string, end: string) => void
}

export function useDrag(options: UseDragOptions) {
  const { snapPixels, pixelToDate, dateToPixel, formatDateISO, onDragEnd } = options

  const isDragging = ref(false)
  const dragType = ref<'move' | 'resize-start' | 'resize-end' | null>(null)
  const dragTaskId = ref<string | number | null>(null)
  const startX = ref(0)
  const currentX = ref(0)
  const originalStart = ref(0)
  const originalEnd = ref(0)
  const originalWidth = ref(0)

  function handleMouseDown(
    event: MouseEvent,
    task: GanttTask,
    type: 'move' | 'resize-start' | 'resize-end'
  ) {
    event.preventDefault()
    event.stopPropagation()

    isDragging.value = true
    dragType.value = type
    dragTaskId.value = task.id
    startX.value = event.clientX
    currentX.value = event.clientX
    originalStart.value = dateToPixel(task.start)
    originalEnd.value = dateToPixel(task.end)
    originalWidth.value = originalEnd.value - originalStart.value

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  function handleMouseMove(event: MouseEvent) {
    if (!isDragging.value) return
    currentX.value = event.clientX
  }

  function handleMouseUp(event: MouseEvent) {
    if (!isDragging.value || !dragTaskId.value || !dragType.value) {
      resetDrag()
      return
    }

    const deltaX = event.clientX - startX.value
    let newStart = originalStart.value
    let newEnd = originalEnd.value

    if (dragType.value === 'move') {
      const snappedDelta = snapPixels(deltaX)
      newStart = originalStart.value + snappedDelta
      newEnd = originalEnd.value + snappedDelta
    } else if (dragType.value === 'resize-start') {
      const snappedDelta = snapPixels(deltaX)
      newStart = Math.max(0, originalStart.value + snappedDelta)
      newEnd = originalEnd.value
      if (newEnd - newStart < 30) {
        newStart = newEnd - 30
      }
    } else if (dragType.value === 'resize-end') {
      const snappedDelta = snapPixels(deltaX)
      newEnd = originalEnd.value + snappedDelta
      newStart = originalStart.value
      if (newEnd - newStart < 30) {
        newEnd = newStart + 30
      }
    }

    const startDate = pixelToDate(newStart)
    const endDate = pixelToDate(newEnd)

    const startStr = formatDateISO(startDate)
    const endStr = formatDateISO(endDate)

    if (onDragEnd && dragTaskId.value) {
      const task: GanttTask = {
        id: dragTaskId.value,
        name: '',
        start: startStr,
        end: endStr
      }
      onDragEnd(task, startStr, endStr)
    }

    resetDrag()
  }

  function resetDrag() {
    isDragging.value = false
    dragType.value = null
    dragTaskId.value = null
    startX.value = 0
    currentX.value = 0
    originalStart.value = 0
    originalEnd.value = 0
    originalWidth.value = 0

    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
  }

  function getDragOffset() {
    if (!isDragging.value) return { x: 0, snappedX: 0 }
    const deltaX = currentX.value - startX.value
    return {
      x: deltaX,
      snappedX: snapPixels(deltaX)
    }
  }

  return {
    isDragging,
    dragType,
    dragTaskId,
    handleMouseDown,
    getDragOffset,
    resetDrag
  }
}
