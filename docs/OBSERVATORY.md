# Observatório Voyavist
Os dados de 25/12/2026 são a base histórica. Não representam o mercado nem a aceitação atual. São publicados os números de ofertas, não os prémios.

## Autorização e recolha futura
Confirma por escrito com HelloSafe o direito a pedir cotações sintéticas, conservar e publicar agregados, limites e metodologia, bem como volume e frequência. Só depois ativa `OBSERVATORY_COLLECTION_AUTHORIZED=yes` no ambiente de execução, com ATLAS_KEY_ID e ATLAS_SIGNING_SECRET nos secrets, nunca no repositório. O script falha fechado sem autorização e não grava um snapshot se uma resposta falhar; zero ofertas não é erro. O workflow mensal está condicionado à variável de autorização do repositório. O script não faz checkout nem cria compras. A revisão do snapshot é feita antes de merge, sem prémios, IDs de ofertas ou dados pessoais.
Local: `node --experimental-strip-types scripts/collect-observatory.ts`.
As datas dos novos cenários deslocam-se com a recolha (90 dias até à partida); não atribuir toda a evolução ao mercado: a sazonalidade e datas diferem.
O registo público é importado no build, sem IA generativa.
## Validação editorial
Não marcar os guias como revistos por Hugo sem leitura efetiva. Rever os 26 guias já publicados; conferir cada cláusula e versão da documentação, remover recomendações categóricas sem base, registar data individual. Guia novo requer aprovação.
## SEO
O workflow de monitorização semanal apenas consulta páginas públicas do domínio: HTTP, canonical, hreflang, título, H1, robots e sitemap. Consultar GSC para impressões, consultas, país, posição, indexação, ações manuais, e Core Web Vitals. Medir conversões sem guardar dados pessoais novos. Não confundir visitas Netlify com impressões GSC. Avaliar páginas após 28 dias de dados; não publicar novas páginas por cada filtro.
