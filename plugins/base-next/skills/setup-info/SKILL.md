---
name: setup-info
description: Usar quando o utilizador quer começar um projeto de cliente novo a partir da base-next, recolher, preencher ou retomar a informação do cliente, ou fala na "paragem 0", em "informação do cliente" ou no ficheiro info.md.
---

# Paragem 0: informação do cliente

Resultado: um ficheiro `<slug>.info.md` com toda a informação do cliente recolhida nas rondas. Dentro de um projeto grava em `src/clients/<slug>.info.md`; fora, em `./<slug>.info.md`.

Esta skill pergunta; a paragem seguinte só aplica no projeto, sem perguntar. Por isso o info.md tem duas partes:

- **Para aplicar no projeto:** nome, nome curto, origem, User-Agent, línguas, pré-produção, API, links e selo de acessibilidade. A paragem seguinte grava-os nos `.env`, no README, no `site.webmanifest` e no `footerConfig.ts`, e apaga cada linha que gravou; os `_por definir_` ficam até terem resposta. A regra completa está no formato, em `references/resumo.md`.
- **O resto:** tipo do site, API temporária, secções e module codes, contactos e notas. Não existe em mais nenhum sítio do projeto e fica no info.md.

## Contexto desta skill

Cada ficheiro lê-se só no passo que o pede. Os caminhos são relativos à pasta desta skill.

| Ficheiro | O que tem | Quando ler |
| --- | --- | --- |
| `references/rondas.md` | As perguntas das 6 rondas e os grupos de secções | Passo 3 |
| `references/valores.md` | Para onde vai cada valor, como escrevê-lo e a checklist final | Passo 4 |
| `references/resumo.md` | O formato exato do ficheiro `.info.md` | Passo 4 |

## Onde gravar

- Se a pasta atual se chama `base-next`, ou está dentro de uma pasta com esse nome, não gravas nada: é o template de todos os clientes, e o que lá ficar passa para todos os projetos novos. Não faças nenhuma pergunta: diz para abrir o Claude Code na pasta do projeto do cliente (se o clone ainda se chama `base-next`, muda-lhe o nome) ou numa pasta fora da base.
- A pasta atual é um projeto quando tem `src/clients/`.
- Dentro de um projeto, se já existe um `src/clients/*.info.md`, atualiza esse ficheiro, com o nome que já tem. Se houver mais de um, pergunta qual é deste cliente com `AskUserQuestion`. Se não existe nenhum, grava em `src/clients/<slug>.info.md`, com `<slug>` = nome da pasta do projeto.
- Fora de um projeto: `./<slug>.info.md`, com `<slug>` = nome curto em minúsculas, sem acentos e com hífens no lugar dos espaços.
- Nunca dentro da pasta da skill: a pasta do plugin é substituída a cada atualização e o ficheiro perde-se.

## Fluxo

1. **Entra em modo plano** com a ferramenta `EnterPlanMode`, antes da primeira pergunta. Se já estiveres em modo plano, segue. Até o plano ser aprovado não se grava nada: as respostas ficam na conversa.
2. **Info existente?**
   - Dentro de um projeto, lê `src/clients/*.info.md`, se existir. Se não existir, pergunta com `AskUserQuestion` se já há um `.info.md` gravado fora do projeto numa sessão anterior ("Não, começar do zero" · "Sim (escreve o caminho em Other)"). Se houver, lê-o.
   - Fora de um projeto, lê o `.info.md` que o utilizador indicar.
   - Nas rondas, pergunta só o que está `_por definir_` ou falha a checklist de `references/valores.md`.
   - Valores já aplicados: a paragem seguinte apaga de "Para aplicar no projeto" cada valor que grava no projeto e, quando já não sobra nenhuma linha, nem `_por definir_`, deixa na secção só a linha `Aplicado no projeto: <AAAA-MM-DD>`. Um valor que já não está na secção foi aplicado: não o voltes a perguntar nem o ponhas outra vez no ficheiro, nem como `_por definir_`. A linha `Aplicado no projeto` fica como está.
   - Se o ficheiro não tem a secção "Para aplicar no projeto", é de uma versão antiga da skill: pergunta todos os valores dessa secção e acrescenta-a.
   - Ficheiros de antes da pergunta do selo: se "Para aplicar no projeto" ainda tem todas as outras linhas e não tem a do selo, pergunta só o selo e acrescenta a linha.
3. **Lê `references/rondas.md`** e faz as rondas por ordem, cada uma numa única chamada a `AskUserQuestion`. Salta as perguntas que já têm resposta.
4. **Lê `references/valores.md` e `references/resumo.md`.** Monta o ficheiro e passa a checklist. Se alguma linha falhar, pergunta só esses campos com `AskUserQuestion`, ainda em modo plano, e passa a checklist outra vez. Quando passar, apresenta o plano com `ExitPlanMode`, com o caminho do ficheiro e o conteúdo completo. Se o ficheiro veio de fora do projeto, o plano diz que passa para `src/clients/` e que o de fora é apagado.
5. **Depois de aprovado:**
   1. Grava o ficheiro no caminho de "Onde gravar". Se veio de fora do projeto, grava-o em `src/clients/` com o mesmo nome e só depois apaga o de fora.
   2. Se gravou fora de um projeto, avisa: quando o projeto existir, corre a skill dentro dele e indica este ficheiro, para passar para `src/clients/`.

## Como perguntar

- `AskUserQuestion` aceita até 4 perguntas por chamada e 2 a 4 opções por pergunta. O utilizador tem sempre "Other" para escrever à mão.
- **Campos de texto** (nomes, URLs, códigos, contactos): as opções são sugestões tiradas das respostas anteriores ou do contexto, mais "Ainda não sei (fica por definir)". O valor certo escreve-se em "Other". Sem nada para sugerir, usa "Ainda não sei (fica por definir)" e "Nome provisório para testes".
- **Escolhas fechadas** (tipo, origem, línguas, API temporária, selo): uma opção por valor, com a recomendada, se houver, em primeiro lugar e "(Recommended)" no fim do rótulo.
- `header` curto (até 12 caracteres): "Nome", "Tipo", "Pré-prod"…

## Regras duras

- **Nunca inventar.** As sugestões são só opções. Sem resposta, o campo fica `_por definir_`.
- **Tudo o que a paragem seguinte aplica está em "Para aplicar no projeto".** Ela não pergunta nada: o que não estiver lá não chega ao projeto.
- **O resto do info.md só tem o que não existe noutro sítio do projeto.**
