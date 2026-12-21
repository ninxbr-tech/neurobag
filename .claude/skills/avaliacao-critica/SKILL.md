---
name: avaliacao-critica
description: Avaliação crítica de artigos científicos para o Journal Club da NeuroBag. Identifica o desenho do estudo, aplica a ferramenta oficial de risco de viés adequada (RoB 2 para ensaios randomizados paralelos, cluster ou crossover; ROBINS-I V2 para estudos não randomizados de intervenção; ROBINS-E para coortes de exposição; QUADAS-3 para acurácia diagnóstica; ROBIS para revisões sistemáticas), calcula os julgamentos pelos algoritmos oficiais, faz a análise estatística dos resultados (recálculo, NNT, fragilidade, coerência IC/p, metanálise, E-value), gera a apresentação 16:9 com o design do site (PDF, imagens para o site e PPT editável) e a publica no Journal Club só para visualização. Use quando pedirem para avaliar um artigo, analisar risco de viés, fazer a avaliação crítica, a leitura crítica ou o PDF de um artigo do Journal Club, ou para aplicar RoB 2, ROBINS, QUADAS ou ROBIS.
---

# Avaliação crítica para o Journal Club

Gera a apresentação da avaliação em três formatos:

- **imagens dos slides** em `assets/img/jc-slides/<slug>/` (WebP), as únicas publicadas no site. O card do artigo (`_includes/jc-card.html`) mostra "Ver avaliação crítica", que abre o visualizador `/journal-club/avaliacao/?a=<slug>`: só para ver, sem baixar nem imprimir;
- **PDF**, para o usuário apresentar;
- **PPT editável** (`.pptx`), vendido fora do site. O link de checkout vai em `avaliacao_compra` e o preço fica em `_config.yml` (`jc_preco_ppt`).

**O PDF e o PPTX nunca entram no repositório.** O repositório é público, então qualquer arquivo commitado pode ser baixado pelo GitHub; o `.gitignore` já recusa `*.pptx`. Os dois vão para o usuário pelo app (`SendUserFile`).

Neste arquivo, `S` é `.claude/skills/avaliacao-critica`. Os comandos rodam a partir da raiz do repositório.

## Regras que não mudam

- **Texto completo obrigatório.**
  - Fontes válidas: o PubMed Central (`get_full_text_article`) ou um PDF enviado pelo usuário.
  - Sem um deles, **pare e peça o PDF**. Não avalie pelo resumo.
- **Julgamentos pelos algoritmos, nunca de cabeça.**
  - Você responde às perguntas sinalizadoras, com evidência; `S/scripts/preparar.py` calcula o julgamento de cada domínio e o geral.
  - Para discordar, preencha `julgamento` e justifique; a apresentação mostra o que o algoritmo sugeriu.
- **Toda resposta tem evidência:** citação curta do artigo, com até cerca de 30 palavras, mais a seção, tabela ou registro. Se não há informação, responda NI e diga o que falta.
- **Nada inventado.**
  - Números saem do artigo, do suplemento ou do registro, com a fonte.
  - Se um dado não existe, omita o cálculo; não estime.
- **Licenças:**
  - RoB 2, ROBINS-I V2 e ROBINS-E são CC BY-NC-ND 4.0. A apresentação mostra só o número da pergunta e um rótulo curto da NeuroBag, nunca uma tradução do texto oficial.
  - O NC proíbe uso comercial do material licenciado. Como o PPT editável é vendido, nunca ponha nele texto oficial das ferramentas (veja o aviso no README).
  - QUADAS-3 e ROBIS não declaram licença: perguntas parafraseadas.
- **Aviso de IA:** a apresentação sempre diz que foi preparado com apoio de IA. Só preencha `revisado_por` se uma pessoa de fato revisou.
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

- O `<slug>` é `<sigla-ou-autor>-<ano>`, em minúsculas e com hífens (ex.: `point-2018`). O esqueleto já sai com ele.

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

### 9. Gerar as imagens do site e o PPT editável

```bash
python3 S/scripts/imagens.py <scratchpad>/<slug>.pdf assets/img/jc-slides/<slug>
npm install --prefix S          # só na primeira vez da sessão: instala o pptxgenjs (package.json da skill)
node S/scripts/gerar_pptx.js <scratchpad>/<slug>.pronta.json <scratchpad>/<slug>.pptx
```

