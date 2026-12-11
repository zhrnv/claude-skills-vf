# Formato do `<slug>.info.md`

O ficheiro tem estas secções, por esta ordem, com estes rótulos. Um campo sem resposta escreve-se `_por definir_`.

```markdown
# <slug>

Atualizado: <AAAA-MM-DD>

## Para aplicar no projeto

A paragem seguinte grava no projeto cada valor com resposta e apaga essa linha. Os `_por definir_` ficam aqui até terem resposta. Quando já não sobrar nenhuma linha, nem `_por definir_`, esta secção fica só com a linha `Aplicado no projeto: <AAAA-MM-DD>`.

- **Nome oficial:** <texto>
- **Nome curto:** <até 12 caracteres>
- **Origem:** <base-next | cliente irmão: nome>
- **User-Agent:** <NOME CURTO - TIPO - FRONT>
- **Modo das línguas:** <Google Translate | Traduções do BO>
- **Língua por defeito:** <pt>
- **Lista de línguas:** <pt, en>
- **Pré-produção:** <https://…>
- **URL da API:** <http://… ou https://…>
- **websiteId:** <valor | vazio, não é multi-site>
- **Repositório backend:** <url>
- **Repositório frontend:** <url>
- **Figma:** <url>
- **Backoffice:** <url>
- **Selo de acessibilidade:** <prata | ouro | não>

## Projeto

- **Tipo:** <site-completo | mini-site | microsite>
- **API temporária:** <não | sim, de: site. Trocar pela API do cliente antes da produção.>

## Âmbito

- **Secções:** <agenda, noticias, … | nenhuma>
- **Module codes:** <lista>

## Contactos

- **Gestor de projeto:** <nome>
- **Designer:** <nome>
- **Backend:** <nome>

## Notas

- <uma informação por linha>
```

Sem notas, a secção "Notas" diz `Nada.`.
