# claude-skills-vf

Marketplace de plugins do [Claude Code](https://docs.claude.com/en/docs/claude-code) com as skills partilhadas da equipa frontend.

Uma skill é um conjunto de instruções em markdown que o Claude segue numa tarefa repetida. Instalas o plugin uma vez e a skill fica disponível em todos os projetos.

## Plugins

| Plugin | Skill | O que faz | Como chamar |
| --- | --- | --- | --- |
| `base-next` | `setup-info` | Paragem 0 do setup de um cliente novo: pergunta a informação do cliente e grava-a num ficheiro `.info.md`. | "paragem 0", "informação do cliente" ou `/base-next:setup-info` |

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
```

Regras:

- Só markdown: sem scripts nem templates.
- A `description` diz quando usar a skill, nunca resume os passos.
- Sem caminhos absolutos (`C:\Users\...`): cada máquina é diferente.

Antes do push:

1. Testa localmente: `/plugin marketplace add <caminho local do clone>`.
2. Sobe o `version` em `plugins/<plugin>/.claude-plugin/plugin.json`.
