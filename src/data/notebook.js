import { supabase } from '../lib/supabase'

// Estado compartilhado do Caderno de sonhos (por enquanto, só o marcador de página),
// guardado no registro "caderno-de-sonhos" de planning_config.
const ROW_ID = 'caderno-de-sonhos'
const validPage = page => typeof page === 'string' && /^(algum-dia|ano-[0-9]{4})(-[0-9]{1,3})?$/.test(page)

// page = onde a fita foi posta; item = a primeira linha daquela página (o marcador acompanha a escrita)
export const cleanBookmark = value => (value && validPage(value.page) ? { page: value.page, ...(typeof value.item === 'string' && value.item.length <= 64 ? { item: value.item } : {}) } : null)

export async function loadBookmark() {
  if (!supabase) return null
  const { data, error } = await supabase.from('planning_config').select('config').eq('id', ROW_ID).maybeSingle()
  if (error) throw error
  return cleanBookmark(data?.config?.bookmark)
}

export async function saveBookmark(bookmark) {
  if (!supabase) throw new Error('Supabase não configurado.')
  const { error } = await supabase.from('planning_config').upsert({ id: ROW_ID, config: { bookmark: cleanBookmark(bookmark) }, updated_at: new Date().toISOString() }, { onConflict: 'id' })
  if (error) throw error
}
