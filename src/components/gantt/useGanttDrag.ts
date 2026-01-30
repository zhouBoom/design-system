import { ref, reactive } from 'vue'
import type { GanttTask, DragState } from './types'
import { useTimeScale } from './useTimeScale'

export function useGanttDrag(timeScale: ReturnType<typeof useTimeScale>) {
  const dragState = reactive<DragState>({
    isDragging: false,
    taskId: null,
    dragType: null,
    initialX: 0,
    initialStartDate: null,
    initialEndDate: null,
    currentX: 0
  })

  const snapThreshold = 10 // 磁吸阈值（像素）
  const gridSize = 1 // 网格大小（天）

  const startDrag = (
    taskId: string,
    dragType: 'move' | 'resize-start' | 'resize-end',
    initialX: number,
    task: GanttTask
  ) => {
    dragState.isDragging = true
    dragState.taskId = taskId
    dragState.dragType = dragType
    dragState.initialX = initialX
    dragState.initialStartDate = new Date(task.startDate)
    dragState.initialEndDate = new Date(task.endDate)
    dragState.currentX = initialX
  }

  const updateDrag = (currentX: number, tasks: GanttTask[]) => {
    if (!dragState.isDragging || !dragState.taskId) return

    const deltaX = currentX - dragState.initialX
    dragState.currentX = currentX

    const task = tasks.find(t => t.id === dragState.taskId)
    if (!task) return

    let newStartDate = new Date(dragState.initialStartDate!)
    let newEndDate = new Date(dragState.initialEndDate!)

    switch (dragState.dragType) {
      case 'move':
        // 移动整个任务条
        const deltaDays = Math.round(deltaX / timeScale.scale.value)
        newStartDate.setDate(newStartDate.getDate() + deltaDays)
        newEndDate.setDate(newEndDate.getDate() + deltaDays)
        break

      case 'resize-start':
        // 调整开始时间
        const startDeltaDays = Math.round(deltaX / timeScale.scale.value)
        newStartDate.setDate(newStartDate.getDate() + startDeltaDays)
        // 确保开始时间不晚于结束时间
        if (newStartDate >= newEndDate) {
          newStartDate = new Date(newEndDate)
          newStartDate.setDate(newStartDate.getDate() - 1)
        }
        break

      case 'resize-end':
        // 调整结束时间
        const endDeltaDays = Math.round(deltaX / timeScale.scale.value)
        newEndDate.setDate(newEndDate.getDate() + endDeltaDays)
        // 确保结束时间不早于开始时间
        if (newEndDate <= newStartDate) {
          newEndDate = new Date(newStartDate)
          newEndDate.setDate(newEndDate.getDate() + 1)
        }
        break
    }

    // 应用磁吸效果
    const snappedStartDate = timeScale.snapToGrid(newStartDate, gridSize)
    const snappedEndDate = timeScale.snapToGrid(newEndDate, gridSize)

    // 检查磁吸阈值
    const startDateDiff = Math.abs(timeScale.dateToPosition(snappedStartDate) - timeScale.dateToPosition(newStartDate))
    const endDateDiff = Math.abs(timeScale.dateToPosition(snappedEndDate) - timeScale.dateToPosition(newEndDate))

    if (startDateDiff < snapThreshold) {
      newStartDate = snappedStartDate
    }

    if (endDateDiff < snapThreshold) {
      newEndDate = snappedEndDate
    }

    return {
      taskId: dragState.taskId,
      startDate: newStartDate,
      endDate: newEndDate
    }
  }

  const endDrag = () => {
    dragState.isDragging = false
    dragState.taskId = null
    dragState.dragType = null
    dragState.initialX = 0
    dragState.initialStartDate = null
    dragState.initialEndDate = null
    dragState.currentX = 0
  }

  const isDragging = (taskId: string) => {
    return dragState.isDragging && dragState.taskId === taskId
  }

  const getDragPosition = (task: GanttTask) => {
    if (!isDragging(task.id)) return null

    const update = updateDrag(dragState.currentX, [task])
    if (!update) return null

    return timeScale.getTimePosition(update.startDate, update.endDate)
  }

  return {
    dragState,
    startDrag,
    updateDrag,
    endDrag,
    isDragging,
    getDragPosition
  }
}