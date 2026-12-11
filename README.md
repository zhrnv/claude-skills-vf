# claude-skills-vf

Marketplace de plugins do [Claude Code](https://docs.claude.com/en/docs/claude-code) com as skills partilhadas da equipa frontend.

Uma skill é um conjunto de instruções em markdown que o Claude segue numa tarefa repetida. Instalas o plugin uma vez e a skill fica disponível em todos os projetos.

## Plugins

| Plugin | Skill | O que faz | Como chamar |
| --- | --- | --- | --- |
| `base-next` | `setup-info` | Paragem 0 do setup de um cliente novo: pergunta a informação do cliente e grava-a num ficheiro `.info.md`. | "paragem 0", "informação do cliente" ou `/base-next:setup-info` |
| `base-next` | `setup-core` | Paragem 1: clona a base-next numa pasta nova, liga-a à base e deixa só a core: layout, página genérica sem módulos, mapa do site, pré-visualização e APIs. | "paragem 1", "criar o projeto" ou `/base-next:setup-core` |
| `base-next` | `setup-add` | Paragem 2: traz da base para o projeto as secções e funcionalidades escolhidas, com testes, traduções e rotas. Corre a qualquer altura. | "paragem 2", "adicionar secções" ou `/base-next:setup-add` |

### `setup-info` em resumo

```mermaid
flowchart LR
  A[6 rondas de perguntas] --> B[Plano para aprovar]
  B --> C["src/clients/slug.info.md"]
  C --> D[Paragem seguinte aplica no projeto]
```

- Pergunta em modo plano: nada é gravado antes de aprovares.
- O que não sabes fica `_por definir_` e é perguntado na próxima vez.
- Corre na pasta do projeto do cliente, nunca na `base-next`.

### `setup-core` em resumo

- Pergunta a pasta, a base e o repositório do cliente em modo plano: nada se cria antes de aprovares.
- O script `scripts/setup-core.mjs` clona a base no commit fixo de `core.json`, apaga o que não está na lista do que fica e aplica os cortes de `core.patch`.
- No fim, pergunta se passa o `.info.md` da pasta atual para `src/clients/` do projeto.
- Não faz commit nem push.

## Instalar

No Claude Code:

```
/plugin marketplace add zhrnv/claude-skills-vf
/plugin install base-next@claude-skills-vf
```

Depois reinicia o Claude Code.

> Se o repositório for privado, precisas de acesso no GitHub e de credenciais git configuradas.

## Atualizar

```
/plugin marketplace update claude-skills-vf
```

## Contribuir

```
.claude-plugin/marketplace.json     # lista de plugins do marketplace
plugins/<plugin>/
  .claude-plugin/plugin.json        # nome e version do plugin
  skills/<skill>/
    SKILL.md                        # quando usar (description), fluxo, regras duras
    references/                     # contexto lido só no passo que o SKILL.md indica
    scripts/                        # trabalho sempre igual, que o Claude corre sem ler
```

Regras:

- Markdown por defeito. Um script só para trabalho que é sempre igual, em `scripts/`: corre com o Node e o `git`, sem dependências nem rede (fora do `git`), e trata os próprios erros.
- A `description` diz quando usar a skill, nunca resume os passos.
- Sem caminhos absolutos (`C:\Users\...`): cada máquina é diferente.

Antes do push:

1. Testa localmente: `/plugin marketplace add <caminho local do clone>`.
2. Sobe o `version` em `plugins/<plugin>/.claude-plugin/plugin.json`.
