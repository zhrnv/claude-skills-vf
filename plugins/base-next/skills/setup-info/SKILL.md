---
name: setup-info
description: Usar quando o utilizador quer começar um projeto de cliente novo a partir da base-next, preencher ou retomar a informação do cliente, ou fala na "paragem 0", em "informação do cliente" ou em client.config.json.
---

# Paragem 0: informação do cliente

Resultado: um `client.config.json` válido.

## Ficheiros desta skill

Os caminhos são relativos à pasta desta skill (a pasta base indicada quando a skill carrega).

| O quê | Onde |
| --- | --- |
| Validador (só lê, nunca grava) | `scripts/check-config.mjs` |
| Secções conhecidas (o validador lê-o sozinho) | `scripts/manifest.json` |
| Template vazio | `templates/client.config.example.json` |
| As perguntas de cada ronda | `references/rondas.md` |
| Como passar as respostas para valores do JSON | `references/valores.md` |

Requisito: Node 21 ou mais recente (o validador usa `Object.groupBy`).

## Fluxo

1. **Entra em modo plano** com a ferramenta `EnterPlanMode`, antes da primeira pergunta. Se já estiveres em modo plano, segue. Até o plano ser aprovado não se grava nada: as respostas ficam na conversa.
2. **Config existente?** Se o utilizador indicar um ficheiro, lê-o e corre `node <pasta da skill>/scripts/check-config.mjs <ficheiro>`. Nas rondas, pergunta só os campos vazios ou com erro.
3. **Lê `references/rondas.md`** e faz as rondas por ordem, cada uma numa única chamada a `AskUserQuestion`. Salta as perguntas que já têm resposta.
4. **Lê `references/valores.md`**, monta o JSON a partir de `templates/client.config.example.json` e apresenta o plano com `ExitPlanMode`. O plano tem: o caminho do ficheiro, uma tabela campo → valor, a lista dos campos que ficam vazios e o JSON completo que vai ser gravado.
5. **Depois de aprovado:**
   1. Grava o JSON no caminho escolhido na ronda 6.
   2. Corre `node <pasta da skill>/scripts/check-config.mjs <ficheiro>` e mostra os erros e os avisos.
   3. Se houver erros, pergunta só esses campos com `AskUserQuestion`, já fora do modo plano, e valida outra vez.
   4. Quando o validador disser `config ok`, a próxima paragem é a 1: criar o projeto.

## Onde gravar

Na pasta atual (`./<slug>.client.config.json`) ou noutra pasta que o utilizador escreva. Nunca dentro da pasta da skill: a pasta do plugin é substituída a cada atualização e o ficheiro perde-se.

## Como perguntar

- `AskUserQuestion` aceita até 4 perguntas por chamada e 2 a 4 opções por pergunta. O utilizador tem sempre "Other" para escrever à mão.
- **Campos de texto** (nomes, URLs, códigos): as opções são sugestões tiradas das respostas anteriores ou do contexto, mais "Ainda não sei (fica vazio)". O valor certo escreve-se em "Other". Sem nada para sugerir, usa "Ainda não sei (fica vazio)" e "Nome provisório para testes".
- **Escolhas fechadas** (tipo, línguas, fonte): uma opção por valor, com a recomendada em primeiro lugar e "(Recommended)" no fim do rótulo.
- `header` curto (até 12 caracteres): "Nome", "Tipo", "Pré-prod"…

## Regra dura

**Nunca inventar.** As sugestões são só opções. Sem resposta, o campo fica `""`, e as secções ficam `null` até haver resposta (`[]` = nenhuma).
