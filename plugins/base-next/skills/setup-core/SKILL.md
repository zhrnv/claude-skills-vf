---
name: setup-core
description: Usar quando o utilizador quer criar o projeto de um cliente a partir da base-next, clonar a base e deixar só a core, ou fala na "paragem 1", em "criar o projeto" ou em "podar a base".
---

# Paragem 1: clonar a base e deixar só a core

Resultado: uma pasta nova com o clone da base-next, ligada à base para receber atualizações e só com a core.

- **Fica:** o layout (navbar com pesquisa escondida, línguas e landing; footer com newsletter; cookies), a página genérica do CMS só com breadcrumbs e o registo de módulos vazio, o mapa do site, a pré-visualização, as páginas de erro, as APIs `pageStatus`, `redirects` e `sitemap.xml`, o `uploads`, os testes do que fica e o vitest.
- **Sai:** o lab, as 15 secções, os botões flutuantes, a área reservada, a página de acessibilidade, os formulários e a API `custom-forms`, os módulos do CMS, o conteúdo da home (fica vazia) e todo o código, estilos, imagens, traduções e variáveis que deixam de ser usados.

O cliente nasce na base do commit fixo de `scripts/core.json`, mesmo que a base já vá mais à frente: as novidades da base entram depois pelo sync, como em qualquer cliente.

## Ficheiros desta skill

| Ficheiro | O que tem |
| --- | --- |
| `scripts/setup-core.mjs` | O script: clona a base no commit fixo, liga-a à base sem push, apaga o que não é core, aplica os cortes e acerta os `.env`. Só usa o Node e o `git`, sem `npm install`. |
| `scripts/core.json` | O commit da base, a lista do que fica e as regras dos `.env`. |
| `scripts/core.patch` | Os cortes nos ficheiros que ficam. |

Não leias o `core.json` nem o `core.patch`: são dados do script, geram-se a partir de uma core aprovada e nunca se editam à mão.

## Fluxo

1. **Onde.** O projeto nasce numa pasta nova dentro da pasta atual. Se a pasta atual se chama `base-next`, ou está dentro de uma pasta com esse nome, não faças nada: diz para abrir o Claude Code numa pasta fora da base.
2. **Entra em modo plano** com `EnterPlanMode` e faz estas perguntas numa só chamada a `AskUserQuestion`:
   - **Pasta** (`Pasta`): "`<slug>` (do info.md)" (Recommended), só se a pasta atual tiver um `./<slug>.info.md` · "Outro nome (escreve em Other)" · "Ainda não sei (paro aqui)". A pasta não pode existir.
   - **Base** (`Base`): "URL do servidor (escreve em Other)" · "Clone local, só para testes (caminho em Other)".
   - **Repositório do cliente** (`Repo`): o "Repositório frontend" do info.md (Recommended), se houver · "Outro (escreve em Other)" · "Ainda não há".

   Depois apresenta o plano com `ExitPlanMode`: a pasta, a base, o repositório do cliente e o que sai do projeto. Nada se cria antes da aprovação.
3. **Corre o script** na pasta atual, com `<skill>` = a pasta desta skill (o Claude Code mostra-a quando carrega a skill):

       node "<skill>/scripts/setup-core.mjs" --base="<base>" --dir="<pasta>" --repo="<repo>"

   O `--repo` só vai se houver repositório do cliente. Se o script falhar, mostra a mensagem dele ao utilizador e pára: não refaças os passos à mão.
4. **Instala:** dentro de `<pasta>`, `npm ci`.
5. **Verifica** só com o `tsc`, sem correr o vitest: `npx tsc --noEmit` sem erros. Se der erros, mostra-os ao utilizador e pára: não os resolvas a apagar mais código.
6. **Info.md:** se a pasta atual tem um `./<slug>.info.md`, pergunta com `AskUserQuestion` (`header` "Info.md") se o passa para dentro do projeto: "Sim, passar para `<pasta>/src/clients/` (Recommended)" · "Não, deixar onde está".
   - Sim: copia-o para `<pasta>/src/clients/<slug>.info.md`, com o mesmo nome. Confirma que a cópia é igual ao original e só depois apaga o de fora. Se o projeto já tiver um `src/clients/*.info.md`, não escrevas por cima: diz qual é e deixa os dois como estão.
   - Não: diz que pode passá-lo mais tarde, correndo `/base-next:setup-info` dentro do projeto.
7. **Fim:** mostra o resumo do script, o resultado do `tsc` e onde ficou o info.md. Não faças commit nem push: sugere o commit `chore: poda para a core da base-next`. Diz que a home fica vazia e que as páginas do CMS só mostram os breadcrumbs até o cliente registar os seus módulos em `src/components/shared/ModulesComposer/moduleRegistry.ts`.

## Regras duras

- **Nunca `git push`**, nem para a base nem para o repositório do cliente.
- **O script faz o trabalho todo.** Não apagues nem cortes nada à mão, antes ou depois dele.
- **A tag `base-origin` marca o commit da base de onde o cliente partiu.** Não a apagues nem a mudes: sem ela, as atualizações da base deixam de se juntar ao cliente.
