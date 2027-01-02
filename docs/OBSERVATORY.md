# Observatório Voyavist
Os dados de 25/12/2026 são a base histórica. Não representam o mercado nem a aceitação atual. São publicados os números de ofertas, não os prémios.

## Autorização e recolha futura
Em 02/01/2027, Hugo autorizou a recolha e publicação dos dados agregados. A recolha mensal pede oito cotações sintéticas (idades 40, 66, 76 e 86, residência França ou Reino Unido), sem compra nem checkout. Usa o comparador próprio em produção (/api/quote) para reutilizar a integração Atlas sem copiar credenciais. O uso direto de Atlas continua disponível quando as credenciais já estiverem configuradas localmente. Não guardar prémios, IDs de ofertas ou dados pessoais no observatório; o comparador normal mantém a cotação apenas durante a sua janela de retenção habitual. Respeitar os termos do parceiro e suspender a recolha se a autorização for retirada. O script falha fechado sem autorização e não grava um snapshot se uma resposta falhar; zero ofertas não é erro. O workflow está ativado no primeiro dia de cada mês, valida a build e abre um PR com a amostra para revisão antes de publicação. Não recolhe novamente se o mês já tiver uma amostra publicada.
Local: `OBSERVATORY_COLLECTION_AUTHORIZED=yes node --experimental-strip-types scripts/collect-observatory.ts`.
As datas dos novos cenários deslocam-se com a recolha (90 dias até à partida); não atribuir toda a evolução ao mercado: a sazonalidade e datas diferem.
O registo público é importado no build, sem IA generativa.
## Validação editorial
Os 26 guias existentes receberam aprovação explícita de Hugo em 02/01/2027, registada individualmente. Novos guias ou versões posteriores exigem nova aprovação; a data de revisão não substitui a data de verificação das fontes.
## SEO
O workflow de monitorização semanal apenas consulta páginas públicas do domínio: HTTP, canonical, hreflang, título, H1, robots e sitemap. Consultar GSC para impressões, consultas, país, posição, indexação, ações manuais, e Core Web Vitals. Medir conversões sem guardar dados pessoais novos. Não confundir visitas Netlify com impressões GSC. Avaliar páginas após 28 dias de dados; não publicar novas páginas por cada filtro.
