import { supabase } from '../lib/supabase'
import { cleanScene } from './sceneItems'

// Registro "cena" de planning_config: o que está na cena da tela principal e onde.
const ROW_ID = 'cena'

export async function loadScene() {
  if (!supabase) throw new Error('Supabase não configurado.')
  const { data, error } = await supabase.from('planning_config').select('config').eq('id', ROW_ID).maybeSingle()
  if (error) throw error
  return cleanScene(data?.config)
}
export async function saveScene(items) {
  if (!supabase) throw new Error('Supabase não configurado.')
  const { error } = await supabase.from('planning_config').upsert({ id: ROW_ID, config: { items }, updated_at: new Date().toISOString() }, { onConflict: 'id' })
  if (error) throw error
}
