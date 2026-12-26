import { spawn, step, room, walk, type Army, type Fighter, type Target } from "./army.ts"

export type Spell = "arrow" | "lightning" | "lava" | "vampire" | "soul" | "smash" | "slash"
export type Shot = {
  from: Fighter
  x: number
  victims: Target[]
  time: number
  duration: number
  spell: Spell
}
export type Effect = (
  type: Spell | "mine" | "fall" | "rise",
  target: Target,
  source?: Fighter,
  amount?: number,
) => void
export type Control = { unit?: Fighter; direction: number; goal?: number; focus?: Target }
const cycle: Spell[] = ["lightning", "lava", "vampire"]
const distance = (u: Fighter, t: Target) => Math.abs(u.x - t.x)
const reach = (u: Fighter, t: Target) => u.stat.reach + ("kind" in t ? 0 : 53)
function nearest(u: Fighter, enemy: Army): Target {
  let target: Target = enemy.castle
  let best = Math.abs(u.x - enemy.castle.x) + u.stat.reach
  for (const v of enemy.units) {
    const d = distance(u, v)
    if (d < best) {
      best = d
      target = v
    }
  }
  return target
}
function mine(a: Army, u: Fighter, fx: Effect) {
  if (u.cooldown > 0) return
  const x = a.castle.x + a.side * (u.carrying ? 30 : 179 + u.lane * 8)
  walk(u, x)
  if (u.x !== x) return
  if (u.carrying) {
    a.gold += 40
    fx("mine", u)
  }
  u.cooldown = u.carrying ? 0.35 : 1.9
  u.carrying = !u.carrying
}
function position(a: Army, enemy: Army, u: Fighter, control: Control, row: number, fx: Effect) {
  u.cooldown = Math.max(0, u.cooldown - step)
  u.slow = Math.max(0, u.slow - step)
  u.flash = Math.max(0, u.flash - step)
  u.summon = Math.max(0, u.summon - step)
  u.moving = false
  if (u.kind === "Miner") return mine(a, u, fx)
  if (u === control.unit) {
    if (control.direction) return walk(u, u.x + control.direction * 10)
    if (control.goal !== undefined) {
      walk(u, control.goal)
      if (Math.abs(u.x - control.goal) < 1) control.goal = undefined
      return
    }
    if (!control.focus || control.focus.hp <= 0) return
    if (distance(u, control.focus) > reach(u, control.focus)) walk(u, control.focus.x)
    return
  }
  const t = nearest(u, enemy)
  const anchor = a.castle.x
  const defend = (t.x - anchor) * a.side < 410
  if (a.order === "Retreat" && (u.x - anchor) * a.side > 55) return walk(u, anchor + a.side * 50)
  if (a.order === "Attack" || (defend && a.order === "Defend")) {
    if (distance(u, t) > reach(u, t)) walk(u, t.x)
    return
  }
  if (distance(u, t) <= reach(u, t)) return
  const front = a.order === "Retreat" ? 42 : u.stat.reach > 100 ? 235 : 340
  const x = anchor + a.side * (front - 30 * Math.floor(row / 5) + u.lane * 5)
  walk(u, x)
  if (!u.moving) u.facing = a.side
}
function cast(u: Fighter): Spell {
  switch (u.kind) {
    case "Archidon":
      return "arrow"
    case "Mage":
      return cycle[u.casts % 3]
    case "Giant":
      return "smash"
    case "Necromancer":
      return "soul"
    default:
      return "slash"
  }
}
function aim(u: Fighter, enemy: Army, control: Control): Shot | undefined {
  if (u.kind === "Miner" || u.cooldown > 0) return
  const focus = control.unit === u && control.focus
  const t = focus && focus.hp > 0 ? focus : nearest(u, enemy)
  const d = distance(u, t)
  if (d > reach(u, t)) return
  u.facing = Math.sign(t.x - u.x) || u.side
  u.cooldown = u.stat.period
  const spell = cast(u)
  u.casts++
  const victims = [t]
  if (u.stat.targets > 1 && "kind" in t) {
    const radius = spell === "soul" ? 180 : spell === "slash" ? 50 : 90
    for (const v of enemy.units) {
      if (v !== t && distance(v, t) <= radius) victims.push(v)
      if (victims.length === u.stat.targets) break
    }
  }
  const duration = spell === "arrow" ? d / 670 + 0.05 : spell === "smash" ? 0.32 : 0.14
  return { from: u, x: u.x, victims, spell, time: duration, duration }
}
function summon(a: Army, u: Fighter, x: number, fx: Effect) {
  if (u.summon > 0 || room(a) <= 0) return
  u.summon = u.kind === "Mage" ? 14 : 6
  const ally = spawn(a, "Swordwrath", x, true)
  fx("rise", ally)
}
function hit(a: Army, shot: Shot, fx: Effect) {
  const { from: u, spell, victims } = shot
  if (u.kind === "Mage" && u.hp > 0) summon(a, u, u.x + u.facing * 55, fx)
  let drain = 0
  for (const t of victims) {
    if (t.hp <= 0) continue
    const soldier = "kind" in t
    const damage = Math.round(u.stat.damage * (soldier ? 1 - t.stat.armor : 0.9))
    if (soldier) {
      t.flash = 0.14
      if (u.stat.form === 2) t.slow = 1.5
      if (spell === "smash" && t.kind !== "Giant") t.x += Math.sign(t.x - u.x) * 15
      drain += Math.min(t.hp, damage)
    }
    t.hp -= damage
    fx(spell, t, u, damage)
    if (soldier && t.hp <= 0) {
      a.kills++
      fx("fall", t)
      if (spell === "soul" && u.hp > 0 && !t.shadow) summon(a, u, t.x, fx)
    }
  }
  if (u.hp > 0 && (spell === "vampire" || spell === "soul" || u.stat.form === 4))
    u.hp = Math.min(u.stat.health, u.hp + Math.min(110, drain * 0.25))
}

export function fight(blue: Army, red: Army, shots: Shot[], control: Control, fx: Effect) {
  // Commit both sides' attacks before damage, so equal duels are simultaneous.
  for (const army of [blue, red]) {
    let front = 0,
      back = 0
    const enemy = army === blue ? red : blue
    for (const u of army.units) {
      const row = u.stat.reach > 100 ? back++ : front++
      position(army, enemy, u, control, row, fx)
    }
  }
  for (const army of [blue, red]) {
    const enemy = army === blue ? red : blue
    for (const u of army.units) {
      const shot = aim(u, enemy, control)
      if (shot) shots.push(shot)
    }
  }
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]
    if ((s.time -= step) > 0) continue
    hit(s.from.side === 1 ? blue : red, s, fx)
    shots.splice(i, 1)
  }
  blue.units = blue.units.filter((u) => u.hp > 0)
  red.units = red.units.filter((u) => u.hp > 0)
  if (control.unit && control.unit.hp <= 0) control.unit = undefined
}
