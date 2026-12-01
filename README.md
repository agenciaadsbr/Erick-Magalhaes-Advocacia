# LP — Erick Magalhães Advocacia

Site estático (HTML/CSS/JS, sem build), pensado para Vercel, com leads no Supabase.

## Estrutura
- `index.html` — landing page
- `redirect.html` — rota `/redirect` (confirmação, 3 s, WhatsApp 5521997292973)
- `dashboard.html` — rota `/dashboard` (painel de leads com login)
- `privacidade.html` — rota `/privacidade` (LGPD)
- `assets/js/config.js` — WhatsApp, Supabase (URL, chave pública, `site`), dados institucionais e IDs de rastreamento
- `vercel.json`, `robots.txt`, `sitemap.xml`

## Dados (Supabase "ADS BR CLIENTES", id qxhnjzyhtllmtdrcyygi)
- `site = "erick-magalhaes"` nas tabelas compartilhadas `lp_visits` e `lp_leads`.
- A LP grava 1 visita por carregamento e 1 lead por envio (nome, whatsapp, origem, servico) com a chave pública.
- A leitura exige login: usuário `admin@erick-magalhaes.adsbr.internal` (no painel, digitar `Admin`),
  liberado para este site na tabela `lp_acessos`. A senha não fica neste repositório.

## Publicação
Site estático, sem build e sem variáveis de ambiente. Na Vercel: framework "Other".
Apontar o domínio `ericmagalhaes.adv.br`. Se o domínio final for outro, trocar em `index.html`
(canonical, og:url, og:image, JSON-LD), `privacidade.html`, `robots.txt` e `sitemap.xml`.

## Pendências de conteúdo (nada foi inventado)
Preencher em `assets/js/config.js` quando o escritório confirmar: nome profissional completo, OAB,
formação, especializações, endereço e e-mail. Campos vazios não aparecem na página.
Logotipo oficial aplicado: `assets/img/logo.webp` (completo) e `assets/img/logo-em.webp` (monograma).

## Imagens (pendência antes de publicar)
As fotos em `assets/img/*.webp` são do Freepik/Magnific em resolução de prévia (626 px). Antes de ir ao ar,
baixar as versões licenciadas pela conta da agência e substituir os arquivos mantendo os nomes:
`hero` 25591597 · `rio-day` 9853248 · `pix` 26343810 · `bloqueio` 19145564 · `contrato` 3938457 ·
`veiculo` 1203159 · `imovel` 3218187 · `assinatura` 6146754.

## Formulário
Um formulário (`form-final`, no fim da página), só com nome e WhatsApp. O assunto vem do cartão/CTA clicado
(coluna `servico`), ou fica vazio.

## Rastreamento
IDs em `config.js` (GTM, Pixel, GA4, Google Ads). Com GTM preenchido, Pixel e GA4 devem ficar dentro do GTM.
Eventos no `dataLayer`: `lp_view`, `cta_click`, `form_start`, `form_step`, `lead_submit_success`, `whatsapp_redirect`.
A conversão (`Lead` / `generate_lead`) só dispara em `/redirect`, depois do lead gravado, uma vez por envio.
