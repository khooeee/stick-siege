export const kinds = ["Miner", "Swordwrath", "Archidon", "Berserker", "Mage", "Giant", "Necromancer"] as const
export type Kind = (typeof kinds)[number]
export type Ranks = Partial<Record<Kind, number[]>>
export const forms = ["Normal", "Nature", "Ice", "Lava", "Vampire"]
export const upgrades: Record<Kind, string[]> = {
  Miner: [],
  Swordwrath: ["Helmet", "Shield", "Sword"],
  Archidon: ["Helmet", "Damage", "Speed"],
  Berserker: ["Evolution"],
  Mage: ["Damage", "Health"],
  Giant: ["Speed", "Damage", "Health"],
  Necromancer: ["Health", "Speed", "Damage"],
}
export const descriptions: Record<Kind, string> = {
  Miner: "Digs up 40 gold per trip. Train up to six.",
  Swordwrath: "A quick frontline fighter with a sword and shield.",
  Archidon: "Fires arrows from a distance. Keep a fighter out front.",
  Berserker: "Sweeps through a group with twin axes. Evolves four times.",
  Mage: "Cycles lightning, lava and life drain. Summons a Swordwrath every 14 seconds in combat.",
  Giant: "Smashes up to eight foes with one swing of a stone hammer.",
  Necromancer: "Drains a whole horde and calls a fallen foe back as a friendly shadow.",
}
export interface Stats {
  gold: number
  train: number
  health: number
  damage: number
  speed: number
  reach: number
  period: number
  targets: number
  armor: number
  form: number
}
function unit(
  gold: number,
  train: number,
  health: number,
  damage: number,
  speed: number,
  reach: number,
  period: number,
  targets = 1,
): Stats {
  return { gold, train, health, damage, speed, reach, period, targets, armor: 0, form: 0 }
}
export const base: Record<Kind, Stats> = {
  Miner: unit(100, 1.5, 65, 0, 85, 0, 1),
  Swordwrath: unit(100, 1.5, 100, 20, 88, 38, 1),
  Archidon: unit(175, 2, 74, 36, 78, 285, 1.15),
  Berserker: unit(275, 2.5, 190, 36, 99, 46, 1.05, 3),
  Mage: unit(550, 3, 160, 36, 62, 276, 1.65, 5),
  Giant: unit(900, 4, 420, 58, 55, 72, 2.2, 8),
  Necromancer: unit(3200, 6, 860, 75, 60, 300, 1.9, 24),
}
export function stats(kind: Kind, ranks: Ranks): Stats {
  const s = { ...base[kind] }
  const [a = 0, b = 0, c = 0] = ranks[kind] ?? []
  const boost = (value: number, rank: number) => Math.round(value * (1 + rank * 0.2))
  const haste = (rank: number) => {
    s.speed = boost(s.speed, rank)
    s.period /= 1 + rank * 0.12
  }
  switch (kind) {
    case "Swordwrath":
      s.health = boost(s.health, a)
      s.armor = b * 0.1
      s.damage = boost(s.damage, c)
      break
    case "Archidon":
      s.health = boost(s.health, a)
      s.damage = boost(s.damage, b)
      haste(c)
      break
    case "Berserker":
      s.form = a
      s.health += a * 15
      s.damage += a * 3
      if (a >= 3) s.targets = 4
      break
    case "Mage":
      s.damage = boost(s.damage, a)
      s.health = boost(s.health, b)
      break
    case "Giant":
      haste(a)
      s.damage = boost(s.damage, b)
      s.health = boost(s.health, c)
      break
    case "Necromancer":
      s.health = boost(s.health, a)
      haste(b)
      s.damage = boost(s.damage, c)
  }
  return s
}
