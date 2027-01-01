import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// O que aparece para ela, escolhido em Configurações (registro "site" de planning_config).
const ROW_ID = 'site'
export const cleanSite = config => ({ caderno: config?.caderno !== false, cursores: config?.cursores !== false, namoro: config?.namoro !== false })
let pending = null

export function loadSite() {
  if (!supabase) return Promise.resolve(cleanSite())
  pending ||= supabase.from('planning_config').select('config').eq('id', ROW_ID).maybeSingle().then(({ data, error }) => { if (error) { pending = null; throw error } return cleanSite(data?.config) })
  return pending
}
export async function saveSite(config) {
  if (!supabase) throw new Error('Supabase não configurado.')
  const next = cleanSite(config)
  const { error } = await supabase.from('planning_config').upsert({ id: ROW_ID, config: next, updated_at: new Date().toISOString() }, { onConflict: 'id' })
  if (error) throw error
  pending = Promise.resolve(next); window.dispatchEvent(new CustomEvent('site-config', { detail: next }))
}
// null enquanto carrega; em caso de erro vale o padrão (tudo visível)
export function useSite() {
  const [site, setSite] = useState(null)
  useEffect(() => {
    let alive = true
    loadSite().then(value => { if (alive) setSite(value) }).catch(err => { console.error(err); if (alive) setSite(cleanSite()) })
    const changed = event => setSite(event.detail)
    window.addEventListener('site-config', changed)
    return () => { alive = false; window.removeEventListener('site-config', changed) }
  }, [])
  return site
}
