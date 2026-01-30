export interface GanttTask {
  id: string
  name: string
  startDate: Date
  endDate: Date
  progress?: number
  color?: string
  dependencies?: string[]
  assignee?: string
  description?: string
  [key: string]: any
}

export interface GanttColumn {
  key: string
  label: string
  width?: number
  resizable?: boolean
  sortable?: boolean
  formatter?: (value: any, task: GanttTask) => string
}

export interface GanttEvent {
  type: 'task-select' | 'task-update' | 'task-drag-start' | 'task-drag-end' | 'timeline-click'
  data: any
}

export interface DragState {
  isDragging: boolean
  taskId: string | null
  dragType: 'move' | 'resize-start' | 'resize-end' | null
  initialX: number
  initialStartDate: Date | null
  initialEndDate: Date | null
  currentX: number
}

export interface TimeGrid {
  lines: Array<{
    date: Date
    position: number
    label: string
    type: 'primary' | 'secondary'
  }>
}

export interface VirtualScrollItem {
  index: number
  top: number
  height: number
  data: any
}

export interface VirtualScrollState {
  items: VirtualScrollItem[]
  scrollTop: number
  containerHeight: number
  contentHeight: number
  startIndex: number
  endIndex: number
  offsetY: number
}