# Rondas da paragem 0

Cada ronda é uma única chamada a `AskUserQuestion`. Salta as perguntas que já têm resposta. A coluna "No info.md" diz onde a resposta entra.

| Ronda | Pergunta (`header`) | No info.md | Opções |
| --- | --- | --- | --- |
| 1 Projeto | Nome oficial (`Nome`) | Para aplicar → Nome oficial | texto |
| | Tipo do site (`Tipo`) | Projeto → Tipo | `site-completo`, `mini-site`, `microsite` |
| | Origem (`Origem`) | Para aplicar → Origem | "Da base-next" (Recommended) · "De um cliente irmão (escreve qual em Other)". Avisa que derivar de um irmão ainda não está construído. |
| | Línguas (`Línguas`) | Para aplicar → Línguas | "Google Translate, só pt" (Recommended) · "Traduções do BO (escreve as línguas em Other, ex.: pt, en)" |
| 2 Derivados do nome | Nome curto, até 12 caracteres (`Nome curto`) | Para aplicar → Nome curto | 2 ou 3 sugestões a partir do nome (ex.: "CM Mafra", "Mafra") |
| | User-Agent (`User-Agent`) | Para aplicar → User-Agent | `<NOME CURTO> - <TIPO> - FRONT`, com o nome curto em maiúsculas (vai na mesma chamada, por isso as sugestões usam o primeiro nome curto sugerido) e `<TIPO>` o tipo de entidade (`SA`, `SMAS`…). Sugestões: "`<NOME CURTO> - SA - FRONT`" · "`<NOME CURTO> - SMAS - FRONT`" · "Outro tipo (escreve o User-Agent em Other)" (ex.: `MAFRA - SA - FRONT`) |
| | Pré-produção (`Pré-prod`) | Para aplicar → Pré-produção | `https://<nome>.ppdocker.vf-portal.com`, com `<nome>` uma forma curta do nome oficial da ronda 1, em minúsculas, sem acentos e com hífens (ex.: Câmara Municipal de Mafra → `https://cm-mafra.ppdocker.vf-portal.com`) · "Ainda não sei" |
| | Língua por defeito (`Defeito`), só com traduções do BO e duas ou mais línguas | Para aplicar → Línguas | as línguas escolhidas, uma por opção. Com mais de 4, as 3 primeiras, e as outras escrevem-se em Other. Com uma só língua não se pergunta: é essa. |
| 3 API | URL da API (`API`) | Para aplicar → URL da API | "Ainda não sei (fica por definir)" · "`http://<ip>:<porta>` (escreve o URL em Other)". Se a API é temporária, decide-se só na pergunta `API temp`. |
| | websiteId (`websiteId`) | Para aplicar → websiteId | "Não é multi-site (fica vazio)" · "Ainda não sei" |
| | API temporária (`API temp`) | Projeto → API temporária | "Não, é a do cliente" · "Sim, de outro site (escreve qual em Other)" · "Ainda não sei" |
| | Module codes (`Modules`) | Âmbito → Module codes | "Ainda não sei" (Recommended) · "Escrever a lista em Other" |
| 4 Links | Repositório backend, repositório frontend, Figma, backoffice | Para aplicar → Links | "Ainda não tenho (fica por definir)" · "Não há". O URL escreve-se em Other. |
| 5 Secções | Uma pergunta `multiSelect` por grupo (tabela abaixo) | Âmbito → Secções | as secções do grupo. Para nenhuma, "Other" → "nenhuma" |
| 6 Contactos e selo | Gestor de projeto (`Gestor`) | Contactos → Gestor de projeto | "Ainda não sei (fica por definir)" · "Não há". O nome escreve-se em Other. |
| | Designer (`Designer`) | Contactos → Designer | as mesmas |
| | Backend (`Backend`) | Contactos → Backend | as mesmas |
| | Selo de acessibilidade (`Selo`) | Para aplicar → Selo de acessibilidade | "Sim, prata" · "Sim, ouro" · "Não" · "Ainda não sei (fica por definir)". Sem "(Recommended)": decide o cliente. |

**Notas:** não têm pergunta. Entram as informações úteis que o utilizador escrever durante as rondas (em Other ou nas notas das respostas) e que não cabem noutro campo.

## Grupos de secções da ronda 5

Estas são todas as secções que a base-next conhece. Uma secção fora desta lista não existe na base: avisa o utilizador e não a acrescentes.

| Grupo | Secções |
| --- | --- |
| Comunicação | `agenda`, `noticias`, `avisos`, `subscricaonewsletter` |
| Município | `servicos`, `reunioes`, `publicacoes`, `projetoscofinanciados` |
| Território | `pois`, `mapa`, `percursos`, `turismo` |
| Outros | `pesquisa`, `area-reservada`, `croa` |
