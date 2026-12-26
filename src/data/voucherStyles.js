// Tudo o que dá para escolher em um vale: modelo (desenho), cor, formato e letra.
export const PALETTES = [
  { key: 'rosa', label: 'Rosa', box: '#e0a0b1', ribbon: '#fffaf4', bg: '#d18a9c', soft: '#e8b4bf', main: '#c4697d', light: '#fdeeed', deep: '#8c4a5e', glow: '#fff0d2' },
  { key: 'vinho', label: 'Vinho', box: '#a8566b', ribbon: '#f6dcc0', bg: '#80394f', soft: '#a8566b', main: '#cf7488', light: '#fbe9e6', deep: '#50243a', glow: '#f9dfae' },
  { key: 'ouro', label: 'Dourado', box: '#dcb56d', ribbon: '#a8566b', bg: '#c99a55', soft: '#e3c083', main: '#c4697d', light: '#fff5e0', deep: '#7d5529', glow: '#fff3cf' },
  { key: 'neve', label: 'Creme', box: '#fbf3ea', ribbon: '#bd7184', bg: '#ead8c9', soft: '#f5e9dd', main: '#d38c9d', light: '#fffaf4', deep: '#965365', glow: '#fff0c9' },
  { key: 'pinho', label: 'Verde', box: '#6f9480', ribbon: '#fbeedb', bg: '#4f7766', soft: '#7fa28f', main: '#cf7488', light: '#eff5ea', deep: '#2c4a3f', glow: '#fbe7b4' },
  { key: 'ceu', label: 'Azul', box: '#8fb4c4', ribbon: '#fff6ea', bg: '#6d9bb0', soft: '#a3c6d2', main: '#d98a9b', light: '#eef7f7', deep: '#3b6176', glow: '#ffedbd' },
  { key: 'lavanda', label: 'Lavanda', box: '#a99ac9', ribbon: '#fff3e4', bg: '#8878ae', soft: '#b3a5d0', main: '#d98aa6', light: '#f5f0fa', deep: '#54457a', glow: '#ffeabf' },
  { key: 'noite', label: 'Noite', box: '#4a4680', ribbon: '#ffe2a6', bg: '#262a57', soft: '#474380', main: '#d98a9b', light: '#efeaf7', deep: '#181a3a', glow: '#ffe5a4' },
]
export const paletteOf = key => PALETTES.find(item => item.key === key) || PALETTES[0]

