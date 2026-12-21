# Identificar o desenho e escolher a ferramenta

Leia **Métodos** (desenho, alocação, seleção, mensuração) no texto completo, não no resumo. Na dúvida entre dois ramos, escolha o que descreve **como os grupos foram formados** e registre a dúvida em `desenho.justificativa`.

## Árvore de decisão

1. **O artigo combina resultados de vários estudos com busca sistemática?**
   - Sim → `revisao_sistematica` → **ROBIS 1.2**.
     - Metanálise sem busca sistemática (pooled analysis de ensaios escolhidos, metanálise de dados individuais de um consórcio) → `outro`. Explique na justificativa.
2. **O objetivo é medir o desempenho de um teste** (sensibilidade, especificidade, VPP, VPN, RV, AUC) contra um padrão de referência?
   - Sim → `acuracia` → **QUADAS-3 v1.2**. O QUADAS-3 substitui o QUADAS-2.
   - Estudos de prognóstico, de modelo preditivo ou de concordância entre avaliadores → `outro`.
3. **O pesquisador decidiu quem recebe cada intervenção, e a decisão foi aleatória?**
   - Aleatória, por indivíduo, em grupos paralelos → `ecr` → **RoB 2 paralelo** (22/08/2019).
   - Aleatória por grupo (hospital, escola, comunidade) → `ecr_cluster` → **RoB 2 cluster** (18/03/2021).
   - Cada participante recebe as intervenções em sequência aleatória → `ecr_crossover` → **RoB 2 crossover** (18/03/2021).
   - Não inferioridade, fatorial ou adaptativo: continua sendo ECR, com a variante pela unidade de alocação.
   - Alocação **quase aleatória** (data de nascimento, prontuário par ou ímpar, dia da semana) **não** é randomização → passo 4.
4. **Compara intervenções sem randomização, acompanhando os participantes ao longo do tempo** (coorte prospectiva ou retrospectiva, "antes e depois" com grupo controle, registro, ensaio não randomizado)?
   - Sim → `nrsi` → **ROBINS-I V2** (20/11/2025, rascunho).
   - O documento oficial da V2 descreve a ferramenta para estudos de seguimento (coorte).
5. **Mede o efeito de uma exposição que o pesquisador não atribui** (fator ambiental, ocupacional, comportamental, biomarcador, doença prévia) **numa coorte**?
   - Sim → `coorte_exposicao` → **ROBINS-E** (24/03/2024).
6. **Caso-controle?** → `caso_controle` → **nenhuma ferramenta**.
   - O ROBINS-E atual "is designed for cohort studies" e prevê estender-se a caso-controle, mas essa variante ainda não existe.
   - A apresentação explica isso e traz só a ficha, a estatística e a discussão.
7. **Outros desenhos** → `outro` → nenhuma ferramenta de risco de viés:
   - transversal;
   - série de casos;
   - relato de caso;
   - braço único sem controle;
   - estudo de prognóstico;
   - estudo qualitativo;
   - avaliação econômica;
   - diretriz;
   - revisão narrativa.

## Variantes e escolhas dentro da ferramenta

- **RoB 2, efeito de interesse:**
  - `efeito: "atribuicao"` (ITT, padrão). Use quando a pergunta é "qual o efeito de ser alocado para a intervenção", o que vale para quase todo Journal Club.
  - `efeito: "adesao"` (por protocolo). Use quando o resultado avaliado é explicitamente o efeito de receber e aderir à intervenção.
- **ROBINS-I V2, domínio 1 (confusão):**
  - variante **A** (`d1: "A"`): o efeito de interesse é o de iniciar a intervenção (análogo à ITT);
  - variante **B** (`d1: "B"`): o efeito de iniciar e aderir (por protocolo), quando a análise lida com confusão tempo-dependente.
- **ROBINS-E**, variantes segundo as perguntas C5 a C8 da parte C do documento oficial, sobre como a exposição entrou na análise:
  - **Perguntas:**
    - **C5:** medidas repetidas da exposição, ao longo do tempo, contribuíram para a análise?
    - **C6:** se sim, foram resumidas num único valor por participante (média, acumulado, pico)?
    - **C7:** se não, o tempo de seguimento foi dividido segundo a exposição?
    - **C8:** se sim, as mudanças de exposição se relacionam com fatores prognósticos do desfecho?
  - **D1:**
    - **(a)** se N/PN em C5, Y/PY em C6 ou N/PN em C7 (só confusão de base);
    - **(b)** se Y/PY em C7 e em C8 (confusão tempo-dependente).
    - Y/PY em C7 com N/PN em C8 também fica em (a): o guia diz que, nesse caso, basta controlar a confusão de base.
  - **D2:**
    - **(a)** se N/PN em C5 (medida única);
    - **(b)** se Y/PY em C5 e em C6 (valor único derivado de medidas repetidas);
    - **(c)** se Y/PY em C5, N/PN em C6 e Y/PY em C7 (seguimento dividido pela exposição).
  - Registre as respostas de C5 a C8 em `desenho.justificativa`.

## Um resultado por avaliação

As ferramentas avaliam **um resultado numérico**, não o estudo inteiro.
- **Padrão:** o desfecho primário, na análise principal (em ECR, a análise ITT).
- **Se o Journal Club discute sobretudo outro resultado** (por exemplo, a segurança), avalie esse resultado e diga isso em `avaliacao.resultado_avaliado`.
- **Vários resultados importantes com riscos diferentes** (por exemplo, desfecho objetivo e subjetivo num ensaio aberto) pedem avaliações separadas: um JSON por resultado, com slugs diferentes.
