import { kinds, upgrades, type Kind, type Ranks } from "./roster.ts"

export const difficulties = ["Easy", "Normal", "Hard", "Impossible"] as const
export type Difficulty = (typeof difficulties)[number]
export const stages = ["Moonlit Vale", "Frost Ridge", "Briar Hollow", "Ember Lake", "Nightfall Keep"]
export type Profile = {
  gems: number
  ranks: Ranks
  difficulty: Difficulty
  victories: Record<Difficulty, number>
  muted: boolean
  hacker: boolean
}
export function fresh(): Profile {
  return {
    gems: 0,
    ranks: {},
    difficulty: "Normal",
    muted: false,
    hacker: false,
    victories: { Easy: 0, Normal: 0, Hard: 0, Impossible: 0 },
  }
}
export function reward(p: Profile, stage: number, won: boolean, kills: number) {
  let earned = Math.min(3, Math.floor(kills / 4))
  if (won) {
    earned += 4 + difficulties.indexOf(p.difficulty) + stage
    p.victories[p.difficulty] = Math.max(stage + 1, p.victories[p.difficulty])
  }
  p.gems += earned
  return earned
}
export function price(kind: Kind, level: number) {
  return level >= (kind === "Berserker" ? 4 : 3) ? Infinity : 2 + level
}
export function upgrade(p: Profile, kind: Kind, slot: number) {
  if (!upgrades[kind][slot]) return false
  const ranks = (p.ranks[kind] ??= upgrades[kind].map(() => 0))
  const amount = price(kind, ranks[slot])
  if (p.gems < amount) return false
  p.gems -= amount
  ranks[slot]++
  return true
}

export function restore(json: string): Profile {
  const p = fresh()
  try {
    const data = JSON.parse(json)
    if (!data || typeof data !== "object") return p
    if (difficulties.includes(data.difficulty)) p.difficulty = data.difficulty
    p.muted = data.muted === true
    p.hacker = data.hacker === true
    if (Number.isSafeInteger(data.gems) && data.gems >= 0) p.gems = data.gems
    for (const mode of difficulties) {
      const wins = data.victories?.[mode]
      if (Number.isInteger(wins) && wins >= 0 && wins <= stages.length) p.victories[mode] = wins
    }
    for (const kind of kinds) {
      const ranks = data.ranks?.[kind]
      if (Array.isArray(ranks)) {
        p.ranks[kind] = upgrades[kind].map((_, i) => {
          const n = ranks[i]
          return Number.isInteger(n) && n >= 0 && Number.isFinite(price(kind, n - 1)) ? n : 0
        })
      }
    }
  } catch {
    return fresh()
  }
  return p
}
