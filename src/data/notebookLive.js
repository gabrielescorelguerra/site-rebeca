// Lógica pura da sincronização do caderno (sem Supabase), para poder testar.
export const WRITING_TTL = 7000
const text = (value, max) => (typeof value === 'string' ? value.slice(0, max) : '')

// O canal é aberto: tudo que chega é conferido, e os avisos só servem para buscar de novo no banco.
export function cleanWriting(payload) {
  if (!payload || typeof payload.sid !== 'string' || !['admin', 'user'].includes(payload.by) || !['nova', 'editar', 'fizemos'].includes(payload.kind)) return null
  const item = text(payload.item, 64)
  if (payload.kind !== 'nova' && !item) return null
  return { sid: payload.sid.slice(0, 64), by: payload.by, kind: payload.kind, item, text: text(payload.text, payload.kind === 'fizemos' ? 200 : 140), category: text(payload.category, 24) }
}

// O que mudou entre duas versões da lista.
export function diffItems(before, after) {
  const old = new Map(before.map(item => [item.id, item])), now = new Set(after.map(item => item.id))
  const out = { added: [], done: [], undone: [], removed: before.filter(item => !now.has(item.id)), edited: [] }
  for (const item of after) {
    const was = old.get(item.id)
    if (!was) out.added.push(item)
    else if (item.done && !was.done) out.done.push(item)
    else if (!item.done && was.done) out.undone.push(item)
    else if (JSON.stringify(was) !== JSON.stringify(item)) out.edited.push(item)
  }
  return out
}
export const countChanges = diff => Object.values(diff).reduce((sum, list) => sum + list.length, 0)

// Só os campos que a pessoa mexeu: assim um não apaga o que o outro escreveu em outro campo.
export const changedFields = (before, patch) => Object.fromEntries(Object.entries(patch).filter(([key, value]) => JSON.stringify(before[key] ?? null) !== JSON.stringify(value ?? null)))

export function describeChange(diff, by, me) {
  if (by === me || countChanges(diff) !== 1) return ''
  const person = by === 'admin' ? 'Ele' : 'Ela'
  if (diff.added.length) return `${person} anotou “${diff.added[0].title}”`
  if (diff.done.length) return `${person} riscou “${diff.done[0].title}”`
  if (diff.undone.length) return `${person} desmarcou “${diff.undone[0].title}”`
  if (diff.removed.length) return `${person} apagou “${diff.removed[0].title}”`
  return `${person} mudou “${diff.edited[0].title}”`
}
