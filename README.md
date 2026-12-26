# Site da Rebeca

Um cantinho para os convites de ligação. React 19 + Vite, React Router, Tailwind CSS 4 e Supabase.

## Rodando

```bash
npm install
cp .env.example .env   # preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm run dev
```

Outros comandos: `npm run build`, `npm run lint` e `npm test` (testes das regras puras: migração de blocos, calendário, links, texturas).

## Supabase

Rode `supabase-schema.sql` no SQL Editor. Ele cria a tabela `planning_config` (registros `main` para a call e `relationship-links` para os links) e o bucket público `call-media`, usado pelo upload de imagens do editor.

> A autenticação atual é só demonstrativa e as políticas permitem escrita pública. Antes de guardar algo sensível é preciso migrar para Supabase Auth com RLS por papel.

## Editor de call (`/admin`)

O convite é feito de **blocos** (`planning.blocks`) e tem dois modos, que se alternam no botão **Grade / Livre** acima do palco:

- **Livre** (canvas livre, recomendado): uma prancheta de largura fixa (1200 px no computador, 390 px no celular) onde cada bloco tem posição, tamanho e giro livres (`block.frame`). A página final amplia ou reduz a prancheta inteira para caber na tela, então o que você vê no editor é o que ela vê. Seleção múltipla (Shift ou arrastar no vazio), ímã com guias, alinhar/distribuir, camadas, zoom (Ctrl + roda) e atalhos: setas (1 px, Shift 10), Delete, Ctrl+D, Ctrl+A. Ao trocar da grade, a call é convertida medindo onde cada bloco aparece, sem mudar a aparência. No celular, os blocos vêm em coluna (ordem de cima para baixo do computador) até você ligar “Posicionar à mão no celular”.
- **Grade:** 12 colunas, como antes. As posições do canvas são guardadas; voltar à grade não apaga nada.

Detalhes do editor:

- **Biblioteca** (esquerda): arraste um bloco para o palco ou clique para adicionar; aba *Camadas* para reordenar; aba *Modelos* com layouts prontos.
- **Palco** (centro): clique para selecionar; clique de novo no texto para digitar ali mesmo. Arraste o bloco para posicioná-lo livremente (Alt desliga o ímã no zero), a alça superior troca a ordem, a borda direita muda a largura, a de baixo a altura e o círculo gira. Uma barra flutuante junto ao bloco traz tamanho, negrito, itálico, cor, alinhamento, moldura, formato e largura. Setas deslocam o bloco, `Alt+setas` reordenam, `Enter` edita o texto; `Ctrl+Z`/`Ctrl+Shift+Z` desfazem/refazem e `Ctrl+S` publica. O tamanho do texto vale em px exatos, igual no editor e na página final (só telas estreitas diminuem).
- **Modelos** (esquerda): convites prontos por categoria (`src/data/readyCalls.js`), que trocam blocos, cores e nome do encontro, mas mantêm a data e o link da call. Dá para desfazer.
- **Desenho**: bloco `art` com as mesmas ilustrações dos vales (`src/data/voucherStyles.js`), com cor, recorte e tamanho.
- **Propriedades** (direita): conteúdo, estilo (moldura, forma, fonte, cor, posição, inclinação) e movimento de cada bloco; sem seleção, ajustes da página (encontro, tema, fundo, moldura e animações).

**Elementos interativos** (grupo “Interativos” na biblioteca): confirmação de presença, votação, pergunta com texto, checklist, quiz, segredo (abre ao tocar, numa data ou com senha) e surpresa (chuva de corações). As respostas dela ficam na tabela `call_responses` (uma por bloco e por call) e aparecem no painel “Resposta dela” ao selecionar o bloco. Quando você visita `/planejamento` como admin ou no modo de teste, as respostas **não** são gravadas. A senha do bloco “Segredo” é só brincadeira: fica no código da página.

Registros antigos (campos soltos como `showActivities`, `activities`…) são convertidos em blocos automaticamente ao abrir; os campos antigos continuam no registro. Publicar compara a versão carregada (`updated_at`) e avisa se a call foi alterada em outro lugar.

## Configurações (admin)

`/configuracoes` tem as abas **Geral** (o que aparece para ela: caderno e cursores; registro `site` de `planning_config`), **Início** (`?aba=inicio`: prévia da cena dos pampas como tela principal e o mensageiro) e **Natal** (`?aba=natal`: cena, cartinha e presentes). Tudo se salva sozinho.

## Prévia da tela principal (admin)

`/previa-inicio` mostra a cena dos pampas no lugar da página inicial, na hora real (`?hora=19.7` força outra; `?call=<id>` usa o mensageiro de um card guardado). A página `/` não muda. Caderno, radinho e mensageiro são os botões e estão sempre lá; os demais elementos (70, em `src/data/sceneItems.js`, desenhados em `src/components/home/SceneArt.jsx`) são ligados em Configurações → Início, um a um ou por ocasião, e arrastados em `?arrumar`. Ficam no registro `cena`, com posições separadas para telas largas e estreitas. A árvore só leva a `/natal` quando o Natal está ligado. O mensageiro de cada call fica no registro `mensageiro` de `planning_config`, separado das calls. Peças e fantasias em `src/data/messenger.js`, desenhos em `src/components/home/Messenger.jsx`.

De dentro da prévia, o radinho abre `/links?cena` (cada link é uma seta de uma placa de estrada, com “Editar links” para o admin) e o caderno abre `/links?aba=lista&cena` (o mesmo caderno sobre uma toalha na grama). `cena` só vale para o admin; sem ele, `/links` continua como antes para todos.

## Natal (surpresa)

A página `/natal` só aparece para ela quando ligada em Configurações. A configuração fica no registro `natal` de `planning_config` e cada vale em um registro `natal-vale-…`. Cada vale é baixado uma única vez (a condição vai no próprio update). Admin e modo de teste nunca gastam os vales. Como no resto do site, esconder a página não é proteção real.

Os modelos, cores, letras e formatos dos vales estão em `src/data/voucherStyles.js` e os desenhos em `src/components/natal/VoucherArt.jsx` e `voucherArtMore.jsx` (58, em 7 categorias).

A música é "Noite Feliz" (domínio público) em arranjo próprio de milonga: `public/audio/noite-feliz-milonga.mp3`, gerado por `scripts/milonga.py` com violões tocados a partir de gravações reais do FreePats (CC0, `scripts/violao.py`) e os demais instrumentos do MuseScore General SoundFont (licença MIT). Começa no toque em "Natal", na página inicial.

## Caderno de sonhos (bucket list do casal)
Escolha “Caderno de sonhos” dentro de “Nós dois” (`/links?aba=lista`, para todos os usuários autenticados). Ideias (riscadas como numa bucket list), sorteio, fotos e lembranças ficam na tabela `bucket_items` (uma linha por ideia). Os adesivos ficam na tabela `bucket_stickers`. Execute os trechos finais de `supabase-schema.sql` no Supabase antes de usar. As fotos vão para o bucket `call-media`.
