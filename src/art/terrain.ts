import { width, type Castle } from "../game/army.ts"
import { glow, gold, grad, ink, line, oval, shape, team, trim, type Brush } from "./brush.ts"

const rock = "#302340"
function random(n: number) {
  const value = Math.sin(n * 94.3) * 4327
  return value - Math.floor(value)
}

export function terrain(c: Brush, stage: number) {
  const grass = ["#563a61", "#646391", "#395065", "#7e4351", "#473869"][stage]
  c.fillStyle = grad(c, -90, 80, grass, "#b58a91", "#b9939d", "#715278", rock)
  c.fillRect(0, -74, width, 180)
  c.fillStyle = grad(c, 70, 250, rock, "#140f25", "#0c0d1d")
  c.fillRect(0, 76, width, 900)
  for (let i = 0; i < width; i += 4) {
    const r = random(i)
    shape(c, grass, [i, -66, i - r * 7, -74 - r * 16, i + 6, -69])
    const x = random(i + 5) * width
    const y = random(i + 3) * 112 - 60
    oval(c, x, y, 2 + r * 10, 1 + r, "#5b375930")
    line(c, "#ffd5b94a", 1, x - 5, y + 2, x + 2, y + 2)
    const h = 54 + r * 27
    shape(c, rock, [i, 81, i + r * 10, h - r * 17, i + 6, h + 5, i + 13, h - 11, i + 9, 86])
    if (i % 24 === 0) {
      const d = 50 + random(i + 7) * 70
      shape(c, "#211932", [i, 78, i + 17, 68, i + 31, 90, i + 21, 80 + d, i + 14, 84 + d])
      shape(c, "#382848", [i, 77, i + 8, 74, i + 12, 116])
    }
  }
  for (const x of [310, width - 310]) {
    for (let i = 0; i < 17; i++) {
      const start = x + random(i + 3) * 95 - 48
      const h = (55 - Math.abs(start - x) * 0.67) * (0.5 + random(i) * 0.7)
      const y = -23 + random(i + 5) * 24
      shape(
        c,
        "#795054",
        [start - 22, y, start - 12, y - h, start + 8, y - h - 7, start + 22, y - 5, start + 11, y + 4],
        2,
        rock,
      )
      shape(c, "#a57968", [start - 22, y, start - 12, y - h, start + 1, y - h + 3, start - 8, y - 5])
      shape(c, "#e58620", [start - 7, y - 4, start - 5, y - h, start + 7, y - h - 9, start + 11, y - 12], 1, rock)
      shape(c, gold, [start - 6, y - 3, start - 4, y - h, start + 6, y - h - 8, start + 5, y - h + 6])
      line(c, "#fffaa4", 2, start - 6, y - h, start + 5, y - h - 7)
    }
    glow(c, x, -36, 70, "#ffdc5d44")
  }
}
function tower(c: Brush, x: number, y: number, w: number, h: number, side: number) {
  const dark = trim(side)
  c.save()
  c.translate(x, y)
  c.fillStyle = grad(c, -h, 0, "#897597", "#615373", "#352742")
  c.fillRect(-w, -h, w * 2, h)
  c.fillStyle = "#2b1e4070"
  c.fillRect(-w, -h, w * 0.65, h)
  for (let i = 0; i < h; i += 13) {
    line(c, "#18132b47", 1, -w, -i, w, -i)
    for (let j = -w + (i % 2) * 12; j < w; j += 24) line(c, "#18132b47", 1, j, -i, j, -i - 12)
  }
  line(c, ink, 3, -w, 0, -w, -h, w, -h, w, 0)
  line(c, ink, 10, -w - 3, -h, w + 3, -h)
  line(c, "#a78391", 5, -w - 4, -h - 2, w + 4, -h - 2)
  shape(c, dark, [-w - 9, -h - 6, 0, -h - 77, w + 9, -h - 6], 3)
  shape(c, team(side), [0, -h - 75, w + 8, -h - 7, 6, -h - 7])
  line(c, gold, 2, -w - 8, -h - 7, w + 8, -h - 7)
  oval(c, 0, -h - 76, 4, 5, gold)
  for (const d of [-1, 1]) {
    const v = d * w * 0.39
    line(c, ink, 10, v, -h + 20, v, -h + 35)
    line(c, gold, 5, v, -h + 20, v, -h + 34)
    glow(c, v, -h + 28, 19, "#ff9d3f77")
  }
  c.restore()
}

export function fortress(c: Brush, castle: Castle, t: number) {
  const { side, x } = castle
  const color = team(side)
  c.save()
  c.translate(x, -14)
  c.scale(side, 1)
  oval(c, 0, 6, 110, 15, "#21153388")
  tower(c, -15, -58, 34, 119, side)
  tower(c, -69, -5, 23, 100, side)
  tower(c, 56, -5, 25, 106, side)
  shape(
    c,
    "#594766",
    [-51, 5, -51, -88, -34, -88, -34, -76, -13, -76, -13, -88, 9, -88, 9, -76, 24, -76, 24, -88, 43, -88, 43, 5],
    3,
  )
  line(c, "#baa0a0", 5, -49, -65, 42, -65)
  line(c, ink, 49, -4, -35, -4, 0)
  for (let i = -18; i <= 18; i += 8) line(c, "#34223a", 6, i - 4, -38, i - 4, 3)
  line(c, gold, 3, -22, -26, 14, -26)
  for (const v of [-40, 32]) {
    line(c, ink, 5, v, -28, v, -42)
    glow(c, v, -48, 35, "#ff8825bb")
    oval(c, v, -47, 5, 8 + 2 * Math.sin(t * 12), gold)
    oval(c, v, -46, 3, 6, "#fff7c5")
  }
  line(c, ink, 4, -15, -246, -15, -308)
  const v = Math.sin(t * 4) * 6
  shape(c, color, [-15, -304, -48, -311, -90, -307 + v, -74, -293 + v, -89, -278 + v, -46, -280, -15, -273], 2)
  shape(c, trim(side), [-50, -308, -36, -291, -50, -282, -62, -296])
  shape(c, gold, [-50, -303, -42, -292, -50, -286, -57, -295])
  oval(c, -15, -310, 4, 5, gold)
  c.restore()
}
