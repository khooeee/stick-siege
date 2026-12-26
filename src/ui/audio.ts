import type { Profile } from "../game/progress.ts"

export class Sounds {
  profile: Profile
  context?: AudioContext
  last = 0
  constructor(profile: Profile) {
    this.profile = profile
  }
  unlock() {
    if (this.profile.muted || !window.AudioContext) return
    this.context ??= new AudioContext()
    if (this.context.state === "suspended") void this.context.resume()
  }
  play(kind: "tap" | "buy" | "hit" | "magic" | "smash" | "win" | "lose") {
    const c = this.context
    if (!c || this.profile.muted) return
    const t = c.currentTime
    if (["hit", "magic", "smash"].includes(kind)) {
      if (t - this.last < 0.095) return
      this.last = t
    }
    const [a, b, d] = {
      tap: [550, 300, 0.065],
      buy: [650, 1130, 0.13],
      hit: [240, 60, 0.07],
      magic: [920, 140, 0.26],
      smash: [132, 32, 0.32],
      win: [350, 1050, 0.46],
      lose: [300, 75, 0.6],
    }[kind]
    const gain = c.createGain(),
      osc = c.createOscillator()
    osc.type = kind === "hit" || kind === "smash" ? "triangle" : "sine"
    osc.frequency.setValueAtTime(a, t)
    osc.frequency.exponentialRampToValueAtTime(b, t + d)
    gain.gain.setValueAtTime(0.001, t)
    gain.gain.exponentialRampToValueAtTime(kind === "smash" ? 0.15 : 0.055, t + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d)
    osc.connect(gain).connect(c.destination)
    osc.start()
    osc.stop(t + d)
  }
}
