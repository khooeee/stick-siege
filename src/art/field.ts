import { type Fighter, width } from "../game/army.ts"
import type { Battle } from "../game/battle.ts"
import { team, line, oval, gold } from "./brush.ts"
import { figure, scaleOf } from "./figure.ts"
import { Effects, type Locations } from "./effects.ts"
import { terrain, fortress } from "./terrain.ts"

export class Field {
  canvas: HTMLCanvasElement
  ground = document.createElement("canvas")
  camera = 0
  zoom = 1
  horizon = 0
  span = width
  free = false
  positions: Locations = new Map()
  effects = new Effects()
  reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
  constructor(canvas: HTMLCanvasElement, stage: number) {
    this.canvas = canvas
    this.ground.width = width
    this.ground.height = 1200
    const g = this.ground.getContext("2d")!
    g.translate(0, 110)
    terrain(g, stage)
  }
  pan(x: number) {
    this.free = true
    this.camera = Math.max(0, Math.min(width - this.span, x))
  }
  world(clientX: number) {
    return Math.min(
      width - 75,
      Math.max(75, (clientX - this.canvas.getBoundingClientRect().left) / this.zoom + this.camera),
    )
  }
  tap(b: Battle, clientX: number, clientY: number) {
    const x = this.world(clientX)
    const y = (clientY - this.canvas.getBoundingClientRect().top - this.horizon) / this.zoom
    const control = b.control
    let best = Infinity
    let hit: Fighter | undefined
    for (const [u, p] of this.positions) {
      if (u.kind === "Miner" && u.side === 1) continue
      const s = scaleOf(u)
      const d = Math.hypot(x - p.x, (y - p.y + 35 * s) * 0.65) / s
      if (d < best && d < 35) {
        best = d
        hit = u
      }
    }
    if (hit?.side === 1) {
      b.control = { unit: control.unit === hit ? undefined : hit, direction: 0 }
      this.free = false
    } else if (control.unit) {
      control.focus = hit ?? (Math.abs(x - b.red.castle.x) < 90 ? b.red.castle : undefined)
      control.goal = control.focus ? undefined : x
      this.free = false
    }
  }
  layout(units: Fighter[]) {
    const positions: Locations = new Map()
    for (const side of [1, -1]) {
      const edge = [0, 0, 0, 0, 0].map(() => (side === 1 ? width + 100 : -100))
      const troops = units.filter((u) => u.side === side).sort((a, b) => side * (b.x - a.x))
      for (const u of troops) {
        const lane = u.lane + 2
        const center = u.x + u.lane * 7
        const x = center - side * Math.min(90, Math.max(0, (center - edge[lane]) * side))
        edge[lane] = x - side * 30 * scaleOf(u)
        positions.set(u, { x, y: u.lane * 16 + Math.sin(u.id * 3) * 5 })
      }
    }
    this.positions = positions
  }
  draw(b: Battle, delta: number) {
    const canvas = this.canvas,
      c = canvas.getContext("2d")!
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
    }
    const bounds = document.getElementById("bounds")!.getBoundingClientRect()
    this.zoom = Math.max(w / width, Math.min(bounds.height / 435, Math.max(w / 1270, Math.min(0.77, w / 610))))
    this.horizon = bounds.bottom - 92 * this.zoom
    this.span = w / this.zoom
    const hero = b.control.unit
    const front = Math.max(350, ...b.blue.units.map((u) => u.x))
    if (!this.free) {
      const target = hero?.x ?? front
      const goal = Math.min(width - this.span, Math.max(0, target - this.span * 0.47))
      this.camera += (goal - this.camera) * (1 - Math.exp(-delta * 5))
    }
    this.camera = Math.max(0, Math.min(width - this.span, this.camera))
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
    c.clearRect(0, 0, w, h)
    c.lineJoin = c.lineCap = "round"
    const t = b.elapsed
    const shake = !this.reducedMotion.matches && t - this.effects.lastShake < 0.16 ? Math.sin(t * 90) * 3 : 0
    c.translate(-this.camera * this.zoom, this.horizon + shake)
    c.scale(this.zoom, this.zoom)
    c.drawImage(this.ground, 0, -110)
    for (const a of [b.blue, b.red]) fortress(c, a.castle, t)
    const units = b.blue.units.concat(b.red.units)
    this.layout(units)
    if (hero && b.control.goal !== undefined) {
      const x = b.control.goal
      line(c, gold, 3, x, 0, x, -42)
      line(c, gold, 7, x, -38, x + 13, -34, x, -30)
    }
    if (hero && b.control.focus && b.control.focus.hp > 0) {
      const p = b.control.focus
      oval(c, p.x, 2, 31, 7, team(-1) + "90")
    }
    for (const u of units.sort((a, b) => a.lane - b.lane)) {
      const { x, y } = this.positions.get(u)!
      if (x < this.camera - 120 || x > this.camera + this.span + 120) continue
      c.save()
      c.translate(x, y)
      figure(c, u, t, u === hero)
      c.restore()
    }
    this.effects.draw(c, t, b.shots, this.positions)
    for (let i = 0; i < 72; i++) {
      const snow = b.stage === 1
      const x = (width + i * 453.7 + Math.sin(i + t * 0.5) * 32) % width
      const y = 120 - ((i * 17 + t * (snow ? -48 : 13) + 1e6) % 650)
      const opacity = 0.52 + 0.44 * Math.cos(i + t * 2)
      c.globalAlpha = opacity
      oval(c, x, y, 1 + (i % 2), 1 + (i % 2), snow ? "#ffffff" : "#ffdf93")
    }
    c.globalAlpha = 1
  }
}
