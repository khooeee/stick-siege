import { type Fighter } from "../game/army.ts"
import { bar, gold, ink, line, oval, shape, team, trim, type Brush } from "./brush.ts"
import { gear, helmet } from "./equipment.ts"

const elements = ["#ffb048", "#8fff88", "#92eeff", "#ff6c23", "#ff4484"]
export const scaleOf = (u: Fighter) =>
  u.kind === "Giant" ? 1.88 : u.kind === "Necromancer" ? 1.18 : u.kind === "Berserker" ? 1.09 : 1
export function figure(c: Brush, u: Fighter, time: number, selected = false, portrait = false) {
  const { kind, side, stat } = u
  const color = team(side)
  const accent =
    kind === "Berserker"
      ? elements[stat.form]
      : kind === "Mage"
        ? "#82dfff"
        : kind === "Necromancer"
          ? "#e59bff"
          : color
  const s = scaleOf(u)
  const phase = time * 3 + u.id
  const mining = kind === "Miner" && u.carrying && u.cooldown > 0
  const swing = mining
    ? 0.5 + 0.5 * Math.sin(phase * 4)
    : u.casts
      ? Math.sin(Math.min(1, (stat.period - u.cooldown) / (kind === "Giant" ? 0.58 : 0.34)) * Math.PI)
      : 0
  const run = u.moving ? Math.sin(u.stride) : 0
  const bob = run ? Math.abs(run) * -3 : Math.sin(phase) * 1.3
  const lean = (u.moving ? 4 : 0) + swing * 5
  const body = u.flash > 0 ? "#fff4cf" : u.shadow ? "#362558" : ink
  c.save()
  c.scale(s * (portrait ? 1 : u.facing), s)
  c.lineCap = c.lineJoin = "round"
  if (!portrait) {
    oval(c, 0, 1, 23, 5, "#21152f66")
    if (selected) {
      oval(c, 0, 1, 24, 6, "#ffdd6888")
      shape(c, gold, [-8, -89, 8, -89, 0, -80], 2)
    }
  }
  for (const d of [-1, 1]) {
    const x = d * (10 + run * 7)
    const y = -1 - Math.max(0, d * Math.cos(u.stride)) * (u.moving ? 10 : 0)
    line(c, body, 6, 0, -25 + bob, x * 0.45 + 4, -14 + bob, x, y, x + 3, y)
  }
  c.translate(0, bob)
  const cloak = kind === "Mage" || kind === "Necromancer"
  if (cloak) {
    shape(c, kind === "Mage" ? "#382c62" : "#282039", [-8, -44, 6, -40, 10, -9, -8, -13, -25, -6, -15, -23], 2)
    line(c, accent, 2, -19, -12, -10, -30, -6, -42)
  }
  line(c, body, kind === "Giant" ? 16 : 10, 0, -24, lean, -44)
  const flit = Math.sin(phase * 2) * 4
  shape(
    c,
    trim(side),
    [lean, -43, -15, -40, -32, -46 + flit, -25, -37 + flit, -31, -34 + flit, -14, -35, lean, -39],
    1,
  )
  line(c, color, 2, lean, -43, -15, -40, -30, -44 + flit)
  const handX = 17 + lean + swing * 8
  const handY = -33 - swing * 6
  line(c, body, 5.8, lean, -40, 7, -28, handX, handY)
  c.save()
  c.translate(handX, handY)
  const angle = kind === "Archidon" ? 0 : cloak ? 0.04 + swing * 0.36 : 0.25 + 0.1 * run + swing * 1.45
  gear(c, kind, accent, angle, swing, stat.damage > 20 ? 1 : 0)
  oval(c, 0, 0, 4, 4, body)
  c.restore()
  line(c, body, 6, lean - 2, -39, -12, -30, -6, -23)
  if (kind === "Swordwrath") {
    shape(c, stat.armor ? "#a36c36" : trim(side), [-18, -35, -6, -39, 6, -35, 4, -20, -6, -13, -16, -20], 2.4)
    shape(c, color, [-15, -33, -6, -36, 3, -33, 1, -22, -6, -16, -13, -22])
    shape(c, ink, [-11, -29, -6, -34, -1, -29, -6, -21])
    oval(c, -6, -28, 2, 3, gold)
  }
  if (kind === "Miner" && u.carrying && !mining) {
    oval(c, -11, -29, 9, 11, "#704435")
    oval(c, -12, -36, 7, 5, gold)
  }
  if (kind === "Berserker") {
    c.save()
    c.translate(-9, -24)
    gear(c, kind, accent, -1.05 + swing * 0.95, 0, 0)
    c.restore()
  }
  line(c, trim(side), 8, lean - 6, -42, lean + 7, -42)
  line(c, color, 4, lean - 7, -44, lean + 7, -43)
  c.translate(lean, -55)
  oval(c, 0, 0, 12, 12, body)
  helmet(
    c,
    kind,
    accent,
    Number((kind === "Archidon" && stat.health > 74) || (kind === "Swordwrath" && stat.health > 100)),
  )
  shape(c, side === 1 ? "#fff6b0" : "#ffd4b2", [3, -1, 10, -3, 8, 1, 5, 2])
  c.restore()
  if (!portrait && (selected || u.hp < stat.health)) bar(c, 0, -81 * s, 33 * s, u.hp / stat.health, color, 3)
}
