# claude-skills-front

Marketplace de plugins do Claude Code com as skills partilhadas da equipa frontend.

## Plugins

| Plugin | Skills | Para quê |
| --- | --- | --- |
| `base-next` | `setup-info` | Paragem 0 do setup de um cliente novo: recolhe a informação do cliente e grava um `client.config.json` válido. |

## Instalar

No Claude Code:

```
/plugin marketplace add zhrnv/claude-skills-front
/plugin install base-next@claude-skills-front
```

Reinicia o Claude Code. A skill dispara sozinha ("paragem 0", "informação do cliente") ou chama-se com `/base-next:setup-info`.

Requisitos: Node 21 ou mais recente. Se o repositório for privado, precisas de acesso no GitHub e de credenciais git configuradas.

## Atualizar

```
/plugin marketplace update claude-skills-front
```

## Contribuir

Estrutura de cada skill:

```
plugins/<plugin>/skills/<skill>/
  SKILL.md        # quando usar (description), fluxo, regras duras
  references/     # contexto lido só quando o SKILL.md o pede
  scripts/        # código chamado com node, caminhos relativos à pasta da skill
  templates/      # ficheiros a copiar
```

- A `description` diz só quando usar a skill, nunca resume os passos.
- Nada de caminhos absolutos (`C:\Users\...`): cada máquina é diferente.
- Testar localmente antes do push: `/plugin marketplace add <caminho local do clone>`.
- Depois de mudar uma skill, sobe o `version` em `plugins/<plugin>/.claude-plugin/plugin.json`.
