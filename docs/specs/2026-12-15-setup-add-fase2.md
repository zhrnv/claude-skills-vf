# setup-add, fase 2: secções escolhidas + `src/components` temporária

Substitui o desenho de `2026-12-11-setup-add.md` (catálogo por item). Aprovado a 2026-12-15.

## Porquê

O setup de um cliente passa a ser por fases:

| Fase | Onde | O que faz |
| --- | --- | --- |
| 1 | `setup-core` | Clone da base podado para a core. |
| 2 | `setup-add` (este desenho) | Traz as secções de `src/app/[locale]/(site)/` que o projeto usa e, temporariamente, toda a `src/components` com as dependências. |
| 3–4 | wizard no `a360-modules-base-doc` | Escolhe os componentes BO de cada secção, o module composer e os módulos de design partilhados. Gera um script de limpeza que o Claude corre no projeto. |

Cada fase é independente: no fim da fase 2 o projeto tem de compilar (`tsc` e `next build`).

## Objetivos

- Perguntar só as secções; trazer as pastas escolhidas e toda a `src/components`, com o fecho de imports.
- Sem catálogo nem gerador: usar só o que já existe, a tag `base-origin` e o `core.patch` do `setup-core`.
- Tudo-ou-nada: ou aplica tudo, ou não mexe em nada.

## Não objetivos

- Funcionalidades (botões flutuantes, página de acessibilidade, formulários e `api/custom-forms`), home, registo de módulos: ficam para o wizard.
- Limpar componentes não usados: é a fase 3–4.
- Correr o `vitest` (com ~2000 ficheiros novos passa dos 10 minutos).

## Anti-objetivos

- Escrever por cima de um ficheiro que o cliente mudou.
- Acabar a fase 2 com erros de `tsc` ou de build para resolver à mão.
- Componentes que aparecem no site antes de a fase 3 os registar.

## Abordagens consideradas

- **A. Catálogo regenerado** com um item fixo `components`: exato, mas precisa de um gerador (o `gen-catalog.mjs` não está disponível) e de um catálogo de ~13k linhas por commit da base.
- **B. Desfazer a core** (escolhida): o `core.patch` aplicado ao contrário repõe as linhas cortadas; o fecho de imports calculado na hora diz que ficheiros trazer. Não precisa de dados novos e serve qualquer commit, porque `base-origin` e `core.patch` andam juntos.
- **C. Repor a pasta e deixar o `tsc` dizer o que falta**: rejeitada, acaba em conserto à mão.

## Desenho

### `scripts/setup-add.mjs`

Uso: `node setup-add.mjs --sections=<id,id,...> [--dry-run]`. `--sections=` vazio é válido: traz só a `components`.

1. **Pré-condições.** `git rev-parse base-origin` funciona; `git status --porcelain` vazio (desfazer é sempre `git reset --hard && git clean -fd`); cada id é uma pasta de `base-origin:src/app/[locale]/(site)/` da lista abaixo.
2. **Linhas.** `git apply -R --check` com `../setup-core/scripts/core.patch`, excluindo:
   - `src/app/[locale]/(site)/layout.tsx` (botões flutuantes);
   - `src/app/[locale]/(site)/page.tsx` (home);
   - `src/components/shared/ModulesComposer/*` (o registo fica vazio, nada se desenha até à fase 3).

   Se o check falhar, pára sem escrever nada e mostra o ficheiro. Senão, aplica.
