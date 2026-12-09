# Rondas da paragem 0

Cada ronda é uma única chamada a `AskUserQuestion`. Salta as perguntas que já têm resposta.

| Ronda | Pergunta (`header`) | Campo | Opções |
| --- | --- | --- | --- |
| 1 Projeto | Nome oficial (`Nome`) | `project.name` | texto |
| | Tipo do site (`Tipo`) | `project.type` | `site-completo`, `mini-site`, `microsite` |
| | Origem (`Origem`) | `project.derivesFrom` | "Da base-next" (Recommended) · "De um cliente irmão (escreve qual em Other)". Avisa que derivar de um irmão ainda não está construído. |
| | Línguas (`Línguas`) | `scope.languages` | "Google Translate, só pt" (Recommended) · "Traduções do BO (escreve as línguas em Other, ex.: pt, en)" |
| 2 Derivados do nome | Nome curto, até 12 caracteres (`Nome curto`) | `project.shortName` | 2 ou 3 sugestões a partir do nome (ex.: "CM Mafra", "Mafra") |
| | User-Agent (`User-Agent`) | `project.userAgent` | sugestões `<SIGLA> - FRONT` (ex.: `RTA - FRONT`, `MAFRA - SA - FRONT`) |
| | Pré-produção (`Pré-prod`) | `links.preproduction` | `https://<slug>.ppdocker.vf-portal.com` · "Ainda não sei" |
| | Língua por defeito (`Defeito`), só com traduções do BO | `scope.languages.default` | as línguas escolhidas, uma por opção |
| 3 Secções | Uma pergunta `multiSelect` por grupo (tabela abaixo) | `scope.sections` | as secções do grupo. Para nenhuma, "Other" → "nenhuma" |
| 4 API | URL da API (`API`) | `links.api.url` | "Ainda não sei" · "Temporária de outro site (escreve qual em Other)" |
| | websiteId (`websiteId`) | `links.api.websiteId` | "Não é multi-site (fica vazio)" · "Ainda não sei" |
| | É temporária? (`API temp`) | `links.api.isTemporary` | "Não, é a do cliente" · "Sim, de um site antigo" |
| | Module codes (`Modules`) | `scope.moduleCodes` | "Ainda não sei" (Recommended) · "Escrever a lista em Other" |
| 5 Links | Repositório backend, repositório frontend, Figma, backoffice | `links.repoBackend`, `links.repoFrontend`, `links.figma`, `links.backoffice` | "Ainda não tenho" + "Other" |
| 6 Identidade | Cores (`Cores`) | `identity.colors` | "Envio na próxima mensagem (JSON, texto ou imagem com o hex escrito)" · "Ainda não tenho" |
| | Fonte (`Fonte`) | `identity.font` | "Montserrat, a padrão" (Recommended) · "Outra Google Font (escreve qual em Other)" · "Adobe Fonts (link do kit e font-family em Other)" |
| | Onde gravar (`Ficheiro`) | — | "Pasta atual: `./<slug>.client.config.json`" (Recommended) · "Outra pasta (escreve o caminho em Other)" |

## Grupos de secções da ronda 3

Se `scripts/manifest.json` tiver secções que não estão aqui, junta-as num grupo extra.

| Grupo | Secções |
| --- | --- |
| Comunicação | `agenda`, `noticias`, `avisos`, `subscricaonewsletter` |
| Município | `servicos`, `reunioes`, `publicacoes`, `projetoscofinanciados` |
| Território | `pois`, `mapa`, `percursos`, `turismo` |
| Outros | `pesquisa`, `area-reservada`, `croa` |
