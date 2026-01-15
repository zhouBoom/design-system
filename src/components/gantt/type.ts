export interface GanttTask {
  id: string
  name: string
  startDate: Date
  endDate: Date
  progress: number
  color?: string
}

export interface GanttConfig {
  startDate: Date
  endDate: Date
  cellWidth: number
  cellHeight: number
  tableWidth: number
  rowHeight: number
}

export interface TimeScaleConfig {
  startDate: Date
  endDate: Date
  cellWidth: number
  cellHeight: number
}

export interface PositionInfo {
  left: number
  width: number
}

export interface DragInfo {
  isDragging: boolean
  taskId: string | null
  startX: number
  startLeft: number
  startDate: Date
}

export interface SnapConfig {
  enabled: boolean
  interval: number
}
