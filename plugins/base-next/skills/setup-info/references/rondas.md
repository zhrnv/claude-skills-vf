# Rondas da paragem 0

Cada ronda é uma única chamada a `AskUserQuestion`. Salta as perguntas que já têm resposta. A coluna "No info.md" diz onde a resposta entra.

| Ronda | Pergunta (`header`) | No info.md | Opções |
| --- | --- | --- | --- |
| 1 Projeto | Nome do ficheiro (`Ficheiro`), só fora de um projeto | Nome do ficheiro e título | sugestões a partir do que o utilizador disse (ex.: `cm-mafra`) · "Nome provisório para testes" |
| | Tipo do site (`Tipo`) | Projeto → Tipo | `site-completo`, `mini-site`, `microsite` |
| | API temporária (`API temp`) | Projeto → API temporária | "Não, é a do cliente" · "Sim, de outro site (escreve qual em Other)" · "Ainda não sei" |
| | Module codes (`Modules`) | Âmbito → Module codes | "Ainda não sei" (Recommended) · "Escrever a lista em Other" |
| 2 Secções | Uma pergunta `multiSelect` por grupo (tabela abaixo) | Âmbito → Secções | as secções do grupo. Para nenhuma, "Other" → "nenhuma" |
| 3 Contactos | Gestor de projeto (`Gestor`) | Contactos → Gestor de projeto | "Ainda não sei (fica por definir)" · "Não há". O nome escreve-se em Other. |
| | Designer (`Designer`) | Contactos → Designer | as mesmas |
| | Backend (`Backend`) | Contactos → Backend | as mesmas |
| | Contacto do cliente (`Cliente`) | Contactos → Cliente | as mesmas |

**Notas:** não têm pergunta. Entram as informações úteis que o utilizador escrever durante as rondas (em Other ou nas notas das respostas) e que não cabem noutro campo nem noutro sítio do projeto.

## Grupos de secções da ronda 2

Estas são todas as secções que a base-next conhece. Uma secção fora desta lista não existe na base: avisa o utilizador e não a acrescentes.

| Grupo | Secções |
| --- | --- |
| Comunicação | `agenda`, `noticias`, `avisos`, `subscricaonewsletter` |
| Município | `servicos`, `reunioes`, `publicacoes`, `projetoscofinanciados` |
| Território | `pois`, `mapa`, `percursos`, `turismo` |
| Outros | `pesquisa`, `area-reservada`, `croa` |
