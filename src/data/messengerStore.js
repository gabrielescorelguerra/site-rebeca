import { supabase } from '../lib/supabase'
import { cleanMessenger } from './messenger'

// Registro "mensageiro" de planning_config, com uma versão por call: "main" é a próxima call e as demais usam o id do card guardado.
const ROW_ID = 'mensageiro'

export async function loadMessengers() {
  if (!supabase) throw new Error('Supabase não configurado.')
  const { data, error } = await supabase.from('planning_config').select('config').eq('id', ROW_ID).maybeSingle()
  if (error) throw error
  return Object.fromEntries(Object.entries(data?.config?.calls ?? {}).map(([id, look]) => [id, cleanMessenger(look)]))
}
export async function saveMessengers(calls) {
  if (!supabase) throw new Error('Supabase não configurado.')
  const { error } = await supabase.from('planning_config').upsert({ id: ROW_ID, config: { calls }, updated_at: new Date().toISOString() }, { onConflict: 'id' })
  if (error) throw error
}
