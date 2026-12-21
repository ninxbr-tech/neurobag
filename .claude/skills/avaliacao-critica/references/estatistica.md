# Análise estatística

O objetivo é **conferir** o que o artigo publicou e traduzir para a clínica, não refazer o estudo. `scripts/estatistica.py` usa só a biblioteca padrão do Python, e os testes em `test_estatistica.py` conferem valores de referência publicados.

## Entrada (`estatistica` no JSON)

```json
"estatistica": {
  "binarios": [
    {"nome": "Desfecho primário", "fonte": "Tabela 2",
     "eventos_int": 121, "n_int": 2432, "eventos_ctrl": 160, "n_ctrl": 2449,
     "desfecho_ruim": true, "ensaio_randomizado": true, "mcid": 0.02,
     "publicado": {"medida": "HR", "estimativa": 0.75, "ic_inf": 0.59, "ic_sup": 0.95, "p": 0.02}}
  ],
  "estimativas": [
    {"nome": "Mortalidade ajustada", "medida": "HR", "estimativa": 0.8, "ic_inf": 0.7, "ic_sup": 0.92, "p": 0.002,
     "s_controle": 0.85}
  ],
  "continuos": [
    {"nome": "mRS", "media_int": 2.1, "dp_int": 1.4, "n_int": 200, "media_ctrl": 2.6, "dp_ctrl": 1.5, "n_ctrl": 198,
     "mcid": 0.5, "sinal_beneficio": -1}
  ],
  "acuracia": [{"nome": "Teste X", "vp": 90, "fp": 20, "fn": 10, "vn": 180, "pre_teste": 0.2}],
  "metanalise": [{"nome": "Desfecho", "medida": "RR", "estudos": [
    {"nome": "Estudo A", "eventos_int": 10, "n_int": 100, "eventos_ctrl": 20, "n_ctrl": 100},
    {"nome": "Estudo B", "estimativa": 0.7, "ic_inf": 0.5, "ic_sup": 0.98}]}],
  "e_value": [{"nome": "Exposição X", "medida": "HR", "estimativa": 1.8, "ic_inf": 1.2, "ic_sup": 2.7, "desfecho_raro": true}],
  "forest_rotulos": {"esquerda": "← menos eventos com X", "direita": "mais eventos com X →"},
  "revisao_metodos": [{"item": "Cálculo amostral", "status": "ok", "comentario": "…"}],
  "leitura_clinica": "…"
}
```

**Campos com convenção própria:**
- `desfecho_ruim`: padrão `true`. A diferença de risco é a da intervenção menos a do controle.
- `mcid`: na escala da diferença, com o benefício positivo. Em binários, é uma proporção: 0,02 = 2 p.p.
- `sinal_beneficio = -1`: use quando um valor menor é melhor, como no mRS.
- `s_controle`: a sobrevida livre de evento no controle, no tempo de interesse. Ative o NNT para HR.

## O que é calculado e de onde vem cada método

| Saída | Método | Referência |
|---|---|---|
| Risco por grupo com IC | Wilson | Newcombe 1998, Stat Med 17:857 (PMID 9595616) |
| Diferença de risco com IC | Newcombe, método 10 (Wilson híbrido) | Newcombe 1998, Stat Med 17:873 (PMID 9595617) |
| RR e OR com IC | Log, com correção de 0,5 se houver célula zero | — |
| NNT ou NNH com IC; IC que cruza zero vira "NNT x a ∞ a NNH y" | Inverso da diferença de risco | Altman 1998, BMJ 317:1309 (PMID 9804726) |
| NNT a partir de HR | 1 / (S_c(t)^HR − S_c(t)) | Altman & Andersen 1999, BMJ 319:1492 (PMID 10582940) |
| Teste exato de Fisher (bicaudal) e índice de fragilidade | Troca eventos no grupo com menos eventos até p ≥ 0,05 | Walsh 2014, J Clin Epidemiol 67:622 (PMID 24508144) |
| p a partir do IC; coerência entre IC e p | Erro padrão pela largura do IC | Altman & Bland 2011, BMJ 343:d2304 (PMID 22803193) e d2090 (PMID 21824904) |
| Diferença de médias (Welch) | t de Welch–Satterthwaite | — |
| Se, Sp, VPP e VPN com IC; RV+ e RV− com IC; pós-teste | Wilson; log da RV | Simel 1991, J Clin Epidemiol 44:763 (PMID 1941027) |
| Metanálise: fixo, aleatório, Q, I², τ², intervalo de predição | DerSimonian-Laird; predição com t(k−2) | DerSimonian & Laird 1986 (PMID 3802833); Higgins 2003 (PMID 12958120); Higgins, Thompson & Spiegelhalter 2009 (PMID 19381330) |
| E-value | RR; OR e HR convertidos quando o desfecho é comum | VanderWeele & Ding 2017, Ann Intern Med 167:268 (PMID 28693043) |

**Alertas automáticos:**
- o p publicado e o IC discordam sobre a significância;
- o p recalculado difere do publicado em mais de uma ordem de grandeza;
- o IC é assimétrico em relação à estimativa, o que sugere outro método ou erro de transcrição;
- a estimativa recalculada difere da publicada em mais de 5%, quando a medida é a mesma. Explique a diferença: ajuste, outro modelo ou outro denominador.

## Revisão dos métodos (`revisao_metodos`)

Cada item leva um `status`: `ok`, `atencao`, `problema`, `sem_informacao` ou `nao_se_aplica`.
- **Quantidade:** escolha de 6 a 8 itens relevantes; a apresentação põe 8 por slide.
- **Comentário:** use dados do artigo, com até cerca de 160 caracteres por item.
- **Itens que valem conferir:**
  - **Cálculo amostral:** efeito suposto, risco no controle, poder; o risco observado ficou próximo do suposto?
  - **Desfecho primário e registro:** é igual ao registrado? Houve troca?
  - **Interinas e interrupção precoce:** regra de parada. Ensaios interrompidos por benefício tendem a superestimar o efeito, sobretudo com menos de 500 eventos (Bassler 2010, JAMA 303:1180, doi:10.1001/jama.2010.310, PMID 20332404).
  - **Multiplicidade:** secundários, subgrupos e várias doses.
  - **Pressupostos do modelo:** riscos proporcionais; linearidade.
  - **Dados faltantes:** quanto falta, como foi tratado, análise de sensibilidade.
  - **ITT e por protocolo; não inferioridade:** a margem é justificada? As duas análises concordam?
  - **Subgrupos:** pré-especificados? Testados por interação? Plausíveis?
  - **Ajuste e confusão** (observacionais): método, confundidores, E-value.
  - **Acurácia:** espectro, verificação parcial, limiar escolhido a posteriori.
  - **Metanálise:** modelo, heterogeneidade, viés de publicação, estudos pequenos.

## Leitura clínica (`leitura_clinica`)

Um parágrafo: efeito absoluto (NNT ou NNH com o horizonte de tempo), comparação com a diferença clinicamente importante quando houver, balanço entre benefício e dano, e para quem o resultado vale.
- **Na ficha:** sem jargão estatístico.
- **Nos números:** sempre com IC.
