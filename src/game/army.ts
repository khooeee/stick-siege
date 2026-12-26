import { base, stats, type Kind, type Ranks, type Stats } from "./roster.ts"

export const width = 1960
export const step = 1 / 30
export const capacity = 36
export const keepHealth = 2000
export const hackerKeepHealth = 50000
export type Side = 1 | -1
export type Order = "Attack" | "Defend" | "Retreat"
export type Fighter = {
  id: number
  side: Side
  x: number
  lane: number
  kind: Kind
  stat: Stats
  hp: number
  cooldown: number
  summon: number
  casts: number
  slow: number
  flash: number
  facing: number
  stride: number
  moving: boolean
  carrying: boolean
  shadow: boolean
}
export type Castle = { side: Side; x: number; hp: number; max: number }
export type Target = Fighter | Castle
export type Army = {
  side: Side
  ranks: Ranks
  gold: number
  castle: Castle
  order: Order
  queue: Kind[]
  training: number
  units: Fighter[]
  nextId: number
  kills: number
  hacker: boolean
}
export function army(side: Side, ranks: Ranks, gold = 450, max = keepHealth): Army {
  const castle = { side, x: side === 1 ? 125 : width - 125, max, hp: max }
  return { side, ranks, gold, castle, order: "Defend", training: 0, queue: [], units: [], nextId: 1, kills: 0, hacker: false }
}
export function spawn(a: Army, kind: Kind, x = a.castle.x, shadow = false) {
  const id = a.nextId++
  const stat = stats(kind, a.ranks)
  if (a.hacker) stat.period = 0
  const u: Fighter = {
    id,
    side: a.side,
    kind,
    stat,
    x,
    lane: ((id * 3) % 5) - 2,
    hp: stat.health,
    cooldown: 0,
    summon: 0,
    casts: 0,
    slow: 0,
    flash: 0,
    facing: a.side,
    stride: id,
    moving: false,
    carrying: false,
    shadow,
  }
  a.units.push(u)
  return u
}
export function miners(a: Army) {
  return a.units.filter((u) => u.kind === "Miner").length + a.queue.filter((k) => k === "Miner").length
}
export function room(a: Army) {
  return capacity - a.units.length - a.queue.length
}
export function train(a: Army, kind: Kind) {
  if (room(a) <= 0 || (kind === "Miner" && miners(a) >= 6) || (!a.hacker && a.gold < base[kind].gold)) return false
  if (!a.hacker) a.gold -= base[kind].gold
  if (!a.queue.length) a.training = a.hacker ? 0 : base[kind].train
  a.queue.push(kind)
  return true
}
export function cancel(a: Army) {
  const last = a.queue.pop()
  if (last && !a.hacker) a.gold += base[last].gold
  if (!a.queue.length) a.training = 0
}
export function produce(a: Army, income: number) {
  a.gold += income * step
  if (a.queue.length && (a.training -= step) <= 0) {
    spawn(a, a.queue.shift()!)
    a.training = a.queue.length ? (a.hacker ? 0 : base[a.queue[0]].train) : 0
  }
}
export function walk(u: Fighter, x: number) {
  const distance = x - u.x
  const stride = Math.min(Math.abs(distance), u.stat.speed * step * (u.slow > 0 ? 0.55 : 1))
  u.moving = stride > 0.001
  if (u.moving) {
    u.stride += stride * (u.kind === "Giant" ? 0.065 : 0.115)
    u.facing = Math.sign(distance)
    u.x = Math.min(width - 70, Math.max(70, u.x + stride * u.facing))
  }
}
