# O que entra no info.md

O info.md guarda só a informação útil do projeto que não fica em mais nenhum sítio. Este ficheiro diz o que não entra, como escrever o que entra e a checklist antes de gravar.

## Não entra no info.md

Estes valores já têm sítio no projeto. Outra paragem pergunta-os e grava-os. Se o utilizador der algum, não o escrevas no info.md, nem nas notas: diz-lhe onde fica.

| Valor | Onde fica |
| --- | --- |
| Nome oficial | `.env.*` (`NEXT_PUBLIC_WEBSITE_NAME`) e título do README |
| Nome curto | `public/assets/favicon/site.webmanifest` (`short_name`) |
| User-Agent | `.env.*` (`NEXT_PUBLIC_USER_AGENT`) |
| Línguas | `.env.*` e `src/data/navbarConfig.ts` (`googleTranslate`) |
| Pré-produção, URL da API, websiteId | `.env.*` e README (Ambientes) |
| Repositórios, Figma, backoffice | README |
| Cores, fonte, logótipos, favicon, imagem default, metatags | paragem 3 |
| Domínio final, API de produção, data de lançamento, Google Analytics | paragem 6 |

## Como escrever o que entra

- **Nunca inventar.** Sem resposta, o campo fica `_por definir_`.
- **API temporária:** com "sim", escreve o site de onde vem e o aviso "trocar pela API do cliente antes da produção". A URL da API não entra: fica nos `.env`.
- **Secções:** só as da lista de `references/rondas.md`, separadas por vírgulas, ou `nenhuma`.
- **Module codes:** a lista tal como o utilizador a escreveu, separada por vírgulas.
- **Contactos:** nome e função. Telefone ou email só se o utilizador os der: o ficheiro fica no repositório do projeto.
- **Notas:** uma informação por linha.

## Checklist antes de gravar

Uma linha que falha é um erro: o campo volta a ser perguntado.

- [ ] Tipo é `site-completo`, `mini-site`, `microsite` ou `_por definir_`.
- [ ] Secções: todas estão na lista de `references/rondas.md`, ou é `nenhuma`, ou `_por definir_`.
- [ ] API temporária "sim" tem o site de onde vem.
- [ ] Nenhum valor da tabela "Não entra" aparece no ficheiro, nem nas notas.
