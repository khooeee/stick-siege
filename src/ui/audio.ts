import type { Profile } from "../game/progress.ts"

// A slightly cute chiptune battle loop: square lead over a bouncy triangle
// bass, I-V-vi-IV in C major, on an eighth-note grid. Generated with the
// Web Audio API so the offline file needs no audio assets.
const stepTime = 60 / 138 / 2
const chords = ["C", "G", "Am", "F", "C", "G", "F", "G"]
const roots: Record<string, string> = { C: "C3", G: "G2", Am: "A2", F: "F2" }
const fifths: Record<string, string> = { C: "G3", G: "D3", Am: "E3", F: "C3" }
const melody = [
  "E5 G5 A5 G5 E5 G5 E5 D5",
  "D5 G5 A5 G5 D5 E5 D5 B4",
  "C5 E5 A5 G5 E5 C5 E5 D5",
  "A4 C5 F5 E5 C5 A4 C5 D5",
  "E5 G5 C6 G5 E5 G5 A5 G5",
  "D5 G5 B5 G5 D5 G5 A5 G5",
  "C5 F5 A5 F5 C5 A4 C5 E5",
  "D5 G5 B5 D6 B5 G5 D5 B4",
].map((bar) => bar.split(" "))
const steps = melody.length * 8

function freq(name: string) {
  const base: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
  const m = /^([A-G])(\d)$/.exec(name)!
  const midi = (Number(m[2]) + 1) * 12 + base[m[1]]
  return 440 * 2 ** ((midi - 69) / 12)
}

export class Sounds {
  profile: Profile
  context?: AudioContext
  last = 0
  musicTimer?: number
  musicStep = 0
  musicTime = 0
  musicBus?: GainNode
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
  startMusic() {
    if (this.profile.muted || this.musicTimer !== undefined) return
    this.unlock()
    const c = this.context
    if (!c) return
    const bus = c.createGain()
    bus.gain.value = 0.45
    bus.connect(c.destination)
    this.musicBus = bus
    this.musicStep = 0
    this.musicTime = c.currentTime + 0.06
    this.musicTimer = window.setInterval(() => this.scheduleMusic(), 40)
    this.scheduleMusic()
  }
  stopMusic() {
    if (this.musicTimer !== undefined) window.clearInterval(this.musicTimer)
    this.musicTimer = undefined
    this.musicBus?.disconnect()
    this.musicBus = undefined
  }
  scheduleMusic() {
    const c = this.context,
      bus = this.musicBus
    if (!c || !bus) return
    while (this.musicTime < c.currentTime + 0.12) {
      const step = this.musicStep,
        bar = Math.floor(step / 8),
        beat = step % 8,
        lead = melody[bar][beat]
      if (lead) this.blip(freq(lead), this.musicTime, stepTime * 0.85, "square", 0.16, bus)
      if (beat % 2 === 0)
        this.blip(
          freq(beat === 4 ? fifths[chords[bar]] : roots[chords[bar]]),
          this.musicTime,
          stepTime * 1.8,
          "triangle",
          0.22,
          bus,
        )
      this.musicTime += stepTime
      this.musicStep = (step + 1) % steps
    }
  }
  blip(f: number, t: number, d: number, type: OscillatorType, vol: number, bus: AudioNode) {
    const c = this.context!
    const gain = c.createGain(),
      osc = c.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(f, t)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d)
    osc.connect(gain).connect(bus)
    osc.start(t)
    osc.stop(t + d + 0.02)
  }
}
