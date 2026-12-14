"use client"

import type { DesignMusic } from "./motion"

/**
 * Background music (Stage 7). There is no licence-free library this
 * app can reach without a key or a server, so the built-in tracks are
 * generated here: short chord loops synthesised with WebAudio, exact
 * tempo by construction and free to use anywhere. A person's own
 * audio file works too. Either way the track is rendered to a buffer
 * for preview and export, looped or trimmed to the story, with fades.
 */

export type MusicLoop = {
  id: string
  name: string
  hint: string
  bpm: number
  /** Bars in the loop. */
  bars: number
  /** Chord roots as MIDI notes, one per bar. */
  roots: number[]
  /** Chord quality per bar: major, minor or suspended. */
  quality: ("maj" | "min" | "sus")[]
  /** Bass pattern: steps of a 16-step bar that play. */
  bass: number[]
  /** Pluck pattern steps, and scale degrees to pick from. */
  pluck: number[]
  degrees: number[]
  /** 0 soft and round, 1 bright and driving. */
  energy: number
}

export const MUSIC_LOOPS: MusicLoop[] = [
  {
    id: "sunrise",
    name: "Sunrise pop",
    hint: "Bright and friendly, for launches and offers",
    bpm: 112,
    bars: 4,
    roots: [48, 43, 45, 41], // C G Am F
    quality: ["maj", "maj", "min", "maj"],
    bass: [0, 4, 8, 12],
    pluck: [0, 2, 4, 6, 8, 10, 12, 14],
    degrees: [12, 16, 19, 24, 19, 16],
    energy: 0.7,
  },
  {
    id: "calm",
    name: "Calm piano",
    hint: "Slow and warm, for stories and testimonials",
    bpm: 72,
    bars: 4,
    roots: [45, 41, 48, 43], // Am F C G
    quality: ["min", "maj", "maj", "maj"],
    bass: [0, 8],
    pluck: [0, 4, 8, 12],
    degrees: [12, 15, 19, 15],
    energy: 0.25,
  },
  {
    id: "lofi",
    name: "Lo-fi groove",
    hint: "Laid back, for behind-the-scenes and vlogs",
    bpm: 84,
    bars: 4,
    roots: [50, 46, 43, 45], // Dm Bb G Am
    quality: ["min", "maj", "maj", "min"],
    bass: [0, 6, 8, 14],
    pluck: [0, 3, 6, 10, 12],
    degrees: [12, 15, 17, 19, 17],
    energy: 0.45,
  },
  {
    id: "energy",
    name: "Energy",
    hint: "Fast and driving, for sales and countdowns",
    bpm: 128,
    bars: 4,
    roots: [45, 41, 48, 43], // Am F C G
    quality: ["min", "maj", "maj", "maj"],
    bass: [0, 2, 4, 6, 8, 10, 12, 14],
    pluck: [0, 2, 4, 6, 8, 10, 12, 14],
    degrees: [12, 19, 24, 19, 16, 19],
    energy: 1,
  },
]

export const musicLoop = (id: string) => MUSIC_LOOPS.find((l) => l.id === id)

const midi = (note: number) => 440 * Math.pow(2, (note - 69) / 12)
const chordNotes = (root: number, quality: MusicLoop["quality"][number]) =>
  quality === "maj" ? [root, root + 4, root + 7] : quality === "min" ? [root, root + 3, root + 7] : [root, root + 5, root + 7]

/**
 * Renders one pass of a built-in loop. The synthesis is deliberately
 * simple — a soft pad, a round bass, a plucked melody and a tick on
 * the beat — so it sits under a design instead of fighting it.
 */
export async function renderLoop(loop: MusicLoop, sampleRate = 44100): Promise<AudioBuffer> {
  const beat = 60 / loop.bpm
  const bar = beat * 4
  const seconds = bar * loop.bars
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * sampleRate), sampleRate)
  const master = ctx.createGain()
  master.gain.value = 0.8
  const tone = ctx.createBiquadFilter()
  tone.type = "lowpass"
  tone.frequency.value = 2400 + loop.energy * 3600
  master.connect(tone).connect(ctx.destination)

  const note = (freq: number, at: number, dur: number, gain: number, type: OscillatorType, decay = 0) => {
    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.value = freq
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, at)
    g.gain.linearRampToValueAtTime(gain, at + 0.01)
    if (decay) g.gain.exponentialRampToValueAtTime(0.0001, at + decay)
    else {
      g.gain.setValueAtTime(gain, at + Math.max(0.01, dur - 0.05))
      g.gain.linearRampToValueAtTime(0, at + dur)
    }
    osc.connect(g).connect(master)
    osc.start(at)
    osc.stop(at + dur + 0.05)
  }

  for (let b = 0; b < loop.bars; b++) {
    const at = b * bar
    const root = loop.roots[b % loop.roots.length]
    const chord = chordNotes(root, loop.quality[b % loop.quality.length])
    // Pad: the chord, an octave up, swelling through the bar.
    for (const n of chord) note(midi(n + 12), at, bar, 0.045 + loop.energy * 0.02, "triangle")
    // Bass on its pattern steps.
    for (const step of loop.bass) {
      note(midi(root - 12), at + (step / 16) * bar, beat / 2, 0.16, "sine", beat * 0.9)
    }
    // Plucked melody picking through the scale degrees.
    loop.pluck.forEach((step, i) => {
      const degree = loop.degrees[(b * 3 + i) % loop.degrees.length]
      note(midi(root + degree), at + (step / 16) * bar, beat / 2, 0.05 + loop.energy * 0.05, "triangle", beat * 1.4)
    })
    // A soft tick on every beat, so cuts can be heard landing.
    if (loop.energy > 0.4) {
      for (let beatAt = 0; beatAt < 4; beatAt++) {
        note(beatAt === 0 ? 1800 : 1200, at + beatAt * beat, 0.03, 0.012 + loop.energy * 0.014, "sine", 0.04)
      }
    }
  }
  return ctx.startRendering()
}

