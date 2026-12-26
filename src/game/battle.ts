import { army, hackerKeepHealth, miners, produce, spawn, step, train, type Army } from "./army.ts"
import { fight, type Control, type Effect, type Shot } from "./combat.ts"
import { difficulties, type Profile } from "./progress.ts"
import { stats, type Kind } from "./roster.ts"

const waves: Kind[][] = [
  ["Swordwrath", "Archidon", "Swordwrath", "Berserker", "Archidon", "Mage", "Swordwrath", "Giant"],
  ["Archidon", "Swordwrath", "Archidon", "Berserker", "Mage", "Archidon", "Giant", "Mage"],
  ["Berserker", "Swordwrath", "Berserker", "Mage", "Archidon", "Berserker", "Giant", "Mage"],
  ["Mage", "Swordwrath", "Archidon", "Berserker", "Giant", "Archidon", "Mage", "Giant"],
  ["Berserker", "Mage", "Archidon", "Giant", "Mage", "Berserker", "Giant", "Necromancer"],
]
const hackerWave: [Kind, number][] = [
  ["Swordwrath", 3],
  ["Archidon", 4],
  ["Giant", 5],
  ["Necromancer", 1],
]
const redKeepHealth = (stage: number, power: number) => 1350 + stage * 275 + power * 200
// Hacker mode grows the red keep to 50000 health while preserving damage taken.
function hackRedKeep(b: Battle, on: boolean) {
  const damage = b.red.castle.max - b.red.castle.hp
  b.red.castle.max = on ? hackerKeepHealth : redKeepHealth(b.stage, b.difficulty)
  b.red.castle.hp = Math.max(0, b.red.castle.max - damage)
}
export class Battle {
  blue: Army
  red: Army
  stage: number
  difficulty: number
  elapsed = 0
  wave = 0
  nextAttack: number
  nextPurchase = 0
  nextWave = 5
  control: Control = { direction: 0 }
  shots: Shot[] = []
  result: "Victory" | "Defeat" | "Draw" | undefined
  fx: Effect = () => {}
  constructor(profile: Profile, stage: number) {
    this.stage = stage
    this.difficulty = difficulties.indexOf(profile.difficulty)
    const power = this.difficulty
    this.blue = army(1, structuredClone(profile.ranks))
    this.blue.hacker = profile.hacker
    this.red = army(-1, { Berserker: [stage] }, 100 + power * 90 + stage * 50, redKeepHealth(stage, power))
    if (profile.hacker) hackRedKeep(this, true)
    this.nextAttack = [45, 32, 24, 17][power]
    for (const a of [this.blue, this.red]) {
      spawn(a, "Miner", a.castle.x + 150 * a.side)
      spawn(a, "Miner", a.castle.x + 55 * a.side)
      spawn(a, "Swordwrath", a.castle.x + 325 * a.side)
    }
  }
  commandEnemy() {
    const a = this.red
    const difficulty = this.difficulty
    const danger = this.blue.units.some((u) => u.x > a.castle.x - 420)
    if (this.elapsed >= this.nextAttack) {
      a.order = "Attack"
      this.nextAttack = this.elapsed + [42, 29, 23, 16][difficulty]
    }
    if (
      a.order === "Attack" &&
      !a.units.some((u) => u.kind !== "Miner" && u.x < a.castle.x - 450) &&
      this.nextAttack - this.elapsed < 6
    )
      a.order = "Defend"
    // Hacker mode replaces enemy purchases with scripted waves.
    if (this.blue.hacker) return
    if (this.elapsed < this.nextPurchase || a.queue.length > 1) return
    const roster = waves[this.stage]
    const buy = roster[this.wave % roster.length]
    if (danger && a.units.filter((u) => u.kind !== "Miner").length < 3) {
      if (train(a, this.wave % 3 === 2 ? "Archidon" : "Swordwrath")) this.wave++
    } else if (!danger && miners(a) < 2 + difficulty && this.wave >= miners(a)) {
      train(a, "Miner")
    } else if (train(a, buy)) this.wave++
    this.nextPurchase = this.elapsed + [4, 2, 1, 0.6][difficulty]
  }
  // Hacker mode reinforcements: a fixed wave every five seconds,
  // ignoring the army cap so the red keep never runs out of attackers.
  spawnWave() {
    if (!this.blue.hacker || this.elapsed < this.nextWave) return
    this.nextWave = this.elapsed + 5
    const a = this.red
    for (const [kind, count] of hackerWave)
      for (let i = 0; i < count; i++) spawn(a, kind)
  }
  tick() {
    if (this.result) return
    this.elapsed += step
    this.commandEnemy()
    this.spawnWave()
    produce(this.blue, 6)
    produce(this.red, [1, 7, 13, 23][this.difficulty] + this.stage * 2)
    fight(this.blue, this.red, this.shots, this.control, this.fx)
    const left = this.blue.castle.hp <= 0,
      right = this.red.castle.hp <= 0
    if (left || right) this.result = left && right ? "Draw" : right ? "Victory" : "Defeat"
  }
}
// Flip hacker mode in a running battle: the player's army goes free and
// instant, every fighter on the field loses its attack cooldown at once,
// and the red keep grows to 50000 health. The player's keep is untouched.
export function setHacker(b: Battle, on: boolean) {
  const a = b.blue
  a.hacker = on
  hackRedKeep(b, on)
  if (on && a.queue.length) a.training = 0
  for (const u of a.units) {
    u.stat = stats(u.kind, a.ranks)
    if (on) u.stat.period = 0
  }
}
