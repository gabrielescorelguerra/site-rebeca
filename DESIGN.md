# Design do site

## Direção
Um espaço íntimo, romântico e tranquilo. Preserve o tom carinhoso, os espaços generosos, a flor delicada e os detalhes de coração. Evite cores saturadas e elementos visuais pesados.

## Paleta e tipografia
- Fundo: creme #fbf8f6; superfícies claras #fffaf9.
- Destaque: rosa antigo #bd7184; títulos e ações #965365.
- Texto principal: #31292d; secundário: #88777c; bordas: #e8dfe0.
- Títulos serifados (Georgia ou font-serif), peso normal, espaçamento levemente negativo.
- Texto e controles em Inter/system-ui; etiquetas pequenas em caixa alta, com espaçamento entre letras.

## Componentes e composição
A página inicial oferece duas ações: “Ver a próxima call” preenchida em rosa e “Nós dois” com contorno (abre os links e, para o admin, a lista de desejos). Em telas estreitas, empilhe os botões. Preserve as saudações existentes.

A página de links tem título amplo, introdução curta e cartões arredondados: título, descrição opcional e indicação de abertura externa. Duas colunas no desktop e uma no celular. O administrador vê campos editáveis, adicionar/remover e salvar. Os visitantes veem os links publicados.

Reutilize site-shell, text-button, admin-input e os padrões do editor. Mudanças nos links não devem alterar o tema personalizado da call.

## Acessibilidade e movimento
Use rótulos visíveis, foco por teclado, nomes acessíveis para botões de ícone, feedback de erro e regiões de status. Indique nova aba. Mantenha animações discretas e respeite prefers-reduced-motion. Evite rolagem horizontal a partir de 320px.

## Editor e experiência da call
- Organize o editor por intenção: encontro, temas, experiência, aparência, fundo, movimento, atividades e links. Ajustes finos ficam recolhidos para reduzir a densidade inicial.
- Prévia em tela inteira usa o mesmo PlanningCanvas da página real; mantenha o rascunho no editor. “Ver versão salva” abre a rota real em nova aba sem perder a edição.
- O admin recebe um acesso de retorno ao editor na versão salva. Visitantes não veem essa barra.
- Durante a busca da configuração, use CallSplash, sem exibir conteúdo de exemplo ou impor atraso artificial. Falhas devem oferecer nova tentativa e retorno ao início.
- Personalizações opcionais: botão da ligação, calendário, bilhete, contagem em blocos, cor própria do título, visibilidade de conteúdo e composição das seções. Preserve compatibilidade de configurações antigas com defaultPlanning.
- No celular, mantenha a ação de salvar acessível e espaço inferior para não encobrir os campos. Prévia modal deve preservar foco, Escape e movimento reduzido.

## Linguagem
O casal é ele (admin) e ela (Rebeca): use “nós dois”, “juntos”; para ela, ideias dele aparecem como “ideia dele”.
Use português simples e natural. Evite slogans decorativos como “feito com carinho”, “cada detalhe” e “um cantinho especial”. Remova frases que não acrescentam informação. No editor, prefira instruções diretas; nas mensagens pessoais, mantenha um tom de conversa, sem linguagem publicitária. Preserve textos personalizados salvos pelo usuário.

## Call não planejada
No editor de call, a barra do palco cabe em uma linha; no celular, “Adicionar” e “Página” abrem painéis que sobem de baixo, um de cada vez. Desenhos e convites prontos são escolhidos por miniatura, separados por categoria.

Em “Encontro”, o controle “Call planejada” define se o widget exibe o encontro ou um aviso de que não há call no momento. Desativar preserva os detalhes e permite salvar sem preencher a data. A prévia e a página real devem mostrar o mesmo estado. Configurações antigas continuam ativas por padrão.

## Modo de teste
O botão “Testar como usuário comum” no editor ativa uma simulação nesta aba, mantida ao recarregar. Use o papel efetivo de src/lib/access.js em todas as telas: esconder edição de links, impedir acesso ao editor e navegar para a call como visitante autenticado. Uma barra permite encerrar o teste e voltar ao admin. O teste usa dados salvos; alterações pendentes são guardadas como rascunho antes de sair. Logout encerra a sessão e o teste. Isso é uma ferramenta de interface, não substitui autorização no servidor.

## Editor de call
- Blocos livres sobre uma grade de 12 colunas; em telas estreitas todos ocupam a largura toda.
- Molduras, texturas e formas são CSS puro e usam a cor de destaque da página; mantenha as molduras antigas (chaves em `src/data/visuals.js`) para não quebrar chamadas salvas.
- O editor segue a paleta do site (rosa antigo e creme); o visual de cada call é livre e fica por conta do conteúdo.

