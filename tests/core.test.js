import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calendarContent } from '../src/utils/calendar.js'
import { callHasEnded } from '../src/utils/callTime.js'
import { validLink } from '../src/utils/url.js'
import { buildDefaultPlanning, cloneBlock, createBlock, defaultDate, normalizePlanning, BLOCK_TYPES, INTERACTIVE_TYPES } from '../src/data/blocks.js'
import { templates } from '../src/data/templates.js'
import { CALL_GROUPS, READY_CALLS, keepLink } from '../src/data/readyCalls.js'
import { DESIGN, alignRects, artboardSize, autoArrange, boundsOf, distributeRects, ensureFrames, resizeRect, snapMove, stackOrder } from '../src/data/canvasLayout.js'
import { patternOptions, patternStyle, shapeDefs, shapeStyle, variants, withAlpha } from '../src/data/visuals.js'
import { backMatrix, foldAt } from '../src/utils/pageFold.js'
import { bookmarkFor, bookmarkIndex, buildPages, packPages, resolvePage } from '../src/data/notebookPages.js'
import { cleanCard, cleanGame, closedLine, missing, phaseOf, repeated, score, shuffle } from '../src/data/bingo.js'

test('bingo: fecha linha, coluna, 5 ou 7 quaisquer, ou tudo', () => {
  assert.deepEqual(closedLine([3, 5, 4], 3, 'linha'), [3, 4, 5])
  assert.equal(closedLine([1, 4, 7], 3, 'linha'), null)
  assert.deepEqual(closedLine([1, 4, 7], 3, 'coluna'), [1, 4, 7])
  assert.equal(closedLine([3, 4, 5], 3, 'coluna'), null)
  assert.equal(closedLine([0, 4, 8], 3, 'linha'), null)
  assert.equal(closedLine([2, 3, 4], 4, 'linha'), null)
  assert.equal(closedLine([0, 2, 4, 6], 3, 'cinco'), null)
  assert.ok(closedLine([0, 2, 4, 6, 8], 3, 'cinco'))
  assert.equal(closedLine([0, 1, 2, 3, 4, 9], 4, 'sete'), null)
  assert.ok(closedLine([0, 1, 2, 3, 4, 9, 15], 4, 'sete'))
  assert.equal(closedLine([0, 1, 2, 3, 4, 5, 6, 7], 3, 'cheia'), null)
  assert.ok(closedLine([0, 1, 2, 3, 4, 5, 6, 7, 8], 3, 'cheia'))
  assert.equal(missing([0, 1], 3, 'linha'), 1)
  assert.equal(missing([0, 1], 3, 'coluna'), 2)
  assert.equal(missing([0, 1], 3, 'sete'), 5)
})

test('bingo: cartela de outra partida não vale, fases e placar', () => {
  const { match, history } = cleanGame({ match: { id: 'p2', size: 3, rule: 'linha', players: {} }, history: [{ id: 'p1', winner: 'user' }, { id: 'x', winner: 'outro' }] })
  const words = 'abcdefghi'.split('')
  const old = cleanCard({ match: 'p1', words, ready: true, marks: [0] }, match)
  assert.deepEqual([old.ready, old.marks.length, old.words.join('')], [false, 0, ''])
  const full = cleanCard({ match: 'p2', words, ready: true, marks: [0, 0, 99, -1, 'x'] }, match)
  assert.deepEqual(full.marks, [0])
  assert.equal(cleanCard({ match: 'p2', words: words.slice(1), ready: true }, match).ready, false)
  assert.equal(phaseOf(match, { admin: full, user: old }), 'palavras')
  assert.equal(phaseOf(match, { admin: full, user: full }), 'jogo')
  assert.equal(phaseOf({ ...match, winner: 'admin' }, { admin: full, user: full }), 'fim')
  assert.deepEqual(score({ match: { ...match, winner: 'admin' }, history }), { admin: 1, user: 1 })
  assert.equal(repeated(['Você', '', ' voce ', '']), 2)
  assert.equal(repeated(words), -1)
  assert.deepEqual(shuffle(words).sort(), words)
})

