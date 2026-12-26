import title from "./title.svg"
import { difficulties, stages, type Profile } from "../game/progress.ts"
import { icon } from "./icons.ts"

export function menu(p: Profile, stage: number) {
  const mode = p.difficulty
  const rank = difficulties.indexOf(mode)
  const progress = p.victories[mode]
  return `<div class="cover"></div><div class="motes" aria-hidden="true">
    ${Array.from({ length: 32 }, (_, i) => `<i style="left:${(i * 31.7) % 100}%;bottom:${(i * 17.1) % 42}%;animation-delay:-${i * 1.71}s"></i>`).join("")}
    </div>
    <div class="tools">
      <button class="round" id="sound" aria-label="Toggle sound" title="Sound">${icon(p.muted ? "mute" : "sound")}</button>
      ${document.fullscreenEnabled ? `<button class="round" id="full" aria-label="Toggle fullscreen" title="Fullscreen">${icon("expand")}</button>` : ""}
    </div>
    <section class="menu">
      ${title}
      ${p.hacker ? `<div class="terminal">root@stick-siege:~# ./unlock-all --free --no-cooldown<br><span class="ok">ACCESS GRANTED</span> · 7 units · $0 · 0s cooldown<span class="cursor">_</span></div>` : ""}
      <div class="selector" aria-label="Difficulty">
        <button id="easier" aria-label="Previous difficulty">${icon("left")}</button>
        <button id="difficulty" aria-label="Difficulty, ${mode}. Choose difficulty">
          <span class="pips">${difficulties.map((_, i) => `<i class="${i <= rank ? "lit" : ""}"></i>`).join("")}</span>
          ${mode}
        </button>
        <button id="harder" aria-label="Next difficulty">${icon("right")}</button>
      </div>
      <button id="start" class="plaque primary play">${icon("swords")} ${progress ? "Continue" : "Play"}</button>
      <div class="pair">
        <button class="plaque" id="armory">${icon("anvil")}Armory${p.gems >= 2 ? '<b class="notice"></b>' : ""}</button>
        <button class="plaque" id="guide">${icon("book")}Guide</button>
      </div>
      <div class="pair">
        <button id="hacker" class="plaque toggle${p.hacker ? " on" : ""}" aria-pressed="${p.hacker}">${icon("terminal")} Hacker Version: ${p.hacker ? "on" : "off"}</button>
      </div>
      ${progress ? `<button id="map" class="stageLink">${icon("star")} ${stage + 1} · ${stages[stage]} ${icon("right")}</button>` : ""}
    </section>`
}
