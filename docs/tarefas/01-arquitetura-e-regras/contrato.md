# Tarefa 01: arquitetura em módulos, bancos de perguntas e regras do jogo

## Objetivo e porquê
Separar `app.js` e `questions.json` em peças pequenas e corrigir os defeitos de regra e de robustez.
Fonte: pedido do usuário, 2026-12-25: "mudar a arquitetura, permitindo que o projeto evolua, mas sem mudar o visual", "só front para continuar rodando na vercel", "separar as perguntas em bancos, níveis, facilitar add perguntas" e "trabalhe os edge cases e corrija".

## Decisões
- JavaScript puro em módulos ES. Sem framework e sem etapa de build. A Vercel serve a raiz do repositório como arquivos estáticos.
- O recorde é o total de acertos da partida. Ele vale em toda partida, inclusive na derrota e na desistência. O texto "Winstreak" vira "Recorde".
- Cada tempo inicial tem o seu recorde. Os recordes atuais ficam guardados e aparecem no melhor recorde geral.
- O foco é expandir o jogo como fonte de estudo (usuário, 2026-12-25: "lembre que o foco é expandir, é pra ser uma fonte de estudos divertida"). Vão entrar temas como cartas paulinas, Antigo Testamento, Novo Testamento, Igreja primitiva e heresias. Por isso, um tema novo entra só com um registro em `CATEGORIES` e os seus arquivos de perguntas.
- O visual não muda nesta tarefa. A tarefa 02 cuida do tamanho das telas.
- O texto e o conteúdo das perguntas não mudam nesta tarefa. A tarefa 03 cuida disso.

## Reaproveitar
- As funções puras de `app.js`: `shuffleArray`, `getDifficultyKey`, `getComboKey`, `computeTotals`, e a lógica de `addBonusTime`, `updateRecordTag` e `showGameOverScreen`.
- Os `id` e as classes de `index.html`. Os testes de tela usam esses `id`: não renomeie nenhum.
- `style.css` continua inteiro na raiz. Só os comportamentos 33, 34 e 38 mudam nele. As classes `biblia-btn`, `santos-btn`, `concilios-btn` e `igreja-btn` são a exceção: elas saem, e os botões gerados usam `category-btn` e `data-category`.

## Onde cada peça vai
| Arquivo | Papel |
|---|---|
| `src/main.js` | liga as peças e inicia o jogo |
| `src/game/catalog.js` | categorias, modos, rótulos e constantes de tempo |
| `src/game/rules.js` | regras puras: vitória, bônus, aviso de recorde |
| `src/game/clock.js` | cronômetro sem DOM |
| `src/game/match.js` | estado de uma partida, sem DOM |
| `src/questions/question-bank.js` | baixa e guarda em memória os bancos |
| `src/questions/validate-questions.js` | validação pura dos bancos |
| `src/storage/progress.js` | recordes e estatísticas no `localStorage` |
| `src/screens/*.js` | um arquivo por tela, só DOM |
| `questions/<categoria>/<nível>.json` | 12 bancos. Categorias: `biblia`, `santos`, `concilios`, `igreja`. Níveis: `easy`, `medium`, `hard` |
| `scripts/check-questions.js` | lê os bancos do disco e roda a validação |
| `scripts/serve.js` | servidor estático local, só com módulos do Node |
| `package.json` | `"type": "module"`, `"private": true`, scripts `start`, `test`, `test:unit`, `test:screen` e `check:questions` |
| `tests/unit/*.test.js` | testes sem navegador |
| `tests/screen/*.test.js` | testes no navegador |

Apague `app.js` e `questions.json` depois da migração. A única dependência é `playwright-core`, em `devDependencies`. O `.gitignore` recebe `node_modules/`.

Scripts: `test:unit` é `node --test "tests/unit/*.test.js"`. `test:screen` é `node --test "tests/screen/*.test.js"`. `test` roda os dois. Não existe script `build` nem pasta `public`.

