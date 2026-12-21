# Esquema do JSON da avaliação

O arquivo fica em `avaliacoes/<slug>.json`. Para gerar o esqueleto com todos os campos da ferramenta certa:

```bash
python3 scripts/perguntas.py <desenho> [--efeito adesao] [--d1 ..] [--d2 ..] --esqueleto avaliacoes/<slug>.json
```

`scripts/preparar.py` valida o arquivo e aplica os algoritmos. Exemplo completo: `avaliacoes/point-2018.json`.

## Campos de topo

| Campo | Obrigatório | Conteúdo |
|---|---|---|
| `slug` | sim | `<acronimo-ou-autor>-<ano>`, minúsculas, com hífens. Vira o nome da pasta das imagens do site (`assets/img/jc-slides/<slug>/`) e dos arquivos PDF e PPTX. |
| `preparado_em` | não | Data `dd/mm/aaaa`, na capa. |
| `revisado_por` | não | Nome de quem revisou. Só preencha se alguém de fato revisou; sem ele, a apresentação diz apenas "preparada com apoio de IA". |
| `artigo` | sim | Ver abaixo. |
| `desenho` | sim | `tipo` (um de `ecr`, `ecr_cluster`, `ecr_crossover`, `nrsi`, `coorte_exposicao`, `caso_controle`, `acuracia`, `revisao_sistematica`, `outro`), `descricao` e `justificativa`. |
| `ficha` | sim | `pergunta`, `populacao`, `intervencao` (ou `exposicao`; no QUADAS-3, o teste índice), `comparador` (no QUADAS-3, o padrão de referência), `desfechos`, `n`, `seguimento`, `local`, `financiamento`, `conflitos`. Vazios são omitidos na apresentação. |
| `avaliacao` | sim | Ver abaixo. |
| `estatistica` | sim | Ver `estatistica.md`. `revisao_metodos` e `leitura_clinica` são obrigatórios. |
| `discussao` | sim | Lista de 3 a 6 perguntas ou pontos para o Journal Club. |
| `conclusao` | não | Uma ou duas frases. |
| `referencias` | não | Referências extras, já formatadas (autor, título, revista, ano, doi, PMID). |

### `artigo`

- **Obrigatórios:** `titulo`, `autores`, `revista`, `ano` e `fonte_texto`. Em `fonte_texto`, diga de onde veio o texto completo: "PubMed Central PMC…" ou "PDF enviado pelo usuário".
- **Opcionais:**
  - `titulo_curto`: vai no rodapé, por exemplo "POINT · N Engl J Med 2018";
  - `doi`, `pmid`;
  - `fontes_extras`: registro, protocolo, suplemento.
- Se `revista` já contém o ano (por exemplo, "N Engl J Med 2018;379:215-25"), a apresentação não repete o ano.

## `avaliacao`

| Campo | Ferramentas | Conteúdo |
|---|---|---|
| `ferramenta` | todas | `rob2`, `robins-i-v2`, `robins-e`, `quadas-3`, `robis` ou `nenhuma`. Precisa ser a ferramenta do desenho. |
| `variante` | rob2 | `paralelo`, `cluster` ou `crossover`, conforme o desenho. |
| `efeito` | rob2 | `atribuicao` (padrão) ou `adesao`. |
| `d1`, `d2` | ROBINS | ROBINS-I: `d1` = `A` ou `B`. ROBINS-E: `d1` = `a` ou `b`; `d2` = `a`, `b` ou `c`. |
| `resultado_avaliado` | todas | O resultado numérico avaliado, com a estimativa. |
| `alvo` | ROBINS, QUADAS-3, ROBIS | Ensaio-alvo, ensaio de acurácia ideal ou pergunta-alvo. |
| `confundidores` | ROBINS | Lista. Obrigatória. |
| `triagem` | ROBINS | Respostas de B1 a B3 (ROBINS-I) ou de B1 a B4 (ROBINS-E). |
| `dominios` | todas | `{ "D1": {...}, "D2": {...} }`; ver abaixo. |
| `fase3` | robis | Respostas de A, B e C. |
| `geral` | todas | `justificativa` (obrigatória), `direcao`, `julgamento` (só para discordar do sugerido). |

### Cada domínio

```json
"D3": {
  "respostas": {
    "3.1": {"resposta": "PN", "evidencia": "“citação curta” ou motivo do NI", "fonte": "Resultados, Patients"}
  },
  "julgamento": "",
  "justificativa": "Por que este nível.",
  "direcao": "favorece a intervenção / incerta",
  "ameaca_conclusoes": "Não",
  "aplicabilidade": "L",
  "aplicabilidade_justificativa": "…"
}
```

- **`resposta`:** use só as opções da pergunta (ver `perguntas.py`). Pergunta condicional fora do caminho: deixe vazia ou use `NA`.
- **`evidencia`:** obrigatória em toda resposta diferente de NA. Pode ser:
  - uma citação literal **curta** do artigo, entre aspas, em inglês como no original, com até cerca de 30 palavras;
  - ou uma paráfrase objetiva;
  - no NI, o que falta no texto.
- **`fonte`:** seção, tabela ou figura do artigo; ou registro e protocolo.
- **`julgamento`:** deixe vazio para aceitar o algoritmo. Preencha só para discordar, e diga o motivo na `justificativa`. A apresentação mostra o que o algoritmo sugeriu.
- **Campos específicos:**
  - `ameaca_conclusoes`: só no ROBINS-E, obrigatório (Sim, Não ou Não sei);
  - `aplicabilidade` e `aplicabilidade_justificativa`: só no QUADAS-3, de D1 a D3, obrigatórios.

## Limites que `preparar.py` impõe

- O desenho determina a ferramenta e a variante.
- Toda resposta precisa ser válida para a pergunta, e o caminho do algoritmo precisa estar respondido.
- Todo domínio precisa de justificativa.
- **Julgamento geral:**
  - **RoB 2:** só pode subir de SC para H;
  - **ROBINS:** nunca melhor que o pior domínio;
  - **QUADAS-3:** regra fixa, sem sobrescrever.
- A saída `<slug>.pronta.json` é intermediária: gere-a no scratchpad e não faça commit dela.
