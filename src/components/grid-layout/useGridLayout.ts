import { reactive, computed } from 'vue';
import type { GridItem, GridLayoutConfig, DragState, CollisionInfo } from './type';

export function useGridLayout(items: () => GridItem[], config: GridLayoutConfig) {
 const dragState = reactive<DragState>({
 isDragging: false,
 itemId: null,
 startX: 0,
 startY: 0,
 startLeft: 0,
 startTop: 0,
 initialX: 0,
 initialY: 0
 });
 const containerStyle = computed(() => {
 return {
 width: config.containerWidth + 'px',
 position: 'relative',
 backgroundImage: `
 linear-gradient(to right, #e0e0e0 1px, transparent 1px),
 linear-gradient(to bottom, #e0e0e0 1px, transparent 1px)
 `,
 backgroundSize: `${(config.containerWidth - config.margin[0] * (config.cols + 1)) / config.cols + config.margin[0]}px ${config.rowHeight + config.margin[1]}px`,
 backgroundPosition: `${config.margin[0]}px ${config.margin[1]}px`
 };
 });
 function getItemStyle(item: GridItem): Record<string, string> {
 const colWidth = (config.containerWidth - config.margin[0] * (config.cols + 1)) / config.cols;
 const left = item.x * colWidth + (item.x + 1) * config.margin[0];
 const top = item.y * config.rowHeight + (item.y + 1) * config.margin[1];
 const width = item.w * colWidth + (item.w - 1) * config.margin[0];
 const height = item.h * config.rowHeight + (item.h - 1) * config.margin[1];
 return {
 position: 'absolute',
 left: left + 'px',
 top: top + 'px',
 width: width + 'px',
 height: height + 'px',
 cursor: dragState.itemId === item.id ? 'grabbing' : 'grab',
 transition: dragState.isDragging ? 'none' : 'left 0.2s ease, top 0.2s ease'
 };
 }
 function snapToGrid(x: number, y: number): {
 newX: number;
 newY: number;
 } {
 const colWidth = (config.containerWidth - config.margin[0] * (config.cols + 1)) / config.cols;
 const newX = Math.max(0, Math.min(config.cols - 1, Math.round(x / colWidth)));
 const newY = Math.max(0, Math.round(y / config.rowHeight));
 return { newX, newY };
 }
 function checkCollision(item: GridItem, otherItems: GridItem[]): CollisionInfo | null {
 for (const other of otherItems) {
 if (!other || !item || other.id === item.id)
 continue;
 if (item.x < other.x + other.w &&
 item.x + item.w > other.x &&
 item.y < other.y + other.h &&
 item.y + item.h > other.y) {
 const overlapX = Math.min(item.x + item.w, other.x + other.w) - Math.max(item.x, other.x);
 const overlapY = Math.min(item.y + other.h, item.y + item.h) - Math.max(item.y, other.y);
 let direction: CollisionInfo['direction'] = 'center';
 if (overlapX < overlapY) {
 direction = item.x < other.x ? 'left' : 'right';
 }
 else {
 direction = item.y < other.y ? 'top' : 'bottom';
 }
 return {
 item: other,
 direction,
 overlap: Math.max(overlapX, overlapY)
 };
 }
 }
 return null;
 }
 function squeezeItems(item: GridItem, allItems: GridItem[], deltaX: number, deltaY: number): GridItem[] {
 const updatedItems = [...allItems];
 const targetIndex = updatedItems.findIndex(i => i && item && i.id === item.id);
 if (targetIndex === -1)
 return updatedItems;
 const targetItem = { ...updatedItems[targetIndex] };
 targetItem.x = Math.max(0, targetItem.x + deltaX);
 targetItem.y = Math.max(0, targetItem.y + deltaY);
 updatedItems[targetIndex] = targetItem;
 let collision = checkCollision(targetItem, updatedItems);
 while (collision) {
 const collidingItem = collision.item;
 const collidingIndex = updatedItems.findIndex(i => i.id === collidingItem.id);
 if (collidingIndex === -1)
 break;
 let squeezeDeltaX = 0;
 let squeezeDeltaY = 0;
 if (collision.direction === 'left') {
 squeezeDeltaX = -(targetItem.w);
 }
 else if (collision.direction === 'right') {
 squeezeDeltaX = targetItem.w;
 }
 else if (collision.direction === 'top') {
 squeezeDeltaY = -(targetItem.h);
 }
 else if (collision.direction === 'bottom') {
 squeezeDeltaY = targetItem.h;
 }
 else {
 squeezeDeltaY = targetItem.h;
 }
 const squeezedItem = { ...updatedItems[collidingIndex] };
 squeezedItem.x = Math.max(0, squeezedItem.x + squeezeDeltaX);
 squeezedItem.y = Math.max(0, squeezedItem.y + squeezeDeltaY);
 updatedItems[collidingIndex] = squeezedItem;
 collision = checkCollision(squeezedItem, updatedItems);
 }
 return updatedItems;
 }
 function fillGaps(updatedItems: GridItem[]): GridItem[] {
 const items = [...updatedItems].filter(i => i != null).sort((a, b) => {
 if (!a || !b) return 0;
 if (a.y !== b.y)
 return a.y - b.y;
 return a.x - b.x;
 });
 for (let i = 0; i < items.length; i++) {
 const item = items[i];
 if (!item) continue;
 let canMoveUp = true;
 let targetY = item.y;
 while (canMoveUp && targetY > 0) {
 targetY--;
 item.y = targetY;
 const collision = checkCollision(item, items.filter((_, idx) => idx !== i));
 if (collision) {
 item.y = targetY + 1;
 canMoveUp = false;
 }
 }
 }
 return items;
 }
 function startDrag(itemId: string, event: MouseEvent | TouchEvent) {
 const item = items().find(i => i && i.id === itemId);
 if (!item)
 return;
 const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
 const clientY = 'touches' in event ? event.touches[0].clientY : event.clientY;
 dragState.isDragging = true;
 dragState.itemId = itemId;
 dragState.startX = clientX;
 dragState.startY = clientY;
 dragState.initialX = item.x;
 dragState.initialY = item.y;
 }
 function handleDrag(event: MouseEvent | TouchEvent): GridItem[] | null {
 if (!dragState.isDragging || !dragState.itemId)
 return null;
 const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
 const clientY = 'touches' in event ? event.touches[0].clientY : event.clientY;
 const deltaX = clientX - dragState.startX;
 const deltaY = clientY - dragState.startY;
 const colWidth = (config.containerWidth - config.margin[0] * (config.cols + 1)) / config.cols;
 const newX = dragState.initialX + Math.round(deltaX / colWidth);
 const newY = dragState.initialY + Math.round(deltaY / config.rowHeight);
 const targetItem = items().find(i => i && i.id === dragState.itemId);
 if (!targetItem)
 return null;
 const updatedItem = { ...targetItem, x: Math.max(0, newX), y: Math.max(0, newY) };
 let updatedItems = items().map(i => i && i.id === dragState.itemId ? updatedItem : i);
 const deltaXFinal = updatedItem.x - targetItem.x;
 const deltaYFinal = updatedItem.y - targetItem.y;
 updatedItems = squeezeItems(updatedItem, updatedItems, deltaXFinal, deltaYFinal);
 updatedItems = fillGaps(updatedItems);
 return updatedItems;
 }
 function endDrag() {
 dragState.isDragging = false;
 dragState.itemId = null;
 }
 return {
 dragState,
 containerStyle,
 getItemStyle,
 snapToGrid,
 checkCollision,
 squeezeItems,
 fillGaps,
 startDrag,
 handleDrag,
 endDrag
 };
}
