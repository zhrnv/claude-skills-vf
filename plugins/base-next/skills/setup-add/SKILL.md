---
name: setup-add
description: Usar quando o utilizador quer trazer da base-next para um projeto de cliente secções (agenda, notícias, serviços…) ou funcionalidades (botões flutuantes, acessibilidade, formulários, área reservada), ou fala na "paragem 2" ou em "adicionar secções".
---

# Paragem 2: trazer da base o que o projeto precisa

Resultado: as secções e funcionalidades escolhidas voltam ao projeto exatamente como estão na base do commit `base-origin`, com os testes, as traduções, as rotas e os registos de que precisam. Corre a qualquer altura da vida do projeto e nunca escreve por cima de um ficheiro que o cliente mudou.

## Ficheiros desta skill

| Ficheiro | O que tem |
| --- | --- |
| `scripts/setup-add.mjs` | O script: junta as dependências, verifica tudo antes de mexer, repõe os ficheiros a partir de `base-origin` e acrescenta os registos. Só usa o Node e o `git`. |
| `scripts/catalogs/<commit>.json` | Um catálogo por commit da base: o que cada item traz. É dado do script: não o leias nem o edites. |

## Fluxo

1. **Onde.** A pasta atual tem de ser um projeto feito pelo `setup-core`: `git rev-parse base-origin` tem de funcionar. Se não funcionar, ou se a pasta se chama `base-next`, não faças nada e diz porquê.
2. **Entra em modo plano** com `EnterPlanMode`:
   1. Se existir `src/clients/*.info.md`, lê o Âmbito → Secções: são as secções sugeridas.
   2. Corre `node "<skill>/scripts/setup-add.mjs" --list`, com `<skill>` = a pasta desta skill (o Claude Code mostra-a quando carrega a skill). Cada linha é `id`, tipo, grupo, nome e, se houver, as dependências.
   3. Pergunta numa só chamada a `AskUserQuestion`, uma pergunta `multiSelect` por grupo de secções da lista (Comunicação, Município, Território, Outros). As do info.md levam "(info.md)" no fim do rótulo. Se o `--list` tiver funcionalidades, pergunta-as numa segunda chamada, também `multiSelect`. Para nada num grupo, o utilizador não marca nenhuma.
   4. Corre `node "<skill>/scripts/setup-add.mjs" --items=<ids separados por vírgulas> --dry-run` e apresenta o plano com `ExitPlanMode`: os itens que entram, as dependências que entram sozinhas, os bloqueados (com o motivo) e os ficheiros que vão ser saltados. Nada se escreve antes da aprovação.
3. **Aplica:** corre o mesmo comando sem `--dry-run`. Se sair com 1, houve itens bloqueados: os outros entraram na mesma. Mostra o resumo.
4. **Verifica** só com o `tsc`, sem correr o vitest: `npx tsc --noEmit` sem erros. Se der erros, mostra-os ao utilizador e pára: não os resolvas a apagar ou a repor código à mão.
5. **Fim:** mostra o resumo do script e o resultado do `tsc`. Não faças commit nem push: sugere o commit `feat: <itens> da base`. Os ficheiros saltados ficam para o utilizador ver à mão, comparando com `git show base-origin:<caminho>`.

## Regras duras

- **Nunca `git push` nem commit.**
- **O script faz o trabalho todo.** Não reponhas nem edites ficheiros da base à mão, antes ou depois dele.
- **Um ficheiro que o cliente mudou nunca se escreve por cima.** O script salta-o; a decisão é do utilizador.
