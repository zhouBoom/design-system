import { ref, computed } from 'vue';
import type { GridItem, GridLayoutConfig } from './types';

export function useGridLayout(config: GridLayoutConfig) {
  const items = ref<GridItem[]>([]);
  const draggingItem = ref<GridItem | null>(null);
  const dragOffset = ref({ x: 0, y: 0 });
  const hoveredCell = ref<{ x: number; y: number } | null>(null);

  const { cellWidth, cellHeight, columns, rows, gap = 0 } = config;

  const totalWidth = computed(() => columns * cellWidth + (columns - 1) * gap);
  const totalHeight = computed(() => rows * cellHeight + (rows - 1) * gap);

  const snapToGrid = (x: number, y: number) => {
    const gridX = Math.round(x / (cellWidth + gap));
    const gridY = Math.round(y / (cellHeight + gap));
    return {
      x: Math.max(0, Math.min(gridX, columns - 1)),
      y: Math.max(0, Math.min(gridY, rows - 1))
    };
  };

  const checkCollision = (item: GridItem, otherItems: GridItem[], excludeId?: string): boolean => {
    for (const other of otherItems) {
      if (other.id === excludeId) continue;

      const itemRight = item.x + item.width;
      const itemBottom = item.y + item.height;
      const otherRight = other.x + other.width;
      const otherBottom = other.y + other.height;

      if (item.x < otherRight &&
          itemRight > other.x &&
          item.y < otherBottom &&
          itemBottom > other.y) {
        return true;
      }
    }
    return false;
  };

  const findCollidingItems = (item: GridItem, otherItems: GridItem[], excludeId?: string): GridItem[] => {
    const colliding: GridItem[] = [];
    for (const other of otherItems) {
      if (other.id === excludeId) continue;

      const itemRight = item.x + item.width;
      const itemBottom = item.y + item.height;
      const otherRight = other.x + other.width;
      const otherBottom = other.y + other.height;

      if (item.x < otherRight &&
          itemRight > other.x &&
          item.y < otherBottom &&
          itemBottom > other.y) {
        colliding.push(other);
      }
    }
    return colliding;
  };

  const pushItemDown = (item: GridItem, pushY: number): GridItem => {
    return {
      ...item,
      y: item.y + pushY
    };
  };

  const resolveCollisions = (item: GridItem, allItems: GridItem[]): GridItem[] => {
    const result = [...allItems];
    const itemIndex = result.findIndex(i => i.id === item.id);
    if (itemIndex !== -1) {
      result[itemIndex] = item;
    } else {
      result.push(item);
    }

    let changed = true;
    let iterations = 0;
    const maxIterations = 100;

    while (changed && iterations < maxIterations) {
      changed = false;
      iterations++;

      for (let i = 0; i < result.length; i++) {
        const currentItem = result[i];
        const colliding = findCollidingItems(currentItem, result, currentItem.id);

        if (colliding.length > 0) {
          for (const collider of colliding) {
            const colliderIndex = result.findIndex(i => i.id === collider.id);
            if (colliderIndex === -1) continue;

            const colliderItem = result[colliderIndex];

            const currentItemRight = currentItem.x + currentItem.width;
            const currentItemBottom = currentItem.y + currentItem.height;
            const colliderRight = colliderItem.x + colliderItem.width;
            const colliderBottom = colliderItem.y + colliderItem.height;

            let pushY = 0;
            let pushX = 0;

            if (currentItem.y >= colliderItem.y) {
              const overlapY = currentItem.y - colliderItem.y + currentItem.height;
              const spaceBelow = rows - colliderItem.y - colliderItem.height;
              if (spaceBelow >= overlapY) {
                pushY = overlapY;
              } else {
                const overlapX = currentItem.x - colliderItem.x + currentItem.width;
                const spaceRight = columns - colliderItem.x - colliderItem.width;
                if (spaceRight >= overlapX) {
                  pushX = overlapX;
                } else {
                  const spaceLeft = colliderItem.x;
                  if (spaceLeft >= overlapX) {
                    pushX = -overlapX;
                  } else {
                    pushY = overlapY;
                  }
                }
              }
            } else {
              const overlapX = currentItem.x - colliderItem.x + currentItem.width;
              const spaceRight = columns - colliderItem.x - colliderItem.width;
              if (spaceRight >= overlapX) {
                pushX = overlapX;
              } else {
                const overlapY = currentItem.y - colliderItem.y + currentItem.height;
                const spaceBelow = rows - colliderItem.y - colliderItem.height;
                if (spaceBelow >= overlapY) {
                  pushY = overlapY;
                } else {
                  const spaceLeft = colliderItem.x;
                  if (spaceLeft >= overlapX) {
                    pushX = -overlapX;
                  } else {
                    pushY = overlapY;
                  }
                }
              }
            }

            if (pushY > 0 || pushX !== 0) {
              result[colliderIndex] = {
                ...colliderItem,
                x: colliderItem.x + pushX,
                y: colliderItem.y + pushY
              };
              changed = true;
            }
          }
        }
      }
    }

    return result;
  };

  const autoFloatUp = (allItems: GridItem[]): GridItem[] => {
    const result = [...allItems];
    let changed = true;
    let iterations = 0;
    const maxIterations = 100;

    while (changed && iterations < maxIterations) {
      changed = false;
      iterations++;

      const sortedItems = result.map((item, index) => ({ item, index }))
        .sort((a, b) => b.item.y - a.item.y || a.index - b.index);

      for (const { item, index } of sortedItems) {
        if (item.y > 0) {
          const canMoveUp = !checkCollision(
            { ...item, y: item.y - 1 },
            result,
            item.id
          );

          if (canMoveUp) {
            const originalIndex = result.findIndex(i => i.id === item.id);
            if (originalIndex !== -1) {
              result[originalIndex] = { ...item, y: item.y - 1 };
              changed = true;
            }
          }
        }
      }
    }

    return result;
  };

  const addItem = (item: GridItem) => {
    const newItem = {
      ...item,
      x: Math.min(item.x, columns - item.width),
      y: Math.min(item.y, rows - item.height)
    };

    let updatedItems = [...items.value, newItem];
    updatedItems = resolveCollisions(newItem, updatedItems);
    updatedItems = autoFloatUp(updatedItems);
    items.value = updatedItems;
  };

  const updateItem = (item: GridItem) => {
    const index = items.value.findIndex(i => i.id === item.id);
    if (index !== -1) {
      const updatedItem = {
        ...item,
        x: Math.max(0, Math.min(item.x, columns - item.width)),
        y: Math.max(0, Math.min(item.y, rows - item.height))
      };
      let updatedItems = [...items.value];
      updatedItems[index] = updatedItem;
      updatedItems = resolveCollisions(updatedItem, updatedItems);
      updatedItems = autoFloatUp(updatedItems);
      items.value = updatedItems;
    }
  };

  const removeItem = (itemId: string) => {
    items.value = items.value.filter(i => i.id !== itemId);
    items.value = autoFloatUp(items.value);
  };

  const startDrag = (item: GridItem, offsetX: number, offsetY: number) => {
    draggingItem.value = { ...item };
    dragOffset.value = { x: offsetX, y: offsetY };
  };

  const onDrag = (clientX: number, clientY: number, containerRect: DOMRect) => {
    if (!draggingItem.value) return;

    const x = clientX - containerRect.left - dragOffset.value.x;
    const y = clientY - containerRect.top - dragOffset.value.y;

    const snapped = snapToGrid(x, y);
    hoveredCell.value = snapped;

    draggingItem.value = {
      ...draggingItem.value,
      x: snapped.x,
      y: snapped.y
    };
  };

  const endDrag = () => {
    if (!draggingItem.value) return;

    const index = items.value.findIndex(i => i.id === draggingItem.value!.id);
    if (index !== -1) {
      let updatedItems = [...items.value];
      updatedItems[index] = draggingItem.value;
      updatedItems = resolveCollisions(draggingItem.value, updatedItems);
      updatedItems = autoFloatUp(updatedItems);
      items.value = updatedItems;
    }

    draggingItem.value = null;
    hoveredCell.value = null;
  };

  return {
    items,
    draggingItem,
    hoveredCell,
    totalWidth,
    totalHeight,
    addItem,
    updateItem,
    removeItem,
    startDrag,
    onDrag,
    endDrag,
    snapToGrid,
    checkCollision,
    autoFloatUp
  };
}
