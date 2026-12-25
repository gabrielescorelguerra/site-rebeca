// Elementos que dá para pôr na cena dos pampas. Medidas na escala da cena (900 de altura).
// kind: chao (fica na grama), ceu (flutua) ou tela (cobre a cena inteira). size: [largura, altura]. far: prefere o fundo do campo.
// spot: lugar próprio, em [x da largura, y]; sem ele, o lugar é escolhido sozinho.
const ground = (group, rows) => rows.map(([key, label, w, h, extra]) => ({ key, label, group, kind: 'chao', size: [w, h], ...extra }))
const sky = (group, rows) => rows.map(([key, label, w, h, extra]) => ({ key, label, group, kind: 'ceu', size: [w, h], ...extra }))
const full = (group, rows) => rows.map(([key, label]) => ({ key, label, group, kind: 'tela', size: [100, 100] }))

export const GROUPS = [{ key: 'cantinho', label: 'Cantinho' }, { key: 'natureza', label: 'Natureza' }, { key: 'bichos', label: 'Bichos' }, { key: 'ceu', label: 'Céu' }, { key: 'datas', label: 'Datas' }]
// sempre na cena: são os botões
export const FIXED = [
  { key: 'radio', kind: 'chao', size: [110, 110], spot: { wide: [0.1, 800], narrow: [0.885, 872] } },
  { key: 'caderno', kind: 'chao', size: [190, 60], spot: { wide: [0.2, 862], narrow: [0.2, 874] } },
  { key: 'mensageiro', kind: 'chao', size: [190, 230], spot: { wide: [0.81, 812], narrow: [0.62, 742] } },
]
export const ITEMS = [
  ...ground('cantinho', [
    ['fogueira', 'Fogueira', 130, 180, { spot: { wide: [0.56, 778], narrow: [0.81, 786] } }], ['cuia', 'Chimarrão', 100, 130, { spot: { wide: [0.67, 854], narrow: [0.68, 868] } }],
    ['barraca', 'Barraca', 250, 150, { far: true }], ['piquenique', 'Piquenique', 170, 80], ['violao', 'Violão', 80, 160], ['telescopio', 'Telescópio', 120, 160], ['vitrola', 'Vitrola', 110, 130], ['bicicleta', 'Bicicleta', 160, 105],
    ['balanco', 'Balanço', 200, 210, { far: true }], ['rede', 'Rede', 250, 140, { far: true }], ['varal', 'Varal de fotos', 270, 160, { far: true }], ['lampiao', 'Lampião', 60, 100], ['ursinho', 'Ursinho', 80, 95], ['livros', 'Livros', 90, 65],
    ['casinha', 'Casinha', 200, 180, { far: true }], ['cerca', 'Cerca', 240, 70, { far: true }], ['catavento', 'Cata-vento', 100, 240, { far: true }], ['placa', 'Placa', 150, 160, { far: true }],
  ]),
  ...full('natureza', [['tulipas', 'Tulipas'], ['petalas', 'Pétalas'], ['folhas', 'Folhas'], ['borboletas', 'Borboletas']]),
  ...ground('natureza', [
    ['ipe', 'Ipê-rosa', 220, 250, { far: true }], ['araucaria', 'Araucária', 230, 290, { far: true }], ['coqueiro', 'Coqueiro', 200, 270, { far: true }], ['girassois', 'Girassóis', 110, 150], ['cogumelos', 'Cogumelos', 90, 65], ['lago', 'Laguinho', 260, 60, { far: true }], ['pedras', 'Pedras', 110, 50],
  ]),
  ...ground('bichos', [
    ['cavalo', 'Cavalo', 180, 178, { far: true }], ['tordilho', 'Cavalo claro', 180, 178, { far: true }], ['ovelha', 'Ovelha', 126, 90, { far: true }], ['ovelhapreta', 'Ovelha preta', 126, 90, { far: true }], ['gato', 'Gatinho', 138, 88], ['gatocinza', 'Gato cinza', 138, 88],
    ['cachorro', 'Cachorro', 100, 110], ['coelho', 'Coelho', 80, 116], ['capivara', 'Capivara', 140, 90], ['pato', 'Pato', 100, 78], ['queroquero', 'Quero-quero', 80, 95],
  ]),
  ...sky('ceu', [['arcoiris', 'Arco-íris', 360, 190], ['nuvens', 'Nuvens', 260, 100], ['balao', 'Balão', 110, 170], ['pipa', 'Pipa', 90, 170], ['aviao', 'Aviãozinho', 260, 70], ['passaros', 'Pássaros', 150, 70], ['lanternas', 'Lanternas', 180, 150], ['disco', 'Disco voador', 130, 80]]),
  ...full('ceu', [['cadentes', 'Estrelas cadentes']]),
  ...ground('datas', [
    ['arvore', 'Árvore de Natal', 170, 270, { spot: { wide: [0.318, 786], narrow: [0.115, 806] } }], ['boneco', 'Boneco de neve', 110, 160], ['presentes', 'Presentes', 130, 90], ['pisca', 'Pisca-pisca', 330, 200, { far: true }],
    ['tacas', 'Brinde', 110, 120], ['bolo', 'Bolo', 110, 115], ['baloes', 'Balões', 110, 190], ['buque', 'Buquê', 100, 120], ['coracao', 'Coração de flores', 150, 150], ['bandeirinhas', 'Bandeirinhas', 330, 200, { far: true }], ['milho', 'Milho', 104, 90], ['ovos', 'Ovos de Páscoa', 120, 90],
    ['abobora', 'Abóbora', 100, 90], ['mascara', 'Máscara', 110, 130],
  ]),
  ...sky('datas', [['balaojunino', 'Balão junino', 100, 130], ['fogos', 'Fogos', 300, 200], ['fantasma', 'Fantasminha', 80, 100], ['morcegos', 'Morcegos', 170, 80]]),
  ...full('datas', [['neve', 'Neve'], ['confete', 'Confete'], ['coracoes', 'Corações']]),
]
export const OCCASIONS = [
  { key: 'nenhuma', label: 'Nenhuma', items: [] }, { key: 'natal', label: 'Natal', items: ['arvore', 'boneco', 'presentes', 'pisca', 'neve'] }, { key: 'anonovo', label: 'Ano Novo', items: ['fogos', 'tacas', 'confete'] }, { key: 'aniversario', label: 'Aniversário', items: ['bolo', 'baloes', 'presentes', 'confete'] },
  { key: 'namorados', label: 'Nosso dia', items: ['coracao', 'buque', 'coracoes'] }, { key: 'saojoao', label: 'São João', items: ['bandeirinhas', 'balaojunino', 'milho'] }, { key: 'pascoa', label: 'Páscoa', items: ['ovos'] }, { key: 'halloween', label: 'Halloween', items: ['abobora', 'fantasma', 'morcegos'] }, { key: 'carnaval', label: 'Carnaval', items: ['mascara', 'confete'] },
]
const ALL = [...FIXED, ...ITEMS], byKey = Object.fromEntries(ALL.map(item => [item.key, item]))
export const itemOf = key => byKey[key]
const LAYOUTS = { wide: { width: 1440, size: 1, title: [330, 0, 1110, 250], header: [0, 0, 1440, 80], sky: [[140, 500, 0.06, 0.94]] }, narrow: { width: 416, size: 0.7, title: [30, 0, 386, 275], header: [0, 0, 416, 80], sky: [[320, 520, 0.12, 0.88]] } }
// mais para baixo = mais perto = maior
export const scaleAt = (item, y, layout) => (item.kind === 'ceu' ? 0.95 : 0.58 + (Math.min(890, Math.max(600, y)) - 600) / 420) * LAYOUTS[layout].size
const couple = { size: [230, 210], wide: [0.432, 796], narrow: [0.42, 812] }
const boxOf = (item, [x, y], layout) => { const s = scaleAt(item, y, layout), w = item.size[0] * s, h = item.size[1] * s, cx = x * LAYOUTS[layout].width; return item.kind === 'ceu' ? [cx - w / 2, y - h / 2, cx + w / 2, y + h / 2] : [cx - w / 2, y - h, cx + w / 2, y] }
const overlap = (a, b) => { const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); return w > 0 && h > 0 ? (w * h) / Math.min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1])) : 0 }

