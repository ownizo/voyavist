# Voyavist

Site de marketing (voyavist.com, EN e FR) que promove o comparador de seguros de viagem da HelloSafe. Explorado pela Ownizo, Unipessoal Lda. Não vende seguros: as ofertas vêm da API Atlas e a compra é feita na HelloSafe.

Astro 6, Netlify Functions e Netlify Blobs. `npm install`, `npm run dev`, `npm test`, `npm run build`.

## Publicar no Netlify

1. Importar este repositório. O `netlify.toml` já tem o comando e a pasta.
2. Definir `voyavist.com` (sem www) como domínio principal. O webhook não aceita redirecionamentos.
3. Criar as variáveis de `.env.example`. Só chaves `ak_live_…` no site público.
4. No Resend, verificar o domínio `voyavist.com`.
5. No painel da HelloSafe, criar o webhook `https://voyavist.com/api/webhooks/hellosafe`, copiar o segredo para `ATLAS_WEBHOOK_SECRET`, voltar a publicar e enviar o evento de teste. Deve chegar um email a info@voyavist.com.

## Revisão dos guias

Um guia só mostra "Reviewed by Hugo Gonçalves" depois de ter data em `src/data/review.ts`. Ler primeiro, pôr a data depois.

## Observatório e ferramentas
- /observatory e /fr/observatoire publicam os dados históricos existentes, com amostra, data e limites metodológicos.
- /travel-tools e /fr/outils-voyage dão acesso a ferramentas de cálculo e comparação sem geração de texto por IA.
- A recolha de novos dados requer autorização de utilização e republicação da HelloSafe. Ver docs/OBSERVATORY.md.
- Os 26 guias existentes receberam aprovação explícita em 02/01/2027. Guias novos e versões posteriores falham a build sem aprovação individual.

## Regras editoriais

- Uma pergunta, um guia. Os testes falham com mais de 24 guias por língua, com textos ou títulos repetidos entre guias, ou com links internos partidos. A publicação semanal está descrita em `docs/EDITORIAL.md`.
- Cada guia novo precisa de algo próprio (um teste, uma ferramenta, a leitura de um documento) e de pelo menos duas fontes.
- Não copiar textos do Voyelis, Disordia ou Viagem Garantida, nem criar redirecionamentos entre os sites.
- Não publicar prémios da HelloSafe nos guias. Contagens e limites sim, com data (`public/data/`).
- Mudar `updated` só quando o conteúdo mudou.

## Endereços

| Endereço | Função |
| --- | --- |
| `/api/quote`, `/api/checkout` | Cotação e link de compra (API Atlas) |
| `/api/webhooks/hellosafe` | Webhook de vendas, com email via Resend |
| `/mcp` | Servidor MCP, sem autenticação |
| `/sitemap.xml`, `/llms.txt`, `/robots.txt` | Motores de busca e assistentes de IA |
