import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { addItem, listItems, removeItem, updateItem } from '../data/bucketList'
import { CATEGORIES, counts, pickIdea, roulettePool } from '../data/bucketIdeas'
import { addSticker, listStickers, removeSticker, updateSticker } from '../data/bucketStickers'
import { bookmarkFor, bookmarkIndex, buildPages, resolvePage, yearOf } from '../data/notebookPages'
import { loadBookmark, saveBookmark } from '../data/notebook'
import { changedFields, countChanges, describeChange, diffItems } from '../data/notebookLive'
import { useLiveNotebook } from './notebook/useLiveNotebook'
import { StickerLayer, StickerSheet } from './StickerLayer'
import { Idea, Level, Memory, PhotoInHand } from './notebook/entries'
import PaperSelect from './notebook/PaperSelect'
import Ribbon from './notebook/Ribbon'
import { createFold } from './notebook/createFold'
import '../styles/bucket.css'

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
// Posição no ano (0 a 1), para pôr o ponto na régua dos meses.
const yearPosition = value => { const d = new Date(value); if (Number.isNaN(d.getTime())) return 0; const start = new Date(d.getFullYear(), 0, 1); const end = new Date(d.getFullYear() + 1, 0, 1); return Math.min(1, Math.max(0, (d - start) / (end - start))) }
const narrow = () => window.matchMedia?.('(max-width: 860px)').matches
const COVER_KEY = 'caderno-aberto'
const wasOpened = () => { try { return window.sessionStorage.getItem(COVER_KEY) === '1' } catch { return false } }
const rememberOpened = () => { try { window.sessionStorage.setItem(COVER_KEY, '1') } catch { /* sem armazenamento: a capa volta na próxima visita */ } }
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const wait = ms => new Promise(resolve => window.setTimeout(resolve, ms))

// Recolhe o elemento antes de ele sair da lista (altura vai a zero), para o resto subir com suavidade.
async function collapse(id) {
  const el = document.getElementById(id)
  if (!el || reduceMotion()) return
  el.style.height = `${el.offsetHeight}px`
  void el.offsetHeight
  el.classList.add('is-leaving')
  await wait(400)
}

const FILTERS = [['', 'Tudo'], ...CATEGORIES.map(entry => [entry.key, entry.label])]
const pageOf = (pages, id) => pages.findIndex(page => page.items.some(item => item.id === id))
const byline = (me, item) => (item.author === me ? 'ideia sua' : me === 'admin' ? 'ideia dela' : 'ideia dele')
const NOTHING = { save: () => {}, finish: () => {}, undo: () => {}, remove: () => {}, error: () => {}, zoom: () => {}, write: () => {} }
const GHOST = 'ao-vivo'
const putFirst = (list, item) => [item, ...(list || []).filter(entry => entry.id !== item.id)]
// Antes da primeira medição (um instante), valores aproximados.
const GUESS = { heights: {}, room: { ideas: 480, ideasMore: 540, year: 400, yearMore: 540 } }

