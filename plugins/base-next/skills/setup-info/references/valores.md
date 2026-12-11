# Regras dos valores

O info.md tem duas partes:

- **Para aplicar no projeto:** os valores que a paragem seguinte grava no projeto, sem perguntar nada. O que ela faz a esta secção depois de gravar está em `references/resumo.md`.
- **O resto** (Projeto, Âmbito, Contactos, Notas): informação que não existe em mais nenhum sítio do projeto. Fica no info.md.

## Para onde vai cada valor de "Para aplicar"

A paragem seguinte só aplica: tudo o que ela precisa tem de estar nesta secção.

| Valor | Onde a paragem seguinte o grava |
| --- | --- |
| Nome oficial | `.env.*` (`NEXT_PUBLIC_WEBSITE_NAME`), `public/assets/favicon/site.webmanifest` (`name`) e título do README |
| Nome curto | `public/assets/favicon/site.webmanifest` (`short_name`) |
| Origem | README (Repositórios → Repo base) |
| User-Agent | `.env.*` (`NEXT_PUBLIC_USER_AGENT`) |
| Línguas | `.env.*` (`NEXT_PUBLIC_LANGUAGES`, `NEXT_PUBLIC_DEFAULT_LANGUAGE`) e `src/data/navbarConfig.ts` (`googleTranslate`) |
| Pré-produção | `.env.preproduction` (`NEXT_PUBLIC_WEBSITE_URL`, `NEXT_PUBLIC_WEBSITE_HOSTNAME`) e README (Ambientes → Site (PP)) |
| URL da API | `.env.development` e `.env.preproduction` (`NEXT_PUBLIC_API_URL`) e README (Ambientes → API (PP)) |
| websiteId | `.env.development` e `.env.preproduction` (`NEXT_PUBLIC_WEBSITE_ID`) |
| Repositórios, Figma, backoffice | README (Repositórios → Backend e Frontend; Design → Figma, com o nome que vem no URL do Figma como texto do link; Ambientes → Backoffice (PP)) |
| Selo de acessibilidade | `src/data/footerConfig.ts` (`footerLogos`): `prata` → `showSeal: true`; `ouro` → `showSeal: true, gold: true`; `não` → `showSeal: false` |

O `.env.development` mantém `NEXT_PUBLIC_WEBSITE_URL=http://localhost:3005`. No `.env.production`, a paragem seguinte grava só as linhas `.env.*` desta tabela (nome oficial, User-Agent e línguas); o URL, o hostname e a API de produção são da paragem 6.

## Fora da paragem 0

As cores, a fonte, os logótipos, o favicon, a imagem default e as metatags são da paragem 3. Os valores de produção (domínio final, API de produção, data de lançamento, Google Analytics) são da paragem 6. Se o utilizador der algum destes valores, não entra no info.md: diz-lhe em que paragem entra.

## Como escrever

- **Nunca inventar.** Sem resposta, o campo fica `_por definir_`.
- **Não há** (só nos links e nos contactos, que oferecem esta opção): escreve `não há`. É uma resposta, não é `_por definir_`: não volta a ser perguntada.
- **Línguas:** com Google Translate, modo `Google Translate`, por defeito `pt`, lista `pt` (traduz no browser, por isso a lista tem só a língua por defeito). Com traduções do BO, modo `Traduções do BO`, a lista escrita pelo utilizador e uma só língua por defeito, que tem de estar na lista.
- **API temporária:** com "sim", a URL e o `websiteId` dessa API vão para "Para aplicar", e a linha "API temporária" diz de que site vem e "trocar pela API do cliente antes da produção".
- **Secções:** só as da lista de `references/rondas.md`, separadas por vírgulas, ou `nenhuma`.
- **Module codes:** a lista tal como o utilizador a escreveu, separada por vírgulas.
- **Contactos:** nome e função. Telefone ou email só se o utilizador os der: o ficheiro fica no repositório do projeto.
- **Notas:** uma informação por linha, só o que não cabe noutro campo.

## Checklist antes de gravar

Uma linha que falha é um erro: o campo volta a ser perguntado. Um campo `_por definir_` não é erro.

- [ ] Nome curto tem 12 caracteres ou menos (é o `short_name` do `site.webmanifest`: mais longo, fica cortado debaixo do ícone).
- [ ] Tipo é `site-completo`, `mini-site` ou `microsite`.
- [ ] User-Agent é `<NOME CURTO> - <TIPO> - FRONT`, com o nome curto escolhido em maiúsculas.
- [ ] Língua por defeito é uma só e está na lista. Com Google Translate, a lista tem só essa língua.
- [ ] Pré-produção, URL da API, repositórios, Figma e backoffice são URLs completas (`http://` ou `https://`), sem espaços e sem `<…>` por preencher (`http://<ip>:<porta>` é um exemplo, não um URL). Exceções: `_por definir_` e, nos repositórios, Figma e backoffice, `não há`.
- [ ] Secções: todas estão na lista de `references/rondas.md`, ou é `nenhuma`.
- [ ] API temporária "sim" tem o site de onde vem.
- [ ] Selo de acessibilidade é `prata`, `ouro` ou `não`.
- [ ] Nenhum valor da paragem 3 ou da paragem 6 aparece no ficheiro.
