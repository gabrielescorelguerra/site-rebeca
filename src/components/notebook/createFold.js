import { backMatrix, foldAt } from '../../utils/pageFold'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const polygon = points => (points.length > 2 ? `polygon(${points.map(p => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(',')})` : 'polygon(0 0, 0 0, 0 0)')
const smooth = t => 0.5 - Math.cos(Math.PI * t) / 2
const settle = t => 1 - (1 - t) ** 3

// O motor da virada. As páginas são as de verdade (nenhuma cópia): a de cima é recortada na linha da dobra,
// o verso é a próxima página já desenhada, refletida nessa linha. Tudo é escrito direto no DOM.
export function createFold() {
  const parts = new Map()
  let run = null
  let frame = 0

  const set = (name, el) => { if (el) parts.set(name, el); else parts.delete(name) }
  const part = name => parts.get(name)

  const clear = () => {
    window.cancelAnimationFrame(frame)
    if (!run) return
    for (const el of run.touched) for (const prop of ['visibility', 'zIndex', 'clipPath', 'transform', 'willChange']) el.style[prop] = ''
    part('book')?.classList.remove('is-turning')
    run = null
  }

  const draw = () => {
    const { w, h, mirrored, wide, front, back } = run
    const fold = foldAt({ w, h, x: run.x, y: run.y, corner: run.corner })
    const under = part('fx-under'), gloss = part('fx-gloss'), edge = part('fx-edge')
    for (const el of [under, gloss, edge]) if (el) el.style.visibility = fold ? 'visible' : 'hidden'
    if (!fold) { if (front) front.style.clipPath = ''; if (back) back.style.visibility = 'hidden'; return }
    const { n, m, dist } = fold
    if (front) front.style.clipPath = polygon(mirrored ? fold.front.map(p => ({ x: w - p.x, y: p.y })) : fold.front)
    if (back) {
      back.style.visibility = 'visible'
      back.style.clipPath = polygon(fold.folded.map(p => ({ x: mirrored ? p.x : w - p.x, y: p.y })))
      back.style.transform = `matrix(${backMatrix(fold, w, { mirrored, shift: wide ? w : 0 }).map(v => v.toFixed(5)).join(',')})`
    }
    if (!under || !gloss || !edge) return
    // luz e sombra: seguem a linha da dobra
    const lift = clamp(dist / (w * 0.5), 0, 1) * clamp((2 * w - dist) / (w * 0.35), 0, 1)
    const angle = Math.atan2(n.y, n.x)
    const base = `translateX(${wide ? w : 0}px) scaleX(${mirrored ? -1 : 1})`
    for (const el of [under, gloss]) { el.style.width = `${w}px`; el.style.transform = base }
    const strip = (el, width, side) => { el.style.opacity = String(lift); el.style.width = `${width}px`; el.style.transform = `translate(${m.x}px, ${m.y}px) rotate(${angle + (side < 0 ? Math.PI : 0)}rad) translateY(-50%)` }
    strip(under.firstChild, clamp(dist * 0.4, 0, 110), -1)
    gloss.style.clipPath = polygon(fold.folded.map(fold.reflect))
    strip(gloss.firstChild, clamp(dist * 0.5, 0, w * 0.55), 1)
    // a borda solta faz sombra em quem está embaixo
    const free = fold.folded.filter(p => Math.abs(p.x - w) < 0.6).map(p => p.y)
    const top = Math.min(...free), bottom = Math.max(...free)
    edge.style.opacity = free.length > 1 && bottom - top > 4 ? String(lift) : '0'
    edge.style.height = `${Math.max(0, bottom - top)}px`
    const [a, b, c, d, e, f] = backMatrix(fold, w)
    edge.style.transform = `${base} matrix(${a},${b},${c},${d},${e + c * top},${f + d * top}) translateX(-100%)`
  }

  // roles: { front, back, under } = nomes das páginas; reverse = a folha entra (celular, voltando)
  const begin = ({ id, roles, w, h, wide, mirrored = false, reverse = false, corner = 'bottom', commit }) => {
    if (run?.id === id && run.peek) { window.cancelAnimationFrame(frame); run.peek = false; run.commit = commit; return }
    clear()
    const front = part(roles.front), back = part(roles.back), under = part(roles.under)
    run = { id, front, back, w, h, wide, mirrored, reverse, corner, commit, x: reverse ? -w : w, y: corner === 'top' ? 0 : h, touched: [front, back, under].filter(Boolean) }
    const show = (el, z) => { if (el) { el.style.visibility = 'visible'; el.style.zIndex = z } }
    show(under, 1); show(front, 3); show(back, 5)
    for (const el of [front, back]) if (el) el.style.willChange = 'transform, clip-path'
    part('book')?.classList.add('is-turning')
    draw()
  }

  const finish = done => { const commit = run?.commit; if (done) commit?.(); clear() }

  // leva o canto até o fim (done) ou de volta para o lugar
  const release = (done, { ms, lift = 0, ease = settle } = {}) => {
    if (!run) return
    window.cancelAnimationFrame(frame)
    run.peek = false
    const { w, h, corner } = run
    const x0 = run.x, y0 = run.y, cy = corner === 'top' ? 0 : h
    const x1 = done !== run.reverse ? -w : w
    const time = ms ?? 200 + (Math.abs(x1 - x0) / (2 * w)) * 420
    const start = performance.now()
    run.settling = done
    const tick = now => {
      const t = clamp((now - start) / time, 0, 1), k = ease(t)
      run.x = x0 + (x1 - x0) * k
      run.y = y0 + (cy - y0) * k - Math.sin(Math.PI * k) * lift * (corner === 'top' ? -1 : 1)
      if (t >= 1) { finish(done); return }
      draw()
      frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)
  }

  // segue o dedo com um tiquinho de inércia
  const follow = (x, y) => {
    if (!run) return
    run.tx = clamp(x, -run.w, run.w); run.ty = y
    if (run.following) return
    run.following = true
    const tick = () => {
      if (!run?.following) return
      run.x += (run.tx - run.x) * 0.42; run.y += (run.ty - run.y) * 0.42
      draw()
      frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)
  }
  const letGo = (done, options) => { if (run) { run.following = false; if (run.tx !== undefined) { run.x = run.tx; run.y = run.ty } release(done, options) } }

  // o canto levanta um pouco quando o mouse chega perto
  const peek = options => {
    if (run) return
    begin(options)
    run.peek = true
    const { w, h, corner } = run
    const start = performance.now(), cy = corner === 'top' ? 0 : h
    const tick = now => {
      const k = settle(clamp((now - start) / 320, 0, 1))
      run.x = w - 58 * k; run.y = cy - 40 * k * (corner === 'top' ? -1 : 1)
      draw()
      if (k < 1) frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)
  }

  return {
    set, begin, release, follow, letGo, peek, clear,
    unpeek: () => { if (run?.peek) release(false, { ms: 240 }) },
    // termina na hora a virada em andamento (para quem vira várias páginas seguidas)
    flush: () => { if (run) finish(run.settling === true) },
    busy: () => Boolean(run && !run.peek),
    progress: () => (run ? (run.w - (run.tx ?? run.x)) / (2 * run.w) : 0),
    smooth,
  }
}
