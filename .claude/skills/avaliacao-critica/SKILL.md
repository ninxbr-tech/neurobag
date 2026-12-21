---
name: avaliacao-critica
description: Avaliação crítica de artigos científicos para o Journal Club da NeuroBag. Identifica o desenho do estudo, aplica a ferramenta oficial de risco de viés adequada (RoB 2 para ensaios randomizados paralelos, cluster ou crossover; ROBINS-I V2 para estudos não randomizados de intervenção; ROBINS-E para coortes de exposição; QUADAS-3 para acurácia diagnóstica; ROBIS para revisões sistemáticas), calcula os julgamentos pelos algoritmos oficiais, faz a análise estatística dos resultados (recálculo, NNT, fragilidade, coerência IC/p, metanálise, E-value), gera uma apresentação PDF 16:9 com o design do site e a publica no card do artigo no Journal Club. Use quando pedirem para avaliar um artigo, analisar risco de viés, fazer a avaliação crítica, a leitura crítica ou o PDF de um artigo do Journal Club, ou para aplicar RoB 2, ROBINS, QUADAS ou ROBIS.
---

# Avaliação crítica para o Journal Club

Gera `assets/pdf/journal-club/<slug>.pdf` e o liga ao artigo em `_data/journal_club.yml`. O card do site (`_includes/jc-card.html`) mostra o botão "Avaliação crítica (PDF)" quando o arquivo existe.

Neste arquivo, `S` é `.claude/skills/avaliacao-critica`. Os comandos rodam a partir da raiz do repositório.

## Regras que não mudam

- **Texto completo obrigatório.**
  - Fontes válidas: o PubMed Central (`get_full_text_article`) ou um PDF enviado pelo usuário.
  - Sem um deles, **pare e peça o PDF**. Não avalie pelo resumo.
- **Julgamentos pelos algoritmos, nunca de cabeça.**
  - Você responde às perguntas sinalizadoras, com evidência; `S/scripts/preparar.py` calcula o julgamento de cada domínio e o geral.
  - Para discordar, preencha `julgamento` e justifique; o PDF mostra o que o algoritmo sugeriu.
- **Toda resposta tem evidência:** citação curta do artigo, com até cerca de 30 palavras, mais a seção, tabela ou registro. Se não há informação, responda NI e diga o que falta.
- **Nada inventado.**
  - Números saem do artigo, do suplemento ou do registro, com a fonte.
  - Se um dado não existe, omita o cálculo; não estime.
- **Licenças:**
  - RoB 2, ROBINS-I V2 e ROBINS-E são CC BY-NC-ND 4.0. O PDF mostra só o número da pergunta e um rótulo curto da NeuroBag, nunca uma tradução do texto oficial.
  - QUADAS-3 e ROBIS não declaram licença: perguntas parafraseadas.
- **Aviso de IA:** o PDF sempre diz que foi preparado com apoio de IA. Só preencha `revisado_por` se uma pessoa de fato revisou.
- **Atribuição:** ao usar o PubMed, diga isso na resposta ao usuário e inclua os DOIs como links.

## Fluxo

### 1. Identificar o artigo

Use o PMID, o DOI ou o título. Procure-o no Journal Club:

```bash
grep -n -B3 -A8 "pubmed: <PMID>" _data/journal_club.yml
```

- Se não estiver lá, a avaliação pode ser feita, mas a publicação no card exige primeiro incluir o artigo no YAML. Pergunte ao usuário.
- Use os metadados do PubMed (`get_article_metadata`) para autores, revista, volume, páginas e DOI.

### 2. Obter o texto completo

- **PMC disponível:** converta o PMID com `convert_article_ids` e baixe com `get_full_text_article`.
- **Fora do PMC:** peça o PDF ao usuário. Se ele enviar, leia o PDF inteiro.
- **Ensaios:** consulte o registro (`mcp__Clinical_Trials__get_trial_details` para NCT) e compare o desfecho primário registrado com o publicado. Isso alimenta o domínio de seleção do resultado e a revisão dos métodos.
- Registre as fontes em `artigo.fonte_texto` e `artigo.fontes_extras`.

### 3. Classificar o desenho

Siga a árvore de `references/desenhos.md`. Ela decide a ferramenta e a variante:

| Desenho | Ferramenta |
|---|---|
| `ecr`, `ecr_cluster`, `ecr_crossover` | RoB 2 (paralelo, cluster, crossover) |
| `nrsi` | ROBINS-I V2 (rascunho de 20/11/2025) |
| `coorte_exposicao` | ROBINS-E (24/03/2024) |
| `acuracia` | QUADAS-3 v1.2 |
| `revisao_sistematica` | ROBIS 1.2 |
| `caso_controle`, `outro` | nenhuma: só ficha, estatística e discussão |

Leia também a referência da ferramenta: `references/rob2.md`, `robins-i-v2.md`, `robins-e.md`, `quadas-3.md` ou `robis.md`.

### 4. Criar o JSON a partir do esqueleto