test('caderno: cada página enche até o rodapé e nada se perde', () => {
  const list = Array.from({ length: 23 }, (_, i) => ({ id: `i${i}`, h: i % 3 ? 60 : 90 }))
  const pages = packPages(list, item => item.h, 400, 520)
  assert.deepEqual(pages.flat(), list)
  pages.forEach((page, i) => assert.ok(page.reduce((sum, item) => sum + item.h, 0) <= (i ? 520 : 400)))
  assert.deepEqual(packPages([], () => 60, 400, 520), [[]])
  assert.equal(packPages([{ h: 900 }, { h: 60 }], item => item.h, 400, 520).length, 2)
})

test('caderno: adesivo e marcador continuam aparecendo quando as páginas mudam', () => {
  const room = { ideas: 180, ideasMore: 180, year: 180, yearMore: 180 }
  const ideas = Array.from({ length: 7 }, (_, i) => ({ id: `i${i}` }))
  const make = height => buildPages({ ideas, lived: [], years: [2026], wide: false, heightOf: () => height, room })
  const many = make(60), few = make(30)
  assert.deepEqual(many.map(page => page.key), ['algum-dia', 'algum-dia-2', 'algum-dia-3', 'ano-2026'])
  assert.equal(resolvePage(few, 'algum-dia-3'), 1)
  assert.equal(resolvePage(few, 'ano-2024'), -1)
  const mark = bookmarkFor(many[1])
  assert.deepEqual(mark, { page: 'algum-dia-2', item: 'i3' })
  assert.equal(bookmarkIndex(few, mark), 0)
  assert.equal(bookmarkIndex(few, { page: 'algum-dia', item: null }), 0)
  assert.equal(bookmarkIndex(few, null), -1)
})

test('caderno: a folha dobra sem esticar e termina deitada no lugar certo', () => {
  const w = 500, h = 700
  assert.equal(foldAt({ w, h, x: w, y: h }), null)
  const end = foldAt({ w, h, x: -w, y: h })
  assert.deepEqual(backMatrix(end, w, { shift: w }).map(v => Math.round(v) + 0), [1, 0, 0, 1, 0, 0])
  assert.deepEqual(backMatrix(end, w, { mirrored: true }).map(v => Math.round(v) + 0), [1, 0, 0, 1, 0, 0])
  const area = points => Math.abs(points.reduce((sum, p, i) => { const q = points[(i + 1) % points.length]; return sum + p.x * q.y - q.x * p.y }, 0)) / 2
  for (const [x, y] of [[400, 600], [0, 300], [-300, 900], [200, -400]]) {
    const fold = foldAt({ w, h, x, y })
    assert.ok(Math.hypot(fold.x, fold.y - h) <= w + 0.01)
    assert.ok(Math.abs(area(fold.front) + area(fold.folded) - w * h) < 1)
  }
})
import { changedFields, cleanWriting, countChanges, describeChange, diffItems } from '../src/data/notebookLive.js'

test('caderno ao vivo: diferenças, avisos e só os campos mexidos', () => {
  const a = { id: 'a', title: 'A', done: false }, b = { id: 'b', title: 'B', done: false }
  const added = diffItems([a], [b, a])
  assert.equal(countChanges(added), 1)
  assert.equal(describeChange(added, 'user', 'admin'), 'Ela anotou “B”')
  assert.equal(describeChange(added, 'admin', 'admin'), '')
  assert.equal(describeChange(diffItems([a, b], [{ ...a, done: true }, b]), 'admin', 'user'), 'Ele riscou “A”')
  assert.equal(diffItems([a, b], [a]).removed[0].id, 'b')
  assert.equal(countChanges(diffItems([a, b], [{ ...a }, { ...b }])), 0)
  assert.deepEqual(changedFields({ title: 'A', note: '', photos: ['x'] }, { title: 'A', note: 'nova', photos: ['x'] }), { note: 'nova' })
})

test('caderno ao vivo: mensagem estranha é ignorada e texto é cortado', () => {
  assert.equal(cleanWriting(null), null)
  assert.equal(cleanWriting({ sid: 's', by: 'x', kind: 'nova', text: 'oi' }), null)
  assert.equal(cleanWriting({ sid: 's', by: 'user', kind: 'editar', text: 'oi' }), null)
  assert.equal(cleanWriting({ sid: 's', by: 'user', kind: 'nova', text: 'a'.repeat(999) }).text.length, 140)
  assert.equal(cleanWriting({ sid: 's', by: 'user', kind: 'nova', text: { a: 1 } }).text, '')
})

