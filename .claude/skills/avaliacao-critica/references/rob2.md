# RoB 2 — ensaios randomizados

- **Ferramenta:** Revised Cochrane risk-of-bias tool for randomized trials.
- **Versões em uso:**
  - **grupos paralelos:** guia de 22/08/2019;
  - **cluster:** RoB 2 CRT, 18/03/2021;
  - **crossover:** 18/03/2021.
- **Licença:** CC BY-NC-ND 4.0. O texto oficial das perguntas aparece sem alteração em `scripts/ferramentas.py`. Os rótulos em português são da NeuroBag e não traduzem as perguntas.
- **Citação:** Sterne JAC et al. RoB 2: a revised tool for assessing risk of bias in randomised trials. BMJ 2019;366:l4898. doi:10.1136/bmj.l4898 (PMID 31462531).
- **Site:** https://www.riskofbias.info/welcome/rob-2-0-tool
- **Perguntas da variante:** `python3 scripts/perguntas.py ecr|ecr_cluster|ecr_crossover [--efeito adesao]`.
- **Respostas:** Y, PY, PN, N, NI; NA só nas perguntas condicionais.
- **Níveis:** L (baixo), SC (algumas preocupações), H (alto).

## Como responder (resumo dos guias oficiais)

**D1 · Randomização**
- **1.1 Sequência aleatória:**
  - aceite números gerados por computador, tabela de números aleatórios, sorteio ou moeda;
  - "randomized" sem detalhes é PY quando 1.2 for Y/PY.
- **1.2 Sigilo da alocação:**
  - aceite sistema central por telefone ou web, farmácia independente, ou envelopes numerados, opacos e lacrados;
  - sem informação → NI.
- **1.3 Diferenças de base:** só Y/PY se forem maiores que o acaso explica, ou se houver sinal de manipulação (muitos mais num grupo, desequilíbrios em vários fatores prognósticos).

**D2 · Desvios (efeito de atribuição, padrão)**
- **2.1 e 2.2:** cegamento de participantes e de quem aplica a intervenção. Placebo idêntico → N.
- **2.3:** só desvios **causados pelo contexto do ensaio**, isto é, que não aconteceriam na prática. Mudanças que fazem parte do cuidado usual não contam.
- **2.6, análise adequada:**
  - ITT e mITT (excluindo só quem não tem o desfecho) → Y;
  - per-protocol ingênua, as-treated ou exclusão de elegíveis após a randomização → N.
- **2.7:** pode haver impacto substancial mesmo com menos de 5% mal analisados, se o desfecho for raro.

**D2 · Desvios (efeito de adesão)**
- Use quando o resultado avaliado é o efeito de receber a intervenção conforme o protocolo.
- Perguntas sobre cointervenções desequilibradas (2.3), falhas de implementação (2.4) e não adesão (2.5) que possam afetar o desfecho.
- 2.6 pergunta se a análise estimou bem o efeito de aderir.

**D3 · Dados faltantes do desfecho**
- **3.1 "Nearly all":** o número de faltantes é tão pequeno que nenhum valor possível mudaria o efeito de forma importante.
  - Desfecho contínuo: dados de 95% dos participantes "will often be sufficient".
  - Desfecho binário: compare com o risco do evento. Se os eventos superam em muito os faltantes, o viés é pequeno.
  - Dado imputado conta como faltante.
  - NI só se o artigo não informa quantos faltam, o que costuma levar a H.
- **3.2:** evidência de que a falta não enviesou, por métodos que corrigem o viés ou por análise de sensibilidade com suposições plausíveis. Imputação simples (LOCF) não serve.
- **3.3 e 3.4:** a falta depende do valor verdadeiro?
  - Proporções e motivos semelhantes entre os grupos tornam a dependência menos provável (3.4 PN).
  - Motivos ligados ao desfecho, como abandono por efeito adverso ou por piora, tornam-na mais provável.

