// Regras do bingo (sem Supabase, para poder testar).
export const SIZES = [3, 4, 5]
export const RULES = [['linha', 'Linha, coluna ou diagonal'], ['cheia', 'Cartela cheia']]
export const COLORS = [['#bd7184', 'Rosa'], ['#7d3f52', 'Vinho'], ['#c26f52', 'Terracota'], ['#b88a35', 'Mostarda'], ['#5f8a72', 'Verde'], ['#5b7f9c', 'Azul'], ['#8b74a8', 'Lilás']]
export const WORD_MAX = 28
export const NAME_MAX = 14
export const SIDES = ['admin', 'user']
export const other = side => (side === 'admin' ? 'user' : 'admin')
export const DEFAULT_PLAYERS = { admin: { name: 'Bibs', color: '#5f8a72' }, user: { name: 'Rebeca', color: '#bd7184' } }

const text = (value, max) => (typeof value === 'string' ? value.slice(0, max) : '')
const side = value => (SIDES.includes(value) ? value : null)
const player = (value, fallback) => ({ name: text(value?.name, NAME_MAX).trim() || fallback.name, color: /^#[0-9a-f]{6}$/i.test(value?.color) ? value.color : fallback.color })
export const cleanPlayers = value => ({ admin: player(value?.admin, DEFAULT_PLAYERS.admin), user: player(value?.user, DEFAULT_PLAYERS.user) })

export function cleanGame(config) {
  const raw = config?.match
  const match = raw && typeof raw.id === 'string' && SIZES.includes(raw.size)
    ? { id: raw.id, size: raw.size, rule: raw.rule === 'cheia' ? 'cheia' : 'linha', players: cleanPlayers(raw.players), winner: side(raw.winner) }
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

export function winningLines(size, rule) {
  const range = Array.from({ length: size }, (_, i) => i)
  if (rule === 'cheia') return [Array.from({ length: size * size }, (_, i) => i)]
  return [...range.map(r => range.map(c => r * size + c)), ...range.map(c => range.map(r => r * size + c)), range.map(i => i * size + i), range.map(i => i * size + size - 1 - i)]
}
export const closedLine = (marks, size, rule) => winningLines(size, rule).find(line => line.every(i => marks.includes(i))) || null
export const missing = (marks, size, rule) => Math.min(...winningLines(size, rule).map(line => line.filter(i => !marks.includes(i)).length))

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
