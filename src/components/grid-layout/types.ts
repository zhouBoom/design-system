export interface GridItemData {
  id: string
  x: number
  y: number
  width: number
  height: number
  component: string
  props?: Record<string, any>
  minWidth?: number
  minHeight?: number
  maxWidth?: number
  maxHeight?: number
}

export interface GridLayoutConfig {
  columnCount: number
  rowHeight: number
  columnWidth: number
  gap: number
  containerPadding: number
}

export interface CollisionResult {
  collided: boolean
  items: GridItemData[]
}

export interface GridItemState {
  id: string
  x: number
  y: number
  width: number
  height: number
  isDragging: boolean
  isResizing: boolean
}
