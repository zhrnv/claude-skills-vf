---
name: setup-info
description: Usar quando o utilizador quer começar um projeto de cliente novo a partir da base-next, recolher, preencher ou retomar a informação do cliente, ou fala na "paragem 0" ou em "informação do cliente".
---

# Paragem 0: informação do cliente

Resultado: um ficheiro `<slug>.info.md` com a informação do cliente organizada por secções.

## Contexto desta skill

Cada ficheiro lê-se só no passo que o pede. Os caminhos são relativos à pasta desta skill.

| Ficheiro | O que tem | Quando ler |
| --- | --- | --- |
| `references/rondas.md` | As perguntas de cada ronda e os grupos de secções | Passo 3 |
| `references/valores.md` | Como passar cada resposta para o resumo e a checklist final | Passo 4 |
| `references/resumo.md` | O formato exato do ficheiro `.info.md` | Passo 4 |

## Fluxo

1. **Entra em modo plano** com a ferramenta `EnterPlanMode`, antes da primeira pergunta. Se já estiveres em modo plano, segue. Até o plano ser aprovado não se grava nada: as respostas ficam na conversa.
2. **Resumo existente?** Se o utilizador indicar um `.info.md`, lê-o. Nas rondas, pergunta só o que está em "Por definir" ou falha a checklist de `references/valores.md`.
3. **Lê `references/rondas.md`** e faz as rondas por ordem, cada uma numa única chamada a `AskUserQuestion`. Salta as perguntas que já têm resposta.
4. **Lê `references/valores.md` e `references/resumo.md`.** Monta o resumo e passa a checklist. Apresenta o plano com `ExitPlanMode`, com o caminho do ficheiro, o resumo completo e o resultado da checklist.
5. **Depois de aprovado:**
   1. Grava o resumo no caminho escolhido na ronda 6.
   2. Se a checklist tiver falhas, pergunta só esses campos com `AskUserQuestion`, já fora do modo plano, e atualiza o ficheiro.
   3. Quando a checklist passar, a próxima paragem é a 1: criar o projeto.

## Onde gravar

Na pasta atual (`./<slug>.info.md`) ou noutra pasta que o utilizador escreva. Nunca dentro da pasta da skill: a pasta do plugin é substituída a cada atualização e o ficheiro perde-se.

## Como perguntar

- `AskUserQuestion` aceita até 4 perguntas por chamada e 2 a 4 opções por pergunta. O utilizador tem sempre "Other" para escrever à mão.
- **Campos de texto** (nomes, URLs, códigos): as opções são sugestões tiradas das respostas anteriores ou do contexto, mais "Ainda não sei (fica por definir)". O valor certo escreve-se em "Other". Sem nada para sugerir, usa "Ainda não sei (fica por definir)" e "Nome provisório para testes".
- **Escolhas fechadas** (tipo, línguas, fonte): uma opção por valor, com a recomendada em primeiro lugar e "(Recommended)" no fim do rótulo.
- `header` curto (até 12 caracteres): "Nome", "Tipo", "Pré-prod"…

## Regra dura

**Nunca inventar.** As sugestões são só opções. Sem resposta, o campo fica `_por definir_` e entra na lista "Por definir" do resumo.
