# Regras dos valores

Como passar as respostas das rondas para o resumo, e a checklist que o resumo tem de passar antes de ser gravado.

## Geral

- **Nunca inventar.** Sem resposta, o campo fica `_por definir_` e entra na lista "Por definir".
- **Secções:** sem resposta ficam `_por definir_`. "Nenhuma" é uma resposta e escreve-se `nenhuma`.
- **Fora da paragem 0:** os valores de produção (domínio final, API de produção, data de lançamento, Google Analytics) são da paragem 6. Os logótipos, o favicon, a imagem default e as metatags são da paragem 3. Se o utilizador os der, não entram no resumo: diz-lhe em que paragem entram.

## Línguas

- Com Google Translate: modo `Google Translate`, por defeito `pt`, lista `pt`. O Google Translate traduz no browser, por isso a lista tem só a língua por defeito.
- Com traduções do BO: modo `Traduções do BO`, a lista escrita pelo utilizador e uma só língua por defeito, que tem de estar na lista.

## API

- API temporária: regista a URL e o `websiteId` dessa API e marca "Temporária: sim". Entra em "Avisos": tem de mudar antes da produção.

## Cores

4 famílias (`primary`, `secondary`, `tertiary`, `accent`) × 8 tons (`100` a `800`, do mais claro ao mais escuro): 32 valores hex.

O que aceitar, por ordem de preferência:

1. **JSON** ou uma lista de texto copiada do Figma.
2. **Acesso ao Figma**: copiar os hex do Dev Mode ou das variáveis de cor.
3. **Imagem da paleta com o hex escrito** em cada cor. Os valores são reescritos à mão: confirma `B`/`8` e `1`/`I`.

Nunca aceites uma imagem sem o hex escrito. Não tires a cor a olho nem com conta-gotas: a compressão da imagem e o perfil de cor do ecrã mudam o hex. Pede os valores.

## Checklist antes de gravar

Confirma cada linha. Uma linha que falha é um **erro**: o campo volta a ser perguntado. Os **avisos** não bloqueiam e ficam na secção "Avisos" do resumo.

Erros:

- [ ] Nome oficial, nome curto, User-Agent, URL da API e pré-produção estão preenchidos.
- [ ] Nome curto tem 12 caracteres ou menos (é o `short_name` do `site.webmanifest`: mais longo, fica cortado debaixo do ícone).
- [ ] Tipo é `site-completo`, `mini-site` ou `microsite`.
- [ ] Secções: todas estão na lista de `references/rondas.md`, ou é `nenhuma`.
- [ ] Língua por defeito é uma só e está na lista. Com Google Translate, a lista tem só essa língua.
- [ ] URL da API, pré-produção, Figma e backoffice, quando preenchidos, começam por `https://`.
- [ ] Cores: as 4 famílias com os 8 tons, e cada valor é `#` seguido de 6 dígitos hex (`#F3F4F6`). `#31231` (5 dígitos) está errado.

Avisos:

- [ ] Um tom repetido dentro de uma família: confirmar com o designer.
- [ ] API temporária: trocar pela API do cliente antes da produção.
- [ ] Origem num cliente irmão: ainda não está construído, o projeto começa da base.
