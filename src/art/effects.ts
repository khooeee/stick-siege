import type { Effect, Shot } from "../game/combat.ts"
import type { Fighter, Target } from "../game/army.ts"
import { gold, line, oval, glow, shape, type Brush, ink } from "./brush.ts"
import { scaleOf } from "./figure.ts"

const colors = {
  mine: gold,
  fall: "#ffedab",
  rise: "#d0abff",
  arrow: "#ffdf9a",
  slash: "#ffeaba",
  lightning: "#93ecff",
  lava: "#ff733e",
  vampire: "#ff4f80",
  soul: "#d889ff",
  smash: "#ffc379",
}

export type Locations = Map<Fighter, { x: number; y: number }>
function point(t: Target, map: Locations) {
  if (!("kind" in t)) return { x: t.x, y: -80 }
  const p = map.get(t) ?? { x: t.x, y: t.lane * 15 }
  return { x: p.x, y: p.y - 36 * scaleOf(t) }
}
export class Effects {
  events: { args: Parameters<Effect>; start: number }[] = []
  lastShake = -2
  add(time: number, ...args: Parameters<Effect>) {
    this.events.push({ args, start: time })
    if (args[0] === "smash") this.lastShake = time
  }
  draw(c: Brush, t: number, shots: Shot[], map: Locations) {
    for (const shot of shots) {
      if (shot.spell !== "arrow") continue
      const p = 1 - shot.time / shot.duration
      const end = point(shot.victims[0], map)
      const start = point(shot.from, map)
      const dx = end.x - shot.x,
        dy = end.y - start.y
      c.save()
      c.translate(shot.x + dx * p, start.y + dy * p - 105 * p * (1 - p))
      c.rotate(Math.atan2(dy - 105 * (1 - 2 * p), dx))
      line(c, ink, 2.5, -22, 0, 0, 0)
      shape(c, gold, [-4, -3, 4, 0, -4, 3], 1)
      c.restore()
    }
    this.events = this.events.filter((e) => t - e.start < 0.75)
    let count = 0
    for (const {
      args: [type, target, source, amount],
      start,
    } of this.events) {
      const { x, y } = point(target, map)
      const p = (t - start) / 0.75
      const color = colors[type]
      c.save()
      c.globalAlpha = 1 - p
      if (source && p < 0.37) {
        const src = point(source, map)
        const side = source.facing
        if (type === "slash" || type === "smash") {
          c.strokeStyle = color
          c.lineWidth = 4
          c.beginPath()
          c.arc(src.x, src.y, type === "slash" ? 39 : 68, side === 1 ? -1 : 2, side === 1 ? 1 : 4)
          c.stroke()
        } else if (type !== "arrow") {
          const pts = [src.x + side * 25, src.y - 41]
          for (let i = 1; i < 8; i++) {
            pts.push(
              src.x + side * 25 + ((x - src.x - side * 25) * i) / 8,
              src.y -
                41 +
                ((y - src.y + 41) * i) / 8 +
                Math.cos(i * 52 + start) * (type === "lightning" ? 14 : 4),
            )
          }
          line(c, color, 5, ...pts, x, y)
          line(c, "#fff7db", 1.5, ...pts, x, y)
        }
        glow(c, x, y, 28, color + "af")
      }
      if (type === "lava") {
        glow(c, x, y + 24, 38, "#ff6c23ad")
        for (let i = -1; i <= 1; i++) {
          const h = (1 - p) * (i === 0 ? 63 : 42)
          const base = x + i * 12
          shape(c, "#ff6c23", [base - 8, y + 28, base + 5, y + 28 - h, base + 8, y + 28])
          shape(c, "#ffdf75", [base - 5, y + 28, base + 3, y + 28 - h * 0.66, base + 5, y + 28])
        }
      }
      if (source && (type === "vampire" || type === "soul")) {
        const src = point(source, map)
        const heartX = x + (src.x - x) * p
        const heartY = y + (src.y - y) * p - Math.sin(p * Math.PI) * 64
        glow(c, heartX, heartY, 17, color + "c0")
        oval(c, heartX, heartY, 4, 4, "#fff6bb")
      }
      for (let i = 0; i < (type === "fall" ? 16 : 6); i++) {
        const r = (((i * 7) % 9) + 3) * p * 5
        const fy = y + Math.cos(i * 8) * r + 22 * p * p - (type === "rise" ? 60 * p : 0)
        oval(c, x + Math.sin(i * 8) * r, fy, 2, 2, color)
      }
      if (type === "mine" || (amount && count++ < 12)) {
        c.font = "17px Lilita, sans-serif"
        c.textAlign = "center"
        c.strokeStyle = ink
        c.lineWidth = 3
        c.fillStyle = color
        const label = type === "mine" ? "+40" : String(amount)
        c.strokeText(label, x, y - 40 - 42 * p)
        c.fillText(label, x, y - 40 - 42 * p)
      }
      c.restore()
    }
  }
}
