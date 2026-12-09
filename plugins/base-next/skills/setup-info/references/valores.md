# Regras dos valores

Como passar as respostas das rondas para o `client.config.json`.

## Geral

- **Nunca inventar.** Sem resposta, o campo fica `""`, e as secções ficam `null` até haver resposta (`[]` = nenhuma).
- **Fora da paragem 0:** os valores de produção (domínio final, API de produção, data de lançamento, Google Analytics) são da paragem 6. Os logótipos, o favicon, a imagem default e as metatags são da paragem 3.

## Línguas

- Com Google Translate: `mode: "google-translate"`, `default: "pt"` e `list: ["pt"]`. O Google Translate traduz no browser, por isso a lista tem só a língua por defeito.
- Com traduções do BO: `mode: "bo"`, a lista escrita pelo utilizador e uma só língua em `default`, que tem de estar na lista.

## API

- API temporária: regista a URL e o `websiteId` dessa API e põe `isTemporary: true`. O validador avisa que tem de mudar antes da produção.

## Cores

4 famílias (`primary`, `secondary`, `tertiary`, `accent`) × 8 tons (`100` a `800`, do mais claro ao mais escuro): 32 valores hex.

O que aceitar, por ordem de preferência:

1. **JSON** no formato abaixo, ou uma lista de texto copiada do Figma.
2. **Acesso ao Figma**: copiar os hex do Dev Mode ou das variáveis de cor.
3. **Imagem da paleta com o hex escrito** em cada cor. Os valores são reescritos à mão: confirma `B`/`8` e `1`/`I`.

Nunca aceites uma imagem sem o hex escrito. Não tires a cor a olho nem com conta-gotas: a compressão da imagem e o perfil de cor do ecrã mudam o hex. Pede os valores.

Formato para enviar ao cliente, vazio:

```json
{
  "colors": {
    "primary":   { "100": "", "200": "", "300": "", "400": "", "500": "", "600": "", "700": "", "800": "" },
    "secondary": { "100": "", "200": "", "300": "", "400": "", "500": "", "600": "", "700": "", "800": "" },
    "tertiary":  { "100": "", "200": "", "300": "", "400": "", "500": "", "600": "", "700": "", "800": "" },
    "accent":    { "100": "", "200": "", "300": "", "400": "", "500": "", "600": "", "700": "", "800": "" }
  }
}
```

Regras (o validador confirma-as):

- As 4 famílias estão lá, cada uma com os 8 tons.
- Cada valor é `#` seguido de 6 dígitos hex (`#F3F4F6`). `#31231` (5 dígitos) está errado.
- Nenhum tom se repete dentro de uma família. Se se repetir, confirma com o designer.
