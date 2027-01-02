# Publicação semanal

Um tema por execução: um guia em inglês e o equivalente em francês. A fila está em `docs/editorial-queue.json`. Começou a 25/12/2026 e termina a 25/03/2027: um tema por semana, à sexta-feira, cerca de 13 temas no total. Os restantes ficam em reserva.

## Regra de publicação (desde 02/01/2027)
A fila semanal passa a ser apenas uma fila de investigação: preparar rascunhos fora de src/content/guides, sem publicar nem acrescentar rotas. Cada novo guia exige leitura e aprovação explícita de Hugo, registada individualmente em src/data/review.ts, com data igual ou posterior à revisão do texto. A build recusa novos guias sem essa aprovação. Os 13 temas já publicados, nas duas línguas (26 guias), receberam aprovação editorial explícita de Hugo em 02/01/2027. As versões aprovadas mantêm as URLs. Cada alteração posterior exige nova aprovação. Atualizações de ferramentas baseadas em dados não geram artigos em massa. Hugo autorizou o avanço da recolha e publicação de agregados HelloSafe em 02/01/2027; respeitar o âmbito documentado em docs/OBSERVATORY.md.

## Passos

1. `git pull`. Ler este ficheiro, a fila e dois guias existentes de cada língua (para o tom, não para copiar).
2. Parar sem publicar se: hoje é depois de `last_day`; não há temas `todo`; ou o último tema publicado tem menos de 6 dias.
3. Escolher o primeiro tema `todo`. Trocar a ordem só por atualidade (uma regra que acaba de mudar), e dizer porquê no resumo.
4. Pesquisar. Fontes primárias primeiro: governos, leis, seguradoras (condições gerais), provedores do cliente, hospitais. Abrir cada página citada e confirmar cada número, data e regra. No mínimo 3 fontes abertas; nada de factos de memória.
5. Encontrar o que é próprio deste guia: um documento lido e explicado, uma comparação de cláusulas reais, um teste nosso com data, uma tabela que não existe noutro sítio. **Sem isto, não publicar**: marcar o tema `skipped` com o motivo, passar ao seguinte e, se também falhar, terminar a execução sem publicar.
6. Escrever o inglês. Escrever o francês de raiz para leitores franceses (leis, cartão, Ameli, exemplos franceses), não traduzir.
7. Após aprovação real e individual, acrescentar a linha em `src/routes.ts` (`GUIDE_SLUGS`), junto dos temas do mesmo grupo. Criar os dois `.md` com o mesmo `key`. Pôr `checked:` com a data de hoje só se todas as fontes desse guia foram abertas e confirmadas hoje; se alguma falhou, trocá-la ou deixar `checked` de fora. Pôr em `docs/editorial-queue.json` `status: "published"` e `date`.
8. Se fizer sentido, ligar um ou dois guias antigos ao novo, sem mexer em `updated` se só mudou uma ligação.
9. `npm install`, `npm test`, `npm run build`. Corrigir até passar. Nunca alterar os testes nem os limites para fazer passar um guia.
10. Somente depois da aprovação editorial explícita: commit e push para `main` (o Netlify publica). Depois abrir as duas páginas no ar e confirmar.

## Regras de conteúdo

- Responder à pergunta em `answer`, antes de tudo. 500 a 900 palavras. Títulos escritos para aquele tema: os testes recusam guias com títulos ou frases repetidos.
- Destino: só factos que mudam a resposta naquele país. Um guia que serviria para outro país trocando o nome não se publica.
- Frases curtas, linguagem simples, exemplos concretos. Sem introduções genéricas, sem "in conclusion", sem promessas, sem superlativos.
- Dizer o que não sabemos. Não inventar experiências, clientes, citações, testes nem números.
- Não dar aconselhamento médico nem jurídico pessoal. Não prometer cobertura: remeter para as condições da apólice.
- Não indicar preços da HelloSafe. Não copiar textos do Voyelis, Disordia ou Viagem Garantida, nem pôr ligações para esses sites.
- Não mexer em `src/data/review.ts` sem aprovação real do Hugo. "Reviewed by" só aparece quando o Hugo ler o guia e puser a data.
- Sem imagens novas, a não ser com licença confirmada e crédito.
- Ligações internas: `guide:chave` e `page:compare`. Citações de fontes com menos de 15 palavras.
