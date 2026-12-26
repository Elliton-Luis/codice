# Tarefa 02: visual novo, janelas de temas e tudo cabe na tela, sem scroll

## Objetivo e porquê
Fonte: pedido do usuário, 2026-12-25: "ajuste também a responsividade e garanta que tudo cabe na tela o tempo inteiro sem scroll independente da tela".
Fonte do visual: usuário, 2026-12-25: "podemos refazer o front, ele tá um pouco datado, vamos deixar mais bonito mantendo o tom sacro, colocando uns adornos, como se fosse uma igreja, bem bonito e simples". Ele aprovou o protótipo: "as imagens ficaram incriveis".
Fonte das janelas de temas: "tem gente que só quer ver sobre heresias, então n faria sentido ver tudo" e "tem que ter a opção de tudo do tema [...] teria sempre essa opção em cada tema".

## Decisões
- O visual é o do protótipo em `visual/`: rosácea, janelas de vitral, arcos ao fundo, página de pergaminho com cantos ornados e letra capitular, vela no tempo. Os desenhos SVG, as cores e os tamanhos exatos estão em `visual/prototipo-telas.js` e `visual/prototipo-temas.js`. Eles são a referência; o jogo não os importa.
- As telas que o protótipo não mostra seguem o mesmo estilo. Dificuldade, tempo, ajuda, estatísticas, carregamento, erro e modal usam a página de pergaminho ou o fundo com arcos, com os mesmos botões.
- Os textos do protótipo valem. `#correct-answer` mostra `A resposta certa é` e, em destaque, a resposta. `#game-over-summary` mostra `12 acertos e 3 erros` (`1 acerto`, `1 erro` no singular). Nos modos com tempo, o título é `#game-over-result`, com `Você venceu!` ou `Você perdeu!`, e `#game-over-message` fica escondido. No `lite`, o título é `#game-over-message`, com `Você completou todas as perguntas!` ou `Fim do jogo!`, e `#game-over-result` fica escondido. Os botões dizem `Próxima pergunta`, `Jogar de novo` e `Sair para o início`.
- A tela de explicação esconde a pergunta e as alternativas, como no protótipo.
- Os adornos cedem espaço primeiro. Em tela pequena, a rosácea, os cantos, a capitular e as margens encolhem ou somem antes de o texto diminuir.
- O jogo tem dois níveis: a janela da tela inicial (coleção) e o tema. Cada tema se joga sozinho. Não há subtema.
- A coleção com mais de um tema tem sempre a opção "toda", em primeiro lugar.
- O que não cabe numa tela vira **páginas** com botões "Anterior" e "Próxima". Nunca letra ilegível, texto cortado ou scroll interno.
- A tela mínima garantida é 320×480 em pé e 568×320 deitada. Abaixo disso (ou com zoom muito alto), o scroll da página volta: cortar conteúdo é pior.

## Reaproveitar
Tudo o que a tarefa 01 entregou: `src/screens/`, `src/game/catalog.js`, `scripts/serve.js` e os `id` existentes.

## Onde cada peça vai
| Arquivo | Papel |
|---|---|
| `styles/base.css` | cores, fundo, moldura, cabeçalho, botões, `.hidden` |
| `styles/screens.css` | telas do jogo |
| `styles/export-card.css` | cartão da imagem exportada |
| `fonts/` | Cormorant Garamond (600, 700, 600 itálico) e Alegreya Sans (400, 500, 700), em `.woff2` latino, com a licença OFL. Nada vem do Google Fonts na hora do jogo |
| `src/ornaments/` | os desenhos SVG: rosácea, vitral, símbolos, arcos, divisor, vela e cantos |
| `src/screens/topic-screen.js` | a tela "Escolha um tema" |
| `src/screens/fit-to-screen.js` | ajusta o tamanho do texto da tela visível ao espaço |
| `src/screens/pager.js` | divide uma lista em páginas que cabem |

Apague `style.css` depois da divisão.