test('validLink aceita só http/https', () => {
  assert.equal(validLink('https://discord.com'), true)
  assert.equal(validLink('http://exemplo.com/a'), true)
  assert.equal(validLink('javascript:alert(1)'), false)
  assert.equal(validLink('data:text/html,x'), false)
  assert.equal(validLink('discord.com'), false)
})

test('calendário usa UID estável e SEQUENCE da revisão', () => {
  const base = { date: '2026-12-01T20:00', title: 'Call; com, vírgula', subtitle: 'linha1\nlinha2', eventDuration: 90, eventId: 'abc', revision: 3 }
  const first = calendarContent(base, new Date('2026-11-01T00:00:00Z'))
  const moved = calendarContent({ ...base, date: '2026-12-02T21:00', revision: 4 }, new Date('2026-11-02T00:00:00Z'))
  assert.match(first, /UID:rebeca-call-abc@nosso-encontro/)
  assert.match(first, /SEQUENCE:3/)
  assert.match(moved, /UID:rebeca-call-abc@nosso-encontro/)
  assert.match(moved, /SEQUENCE:4/)
  assert.match(first, /SUMMARY:Call\x5c; com\x5c, vírgula/)
  assert.match(first, /DESCRIPTION:linha1\\nlinha2/)
  assert.equal(calendarContent({ ...base, date: 'inválida' }), null)
})

test('callHasEnded considera duração + 2h', () => {
  const planning = { date: '2026-10-03T20:00', eventDuration: 60 }
  const start = new Date(planning.date).getTime()
  assert.equal(callHasEnded(planning, start + 60 * 60000), false)
  assert.equal(callHasEnded(planning, start + 3 * 60 * 60000 + 1), true)
  assert.equal(callHasEnded({ date: '' }, Date.now()), false)
})

test('defaultDate é sempre no futuro (amanhã às 20h)', () => {
  const from = new Date(2026, 10, 15, 9, 30)
  assert.equal(defaultDate(from), '2026-11-16T20:00')
})

test('registro antigo (sem blocks) é migrado preservando conteúdo', () => {
  const legacy = {
    title: 'Noite de jogos', subtitle: 'Só nós duas', date: '2026-12-05T21:00', showDate: true, showCountdown: true, countdownStyle: 'blocks',
    showCallButton: true, callUrl: 'https://meet.example.com/x', callButtonLabel: 'Entrar', showCalendar: true,
    showActivities: true, activities: [{ id: 1, name: 'Jogar', duration: '30 min' }], showTools: true, tools: [{ id: 1, name: 'Discord', url: 'https://discord.com' }],
    showNote: true, noteTitle: 'Oi', noteText: 'Saudade', footerMessage: 'te amo', style: 'neon', fontSize: 'custom', customFontSize: 21, textAlign: 'center',
  }
  const result = normalizePlanning(legacy)
  const types = result.blocks.map(b => b.type)
  for (const type of ['heading', 'text', 'date', 'countdown', 'button', 'calendar', 'activities', 'links', 'note']) assert.ok(types.includes(type), type)
  assert.equal(result.blocks.find(b => b.type === 'heading').props.text, 'Noite de jogos')
  assert.equal(result.blocks.find(b => b.type === 'button').props.url, 'https://meet.example.com/x')
  assert.equal(result.blocks.find(b => b.type === 'activities').span, 8)
  assert.equal(result.blocks.find(b => b.type === 'links').span, 4)
  assert.equal(result.style, 'neon')
  assert.equal(result.textAlign, 'center')
  assert.equal(result.baseFontSize, 21)
  assert.equal(result.blockEntrance, 'none')
  assert.equal(result.title, 'Noite de jogos')
})

test('registro novo preserva blocos e completa campos ausentes', () => {
  const block = { id: 'b1', type: 'text', span: 6, props: { text: 'oi' }, style: { size: 30 } }
  const result = normalizePlanning({ blocks: [block, { nada: true }] })
  assert.equal(result.blocks.length, 1)
  assert.equal(result.blocks[0].id, 'b1')
  assert.equal(result.blocks[0].span, 6)
  assert.equal(result.blocks[0].style.size, 30)
  assert.equal(result.accentColor, '#bd7184')
})

