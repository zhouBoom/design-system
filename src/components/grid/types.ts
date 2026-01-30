export interface GridItem {
  id: string
  x: number
  y: number
  width: number
  height: number
  content?: string
  color?: string
  [key: string]: any
}

export interface GridLayoutProps {
  items: GridItem[]
  cellSize?: number
  gridCols?: number
  gridRows?: number
  width?: number
  height?: number
}

export interface DragState {
  isDragging: boolean
  draggedItemId: string | null
  dragStartPos: { x: number; y: number }
  currentPos: { x: number; y: number }
  offset: { x: number; y: number }
}

export interface CollisionResult {
  hasCollision: boolean
  collidedItems: GridItem[]
  suggestedPositions: Map<string, { x: number; y: number }>
}