export default function BucketList({ role }) {
  const me = role === 'admin' ? 'admin' : 'user'
  const who = item => byline(me, item)
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [category, setCategory] = useState('')
  const [form, setForm] = useState({ title: '', category: 'bobagem', level: 2 })
  const [adding, setAdding] = useState(false)
  const [lastIdea, setLastIdea] = useState(null)
  const [active, setActive] = useState(null)
  const [arrived, setArrived] = useState(null)
  const [at, setAt] = useState(0)
  const [jump, setJump] = useState(null)
  const [metrics, setMetrics] = useState(GUESS)
  const [fold] = useState(createFold)
  const [wide, setWide] = useState(() => !narrow())
  const [cover, setCover] = useState(() => (wasOpened() ? 'open' : 'closed'))
  const [stickers, setStickers] = useState([])
  const [sheetOpen, setSheetOpen] = useState(false)
  const [picked, setPicked] = useState(null)
  const [fresh, setFresh] = useState(null)
  const [zoom, setZoom] = useState(null)
  const [written, setWritten] = useState(null)
  const [striking, setStriking] = useState(null)
  const [erasing, setErasing] = useState(null)
  const [rubbing, setRubbing] = useState(null)
  const [bookmark, setBookmark] = useState(null)
  const gesture = useRef(null)
  const dragged = useRef(false)
  const bookEl = useRef(null)
  const measureEl = useRef(null)
  const [draw, setDraw] = useState({ running: false, scan: null, chosen: null, maxLevel: 5 })
  const timer = useRef(null)
  const typer = useRef(null)
  const noticeTimer = useRef(null)

  const load = useCallback(() => listItems().then(list => { setItems(list); setError('') }).catch(err => { console.error(err); setError('Não foi possível carregar a lista. Confira se a tabela bucket_items existe no Supabase.'); setItems(current => current ?? []) }), [])
  const loadStickers = useCallback(() => listStickers().then(setStickers).catch(err => console.error(err)), [])
  useEffect(() => { load(); loadStickers(); loadBookmark().then(setBookmark).catch(err => console.error(err)) }, [load, loadStickers])

  // ----- sincronia com quem está no outro aparelho -----
  // Nada muda na página enquanto alguém daqui escreve numa linha, vira a folha ou grava: a novidade espera.
  const work = useRef(0) // gravações e animações em andamento
  const writes = useRef(0)
  const latest = useRef({})
  useEffect(() => { latest.current = { items, active, category } })
  const waiting = useRef({})
  const busyHere = () => work.current > 0 || Boolean(latest.current.active) || fold.busy() || Boolean(gesture.current) || document.body.classList.contains('bk-dragging')
  const during = async task => { work.current += 1; try { return await task() } finally { work.current -= 1; writes.current += 1 } }
  const applyItems = async (next, by) => {
    const before = latest.current.items
    const diff = diffItems(before || [], next)
    if (!before || !countChanges(diff)) { setItems(next); return }
    const one = countChanges(diff) === 1
    const [done, undone, removed, added] = [diff.done[0], diff.undone[0], diff.removed[0], diff.added[0]]
    // uma mudança só: ela acontece à vista, como se a caneta estivesse na página
    if (one && !reduceMotion()) {
      if (done) { setStriking(done.id); await wait(1150); await collapse(`idea-${done.id}`); setStriking(null); setArrived(done.id); window.setTimeout(() => setArrived(current => (current === done.id ? null : current)), 5200) }
      if (undone) { setErasing(undone.id); await wait(750); await collapse(`memory-${undone.id}`); setErasing(null) }
      if (removed) { setRubbing(removed.id); await wait(600); await collapse(`${removed.done ? 'memory' : 'idea'}-${removed.id}`); setRubbing(null) }
      if (added && !added.done && !live.writing) { setWritten(added.id); window.setTimeout(() => setWritten(current => (current === added.id ? null : current)), 2400) }
    }
    setItems(next)
    if (added) live.settle()
    const text = describeChange(diff, by, me)
    if (text) flash(text)
  }
  const pull = async (what, by) => {
    if (!waiting.current) return
    const mine = waiting.current[what] = { by }
    const current = () => waiting.current?.[what] === mine
    try {
      // se alguém daqui gravou enquanto a resposta vinha, ela já está velha: busca outra vez
      let data, version
      do {
        while (busyHere()) { await wait(250); if (!current()) return }
        version = writes.current
        data = await (what === 'itens' ? listItems() : what === 'adesivos' ? listStickers() : loadBookmark())
        if (!current()) return
      } while (busyHere() || version !== writes.current)
      if (what === 'itens') await during(() => applyItems(data, by))
      else if (what === 'adesivos') setStickers(old => (JSON.stringify(old) === JSON.stringify(data) ? old : data))
      else setBookmark(old => (JSON.stringify(old) === JSON.stringify(data) ? old : data))
    } catch (err) { console.error(err) } // tenta de novo na próxima atualização
  }
  useEffect(() => { waiting.current = {}; return () => { waiting.current = null } }, [])
  const live = useLiveNotebook({ me, onChange: (what, by) => { pull(what, by) } })
  const { write } = live
  useEffect(() => { write(form.title.trim() ? { kind: 'nova', text: form.title, category: form.category } : null) }, [form.title, form.category, write])
  const ghosting = live.writing?.kind === 'nova'
  // Mede a escrita de verdade (numa folha escondida) para saber quantas linhas cabem em cada página.
  useLayoutEffect(() => {
    const el = measureEl.current
    if (!el) return undefined
    const measure = () => {
      const sheet = el.querySelector('.bk-page-sheet')
      if (!sheet?.offsetHeight) return
      const css = window.getComputedStyle(sheet)
      const free = sheet.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom) - el.querySelector('.bk-folio').offsetHeight
      const lh = parseFloat(window.getComputedStyle(el.querySelector('.bk-page-body')).getPropertyValue('--lh')) || 30
      const room = {}
      for (const head of el.querySelectorAll('[data-head]')) room[head.dataset.head] = Math.floor((free - head.offsetHeight) / lh) * lh
      const heights = {}
      for (const row of el.querySelectorAll('[data-row]')) heights[row.dataset.row] = row.offsetHeight
      const next = { heights, room }
      setMetrics(current => (JSON.stringify(current) === JSON.stringify(next) ? current : next))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(measure)
    for (const node of el.querySelectorAll('.bk-page-sheet, .bk-ideas')) observer.observe(node)
    return () => observer.disconnect()
  }, [items, wide, ghosting])
  useEffect(() => {
    const media = window.matchMedia?.('(max-width: 860px)')
    if (!media) return undefined
    const onChange = () => setWide(!media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])
  useEffect(() => {
    if (!picked) return undefined
    const off = event => { if (!event.target.closest?.('.bk-sticker')) setPicked(null) }
    document.addEventListener('pointerdown', off)
    return () => document.removeEventListener('pointerdown', off)
  }, [picked])
  useEffect(() => {
    return () => { window.clearInterval(timer.current); window.clearInterval(typer.current); window.clearTimeout(noticeTimer.current); fold.clear() }
  }, [fold])

  const flash = text => { setNotice(text); window.clearTimeout(noticeTimer.current); noticeTimer.current = window.setTimeout(() => setNotice(''), 4000) }
  const fail = text => { setError(text); setNotice('') }

  // ----- páginas -----
  const all = items || []
  const total = counts(all)
  const ideasOf = list => list.filter(item => !item.done && (!category || item.category === category))
  const livedOf = list => list.filter(item => item.done && (!category || item.category === category)).sort((a, b) => new Date(b.doneAt) - new Date(a.doneAt))
  const yearsOf = list => {
    const found = [...new Set(list.filter(item => item.done).map(item => yearOf(item.doneAt)).filter(Boolean))].sort((a, b) => b - a)
    return found.length ? found : [new Date().getFullYear()]
  }
  const ideas = ideasOf(all)
  // a frase que o outro está escrevendo agora ocupa a primeira linha, a lápis
  const ghost = live.writing?.kind === 'nova' && live.writing.text.trim() && !active && (!category || category === live.writing.category) ? { id: GHOST, title: live.writing.text, note: '', photos: [], category: live.writing.category, author: live.writing.by, done: false } : null
  const theirs = live.writing && (live.writing.by === me ? 'você está escrevendo em outra tela…' : live.writing.by === 'admin' ? 'ele está escrevendo…' : 'ela está escrevendo…')
  const years = yearsOf(all)
  const pages = buildPages({ ideas: ghost ? [ghost, ...ideas] : ideas, lived: livedOf(all), years, wide, room: metrics.room, heightOf: item => metrics.heights[`${item.done ? 'd' : 'i'}-${item.id}`] ?? 90 })
  const thisYear = new Date().getFullYear()
  const last = pages.length - 1
  const here = Math.min(at, last)
  const spread = Math.floor(here / 2)
  const pool = roulettePool(all, { maxLevel: draw.maxLevel, category })

  // ----- virar a página -----
  // "Folha" = página dupla no computador, página única no celular. A página de verdade dobra (createFold);
  // a que aparece embaixo e o verso são as vizinhas, que já ficam prontas e escondidas.
  const sheet = wide ? spread : here
  const lastSheet = wide ? Math.floor(last / 2) : last
  const sheetOf = index => (wide ? Math.floor(index / 2) : index)
  const closed = cover !== 'open'
  const turnTo = (to, target, corner = 'bottom') => {
    const forward = to > sheet
    const key = index => pages[index]?.key
    const roles = wide
      ? forward ? { front: key(sheet * 2 + 1), back: key(to * 2), under: key(to * 2 + 1) } : { front: key(sheet * 2), back: key(to * 2 + 1), under: key(to * 2) }
      : forward ? { front: key(sheet), back: 'verso', under: key(to) } : { front: key(to), back: 'verso', under: key(sheet) }
    const box = bookEl.current
    return { id: `${sheet}>${to}`, roles, wide, corner, w: wide ? box.clientWidth / 2 : box.clientWidth, h: box.clientHeight, mirrored: wide && !forward, reverse: !wide && !forward,
      commit: () => { flushSync(() => { setAt(target); setJump(null); setActive(null) }); jump?.done?.() } }
  }
  // Vai até uma página (número) ou até a página onde está uma ideia (id); resolve quando chegar.
  // (espera um quadro: se a lista acabou de mudar, as páginas são medidas de novo antes)
  const goTo = async goal => { fold.flush(); setPicked(null); await new Promise(window.requestAnimationFrame); return new Promise(done => { setJump({ goal, done }) }) }
  const step = delta => { fold.flush(); setJump(current => (current ? current : { step: delta })) }
  useEffect(() => {
    if (!jump || closed) return
    const wanted = jump.step ? (sheet + jump.step) * (wide ? 2 : 1) : typeof jump.goal === 'string' ? pageOf(pages, jump.goal) : jump.goal
    const target = wanted < 0 ? here : Math.min(wanted, last)
    const to = Math.min(sheetOf(target), lastSheet)
    if (to === sheet || wanted < 0 || reduceMotion()) { window.requestAnimationFrame(() => { if (wanted >= 0) setAt(target); setJump(null); jump.done?.() }); return }
    fold.begin(turnTo(to, target))
    fold.release(true, { ms: wide ? 780 : 620, lift: bookEl.current.clientHeight * (wide ? 0.13 : 0.1), ease: fold.smooth })
  }, [jump]) // eslint-disable-line react-hooks/exhaustive-deps

  // ----- puxar a página com o dedo/mouse -----
  // O canto acompanha o dedo; ao soltar, passou de um tanto (ou foi um peteleco) = vira; senão volta.
  const blocked = target => target.closest('input, textarea, select, label, .bk-sticker, .bk-edit, .bk-controls, .bk-note-card, .bk-ribbon, .bk-select, .bk-cover-leaf')
  const pullStart = event => {
    dragged.current = false
    if (closed || fold.busy() || event.button > 0 || !event.isPrimary || blocked(event.target)) return
    const rect = event.currentTarget.getBoundingClientRect()
    const side = !wide ? 'single' : event.clientX < rect.left + rect.width / 2 ? 'left' : 'right'
    gesture.current = { x0: event.clientX, y0: event.clientY, rect, side, id: event.pointerId, el: event.currentTarget, last: [event.clientX, performance.now()], vx: 0 }
  }
  const pullMove = event => {
    const g = gesture.current
    if (!g) { hover(event); return }
    if (event.pointerId !== g.id) return
    const dx = event.clientX - g.x0, dy = event.clientY - g.y0
    const now = performance.now()
    if (now - g.last[1] > 12) { g.vx = 0.6 * ((event.clientX - g.last[0]) / (now - g.last[1])) + 0.4 * g.vx; g.last = [event.clientX, now] }
    const w = wide ? g.rect.width / 2 : g.rect.width, h = g.rect.height
    if (!g.dir) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { gesture.current = null; return }
      if (Math.abs(dx) < 8) return
      const dir = dx < 0 && g.side !== 'left' ? 1 : dx > 0 && g.side !== 'right' ? -1 : 0
      if (!dir || sheet + dir < 0 || sheet + dir > lastSheet) { gesture.current = null; return }
      g.dir = dir
      g.y = (g.y0 - g.rect.top) / h
      g.corner = g.y < 0.4 ? 'top' : 'bottom'
      dragged.current = true
      g.el.setPointerCapture?.(g.id)
      document.body.classList.add('bk-dragging')
      setPicked(null)
      const to = sheet + dir
      fold.begin(turnTo(to, wide ? to * 2 : to, g.corner))
    }
    let x
    if (wide) {
      // o ponto que você segurou continua embaixo do mouse
      const from = g.rect.left + w
      const grab = Math.max(w * 0.35, Math.abs(g.x0 - from))
      x = (w * (event.clientX - from) * g.dir) / grab
    } else x = g.dir > 0 ? w + dx * 1.6 : -w + dx * 1.9
    const tilt = Math.min(1, Math.abs(g.y - 0.5) * 2)
    const lifted = Math.sin(Math.PI * Math.min(1, Math.max(0, (w - x) / (2 * w)))) * h * 0.14 * tilt
    const cy = g.corner === 'top' ? 0 : h
    fold.follow(x, cy + (g.corner === 'top' ? lifted : -lifted) + Math.max(-h * 0.3, Math.min(h * 0.3, dy)) * 0.6)
  }
  const pullEnd = event => {
    const g = gesture.current
    gesture.current = null
    document.body.classList.remove('bk-dragging')
    if (!g?.dir) return
    const flick = event.type === 'pointerup' && performance.now() - g.last[1] < 90 ? -g.vx * g.dir : 0
    const gone = !wide && g.dir < 0 ? 1 - fold.progress() : fold.progress()
    fold.letGo(event.type === 'pointerup' && flick > -0.35 && (gone > (wide ? 0.3 : 0.2) || flick > 0.3))
  }
  // arrastar por cima de uma foto ou da bolinha vira a página, não aperta o botão
  const swallow = event => { if (dragged.current) { dragged.current = false; event.preventDefault(); event.stopPropagation() } }
  // o canto de baixo: chegando perto com o mouse ele levanta; clicando, vira
  const cornerAt = event => {
    const rect = bookEl.current.getBoundingClientRect()
    if (rect.bottom - event.clientY > 64 || event.clientY > rect.bottom) return 0
    return rect.right - event.clientX < 64 && sheet < lastSheet ? 1 : event.clientX - rect.left < 64 && sheet > 0 ? -1 : 0
  }
  const hover = event => {
    if (event.pointerType !== 'mouse' || event.buttons || !wide || closed || jump || reduceMotion()) return
    const side = event.type === 'pointerleave' ? 0 : cornerAt(event)
    if (side) fold.peek(turnTo(sheet + side, (sheet + side) * 2)); else fold.unpeek()
  }
  const clickCorner = event => { if (!closed && event.target === event.currentTarget) { const side = cornerAt(event); if (side) step(side) } }
  useEffect(() => {
    if (cover !== 'open') return undefined
    const onKey = event => {
      if (event.target.closest?.('input, textarea, select, [contenteditable]')) return
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const create = async values => {
    setAdding(true); setError('')
    try {
      const created = await during(() => addItem({ ...values, title: values.title.trim(), author: me }))
      live.announce('itens'); setItems(list => putFirst(list, created)); setWritten(created.id); flash('Anotada na primeira página.')
      window.setTimeout(() => setWritten(current => (current === created.id ? null : current)), 2400)
      if (sheet > 0) goTo(0)
      return true
    }
    catch (err) { console.error(err); fail('Não foi possível adicionar. Tente de novo.'); return false } finally { setAdding(false) }
  }
  const submit = async event => {
    event.preventDefault()
    if (!form.title.trim()) { fail('Escreva a ideia primeiro.'); return }
    window.clearInterval(typer.current)
    if (await create(form)) { setForm(current => ({ ...current, title: '' })); setLastIdea(null) }
  }
  // A sugestão "é digitada" no campo, letra a letra, e continua editável.
  const suggest = () => {
    const idea = pickIdea(items || [], lastIdea)
    if (!idea) { flash('Vocês já usaram todas as sugestões. Agora é por conta de vocês.'); return }
    window.clearInterval(typer.current)
    setLastIdea(idea.id); setForm({ title: '', category: idea.category, level: idea.level })
    if (reduceMotion()) { setForm({ title: idea.text, category: idea.category, level: idea.level }); return }
    let n = 0
    typer.current = window.setInterval(() => { n += 2; setForm(current => ({ ...current, title: idea.text.slice(0, n) })); if (n >= idea.text.length) window.clearInterval(typer.current) }, 22)
  }

  // "before" = como a ideia estava quando a pessoa abriu para editar
  const lost = err => err?.code === 'PGRST116'
  const save = async (id, patch, before) => {
    const fields = before ? changedFields(before, patch) : patch
    if (!Object.keys(fields).length) return true
    try { const updated = await during(() => updateItem(id, fields)); live.announce('itens'); setItems(list => list.map(item => (item.id === id ? updated : item))); setError(''); flash('Salvo.'); return true }
    catch (err) { console.error(err); fail(lost(err) ? 'Essa ideia foi apagada enquanto você editava. Copie o texto antes de fechar.' : 'Não foi possível salvar. Tente de novo.'); return false }
  }
  // Fizemos: o visto é desenhado e a ideia é riscada à mão; a linha some do "Algum dia…", o caderno
  // vira até a página do ano e lá a lembrança é escrita (título, risco, data, frase e a polaroid presa).
  const finish = (item, patch) => during(async () => {
    try {
      const updated = await updateItem(item.id, patch)
      live.announce('itens')
      setActive(null); setDraw(current => (current.chosen?.id === item.id ? { ...current, chosen: null } : current))
      setStriking(item.id)
      await wait(reduceMotion() ? 0 : 1150)
      await collapse(`idea-${item.id}`)
      setStriking(null); setItems(list => list.map(entry => (entry.id === item.id ? updated : entry))); setError('')
      await goTo(item.id)
      setArrived(item.id)
      window.setTimeout(() => setArrived(current => (current === item.id ? null : current)), 5200)
      flash('Riscada!')
    } catch (err) { console.error(err); setStriking(null); fail(lost(err) ? 'Essa ideia foi apagada em outra tela.' : 'Não foi possível guardar. Tente de novo.') }
  })
  // Desmarcar: o risco é apagado e a lembrança volta para "Algum dia…".
  const undo = item => during(async () => {
    try {
      const updated = await updateItem(item.id, { done: false, doneAt: null })
      live.announce('itens')
      setErasing(item.id)
      await wait(reduceMotion() ? 0 : 750)
      await collapse(`memory-${item.id}`)
      setErasing(null)
      setItems(list => list.map(entry => (entry.id === item.id ? updated : entry))); flash('Voltou para “Algum dia…”.')
    } catch (err) { console.error(err); setErasing(null); fail('Não foi possível desfazer. Tente de novo.') }
  })
  // Excluir: passa a borracha.
  const remove = item => during(async () => {
    try {
      await removeItem(item.id); live.announce('itens'); setActive(null)
      setRubbing(item.id)
      await wait(reduceMotion() ? 0 : 600)
      await collapse(item.done ? `memory-${item.id}` : `idea-${item.id}`)
      setRubbing(null)
      setItems(list => list.filter(entry => entry.id !== item.id)); flash('Apagada.')
    } catch (err) { console.error(err); setRubbing(null); fail('Não foi possível excluir. Tente de novo.') }
  })
  const handlers = { save, finish, undo, remove, error: fail, zoom: setZoom, write }

  // ----- adesivos -----
  const placeSticker = async sticker => {
    try {
      const created = await during(() => addSticker({ ...sticker, author: me }))
      live.announce('adesivos'); setStickers(list => [...list.filter(entry => entry.id !== created.id), created]); setFresh(created.id); setPicked(null)
      window.setTimeout(() => setFresh(current => (current === created.id ? null : current)), 900)
    } catch (err) { console.error(err); fail('Não foi possível colar o adesivo. Confira se a tabela bucket_stickers existe no Supabase.') }
  }
  const changeSticker = async (sticker, patch) => {
    setStickers(list => list.map(entry => (entry.id === sticker.id ? { ...entry, ...patch } : entry)))
    try { await during(() => updateSticker(sticker.id, patch)); live.announce('adesivos') } catch (err) { console.error(err); fail('Não foi possível mexer no adesivo.') }
  }
  const dropSticker = async sticker => {
    setPicked(null); setStickers(list => list.filter(entry => entry.id !== sticker.id))
    try { await during(() => removeSticker(sticker.id)); live.announce('adesivos') } catch (err) { console.error(err); fail('Não foi possível tirar o adesivo.'); loadStickers() }
  }

  // ----- sorteio -----
  const land = pick => setDraw(current => ({ ...current, running: false, scan: null, chosen: pick }))
  const drawNow = () => {
    if (draw.running || !pool.length) return
    window.clearInterval(timer.current)
    const pick = pool[Math.floor(Math.random() * pool.length)]
    if (reduceMotion()) { land(pick); return }
    setDraw(current => ({ ...current, running: true, chosen: null, scan: pool[0].title }))
    let ticks = 0
    timer.current = window.setInterval(() => {
      ticks += 1
      if (ticks >= 16) { window.clearInterval(timer.current); land(pick) } else setDraw(current => ({ ...current, scan: pool[ticks % pool.length].title }))
    }, 85)
  }
  const openCapture = async item => { await goTo(item.id); setActive({ id: item.id, kind: 'capture' }) }
  const openCover = () => {
    rememberOpened()
    if (reduceMotion()) { setCover('open'); return }
    setCover('opening')
    window.setTimeout(() => setCover('open'), narrow() ? 950 : 1250)
  }

  const open = form.title.trim().length > 0
  const tabs = [{ label: 'Algum dia', index: 0 }, ...years.map(year => ({ label: String(year), index: pages.findIndex(page => page.type === 'year' && page.year === year) }))]
  const tabOn = tab => { const page = pages[here]; return tab.index === 0 ? page?.type === 'ideas' : page?.type === 'year' && String(page.year) === tab.label }

  // as linhas que são medidas só mudam quando a lista muda
  const measured = useMemo(() => {
    const row = item => { const Row = item.done ? Memory : Idea; return <div key={item.id} data-row={`${item.done ? 'd' : 'i'}-${item.id}`}><Row ghost item={item} who={byline(me, item)} handlers={NOTHING} /></div> }
    return <><ul className="bk-ideas">{(items || []).filter(item => !item.done).map(row)}</ul><ul className="bk-ideas bk-memories">{(items || []).filter(item => item.done).map(row)}</ul></>
  }, [items, me])

  // Os adesivos e o marcador ficam na página em que foram postos; se ela deixou de existir, na última da seção.
  const shown = stickers.map(sticker => { const index = resolvePage(pages, sticker.page); return index >= 0 ? { ...sticker, page: pages[index].key } : sticker })
  const markIndex = bookmarkIndex(pages, bookmark)
  const mark = async page => {
    const next = bookmarkFor(page), before = bookmark
    setBookmark(next)
    try { await during(() => saveBookmark(next)); live.announce('marcador'); flash(next ? 'Página marcada.' : 'Marcador tirado.') } catch (err) { console.error(err); setBookmark(before); fail('Não foi possível guardar o marcador.') }
  }
  // Uma fitinha por folha: no computador fica junto da lombada, na página marcada ou na da direita.
  const ribbon = index => {
    const mine = markIndex >= 0 && markIndex === index
    if (wide && !mine && (index % 2 === 0 || markIndex === index - 1)) return null
    const target = pages[index].type === 'blank' ? pages[index - 1] : pages[index]
    return <Ribbon laid={mine} away={markIndex >= 0 && !mine ? markIndex + 1 : 0} onMark={() => mark(target)} onClear={() => mark(null)} onGo={() => goTo(markIndex)} />
  }

  const ideasHead = <>
    <header className="bk-page-head">
      <h2>Algum dia… <small>{items === null ? '' : `${ideas.length} ${ideas.length === 1 ? 'ideia' : 'ideias'}`}</small></h2>
      <PaperSelect label="Categoria" value={category} options={FILTERS} onChange={value => { setCategory(value); setAt(0) }} />
    </header>
    <form className={`bk-compose ${open ? 'is-open' : ''}`} onSubmit={submit}>
      <div className="bk-field">
        <input aria-label="Nova ideia" className="bk-compose-input" maxLength={140} autoComplete="off" enterKeyHint="done" placeholder="Eu quero…" value={form.title} onChange={event => { window.clearInterval(typer.current); setForm({ ...form, title: event.target.value }) }} />
        <button type="button" className="bk-text-button bk-suggest" onClick={suggest} title="Sugerir uma ideia"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5" /></svg>Sugerir</button>
      </div>
      <div className="bk-controls"><div className="bk-controls-inner">
        <div className="bk-cats" role="radiogroup" aria-label="Categoria">
          {CATEGORIES.map(entry => <button key={entry.key} type="button" role="radio" aria-checked={form.category === entry.key} onClick={() => setForm({ ...form, category: entry.key })}>{entry.label}</button>)}
        </div>
        <div className="bk-compose-row"><Level value={form.level} onChange={level => setForm({ ...form, level })} /><button type="submit" className="bk-primary" disabled={adding}>{adding ? 'Adicionando…' : 'Adicionar'}</button></div>
      </div></div>
    </form>
  </>
  const smallHead = title => <header className="bk-page-head small"><h2>{title}</h2></header>
  const yearHead = (year, count) => <>
    <header className="bk-year-head"><h2><span className="bk-year">{year}</span><small>{count} {count === 1 ? 'riscada' : 'riscadas'}{year === thisYear ? ' este ano' : ''}</small></h2></header>
    <div className="bk-ruler" aria-hidden="true">
      <ol>{MONTHS.map(month => <li key={month}>{month}</li>)}</ol>
      <div className="bk-ruler-line">
        {livedOf(all).filter(item => yearOf(item.doneAt) === year).map(item => <button type="button" tabIndex={-1} key={item.id} className="bk-ruler-dot" style={{ left: `${yearPosition(item.doneAt) * 100}%` }} title={item.title} onClick={() => goTo(item.id)} />)}
        {year === thisYear && <span className="bk-ruler-now" style={{ left: `${yearPosition(new Date().toISOString()) * 100}%` }}>hoje</span>}
      </div>
    </div>
  </>
  const marks = (...names) => names.filter(Boolean).join(' ')
  // o balão só avisa quando a linha que está sendo escrita não está à vista
  const writingId = live.writing && (live.writing.kind === 'nova' ? GHOST : live.writing.item)
  const elsewhere = theirs && !pages.slice(at, at + (wide ? 2 : 1)).some(page => page.items.some(item => item.id === writingId)) && !(live.writing.kind === 'nova' && !live.writing.text.trim()) ? theirs : ''
  const liveOf = item => (live.writing?.item === item.id ? { note: live.writing.kind === 'fizemos' && live.writing.text ? `“${live.writing.text}”` : theirs, title: live.writing.kind === 'editar' ? live.writing.text : '' } : null)
  const modeOf = item => (active?.id === item.id ? active.kind : null)

  const renderPage = (page, index) => {
    const prev = index > 0 && !(wide && index % 2)
    const next = index < last && !(wide && index % 2 === 0)
    const head = page.type === 'ideas' ? (page.n === 1 ? ideasHead : smallHead('Algum dia…')) : page.type === 'year' ? (page.n === 1 ? yearHead(page.year, page.total) : smallHead(page.year)) : null
    return <>
      {head}
      <div className="bk-page-body">
        {page.type === 'ideas' && (items === null ? <p className="bk-empty">Abrindo o caderno…</p>
          : page.items.length ? <ul className={`bk-ideas ${draw.chosen ? 'has-pick' : ''}`}>{page.items.map((item, i) => <Idea key={item.id} live={item.id === GHOST ? { note: theirs, self: true } : liveOf(item)} item={item} index={i} who={who(item)} mode={modeOf(item)} setMode={setActive} picked={draw.chosen?.id === item.id} fx={marks(written === item.id && 'is-written', striking === item.id && 'is-striking', rubbing === item.id && 'is-rubbing')} handlers={handlers} />)}</ul>
            : <p className="bk-empty">{all.length ? 'Nada por aqui com esse filtro.' : 'Página em branco. Escreva a primeira ideia.'}</p>)}
        {page.type === 'year' && (page.items.length ? <ul className="bk-ideas bk-memories">{page.items.map((item, i) => <Memory key={item.id} live={liveOf(item)} item={item} index={i} who={who(item)} mode={modeOf(item)} setMode={setActive} arriving={arrived === item.id} fx={marks(erasing === item.id && 'is-erasing', rubbing === item.id && 'is-rubbing')} handlers={handlers} />)}</ul>
          : <p className="bk-empty soft">Nada riscado em {page.year} ainda. Quando vocês fizerem a primeira, ela aparece aqui, com foto e tudo.</p>)}
      </div>
      <footer className="bk-folio">
        <i className="bk-page-no">{index + 1}{!wide && <small> de {pages.length}</small>}</i>
        {prev && <button type="button" className="bk-corner-turn prev" onClick={() => step(-1)} aria-label="Página anterior"><span aria-hidden="true" /></button>}
        {next && <button type="button" className="bk-corner-turn next" onClick={() => step(1)} aria-label="Próxima página"><span aria-hidden="true" /></button>}
      </footer>
      <StickerLayer page={page.key} stickers={shown} selected={picked} fresh={fresh} onSelect={setPicked} onChange={changeSticker} onRemove={dropSticker} />
      {ribbon(index)}
    </>
  }
  // Páginas montadas: a atual, as duas vizinhas (prontas para virar) e o destino, quando é longe.
  const goal = typeof jump?.goal === 'string' ? pageOf(pages, jump.goal) : jump?.goal ?? here
  const mounted = pages.map((page, index) => ({ page, index, away: Math.abs(sheetOf(index) - sheet) })).filter(({ index, away }) => away <= 1 || sheetOf(index) === sheetOf(goal))

  return <section className="bk" aria-label="Caderno de sonhos">
    <h1 className="sr-only">Caderno de sonhos</h1>
    <div className={`bk-toolbar ${closed ? 'is-hidden' : ''}`}>
      <span className="bk-tally">{total.done} de {total.todo + total.done} riscadas</span>
      <p role="status" className="bk-status" key={notice || elsewhere || ''}>{notice || elsewhere}</p>
      <span className="bk-tools">
        <button type="button" className="bk-tool" disabled={!pool.length || draw.running || closed} onClick={drawNow}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5" /></svg>Sortear uma</button>
        <button type="button" className="bk-tool" disabled={closed} aria-expanded={sheetOpen} onClick={() => setSheetOpen(value => !value)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h11l5 5v11H4z" /><path d="M15 4v5h5" /></svg>Adesivos</button>
      </span>
    </div>
    {error && <div role="alert" className="bk-error">{error} <button type="button" className="bk-text-button" onClick={() => { setError(''); load() }}>Tentar de novo</button></div>}

    {!closed && <nav className="bk-tabs" aria-label="Seções do caderno">{tabs.map((tab, i) => <button key={tab.label} type="button" style={{ '--i': i }} aria-current={tabOn(tab) ? 'page' : undefined} onClick={() => goTo(tab.index)}>{tab.label}</button>)}</nav>}

    <div ref={el => { bookEl.current = el; fold.set('book', el) }} className={`bk-book is-${cover} ${wide ? 'is-wide' : 'is-narrow'}`} onPointerDown={pullStart} onPointerMove={pullMove} onPointerUp={pullEnd} onPointerCancel={pullEnd} onPointerLeave={hover} onClick={clickCorner} onClickCapture={swallow} onDragStart={event => event.preventDefault()}>
      <span className="bk-spine" aria-hidden="true" />
      {mounted.map(({ page, index, away }) => <section key={page.key} ref={el => fold.set(page.key, el)} className={`bk-page-sheet is-${page.type} ${wide ? (index % 2 ? 'bk-right' : 'bk-left') : 'bk-single'} ${away ? 'is-near' : ''}`} data-sticker-page={away || page.type === 'blank' ? undefined : page.key} aria-label={`Página ${index + 1} de ${pages.length}`} aria-hidden={away ? true : undefined} inert={closed || away > 0}>{renderPage(page, index)}</section>)}
      {!wide && <div ref={el => fold.set('verso', el)} className="bk-page-sheet bk-single is-near is-verso" aria-hidden="true"><div className="bk-page-body" /></div>}
      <div ref={el => { fold.set('fx-under', el?.children[0]); fold.set('fx-edge', el?.children[1]); fold.set('fx-gloss', el?.children[2]) }} className="bk-fold" aria-hidden="true"><div className="bk-fold-under"><i /></div><div className="bk-fold-edge" /><div className="bk-fold-gloss"><i /></div></div>

      {(draw.running || draw.chosen) && !closed && <aside className="bk-note-card" role="status">
        <span className="bk-tape" aria-hidden="true" />
        <span className="bk-eyebrow">Para hoje</span>
        {draw.chosen ? <>
          <h3>{draw.chosen.title}</h3>
          <div className="bk-hero-actions">
            <button type="button" className="bk-primary" onClick={() => openCapture(draw.chosen)}>Fizemos</button>
            <button type="button" className="bk-text-button" onClick={drawNow}>Outra</button>
            <Level label="até" value={draw.maxLevel} onChange={maxLevel => setDraw({ ...draw, maxLevel })} />
            <button type="button" className="bk-text-button bk-close" onClick={() => setDraw({ ...draw, chosen: null })} aria-label="Fechar o bilhete">×</button>
          </div>
        </> : <p className="bk-scan" key={draw.scan} aria-hidden="true">{draw.scan}</p>}
      </aside>}

      {cover !== 'open' && <div className="bk-leaf bk-cover-leaf">
        <div className="bk-leaf-face bk-cover">
          <span className="bk-cover-label"><small>caderno de</small>sonhos<small>dele &amp; dela · desde 2026</small></span>
          <button type="button" className="bk-cover-open" onClick={openCover} disabled={cover === 'opening'}>Abrir o caderno</button>
          <span className="bk-cover-elastic" aria-hidden="true" />
        </div>
        <div className="bk-leaf-face bk-leaf-back bk-endpaper" aria-hidden="true"><p>Este caderno é nosso.<br /><span>Para guardar o que a gente quer viver e o que já viveu.</span></p></div>
      </div>}

      {/* a folha escondida onde a escrita é medida */}
      <div ref={measureEl} className="bk-measure" aria-hidden="true" inert>
        <div className="bk-page-sheet bk-single">
          <div data-head="ideas">{ideasHead}</div><div data-head="ideasMore">{smallHead('Algum dia…')}</div><div data-head="year">{yearHead(thisYear, 1)}</div><div data-head="yearMore">{smallHead(thisYear)}</div>
          <div className="bk-page-body">
            {measured}
            {ghost && <ul className="bk-ideas"><div data-row={`i-${GHOST}`}><Idea ghost item={ghost} who="" handlers={NOTHING} /></div></ul>}
          </div>
          <footer className="bk-folio"><i className="bk-page-no">1</i></footer>
        </div>
      </div>
    </div>
    {sheetOpen && <StickerSheet onPlace={placeSticker} onClose={() => setSheetOpen(false)} />}
    {zoom && <PhotoInHand zoom={zoom} onClose={() => setZoom(null)} />}
  </section>
}