## Interfaces fixas (os testes dependem delas)
```js
// catalog.js
CATEGORIES        // { biblia: { label: 'Bíblia', description: 'Livros, personagens e passagens', color: '#C8A24A', levels: ['easy','medium','hard'] }, ... }
                  // ordem: biblia, santos, concilios, igreja; textos e cores são os de index.html e style.css
availableModes(category, categories = CATEGORIES)  // chaves de MODES que a categoria permite, na ordem de MODES
MODES             // { facil, medio, dificil, hardcore, lite } -> { label, levels: ['easy'...], timed: boolean }
// rules.js
hasWon({ correct, incorrect, forcedLoss })        // boolean
bonusSeconds({ mode, correct })                   // número; `correct` já inclui o acerto atual
recordNotice({ record, correct })                 // null ou { text, beaten }
// clock.js — `now` devolve milissegundos
createClock({ seconds, now })                     // { remaining(), pause(), resume(), add(seconds) }
// match.js — `random` devolve [0, 1)
createMatch({ mode, questions, random })
//   .current()       pergunta atual, ou null se terminou
//   .answer(index)   índice original em `options`; devolve { correct: boolean, bonus: número } ou null se ignorada
//   .next()          vai para a próxima pergunta; no `hardcore`, o próprio `answer` certo já troca `current()`
//   .finish({ forcedLoss })  termina a partida
//   .state()         { correct, incorrect, answered, finished, completed, forcedLoss }
// question-bank.js
createQuestionBank({ fetchJson, categories = CATEGORIES })  // fetchJson(path) devolve Promise com o JSON
//   .load(category, mode)  Promise com a lista; rejeita em falha, em conteúdo que não é lista ou se um dos níveis vem vazio
// validate-questions.js
validateBanks(banks)   // banks: [{ category, level, questions }], sem conferir se a categoria existe; devolve { errors: string[], warnings: string[] }
// progress.js — `storage` tem a interface do localStorage
createProgress(storage)
//   .recordAnswer(category, mode, correct)
//   .stats()                               { 'biblia|facil': { answered, correct } }
//   .record(category, mode, seconds)       recorde daquele tempo; em `lite`, ignore `seconds`
//   .bestRecord(category, mode)            melhor de todos os tempos e do recorde antigo
//   .saveRecord(category, mode, seconds, correct)  true só se passou do recorde
//   .reset()
```
Uma pergunta no arquivo tem: `id`, `question`, `options`, `answer`, `explanation`, `reference`. O caminho do arquivo dá a categoria e o nível. Em `load`, cada pergunta recebe também `level` (`'easy'`, `'medium'` ou `'hard'`).

## Comportamentos

### Regras
1. `hasWon` devolve `true` só se `forcedLoss` é falso, `correct` é no mínimo 1 e `correct >= 2 * incorrect`. Com 0 acertos o jogador perde.
2. `bonusSeconds`: `facil` 3, `medio` 2, `dificil` 1, `lite` 0. `hardcore` dá 3 quando `correct` é múltiplo de 5 e maior que 0, e 0 nos outros casos.
3. `recordNotice` devolve `null` se `record` é 0, se `correct` é 0 ou se faltam mais de 3 acertos para igualar o recorde.
4. Faltam 2 ou 3 para igualar: `Faltam N respostas para o seu recorde!`. Falta 1: `Falta 1 resposta para o seu recorde!`. Nos dois casos `beaten` é `false`.
5. `correct` igual a `record`: `Você igualou seu recorde!`, com `beaten` `false`. `correct` maior: `Você bateu seu recorde! Continue assim!`, com `beaten` `true`.

### Cronômetro
6. `remaining()` devolve segundos inteiros, arredondados para cima, nunca menos que 0. O tempo segue o relógio real: se a aba dorme 20 s, o jogador perde 20 s.
7. `pause()` congela o tempo exato, com a fração. `resume()` continua do mesmo ponto. Pausar duas vezes ou retomar sem pausa não muda nada. `add()` funciona com o relógio pausado ou não.

### Partida
8. `answer` com o índice certo soma 1 em `correct`. Com outro índice, soma 1 em `incorrect`. Os dois somam 1 em `answered`.
9. A segunda resposta à mesma pergunta, ou a resposta depois do fim, devolve `null` e não muda o estado.
10. No `hardcore`, o erro termina a partida com `forcedLoss` `true`. O acerto passa sozinho para a próxima pergunta, sem explicação.
11. Nos modos `facil`, `medio`, `dificil` e `hardcore`, nenhuma pergunta se repete até o banco acabar. Quando ele acaba, a partida embaralha de novo, e a primeira pergunta nova não é igual à última respondida (salvo banco de 1 pergunta).
12. No `lite`, as perguntas saem na ordem `easy`, `medium`, `hard`, embaralhadas dentro de cada nível. Depois da última, `next()` termina a partida com `completed` `true` e `forcedLoss` `false`.
13. `next()` antes de responder, ou depois do fim, não muda nada. `finish` depois do fim não muda nada. `createMatch` não altera a lista recebida.

