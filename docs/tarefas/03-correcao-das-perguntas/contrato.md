# Tarefa 03: correção das perguntas atuais

## Objetivo e porquê
Corrigir os erros achados na análise de 2026-12-25. Fonte: pedido do usuário, "corrija isso" e "colocar perguntas melhores, a ideia é aprender a fé jogando". Os temas novos ficam para o levantamento seguinte.

## Regras
- Quem não aparece aqui não muda. O `id` nunca muda nem é reaproveitado.
- Mudar de nível = mover o bloco inteiro para o outro arquivo da mesma categoria.
- Campo não citado fica como está. As opções erradas citadas substituem as atuais.

## Comportamentos

### Erros de conteúdo
1. **277:** resposta certa `Qualquer pessoa, mesmo não batizada, com a intenção da Igreja`. Erradas: `Apenas um padre ou um bispo`, `Apenas um católico já crismado`, `Apenas um diácono autorizado pelo bispo`. Explicação: `Em caso de necessidade, qualquer pessoa pode batizar, mesmo que não seja batizada. Ela precisa querer fazer o que a Igreja faz, usar água e dizer a fórmula da Trindade.`
2. **498:** pergunta `O que a Igreja celebra quarenta dias após a Páscoa, dez dias antes de Pentecostes?`. Errada `A ressureição do Senhor` vira `A Ressurreição do Senhor`. Explicação: `A Ascensão celebra a entrada definitiva da humanidade de Jesus na glória do céu, quarenta dias depois da Ressurreição. No Brasil, a liturgia a celebra no domingo seguinte.`
3. **593:** pergunta `Qual santa de Assis, primeira seguidora de São Francisco, fundou as Pobres Damas em São Damião?`. Certa: `Santa Clara de Assis`. Erradas: `Santa Inês de Praga`, `Santa Ângela de Foligno`, `Santa Isabel da Hungria`. Explicação: `Sob a orientação de São Francisco, Santa Clara fundou em São Damião a ordem das Pobres Damas, hoje chamadas Clarissas.`
4. **335:** troque `para fora de Jerusalém enquanto todos dormiam` por `para fora do cárcere, passando pelos guardas`. Referência `Atos 12:7-10`.
5. **478:** troque `Supernae dispositionis` por `Pastor aeternus gregem` na pergunta, na explicação e na referência. Na pergunta, tire `, antes de qualquer confirmação`.
6. **181:** referência `Lucas 11:1-4; Mateus 6:9-13`.
7. **502:** pergunta `Em quais dias a Igreja prescreve, juntos, o jejum e a abstinência de carne?`.
8. **119:** pergunta `Qual palavra grega, que significa testemunha, deu origem à palavra mártir?`. Certa: `Mártys`. Erradas: `Diákonos`, `Apóstolos`, `Epískopos`. Explicação: `Mártir vem do grego "mártys", que significa testemunha: o mártir dá testemunho de Cristo com a própria vida.`
9. **104:** pergunta `A quem a tradição antiga atribuiu a Carta aos Hebreus, embora o texto não diga quem é o autor?`. Explicação: `A tradição antiga ligou a carta a São Paulo, mas o texto não traz o nome do autor, e a maioria dos estudiosos de hoje pensa em outro escritor.`
10. **89:** pergunta `Quantas cartas do Novo Testamento trazem o nome de São Paulo como autor?`. Explicação: `Treze cartas trazem o nome de Paulo, de Romanos a Filêmon. A Carta aos Hebreus, que a tradição ligou a ele, não traz o nome do autor.`

### A resposta estava na pergunta
11. **228:** pergunta `Qual terciária dominicana do Peru foi a primeira pessoa nascida nas Américas a ser canonizada?`. Erradas: `Santa Teresa de Los Andes`, `Santa Mariana de Jesus`, `Santa Catarina Tekakwitha`. Explicação: `Santa Rosa de Lima, terciária dominicana, foi canonizada em 1671 pelo Papa Clemente X.`
12. **336:** pergunta `Sobre qual apóstolo Jesus disse que edificaria a sua Igreja, ao mudar o nome dele?`.
13. **191:** pergunta `Por qual sacramento o fiel recebe o perdão dos pecados cometidos depois do Batismo?`. Certa: `Penitência (Reconciliação)`. Erradas: `Unção dos Enfermos`, `Confirmação (Crisma)`, `Ordem`. Explicação: `Na Penitência, também chamada de Reconciliação ou Confissão, o fiel recebe de Deus o perdão pelo ministério do sacerdote.`

### Repetidas: apague
14. **106** e **170** (fica a 158); **375** e **410** (fica a 317); **374** (fica a 415); **380** (fica a 419); **371** (fica a 342); **384** (fica a 337); **611** (fica a 557); **619** (fica a 505); **620** (fica a 508); **603** (fica a 517); **630** (fica a 562); **595** (fica a 560); **625** (fica a 551); **621** (fica a 554). São 16 perguntas; ficam 622.

### Nível errado
15. De `hard` para `easy`: **191**, **195**. De `hard` para `medium`: **101**, **107**, **199**.
16. Em `concilios`, de `easy` para `hard`: **440**, **441**, **446**, **447**, **448**, **450**, **452**, **453**, **456**, **458**. De `easy` para `medium`: **439**, **443**, **444**, **451**, **454**, **455**, **457**, **459**, **460**.
17. `npm run check:questions` termina sem erro.

## Nunca
- Nunca muda uma pergunta que não está neste contrato.
