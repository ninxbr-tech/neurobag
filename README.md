# NeuroBag

Site estático (Jekyll + GitHub Pages) com recursos para médicos, residentes e neurologistas:
escalas para impressão, calculadoras, journal club, provas, livros, cultural e notícias.

O visual segue o [`DESIGN.md`](DESIGN.md) (gerado com `npx getdesign@latest add sap`).

## Publicar no GitHub Pages

O site é gerado pelo workflow `.github/workflows/pages.yml`, que também busca as notícias
das fontes externas antes de cada publicação.

1. No GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Pronto: cada push no branch padrão publica o site. O workflow também roda sozinho a cada
   6 horas para atualizar as notícias, e pode ser disparado à mão em
   **Actions → Publicar site → Run workflow**.
3. O site fica em `https://ninxbr-tech.github.io/neurobag/`.

### Domínio próprio (depois)

1. Crie um arquivo `CNAME` na raiz com o domínio, ex.: `www.seudominio.com.br`.
2. Em `_config.yml`: `url: "https://www.seudominio.com.br"` e `baseurl: ""`.
3. No provedor do domínio, crie um registro `CNAME` de `www` apontando para `ninxbr-tech.github.io`.
4. Em **Settings → Pages**, informe o domínio e marque **Enforce HTTPS**.

## Como adicionar conteúdo

Tudo é editável direto pelo GitHub (botão ✏️ no arquivo), sem programar:

| Seção | Arquivo de dados | PDFs em |
|---|---|---|
| Escalas | `_data/escalas.yml` | `assets/pdf/escalas/` |
| Journal Club | `_data/journal_club.yml` (ordem dos subtemas em `_data/journal_club_subtemas.yml`) | `assets/pdf/journal-club/` |
| Provas | `_data/provas.yml` | `assets/pdf/provas/` |
| Livros | `_data/livros.yml` | — |
| Cultural | `_data/cultural.yml` | — |
| Notícias próprias | um arquivo por notícia em `_posts/AAAA-MM-DD-titulo.md` | — |
| Notícias de fontes externas | `scripts/noticias/fontes.yml` (veja abaixo) | — |
| Calculadoras | `assets/js/calcs/<área>.js` (um arquivo por área) | — |

Cada arquivo `.yml` tem no topo um comentário explicando os campos. Para um PDF de escala,
basta enviar o arquivo para a pasta e preencher `pdf: nome-do-arquivo.pdf`; o botão
"Baixar/Imprimir" é ativado automaticamente.

### Avaliação crítica com a skill

O repositório traz a skill `.claude/skills/avaliacao-critica` para o Claude Code. Peça, por
exemplo, "faça a avaliação crítica do artigo PMID 29766750". A skill então:

1. exige o texto completo (PubMed Central ou um PDF que você envie);
2. identifica o desenho do estudo e aplica a ferramenta oficial de risco de viés: RoB 2
   (ensaios randomizados), ROBINS-I V2 (não randomizados de intervenção), ROBINS-E (coortes de
   exposição), QUADAS-3 (acurácia diagnóstica) ou ROBIS (revisões sistemáticas);
3. responde às perguntas com trechos do artigo e calcula os julgamentos pelos algoritmos
   oficiais;
4. recalcula os resultados (riscos, NNT, índice de fragilidade, coerência entre IC e p,
   metanálise) e revisa os métodos estatísticos;
5. gera a apresentação com o visual do site em três formatos: imagens dos slides
   (`assets/img/jc-slides/<slug>/`), PDF e PPT editável;
6. publica só as imagens, preenche `avaliacao: <slug>` no artigo e faz commit e push;
7. entrega o PDF e o PPT a você pelo app.

**Só para ver.** O botão "Ver avaliação crítica" do card abre o visualizador
`/journal-club/avaliacao/?a=<slug>`, que mostra os slides como imagens, sem botão de baixar,
sem clique direito e com a impressão desativada. Nenhum PDF ou PPT vai para o site nem para
o repositório (que é público). Isso tira os caminhos fáceis, mas não impede uma captura de tela.

**PPT editável pago.** Cada avaliação pode virar um produto numa plataforma de pagamento que
entregue o arquivo depois da compra. Suba lá o PPT que a skill entregou e preencha o link de
checkout no artigo, à mão ou pedindo ao Claude:

```yaml
  avaliacao: point-2018
  avaliacao_compra: "https://link-de-checkout-da-plataforma"
```

O card e o visualizador passam a mostrar "PPT editável · R$ 30". O preço fica em
`_config.yml` (`jc_preco_ppt`). Sem o link, o botão não aparece.

> **Antes de vender:** RoB 2, ROBINS-I V2 e ROBINS-E são licenciados como CC BY-NC-ND 4.0, e o
> "NC" proíbe uso comercial do material licenciado. As apresentações não reproduzem o texto
> oficial das ferramentas (só o número de cada pergunta e um rótulo próprio), mas vale
> confirmar com os autores das ferramentas (riskofbias.info) ou com um advogado. Nota fiscal,
> termos de uso e política de privacidade da venda também ficam por sua conta.

O JSON de cada avaliação fica em `.claude/skills/avaliacao-critica/avaliacoes/`, para refazer
o PDF, as imagens e o PPT. Os detalhes estão em `SKILL.md` e `references/`, dentro da pasta da
skill. A pasta `.claude/` não vai para o site.

### Nova notícia

Crie `_posts/2027-01-10-titulo-da-noticia.md`:

```markdown
---
layout: post
title: Título da notícia
category: Diretrizes
resumo: Uma frase de resumo.
fonte: Nome da fonte
fonte_url: https://...
---
Texto da notícia em Markdown.
```

### Notícias de fontes externas (RSS)

A página **Notícias** junta os posts do NeuroBag com itens de periódicos, sociedades,
portais e agências. O coletor `scripts/noticias/atualizar.py` lê
`scripts/noticias/fontes.yml`, busca cada fonte (RSS, página HTML ou API) e grava
`_data/noticias_feed.json`. Esse arquivo é gerado no build e não vai para o repositório.

- Guarda só título, data, fonte, um resumo curto (até 220 caracteres) e o link para o original.
- Nas fontes de saúde em geral (Agência Brasil, Ministério da Saúde, FDA, EMA, NIH, OMS),
  entram só os itens com termos de neurologia.
- Se uma fonte falhar, os itens dela da execução anterior são mantidos. O resumo de cada
  execução em **Actions** mostra quantos itens vieram de cada fonte.
- Para acrescentar ou retirar uma fonte, edite `fontes.yml`. Os campos estão explicados
  no topo do arquivo.

Para testar localmente:

```bash
pip install -r scripts/noticias/requirements.txt
python scripts/noticias/atualizar.py
```

### Nova calculadora

As calculadoras ficam em `assets/js/calcs/` (um arquivo por área: `avc.js`, `uti.js`,
`cognicao.js`, `desmielinizantes.js`…). Copie um bloco `NB.add({ ... })` parecido com o
que você quer e edite. O formato completo (tipos de item: escolha única, sim/não, número,
lista, subtítulo; modo soma ou `calcular`) está documentado no topo de
`assets/js/calc-engine.js`. Para uma área nova, crie o arquivo e acrescente-o à lista
`scripts:` de `calculadoras.html`.

## Rodar localmente (opcional)

```bash
bundle install
bundle exec jekyll serve
```