test('config vazia vira o padrão com data no futuro', () => {
  const result = normalizePlanning({})
  assert.ok(result.blocks.length > 0)
  assert.ok(new Date(result.date).getTime() > Date.now() - 1000)
  assert.deepEqual(Object.keys(buildDefaultPlanning()).includes('blocks'), true)
})

test('todo tipo de bloco pode ser criado e clonado com ids novos', () => {
  for (const type of BLOCK_TYPES) {
    const block = createBlock(type)
    assert.equal(block.type, type)
    assert.ok(block.span >= 1 && block.span <= 12)
    const copy = cloneBlock(block)
    assert.notEqual(copy.id, block.id)
    if (block.props.items) assert.notEqual(copy.props.items[0].id, block.props.items[0].id)
  }
})

test('blocos interativos: padrões válidos e clone remapeia a resposta certa do quiz', () => {
  for (const type of INTERACTIVE_TYPES) assert.ok(BLOCK_TYPES.includes(type), type)
  const quiz = createBlock('quiz')
  assert.ok(quiz.props.options.some(option => option.id === quiz.props.correctId))
  const copy = cloneBlock(quiz)
  assert.ok(copy.props.options.some(option => option.id === copy.props.correctId))
  assert.notEqual(copy.props.correctId, quiz.props.correctId)
  assert.ok(createBlock('rsvp').props.options.length >= 2)
})

test('modelos de layout só usam tipos e colunas válidos', () => {
  for (const template of Object.values(templates)) {
    for (const block of template.build()) {
      assert.ok(BLOCK_TYPES.includes(block.type))
      assert.ok(block.span >= 1 && block.span <= 12)
    }
  }
})

test('convites prontos: chaves únicas, desenhos que existem e link da call mantido', () => {
  assert.ok(READY_CALLS.length >= 30); assert.equal(new Set(READY_CALLS.map(item => item.key)).size, READY_CALLS.length)
  for (const call of READY_CALLS) {
    assert.ok(!templates[call.key], call.key); assert.ok(CALL_GROUPS.some(group => group.key === call.group)); assert.ok(TEMPLATES.some(item => item.key === call.art), call.art)
    const blocks = call.build(); for (const block of blocks) assert.ok(BLOCK_TYPES.includes(block.type) && block.span >= 1 && block.span <= 12)
    const quiz = blocks.find(block => block.type === 'quiz'); if (quiz) assert.ok(quiz.props.options.some(option => option.id === quiz.props.correctId))
    assert.equal(keepLink([{ type: 'button', props: { url: 'https://meet.example/a' } }], blocks).find(block => block.type === 'button').props.url, 'https://meet.example/a')
  }
})

