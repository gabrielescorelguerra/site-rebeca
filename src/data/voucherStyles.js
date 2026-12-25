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

export const TEMPLATES = [
  { key: 'cinema', label: 'Cinema', tone: 'vinho', font: 'cartaz', title: 'Vale filme', description: 'Você escolhe, eu faço a pipoca.' },
  { key: 'romance', label: 'Romântico', tone: 'rosa', font: 'classica', title: 'Vale um encontro', description: 'Só nós dois, do jeito que você quiser.' },
  { key: 'noite', label: 'Noite', tone: 'noite', font: 'mao', title: 'Vale uma noite acordados', description: 'Até ver o sol nascer.' },
  { key: 'jantar', label: 'Jantar', tone: 'ouro', font: 'classica', title: 'Vale jantar', description: 'Eu cozinho e lavo a louça.' },
  { key: 'cafe', label: 'Café na cama', tone: 'neve', font: 'mao', title: 'Vale café na cama', description: 'Com tudo o que você gosta.' },
  { key: 'carinho', label: 'Massagem', tone: 'lavanda', font: 'classica', title: 'Vale massagem', description: 'Trinta minutos, sem pressa.' },
  { key: 'viagem', label: 'Viagem', tone: 'ceu', font: 'maquina', title: 'Vale uma viagem', description: 'Você escolhe o destino.' },
  { key: 'musica', label: 'Música', tone: 'pinho', font: 'cartaz', title: 'Vale um show', description: 'Ou uma playlist feita só para você.' },
  { key: 'jogos', label: 'Jogos', tone: 'lavanda', font: 'cartaz', title: 'Vale uma partida', description: 'Quem perder paga o lanche.' },
  { key: 'abraco', label: 'Abraço', tone: 'rosa', font: 'mao', title: 'Vale um abraço', description: 'Bem demorado.' },
  { key: 'natal', label: 'Natal', tone: 'pinho', font: 'classica', title: 'Vale presente', description: 'O que você pedir.' },
  { key: 'tulipa', label: 'Tulipas', tone: 'neve', font: 'classica', title: 'Vale o que você quiser', description: '' },
]
export const templateOf = key => TEMPLATES.find(item => item.key === key) || TEMPLATES[TEMPLATES.length - 1]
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