## Catálogo (muda `src/game/catalog.js`)
```js
CATEGORIES   // temas que se joga. Cada um tem label, description, color, symbol e UM destes dois:
             //   levels: ['easy', ...]       tem arquivos próprios em questions/<id>/
             //   includes: ['heresias', ...] junta outros temas, sem arquivos próprios
COLLECTIONS  // objeto com chave, na ordem da tela inicial: { biblia: { label, description, color, symbol, categories: ['biblia', ...] }, ... }
sourceCategories(id, categories = CATEGORIES)  // ids com arquivos próprios, sem repetir, na ordem; resolve includes dentro de includes
```
`src/game/validate-catalog.js` exporta `validateCatalog(categories, collections)`, função pura que devolve a lista de erros. `symbol` é o nome do desenho (`book`, `saint`, `mitre`, `church`), nunca o id do tema. As cores são as do protótipo: `biblia` `#B07A22`, `santos` `#2C6491`, `concilios` e `historia` `#98263A`, `igreja` `#357351`. As opacidades do comportamento 38 da tarefa 01 deixam de valer.

Nesta tarefa: `biblia` → Bíblia (`biblia`), `santos` → Santos (`santos`), `historia` → História (`concilios`), `igreja` → Igreja (`igreja`). A descrição de História é `Concílios: definições e decisões da Igreja`. Os temas novos entram em tarefas seguintes, só com registro e arquivos.

## Interfaces da página
- Janela da tela inicial: `button.collection-btn[data-collection="<id>"]`, dentro de `#category-selection`.
- Tela de temas: `#topic-selection`, título `#topic-title`, janelas `button.category-btn[data-category="<id>"]`, botão `#topic-back-btn`.
- Páginas: em cada lista, `.pager` com `.pager-previous`, `.pager-next` e `.pager-status`.
- Para provar catálogos com mais temas, o teste troca `/src/game/catalog.js` por `page.route`.

## Como cabe
1. A moldura ocupa no máximo a altura visível (`100dvh`, com `100vh` de reserva) menos a margem e respeita `env(safe-area-inset-*)`.
2. Os tamanhos da tela dependem de uma variável CSS de escala. `fit-to-screen.js` acha a maior escala em que nada transborda, na largura e na altura. Ele roda ao trocar de tela, de pergunta, de página, de tamanho da janela, de orientação e quando as fontes carregam.
3. O cabeçalho encolhe durante a partida e em tela baixa. Em tela deitada e baixa, as alternativas ficam em 2 colunas e o cabeçalho fica numa linha.

## Tamanhos de prova
320×480, 320×568, 360×640, 375×667, 390×844, 430×932, 568×320, 667×375, 844×390, 768×1024, 1024×768, 1366×768, 1920×1080 e 2560×1440.

## Comportamentos
1. Em cada tamanho de prova e em cada tela (início, temas, dificuldade, tempo com o campo personalizado aberto, carregamento, erro, pergunta, explicação, fim de partida, ajuda, estatísticas e modal), `scrollHeight` e `scrollWidth` do documento não passam de `innerHeight` e `innerWidth`.
2. Nas mesmas condições, todo texto e todo botão visível fica inteiro dentro da janela, sem corte por `overflow` e sem ficar sobre outro texto ou botão.
3. O comportamento 1 e o 2 valem para as 10 perguntas mais longas do banco em cada uma destas medidas, calculadas pelo teste: pergunta mais opções; pergunta; maior opção; resposta certa mais explicação mais referência. Valem na pergunta e na explicação. Valem também com `#record-tag`, `#difficulty-tag` e `#time-bonus` visíveis, e com uma pergunta inventada no limite do comportamento 26.
4. Todo texto visível tem no mínimo 12px. A pergunta, as alternativas e a explicação têm no mínimo 14px nos tamanhos com largura e altura de no mínimo 360px e 640px. O que não cabe com esse mínimo vira páginas (listas).
5. Todo botão tem no mínimo 32px de altura. Nos tamanhos com altura de no mínimo 640px, tem no mínimo 40px.
6. A ajuda e a tabela das estatísticas usam páginas quando não cabem. O número de itens por página sai da medida do espaço. O texto `Página X de Y` aparece só com mais de uma página. "Anterior" fica desabilitado na primeira e "Próxima" na última. Passar por todas as páginas mostra todos os itens, uma vez cada, na ordem.
7. Os filtros, os totais e os botões das estatísticas também cabem. Em tela pequena, eles podem virar uma ou mais páginas antes da tabela.
8. Com 8 coleções, a tela inicial cumpre os comportamentos 1, 2 e 5, com páginas se preciso. O mesmo vale para a tela de temas com 12 temas, e para as estatísticas e a ajuda com 20 temas.
9. Girar ou redimensionar no meio da partida reajusta a tela sem perder pergunta, tempo, resposta nem foco. Nas listas com páginas, o primeiro item visível continua visível.
10. O ajuste não anima nem pisca: a pergunta nova já aparece no tamanho final.
11. Com `prefers-reduced-motion: reduce`, as animações e as transições ficam desligadas, e `#time-bonus` some depois de 1 segundo.
12. A tela de toque não fica presa no efeito `:hover`: ele vale só com `@media (hover: hover)`. O foco do teclado tem contorno dourado visível.
13. Abaixo da tela mínima garantida, ou se o texto não cabe nem com a letra mínima, a página rola e nenhum conteúdo some.
14. A imagem exportada usa o visual novo, traz os mesmos dados de hoje, sai igual em qualquer tamanho de tela, e o cartão escondido não cria scroll.


