import { gold, ink, line, oval, shape, silver, glow, type Brush } from "./brush.ts"
import type { Kind } from "../game/roster.ts"

function axe(c: Brush, accent: string) {
  line(c, "#683c38", 4, 0, 8, 0, -28)
  shape(c, silver, [-3, -29, 13, -36, 17, -24, 14, -15, -3, -21], 2)
  shape(c, accent, [0, -27, 10, -31, 12, -21, 0, -23])
  line(c, gold, 3, 0, -26, 0, -24)
}
export function gear(c: Brush, kind: Kind, accent: string, angle: number, pulse: number, rank: number) {
  c.save()
  c.rotate(angle)
  switch (kind) {
    case "Swordwrath":
      line(c, "#693756", 5, 0, 8, 0, -10)
      shape(c, rank ? gold : silver, [-4, -6, -4, -33, 0, -42, 4, -33, 4, -6], 1.6)
      shape(c, rank ? "#da783e" : "#8596bd", [0, -39, 3, -32, 3, -7, 0, -7])
      line(c, gold, 3, -7, -6, 7, -6)
      oval(c, 0, -6, 2, 2, accent)
      break
    case "Miner":
      line(c, "#884835", 5, 0, 11, 0, -28)
      shape(c, "#bccbe1", [-17, -20, -10, -29, 0, -31, 12, -27, 17, -19, 7, -24, -7, -25], 1.6)
      break
    case "Archidon":
      line(c, "#ffead2", 1, -9, 24, -13 + 10 * pulse, 0, -9, -24)
      line(c, ink, 5, -9, -24, -1, -14, 2, 0, -1, 14, -9, 24)
      line(c, gold, 2.7, -9, -24, -1, -14, 2, 0, -1, 14, -9, 24)
      line(c, ink, 2, -14, 0, 12, 0)
      shape(c, silver, [9, -3, 17, 0, 9, 3], 1)
      break
    case "Berserker":
      axe(c, accent)
      break
    case "Giant":
      line(c, ink, 7, 0, 12, 0, -31)
      line(c, "#955535", 4, 0, 12, 0, -31)
      shape(c, "#56506c", [-14, -24, -17, -29, -14, -40, 12, -40, 17, -35, 14, -24], 2)
      shape(c, "#a3a4bd", [-14, -38, 11, -38, 15, -34, -15, -34])
      shape(c, accent, [-6, -32, 0, -37, 6, -32, 0, -26])
      shape(c, ink, [-3, -32, 0, -34, 3, -32, 0, -29])
      break
    case "Mage":
    case "Necromancer":
      line(c, ink, 5, 0, 28, 0, -31)
      line(c, gold, 2, 1, 22, 1, -28)
      shape(c, gold, [-9, -43, 0, -34, 9, -43, 6, -31, 0, -26, -6, -31], 1)
      glow(c, 0, -40, 17, accent + "c0")
      shape(c, accent, [0, -49, 6, -40, 0, -32, -6, -40], 1.4)
      line(c, "#fff", 2, 0, -45, -2, -40)
  }
  c.restore()
}
export function helmet(c: Brush, kind: Kind, accent: string, rank: number) {
  const metal = rank ? gold : "#8490ae"
  if (kind === "Mage") {
    shape(c, "#423569", [-18, -5, -10, -10, -7, -23, 7, -29, 3, -24, 10, -10, 16, -5], 2)
    line(c, accent, 3, -10, -9, 9, -9)
    line(c, gold, 2, -16, -5, 15, -5)
  } else if (kind === "Necromancer" || kind === "Archidon") {
    shape(
      c,
      kind === "Archidon" ? "#235566" : "#482556",
      [-10, 9, -17, -10, -21, -17, -2, -15, 12, -7, 3, -6, -6, 1],
      2,
    )
    line(c, rank ? gold : accent, 2, -8, 6, -3, -5, 11, -7)
    if (kind === "Necromancer") {
      shape(c, accent, [-11, -5, -14, -20, -6, -12, 0, -23, 3, -12, 10, -16, 8, -6], 1.8)
      oval(c, 1, -11, 2.5, 3, silver)
    }
  } else if (kind === "Miner") {
    oval(c, 0, -4, 12, 9, "#dd8636")
    line(c, gold, 4, -11, -4, 13, -4)
    oval(c, 7, -7, 4, 4, "#fff8b0")
  } else if (kind === "Swordwrath") {
    shape(c, accent, [-3, -10, -7, -16, -15, -16, -22, -8, -24, -17, -15, -22, -5, -20, 2, -12], 1.6)
    shape(c, metal, [-12, 3, -13, -6, -8, -13, 1, -15, 9, -11, 12, -5, 3, -4, -5, 0, -6, 8, -11, 6], 1.6)
    line(c, silver, 1.7, -7, -11, 2, -13, 8, -10)
    line(c, gold, 2.6, -10, -4, 11, -5)
  } else {
    line(c, accent, 4, -11, -5, 10, -6)
    for (const d of [-1, 1])
      shape(c, "#fff2c8", [6 * d, -9, 15 * d, -12, 18 * d, -20, 19 * d, -9, 10 * d, -4], 1.6)
  }
}
