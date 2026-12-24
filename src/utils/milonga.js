// "Noite Feliz" (Franz Gruber, 1818, domínio público) em arranjo próprio de milonga: violão dedilhado
// no compasso 3-3-2 e sininhos na repetição. Tudo é sintetizado aqui, sem arquivo de áudio.
const STEP = 0.215 // duração de cada uma das 8 partes do compasso
const N = { C2: 36, D2: 38, E2: 40, F2: 41, G2: 43, A2: 45, B2: 47 }
const CHORDS = {
  Am: [N.A2, 52, 57, 60, 64], E7: [N.E2, 47, 56, 62, 64], C: [48, 43, 55, 60, 64], G: [N.G2, 50, 55, 59, 65], F: [N.F2, 48, 57, 60, 65],
}
// [acorde, [parte, nota, duração em partes]...]
const e = (a, b, c) => [[0, a, 3], [3, b, 1], [4, c, 4]]
const INTRO = [['Am', [2, 64, 2], [4, 69, 4]], ['E7', [2, 68, 2], [4, 71, 4]], ['Am', [0, 72, 3], [3, 71, 3], [6, 69, 2]], ['G', [0, 67, 6]]]
const SONG = [
  ['C', ...e(67, 69, 67)], ['C', [0, 64, 8]], ['C', ...e(67, 69, 67)], ['C', [0, 64, 8]],
  ['G', [0, 74, 6], [6, 74, 2]], ['G', [0, 71, 8]], ['C', [0, 72, 6], [6, 72, 2]], ['C', [0, 67, 8]],
  ['F', [0, 69, 6], [6, 69, 2]], ['F', ...e(72, 71, 69)], ['C', ...e(67, 69, 67)], ['C', [0, 64, 8]],
  ['F', [0, 69, 6], [6, 69, 2]], ['F', ...e(72, 71, 69)], ['C', ...e(67, 69, 67)], ['C', [0, 64, 8]],
  ['G', [0, 74, 6], [6, 74, 2]], ['G', ...e(77, 74, 71)], ['C', [0, 72, 8]], ['C', [0, 76, 8]],
  ['C', [0, 72, 3], [3, 67, 3], [6, 64, 2]], ['G', ...e(67, 65, 62)], ['C', [0, 60, 8]], ['C'],
]
export const BARS = [...INTRO.map(bar => ({ bar })), ...SONG.map(bar => ({ bar })), ...INTRO.map(bar => ({ bar })), ...SONG.map(bar => ({ bar, bells: true }))]
export const BAR_SECONDS = STEP * 8
const freq = midi => 440 * 2 ** ((midi - 69) / 12)

// Corda dedilhada (Karplus-Strong): um sopro de ruído que circula e vai perdendo brilho.
function pluck(ctx, midi, cache) {
  if (cache.has(midi)) return cache.get(midi)
  const rate = ctx.sampleRate, f = freq(midi), seconds = midi < 50 ? 2.6 : 2.1
  const exact = rate / f - 0.5, period = Math.floor(exact), frac = exact - period
  const buffer = ctx.createBuffer(1, Math.floor(rate * seconds), rate), out = buffer.getChannelData(0)
  const ring = new Float32Array(period + 1)
  let soft = 0
  for (let i = 0; i <= period; i++) { soft += ((Math.random() * 2 - 1) - soft) * 0.42; ring[i] = soft }
  const damp = Math.pow(0.001, 1 / (f * (midi < 50 ? 3.4 : 2.6)))
  let at = 0, last = 0, peak = 0
  for (let i = 0; i < out.length; i++) {
    const here = ring[at], next = ring[(at + 1) % (period + 1)]
    const delayed = here * frac + next * (1 - frac)
    out[i] = delayed
    ring[at] = damp * 0.5 * (delayed + last); last = delayed
    at = (at + 1) % (period + 1)
    peak = Math.max(peak, Math.abs(delayed))
  }
  const fade = Math.floor(rate * 0.25)
  for (let i = 0; i < out.length; i++) out[i] = (out[i] / (peak || 1)) * Math.min(1, i / (rate * 0.002), (out.length - i) / fade)
  cache.set(midi, buffer)
  return buffer
}

export function createBand(ctx) {
  const cache = new Map()
  const master = ctx.createGain(); master.gain.value = 0.95
  const body = ctx.createBiquadFilter(); body.type = 'lowpass'; body.frequency.value = 3400
  const warm = ctx.createBiquadFilter(); warm.type = 'peaking'; warm.frequency.value = 210; warm.gain.value = 3.5; warm.Q.value = 0.8
  const limiter = ctx.createDynamicsCompressor(); limiter.threshold.value = -12; limiter.ratio.value = 5
  const room = ctx.createConvolver(), wet = ctx.createGain(); wet.gain.value = 0.22
  const ir = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.8), ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2 }
  room.buffer = ir
  body.connect(warm); warm.connect(master)
  const bells = ctx.createGain(); bells.gain.value = 1; bells.connect(master)
  master.connect(limiter); master.connect(room); room.connect(wet); wet.connect(limiter); limiter.connect(ctx.destination)

  const string = (midi, time, gain, pan = 0) => {
    const src = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner()
    src.buffer = pluck(ctx, midi, cache); g.gain.value = gain; p.pan.value = pan
    src.connect(g); g.connect(p); p.connect(body); src.start(time)
  }
  const bell = (midi, time, gain) => {
    for (const [ratio, level, decay] of [[1, 1, 1.7], [2.76, 0.35, 0.8], [5.4, 0.14, 0.35]]) {
      const osc = ctx.createOscillator(), g = ctx.createGain()
      osc.frequency.value = freq(midi) * ratio
      g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(gain * level, time + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, time + decay)
      osc.connect(g); g.connect(bells); osc.start(time); osc.stop(time + decay + 0.05)
    }
  }
  // Um compasso: baixo em 1-4-7 (3-3-2), dedilhado entre eles e a melodia por cima.
  const playBar = (index, t0) => {
    const { bar: [name, ...melody], bells: shine } = BARS[index % BARS.length]
    const [root, fifth, a, b, c] = CHORDS[name]
    const at = step => t0 + step * STEP + (Math.random() - 0.5) * 0.008
    string(root, at(0), 0.5, -0.15); string(fifth, at(3), 0.36, -0.15); string(root, at(6), 0.38, -0.15)
    ;[[1, a], [2, b], [4, a], [5, c], [7, b]].forEach(([step, note]) => string(note, at(step), 0.17, 0.25))
    for (const [step, note] of melody) { string(note, at(step), 0.55, 0.02); if (shine) bell(note + 12, at(step), 0.075) }
    if (shine && index % 2 === 0) bell(91, at(0), 0.025)
  }
  return { playBar, master }
}

// Toca em laço, agendando sempre um pouco à frente. Precisa ser criado dentro de um toque da pessoa.
export function startMilonga() {
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  const ctx = new Ctx(), band = createBand(ctx)
  let index = 0, next = ctx.currentTime + 0.12
  const fill = () => { if (ctx.state === 'running') while (next < ctx.currentTime + 2.6) { band.playBar(index++, next); next += BAR_SECONDS } }
  const timer = window.setInterval(fill, 400)
  ctx.resume().then(fill).catch(() => {})
  return { pause: () => ctx.suspend(), resume: () => ctx.resume().then(fill), stop: () => { window.clearInterval(timer); ctx.close().catch(() => {}) } }
}
