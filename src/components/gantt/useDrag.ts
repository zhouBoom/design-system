import { ref } from 'vue';
import type { SnapConfig } from './type';
export function useDrag(snapConfig: SnapConfig = { enabled: true, interval: 86400000 }) {
 const isDragging = ref(false);
 const currentTaskId = ref<string | null>(null);
 const startX = ref(0);
 const deltaX = ref(0);
 let onMoveCallback: ((deltaX: number, snappedDeltaX: number) => void) | null = null;
 let onEndCallback: (() => void) | null = null;
 function snapValue(value: number): number {
 if (!snapConfig.enabled)
 return value;
 const interval = snapConfig.interval;
 return Math.round(value / interval) * interval;
 }
 function start(taskId: string, event: MouseEvent | TouchEvent, onMove: (deltaX: number, snappedDeltaX: number) => void, onEnd: () => void) {
 isDragging.value = true;
 currentTaskId.value = taskId;
 startX.value = event instanceof MouseEvent ? event.clientX : event.touches[0].clientX;
 deltaX.value = 0;
 onMoveCallback = onMove;
 onEndCallback = onEnd;
 document.addEventListener('mousemove', handleMove);
 document.addEventListener('touchmove', handleMove);
 document.addEventListener('mouseup', handleEnd);
 document.addEventListener('touchend', handleEnd);
 }
 function handleMove(event: MouseEvent | TouchEvent) {
 if (!isDragging.value || !onMoveCallback)
 return;
 const clientX = event instanceof MouseEvent ? event.clientX : event.touches[0].clientX;
 deltaX.value = clientX - startX.value;
 const snappedDelta = snapValue(deltaX.value);
 onMoveCallback(deltaX.value, snappedDelta);
 }
 function handleEnd() {
 if (!isDragging.value)
 return;
 isDragging.value = false;
 currentTaskId.value = null;
 document.removeEventListener('mousemove', handleMove);
 document.removeEventListener('touchmove', handleMove);
 document.removeEventListener('mouseup', handleEnd);
 document.removeEventListener('touchend', handleEnd);
 if (onEndCallback) {
 onEndCallback();
 onEndCallback = null;
 onMoveCallback = null;
 }
 }
 function updateSnapConfig(config: Partial<SnapConfig>) {
 snapConfig = { ...snapConfig, ...config };
 }
 return {
 isDragging,
 currentTaskId,
 deltaX,
 start,
 updateSnapConfig
 };
}
