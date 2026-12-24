// "Noite Feliz" em milonga, gravada com instrumentos de amostras (o arranjo está em scripts/milonga.py).
// Precisa ser criada dentro de um toque da pessoa: os navegadores não deixam tocar sozinha.
const SRC = '/audio/noite-feliz-milonga.mp3'

export function preloadMilonga() {
  const audio = new Audio(SRC)
  audio.preload = 'auto'; audio.loop = true
  return audio
}
export function createPlayer(audio) {
  let fade = 0
  const to = (volume, ms, done) => {
    window.clearInterval(fade)
    const from = audio.volume, start = performance.now()
    fade = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / ms)
      audio.volume = from + (volume - from) * t
      if (t === 1) { window.clearInterval(fade); done?.() }
    }, 40)
  }
  return {
    play: () => { to(0.9, 900); return audio.play() },
    pause: () => to(0, 350, () => audio.pause()),
    stop: () => { window.clearInterval(fade); audio.pause() },
  }
}
