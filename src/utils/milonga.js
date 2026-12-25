// "Noite Feliz" em milonga (arranjo em scripts/milonga.py). Um tocador só para o site: o toque no botão da
// página inicial já libera o som, e a música atravessa a transição até a cena.
const SRC = '/audio/noite-feliz-milonga.mp3'
let audio = null, fade = 0
const get = () => { if (!audio) { audio = new Audio(SRC); audio.preload = 'auto'; audio.loop = true; audio.volume = 0 } return audio }
const to = (volume, ms, done) => {
  window.clearInterval(fade)
  const from = audio.volume, start = performance.now()
  fade = window.setInterval(() => {
    const t = Math.min(1, (performance.now() - start) / ms)
    audio.volume = from + (volume - from) * t
    if (t === 1) { window.clearInterval(fade); done?.() }
  }, 40)
}
export const milonga = {
  load: () => { get() },
  // devolve false quando o navegador ainda exige um toque da pessoa
  play: () => { const el = get(); to(0.9, 2200); return el.play().then(() => true, () => false) },
  pause: () => { if (audio) to(0, 400, () => audio.pause()) },
  stop: () => { if (audio) to(0, 700, () => { audio.pause(); audio.currentTime = 0 }) },
}
