# setup-add fase 2 — Plano de implementação

> **Para agentes:** usar superpowers:subagent-driven-development ou superpowers:executing-plans, tarefa a tarefa. Passos com checkbox (`- [ ]`).

**Objetivo:** o `setup-add` traz as secções escolhidas de `src/app/[locale]/(site)/` e toda a `src/components` com o fecho de imports, sem catálogo, e o projeto compila no fim.

**Arquitetura:** um script Node sem dependências: `git apply -R` do `core.patch` do `setup-core` (com 3 exclusões) e depois o fecho de imports lido de `base-origin` num só `git cat-file --batch`, trazido num só `git checkout`. Flags `.env` por um mapa fixo.

**Stack:** Node (ESM, `node:` built-ins), `git`. Sem npm.

**Spec:** `docs/specs/2026-12-15-setup-add-fase2.md`

## Restrições globais

- Só Node e `git`; sem dependências.
- `GIT_LITERAL_PATHSPECS=1` em todas as chamadas a `git` (`[locale]` e `(site)` são nomes).
- Exclusões do patch, exatas: `src/app/[locale]/(site)/layout.tsx`, `src/app/[locale]/(site)/page.tsx`, `src/components/shared/ModulesComposer/*`.
- Patch: `path.join(<pasta do script>, "../../setup-core/scripts/core.patch")`.
- 14 secções e 4 grupos, e o mapa `.env` de 5 secções: exatamente como na spec.
- Nunca escrever por cima de ficheiro existente; nunca commit nem push.
- Comentários do código em inglês, como no script atual; mensagens do script em inglês, prefixo `setup-add: `.

## Foco de revisão

1. Árvore não limpa (ficheiro modificado ou untracked) → pára antes de escrever, exit 1. Teste: passo 2.3.
2. Ficheiro tocado pelo patch mudado pelo cliente → `--check` falha, nada escrito, mensagem com o ficheiro. Teste: passo 2.4.
3. Id de secção desconhecido ou fora da lista (ex.: `home`, `mapadosite`) → exit 1 com a lista válida. Teste: passo 2.3.
4. Segunda corrida depois de uma corrida bem-sucedida → árvore suja, pára (não aplica o patch duas vezes). Coberto pelo 1.
5. `.env.*` que não existe no projeto → saltado sem erro; chave ausente na `base-origin` → saltada. Teste: passo 2.5.

---

### Tarefa 1: resolução e fecho de imports, com self-check

**Ficheiros:**
- Reescrever: `plugins/base-next/skills/setup-add/scripts/setup-add.mjs` (começa do zero; o atual sai inteiro)

**Interfaces (produz, no mesmo ficheiro):**
- `resolveImport(from: string, spec: string, has: (p: string) => boolean): string | null`. Regras: `@/x` → `src/x`; `./` e `../` relativos a `from`; `/x` → `public/x`; o resto (pacotes) → `null`. Tenta `""`, `.ts`, `.tsx`, `.js`, `.jsx`, `.scss`, `.css`, `.json`, `/index.ts`, `/index.tsx`, `/index.js`, `/index.scss`, `/_index.scss`, e depois o parcial `_<nome>` e `_<nome>.scss` na mesma pasta.
- `importSpecs(source: string): string[]`, que tira os specs de `from "…"`, `import("…")`, `import "…"`, `require("…")`, `@use`, `@forward`, `@import` e `url(…)`, com aspas simples ou duplas.
- `importClosure(seeds: string[], read: (p: string) => string, has: (p: string) => boolean): Set<string>`. Só lê ficheiros `.ts`, `.tsx`, `.js`, `.jsx`, `.scss` e `.css`, mas inclui no resultado qualquer ficheiro resolvido (json, svg, png…).
- `--self-check`: corre os asserts e sai com 0.

- [ ] **1.1 Escrever o self-check** (`node:assert/strict`), num `if (args.includes("--self-check"))` no topo, com um `has` sobre um `Set` fixo:
  - `resolveImport("src/a/b.tsx", "@/utils/x", has)` dá `"src/utils/x.ts"` quando `src/utils/x.ts` existe;
  - `resolveImport("src/a/b.tsx", "../c", has)` dá `"src/c/index.tsx"`;
  - `resolveImport("src/s/m.scss", "./tokens", has)` dá `"src/s/_tokens.scss"`;
  - `resolveImport("src/a.tsx", "/assets/i.svg", has)` dá `"public/assets/i.svg"`;
  - `resolveImport("src/a.tsx", "react", has)` dá `null`;
  - `importSpecs('import a from "./a";\n@use "../b";\nconst c = import(\'./c\');')` dá `["./a", "../b", "./c"]`, por qualquer ordem;
  - `importClosure(["src/a.tsx"], read, has)`, em que `a` importa `b.json` e `c.tsx`, e `c` importa `a`, dá `{a, b.json, c}` e lê `a` e `c` uma vez cada.
- [ ] **1.2 Correr** `node plugins/base-next/skills/setup-add/scripts/setup-add.mjs --self-check`. Esperado: falha, porque as funções não existem.
- [ ] **1.3 Implementar** as três funções. Pilha e `Set`, sem recursão.
- [ ] **1.4 Correr** de novo. Esperado: exit 0, sem output.

### Tarefa 2: fluxo do script

**Ficheiros:**
- Modificar: `plugins/base-next/skills/setup-add/scripts/setup-add.mjs`
- Apagar: `plugins/base-next/skills/setup-add/scripts/catalogs/` (pasta inteira)

