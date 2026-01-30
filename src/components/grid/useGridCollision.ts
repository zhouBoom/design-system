import { ref, computed } from 'vue'
import type { GridItem, CollisionResult } from './types'

export function useGridCollision(gridCols: number, gridRows: number) {
  
  const checkCollision = (item1: GridItem, item2: GridItem): boolean => {
    return !(
      item1.x >= item2.x + item2.width ||
      item1.x + item1.width <= item2.x ||
      item1.y >= item2.y + item2.height ||
      item1.y + item1.height <= item2.y
    )
  }
  
  const getCollisions = (item: GridItem, excludeId: string, allItems: GridItem[]): GridItem[] => {
    return allItems.filter(otherItem => 
      otherItem.id !== excludeId && checkCollision(item, otherItem)
    )
  }
  
  const findNearestEmptySpace = (
    item: GridItem, 
    preferredX: number, 
    preferredY: number,
    allItems: GridItem[]
  ): { x: number; y: number } => {
    const maxSearchRadius = Math.max(gridCols, gridRows)
    
    for (let radius = 0; radius < maxSearchRadius; radius++) {
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dy = -radius; dy <= radius; dy++) {
          if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) continue
          
          const testX = preferredX + dx
          const testY = preferredY + dy
          
          if (testX < 0 || testY < 0 || 
              testX + item.width > gridCols || 
              testY + item.height > gridRows) {
            continue
          }
          
          const testItem = { ...item, x: testX, y: testY }
          if (getCollisions(testItem, item.id, allItems).length === 0) {
            return { x: testX, y: testY }
          }
        }
      }
    }
    
    return { x: preferredX, y: preferredY }
  }
  
  const resolveCollisions = (
    draggedItem: GridItem,
    newX: number,
    newY: number,
    allItems: GridItem[]
  ): CollisionResult => {
    const testDraggedItem = { ...draggedItem, x: newX, y: newY }
    const collidedItems = getCollisions(testDraggedItem, draggedItem.id, allItems)
    
    if (collidedItems.length === 0) {
      return {
        hasCollision: false,
        collidedItems: [],
        suggestedPositions: new Map()
      }
    }
    
    const suggestedPositions = new Map<string, { x: number; y: number }>()
    
    const processedItems = new Set<string>()
    const itemsToProcess = [...collidedItems]
    
    while (itemsToProcess.length > 0) {
      const currentItem = itemsToProcess.shift()!
      
      if (processedItems.has(currentItem.id)) continue
      processedItems.add(currentItem.id)
      
      const direction = getPushDirection(draggedItem, currentItem, newX, newY)
      const suggestedPos = calculatePushPosition(currentItem, draggedItem, direction)
      
      const testItem = { ...currentItem, ...suggestedPos }
      const furtherCollisions = getCollisions(testItem, currentItem.id, allItems)
        .filter(item => !processedItems.has(item.id))
      
      if (furtherCollisions.length > 0) {
        itemsToProcess.push(...furtherCollisions)
      }
      
      suggestedPositions.set(currentItem.id, suggestedPos)
    }
    
    return {
      hasCollision: true,
      collidedItems,
      suggestedPositions
    }
  }
  
  const getPushDirection = (
    draggedItem: GridItem,
    targetItem: GridItem,
    draggedX: number,
    draggedY: number
  ): 'horizontal' | 'vertical' | 'both' => {
    const overlapX = Math.min(
      draggedX + draggedItem.width - targetItem.x,
      targetItem.x + targetItem.width - draggedX
    )
    const overlapY = Math.min(
      draggedY + draggedItem.height - targetItem.y,
      targetItem.y + targetItem.height - draggedY
    )
    
    if (overlapX > overlapY) return 'horizontal'
    if (overlapY > overlapX) return 'vertical'
    return 'both'
  }
  
  const calculatePushPosition = (
    targetItem: GridItem,
    draggedItem: GridItem,
    direction: 'horizontal' | 'vertical' | 'both'
  ): { x: number; y: number } => {
    let newX = targetItem.x
    let newY = targetItem.y
    
    switch (direction) {
      case 'horizontal':
        if (targetItem.x < draggedItem.x) {
          newX = Math.max(0, targetItem.x - draggedItem.width)
        } else {
          newX = Math.min(gridCols - targetItem.width, targetItem.x + draggedItem.width)
        }
        break
        
      case 'vertical':
        if (targetItem.y < draggedItem.y) {
          newY = Math.max(0, targetItem.y - draggedItem.height)
        } else {
          newY = Math.min(gridRows - targetItem.height, targetItem.y + draggedItem.height)
        }
        break
        
      case 'both':
        if (targetItem.x < draggedItem.x) {
          newX = Math.max(0, targetItem.x - draggedItem.width)
        } else {
          newX = Math.min(gridCols - targetItem.width, targetItem.x + draggedItem.width)
        }
        
        if (targetItem.y < draggedItem.y) {
          newY = Math.max(0, targetItem.y - draggedItem.height)
        } else {
          newY = Math.min(gridRows - targetItem.height, targetItem.y + draggedItem.height)
        }
        break
    }
    
    return { x: newX, y: newY }
  }
  
  return {
    checkCollision,
    getCollisions,
    findNearestEmptySpace,
    resolveCollisions
  }
}