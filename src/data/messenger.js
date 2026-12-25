import { PALETTES, TEMPLATES } from './voucherStyles.js'

// Peças e fantasias do mensageiro que entrega o convite da call na cena dos pampas.
const list = pairs => pairs.map(([key, label]) => ({ key, label }))

export const PEOPLE = list([['ele', 'Ele'], ['ela', 'Ela'], ['loiro', 'Loirinho'], ['ruiva', 'Ruiva'], ['barbudo', 'Barbudo'], ['vovo', 'Vovô'], ['gato', 'Gatinho'], ['urso', 'Ursinho']])
export const TRAVELS = list([['pe', 'A pé'], ['cavalo', 'A cavalo'], ['bicicleta', 'De bicicleta'], ['balao', 'De balão'], ['nuvem', 'Numa nuvem']])
export const HATS = list([['nenhum', 'Sem nada'], ['gaucho', 'Gaúcho'], ['boina', 'Boina'], ['carteiro', 'Quepe'], ['cartola', 'Cartola'], ['chef', 'Chef'], ['touca', 'Touca'], ['noel', 'Gorro de Natal'], ['coroa', 'Coroa'], ['festa', 'Festa'], ['flores', 'Flores'], ['mago', 'Mago'], ['fones', 'Fones'], ['espaco', 'Capacete'], ['laco', 'Laço']])
export const OUTFITS = list([['uniforme', 'Uniforme'], ['pala', 'Pala'], ['terno', 'Terno'], ['listrada', 'Listrada'], ['moletom', 'Moletom'], ['pijama', 'Pijama'], ['avental', 'Avental'], ['vestido', 'Vestido'], ['heroi', 'Capa'], ['praia', 'Praia'], ['noel', 'Natal'], ['espaco', 'Astronauta']])
export const ITEMS = list([['nada', 'Só o convite'], ['tulipas', 'Tulipas'], ['coracao', 'Coração'], ['pipoca', 'Pipoca'], ['pizza', 'Pizza'], ['cafe', 'Café'], ['mate', 'Chimarrão'], ['violao', 'Violão'], ['controle', 'Controle'], ['livro', 'Livro'], ['presente', 'Presente'], ['baloes', 'Balões'], ['mala', 'Mala'], ['lampiao', 'Lampião'], ['varinha', 'Varinha'], ['picole', 'Picolé']])

const costume = (key, label, travel, hat, outfit, item, tone, hatTone, art) => ({ key, label, look: { travel, hat, outfit, item, tone, hatTone, art, inviteTone: tone } })
export const COSTUMES = [
  costume('chasque', 'Chasque gaúcho', 'cavalo', 'gaucho', 'pala', 'mate', 'vinho', 'ouro', 'tulipa'),
  costume('carteiro', 'Carteirinho', 'bicicleta', 'carteiro', 'uniforme', 'nada', 'ceu', 'ceu', 'romance'),
  costume('romantico', 'Romântico', 'pe', 'nenhum', 'terno', 'tulipas', 'rosa', 'rosa', 'romance'),
  costume('cinema', 'Noite de cinema', 'pe', 'carteiro', 'uniforme', 'pipoca', 'vinho', 'vinho', 'cinema'),
  costume('chef', 'Chef', 'bicicleta', 'chef', 'avental', 'pizza', 'pinho', 'neve', 'jantar'),
  costume('pijama', 'Festa do pijama', 'nuvem', 'touca', 'pijama', 'lampiao', 'lavanda', 'lavanda', 'noite'),
  costume('gala', 'Gala', 'cavalo', 'cartola', 'terno', 'tulipas', 'noite', 'noite', 'jantar'),
  costume('jogador', 'Noite de jogos', 'pe', 'fones', 'moletom', 'controle', 'lavanda', 'rosa', 'jogos'),
  costume('musico', 'Serenata', 'pe', 'gaucho', 'listrada', 'violao', 'pinho', 'ouro', 'musica'),
  costume('viajante', 'Viajante', 'balao', 'boina', 'moletom', 'mala', 'ouro', 'vinho', 'viagem'),
  costume('astronauta', 'Astronauta', 'nuvem', 'espaco', 'espaco', 'coracao', 'noite', 'ceu', 'noite'),
  costume('mago', 'Mago', 'nuvem', 'mago', 'vestido', 'varinha', 'noite', 'noite', 'noite'),
  costume('heroi', 'Super-herói', 'pe', 'nenhum', 'heroi', 'coracao', 'vinho', 'vinho', 'romance'),
  costume('aniversario', 'Aniversário', 'balao', 'festa', 'listrada', 'presente', 'rosa', 'ouro', 'abraco'),
  costume('praia', 'Praia', 'bicicleta', 'flores', 'praia', 'picole', 'ceu', 'rosa', 'viagem'),
  costume('manha', 'Café da manhã', 'pe', 'boina', 'avental', 'cafe', 'neve', 'rosa', 'cafe'),
  costume('leitor', 'Clube do livro', 'pe', 'boina', 'moletom', 'livro', 'pinho', 'vinho', 'cafe'),
  costume('realeza', 'Realeza', 'cavalo', 'coroa', 'heroi', 'coracao', 'lavanda', 'ouro', 'abraco'),
  costume('noel', 'Natal', 'cavalo', 'noel', 'noel', 'presente', 'vinho', 'vinho', 'natal'),
]
const pick = (options, value, fallback) => (options.some(item => item.key === value) ? value : fallback)
const text = (value, max) => String(value ?? '').slice(0, max)
export const cleanMessenger = raw => {
  const base = COSTUMES[0].look
  return {
    person: pick(PEOPLE, raw?.person, 'ele'), travel: pick(TRAVELS, raw?.travel, base.travel), hat: pick(HATS, raw?.hat, base.hat), outfit: pick(OUTFITS, raw?.outfit, base.outfit), item: pick(ITEMS, raw?.item, base.item),
    tone: pick(PALETTES, raw?.tone, base.tone), hatTone: pick(PALETTES, raw?.hatTone, base.hatTone), art: pick(TEMPLATES, raw?.art, base.art), inviteTone: pick(PALETTES, raw?.inviteTone, base.inviteTone),
    title: text(raw?.title, 60), text: text(raw?.text, 240),
  }
}
// a fantasia pronta que está em uso; mexer em qualquer peça deixa de ser uma delas
export const costumeOf = look => COSTUMES.find(item => Object.entries(item.look).every(([key, value]) => look[key] === value))?.key ?? null