### Bancos
14. `load` baixa só os níveis do modo: 1 arquivo para `facil`, `medio`, `dificil` e `hardcore` (que usa `hard`), e todos os níveis declarados para `lite` (3 nas categorias atuais). O caminho é `questions/<categoria>/<nível>.json`.
15. Um arquivo já baixado não é baixado de novo. Uma falha não fica guardada: a próxima chamada tenta outra vez.
16. A migração mantém as 638 perguntas, com o mesmo `id`, texto, opções, resposta, explicação e referência. O orquestrador confere isso uma vez, contra a versão do Git. Não escreva teste permanente para este item, porque o banco vai crescer.

### Validação
17. É erro: banco vazio ou que não é lista; campo ausente ou vazio; `options` sem exatamente 4 textos; opções iguais (sem contar maiúsculas, acentos, espaços nas pontas e espaços repetidos); `answer` que não é inteiro de 0 a 3; `id` que não é inteiro positivo; `id` repetido em qualquer banco; pergunta igual em qualquer banco (mesma comparação das opções). Cada mensagem traz categoria, nível e `id`.
18. É aviso: a resposta certa tem no mínimo 1,5 vez o tamanho da maior opção errada.
19. `npm run check:questions` mostra o total por banco, os erros e os avisos. Sai com código 1 se há erro ou se falta um arquivo de um nível declarado em `CATEGORIES`, ou JSON inválido, e 0 nos outros casos. Aceita a pasta dos bancos como argumento opcional; sem ele, acha `questions/` pelo próprio caminho. Aviso não muda o código.

### Progresso
20. Chaves: `quizStats` continua com o formato atual. `quizWinstreaks` (recorde antigo) só é lida. `codiceRecords` guarda `{ "biblia|facil|30": 12, "biblia|lite": 40 }`.
21. No `lite`, `record` devolve o maior entre o novo e o antigo. Nos outros modos, `record` ignora o antigo e `bestRecord` conta com ele.
22. `saveRecord` grava só se `correct` é maior que `record` e maior que 0.
23. Valor corrompido (JSON inválido, lista, número negativo, texto no lugar de número) conta como ausente, sem quebrar os valores bons da mesma chave.
24. Se o `storage` lança erro ao ler ou gravar, ou é `null`, o progresso fica em memória até fechar a página, e nenhuma função lança erro. `main.js` captura o erro do próprio acesso a `window.localStorage` e passa `null`.
25. `reset` apaga as três chaves e a memória.

### Telas
26. Fim de partida, em todos os modos: grave o recorde antes de mostrar o resultado. Recorde novo mostra `#game-over-new-record`. Sem recorde novo e com recorde maior que 0, mostra `#game-over-record`, também na derrota. Os dois usam `record`, o recorde daquele tempo, e o `#record-tag` também. O texto cita o tempo: `Novo recorde em Bíblia · Fácil · 30s: 12 acertos!` e `Seu recorde em Bíblia · Fácil · 30s: 12 acertos` (sem o tempo no `lite`; `1 acerto` no singular). Os outros textos são os atuais. `lite` não mostra vitória nem derrota.
27. O botão de dificuldade mostra `bestRecord`: `Recorde: N acertos` (`Recorde: 1 acerto` no singular) ou `Sem recorde ainda`. O botão de 30, 45 e 60 segundos mostra o recorde daquele tempo do mesmo jeito, com a classe `difficulty-record`, e nada se não há recorde.
28. Depois da escolha do tempo (ou do `lite`), a tela mostra `Carregando perguntas...` até o banco chegar. Cliques repetidos nesse período não iniciam duas partidas. O cronômetro só começa com a pergunta na tela. Se o banco não chega em 10 segundos, vale o comportamento 29.
29. Se o banco falha, a tela mostra `Não foi possível carregar as perguntas. Verifique sua conexão e tente de novo.`, com os botões `#retry-btn` (`Tentar de novo`) e `#error-exit-btn` (`Sair para Início`), dentro de `#error-screen`. A tela inicial não depende da rede das perguntas.
30. O tempo pausa durante a explicação, salvo no `hardcore`. Ao chegar a 0, a partida termina com `forcedLoss` `false`. Se o tempo já acabou no momento do clique, a resposta não conta. "Desistir" termina com `forcedLoss` `true`; "Finalizar", no `lite`, com `false`.
31. Tempo personalizado: aceita só inteiro de 10 a 600. Outro valor (vazio, `12.5`, `1e2`, 9, 601) mostra o `alert` atual e não inicia. Enter confirma.
32. Nas estatísticas, um grupo de filtros sem marcação dá tabela vazia e totais 0. "Maior Winstreak" vira "Maior Recorde", na tela e na imagem, e usa `bestRecord`. O nome do arquivo exportado não muda.
33. O campo de tempo personalizado só aparece depois do clique em "Personalizado". A classe `hidden` esconde qualquer elemento.
34. Em telas de até 600px, o botão "Sem Pressão" tem a mesma largura dos outros botões de dificuldade.
35. Teclado e leitor de tela: depois da resposta, o foco vai para `#next-question-btn`; na pergunta nova, para `#question-text` (`tabindex="-1"`). `#feedback-message` tem `aria-live="polite"`. `#reset-modal` tem `role="dialog"`, `aria-modal="true"` e nome acessível; ao abrir, o foco vai para "Cancelar", Esc fecha, Tab não sai do modal e o foco volta ao botão "Zerar Tudo".
36. O `html2canvas` só é baixado no clique em "Exportar Resultados", com `integrity` e `crossorigin`. A URL, com versão fixa, fica numa só constante. Falha ao baixar: `Não foi possível gerar a imagem. Verifique sua conexão com a internet.` Falha ao gerar: `Não foi possível gerar a imagem.` Nos dois casos, o próximo clique tenta outra vez.
37. A ajuda diz que a etiqueta do "Sem Pressão" indica a dificuldade, que cada tempo tem o seu recorde e que o recorde é o total de acertos. O README explica `npm start`, a estrutura e como acrescentar uma pergunta.

