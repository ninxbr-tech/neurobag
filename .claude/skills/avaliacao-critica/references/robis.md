# ROBIS: revisões sistemáticas e metanálises

- **Versão em uso:** 1.2.
- **Citação:** Whiting P et al. ROBIS: a new tool to assess risk of bias in systematic reviews was developed. J Clin Epidemiol 2016;69:225-34. doi:10.1016/j.jclinepi.2015.06.005 (PMID 26092286).
- **Site:** https://www.bristol.ac.uk/population-health-sciences/projects/robis/
- **Licença:** o documento não declara licença. As perguntas aparecem **parafraseadas** em `ferramentas.py`, com rótulos da NeuroBag.
- **Perguntas:** `python3 scripts/perguntas.py revisao_sistematica`.
- **Respostas:** Y, PY, PN, N, NI.
- **Níveis:** L (baixo), H (alto), U (incerto).

## Fases

1. **Relevância** (opcional): a pergunta da revisão corresponde à do Journal Club? Registre em `avaliacao.alvo` a pergunta-alvo (PICO, ou o equivalente de acurácia ou prognóstico).
2. **Preocupações por domínio** (L, H ou U):
   1. **Critérios de elegibilidade:**
      - definidos antes, com protocolo ou registro PROSPERO (1.1);
      - adequados à pergunta (1.2) e sem ambiguidade (1.3);
      - restrições justificadas por características dos estudos (1.4) e por fonte de informação (1.5).
   2. **Identificação e seleção:**
      - bases suficientes (2.1);
      - buscas além das bases (2.2);
      - estratégia sensível (2.3);
      - restrições de data, formato e idioma adequadas (2.4);
      - seleção em duplicidade (2.5).
   3. **Coleta e avaliação:**
      - extração em duplicidade (3.1);
      - características suficientes (3.2);
      - todos os resultados relevantes (3.3);
      - risco de viés avaliado com ferramenta adequada (3.4), em duplicidade (3.5).
   4. **Síntese e achados:**
      - incluiu todos os estudos (4.1);
      - análises previstas relatadas (4.2);
      - síntese adequada à semelhança dos estudos (4.3);
      - heterogeneidade tratada (4.4);
      - robustez com funil e análises de sensibilidade (4.5);
      - vieses dos estudos primários considerados (4.6).
3. **Risco de viés da revisão:**
   - **A:** a interpretação considera as preocupações de 1 a 4?
   - **B:** a relevância dos estudos incluídos foi considerada?
   - **C:** os autores evitaram dar ênfase só à significância estatística?
   - O risco é baixo quando as preocupações foram tratadas na interpretação e as conclusões se apoiam na evidência.

## Como o script trata

- **Domínios** (`sugestao_por_sinal`):
  - tudo Y/PY → sugere L;
  - NI sem N/PN → sugere U;
  - algum N/PN → sem sugestão: preencha `julgamento` (L, H ou U) e justifique.
- **Fase 3** (`robis_geral_sugerido`):
  - só sugere L quando os quatro domínios são L e A, B e C são Y/PY;
  - nos demais casos, o avaliador escolhe o julgamento geral e o justifica.
- **Na apresentação:** a fase 3 tem slide próprio, antes do semáforo.

## Estatística típica

Em `estatistica.metanalise`, informe os estudos da metanálise principal, com dados 2×2 ou com estimativa e IC. O script refaz efeitos fixos e aleatórios (DerSimonian-Laird) e calcula I², τ², Q e o intervalo de predição (k ≥ 3).

Diferenças grandes em relação ao publicado costumam ter estas causas:
- outro estimador (REML, Hartung-Knapp);
- outra medida;
- inclusão de estudos diferentes.

Registre a causa provável.
