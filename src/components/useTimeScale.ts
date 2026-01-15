import { ref, computed, Ref, ComputedRef } from 'vue';

export type TimeUnit = 'day' | 'hour' | 'minute';

interface TimeScaleConfig {
  unit: TimeUnit;
  pixelsPerUnit: number;
  snapToGrid: boolean;
  startTime: Date;
}

interface TaskPosition {
  left: number;
  width: number;
}

const useTimeScale = (config: Ref<TimeScaleConfig> | ComputedRef<TimeScaleConfig>) => {
  const getUnitMilliseconds = (unit: TimeUnit): number => {
    switch (unit) {
      case 'day':
        return 24 * 60 * 60 * 1000;
      case 'hour':
        return 60 * 60 * 1000;
      case 'minute':
        return 60 * 1000;
      default:
        return 24 * 60 * 60 * 1000;
    }
  };

  const timeToPixels = (time: Date): number => {
    if (!config.value.startTime || !time) return 0;
    const diff = time.getTime() - config.value.startTime.getTime();
    const unitMs = getUnitMilliseconds(config.value.unit);
    return (diff / unitMs) * config.value.pixelsPerUnit;
  };

  const pixelsToTime = (pixels: number): Date => {
    if (!config.value.startTime) return new Date();
    const unitMs = getUnitMilliseconds(config.value.unit);
    const diffMs = (pixels / config.value.pixelsPerUnit) * unitMs;
    return new Date(config.value.startTime.getTime() + diffMs);
  };

  const calculateTaskPosition = (startTime: Date, endTime: Date): TaskPosition => {
    const left = timeToPixels(startTime);
    const width = timeToPixels(endTime) - left;
    return { left, width };
  };

  const snapToGrid = (time: Date): Date => {
    if (!config.value.snapToGrid || !config.value.startTime) return time;

    const unitMs = getUnitMilliseconds(config.value.unit);
    const timeMs = time.getTime();
    const startMs = config.value.startTime.getTime();
    
    const diff = timeMs - startMs;
    const unitCount = Math.round(diff / unitMs);
    
    return new Date(startMs + unitCount * unitMs);
  };

  const snapPixelsToGrid = (pixels: number): number => {
    if (!config.value.snapToGrid) return pixels;

    const unitPixels = config.value.pixelsPerUnit;
    const snappedPixels = Math.round(pixels / unitPixels) * unitPixels;
    
    return snappedPixels;
  };

  const getGridLines = (viewportWidth: number, scrollLeft: number, taskRange?: { minTime: Date; maxTime: Date }): Array<{ position: number; time: Date }> => {
    const unitMs = getUnitMilliseconds(config.value.unit);
    const unitPixels = config.value.pixelsPerUnit;
    
    let startPixel = Math.floor(scrollLeft / unitPixels) * unitPixels;
    let endPixel = startPixel + viewportWidth + unitPixels;
    
    if (taskRange) {
      const minPixel = timeToPixels(taskRange.minTime);
      const maxPixel = timeToPixels(taskRange.maxTime);
      startPixel = Math.max(startPixel, Math.floor(minPixel / unitPixels) * unitPixels - unitPixels);
      endPixel = Math.min(endPixel, Math.ceil(maxPixel / unitPixels) * unitPixels + unitPixels);
    }
    
    const lines: Array<{ position: number; time: Date }> = [];
    
    for (let pixel = startPixel; pixel <= endPixel; pixel += unitPixels) {
      const time = pixelsToTime(pixel);
      lines.push({ position: pixel - scrollLeft, time });
    }
    
    return lines;
  };

  const formatTimeLabel = (time: Date): string => {
    switch (config.value.unit) {
      case 'day':
        return `${time.getMonth() + 1}/${time.getDate()}`;
      case 'hour':
        return `${time.getHours()}:00`;
      case 'minute':
        return `${time.getHours()}:${String(time.getMinutes()).padStart(2, '0')}`;
      default:
        return `${time.getMonth() + 1}/${time.getDate()}`;
    }
  };

  const getTotalWidth = (endTime: Date): number => {
    return timeToPixels(endTime);
  };

  return {
    timeToPixels,
    pixelsToTime,
    calculateTaskPosition,
    snapToGrid,
    snapPixelsToGrid,
    getGridLines,
    formatTimeLabel,
    getTotalWidth
  };
};

export default useTimeScale;