## Caderno de sonhos
Segunda escolha da página “Nós dois” (`/links?aba=lista`, para todos os usuários autenticados; a escolha “Links | Caderno de sonhos” fica no cabeçalho), na identidade do site: creme, rosa antigo, Georgia nas ideias e sistema nos controles.
É uma bucket list num caderno de verdade, com altura fixa que cabe na tela. Cada página enche até o rodapé: a escrita é medida numa folha escondida (até 12 linhas de item por página) e o resto continua na próxima; nenhuma página rola. No computador são duas páginas abertas; no celular, uma por vez, encostada nas bordas.
- Ordem das páginas: "Algum dia…" (ideias, mais novas primeiro; a 1ª página tem o título, o filtro "Tudo ▾" e o "Eu quero…") e depois um ano por vez, do mais recente ao mais antigo (a 1ª página do ano tem o número grande e a régua dos meses). Continuações dizem "continuação". Se sobrar uma página ímpar, ela fica em branco ("continua…").
- Gestos de virar: puxar a página com o dedo ou o mouse (vira depois de um bom pedaço ou num peteleco; senão volta), tocar no canto dobrado, setas do teclado ou as abas de divisória (Algum dia, 2026, 2025…) na lateral (no celular, em cima). Rolar para cima ou para baixo nunca vira.
- Virar (`utils/pageFold.js` + `notebook/createFold.js`): quem dobra é a página de verdade, nunca uma cópia. Ela é recortada na linha da dobra, o verso é a próxima página refletida e a de baixo já está pronta. Vale para o dedo, canto, abas e setas; o canto levanta com o mouse perto. Não trocar o conteúdo da página durante o arraste.
- Marcador (`notebook/Ribbon.jsx`): fitinha costurada no alto de cada página, dobra junto com ela. Tocar marca a página (a fita desce até embaixo); tocar de novo tira; em outra página a pontinha mostra o número e leva até lá; puxar para baixo marca a página atual. Fica salvo para os dois em planning_config (registro caderno-de-sonhos) e acompanha a primeira linha da página quando a paginação muda.
- Ao vivo (`notebook/useLiveNotebook.js` + `data/notebookLive.js`): os cadernos abertos conversam pelo canal de tempo real `caderno-de-sonhos`. “mudou” só manda o outro buscar de novo no banco (a verdade é sempre o Supabase); “escrevendo” leva o rascunho letra a letra e nunca é guardado. A frase do outro aparece a lápis na primeira linha; a ideia riscada, apagada ou nova é animada na página. Nada chega no meio de uma edição, de uma virada ou de uma gravação: espera acabar. Editar grava só os campos mexidos. Ao voltar para a aba, à internet ou ao canal, e a cada 45 s, tudo é buscado de novo. O canal é público como o dos cursores: não é proteção de conteúdo.
- Escrita: anotar uma ideia nova = a frase é escrita da esquerda para a direita. Fizemos = o visto é desenhado e a frase é riscada à mão; a linha some, o caderno vira até o ano e lá a lembrança é escrita (título, risco, data, frase) e a polaroid cai presa com fita. Desmarcar = o risco é apagado. Excluir = passa a borracha. Os campos de "Fizemos"/editar aparecem como se escritos.
- Papel e caneta: dentro do caderno nada parece site. Ideias, lembranças, datas e números são escritos à mão (Caveat, servida pelo próprio site em public/fonts) em cor de tinta, sobre papel pautado; bolinha e visto desenhados; riscado à mão; botões com borda desenhada. Nada é selecionável (exceto campos de texto) e as fotos não abrem em outra aba: tocar na polaroid a pega na mão, grande, com a legenda escrita.
- Linhas com tamanho previsível: título até 2 linhas, detalhe 1 linha, frase da lembrança até 2 (o texto completo aparece ao editar). Se algo ainda não couber (um formulário aberto), rola dentro da página.
- Barra acima do caderno: "X de Y riscadas", avisos, "Sortear uma" e "Adesivos". O sorteio aparece como um bilhete preso com fita sobre o caderno.
- Marcar a bolinha abre "Fizemos" na própria linha (data editável, como foi, fotos). Ao guardar, o caderno vira até a página do ano e a lembrança aparece em destaque.
- Capa: o caderno começa fechado (capa rosa antigo, etiqueta, elástico). "Abrir o caderno" vira a capa e mostra a folha de guarda; não volta na mesma sessão do navegador.
- Adesivos (papelaria, desenhos próprios, sem emoji: selos, lacre de cera, flor prensada, bilhete, polaroid, ingresso, etiqueta, coração, estrela…): a cartela sobe de baixo; puxe um adesivo e ele segue o dedo com leve atraso, inclinando conforme o movimento; solto numa página ele é "pressionado" no papel; fora da página volta para a cartela. Arraste para mover (ele levanta). Toque para selecionar: a alça do canto gira e muda o tamanho num gesto só; o × descola. Ficam no Supabase (`bucket_stickers`: página, posição em %, giro, tamanho).
- Detalhes de caderno, sempre discretos: textura de papel, espessura das folhas, costura na lombada, fitinha marcadora, linha de margem rosa, fita adesiva nas polaroids, números de página, canto dobrado.
- Categorias: Sonhos, Bobeiras, Comidas, Viagens, Românticos, Aventuras (as chaves no banco não mudam).
- Sem selos, emojis, confete ou barras de progresso.

