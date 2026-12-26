# Tarefa 04: PWA (instalar o jogo e jogar sem internet)

## Objetivo e porquê
Fonte: pedido do usuário, 2026-12-25: "adicione um PWA". O jogo continua só front, na Vercel, sem etapa de build.

## Decisões
- Com internet, a versão nova sempre vale: a rede vem primeiro e o cache é a reserva. Assim, uma pergunta corrigida aparece sem trocar número de versão.
- Um tema novo no catálogo entra no uso offline sem editar o `service-worker.js`.
- Não há botão próprio de instalar: o navegador já oferece a instalação, e o visual não muda.

## Onde cada peça vai
| Arquivo | Papel |
|---|---|
| `manifest.webmanifest` | nome, cores e ícones |
| `service-worker.js` (raiz) | responde do cache quando a rede falha |
| `src/offline/register.js` | registra o service worker e guarda os bancos dos temas de `CATEGORIES` que têm `levels` |
| `img/icons/` | `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` (180) |

Os ícones usam a cruz dourada (`#D2AC5B`) sobre o fundo vinho do jogo. No `maskable`, a cruz fica nos 80% centrais.

## Comportamentos
1. O manifesto traz `name` `Códice - Quiz Teológico`, `short_name` `Códice`, `lang` `pt-BR`, `start_url` e `scope` `/`, `id` `/`, `display` `standalone`, `background_color` e `theme_color` `#260D16` e os ícones. Ele não fixa a orientação.
2. `index.html` traz o link do manifesto, `theme-color`, o `apple-touch-icon` e `viewport-fit=cover`.
3. Depois da primeira visita completa com internet, o jogo abre e roda sem internet: início, todos os bancos de `CATEGORIES`, ajuda, estatísticas e exportação da imagem.
4. Com internet, o service worker busca na rede e atualiza o cache. Se a rede falha ou não responde em 4 segundos, ele usa o cache. Sem cache, ele espera a rede e repassa o erro dela.
5. Só resposta `ok` de GET entra no cache. Uma resposta 404 ou 500 nunca substitui a cópia boa. Fora do próprio site, só o `html2canvas` entra.
6. O service worker novo assume sem recarregar a página: a partida em andamento continua.
7. Se o arquivo de um banco falha ao guardar, os outros são guardados, e a próxima visita tenta de novo.
8. Sem suporte a service worker, ou se o registro falha, o jogo funciona como antes, sem erro para o jogador.
9. O registro espera a página carregar. Ele não atrasa a tela inicial.
10. Um teste compara os arquivos que o service worker guarda na instalação com os arquivos reais de `index.html`, `styles/`, `src/`, `fonts/` e `img/icons/`. Arquivo faltando ou sobrando quebra o teste.

## Nunca
- Nunca o jogador fica preso numa versão antiga com a internet funcionando.
- Nunca o service worker apaga recorde ou estatística.

## Não mexer
Regras do jogo, texto das perguntas, visual das telas e o Git.