### Janelas e temas
15. A tela inicial mostra uma janela de vitral por coleção. O clique numa coleção com 1 tema vai direto para a dificuldade. Com 2 ou mais, abre a tela de temas, com o nome da coleção, `Escolha um tema` e uma janela por tema, na ordem do catálogo.
16. "Voltar ao início" sai da tela de temas. Na dificuldade, o botão `#change-category-btn` diz `Trocar tema` e volta à tela de temas, ou à inicial se a coleção tem 1 tema.
17. `sourceCategories` não repete um tema que aparece por dois caminhos. Um ciclo de `includes` ou um id desconhecido lança erro.
18. Num tema com `includes`, `availableModes` usa a união dos níveis dos temas de origem, e `load` junta só os arquivos que cada origem declara. `availableModes` continua a devolver `[]` para id desconhecido. Se um arquivo falha, a carga inteira falha. No `lite`, a ordem `easy`, `medium`, `hard` vale para o conjunto.
19. Cada pergunta de `load` recebe `category`, o tema de origem. A estatística conta no tema de origem; o recorde conta no tema que o jogador escolheu. Assim, uma resposta sobre heresias em "História toda" conta em Heresias, uma vez só.
20. As linhas e os filtros das estatísticas mostram os temas com arquivos próprios, mais o tema com `includes` que já tem estatística guardada. "Maior Recorde" considera os temas marcados e os temas com `includes` formados só por temas marcados.
21. `validateCatalog` devolve um erro, com o id, e `npm run check:questions` mostra esse erro e sai com código 1, se: a coleção não tem tema; o tema não está em nenhuma coleção; o tema tem `levels` e `includes` juntos ou nenhum dos dois; há ciclo ou id desconhecido; uma coleção com 2 ou mais temas não tem como primeiro um tema cujo `sourceCategories` cobre todos os outros dela.
22. Uma pergunta pode ter o campo opcional `tags`, lista de textos não vazios (`[]` é válida). Outro formato é erro no validador. O jogo não mostra as etiquetas.

### Visual
23. A letra capitular é só aparência: o leitor de tela lê a pergunta inteira, sem letra solta. Pergunta que começa com aspas ou número não usa capitular. Todos os adornos têm `aria-hidden="true"`.
24. Na explicação, a cor não é o único sinal: o texto `Correto!` ou `Incorreto!` continua. Todo texto tem contraste de no mínimo 4,5:1 com o fundo, ou 3:1 a partir de 24px.
25. A vela fica ao lado dos segundos. Nos últimos 5 segundos, o número muda para a cor de alerta, sem piscar.

### Limites e textos de apoio
26. O validador dá erro se passa do limite: pergunta 260 caracteres; cada opção 130; pergunta mais opções 540; explicação 270; referência 150; resposta certa mais explicação mais referência 420.
27. A ajuda explica janela e tema, e lista as coleções, não os temas. O README ensina a acrescentar uma pergunta (com os limites e `tags`) e um tema (com `COLLECTIONS`, `includes`, `color` e `symbol`).

## Nunca
- Nunca `overflow: hidden` para esconder conteúdo que transborda.
- Nunca reticências em pergunta, alternativa, explicação ou referência.
- Nunca `user-scalable=no` nem `maximum-scale`: o zoom do usuário continua livre.

## Não mexer
`rules.js`, `clock.js`, `match.js`, `src/storage/`, o texto das perguntas e o Git. Os `id` da página continuam. O agente de testes ajusta os testes da tarefa 01 que este contrato torna falsos (texto, navegação, cores, opacidades, `style.css`), sem perder nenhuma outra regra.
