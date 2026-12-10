# claude-skills-vf

Marketplace de plugins do Claude Code com as skills partilhadas da equipa frontend.

## Plugins

| Plugin | Skills | Para quê |
| --- | --- | --- |
| `base-next` | `setup-info` | Paragem 0 do setup de um cliente novo: pergunta a informação do cliente e grava `src/clients/<slug>.info.md`, que a paragem seguinte aplica no projeto. |

## Instalar

No Claude Code:

```
/plugin marketplace add zhrnv/claude-skills-vf
/plugin install base-next@claude-skills-vf
```

Reinicia o Claude Code. A skill dispara sozinha ("paragem 0", "informação do cliente") ou chama-se com `/base-next:setup-info`.

Se o repositório for privado, precisas de acesso no GitHub e de credenciais git configuradas.

## Atualizar

```
/plugin marketplace update claude-skills-vf
```

## Contribuir

Estrutura de cada skill:

```
plugins/<plugin>/skills/<skill>/
  SKILL.md        # quando usar (description), fluxo, regras duras
  references/     # contexto lido só no passo em que o SKILL.md o pede
```

- As skills são só contexto em markdown: sem scripts nem templates.
- A `description` diz só quando usar a skill, nunca resume os passos.
- Nada de caminhos absolutos (`C:\Users\...`): cada máquina é diferente.
- Testar localmente antes do push: `/plugin marketplace add <caminho local do clone>`.
- Depois de mudar uma skill, sobe o `version` em `plugins/<plugin>/.claude-plugin/plugin.json`.
