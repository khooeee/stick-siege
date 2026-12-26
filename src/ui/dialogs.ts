import { army, spawn } from "../game/army.ts"
import { descriptions, forms, kinds, upgrades, stats, type Kind, type Ranks } from "../game/roster.ts"
import { price, stages, difficulties, type Profile } from "../game/progress.ts"
import { figure, scaleOf } from "../art/figure.ts"
import { icon } from "./icons.ts"

export const panel = (title: string, body: string, wide = false) => `
  <div class="panel${wide ? " wide" : ""}">
    <button class="round" id="back" aria-label="Close">${icon("close")}</button>
    <h1>${title}</h1>${body}
  </div>`
export const portrait = (kind: Kind) => `<canvas width="180" height="164" data-kind="${kind}"></canvas>`
export function paintPortraits(scope: Element, ranks: Ranks) {
  const blue = army(1, ranks)
  scope.querySelectorAll<HTMLCanvasElement>("canvas[data-kind]").forEach((canvas) => {
    const c = canvas.getContext("2d")!
    const u = spawn(blue, canvas.dataset.kind as Kind)
    const z = scaleOf(u)
    c.translate(84, 176)
    c.scale(1.98 / z, 1.98 / z)
    figure(c, u, 0, false, true)
  })
}
export function guide() {
  return panel(
    "How to play",
    `
  <div class="guide">
    <h2>${icon("swords")} Break the red keep</h2>
    <p>You lead the teal army. Miners collect gold automatically. Tap a troop below to train it. Tap the training queue to refund the last recruit.</p>
    <p><strong>Defend</strong> holds the hill near your keep. <strong>Attack</strong> marches everyone into battle. <strong>Retreat</strong> calls fighters back to the gate.</p>
    <h2>${icon("shield")} Lead a fighter</h2>
    <p>Tap your fighter to take command. Tap the ground to move, or a foe to chase it. Fighters strike automatically. Tap again or choose an order to release. Drag the field or tap the little map at the top to look around.</p>
    <p>Keyboard shortcuts include 1–7 to train, A / D / R for orders, arrows to move or pan, and Space to pause.</p>
    <p>Battles play a little chiptune loop in the background. The Sound button mutes the music and effects alike.</p>
    <h2>${icon("terminal")} Hacker mode</h2>
    <p>Flip the Hacker switch on the title screen or the pause menu. Your units become free and instant: no gold, no training time, no attack cooldown. The enemy keep gets 50000 health and the enemy sends 3 Swordwrath, 4 Archidon, 5 Giant and 1 Necromancer every 5 seconds. Flipping it mid-battle applies immediately.</p>
    <h2>${icon("gem")} Grow your army</h2>
    <p>Finish a battle to earn a crystal for every four enemies defeated, up to three. Win to earn more and unlock the next battlefield. Armory upgrades last across all difficulties.</p>
    ${kinds.map((k) => `<div class="bio">${portrait(k)}<div><strong>${k}</strong><br>${descriptions[k]}</div></div>`).join("")}
  </div>`,
    true,
  )
}
const effects: Record<string, string> = {
  Helmet: "+20% health",
  Shield: "Block 10% more damage",
  Sword: "+20% damage",
  Damage: "+20% damage",
  Health: "+20% health",
  Speed: "+20% movement and +12% attack speed",
}
const powers = [
  "",
  "Stronger axes and extra health",
  "Slows enemies on hit",
  "Hits four enemies at once",
  "Drains health from foes",
]
export function armory(p: Profile, kind: Kind) {
  const s = stats(kind, p.ranks)
  const now = p.ranks[kind] ?? []
  const show = kind === "Berserker"
  return panel(
    "Armory",
    `
    <div class="balance">${icon("gem")} ${p.gems} crystals</div>
    <div class="tabs">${kinds
      .slice(1)
      .map((k) => `<button data-pick="${k}" class="${kind === k ? "chosen" : ""}">${portrait(k)}${k}</button>`)
      .join("")}</div>
    <div class="summary"><h2>${show ? forms[s.form] + " " : ""}${kind}</h2>
      <p>${descriptions[kind]}</p>
      <strong>${s.health} health · ${s.damage} damage · ${s.speed} speed</strong>
    </div>
    ${show ? `<div class="forms">${forms.map((f, i) => `<span class="${s.form === i ? "active" : ""}">${f}</span>`).join(" › ")}</div>` : ""}
    <div class="upgrades">${upgrades[kind]
      .map((name, i) => {
        const current = now[i] ?? 0
        const cost = price(kind, current)
        const label = show ? forms[Math.min(4, current + 1)] + " Berserker" : name
        return `<div class="upgrade">
        <div><strong>${label} · ${current}/${show ? 4 : 3}</strong><br>${show ? powers[Math.min(4, current + 1)] : effects[name]}</div>
        <button class="plaque primary" data-buy="${i}" ${p.gems < cost ? "disabled" : ""}>${isFinite(cost) ? icon("gem") + cost : "Max"}</button>
      </div>`
      })
      .join("")}</div>
    <p class="note">Win battles to earn crystals. Upgrades are permanent.</p>`,
    true,
  )
}
export const mapMenu = (p: Profile, stage: number) =>
  panel(
    "Campaign",
    `
  <p>${p.difficulty}</p>
  ${stages.map((s, i) => `<button class="plaque ${stage === i ? "primary" : ""}" data-stage="${i}" ${i > p.victories[p.difficulty] ? "disabled" : ""}>${i < p.victories[p.difficulty] ? icon("star") : ""}${i + 1} · ${s}</button>`).join("")}`,
  )
export const modes = (p: Profile) =>
  panel(
    "Difficulty",
    difficulties
      .map(
        (mode) =>
          `<button data-mode="${mode}" class="plaque ${mode === p.difficulty ? "primary" : ""}">${mode}</button>`,
      )
      .join(""),
  )
export function pause(muted: boolean, hacker: boolean) {
  return panel(
    "Paused",
    `
    <button id="resume" class="plaque primary">Resume</button>
    <button id="guide" class="plaque">${icon("book")}Guide</button>
    <button id="hacker" class="plaque toggle${hacker ? " on" : ""}" aria-pressed="${hacker}">${icon("terminal")} Hacker mode ${hacker ? "on" : "off"}</button>
    <button id="sound" class="plaque">${icon(muted ? "mute" : "sound")}Sound ${muted ? "off" : "on"}</button>
    <button id="retry" class="plaque">Restart battle</button>
    <button id="home" class="plain">Leave battle</button>`,
  )
}
export function result(outcome: string, stage: number, earned: number, kills: number, hacker: boolean) {
  const win = outcome === "Victory"
  const last = stage === stages.length - 1
  return `<div class="panel">
    <div class="crest ${win ? "won" : ""}">${icon(win ? "star" : "shield")}</div>
    <h1>${win && last ? "Campaign won!" : outcome}</h1>
    <p>${stages[stage]} · ${kills} defeated</p>
    <div class="balance">${icon("gem")} +${earned} crystals</div>
    ${hacker ? `<p class="note">${win ? "root@siege: red keep pwned. gg" : "segmentation fault (core dumped)"}</p>` : !win ? "<p>Try training miners early and sheltering Archidons behind your front line.</p>" : ""}
    <button id="${win && !last ? "next" : "retry"}" class="plaque primary">${win ? (last ? "Play again" : "Next battle") : "Try again"}</button>
    <button id="armory" class="plaque">${icon("anvil")}Armory</button>
    <button id="home" class="plain">Main menu</button>
  </div>`
}