// Escolhe o ponto com menos coisa em volta; em empate, o mais longe dos vizinhos.
function freeSpot(item, layout, taken) {
  const { width, sky: zones } = LAYOUTS[layout], cost = spot => taken.reduce((sum, box) => sum + overlap(boxOf(item, spot, layout), box), 0)
  if (item.spot && cost(item.spot[layout]) < 0.45) return item.spot[layout]
  const spots = []
  if (item.kind === 'ceu') for (const [top, bottom, left, right] of zones) for (let y = top; y <= bottom; y += 40) for (let x = left; x <= right + 0.001; x += 0.04) spots.push([x, y])
  else for (const y of item.far ? [640, 665, 690, 720] : [735, 765, 800, 835, 865, 885]) for (let x = 0.05; x < 0.96; x += 0.03) spots.push([x, y])
  let best = null, value = Infinity
  for (const spot of spots) {
    const [a, b, c, d] = boxOf(item, spot, layout), edge = Math.max(0, 6 - a) + Math.max(0, c - width + 6)
    const near = taken.length ? Math.min(...taken.map(box => Math.hypot((a + c - box[0] - box[2]) / 2, b + d - box[1] - box[3]))) : 0
    const score = cost(spot) * 1000 + edge * 14 - Math.min(near, 260)
    if (score < value) { value = score; best = spot }
  }
  return [Number(best[0].toFixed(3)), best[1]]
}
const point = (raw, kind) => (Array.isArray(raw) && raw.length === 2 && raw.every(Number.isFinite) ? [Math.min(0.99, Math.max(0.01, raw[0])), kind === 'ceu' ? Math.min(560, Math.max(50, raw[1])) : Math.min(895, Math.max(600, raw[1]))] : null)

