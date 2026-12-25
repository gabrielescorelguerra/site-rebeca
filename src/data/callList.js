import { loadPlanning } from './planning'
import { loadLibrary } from './callLibrary'

// A próxima call e as guardadas, no formato curto que o mensageiro usa.
export async function loadCallList() {
  const [planning, library] = await Promise.all([loadPlanning(), loadLibrary()])
  return [{ id: 'main', name: 'Próxima call', title: planning.title, date: planning.date }, ...library.cards.map(card => ({ id: card.id, name: card.name, title: card.planning.title, date: null }))]
}
