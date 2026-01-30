export type TimeScaleUnit = 'day' | 'week' | 'month'

export interface GanttTask {
  id: string | number
  name: string
  start: string
  end: string
  progress?: number
  color?: string
  children?: GanttTask[]
  [key: string]: any
}

export interface GanttOptions {
  rowHeight?: number
  timelineHeaderHeight?: number
  tableWidth?: number
  cellWidth?: number
  timeUnit?: TimeScaleUnit
  holidays?: string[]
}

export interface TimeScale {
  unit: TimeScaleUnit
  width: number
  date: Date
  label: string
}

export interface GanttDragState {
  isDragging: boolean
  startX: number
  currentX: number
  taskId: string | number | null
  type: 'move' | 'resize-start' | 'resize-end' | null
}

export interface VirtualScrollState {
  scrollTop: number
  scrollLeft: number
  visibleStart: number
  visibleEnd: number
  visibleTasks: GanttTask[]
}
