# Códice

**[Clique aqui para jogar a versão ao vivo!](https://codice-quiz.vercel.app/)**

Um quiz bíblico e teológico interativo, com perguntas de diferentes níveis de dificuldade e modos de jogo que desafiam a precisão e a velocidade do jogador.

## 📸 Screenshots

![Tema](img/screenshots/tema.png)
![Dificuldade](img/screenshots/dificuldade.png)
![Questões](img/screenshots/questoes.png)
![Tempo](img/screenshots/tempo.png)

## 🚀 Tecnologias

* HTML, CSS e JavaScript puro, com módulos ES e sem build
* PWA: o jogo instala no celular e funciona sem internet depois da primeira visita

## 🗺️ Roadmap

- [x] Curadoria de conteúdo (níveis Easy, Medium e Hard com justificativas e referências)
- [x] Prova de conceito com HTML, CSS e JavaScript puro
- [x] Modo Hardcore (Morte Súbita): 1 erro encerra o jogo
- [x] Modo Time Attack: bônus de tempo conforme dificuldade (+3s Easy, +2s Medium, +1s Hard; +3s a cada 5 Hard)
- [x] Tempo de leitura pausado durante explicações (exceto no Hardcore)
- [x] Modo Sem Pressão (sem cronômetro)
- [x] Exportar resultados
- [x] PWA
- [x] Temas em dois níveis, sempre com a opção "toda"
- [x] Tema Heresias, na janela História
- [ ] Temas novos: Antigo e Novo Testamento, Cartas Paulinas e Igreja Primitiva
- [ ] Sistema de pontuação com multiplicadores

## 🛠️ Como executar

Você precisa do Node.js 22 ou mais novo. O jogo usa módulos ES, por isso o navegador não o abre direto do arquivo.

1. Clone este repositório.
2. Execute `npm install`.
3. Execute `npm start`.
4. Abra o endereço que o terminal mostra (`http://127.0.0.1:3000`).

Se a porta 3000 estiver ocupada, defina a variável `PORT` com outra porta.

Os comandos de conferência são:

- `npm run check:questions`: mostra o total por banco, os erros e os avisos.
- `npm test`: executa os testes. Os testes de tela usam o Microsoft Edge.

A Vercel publica a raiz do repositório como arquivos estáticos. O projeto não tem etapa de build.

## 📁 Estrutura

| Caminho | Conteúdo |
|---|---|
| `index.html`, `styles/`, `fonts/` | telas e visual |
| `manifest.webmanifest`, `service-worker.js`, `src/offline/` | PWA |
| `src/ornaments/` | vitrais, rosácea e adornos em SVG |
| `src/main.js` | liga as peças e inicia o jogo |
| `src/match-controller.js` | conduz uma partida |
| `src/game/` | categorias, modos, regras, cronômetro e partida (sem DOM) |
| `src/questions/` | carregamento e validação dos bancos |
| `src/storage/` | recordes e estatísticas no navegador |
| `src/screens/` | telas |
| `questions/<tema>/<nível>.json` | bancos de perguntas |
| `scripts/` | conferência dos bancos e servidor local |

## ➕ Como acrescentar uma pergunta

1. Abra o arquivo do tema e do nível, por exemplo `questions/santos/easy.json`. Os níveis são `easy`, `medium` e `hard`.
2. Acrescente um objeto no fim da lista:

```json
{
  "id": 1000,
  "question": "Texto da pergunta?",
  "options": ["Opção A", "Opção B", "Opção C", "Opção D"],
  "answer": 0,
  "explanation": "Por que a resposta está certa.",
  "reference": "Fonte: livro, capítulo ou documento"
}
```

3. Use um `id` que não existe em nenhum banco.
4. Escreva em `answer` a posição da opção certa, de 0 a 3. O jogo embaralha as opções na tela.
5. Execute `npm run check:questions` e corrija os erros.

## 🧩 Como acrescentar um tema

1. Em `src/game/catalog.js`, acrescente um registro em `CATEGORIES` e ponha o tema numa janela de `COLLECTIONS`:

```js
paulinas: { label: 'Cartas Paulinas', description: 'As cartas de São Paulo', color: '#5B4A8C', symbol: 'scroll', levels: ['easy', 'medium', 'hard'] }
```

2. Crie a pasta `questions/paulinas/`.
3. Crie um arquivo para cada nível de `levels`, com no mínimo uma pergunta.
4. Execute `npm run check:questions`.

Os símbolos ficam em `src/ornaments/symbols.js`. Quando uma janela tiver dois ou mais temas, o primeiro deve ser o tema "toda", com `includes`:

```js
biblia_toda: { label: 'Bíblia toda', description: 'Todos os temas', color: '#B07A22', symbol: 'book', includes: ['antigo', 'novo'] }
```

O botão, os filtros das estatísticas e a ajuda aparecem sozinhos. Se o tema não declarar um nível, o jogo esconde os modos que dependem dele.