3. **Ficheiros.** O fecho de imports parte de três sítios: as pastas das secções escolhidas, toda a `src/components` de `base-origin` e os ficheiros que o patch mexeu (lidos do disco). Os blobs de `base-origin` leem-se num só `git cat-file --batch`. Os imports seguidos são `from`, `import()`, `require`, `@use`, `@forward`, `@import` e `url()`. A resolução cobre `@/` → `src/`, os caminhos relativos, `/` → `public/`, as extensões, os `index.*` e os parciais `_*.scss`. Traz só os ficheiros que não existem, num só `git checkout base-origin --pathspec-from-file`.
4. **`.env`.** Para cada secção escolhida, copia de `base-origin` a linha das suas chaves em `.env.development`, `.env.preproduction` e `.env.production` (troca a linha, ou acrescenta-a):

   | Secção | Chaves |
   | --- | --- |
   | `servicos` | `NEXT_PUBLIC_DEFAULT_SERVICES_ENABLED` |
   | `pesquisa` | `NEXT_PUBLIC_DEFAULT_SEARCH_ENABLED` |
   | `area-reservada` | `NEXT_PUBLIC_DEFAULT_AREA_RESERVED_ENABLED`, `NEXT_PUBLIC_RECAPTHA_CLIENT_KEY` |
   | `subscricaonewsletter` | `NEXT_PUBLIC_RECAPTHA_CLIENT_KEY` |
   | `pois` | `NEXT_PUBLIC_DEFAULT_POIS_ENABLED`, `NEXT_PUBLIC_DEFAULT_POIS_MAP_ENABLED` |

5. **Resumo.** Secções, ficheiros trazidos, ficheiros com o patch, chaves `.env`. Com `--dry-run`, corre o check e o fecho de imports e mostra o resumo sem escrever.
6. **Self-check** pequeno da resolução de imports (alias, relativo, index, parcial scss).

### Secções (grupos da pergunta)

- Comunicação: `agenda`, `noticias`, `avisos`, `subscricaonewsletter`
- Município: `servicos`, `publicacoes`, `reunioes`, `projetoscofinanciados`
- Território: `pois`, `percursos`, `turismo`
- Outros: `pesquisa`, `area-reservada`, `croa`

Fora da pergunta: `home` (core, fica vazia), `mapadosite` (core), `teste-navbar-effect` (teste).

### `SKILL.md`

1. **Onde:** projeto do `setup-core` (`base-origin` existe), não a `base-next`, árvore limpa.
2. **Modo plano:** lê o Âmbito → Secções do `src/clients/*.info.md`, se houver. Pergunta numa só chamada a `AskUserQuestion`, uma pergunta `multiSelect` por grupo; as do info.md levam "(info.md)" no rótulo. Corre `--dry-run` e apresenta o plano com `ExitPlanMode`.
3. **Aplica** sem `--dry-run`. Se falhar, mostra a mensagem e pára.
4. **Verifica:** `npx tsc --noEmit` e `npx next build`. Se houver erros, mostra-os e pára, sem resolver à mão.
5. **Fim:** resumo, sem commit nem push; sugere `feat: secções da base (<ids>)`. Diz que a `components` é temporária e que nada se desenha até a fase 3 registar módulos.

### O que sai

`scripts/catalogs/`, as funcionalidades, os ids com dependências, as ops (`append`, `insertAfter`, `insertBefore`, `addImport`, `addToObject`), os `cutFiles` e a reavaliação de bloqueados. O `setup-add.mjs` passa de 303 para ~100 linhas.

## Provas do spike (core de `72707f22`, clone local)

- `tsc` com 0 erros com nenhuma secção, `noticias`, `area-reservada,servicos,pesquisa` e as 14 secções (2084–2192 ficheiros trazidos, ~15 s).
- O `tsc` também deu 0 com `ModulesComposer/*` excluído (nenhuma secção e `noticias`).
- `next build` deu exit 0 com `noticias`; só são geradas as rotas da core e `/[locale]/noticias`.
- Sem as exclusões de `(site)/layout.tsx` e `(site)/page.tsx`, o `tsc` falha (`FloatingButtonsLayout`, `home/HomePage`).
- Os JSON de traduções só aparecem se o fecho de imports partir também dos ficheiros que o patch mexeu.

## Riscos aceites

- O projeto fica com ~2100 ficheiros a mais até à limpeza do wizard.
- As constantes de rota e os rewrites das secções não escolhidas voltam (`RouteConfig`, `proxy`): são exportações sem uso, e as rotas sem pasta dão 404, como já dão na core.
- O mapa `.env` é à mão: uma flag nova numa secção da base obriga a atualizá-lo.
- O `core.patch` é lido da skill irmã `setup-core`: as duas skills têm de ir juntas no plugin.

## Para quem implementa

- A forma exata do resumo e das mensagens de erro.
- Se o `--dry-run` deve listar os ficheiros todos ou só as contagens por pasta (proposta: contagens).