test('texturas e molduras são CSS válido (sem chaves vazias nem vírgulas faltando)', () => {
  for (const [key] of patternOptions) {
    const css = patternStyle(key, '#bd7184', '#31292d')
    if (key === 'none') { assert.deepEqual(css, {}); continue }
    assert.ok(css.backgroundImage, key)
    // as texturas quebradas antes tinham "cor 1px" sem vírgula dentro de gradientes
    assert.doesNotMatch(css.backgroundImage, /\d(px|%)\s+(transparent|rgba?\(|#)/, key)
    const opens = (css.backgroundImage.match(/\(/g) || []).length
    const closes = (css.backgroundImage.match(/\)/g) || []).length
    assert.equal(opens, closes, `parênteses desbalanceados em ${key}`)
  }
  for (const key of ['minimal', 'soft', 'editorial', 'neon', 'cyberpunk', 'vaporwave', 'glass', 'three-d', 'toy-3d', 'hologram', 'laser', 'matrix', 'sunset', 'bubblegum', 'metal', 'paper-cut', 'terminal', 'custom']) {
    assert.ok(variants[key], `moldura antiga ${key} precisa continuar existindo`)
  }
  assert.equal(withAlpha('#ff0000', 0.5), 'rgba(255, 0, 0, 0.5)')
})

test('formas ajustam o conteúdo: recuo, proporção e centralização acompanham o recorte', () => {
  for (const [key, def] of Object.entries(shapeDefs)) {
    const { css, center, masked } = shapeStyle(key, 24, 0)
    assert.ok(def.radius || def.mask, `${key} precisa de recorte`)
    if (def.mask) { assert.ok(masked && css.maskImage, key); assert.ok(def.pad && def.aspect, `${key} precisa de recuo e proporção`) }
    if (def.pad) assert.match(css.padding, /%/, key)
    if (def.center) assert.equal(css.display, 'flex', key)
    assert.equal(center, Boolean(def.center))
  }
  assert.match(shapeStyle('circle', 0, 10).css.padding, /calc\(15% \+ 10px\)/)
  assert.equal(shapeStyle('custom', 40).css.borderRadius, '40px')
  assert.equal(shapeStyle('inexistente', 0).css.borderRadius, shapeDefs.rounded.radius)
})

const block = (id, type, frame, extra = {}) => ({ id, type, props: {}, style: {}, span: 12, frame: frame ? { desktop: frame } : undefined, ...extra })

test('canvas: ímã encosta em bordas/centros e devolve as guias', () => {
  const board = { width: 1200, height: 900 }
  const near = snapMove({ x: 598, y: 100, w: 100, h: 50 }, [], board, 6) // centro do bloco em 648? borda esquerda perto do centro (600)
  assert.equal(near.dx, 2)
  assert.deepEqual(near.guides[0], { axis: 'x', pos: 600 })
  const far = snapMove({ x: 300, y: 300, w: 100, h: 50 }, [{ x: 800, y: 700, w: 50, h: 50 }], board, 6)
  assert.equal(far.dx, 0); assert.equal(far.dy, 0); assert.deepEqual(far.guides, [])
  const align = snapMove({ x: 497, y: 0, w: 100, h: 40 }, [{ x: 500, y: 200, w: 80, h: 80 }], board, 6)
  assert.equal(align.dx, 3)
})

test('canvas: alinhar e distribuir', () => {
  const rects = [{ id: 'a', x: 100, y: 0, w: 100, h: 50 }, { id: 'b', x: 300, y: 80, w: 200, h: 50 }, { id: 'c', x: 700, y: 20, w: 100, h: 90 }]
  assert.deepEqual(alignRects(rects, 'left', DESIGN.desktop), { a: { x: 100 }, b: { x: 100 }, c: { x: 100 } })
  assert.deepEqual(alignRects(rects, 'right', DESIGN.desktop).b, { x: 600 })
  assert.deepEqual(alignRects([rects[0]], 'center', { width: 1200, height: 900 }), { a: { x: 550 } }) // um só: alinha à prancheta
  const spread = distributeRects(rects, 'x')
  assert.equal(spread.a.x, 100); assert.equal(spread.c.x, 700)
  assert.equal(spread.b.x, 100 + 100 + (700 + 100 - 100 - 400) / 2) // espaços iguais
  assert.deepEqual(distributeRects(rects.slice(0, 2), 'x'), {})
  assert.deepEqual(boundsOf(rects), { x: 100, y: 0, w: 700, h: 130 })
})

test('canvas: redimensionar por alça respeita mínimo e proporção', () => {
  const r = { x: 100, y: 100, w: 200, h: 100 }
  assert.deepEqual(resizeRect(r, 'e', 50, 0), { x: 100, y: 100, w: 250, h: 100 })
  assert.deepEqual(resizeRect(r, 'nw', 20, 10), { x: 120, y: 110, w: 180, h: 90 })
  assert.equal(resizeRect(r, 'e', -500, 0).w, 24)
  const keep = resizeRect(r, 'se', 100, 0, { keepAspect: true })
  assert.equal(keep.w / keep.h, 2)
})

test('canvas: blocos sem quadro vão para baixo; ordem de leitura vem de y e x', () => {
  const blocks = [block('a', 'heading', { x: 100, y: 50, w: 700 }), block('b', 'text', null), block('c', 'image', { x: 20, y: 10, w: 300, h: 200 })]
  const placed = ensureFrames(blocks, 'desktop', 1200)
  assert.ok(placed[1].frame.desktop.y > 50, 'o sem quadro fica abaixo')
  assert.equal(placed[0], blocks[0]) // os que já têm quadro não mudam
  assert.deepEqual(stackOrder(placed).map(b => b.id), ['c', 'a', 'b'])
  const size = artboardSize({ blocks: placed, canvas: { desktop: { width: 1200, minHeight: 100 } } }, 'desktop')
  assert.ok(size.height > placed[1].frame.desktop.y)
})

test('canvas: organizar em linhas usa as colunas e não passa da prancheta', () => {
  const list = [block('a', 'heading', null, { span: 12 }), block('b', 'text', null, { span: 8 }), block('c', 'links', null, { span: 4 }), block('d', 'note', null, { span: 6 })]
  const out = autoArrange(list, 1200, { margin: 80, gap: 24, top: 60 })
  const f = id => out.find(b => b.id === id).frame.desktop
  assert.equal(f('a').x, 80); assert.equal(f('a').w, 1040)
  assert.equal(f('b').y, f('c').y) // 8 + 4 colunas na mesma linha
  assert.ok(f('c').x > f('b').x)
  assert.ok(f('d').y > f('b').y)
  for (const b of out) assert.ok(b.frame.desktop.x + b.frame.desktop.w <= 1200 - 80 + 1)
})

test('canvas: registro com layoutMode canvas ganha quadros ao normalizar', () => {
  const result = normalizePlanning({ layoutMode: 'canvas', blocks: [{ id: 'x', type: 'text', props: { text: 'oi' } }] })
  assert.ok(result.blocks[0].frame.desktop.w > 0)
  assert.equal(result.canvas.mobile.custom, false)
  assert.equal(normalizePlanning({}).layoutMode, 'grid')
})

import { IDEAS, counts, pickIdea, roulettePool } from '../src/data/bucketIdeas.js'

test('lista: sorteio evita ideias já usadas e filtra a roleta', () => {
  const used = IDEAS.slice(1).map(idea => ({ title: idea.text.toUpperCase() }))
  assert.equal(pickIdea(used, null, () => 0).id, 0)
  assert.equal(pickIdea(used, 0, () => 0), null)
  const items = [{ done: false, level: 2, category: 'comida' }, { done: false, level: 5, category: 'comida' }, { done: true, level: 1, category: 'comida' }, { done: false, level: 1, category: 'jogo' }]
  assert.equal(roulettePool(items, { maxLevel: 3 }).length, 2)
  assert.equal(roulettePool(items, { maxLevel: 5, category: 'comida' }).length, 2)
})

test('lista: contagens por situação e categoria', () => {
  assert.deepEqual(counts([]).total, 0)
  const result = counts([{ done: true, category: 'bobagem' }, { done: false, category: 'sonho' }, { done: false, category: 'sonho' }])
  assert.equal(result.done, 1); assert.equal(result.todo, 2); assert.equal(result.byCategory.sonho, 2)
})

import { fromDateInput, toDateInput } from '../src/data/bucketIdeas.js'
test('lista: data editável ida e volta sem mudar de dia', () => {
  for (const day of ['2026-01-01', '2026-11-14', '2026-12-31']) assert.equal(toDateInput(fromDateInput(day)), day)
  assert.equal(fromDateInput(''), null)
  assert.equal(fromDateInput('14/11/2026'), null)
})

import { cleanName, fromWire, isCursorVisible, prune, readableOn, readProfile, toWire, validColor } from '../src/lib/presence.js'
test('cursores: perfil, cor legível e coordenadas entre telas', () => {
  assert.equal(cleanName('  Ana   Clara  da Silva Santos Oliveira '), 'Ana Clara da Silva')
  assert.equal(validColor('#bd7184'), true); assert.equal(validColor('red'), false)
  assert.equal(readableOn('#31292d'), '#ffffff'); assert.equal(readableOn('#f1cdd5'), '#31292d')
  const store = { getItem: () => JSON.stringify({ name: ' Gabi ', color: 'nope' }) }
  assert.deepEqual(readProfile('user', store), { name: 'Gabi', color: '#bd7184' })
  assert.deepEqual(readProfile('admin', { getItem: () => { throw new Error('x') } }), { name: 'Amor', color: '#3f8c87' })
  const wire = toWire(720, 300, 500, 1440)
  assert.deepEqual(wire, { x: 0.5, y: 800 })
  assert.deepEqual(fromWire(wire, 390, 700), { left: 195, top: 100 })
  assert.equal(toWire(-50, 0, 0, 100).x, 0); assert.equal(toWire(500, 0, 0, 100).x, 1)
})
test('cursores: visibilidade por rota, ociosidade e expiração', () => {
  const now = 100000
  const mouse = { path: '/links', x: 0.5, y: 10, kind: 'mouse', seen: now - 1000, moved: now - 10000 }
  assert.equal(isCursorVisible(mouse, now, '/links'), true)
  assert.equal(isCursorVisible(mouse, now, '/'), false)
  assert.equal(isCursorVisible({ ...mouse, kind: 'touch' }, now, '/links'), false)
  assert.equal(isCursorVisible({ ...mouse, moved: now - 30000 }, now, '/links'), false)
  assert.equal(isCursorVisible({ ...mouse, x: undefined }, now, '/links'), false)
  const peers = { a: mouse, b: { ...mouse, seen: now - 20000 } }
  assert.deepEqual(Object.keys(prune(peers, now)), ['a'])
  assert.equal(prune({ a: mouse }, now) !== undefined, true)
})

import { STICKERS, STICKER_KINDS, pageKey, stickerLabel } from '../src/data/stickerKinds.js'

test('adesivos têm chaves únicas e válidas para o banco', () => {
  assert.equal(new Set(STICKER_KINDS).size, STICKERS.length)
  for (const kind of STICKER_KINDS) assert.match(kind, /^[a-z-]{2,24}$/)
  assert.equal(stickerLabel('coracao'), 'Coração')
  assert.equal(stickerLabel('nada'), 'Adesivo')
})

test('páginas dos adesivos seguem o formato do banco', () => {
  assert.equal(pageKey(2026), 'ano-2026')
  assert.equal(pageKey(null), 'algum-dia')
  assert.equal(pageKey('algum-dia', 3), 'algum-dia-3')
  assert.equal(pageKey(2025, 2), 'ano-2025-2')
  assert.match(pageKey(2025, 12), /^(algum-dia|ano-[0-9]{4})(-[0-9]{1,3})?$/)
  assert.match(pageKey(2025), /^(algum-dia|ano-[0-9]{4})$/)
})

import { hourFor, skyAt } from '../src/utils/pampaSky.js'
import { cleanInitials, constellation } from '../src/utils/starLetters.js'

test('céu dos pampas: dia sem estrelas, noite com estrelas, qualquer hora válida', () => {
  assert.equal(skyAt(12).stars, 0)
  assert.equal(skyAt(23).stars, 1)
  for (let h = 0; h <= 24; h += 0.25) assert.match(skyAt(h).top, /^#[0-9a-f]{6}$/)
  assert.ok(hourFor('anoitecer', 0) < 20 && hourFor('anoitecer', 500) > 21.3)
  // sem saltos: nenhuma cor muda mais de 4 níveis entre dois quadros do anoitecer
  const parts = sky => [sky.top, sky.mid, sky.low, sky.ground].flatMap(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)))
  for (let s = 0; s < 70; s += 1 / 30) { const a = parts(skyAt(hourFor('anoitecer', s))), b = parts(skyAt(hourFor('anoitecer', s + 1 / 30))); assert.ok(a.every((v, i) => Math.abs(v - b[i]) <= 4)) }
  assert.ok(true)
})

test('iniciais viram constelação', () => {
  assert.equal(cleanInitials('gé 1r!x'), 'GER')
  assert.equal(constellation('').lines.length, 0)
  for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') assert.ok(constellation(letter).stars.length >= 2)
})

import { FONTS, GROUPS, PALETTES, TEMPLATES, cleanVale, guessTemplate } from '../src/data/voucherStyles.js'
import { COSTUMES, cleanMessenger, costumeOf } from '../src/data/messenger.js'
import { ITEMS, OCCASIONS, cleanScene, itemOf, occasionOf, setOccasion, toggleItem } from '../src/data/sceneItems.js'
test('vales antigos ganham modelo pelo nome e valores inválidos viram o padrão', () => {
  assert.equal(guessTemplate('Vale filme'), 'cinema')
  assert.equal(guessTemplate('Vale ficar acordado a noite toda'), 'noite')
  assert.equal(guessTemplate('Vale café na cama'), 'cafe')
  const vale = cleanVale({ title: 'Vale massagem', tone: 'rosa', format: 'xx', font: null })
  assert.deepEqual([vale.template, vale.tone, vale.format, vale.to], ['carinho', 'lavanda', 'ingresso', 'Rebeca'])
  assert.equal(cleanVale({ title: 'Oi', template: 'nada' }).template, 'tulipa')
})

test('vales: pelo menos 50 modelos únicos, com cor, letra e categoria que existem', () => {
  assert.ok(TEMPLATES.length >= 50); assert.equal(new Set(TEMPLATES.map(item => item.key)).size, TEMPLATES.length)
  for (const item of TEMPLATES) { assert.ok(GROUPS.some(group => group.key === item.group), item.key); assert.ok(PALETTES.some(tone => tone.key === item.tone), item.key); assert.ok(FONTS.some(font => font.key === item.font), item.key); assert.equal(cleanVale({ ...item, template: item.key }).title, item.title) }
  for (const group of GROUPS) assert.ok(TEMPLATES.filter(item => item.group === group.key).length >= 6, group.key)
})

test('mensageiro: valores desconhecidos voltam ao padrão e textos são limitados', () => {
  const look = cleanMessenger({ hat: 'x', person: 'ela', title: 'a'.repeat(90), text: null, extra: 1 })
  assert.equal(look.hat, 'gaucho'); assert.equal(look.person, 'ela'); assert.equal(look.title.length, 60); assert.equal(look.text, ''); assert.equal('extra' in look, false)
  assert.deepEqual(cleanMessenger(undefined), cleanMessenger({}))
})
test('mensageiro: toda fantasia usa peças existentes e é reconhecida', () => {
  assert.equal(new Set(COSTUMES.map(item => item.key)).size, COSTUMES.length)
  for (const { key, look } of COSTUMES) { const clean = cleanMessenger(look); assert.equal(costumeOf(clean), key); assert.equal(costumeOf({ ...clean, person: 'gato', title: 'Oi' }), key) }
  assert.equal(costumeOf({ ...cleanMessenger(COSTUMES[0].look), item: 'pizza' }), null)
})
test('cena: elementos únicos, lugares válidos e sem amontoar', () => {
  assert.ok(ITEMS.length >= 50); assert.equal(new Set(ITEMS.map(item => item.key)).size, ITEMS.length)
  for (const { items } of OCCASIONS) for (const key of items) assert.ok(itemOf(key), key)
  const base = cleanScene(undefined)
  assert.deepEqual(base.radio.wide, [0.1, 800]); assert.ok(base.fogueira && base.cuia && base.tulipas && !base.arvore)
  const full = cleanScene({ items: Object.fromEntries(ITEMS.map(item => [item.key, {}])) })
  for (const item of ITEMS) if (item.kind !== 'tela') for (const layout of ['wide', 'narrow']) { const [x, y] = full[item.key][layout]; assert.ok(x > 0 && x < 1 && y >= 50 && y <= 895, item.key) }
  assert.deepEqual(cleanScene({ items: { ...base, xis: {}, gato: { wide: [9, 9], narrow: 'x' } } }).gato.wide, [0.99, 600])
})
test('cena: ligar, tirar e trocar de ocasião não mexe no resto', () => {
  const base = cleanScene(undefined), withDog = toggleItem(base, 'cachorro')
  assert.deepEqual(withDog.fogueira, base.fogueira); assert.deepEqual(toggleItem(withDog, 'cachorro'), base)
  const xmas = setOccasion(withDog, 'natal'); assert.equal(occasionOf(xmas), 'natal'); assert.deepEqual(xmas.cachorro, withDog.cachorro)
  assert.equal(occasionOf(toggleItem(xmas, 'arvore')), null); assert.deepEqual(setOccasion(xmas, 'nenhuma'), withDog)
  assert.ok(toggleItem(xmas, 'radio').radio)
})