**D4 · Mensuração do desfecho**
- **4.1:** o método é inadequado? Por exemplo, um instrumento não validado, ou incapaz de detectar o efeito.
- **4.2:** a medida pode ter diferido entre os grupos (frequência, intensidade de busca)?
- **4.3:** o avaliador sabia o grupo? Num desfecho relatado pelo paciente, o avaliador é o próprio paciente.
- **4.4 e 4.5:** desfechos "duros" (morte por qualquer causa) raramente são influenciados; desfechos subjetivos, muitas vezes.

**D5 · Seleção do resultado relatado**
- **5.1:** plano pré-especificado. Fontes: protocolo, plano estatístico ou registro **anteriores** aos dados não cegos.
- **5.2:** o resultado pode ter sido escolhido entre várias medidas do desfecho (escalas, definições, tempos)?
- **5.3:** o resultado pode ter sido escolhido entre várias análises (ajustes, transformações, subconjuntos)?
- Compare com o registro (ClinicalTrials.gov, ISRCTN etc.) e cite-o em `fonte`.

## Algoritmos (implementados em `scripts/algoritmos.py`)

O script calcula o julgamento sugerido. Você só preenche `julgamento` para discordar, com justificativa. Resumo das figuras oficiais:

- **D1:**
  - 1.2 N/PN → H.
  - 1.2 NI → 1.3: Y/PY → H; senão SC.
  - 1.2 Y/PY:
    - 1.1 N/PN → SC;
    - senão 1.3: Y/PY → SC; senão L.
- **D2, efeito de atribuição:**
  - Parte 1:
    - 2.1 e 2.2 N/PN → L;
    - senão 2.3:
      - N/PN → L;
      - NI → SC;
      - Y/PY → 2.4: N/PN → SC; senão 2.5: Y/PY → SC, senão H.
  - Parte 2:
    - 2.6 Y/PY → L;
    - senão 2.7: N/PN → SC; senão H.
  - Domínio:
    - L se as duas partes forem L;
    - H se alguma for H;
    - senão SC.
- **D2, efeito de adesão:**
  - Entrada:
    - 2.1 e 2.2 N/PN → 2.4/2.5;
    - senão 2.3:
      - NA/Y/PY → 2.4/2.5;
      - N/PN/NI → 2.6.
  - 2.4 e 2.5 NA/N/PN → L; senão 2.6.
  - 2.6: Y/PY → SC; senão H.
- **D3:**
  - 3.1 Y/PY → L.
  - Senão 3.2:
    - Y/PY → L;
    - senão 3.3:
      - N/PN → L;
      - senão 3.4: N/PN → SC; senão H.
- **D4:**
  - 4.1 ou 4.2 Y/PY → H.
  - 4.2 N/PN: 4.3 N/PN → L; senão 4.4:
    - N/PN → L;
    - senão 4.5: N/PN → SC; senão H.
  - 4.2 NI: o mesmo caminho, trocando cada L por SC.
- **D5:**
  - 5.2 ou 5.3 Y/PY → H.
  - Algum NI → SC.
  - Ambas N/PN → 5.1: Y/PY → L; senão SC.
- **Geral:**
  - todos L → L;
  - algum H → H;
  - senão SC.
  - O avaliador só pode subir de SC para H, quando várias preocupações somadas reduzem a confiança. `preparar.py` recusa qualquer outra mudança.

**Diferenças do cluster:**
- **D1b**, recrutamento após a randomização dos clusters: 1b.1 Y/PY → L; senão 1b.2 e 1b.3.
- **D2:** começa por 2.1a e 2.1b.
- **D3:** 3.1a e 3.1b.
- **D4:** 4.3a antes de 4.3b.

**Diferenças do crossover:**
- **Domínio S:** período e efeito residual. S.3 N/PN → H; NI → SC; Y/PY → S.1 e S.2.
- **D5:** tem 5.4, uma terceira forma de seleção.
