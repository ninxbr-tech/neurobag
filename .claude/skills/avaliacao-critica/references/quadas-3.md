# QUADAS-3: estudos de acurácia diagnóstica

- **Versão em uso:** v1.2. Substitui o QUADAS-2 (Whiting 2011, doi 10.7326/0003-4819-155-8-201110180-00009), que não usamos mais.
- **Citação:** Whiting PF et al. QUADAS-3: a revised tool for the quality assessment of diagnostic accuracy studies. Ann Intern Med 2026;179(4):548-555. doi:10.7326/ANNALS-25-02104 (PMID 41698208).
- **Documentos de apoio:**
  - explicação e elaboração: Davenport et al., doi:10.7326/ANNALS-25-04943 (PMID 41698205);
  - piloto: Tomlinson et al., J Clin Epidemiol 2025;188:111983, doi:10.1016/j.jclinepi.2025.111983.
- **Site:** https://www.bristol.ac.uk/population-health-sciences/projects/quadas/quadas-3/
- **Licença:** o documento oficial não declara licença. Por isso, `ferramentas.py` traz as perguntas **parafraseadas em inglês curto**, com rótulos em português da NeuroBag. Não copie o texto oficial longo para a apresentação.
- **Perguntas:** `python3 scripts/perguntas.py acuracia`.
- **Respostas:** Y, PY, PN, N, NI; NA só em 2.4 e 3.7, sobre limiar.
- **Níveis:** L (baixo), H (alto), II (informação insuficiente).

## Fases da ferramenta, adaptadas a um artigo só

O QUADAS-3 foi escrito para revisões sistemáticas: as fases 1 e 2 valem para a revisão inteira. No Journal Club, um artigo por vez:

1. **Pergunta de síntese** (fase 1): o uso pretendido do teste, isto é, população, teste índice, condição-alvo e papel do teste (triagem, substituição, complemento).
2. **Ensaio de acurácia ideal** (fase 2), em `avaliacao.alvo`. É a referência para julgar risco de viés e aplicabilidade: população de uso pretendido, inclusão consecutiva e prospectiva, teste e padrão feitos e lidos às cegas, intervalo curto, todos verificados pelo mesmo padrão.
3. **Fluxograma** (fase 3): use o diagrama do artigo para conferir perdas, exclusões e verificação parcial.
4. **Estimativa avaliada** (fase 4), em `avaliacao.resultado_avaliado`: normalmente o par sensibilidade e especificidade do teste índice, no limiar principal.
5. **Sinalizadoras e julgamento por domínio** (fase 5).
6. **Julgamento geral** (fase 6).

## Domínios

1. **Participantes:**
   - porta única (1.1);
   - inclusão prospectiva (1.2);
   - consecutiva ou aleatória (1.3);
   - representa a população de uso pretendido (1.4).
   - Desenhos de duas portas (casos graves contra controles sadios) costumam inflar a acurácia.
2. **Teste índice:**
   - feito e lido conforme as instruções (2.1);
   - leitura cega ao padrão (2.2);
   - com a informação disponível na prática (2.3);
   - limiar pré-especificado (2.4; NA se não há limiar).
3. **Condição-alvo:**
   - o padrão de referência classifica bem (3.1);
   - todos verificados (3.2), do mesmo modo (3.3);
   - o padrão não incorpora o teste índice (3.4);
   - padrão feito conforme as instruções (3.5) e lido às cegas (3.6);
   - limiar do padrão pré-especificado (3.7);
   - intervalo adequado entre os testes (3.8).
4. **Análise:**
   - todos incluídos (4.1);
   - faltantes e indeterminados bem tratados (4.2);
   - unidade de análise adequada (4.3);
   - sensibilidade e especificidade bem calculadas (4.4).

**Aplicabilidade** (D1 a D3, obrigatória no JSON: `aplicabilidade` = L, H ou II, mais `aplicabilidade_justificativa`): os participantes, o teste e a condição-alvo do estudo correspondem ao ensaio ideal?

## Regras de julgamento (texto do documento, resumido)

- **Por domínio:**
  - todas as sinalizadoras Y/PY → o risco **pode** ser julgado baixo;
  - qualquer N/PN sinaliza potencial de viés. O avaliador julga se o problema provavelmente influenciou as estimativas: o estudo ainda pode ter risco baixo mesmo com N;
  - II só quando faltam dados para julgar.
- **No script** (`sugestao_por_sinal`):
  - tudo Y/PY → sugere L;
  - NI sem N/PN → sugere II;
  - algum N/PN → **sem sugestão**: preencha `julgamento` (L ou H) e justifique.
- **Geral, regra fixa** (`quadas_geral`), que o script aplica sozinho e não aceita sobrescrever:
  - algum H → H;
  - todos L → L;
  - algum II sem H → II.
- **Aplicabilidade geral:** a mesma regra, aplicada aos domínios D1 a D3.

## Estatística típica

Em `estatistica.acuracia`, informe VP, FP, FN e VN do resultado avaliado e, se houver, `pre_teste` (prevalência do cenário clínico de interesse). O script calcula:
- Se, Sp, VPP e VPN com IC de Wilson;
- RV+ e RV− com IC (Simel 1991);
- a probabilidade pós-teste.

Se o artigo só traz Se e Sp, reconstrua a tabela 2×2 com os totais de doentes e não doentes e diga isso em `fonte`.
