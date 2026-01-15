import type { TimeScaleConfig, PositionInfo } from './type'

export interface TimeScale {
 totalWidth: number
 dateToX: (date: Date) => number
 xToDate: (x: number) => Date
 getPosition: (taskStart: Date, taskEnd: Date) => PositionInfo
 getDateRangeForView: (visibleWidth: number, scrollLeft: number) => { start: Date; end: Date }
 generateTimeCells: () => Array<{ date: Date; x: number; label: string }>
}

export function useTimeScale(config: TimeScaleConfig): TimeScale {
 const { startDate, endDate, cellWidth, cellHeight } = config
 const totalMs = endDate.getTime() - startDate.getTime()
 const totalDays = totalMs / (1000 * 60 * 60 * 24)
 const totalWidth = totalDays * cellWidth
 function dateToX(date: Date): number {
 const ms = date.getTime() - startDate.getTime()
 const days = ms / (1000 * 60 * 60 * 24)
 return days * cellWidth
 }
 function xToDate(x: number): Date {
 const days = x / cellWidth
 const ms = days * 1000 * 60 * 60 * 24
 return new Date(startDate.getTime() + ms)
 }
 function getPosition(taskStart: Date, taskEnd: Date): PositionInfo {
 const left = dateToX(taskStart)
 const width = dateToX(taskEnd) - left
 return { left, width }
 }
 function getDateRangeForView(visibleWidth: number, scrollLeft: number): {
 start: Date
 end: Date
 } {
 const startX = scrollLeft
 const endX = scrollLeft + visibleWidth
 return {
 start: xToDate(startX),
 end: xToDate(endX)
 }
 }
 function generateTimeCells(): Array<{
 date: Date
 x: number
 label: string
 }> {
 const cells = []
 const current = new Date(startDate)
 current.setHours(0, 0, 0, 0)
 while (current <= endDate) {
 const x = dateToX(current)
 const label = `${current.getMonth() + 1}/${current.getDate()}`
 cells.push({ date: new Date(current), x, label })
 current.setDate(current.getDate() + 1)
 }
 return cells
 }
 return {
 totalWidth,
 dateToX,
 xToDate,
 getPosition,
 getDateRangeForView,
 generateTimeCells
 }
}
