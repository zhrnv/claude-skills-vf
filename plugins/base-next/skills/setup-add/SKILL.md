---
name: setup-add
description: Usar quando o utilizador quer trazer da base-next para um projeto de cliente as secções que vai usar (agenda, notícias, serviços…) com a pasta components, ou fala na "paragem 2" ou em "adicionar secções".
---

# Paragem 2: trazer da base as secções do projeto

Resultado: as secções escolhidas e toda a `src/components` (temporária) voltam ao projeto como estão na base do commit `base-origin`, com as dependências, as traduções e as chaves `.env` de cada secção. Tudo-ou-nada: ou aplica tudo, ou não mexe em nada. No fim o projeto compila.

## Ficheiros desta skill

| Ficheiro | O que tem |
| --- | --- |
| `scripts/setup-add.mjs` | O script: desfaz o `core.patch` (sem a home, o layout do site e o `ModulesComposer`), traz os ficheiros em falta com o fecho de imports e acrescenta as chaves `.env`. Só usa o Node e o `git`. |
| `../setup-core/scripts/core.patch` | Da skill irmã `setup-core`: o script lê-o. As duas skills têm de ir juntas no plugin. |

## Fluxo

1. **Onde.** A pasta atual tem de ser um projeto feito pelo `setup-core`: `git rev-parse base-origin` tem de funcionar, a pasta não pode chamar-se `base-next` e `git status --porcelain` tem de estar vazio. Se algo falhar, não faças nada e diz porquê.
2. **Entra em modo plano** com `EnterPlanMode`:
   1. Se existir `src/clients/*.info.md`, lê o Âmbito → Secções: são as secções sugeridas.
   2. Pergunta numa só chamada a `AskUserQuestion`, quatro perguntas `multiSelect`, uma por grupo. As do info.md levam "(info.md)" no fim do rótulo. Para nada num grupo, o utilizador não marca nenhuma.
      - Comunicação: `agenda`, `noticias`, `avisos`, `subscricaonewsletter`
      - Município: `servicos`, `publicacoes`, `reunioes`, `projetoscofinanciados`
      - Território: `pois`, `percursos`, `turismo`
      - Outros: `pesquisa`, `area-reservada`, `croa`
   3. Corre `node "<skill>/scripts/setup-add.mjs" --sections=<ids separados por vírgulas> --dry-run`, com `<skill>` = a pasta desta skill (o Claude Code mostra-a quando carrega a skill). Sem secções, `--sections=` vazio traz só a `components`. Apresenta o resumo com `ExitPlanMode`. Nada se escreve antes da aprovação.
3. **Aplica:** corre o mesmo comando sem `--dry-run`. Se sair com 1, mostra a mensagem do script e pára: não escreveu nada.
4. **Verifica** sem correr o vitest: `npx tsc --noEmit` e depois `npx next build`. Se existir um `.next` antigo, apaga-o antes do `tsc` (`rm -rf .next`): pode dar erros falsos. Se houver erros, mostra-os ao utilizador e pára: não os resolvas à mão.
5. **Fim:** mostra o resumo do script e o resultado do `tsc` e do build. Não faças commit nem push: sugere o commit `feat: secções da base (<ids>)`. Avisa que a `components` é temporária e que nada se desenha até a fase 3 registar módulos.

## Regras duras

- **Nunca `git push` nem commit.**
- **O script faz o trabalho todo.** Não reponhas nem edites ficheiros da base à mão, antes ou depois dele.
- **Só secções da lista.** Ids fora dela (`home`, `mapadosite`, `teste-navbar-effect`) não se pedem nem se trazem.
- **Árvore limpa antes de começar; para desfazer: `git reset --hard && git clean -fd`.**
- **Corre uma só vez, logo a seguir ao `setup-core`.** Se a fase 2 já foi aplicada, o script recusa; para juntar uma secção depois, restaura a pasta à mão com `git checkout base-origin -- "src/app/[locale]/(site)/<id>"`.