41. A tela mostra as alternativas embaralhadas e chama `answer` com o índice original.
42. No `hardcore`, a tela ignora cliques nas alternativas nos primeiros 300 ms de cada pergunta nova, para o clique duplo não encerrar a partida.

### Expansão
38. Os botões da tela inicial, os filtros de categoria das estatísticas, as linhas das tabelas, os bancos e o validador saem de `CATEGORIES`. Nenhum outro arquivo de `src/`, `index.html` ou `style.css` lista as categorias. A cor de cada botão vem de `color`, por uma variável CSS, com a aparência atual. As opacidades são únicas para todas: borda .35, fundo .12 e .06, hover .18 e .1. A ajuda gera a lista de nomes das categorias a partir de `CATEGORIES`.
39. `availableModes` devolve `facil`, `medio` e `dificil` só se a categoria declara o nível correspondente, `hardcore` só com `hard`, e `lite` com no mínimo 1 nível. A tela de dificuldade esconde os outros modos. No `lite`, `load` baixa só os níveis declarados. Categoria desconhecida devolve `[]`.
40. O README traz o passo a passo de "acrescentar uma pergunta" e de "acrescentar um tema".

## Nunca
- Nunca uma partida termina duas vezes nem soma a estatística da mesma resposta duas vezes.
- Nunca o cronômetro de uma partida anterior afeta a atual.
- Nunca um texto de pergunta entra na página como HTML. Use `textContent`.
- Nunca um módulo de `src/game/` usa `document`, `window`, `localStorage`, `Date.now` ou `Math.random` direto: receba por parâmetro.

## Corridas em par
- Resposta × tempo zerado: vale o que vem primeiro no relógio. Tempo em 0 no clique termina a partida, e a resposta não conta.
- Desistir × tempo zerado: vale o primeiro. O segundo não muda nada.
- Carregamento × novo clique de início: vale o primeiro.

## Não mexer
`img/`, `docs/`, o texto das perguntas e o Git.

## Cuidados
- A Vercel instala as dependências ao achar `package.json`. Sem script `build`, ela serve a raiz.
- `scripts/serve.js` escuta só em `127.0.0.1`, porta 3000 ou a variável `PORT`, recusa caminho fora da raiz e exporta `startServer({ port })`, que devolve `Promise<{ url, close() }>` com porta livre se `port` é 0. Ele envia o `Content-Type` certo para `.html`, `.js`, `.css`, `.json`, `.png`, `.jpg` e `.webmanifest` (`application/manifest+json`). Os testes de tela usam essa função.
- Os testes de tela usam `playwright-core` com o canal `msedge`, sem janela, num contexto com `serviceWorkers: 'block'`. Para não esperar o relógio real, use `page.clock`.
