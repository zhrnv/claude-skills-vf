# Rondas da paragem 0

Cada ronda é uma única chamada a `AskUserQuestion`. Salta as perguntas que já têm resposta. A coluna "No resumo" diz onde a resposta entra no `.info.md`.

| Ronda | Pergunta (`header`) | No resumo | Opções |
| --- | --- | --- | --- |
| 1 Projeto | Nome oficial (`Nome`) | Título e Projeto → Nome oficial | texto |
| | Tipo do site (`Tipo`) | Projeto → Tipo | `site-completo`, `mini-site`, `microsite` |
| | Origem (`Origem`) | Projeto → Origem | "Da base-next" (Recommended) · "De um cliente irmão (escreve qual em Other)". Avisa que derivar de um irmão ainda não está construído. |
| | Línguas (`Línguas`) | Línguas | "Google Translate, só pt" (Recommended) · "Traduções do BO (escreve as línguas em Other, ex.: pt, en)" |
| 2 Derivados do nome | Nome curto, até 12 caracteres (`Nome curto`) | Projeto → Nome curto | 2 ou 3 sugestões a partir do nome (ex.: "CM Mafra", "Mafra") |
| | User-Agent (`User-Agent`) | Projeto → User-Agent | sugestões `<SIGLA> - FRONT` (ex.: `RTA - FRONT`, `MAFRA - SA - FRONT`) |
| | Pré-produção (`Pré-prod`) | Links → Pré-produção | `https://<slug>.ppdocker.vf-portal.com` · "Ainda não sei" |
| | Língua por defeito (`Defeito`), só com traduções do BO | Línguas → Por defeito | as línguas escolhidas, uma por opção |
| 3 Secções | Uma pergunta `multiSelect` por grupo (tabela abaixo) | Secções | as secções do grupo. Para nenhuma, "Other" → "nenhuma" |
| 4 API | URL da API (`API`) | API → URL | "Ainda não sei" · "Temporária de outro site (escreve qual em Other)" |
| | websiteId (`websiteId`) | API → websiteId | "Não é multi-site (fica vazio)" · "Ainda não sei" |
| | É temporária? (`API temp`) | API → Temporária | "Não, é a do cliente" · "Sim, de um site antigo" |
| | Module codes (`Modules`) | API → Module codes | "Ainda não sei" (Recommended) · "Escrever a lista em Other" |
| 5 Links | Repositório backend, repositório frontend, Figma, backoffice | Links | "Ainda não tenho" + "Other" |
| 6 Identidade | Cores (`Cores`) | Identidade → Cores | "Envio na próxima mensagem (JSON, texto ou imagem com o hex escrito)" · "Ainda não tenho" |
| | Fonte (`Fonte`) | Identidade → Fonte | "Montserrat, a padrão" (Recommended) · "Outra Google Font (escreve qual em Other)" · "Adobe Fonts (link do kit e font-family em Other)" |
| | Onde gravar (`Ficheiro`) | — | "Pasta atual: `./<slug>.info.md`" (Recommended) · "Outra pasta (escreve o caminho em Other)" |

## Grupos de secções da ronda 3

Estas são todas as secções que a base-next conhece. Uma secção fora desta lista não existe na base: avisa o utilizador e não a acrescentes.

| Grupo | Secções |
| --- | --- |
| Comunicação | `agenda`, `noticias`, `avisos`, `subscricaonewsletter` |
| Município | `servicos`, `reunioes`, `publicacoes`, `projetoscofinanciados` |
| Território | `pois`, `mapa`, `percursos`, `turismo` |
| Outros | `pesquisa`, `area-reservada`, `croa` |
