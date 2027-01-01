import { supabase } from '../lib/supabase'

// Três registros em planning_config: a partida e a cartela de cada um. Assim ninguém grava por cima da cartela do outro.
const GAME = 'bingo'
const cardRow = side => `bingo-${side}`
const table = () => { if (!supabase) throw new Error('Supabase não configurado.'); return supabase.from('planning_config') }
const now = () => new Date().toISOString()

export async function loadBingo() {
  const { data, error } = await table().select('id, config, updated_at').in('id', [GAME, cardRow('admin'), cardRow('user')])
  if (error) throw error
  const row = id => data?.find(entry => entry.id === id)
  return { game: row(GAME)?.config ?? null, version: row(GAME)?.updated_at ?? null, cards: { admin: row(cardRow('admin'))?.config ?? null, user: row(cardRow('user'))?.config ?? null } }
}

export async function saveCard(side, card) {
  const { error } = await table().upsert({ id: cardRow(side), config: card, updated_at: now() }, { onConflict: 'id' })
  if (error) throw error
}

// Troca a partida só se ninguém mexeu nela desde a última leitura. Devolve false se alguém chegou antes.
export async function saveGame(config, version) {
  const row = { config, updated_at: now() }
  const { data, error } = version
    ? await table().update(row).eq('id', GAME).eq('updated_at', version).select('id')
    : await table().upsert({ id: GAME, ...row }, { onConflict: 'id', ignoreDuplicates: true }).select('id')
  if (error) throw error
  return Boolean(data?.length)
}

// Quem fecha primeiro ganha: o banco só aceita o vencedor se ainda não houver um nesta partida.
export async function claimWin(config, match, winner) {
  const { data, error } = await table().update({ config: { ...config, match: { ...config.match, winner } }, updated_at: now() })
    .eq('id', GAME).eq('config->match->>id', match).is('config->match->>winner', null).select('id')
  if (error) throw error
  return Boolean(data?.length)
}