export const GROUPS = [{ key: 'amor', label: 'Românticos' }, { key: 'comida', label: 'Comidinhas' }, { key: 'passeio', label: 'Passeios' }, { key: 'diversao', label: 'Diversão' }, { key: 'cuidado', label: 'Carinho' }, { key: 'presente', label: 'Presentes' }, { key: 'datas', label: 'Datas' }]
export const TEMPLATES = [
  { group: 'amor', key: 'romance', label: 'Romântico', tone: 'rosa', font: 'classica', title: 'Vale um encontro', description: 'Só nós dois, do jeito que você quiser.' },
  { group: 'amor', key: 'abraco', label: 'Abraço', tone: 'rosa', font: 'mao', title: 'Vale um abraço', description: 'Bem demorado.' },
  { group: 'amor', key: 'tulipa', label: 'Tulipas', tone: 'neve', font: 'classica', title: 'Vale o que você quiser', description: '' },
  { group: 'amor', key: 'beijo', label: 'Beijo', tone: 'rosa', font: 'mao', title: 'Vale um beijo', description: 'Onde e quando você quiser.' },
  { group: 'amor', key: 'cartinha', label: 'Cartinha', tone: 'neve', font: 'mao', title: 'Vale uma cartinha', description: 'Escrita à mão, só para você.' },
  { group: 'amor', key: 'dancar', label: 'Dançar', tone: 'noite', font: 'cartaz', title: 'Vale uma dança', description: 'Na sala mesmo, agarradinhos.' },
  { group: 'amor', key: 'piquenique', label: 'Piquenique', tone: 'ceu', font: 'classica', title: 'Vale um piquenique', description: 'Eu levo a toalha e o lanche.' },
  { group: 'amor', key: 'estrelas', label: 'Ver estrelas', tone: 'noite', font: 'classica', title: 'Vale ver as estrelas', description: 'Deitados na grama, sem hora.' },
  { group: 'comida', key: 'jantar', label: 'Jantar', tone: 'ouro', font: 'classica', title: 'Vale jantar', description: 'Eu cozinho e lavo a louça.' },
  { group: 'comida', key: 'cafe', label: 'Café na cama', tone: 'neve', font: 'mao', title: 'Vale café na cama', description: 'Com tudo o que você gosta.' },
  { group: 'comida', key: 'pizza', label: 'Pizza', tone: 'vinho', font: 'cartaz', title: 'Vale pizza', description: 'Você escolhe os sabores.' },
  { group: 'comida', key: 'sorvete', label: 'Sorvete', tone: 'rosa', font: 'mao', title: 'Vale um sorvete', description: 'Com quantas bolas você quiser.' },
  { group: 'comida', key: 'hamburguer', label: 'Hambúrguer', tone: 'ouro', font: 'cartaz', title: 'Vale hambúrguer', description: 'Com batata, sem dividir.' },
  { group: 'comida', key: 'sushi', label: 'Sushi', tone: 'pinho', font: 'classica', title: 'Vale sushi', description: 'Até não aguentar mais.' },
  { group: 'comida', key: 'bolo', label: 'Bolo', tone: 'neve', font: 'mao', title: 'Vale um bolo', description: 'Do sabor que você pedir.' },
  { group: 'comida', key: 'churrasco', label: 'Churrasco', tone: 'vinho', font: 'cartaz', title: 'Vale churrasco', description: 'Eu cuido do fogo.' },
  { group: 'comida', key: 'brigadeiro', label: 'Brigadeiro', tone: 'rosa', font: 'mao', title: 'Vale brigadeiro', description: 'De colher, no sofá.' },
  { group: 'comida', key: 'chimarrao', label: 'Chimarrão', tone: 'pinho', font: 'maquina', title: 'Vale um mate', description: 'Com conversa até a água acabar.' },
  { group: 'passeio', key: 'viagem', label: 'Viagem', tone: 'ceu', font: 'maquina', title: 'Vale uma viagem', description: 'Você escolhe o destino.' },
  { group: 'passeio', key: 'praia', label: 'Praia', tone: 'ceu', font: 'cartaz', title: 'Vale um dia de praia', description: 'Protetor e água de coco por minha conta.' },
  { group: 'passeio', key: 'trilha', label: 'Trilha', tone: 'ceu', font: 'maquina', title: 'Vale uma trilha', description: 'Eu carrego a mochila.' },
  { group: 'passeio', key: 'parque', label: 'Parque', tone: 'lavanda', font: 'cartaz', title: 'Vale parque de diversões', description: 'Com direito a roda-gigante.' },
  { group: 'passeio', key: 'museu', label: 'Museu', tone: 'vinho', font: 'classica', title: 'Vale um museu', description: 'E um café depois.' },
  { group: 'passeio', key: 'balao', label: 'Balão', tone: 'ceu', font: 'classica', title: 'Vale uma aventura', description: 'Daquelas para contar depois.' },
  { group: 'passeio', key: 'bicicleta', label: 'Bicicleta', tone: 'neve', font: 'mao', title: 'Vale um passeio de bicicleta', description: 'Sem pressa e sem destino.' },
  { group: 'passeio', key: 'estrada', label: 'Pé na estrada', tone: 'ceu', font: 'maquina', title: 'Vale uma viagem de carro', description: 'Você cuida da playlist.' },
  { group: 'diversao', key: 'cinema', label: 'Cinema', tone: 'vinho', font: 'cartaz', title: 'Vale filme', description: 'Você escolhe, eu faço a pipoca.' },
  { group: 'diversao', key: 'musica', label: 'Música', tone: 'pinho', font: 'cartaz', title: 'Vale um show', description: 'Ou uma playlist feita só para você.' },
  { group: 'diversao', key: 'jogos', label: 'Jogos', tone: 'lavanda', font: 'cartaz', title: 'Vale uma partida', description: 'Quem perder paga o lanche.' },
  { group: 'diversao', key: 'karaoke', label: 'Karaokê', tone: 'vinho', font: 'cartaz', title: 'Vale karaokê', description: 'Vale desafinar.' },
  { group: 'diversao', key: 'boliche', label: 'Boliche', tone: 'lavanda', font: 'cartaz', title: 'Vale boliche', description: 'Quem perder paga a batata.' },
  { group: 'diversao', key: 'cartas', label: 'Cartas e jogos', tone: 'pinho', font: 'maquina', title: 'Vale noite de jogos', description: 'Sem roubar.' },
  { group: 'diversao', key: 'series', label: 'Maratona', tone: 'lavanda', font: 'cartaz', title: 'Vale maratona de série', description: 'Sem pular episódio.' },
  { group: 'diversao', key: 'pintura', label: 'Pintura', tone: 'neve', font: 'mao', title: 'Vale uma tarde de pintura', description: 'Um pinta o outro.' },
  { group: 'cuidado', key: 'carinho', label: 'Massagem', tone: 'lavanda', font: 'classica', title: 'Vale massagem', description: 'Trinta minutos, sem pressa.' },
  { group: 'cuidado', key: 'cochilo', label: 'Cochilo', tone: 'noite', font: 'mao', title: 'Vale um cochilo', description: 'De conchinha.' },
  { group: 'cuidado', key: 'banho', label: 'Banho', tone: 'ceu', font: 'classica', title: 'Vale um banho demorado', description: 'Com espuma e sem celular.' },
  { group: 'cuidado', key: 'beleza', label: 'Dia de beleza', tone: 'rosa', font: 'classica', title: 'Vale um dia de beleza', description: 'Máscara, creme e nada para fazer.' },
  { group: 'cuidado', key: 'preguica', label: 'Preguiça', tone: 'lavanda', font: 'mao', title: 'Vale um dia de preguiça', description: 'De pijama até a noite.' },
  { group: 'cuidado', key: 'louca', label: 'Louça lavada', tone: 'ceu', font: 'cartaz', title: 'Vale louça lavada', description: 'Você nem chega perto da pia.' },
  { group: 'cuidado', key: 'cha', label: 'Chá', tone: 'neve', font: 'classica', title: 'Vale cuidado', description: 'Chá, coberta e companhia.' },
  { group: 'cuidado', key: 'conversa', label: 'Conversa', tone: 'rosa', font: 'mao', title: 'Vale uma conversa', description: 'Eu escuto o tempo que precisar.' },
  { group: 'presente', key: 'surpresa', label: 'Surpresa', tone: 'vinho', font: 'classica', title: 'Vale uma surpresa', description: 'Sem dicas antes da hora.' },
  { group: 'presente', key: 'roupa', label: 'Roupa nova', tone: 'rosa', font: 'classica', title: 'Vale uma roupa nova', description: 'A que você escolher.' },
  { group: 'presente', key: 'joia', label: 'Joia', tone: 'lavanda', font: 'classica', title: 'Vale uma joia', description: 'Para usar todo dia.' },
  { group: 'presente', key: 'livro', label: 'Livro', tone: 'ouro', font: 'maquina', title: 'Vale um livro', description: 'Com dedicatória.' },
  { group: 'presente', key: 'perfume', label: 'Perfume', tone: 'rosa', font: 'classica', title: 'Vale um perfume', description: 'O seu preferido.' },
  { group: 'presente', key: 'tenis', label: 'Tênis', tone: 'ceu', font: 'cartaz', title: 'Vale um tênis', description: 'Do modelo que você quiser.' },
  { group: 'presente', key: 'compras', label: 'Compras', tone: 'lavanda', font: 'cartaz', title: 'Vale um dia de compras', description: 'Eu carrego as sacolas.' },
  { group: 'presente', key: 'desejo', label: 'Um desejo', tone: 'noite', font: 'classica', title: 'Vale um desejo', description: 'Peça, e eu dou um jeito.' },
  { group: 'datas', key: 'noite', label: 'Noite', tone: 'noite', font: 'mao', title: 'Vale uma noite acordados', description: 'Até ver o sol nascer.' },
  { group: 'datas', key: 'natal', label: 'Natal', tone: 'pinho', font: 'classica', title: 'Vale presente', description: 'O que você pedir.' },
  { group: 'datas', key: 'aniversario', label: 'Aniversário', tone: 'ceu', font: 'mao', title: 'Vale o dia todo seu', description: 'Feliz aniversário.' },
  { group: 'datas', key: 'namorados', label: 'Namorados', tone: 'vinho', font: 'classica', title: 'Vale um dia só nosso', description: 'Feliz dia dos namorados.' },
  { group: 'datas', key: 'pascoa', label: 'Páscoa', tone: 'lavanda', font: 'mao', title: 'Vale chocolate', description: 'Muito chocolate.' },
  { group: 'datas', key: 'anonovo', label: 'Ano novo', tone: 'noite', font: 'classica', title: 'Vale um ano inteiro', description: 'De nós dois.' },
  { group: 'datas', key: 'junina', label: 'Festa junina', tone: 'noite', font: 'cartaz', title: 'Vale um arraial', description: 'Com quentão e quadrilha.' },
  { group: 'datas', key: 'halloween', label: 'Halloween', tone: 'vinho', font: 'cartaz', title: 'Vale uma noite de terror', description: 'Eu seguro a sua mão.' },
]
export const templateOf = key => TEMPLATES.find(item => item.key === key) || TEMPLATES.find(item => item.key === 'tulipa')
// vales criados antes dos modelos: escolhe o desenho pelo nome
export const guessTemplate = title => { const t = String(title ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); return (Object.entries({ cinema: /filme|cinema|serie/, noite: /noite|acordad|estrela/, carinho: /massagem|spa/, jantar: /jantar|almoco|comida|pizza/, cafe: /cafe|manha/, viagem: /viagem|passeio|praia/, musica: /music|show|danca/, jogos: /jogo|partida/, abraco: /abraco|carinho|cafune/, romance: /encontro|beijo|amor/ }).find(([, test]) => test.test(t)) || ['tulipa'])[0] }

