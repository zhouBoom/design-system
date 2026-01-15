export interface GridItem {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  content?: any;
}

export interface GridLayoutConfig {
  cellWidth: number;
  cellHeight: number;
  columns: number;
  rows: number;
  gap?: number;
}

export interface GridState {
  items: GridItem[];
  draggingItem: GridItem | null;
  dragOffset: { x: number; y: number };
  hoveredCell: { x: number; y: number } | null;
}
