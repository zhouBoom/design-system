import { ref, computed } from 'vue'
import type { GridItem } from './types'

export function useGridSnap(gridCols: number, gridRows: number) {
  
  const snapToGrid = (position: number, cellSize: number): number => {
    return Math.round(position / cellSize)
  }
  
  const findEmptySpace = (
    width: number, 
    height: number, 
    preferredX: number = 0, 
    preferredY: number = 0,
    excludeId: string,
    allItems: GridItem[]
  ): { x: number; y: number } => {
    for (let y = preferredY; y < gridRows - height + 1; y++) {
      for (let x = preferredX; x < gridCols - width + 1; x++) {
        const testItem: GridItem = {
          id: 'test',
          x,
          y,
          width,
          height
        }
        
        if (!isOccupied(testItem, excludeId, allItems)) {
          return { x, y }
        }
      }
    }
    
    for (let y = 0; y < gridRows - height + 1; y++) {
      for (let x = 0; x < gridCols - width + 1; x++) {
        const testItem: GridItem = {
          id: 'test',
          x,
          y,
          width,
          height
        }
        
        if (!isOccupied(testItem, excludeId, allItems)) {
          return { x, y }
        }
      }
    }
    
    return { x: 0, y: 0 }
  }
  
  const isOccupied = (testItem: GridItem, excludeId: string, allItems: GridItem[]): boolean => {
    return allItems.some(item => {
      if (excludeId && item.id === excludeId) return false
      
      return !(
        testItem.x >= item.x + item.width ||
        testItem.x + testItem.width <= item.x ||
        testItem.y >= item.y + item.height ||
        testItem.y + testItem.height <= item.y
      )
    })
  }
  
  const snapUpwards = (updatedItems: GridItem[]): GridItem[] => {
    const result = [...updatedItems]
    const sortedItems = result.sort((a, b) => a.y - b.y)
    
    for (const item of sortedItems) {
      let targetY = item.y  // 默认保持在当前位置
      
      // 只有当项目上方有空位时才向上移动
      for (let y = item.y - 1; y >= 0; y--) {
        let canMoveToY = true
        
        for (const otherItem of result) {
          if (otherItem.id === item.id) continue
          
          const horizontalOverlap = item.x < otherItem.x + otherItem.width && 
                                   item.x + item.width > otherItem.x
          
          if (horizontalOverlap && y >= otherItem.y && y < otherItem.y + otherItem.height) {
            canMoveToY = false
            break
          }
        }
        
        if (canMoveToY) {
          targetY = y
        } else {
          break
        }
      }
      
      if (targetY < item.y) {
        const itemIndex = result.findIndex(i => i.id === item.id)
        result[itemIndex] = { ...item, y: targetY }
      }
    }
    
    return result
  }
  
  const compressGrid = (updatedItems: GridItem[]): GridItem[] => {
    let result = snapUpwards(updatedItems)
    
    let changed = true
    while (changed) {
      changed = false
      const previousResult = [...result]
      
      result = snapLeft(result)
      
      if (JSON.stringify(previousResult) !== JSON.stringify(result)) {
        changed = true
      }
    }
    
    return result
  }
  
  const snapLeft = (updatedItems: GridItem[]): GridItem[] => {
    const result = [...updatedItems]
    const sortedItems = result.sort((a, b) => a.x - b.x)
    
    for (const item of sortedItems) {
      let targetX = 0
      
      for (let x = 0; x < item.x; x++) {
        let canMoveToX = true
        
        for (const otherItem of result) {
          if (otherItem.id === item.id) continue
          
          const verticalOverlap = item.y < otherItem.y + otherItem.height && 
                                 item.y + item.height > otherItem.y
          
          if (verticalOverlap && x >= otherItem.x && x < otherItem.x + otherItem.width) {
            canMoveToX = false
            break
          }
        }
        
        if (canMoveToX) {
          targetX = x
        } else {
          break
        }
      }
      
      if (targetX < item.x) {
        const itemIndex = result.findIndex(i => i.id === item.id)
        result[itemIndex] = { ...item, x: targetX }
      }
    }
    
    return result
  }
  
  return {
    snapToGrid,
    findEmptySpace,
    isOccupied,
    snapUpwards,
    compressGrid,
    snapLeft
  }
}