```bash
python3 S/scripts/perguntas.py <desenho> [--efeito adesao] [--d1 A|B|a|b] [--d2 a|b|c]
python3 S/scripts/perguntas.py <desenho> ... --esqueleto S/avaliacoes/<slug>.json
```

- O primeiro comando lista as perguntas oficiais, com opções e rótulos; o segundo grava o esqueleto.
- Os campos estão em `references/esquema.md`. Exemplo completo: `S/avaliacoes/point-2018.json`.
- Defina o **resultado avaliado**: em ECR, o desfecho primário com efeito de atribuição (ITT), salvo motivo.
- Nos ROBINS, defina o ensaio-alvo e a lista de confundidores **antes** de ler os resultados.

### 5. Responder às perguntas sinalizadoras

- Use só as opções de cada pergunta.
- Perguntas condicionais fora do caminho ficam vazias ou NA.
- Deixe `julgamento` vazio para aceitar o algoritmo.
- Escreva uma `justificativa` curta por domínio, mais `direcao` quando der para prever.
- **ROBINS-E:** preencha `ameaca_conclusoes` em cada domínio.
- **QUADAS-3:** preencha `aplicabilidade` em D1 a D3.

### 6. Análise estatística

Siga `references/estatistica.md`.

**Extração:** os números brutos por grupo e o resultado publicado (estimativa, IC e p), cada um com a fonte. Use o bloco que couber:
- `binarios`;
- `estimativas`, para HR ou OR ajustados;
- `continuos`;
- `acuracia`;
- `metanalise`;
- `e_value`, para observacionais.

**Revisão dos métodos:** de 6 a 8 itens em `revisao_metodos`.

**Textos:** `leitura_clinica`, de 3 a 6 itens em `discussao` e uma `conclusao`.

### 7. Validar e calcular

```bash
python3 S/scripts/preparar.py S/avaliacoes/<slug>.json -o <scratchpad>/<slug>.pronta.json
```

- Corrija cada erro listado e rode de novo.
- Confira os julgamentos impressos (sugerido e final). Se um resultado parecer errado, reveja as **respostas** com a evidência; não force o julgamento.

### 8. Gerar e conferir o PDF

```bash
node S/scripts/gerar_pdf.js <scratchpad>/<slug>.pronta.json <scratchpad>/<slug>.pdf --html <scratchpad>/<slug>.html
pdftoppm -r 72 -png <scratchpad>/<slug>.pdf <scratchpad>/pg
pdffonts <scratchpad>/<slug>.pdf
```

- **Transbordamento:** o gerador redistribui as perguntas entre slides e sai com código 3 se algum texto ainda transbordar. Nesse caso, encurte as evidências ou justificativas daquele slide.
- **Imagens:** abra as páginas geradas e confira que nada está cortado e que os números batem com o JSON.
- **Fontes:** `pdffonts` deve listar a Inter embutida.

### 9. Publicar

```bash
cp <scratchpad>/<slug>.pdf assets/pdf/journal-club/<slug>.pdf
python3 S/scripts/vincular.py --pmid <PMID> --arquivo <slug>.pdf     # ou --doi
LC_ALL=C.UTF-8 bundle exec jekyll build -q
git add assets/pdf/journal-club/<slug>.pdf _data/journal_club.yml S/avaliacoes/<slug>.json
git commit -m "Journal Club: avaliação crítica de <artigo>"
git push -u origin <branch de trabalho>
```

- `vincular.py` só troca a linha `avaliacao_pdf:` do artigo certo. Ele recusa se já houver outro PDF; use `--forcar` só para substituir de propósito.
- Antes do commit, confira no site gerado (`_site/journal-club/`) que o card mostra o botão e que o link abre o PDF.
- Não faça commit do `.pronta.json` nem do HTML intermediário.

## Testes da skill

```bash
cd S/scripts && python3 test_algoritmos.py && python3 test_estatistica.py && python3 test_vincular.py && python3 test_preparar.py
```

`test_preparar.py` também gera um PDF de cada ferramenta. Use `SEM_PDF=1` para pular essa parte.

## Arquivos

- **`scripts/`:**
  - `ferramentas.py`: perguntas oficiais, opções, versões, licenças e citações;
  - `algoritmos.py`: julgamentos das figuras oficiais;
  - `preparar.py`: valida e calcula;
  - `estatistica.py`: cálculos;
  - `perguntas.py`: lista as perguntas e gera o esqueleto;
  - `gerar_pdf.js`: slides 16:9 com Playwright;
  - `vincular.py`: grava `avaliacao_pdf`.
- **`assets/`:**
  - `slides.css`, com os tokens do site (DESIGN.md);
  - fonte Inter (OFL), em `fonts/`;
  - `logo.svg`.
- **`references/`:** desenhos, uma referência por ferramenta, esquema do JSON e estatística.
- **`avaliacoes/`:** o JSON de cada avaliação publicada. É a fonte para refazer ou corrigir o PDF.
