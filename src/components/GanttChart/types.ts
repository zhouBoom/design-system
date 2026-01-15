export interface Task {
  id: string
  name: string
  start: Date
  end: Date
  progress: number
  children?: Task[]
  color?: string
}

export interface TimeScaleConfig {
  start: Date
  end: Date
  pixelsPerDay: number
  zoomLevel: number
}

export interface GanttChartConfig {
  rowHeight: number
  headerHeight: number
  tableWidth: number
  taskBarHeight: number
  magnetThreshold: number
}
