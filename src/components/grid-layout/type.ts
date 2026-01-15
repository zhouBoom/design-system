export interface GridItem {
  id: string
  x: number
  y: number
  w: number
  h: number
}

export interface GridLayoutConfig {
  cols: number
  rowHeight: number
  margin: [number, number]
  containerWidth: number
}

export interface DragState {
  isDragging: boolean
  itemId: string | null
  startX: number
  startY: number
  startLeft: number
  startTop: number
  initialX: number
  initialY: number
}

export interface CollisionInfo {
  item: GridItem
  direction: 'left' | 'right' | 'top' | 'bottom' | 'center'
  overlap: number
}

export * from '../gantt/type';
