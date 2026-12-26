import { pageKey } from './stickerKinds.js'

export const yearOf = value => { const d = new Date(value); return Number.isNaN(d.getTime()) ? null : d.getFullYear() }
const MAX_PER_PAGE = 12

// Enche cada página até o rodapé: "first" e "rest" são a altura livre da primeira página da seção e das outras.
export function packPages(list, heightOf, first, rest) {
  const pages = [[]]
  let left = first
  for (const item of list) {
    const height = heightOf(item)
    const page = pages[pages.length - 1]
    if (page.length && (height > left + 1 || page.length >= MAX_PER_PAGE)) { pages.push([item]); left = rest - height } else { page.push(item); left -= height }
  }
  return pages
}

// Primeiro "Algum dia…", depois um ano por vez, do mais recente ao mais antigo.
export function buildPages({ ideas, lived, years, wide, heightOf, room }) {
  const pages = packPages(ideas, heightOf, room.ideas, room.ideasMore).map((items, i) => ({ type: 'ideas', n: i + 1, items, key: pageKey('algum-dia', i + 1) }))
  for (const year of years) {
    const ofYear = lived.filter(item => yearOf(item.doneAt) === year)
    packPages(ofYear, heightOf, room.year, room.yearMore).forEach((items, i) => pages.push({ type: 'year', year, n: i + 1, items, total: ofYear.length, key: pageKey(year, i + 1) }))
  }
  if (wide && pages.length % 2) pages.push({ type: 'blank', n: 1, items: [], key: 'em-branco' })
  return pages
}

const parse = key => { const m = /^(algum-dia|ano-[0-9]{4})(?:-([0-9]{1,3}))?$/.exec(key || ''); return m && { section: m[1], n: Number(m[2] || 1) } }

// Em qual página mostrar algo guardado em "key". A quantidade de páginas muda com a tela e com a lista:
// se aquela página não existe mais, vale a última da mesma seção (nada some).
export function resolvePage(pages, key) {
  const exact = pages.findIndex(page => page.key === key)
  const wanted = parse(key)
  if (exact >= 0 || !wanted) return exact
  return pages.reduce((found, page, i) => (parse(page.key)?.section === wanted.section ? i : found), -1)
}

// O marcador acompanha o que está escrito: se a primeira linha da página mudou de folha, ele vai junto.
export function bookmarkIndex(pages, bookmark) {
  if (!bookmark) return -1
  const byItem = bookmark.item ? pages.findIndex(page => page.items.some(item => item.id === bookmark.item)) : -1
  return byItem >= 0 ? byItem : resolvePage(pages, bookmark.page)
}
export const bookmarkFor = page => (page && page.type !== 'blank' ? { page: page.key, item: page.n > 1 ? page.items[0]?.id ?? null : null } : null)