- **Imagens:** uma WebP de 1920 × 1080 por slide (`01.webp`, `02.webp`…); slides antigos da pasta são apagados.
- **PPTX:** mesmos slides do PDF, em Arial, com caixas de texto, tabelas nativas e formas editáveis. Se sair com código 3, algum slide transbordou com a Arial: encurte o texto e gere o PDF de novo também.
- **Conferência do PPTX:** se a skill `pptx` estiver disponível, rode o `validate.py` dela. Depois converta com o LibreOffice (pelo `soffice.py` da skill `pptx`, ou `soffice --headless --convert-to pdf`), passe pelo `pdftoppm` e olhe cada slide: nada cortado nem sobreposto.

### 10. Publicar

```bash
python3 S/scripts/vincular.py --pmid <PMID> --slug <slug>     # ou --doi
LC_ALL=C.UTF-8 bundle exec jekyll build -q
git add assets/img/jc-slides/<slug> _data/journal_club.yml S/avaliacoes/<slug>.json
git diff --cached --name-only | grep -E '\.(pdf|pptx)$' && echo "Confira: o PDF e o PPTX da avaliação não podem ir para o commit"
git commit -m "Journal Club: avaliação crítica de <artigo>"
git push -u origin <branch de trabalho>
```

- `vincular.py` grava `avaliacao: <slug>` no artigo certo, sem reformatar o YAML, e confere se as imagens existem. Recusa trocar um slug diferente; use `--forcar` só para substituir de propósito.
- Antes do commit, confira no site gerado (`_site/journal-club/`) que o card mostra "Ver avaliação crítica" e que o visualizador abre os slides.
- Não faça commit do `.pronta.json`, do HTML intermediário, do PDF nem do PPTX.
- **Entregue o PDF e o PPTX ao usuário** com `SendUserFile` (`display: "attach"`). O PPTX é o arquivo que ele sobe na plataforma de pagamento.

### 11. Link de compra do PPT editável

Quando o usuário mandar o link de checkout do produto (um por avaliação):

```bash
python3 S/scripts/vincular.py --pmid <PMID> --compra "https://..."
LC_ALL=C.UTF-8 bundle exec jekyll build -q
git add _data/journal_club.yml && git commit -m "Journal Club: link do PPT editável de <artigo>" && git push -u origin <branch de trabalho>
```

- Só aceita `https://`. O card e o visualizador passam a mostrar "PPT editável · R$ 30" (preço de `_config.yml`).
- Sem link, o botão não aparece. Nunca publique o PPTX no site para "resolver" a compra.

## Testes da skill

```bash
cd S/scripts && python3 test_algoritmos.py && python3 test_estatistica.py && python3 test_vincular.py && python3 test_imagens.py && python3 test_preparar.py
```

Rode também `python3 test_imagens.py`. `test_preparar.py` gera PDF, imagens e PPTX de cada ferramenta (o PPTX só com o pptxgenjs instalado); use `SEM_PDF=1` para pular essa parte.

## Arquivos

- **`scripts/`:**
  - `ferramentas.py`: perguntas oficiais, opções, versões, licenças e citações;
  - `algoritmos.py`: julgamentos das figuras oficiais;
  - `preparar.py`: valida e calcula;
  - `estatistica.py`: cálculos;
  - `perguntas.py`: lista as perguntas e gera o esqueleto;
  - `conteudo.js`: o HTML dos slides, usado pelo PDF e pelo PPTX;
  - `gerar_pdf.js`: PDF 16:9 com Playwright;
  - `imagens.py`: uma imagem WebP por slide, para o site;
  - `gerar_pptx.js`: PPT editável (pptxgenjs, Arial);
  - `vincular.py`: grava `avaliacao` e `avaliacao_compra`.
- **`package.json`:** dependências do PPTX (`npm install --prefix S`); `node_modules/` não vai para o repositório.
- **`assets/`:**
  - `slides.css`, com os tokens do site (DESIGN.md);
  - fonte Inter (OFL), em `fonts/`;
  - `logo.svg`.
- **`references/`:** desenhos, uma referência por ferramenta, esquema do JSON e estatística.
- **`avaliacoes/`:** o JSON de cada avaliação publicada. É a fonte para refazer o PDF, as imagens e o PPTX.