// Cena completa: { chave: { wide: [x, y], narrow: [x, y] } }. Quem não tem lugar salvo ganha um livre.
export function cleanScene(raw) {
  const source = raw?.items && typeof raw.items === 'object' ? raw.items : { fogueira: {}, cuia: {}, tulipas: {} }
  const keys = ALL.filter(item => FIXED.includes(item) || source[item.key]).map(item => item.key), scene = {}
  const saved = Object.fromEntries(keys.map(key => [key, { wide: point(source[key]?.wide, byKey[key].kind), narrow: point(source[key]?.narrow, byKey[key].kind) }]))
  for (const layout of ['wide', 'narrow']) {
    const taken = [boxOf({ ...couple, kind: 'chao' }, couple[layout], layout), LAYOUTS[layout].title, LAYOUTS[layout].header], placed = {}
    const put = (key, spot) => { placed[key] = spot; taken.push(boxOf(byKey[key], spot, layout)) }
    const solid = keys.filter(key => byKey[key].kind !== 'tela')
    solid.filter(key => saved[key][layout]).forEach(key => put(key, saved[key][layout]))
    solid.filter(key => !placed[key] && byKey[key].spot).forEach(key => put(key, freeSpot(byKey[key], layout, taken)))
    solid.filter(key => !placed[key]).forEach(key => put(key, freeSpot(byKey[key], layout, taken)))
    keys.forEach(key => { scene[key] = { ...scene[key], ...(placed[key] ? { [layout]: placed[key] } : {}) } })
  }
  return scene
}
export const toggleItem = (scene, key) => { const { [key]: had, ...rest } = scene; return cleanScene({ items: had ? rest : { ...scene, [key]: {} } }) }
const dated = new Set(ITEMS.filter(item => item.group === 'datas').map(item => item.key))
// troca só os enfeites de data; o resto da cena fica como está
export const setOccasion = (scene, key) => cleanScene({ items: { ...Object.fromEntries(Object.entries(scene).filter(([name]) => !dated.has(name))), ...Object.fromEntries((OCCASIONS.find(item => item.key === key)?.items ?? []).map(name => [name, scene[name] ?? {}])) } })
export const occasionOf = scene => { const now = Object.keys(scene).filter(key => dated.has(key)).sort().join(); return OCCASIONS.find(item => [...item.items].sort().join() === now)?.key ?? null }
