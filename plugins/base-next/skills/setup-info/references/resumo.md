# Formato do `<slug>.info.md`

O resumo tem estas secções, por esta ordem, com estes rótulos. Um campo sem resposta escreve-se `_por definir_`. `<slug>` é o nome curto em minúsculas, com hífens no lugar dos espaços.

```markdown
# <Nome oficial>

Paragem 0 · <AAAA-MM-DD>

## Projeto

- **Nome oficial:** <texto>
- **Nome curto:** <até 12 caracteres>
- **Tipo:** <site-completo | mini-site | microsite>
- **Origem:** <base-next | cliente irmão: nome>
- **User-Agent:** <SIGLA - FRONT>

## Línguas

- **Modo:** <Google Translate | Traduções do BO>
- **Por defeito:** <pt>
- **Lista:** <pt, en>

## Secções

<agenda, noticias, … | nenhuma>

## API

- **URL:** <https://…>
- **websiteId:** <valor | vazio, não é multi-site>
- **Temporária:** <sim, de: site | não>
- **Module codes:** <lista>

## Links

- **Pré-produção:** <https://…>
- **Repositório backend:** <url>
- **Repositório frontend:** <url>
- **Figma:** <url>
- **Backoffice:** <url>

## Identidade

- **Fonte:** <Montserrat | Google Font: nome | Adobe Fonts: link do kit, font-family>

### Cores

| Tom | primary | secondary | tertiary | accent |
| --- | --- | --- | --- | --- |
| 100 | #… | #… | #… | #… |
| 200 | #… | #… | #… | #… |
| 300 | #… | #… | #… | #… |
| 400 | #… | #… | #… | #… |
| 500 | #… | #… | #… | #… |
| 600 | #… | #… | #… | #… |
| 700 | #… | #… | #… | #… |
| 800 | #… | #… | #… | #… |

## Por definir

- <cada campo que ficou `_por definir_`, com a secção: "API → URL">

## Avisos

- <cada aviso da checklist de `references/valores.md`>
```

Sem campos por definir, a secção "Por definir" diz `Nada.`. O mesmo vale para "Avisos".