**Interfaces:**
- Consome: `importClosure` e `resolveImport` da Tarefa 1.
- Produz a CLI `node setup-add.mjs --sections=<id,id,...> [--dry-run]` e `--self-check`:
  - exit 0 quando correu tudo;
  - exit 1 com `setup-add: <motivo>` em stderr, sem nada escrito.

- [ ] **2.1 Implementar, por esta ordem:**
  1. **Pré-condições:** `git rev-parse base-origin^{commit}`; `git status --porcelain` vazio; `--sections=` presente (pode vir vazio); cada id dentro de `SECTIONS`, que é um objeto `grupo → ids` igual à spec.
  2. **Patch:** `git apply -R --check` com as 3 exclusões. Os nomes têm `[` e `(`, por isso o `--exclude` usa `[[]locale]`, que é a forma que o spike provou. Se falhar, sai com 1 e mostra o stderr do git. Fora do dry-run aplica de seguida.
  3. **Seeds:** os ficheiros que o patch mexe, tirados das linhas `+++ b/` do patch menos as exclusões, mais `base-origin` sob `src/components/` e sob `src/app/[locale]/(site)/<id>/`.
  4. **Leitura:** `read` lê do disco os ficheiros que o patch mexe (já com o patch aplicado). No dry-run, em que o patch não se aplica, lê o blob de `base-origin` desses ficheiros. Para o resto, usa o blob carregado por um só `git cat-file --batch` com todos os ficheiros de código de `base-origin`.
  5. **Restauro:** os ficheiros em falta são os do fecho que não existem no disco. Fora do dry-run, `git checkout base-origin --pathspec-from-file=<tmp> --pathspec-file-nul`, como no script atual.
  6. **`.env`:** `ENV_KEYS` com o mapa da spec. Copia a linha `KEY=…` de `git show base-origin:<ficheiro>` e troca ou acrescenta, mantendo o EOL do ficheiro. Salta os ficheiros que não existem e as chaves que não estão na base.
  7. **Resumo:** `setup-add[ (dry run, nothing written)]: base <8 chars>`, seguido de `sections: …`, `N files restored (por pasta de topo: src/components N, src/assets N, …)`, `M files patched` e `.env keys: …`.
- [ ] **2.2 Preparar a core de teste:** `node plugins/base-next/skills/setup-core/scripts/setup-core.mjs --base=<clone base-next> --dir=<scratchpad>/t2`, `git add -A && git commit -m core` (local, na scratchpad) e `npm ci`.
- [ ] **2.3 Rejeições:** dentro de `t2`, corre cada caso e espera exit 1 sem `git status` sujo:
  - `--sections=home`;
  - `--sections=xyz`;
  - `--sections=noticias` com um `echo x > novo.txt` na árvore (apagar depois).
- [ ] **2.4 Ficheiro do cliente:** acrescenta uma linha a meio de um bloco do `src/routes/RouteConfig.tsx`, comita e corre `--sections=noticias`. Espera exit 1, a mensagem com `RouteConfig.tsx` e `git status` limpo. Depois faz `git reset --hard HEAD~1`.
- [ ] **2.5 Caminho feliz:**
  1. Corre `--sections=noticias,servicos,area-reservada --dry-run` e confirma que o resumo aparece e o `git status` fica vazio.
  2. Corre sem `--dry-run` e confirma que traz entre 2100 e 2200 ficheiros, que o `.env.development` tem `NEXT_PUBLIC_DEFAULT_SERVICES_ENABLED` igual à linha da base e que `src/components/shared/ModulesComposer/moduleRegistry.ts` não mudou (`git diff --quiet -- <ficheiro>`).
  3. Corre `npx tsc --noEmit`, que tem de dar 0 erros, e `npx next build`, que tem de dar exit 0 com `/[locale]/noticias`, `/[locale]/servicos` e `/[locale]/area-reservada` nas rotas.
- [ ] **2.6 Sem secções:** `git reset --hard && git clean -fd`, `--sections=` e `npx tsc --noEmit` com 0 erros.
- [ ] **2.7 Self-check:** `--self-check` continua a dar exit 0.

### Tarefa 3: SKILL.md, spec antiga e versão

**Ficheiros:**
- Reescrever: `plugins/base-next/skills/setup-add/SKILL.md`
- Modificar: `docs/specs/2026-12-11-setup-add.md`, primeira linha depois do título: `> Substituída por 2026-12-15-setup-add-fase2.md.`
- Modificar: `plugins/base-next/.claude-plugin/plugin.json`, versão `0.8.0`

- [ ] **3.1 Escrever o SKILL.md:**
  - Mantém o frontmatter `name`. A `description` passa a: "Usar quando o utilizador quer trazer da base-next para um projeto de cliente as secções que vai usar (agenda, notícias, serviços…) com a pasta components, ou fala na "paragem 2" ou em "adicionar secções"."
  - Tabela de ficheiros: o script, mais uma linha a dizer que lê `../setup-core/scripts/core.patch`.
  - Fluxo e Regras duras como na secção `SKILL.md` da spec, com o estilo do atual (português, imperativo, `<skill>`).
  - As perguntas são 4 `multiSelect`, uma por grupo, numa só chamada.
  - Verificação: `npx tsc --noEmit` e depois `npx next build`.
  - Commit sugerido: `feat: secções da base (<ids>)`.
- [ ] **3.2 Rever:** confirma que nenhuma linha fala em catálogo, `--items`, `--list` ou funcionalidades (`grep -n -i -E "catálogo|catalog|--items|--list|funcionalidade" plugins/base-next/skills/setup-add/SKILL.md` sem resultados).
- [ ] **3.3 Mostrar o `git diff --stat` ao utilizador.** Commit só se ele pedir. Sugere: `feat(setup-add): fase 2 sem catálogo (secções + components)`.
