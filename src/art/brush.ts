export type Brush = CanvasRenderingContext2D
export const ink = "#100e20",
  gold = "#ffcf60",
  silver = "#dfedff"
export const team = (side: number) => (side === 1 ? "#27e5dc" : "#ff5b56")
export const trim = (side: number) => (side === 1 ? "#086477" : "#932c4b")
export function line(c: Brush, color: string, weight: number, ...points: number[]) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.lineWidth = weight
  c.strokeStyle = color
  c.stroke()
}
export function shape(c: Brush, fill: string | CanvasGradient, points: number[], edge = 0, color = ink) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.closePath()
  c.fillStyle = fill
  c.fill()
  if (edge) {
    c.strokeStyle = color
    c.lineWidth = edge
    c.stroke()
  }
}
export function oval(c: Brush, x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
  c.fill()
}
export function grad(c: Brush, y1: number, y2: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, y1, 0, y2)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}
export function glow(c: Brush, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + "00")
  oval(c, x, y, r, r, g)
}
export function bar(c: Brush, x: number, y: number, w: number, p: number, color: string, h = 5) {
  c.fillStyle = ink
  c.beginPath()
  c.roundRect(x - w / 2 - 2, y - 2, w + 4, h + 4, 3)
  c.fill()
  c.fillStyle = color
  c.fillRect(x - w / 2, y, w * Math.max(0, p), h)
}
