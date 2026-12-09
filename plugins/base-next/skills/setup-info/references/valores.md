# Regras dos valores

Como passar as respostas das rondas para o resumo, e a checklist que o resumo tem de passar antes de ser gravado.

## Geral

- **Nunca inventar.** Sem resposta, o campo fica `_por definir_` e entra na lista "Por definir".
- **Fora da paragem 0:** as secções do site e os module codes ficam para o fim do setup. As cores, a fonte, os logótipos, o favicon, a imagem default e as metatags são da paragem 3. Os valores de produção (domínio final, API de produção, data de lançamento, Google Analytics) são da paragem 6. Se o utilizador der algum destes valores, não entra no resumo: diz-lhe em que paragem entra.

## Línguas

- Com Google Translate: modo `Google Translate`, por defeito `pt`, lista `pt`. O Google Translate traduz no browser, por isso a lista tem só a língua por defeito.
- Com traduções do BO: modo `Traduções do BO`, a lista escrita pelo utilizador e uma só língua por defeito, que tem de estar na lista.

## API

- API temporária: regista a URL e o `websiteId` dessa API e marca "Temporária: sim". Entra em "Avisos": tem de mudar antes da produção.

## Checklist antes de gravar

Confirma cada linha. Uma linha que falha é um **erro**: o campo volta a ser perguntado. Os **avisos** não bloqueiam e ficam na secção "Avisos" do resumo.

Erros:

- [ ] Nome oficial, nome curto, User-Agent, URL da API e pré-produção estão preenchidos.
- [ ] Nome curto tem 12 caracteres ou menos (é o `short_name` do `site.webmanifest`: mais longo, fica cortado debaixo do ícone).
- [ ] Tipo é `site-completo`, `mini-site` ou `microsite`.
- [ ] Língua por defeito é uma só e está na lista. Com Google Translate, a lista tem só essa língua.
- [ ] URL da API, pré-produção, Figma e backoffice, quando preenchidos, começam por `https://`.

Avisos:

- [ ] API temporária: trocar pela API do cliente antes da produção.
- [ ] Origem num cliente irmão: ainda não está construído, o projeto começa da base.
