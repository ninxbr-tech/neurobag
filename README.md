# NeuroBag

Site estático (Jekyll + GitHub Pages) com recursos para médicos, residentes e neurologistas:
escalas para impressão, calculadoras, journal club, provas, livros, cultural e notícias.

O visual segue o [`DESIGN.md`](DESIGN.md) (gerado com `npx getdesign@latest add sap`).

## Publicar no GitHub Pages

1. No GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
2. Escolha a branch (ex.: `main`) e a pasta `/ (root)`. Salve.
3. O site ficará em `https://ninxbr-tech.github.io/neurobag/`.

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
| Notícias | um arquivo por notícia em `_posts/AAAA-MM-DD-titulo.md` | — |
| Calculadoras | `assets/js/calcs/<área>.js` (um arquivo por área) | — |

Cada arquivo `.yml` tem no topo um comentário explicando os campos. Para um PDF de escala,
basta enviar o arquivo para a pasta e preencher `pdf: nome-do-arquivo.pdf`; o botão
"Baixar/Imprimir" é ativado automaticamente.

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
