// Regras do bingo (sem Supabase, para poder testar).
export const SIZES = [3, 4, 5]
export const RULES = [['linha', 'Linha'], ['coluna', 'Coluna'], ['cinco', '5 quaisquer'], ['sete', '7 quaisquer'], ['cheia', 'Tudo']]
export const COLORS = [['#bd7184', 'Rosa'], ['#7d3f52', 'Vinho'], ['#c26f52', 'Terracota'], ['#b88a35', 'Mostarda'], ['#5f8a72', 'Verde'], ['#5b7f9c', 'Azul'], ['#8b74a8', 'Lilás']]
export const MARKS = [['caneta', 'Coração à caneta'], ['cheio', 'Coração cheio'], ['adesivo', 'Coração adesivo'], ['varios', 'Coraçõezinhos']]
export const WORD_MAX = 28
export const NAME_MAX = 14
export const SIDES = ['admin', 'user']
export const other = side => (side === 'admin' ? 'user' : 'admin')
export const DEFAULT_PLAYERS = { admin: { name: 'Bibs', color: '#5f8a72', mark: 'caneta' }, user: { name: 'Rebeca', color: '#bd7184', mark: 'caneta' } }

const text = (value, max) => (typeof value === 'string' ? value.slice(0, max) : '')
const side = value => (SIDES.includes(value) ? value : null)
const player = (value, fallback) => ({ name: text(value?.name, NAME_MAX).trim() || fallback.name, color: /^#[0-9a-f]{6}$/i.test(value?.color) ? value.color : fallback.color, mark: MARKS.some(([key]) => key === value?.mark) ? value.mark : 'caneta' })
export const cleanPlayers = value => ({ admin: player(value?.admin, DEFAULT_PLAYERS.admin), user: player(value?.user, DEFAULT_PLAYERS.user) })

export function cleanGame(config) {
  const raw = config?.match
  const match = raw && typeof raw.id === 'string' && SIZES.includes(raw.size)
    ? { id: raw.id, size: raw.size, rule: RULES.some(([key]) => key === raw.rule) ? raw.rule : 'linha', players: cleanPlayers(raw.players), winner: side(raw.winner) }
    : null
  const history = (Array.isArray(config?.history) ? config.history : []).filter(entry => entry && side(entry.winner)).map(({ id, winner }) => ({ id: String(id), winner }))
  return { match, history, players: cleanPlayers(raw?.players || config?.players) }
}

// A cartela só vale para a partida em que foi escrita.
export function cleanCard(raw, match) {
  const total = match.size ** 2
  const mine = raw?.match === match.id ? raw : null
  const words = Array.from({ length: total }, (_, i) => text(mine?.words?.[i], WORD_MAX))
  const marks = [...new Set(Array.isArray(mine?.marks) ? mine.marks : [])].filter(i => Number.isInteger(i) && i >= 0 && i < total)
  return { match: match.id, words, ready: Boolean(mine?.ready) && words.every(word => word.trim()), marks }
}

export const score = game => {
  const all = game.match?.winner ? [...game.history, { winner: game.match.winner }] : game.history
  return { admin: all.filter(entry => entry.winner === 'admin').length, user: all.filter(entry => entry.winner === 'user').length }
}

const plain = word => word.trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ')
// A mesma palavra duas vezes valeria duas marcas: devolve a posição da repetida.
export function repeated(words) {
  const seen = new Set()
  return words.findIndex(word => { const key = plain(word); if (!key) return false; if (seen.has(key)) return true; seen.add(key); return false })
}

// Quantas casas bastam, em qualquer lugar. Linha e coluna dependem da posição e devolvem null.
export const needed = (size, rule) => ({ cinco: 5, sete: 7, cheia: size * size })[rule] ?? null
const lines = (size, rule) => Array.from({ length: size }, (_, a) => Array.from({ length: size }, (__, b) => (rule === 'coluna' ? b * size + a : a * size + b)))
export function closedLine(marks, size, rule) {
  const count = needed(size, rule)
  if (count) return marks.length >= count ? marks.slice(0, count) : null
  return lines(size, rule).find(line => line.every(i => marks.includes(i))) || null
}
export function missing(marks, size, rule) {
  const count = needed(size, rule)
  return count ? Math.max(0, count - marks.length) : Math.min(...lines(size, rule).map(line => line.filter(i => !marks.includes(i)).length))
}

export const phaseOf = (match, cards) => (!match ? 'nenhuma' : match.winner ? 'fim' : SIDES.every(key => cards[key].ready) ? 'jogo' : 'palavras')

// Tamanho da letra em relação à casa, para a palavra caber inteira.
export function inkScale(word) {
  const longest = Math.max(1, ...word.trim().split(/\s+/).map(part => part.length)), all = Math.max(1, word.trim().length)
  return Math.max(0.15, Math.min(0.3, 0.79 / (longest * 0.43), Math.sqrt(0.5 / (all * 0.43))))
}

export function shuffle(list, random = Math.random) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i -= 1) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]] }
  return out
}