## Movimento
- Tokens em `src/styles/motion.css`: curva `--ease-out`, entradas em cascata (`.stagger`), troca de página com View Transitions (navegadores sem suporte trocam direto), escolha entre seções com pílula deslizante, feedback de toque.
- `prefers-reduced-motion` desliga animações e transições.

## Cursores compartilhados
Quem está logado (fora do modo de teste) vê o cursor das outras pessoas na mesma página, com nome e cor escolhidos no botão do canto inferior esquerdo. No celular aparece o ponto do toque. Usa Supabase Realtime (broadcast, sem tabela e sem guardar nada); se o Realtime estiver indisponível, o site funciona normalmente sem cursores.

## Natal
Uma cena única em tela cheia, com o cabeçalho das outras páginas e só o título em Georgia: sem tela de abertura, instruções ou barras. A home se dissolve e a cena surge no lugar. Desenho em SVG no traço da tulipa da home; a cena tem 900 de altura e a largura da tela (`useStage`), nada é cortado, só reposicionado (`wide` e `narrow`).
- Céu, sol, nuvens, coxilhas e capim em canvas, quadro a quadro (`utils/pampaField.js`); cores em curva contínua (`utils/pampaSky.js`). Fogo de chão, o casal num pala só, pinheirinho, cuia com a cartinha embaixo e tulipas. Cavalos, ovelhas e gatinhos chegam andando, um por vale. As iniciais se desenham como constelação quando anoitece. Contornos sempre escuros.
- O botão da home é uma moita de folhas com contorno de nuvem e neve em cima, em desenho simples de cor chapada e contorno, sem formato de pílula (`GarlandButton.jsx`).
- Vales: 58 modelos ilustrados em 7 categorias (`voucherStyles.js`; desenhos em `VoucherArt.jsx` e `voucherArtMore.jsx`), 8 cores, 4 letras e 2 formatos. A prévia, a tela e a imagem baixada usam o mesmo cálculo (`utils/voucherLayout.js`).

## Cena como tela principal (prévia)

Os botões são objetos da cena: brilham e se mexem de leve, sem rótulos fixos; o nome aparece ao passar o mouse, focar ou tocar. Ao tocar, o objeto reage antes de a tela mudar (página vira, notas saem do rádio, mensageiro estende o envelope). O mensageiro é montado por peças independentes no mesmo traço da cena; cada peça nova precisa combinar com todas as outras. O convite é um movimento só: o envelope parte da mão do mensageiro, voa, abre, e a carta desliza de dentro e cresce. Elementos novos da cena seguem o mesmo traço (contorno em tinta, cores chapadas), têm movimento discreto e entram no catálogo com tamanho, para que o lugar automático evite sobreposição.
- Links na cena (`components/home/SignPost.jsx`): uma seta por link, alternando os lados; a estaca cresce com a lista. A edição abre num papel à parte.
- Caderno na cena (`components/home/Picnic.jsx`): só o entorno muda (toalha, grama e objetos); o caderno em si não deve ser alterado. De noite o buquê dá lugar ao lampião.
- As duas páginas seguem a hora real (`useSky`) e param as animações com movimento reduzido.

## Configurações
Mesmo cabeçalho com pílula das outras páginas. Controles próprios em `components/settings/controls.jsx` (interruptor, escolha em pílula, cartão, cor ou modelo, botão que confirma no segundo toque); nada de seletor nativo. Tudo se salva sozinho, com o estado escrito ao lado. A cartinha é escrita direto no papel.

## Bingo
Terceira escolha de “Nós dois” (`/links?aba=bingo`). Quem começa a partida escolhe nomes, cores, tamanho (3, 4 ou 5) e se ganha com linha, coluna, 5 quaisquer, 7 quaisquer ou tudo. Cada um escreve o que acha que o outro vai falar; quando os dois estão prontos, começa. Cada um marca a própria cartela na sua cor, com o estilo de coração que escolheu (`components/bingo/Mark.jsx`: à caneta, cheio, adesivo ou vários pequenos; nunca transparente atrás do texto), e do outro só vê a barra de progresso; as duas cartelas aparecem no fim.
- Visual: cartela de papel creme, letra à mão (Caveat) que encolhe para caber na casa, risco à caneta sobre a linha vencedora.
- Em tela larga, a cartela fica à direita e nomes, palavra e ações à esquerda, sem rolar; no celular, tudo numa coluna.
- Dados em `planning_config`: `bingo` (partida e histórico do placar), `bingo-admin` e `bingo-user` (uma cartela por pessoa, para ninguém gravar sobre a do outro). O vencedor é gravado só se ainda não houver um. O canal `bingo-do-casal` apenas avisa o outro aparelho para buscar de novo. Esconder as palavras é só visual: não é segredo técnico.

## 1 ano de namoro
Botão desenhado no início (`components/namoro`), no lugar do de Natal enquanto “1 ano de namoro” estiver ligado em Configurações (registro `site`). Abre um cartão com a mensagem e, para a call do dia, o atalho para o bingo. Ela: morena, cabelo preto comprido; ele: branco, cabelo castanho curto, óculos.
