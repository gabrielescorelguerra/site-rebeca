import { createBlock, newId } from './blocks.js'
import { paletteOf } from './voucherStyles.js'

// Convites de call prontos: cada um traz desenho, cores, textos e roteiro. A data e o link da call são mantidos.
export const CALL_GROUPS = [{ key: 'assistir', label: 'Assistir' }, { key: 'jogar', label: 'Jogar' }, { key: 'conversar', label: 'Conversar' }, { key: 'comer', label: 'Comer' }, { key: 'fazer', label: 'Fazer juntos' }, { key: 'datas', label: 'Datas' }]
const poll = (question, ...options) => ['poll', { question, options }], check = (...items) => ['checklist', { items }], ask = prompt => ['question', { prompt }], secret = (button, title, text) => ['reveal', { button, title, text }]
// [grupo, chave, nome, desenho, cor, layout, fundo, fonte, título, texto, roteiro 'nome|minutos', extra]
const CALLS = [
  ['assistir', 'filme', 'Noite de filme', 'cinema', 'vinho', 'lado', 'stars', 'serif', 'Noite de filme', 'Cada um com a sua pipoca.', ['Escolher o filme|10', 'Dar o play junto|120', 'Comentar tudo|20'], poll('Qual vai ser?', 'Comédia', 'Terror', 'Romance')],
  ['assistir', 'serie', 'Maratona', 'series', 'lavanda', 'centro', 'dots', 'rounded', 'Maratona de série', 'Ninguém pula episódio.', ['Primeiro episódio|45', 'Pausa para o lanche|10', 'Mais um|45'], check('Carregar o fone', 'Separar o lanche')],
  ['assistir', 'show', 'Ouvir música', 'musica', 'pinho', 'espelho', 'none', 'serif', 'Noite de vinil', 'Uma música sua, uma minha.', ['Três músicas suas|15', 'Três minhas|15', 'Montar a nossa playlist|20'], ask('Qual música não pode faltar?')],
  ['assistir', 'estrelas', 'Ver o céu', 'estrelas', 'noite', 'centro', 'stars', 'serif', 'Mesma lua, dois lugares', 'Leva o celular para a janela.', ['Achar a lua|5', 'Ficar conversando|60'], null],
  ['assistir', 'terror', 'Terror', 'halloween', 'vinho', 'lado', 'none', 'typewriter', 'Sessão de terror', 'Luz apagada dos dois lados.', ['Escolher o filme|10', 'Assistir sem fechar o olho|100'], poll('Quem grita primeiro?', 'Você', 'Eu', 'Os dois')],

  ['jogar', 'videogame', 'Videogame', 'jogos', 'lavanda', 'lado', 'grid', 'mono', 'Player 2, cadê você?', 'Hoje é a gente contra o mundo.', ['Entrar no servidor|5', 'Jogar|60', 'Revanche|30'], poll('O que vamos jogar?', 'Minecraft', 'Algo calminho', 'Você escolhe')],
  ['jogar', 'cartas', 'Cartas e tabuleiro', 'cartas', 'pinho', 'espelho', 'none', 'serif', 'Noite de jogos', 'Sem roubar.', ['Melhor de três|40', 'Quem perder paga|5'], ['quiz', { question: 'Quem ganhou da última vez?', options: ['Você', 'Eu', 'Empate'] }]],
  ['jogar', 'karaoke', 'Karaokê', 'karaoke', 'vinho', 'centro', 'stars', 'rounded', 'Karaokê a dois', 'Desafinar está liberado.', ['Aquecer a voz|5', 'Uma cada um|30', 'Dueto|10'], check('Escolher a primeira música', 'Avisar os vizinhos')],
  ['jogar', 'boliche', 'Campeonato', 'boliche', 'ceu', 'lado', 'dots', 'rounded', 'Campeonato da casa', 'Três jogos e um campeão.', ['Primeira rodada|20', 'Segunda rodada|20', 'Final|20'], poll('O que vale o prêmio?', 'Um vale jantar', 'Escolher o próximo filme', 'Um beijo')],

  ['conversar', 'saudade', 'Só conversar', 'conversa', 'rosa', 'lado', 'none', 'serif', 'Só para conversar', 'Sem roteiro e sem hora para acabar.', ['Contar como foi o dia|30', 'Ficar à toa|60'], ask('O que você quer me contar?')],
  ['conversar', 'cafe', 'Café da manhã', 'cafe', 'neve', 'espelho', 'none', 'serif', 'Café da manhã junto', 'Cada um com a sua xícara.', ['Passar o café|10', 'Comer sem pressa|30'], null],
  ['conversar', 'mate', 'Mate', 'chimarrao', 'pinho', 'lado', 'none', 'serif', 'Vem para o mate', 'Eu cevo daqui, você me acompanha daí.', ['Esquentar a água|5', 'Prosear|60'], null],
  ['conversar', 'cha', 'Chá', 'cha', 'neve', 'centro', 'none', 'serif', 'Chá e conversa', 'Para desacelerar um pouco.', ['Escolher o chá|5', 'Conversar|40'], null],
  ['conversar', 'cartinha', 'Ler cartinhas', 'cartinha', 'rosa', 'centro', 'hearts', 'serif', 'Cartinha em voz alta', 'Escreve a sua, que eu escrevo a minha.', ['Eu leio a minha|10', 'Você lê a sua|10'], secret('Abrir um pedacinho', 'Só o começo', 'O resto eu leio na call.')],
  ['conversar', 'dormir', 'Dormir juntos', 'cochilo', 'noite', 'centro', 'stars', 'serif', 'Dormir na mesma call', 'Quem dormir primeiro não desliga.', ['Colocar o celular para carregar|2', 'Conversar baixinho|30', 'Dormir|480'], check('Carregador na tomada', 'Fone confortável')],

  ['comer', 'jantar', 'Jantar', 'jantar', 'ouro', 'lado', 'none', 'serif', 'Jantar à luz de vela', 'A mesma mesa, em duas cidades.', ['Arrumar a mesa|10', 'Jantar|45', 'Sobremesa|15'], poll('O que vamos comer?', 'Massa', 'Japonês', 'O que tiver em casa')],
  ['comer', 'pizza', 'Pizza', 'pizza', 'vinho', 'espelho', 'none', 'rounded', 'Noite de pizza', 'Pedir na mesma hora e ver qual chega antes.', ['Fazer o pedido|10', 'Comer|40'], poll('Qual sabor?', 'Calabresa', 'Quatro queijos', 'Doce')],
  ['comer', 'cozinhar', 'Cozinhar juntos', 'brigadeiro', 'rosa', 'lado', 'none', 'rounded', 'Brigadeiro ao vivo', 'A mesma receita, duas panelas.', ['Separar tudo|10', 'Mexer sem parar|15', 'Comer da panela|15'], check('Leite condensado', 'Chocolate em pó', 'Manteiga')],
  ['comer', 'lanche', 'Lanche', 'hamburguer', 'ouro', 'centro', 'none', 'rounded', 'Hora do lanche', 'Hoje ninguém cozinha.', ['Pedir|10', 'Comer|30', 'Conversar|30'], null],
  ['comer', 'piquenique', 'Piquenique', 'piquenique', 'ceu', 'espelho', 'none', 'serif', 'Piquenique a distância', 'Toalha no chão, aí e aqui.', ['Estender a toalha|5', 'Comer|30', 'Ficar deitado|30'], check('Toalha', 'Fruta', 'Algo doce')],

  ['fazer', 'pintar', 'Pintar', 'pintura', 'neve', 'lado', 'none', 'serif', 'Um pinta o outro', 'Sem mostrar antes de acabar.', ['Separar o material|5', 'Pintar|40', 'Mostrar|10'], null],
  ['fazer', 'ler', 'Ler juntos', 'livro', 'ouro', 'espelho', 'none', 'typewriter', 'Clube do livro de dois', 'Um capítulo por call.', ['Ler o capítulo|30', 'Conversar sobre ele|20'], ask('Qual vai ser o próximo livro?')],
  ['fazer', 'viagem', 'Planejar viagem', 'viagem', 'ceu', 'lado', 'none', 'serif', 'Planejar a nossa viagem', 'Datas, passagens e lugares.', ['Escolher as datas|15', 'Ver passagens|20', 'Listar os lugares|25'], poll('Para onde?', 'Praia', 'Serra', 'Uma cidade nova')],
  ['fazer', 'cuidado', 'Dia de cuidado', 'beleza', 'rosa', 'centro', 'none', 'serif', 'Noite de cuidado', 'Máscara no rosto e nenhuma pressa.', ['Máscara|15', 'Música e conversa|40'], check('Máscara', 'Pijama', 'Água')],
  ['fazer', 'dancar', 'Dançar', 'dancar', 'noite', 'lado', 'none', 'rounded', 'Pista só nossa', 'Volume alto dos dois lados.', ['Uma música cada um|30', 'Uma lenta para acabar|5'], null],
  ['fazer', 'preguica', 'Preguiça', 'preguica', 'lavanda', 'centro', 'none', 'rounded', 'Dia de preguiça', 'De pijama, sem fazer nada.', ['Nada|60', 'Mais nada|60'], null],

  ['datas', 'mesversario', 'Mais um mês', 'romance', 'rosa', 'lado', 'none', 'serif', 'Mais um mês da gente', 'Hoje a call é para comemorar.', ['Brindar|5', 'Lembrar do começo|30', 'Fazer planos|30'], secret('Abrir', 'Para você', 'Escreva aqui o seu recado.')],
  ['datas', 'aniversario', 'Aniversário', 'aniversario', 'ceu', 'centro', 'dots', 'rounded', 'Feliz aniversário', 'O dia todo é seu.', ['Parabéns|5', 'Apagar a vela|1', 'Abrir o presente|15'], ['surprise', { label: 'Apagar a vela', message: 'Feliz aniversário!' }]],
  ['datas', 'namorados', 'Dia dos namorados', 'namorados', 'vinho', 'centro', 'hearts', 'serif', 'Dia dos namorados', 'Mesmo longe, é nosso.', ['Jantar|45', 'Trocar cartinhas|20'], null],
  ['datas', 'natal', 'Natal', 'natal', 'pinho', 'lado', 'none', 'serif', 'Nosso Natal', 'Um pedaço da noite só para nós dois.', ['Abrir os presentes|20', 'Conversar|40'], null],
  ['datas', 'anonovo', 'Ano novo', 'anonovo', 'noite', 'centro', 'stars', 'serif', 'Virada juntos', 'Dez, nove, oito…', ['Contar regressivo|1', 'Brindar|5', 'Fazer pedidos|20'], ask('Qual é o seu pedido?')],
  ['datas', 'junina', 'Festa junina', 'junina', 'noite', 'espelho', 'none', 'rounded', 'Arraial a dois', 'Camisa xadrez obrigatória.', ['Comida típica|30', 'Quadrilha|10', 'Correio elegante|10'], null],
  ['datas', 'surpresa', 'Surpresa', 'surpresa', 'vinho', 'centro', 'none', 'serif', 'Tenho uma surpresa', 'Não vou contar antes.', [], ['surprise', { label: 'Uma pista', message: 'Você vai gostar.' }]],
]
const block = (type, { span, props, style } = {}) => { const base = createBlock(type); return { ...base, span: span || base.span, props: { ...base.props, ...props }, style: { ...base.style, ...style } } }
const listed = labels => labels.map(name => ({ id: newId(), name })), options = labels => labels.map(label => ({ id: newId(), label }))
function extraBlock([type, props]) {
  const next = { ...props }
  if (props.options) next.options = options(props.options)
  if (type === 'quiz') next.correctId = next.options[0].id
  if (props.items) next.items = listed(props.items)
  return block(type, { props: next, style: type === 'surprise' ? { align: 'center' } : {}, span: 12 })
}
export function callPage(tone) {
  const p = paletteOf(tone), dark = tone === 'noite' || tone === 'vinho', accent = dark ? p.glow : p.main, text = dark ? p.light : p.deep
  return { backgroundColor: dark ? p.deep : p.light, textColor: text, accentColor: accent, planningLabelColor: accent, backButtonColor: text, panelEnabled: true, style: 'custom', panelColor: dark ? p.bg : '#fffdfb', panelOpacity: dark ? 0.7 : 0.9, panelShape: 'rounded', panelRadius: 32, panelBorderWidth: 0, panelShadow: 'soft', backgroundGradient: false, backgroundImage: '', backgroundIconEnabled: false }
}
function build([, , , art, tone, layout, , , title, text, activities, extra]) {
  const center = layout === 'centro', align = center ? { align: 'center' } : {}
  const picture = block('art', center ? { span: 12, props: { art, tone, ratio: 'circle', width: 36 }, style: { align: 'center' } } : { span: 5, props: { art, tone, ratio: '1/1' }, style: { shape: 'rounded' } })
  const heading = block('heading', { span: center ? 12 : 7, props: { text: title, level: 1 }, style: { size: center ? 72 : 64, ...align } })
  return [
    ...(layout === 'espelho' ? [heading, picture] : [picture, heading]),
    block('text', { props: { text }, style: align }), block('date', { style: align }), block('countdown', { props: { variant: center ? 'blocks' : 'text' }, style: align }),
    ...(activities.length ? [block('activities', { props: { layout: center ? 'cards' : 'list', items: activities.map(item => { const [name, minutes] = item.split('|'); return { id: newId(), name, duration: Number(minutes) >= 120 ? `${Number(minutes) / 60} h` : `${minutes} min`, description: '' } }) } })] : []),
    ...(extra ? [extraBlock(extra)] : []),
    block('button', { span: 6 }), block('calendar', { span: 6 }),
  ]
}
export const READY_CALLS = CALLS.map(call => { const [group, key, label, art, tone, layout, pattern, font, title, text] = call; return { group, key, label, art, tone, title, page: { ...callPage(tone), title, subtitle: text, textAlign: layout === 'centro' ? 'center' : 'left', backgroundPattern: pattern, fontFamily: font }, build: () => build(call) } })
// O link da call que já estava no convite passa para o botão do novo.
export function keepLink(from, to) {
  const url = from.find(item => item.type === 'button' && item.props?.url)?.props.url
  return url ? to.map(item => (item.type === 'button' && !item.props.url ? { ...item, props: { ...item.props, url } } : item)) : to
}