export const FORMATS = [{ key: 'ingresso', label: 'Ingresso' }, { key: 'cartao', label: 'Cartão' }]
export const FONTS = [
  { key: 'classica', label: 'Clássica', css: "Georgia, 'Times New Roman', serif", scale: 1, weight: 400 },
  { key: 'mao', label: 'À mão', css: "'Caveat Caderno', cursive", scale: 1.24, weight: 600 },
  { key: 'cartaz', label: 'Cartaz', css: "'Bebas Neue', Impact, sans-serif", scale: 1.2, weight: 400 },
  { key: 'maquina', label: 'Máquina', css: "'Special Elite', 'Courier New', monospace", scale: 0.84, weight: 400 },
]
export const fontOf = key => FONTS.find(item => item.key === key) || FONTS[0]
const pick = (list, key, fallback) => (list.some(item => item.key === key) ? key : fallback)
const text = (value, max) => String(value ?? '').slice(0, max)

export const cleanVale = vale => {
  const template = pick(TEMPLATES, vale?.template, guessTemplate(vale?.title)), base = templateOf(template)
  return {
    title: text(vale?.title, 60), description: text(vale?.description, 180), template, tone: vale?.template ? pick(PALETTES, vale.tone, base.tone) : base.tone,
    format: pick(FORMATS, vale?.format, 'ingresso'), font: pick(FONTS, vale?.font, base.font), from: text(vale?.from, 24), to: text(vale?.to ?? 'Rebeca', 24), note: text(vale?.note, 40),
    position: Number(vale?.position) || 0, openedAt: vale?.openedAt || null, downloadedAt: vale?.downloadedAt || null, removed: Boolean(vale?.removed),
  }
}