/** Decodes a person's audio file (or a video's sound) to a buffer. */
export async function decodeAudio(src: string): Promise<AudioBuffer> {
  const bytes = await (await fetch(src)).arrayBuffer()
  const ctx = new OfflineAudioContext(2, 44100, 44100)
  return ctx.decodeAudioData(bytes)
}

/**
 * A rough tempo from the loudness envelope: autocorrelate the onset
 * strength and take the strongest lag between 60 and 180 bpm. Good
 * enough to snap cuts; the panel lets the number be corrected.
 */
export function detectBpm(buffer: AudioBuffer): number | null {
  const rate = 100 // envelope samples per second
  const data = buffer.getChannelData(0)
  const hop = Math.floor(buffer.sampleRate / rate)
  const env: number[] = []
  for (let i = 0; i + hop <= data.length; i += hop) {
    let peak = 0
    for (let j = i; j < i + hop; j += 16) peak = Math.max(peak, Math.abs(data[j]))
    env.push(peak)
  }
  const onset = env.map((v, i) => Math.max(0, v - (env[i - 1] ?? 0)))
  const mean = onset.reduce((a, b) => a + b, 0) / onset.length
  let best: { lag: number; score: number } | null = null
  for (let bpm = 60; bpm <= 180; bpm++) {
    const lag = Math.round((60 / bpm) * rate)
    let raw = 0
    for (let i = 0; i + lag < onset.length; i++) raw += (onset[i] - mean) * (onset[i + lag] - mean)
    // A tempo prior around 120 bpm: a click track correlates just as
    // well at half tempo, and the faster reading is the beat people
    // would tap. Genuinely slow tracks still win on raw score.
    const prior = Math.exp(-Math.pow(Math.log2(bpm / 120), 2) / (2 * 0.45 * 0.45))
    const score = raw * prior
    if (!best || score > best.score) best = { lag, score }
  }
  if (!best || best.score <= 0) return null
  return Math.round((60 / best.lag) * rate)
}

/** The track a design's music points at, as a buffer. */
export async function musicBuffer(music: DesignMusic): Promise<AudioBuffer> {
  if (music.kind === "loop") {
    const loop = musicLoop(music.loopId ?? "") ?? MUSIC_LOOPS[0]
    return renderLoop(loop)
  }
  return decodeAudio(music.src ?? "")
}

export type SoundClip = {
  buffer: AudioBuffer
  /** Story time the clip starts at. */
  startAt: number
  /** Where in the buffer playback begins. */
  offset: number
  /** Seconds of the clip to use; looped if the buffer is shorter. */
  duration: number
  loop: boolean
  volume: number
  fadeIn: number
  fadeOut: number
}

/**
 * Mixes clips into one stereo soundtrack of the story's length:
 * music looped under everything, unmuted video sound at its page.
 */
export async function mixSoundtrack(clips: SoundClip[], seconds: number, sampleRate = 44100): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(2, Math.max(1, Math.ceil(seconds * sampleRate)), sampleRate)
  for (const clip of clips) {
    if (clip.volume <= 0 || clip.duration <= 0) continue
    const source = ctx.createBufferSource()
    source.buffer = clip.buffer
    source.loop = clip.loop
    if (clip.loop) {
      source.loopStart = clip.offset
      source.loopEnd = clip.buffer.duration
    }
    const gain = ctx.createGain()
    const start = clip.startAt
    const end = clip.startAt + clip.duration
    gain.gain.setValueAtTime(clip.fadeIn > 0 ? 0 : clip.volume, start)
    if (clip.fadeIn > 0) gain.gain.linearRampToValueAtTime(clip.volume, start + clip.fadeIn)
    if (clip.fadeOut > 0) {
      gain.gain.setValueAtTime(clip.volume, Math.max(start, end - clip.fadeOut))
      gain.gain.linearRampToValueAtTime(0, end)
    }
    source.connect(gain).connect(ctx.destination)
    source.start(start, clip.offset % clip.buffer.duration, clip.duration + 0.05)
  }
  return ctx.startRendering()
}
