#!/usr/bin/env python3
"""NeuroBag — coletor de notícias.

Lê scripts/noticias/fontes.yml, busca cada fonte (RSS, página HTML ou API JSON)
e grava _data/noticias_feed.json, usado pela página /noticias/ e pela home.

Guarda só título, data, fonte, um resumo curto e o link para o original.
Se uma fonte falhar, os itens dela da execução anterior são mantidos.

Uso:
    python scripts/noticias/atualizar.py              # todas as fontes
    python scripts/noticias/atualizar.py --so fda,ema  # só algumas (as demais
                                                       # ficam como estavam)
"""
import argparse
import html
import json
import os
import re
import sys
import time
import unicodedata
import warnings
from datetime import date, datetime, timedelta, timezone
from urllib.parse import parse_qsl, urlencode, urljoin, urlsplit, urlunsplit

import feedparser
import requests
import yaml
from bs4 import BeautifulSoup, MarkupResemblesLocatorWarning

warnings.filterwarnings("ignore", category=MarkupResemblesLocatorWarning)

try:
    from zoneinfo import ZoneInfo

    TZ = ZoneInfo("America/Sao_Paulo")
except Exception:  # pragma: no cover - sem base de fusos no sistema
    TZ = timezone(timedelta(hours=-3))

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
ARQ_FONTES = os.path.join(AQUI, "fontes.yml")
ARQ_SAIDA = os.path.join(RAIZ, "_data", "noticias_feed.json")

UA = "Mozilla/5.0 (compatible; NeuroBag-RSS/1.0; +https://ninxbr-tech.github.io/neurobag/)"
TIMEOUT = 20
PAUSA = 0.4  # segundos entre requisições da mesma fonte
MAX_RESUMO = 220
LIMITE_PADRAO = 10
DIAS_PADRAO = 90

MESES_PT = ["janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho",
            "agosto", "setembro", "outubro", "novembro", "dezembro"]
_NOMES_MES = {
    1: ["janeiro", "jan", "january"],
    2: ["fevereiro", "fev", "february", "feb"],
    3: ["marco", "mar", "march"],
    4: ["abril", "abr", "april", "apr"],
    5: ["maio", "mai", "may"],
    6: ["junho", "jun", "june"],
    7: ["julho", "jul", "july"],
    8: ["agosto", "ago", "august", "aug"],
    9: ["setembro", "set", "september", "sep", "sept"],
    10: ["outubro", "out", "october", "oct"],
    11: ["novembro", "nov", "november"],
    12: ["dezembro", "dez", "december", "dec"],
}
MES_POR_NOME = {nome: num for num, nomes in _NOMES_MES.items() for nome in nomes}

# Termos de neurologia (sem acento, minúsculos), casados no início de palavra
TERMOS_NEURO = [
    "neuro", "cerebr", "brain", "stroke", "acidente vascular", "epilep", "convuls",
    "seizure", "alzheimer", "demenc", "dementia", "parkinson", "esclerose multipla",
    "multiple sclerosis", "esclerose lateral", "amyotrophic", "enxaqueca", "migrain",
    "cefale", "headache", "miasteni", "myastheni", "meningit", "encefal", "enceph",
    "guillain", "duchenne", "distrofia muscular", "muscular dystroph",
    "atrofia muscular espinhal", "spinal muscular atroph", "huntington", "ataxi",
    "distoni", "dystoni", "tremor", "narcolep", "insoni", "insomni", "apneia do sono",
    "sleep apnea", "disturbio do sono", "sleep disorder", "glioma", "glioblastom",
    "microcefal", "microcephal", "concuss", "paralisi", "paralys", "palsy",
    "medula espinhal", "spinal cord", "sistema nervoso", "nervous system", "polio",
    "rabies", "antirrabic", "botulis", "autis", "lecanemab", "donanemab",
    "nusinersen", "risdiplam",
]
SIGLAS_NEURO = ["AVC", "AME", "ELA", "ALS", "SMA"]
_RE_TERMOS = re.compile(r"\b(?:" + "|".join(re.escape(t) for t in TERMOS_NEURO) + r")")
_RE_SIGLAS = re.compile(r"\b(?:" + "|".join(SIGLAS_NEURO) + r")\b")

# Parâmetros de rastreamento retirados dos links
RASTREIO = {"rss", "af", "src", "ref", "cmp", "fbclid", "gclid"}


# ---------------------------------------------------------------- utilidades
def sem_acento(txt):
    return "".join(c for c in unicodedata.normalize("NFD", txt) if unicodedata.category(c) != "Mn")


def limpar(txt):
    """Texto limpo: sem CDATA, tags, entidades e espaços repetidos."""
    if not txt:
        return ""
    txt = re.sub(r"<!\[CDATA\[(.*?)\]\]>", r"\1", str(txt), flags=re.S)
    if "<" in txt:
        txt = BeautifulSoup(txt, "html.parser").get_text(" ")
    txt = html.unescape(txt)
    return re.sub(r"\s+", " ", txt).strip()


def encurtar(txt, n=MAX_RESUMO):
    if len(txt) <= n:
        return txt
    corte = txt[: n - 1]
    if " " in corte:
        corte = corte.rsplit(" ", 1)[0]
    return corte.rstrip(" ,;:.-–—(") + "…"


def limpar_url(url):
    partes = urlsplit(url.strip())
    query = [(k, v) for k, v in parse_qsl(partes.query, keep_blank_values=True)
             if k.lower() not in RASTREIO and not k.lower().startswith("utm_")]
    esquema = "https" if partes.scheme in ("http", "https") else partes.scheme
    return urlunsplit((esquema, partes.netloc.lower(), partes.path, urlencode(query), ""))


def chave_url(url):
    return limpar_url(url).rstrip("/").lower()


def chave_titulo(titulo):
    return re.sub(r"[^a-z0-9]+", " ", sem_acento(titulo).lower()).strip()


def e_neuro(texto):
    return bool(_RE_TERMOS.search(sem_acento(texto).lower()) or _RE_SIGLAS.search(texto))


def somar_meses(ano, mes, k):
    total = ano * 12 + (mes - 1) + k
    return total // 12, total % 12 + 1


_RE_DATA_DMA = re.compile(r"\b(\d{1,2})(?:º|°)?\s+(?:de\s+)?([A-Za-zÀ-ÿ]{3,9})\.?,?\s+(?:de\s+)?(\d{4})\b")
_RE_DATA_MDA = re.compile(r"\b([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})\b")
_RE_DATA_NUM = re.compile(r"\b(\d{1,2})/(\d{1,2})/(\d{4})\b")


def datas_no_texto(texto):
    """Datas encontradas no texto, na ordem em que aparecem.

    Aceita "08 abril 2027", "8 de abril de 2027", "16 Dec 2026",
    "December 16, 2026" e "16/12/2026".
    """
    achadas = []
    for m in _RE_DATA_DMA.finditer(texto):
        mes = MES_POR_NOME.get(sem_acento(m.group(2)).lower())
        if mes:
            achadas.append((m.start(), int(m.group(3)), mes, int(m.group(1))))
    for m in _RE_DATA_MDA.finditer(texto):
        mes = MES_POR_NOME.get(m.group(1).lower())
        if mes:
            achadas.append((m.start(), int(m.group(3)), mes, int(m.group(2))))
    for m in _RE_DATA_NUM.finditer(texto):
        achadas.append((m.start(), int(m.group(3)), int(m.group(2)), int(m.group(1))))
    datas = []
    for _, ano, mes, dia in sorted(achadas):
        try:
            d = date(ano, mes, dia)
        except ValueError:
            continue
        if d not in datas:
            datas.append(d)
    return datas


def de_struct(t):
    if not t:
        return None
    try:
        return datetime(*t[:6], tzinfo=timezone.utc).astimezone(TZ)
    except (TypeError, ValueError):
        return None


def de_iso(txt):
    if not txt:
        return None
    try:
        d = datetime.fromisoformat(str(txt).replace("Z", "+00:00"))
    except ValueError:
        return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=TZ)
    return d.astimezone(TZ)


def meio_dia(d):
    return datetime(d.year, d.month, d.day, 12, 0, tzinfo=TZ)


def quando(inicio, fim):
    if not fim or fim == inicio:
        return inicio.strftime("%d/%m/%Y")
    if (inicio.year, inicio.month) == (fim.year, fim.month):
        return f"{inicio.day:02d} a {fim.strftime('%d/%m/%Y')}"
    if inicio.year == fim.year:
        return f"{inicio.strftime('%d/%m')} a {fim.strftime('%d/%m/%Y')}"
    return f"{inicio.strftime('%d/%m/%Y')} a {fim.strftime('%d/%m/%Y')}"


def urls_da_fonte(fonte, hoje):
    urls = fonte["url"] if isinstance(fonte["url"], list) else [fonte["url"]]
    de, ate = fonte.get("meses", [0, 0])
    saida = []
    for url in urls:
        if not re.search(r"\{(ano|mes|mes_num|mes_pt)\}", url):
            saida.append(url)
            continue
        for k in range(int(de), int(ate) + 1):
            ano, mes = somar_meses(hoje.year, hoje.month, k)
            saida.append(url.replace("{ano}", str(ano)).replace("{mes_num}", str(mes))
                         .replace("{mes_pt}", MESES_PT[mes - 1]).replace("{mes}", f"{mes:02d}"))
    return saida


# ------------------------------------------------------------------ coleta
class Coletor:
    def __init__(self):
        self.sessao = requests.Session()
        self.sessao.headers.update({
            "User-Agent": UA,
            "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8",
        })

    def baixar(self, url, tentativas=2):
        """GET com uma nova tentativa em falha de rede ou erro 5xx/429.
        A sessão guarda cookies: alguns sites (ex.: Nature) às vezes
        redirecionam para gravar um cookie antes de entregar o feed."""
        for n in range(tentativas):
            try:
                r = self.sessao.get(url, timeout=TIMEOUT)
                if r.status_code >= 500 or r.status_code == 429:
                    r.raise_for_status()
                break
            except requests.RequestException:
                if n + 1 == tentativas:
                    raise
                time.sleep(2)
        r.raise_for_status()
        return r

    def coletar(self, fonte, hoje):
        """Devolve (itens brutos, erros). Cada item: titulo, url, data, resumo,
        datas (lista de date), detalhes. Erro em todas as URLs gera exceção."""
        tipo = fonte.get("tipo", "rss")
        metodo = {"rss": self._rss, "html": self._html, "json": self._json}.get(tipo)
        if not metodo:
            raise ValueError(f"tipo desconhecido: {tipo}")
        itens, erros = [], []
        urls = urls_da_fonte(fonte, hoje)
        for i, url in enumerate(urls):
            if i:
                time.sleep(PAUSA)
            try:
                itens.extend(metodo(fonte, url))
            except Exception as exc:  # cada URL isolada
                erros.append(f"{url}: {type(exc).__name__}: {exc}"[:300])
        if erros and len(erros) == len(urls):
            raise RuntimeError("; ".join(erros))
        return itens, erros

    def _rss(self, fonte, url):
        r = self.baixar(url)
        feed = feedparser.parse(r.content, response_headers={"content-type": r.headers.get("content-type", "")})
        if not feed.entries:
            motivo = getattr(feed, "bozo_exception", None)
            raise ValueError(f"feed sem itens{f' ({motivo})' if motivo else ''}")
        ignorar = fonte.get("ignorar_resumo")
        itens = []
        for e in feed.entries:
            titulo = limpar(e.get("title"))
            link = e.get("link")
            if not titulo or not link:
                continue
            candidatos = [e.get("summary")] + [c.get("value") for c in e.get("content", [])]
            resumo = ""
            for c in candidatos:
                txt = limpar_resumo(limpar(c))
                if txt and not (ignorar and re.search(ignorar, txt, re.I)):
                    resumo = txt
                    break
            data = de_struct(e.get("published_parsed") or e.get("updated_parsed"))
            itens.append({"titulo": titulo, "url": urljoin(url, link), "data": data, "resumo": resumo})
        return itens

    def _html(self, fonte, url):
        r = self.baixar(url)
        sopa = BeautifulSoup(r.content, "html.parser")
        sel = fonte["seletores"]
        elementos = sopa.select(sel["item"])
        if not elementos:
            # Nenhum bloco de item: o site provavelmente mudou de estrutura.
            # (Um mês sem eventos ainda traz o bloco, só que sem link.)
            raise ValueError("nenhum item encontrado com os seletores")
        itens = []
        for el in elementos:
            a = el.select_one(sel["link"])
            if not a or not a.get("href"):
                continue
            titulo = limpar(a.get_text(" "))
            if not titulo:
                continue

            def texto(chave):
                alvo = el.select_one(sel[chave]) if sel.get(chave) else None
                return limpar(alvo.get_text(" ")) if alvo else ""

            datas = datas_no_texto(texto("data"))
            itens.append({
                "titulo": titulo,
                "url": urljoin(url, a["href"]),
                "data": meio_dia(datas[0]) if datas else None,
                "datas": datas,
                "resumo": limpar_resumo(texto("resumo")),
                "detalhes": texto("detalhes"),
            })
        return itens

    def _json(self, fonte, url):
        cfg = fonte["json"]
        dados = self.baixar(url).json()
        lista = dados.get(cfg["lista"], []) if isinstance(dados, dict) else dados
        itens = []
        for it in lista:
            titulo = limpar(it.get(cfg["titulo"]))
            href = it.get(cfg["url"]) or ""
            if not titulo or not href:
                continue
            if not href.startswith("http"):
                href = cfg.get("url_base", "").rstrip("/") + "/" + href.lstrip("/")
            resumo = limpar_resumo(limpar(it.get(cfg["resumo"]))) if cfg.get("resumo") else ""
            itens.append({"titulo": titulo, "url": href, "data": de_iso(it.get(cfg["data"])), "resumo": resumo})
        if not itens:
            raise ValueError("resposta sem itens")
        return itens


def limpar_resumo(txt):
    if not txt:
        return ""
    # Cabeçalho de periódico: "Revista, Published online: 18 December 2026; doi:…"
    txt = re.sub(r"^.{0,120}?Published online:[^;]*;\s*doi:\S+\s*", "", txt)
    # Rótulo inicial de resumo estruturado
    txt = re.sub(r"^(Objectives?|Background|Introduction|Importance|Purpose|Objetivos?|Introdução)\s*:?\s+", "", txt)
    return txt.strip()


# --------------------------------------------------------------- tratamento
def preparar_noticias(fonte, brutos, anteriores, agora):
    excluir = fonte.get("excluir_titulo")
    dias = int(fonte.get("dias", DIAS_PADRAO))
    limite = int(fonte.get("limite", LIMITE_PADRAO))
    data_anterior = {chave_url(n["url"]): de_iso(n.get("data")) for n in anteriores}
    vistos, itens = set(), []
    for b in brutos:
        titulo, resumo = b["titulo"], b.get("resumo", "")
        if excluir and re.search(excluir, titulo, re.I):
            continue
        if fonte.get("filtro_neuro") and not e_neuro(f"{titulo} {resumo}"):
            continue
        url = limpar_url(b["url"])
        chave = chave_url(url)
        if chave in vistos:
            continue
        vistos.add(chave)
        data = b.get("data")
        # Sem data, ou com data de edição futura: vale a primeira vez que o item foi visto
        if data is None or data > agora + timedelta(hours=1):
            data = data_anterior.get(chave) or agora
        if data < agora - timedelta(days=dias):
            continue
        if resumo and chave_titulo(resumo) == chave_titulo(titulo):
            resumo = ""
        itens.append({
            "titulo": titulo,
            "url": url,
            "fonte": fonte["nome"],
            "fonte_id": fonte["id"],
            "grupo": fonte["grupo"],
            "data": data.isoformat(timespec="minutes"),
            "data_ordem": data.strftime("%Y%m%d%H%M"),
            "data_br": data.strftime("%d/%m/%Y"),
            "resumo": encurtar(resumo),
            **({"credito": fonte["credito"]} if fonte.get("credito") else {}),
        })
    itens.sort(key=lambda n: n["data_ordem"], reverse=True)
    return itens[:limite]


def preparar_eventos(fonte, brutos, hoje):
    limite = int(fonte.get("limite", 30))
    regex_local = fonte.get("local_regex")
    vistos, itens = set(), []
    for b in brutos:
        datas = b.get("datas") or ([b["data"].date()] if b.get("data") else [])
        if not datas:
            continue
        inicio = datas[0]
        fim = datas[1] if len(datas) > 1 and datas[1] >= inicio else inicio
        if fim < hoje:
            continue
        url = limpar_url(b["url"])
        chave = (chave_url(url), inicio)
        if chave in vistos:
            continue
        vistos.add(chave)
        local = ""
        if regex_local:
            m = re.search(regex_local, b.get("detalhes", ""))
            local = m.group(1).strip() if m else ""
        itens.append({
            "titulo": b["titulo"],
            "url": url,
            "fonte": fonte["nome"],
            "fonte_id": fonte["id"],
            "grupo": fonte["grupo"],
            "inicio": inicio.isoformat(),
            "fim": fim.isoformat(),
            "quando": quando(inicio, fim),
            "local": local,
        })
    itens.sort(key=lambda e: (e["inicio"], e["titulo"]))
    return itens[:limite]


def ainda_validos_noticias(fonte, anteriores, agora):
    dias = int(fonte.get("dias", DIAS_PADRAO))
    limite_data = agora - timedelta(days=dias)
    return [n for n in anteriores if (de_iso(n.get("data")) or agora) >= limite_data]


def ainda_validos_eventos(anteriores, hoje):
    return [e for e in anteriores if e.get("fim", e.get("inicio", "")) >= hoje.isoformat()]


def sem_duplicatas(itens):
    urls, titulos, saida = set(), set(), []
    for it in itens:
        cu, ct = chave_url(it["url"]), chave_titulo(it["titulo"]) + "|" + it.get("inicio", "")
        if cu + it.get("inicio", "") in urls or ct in titulos:
            continue
        urls.add(cu + it.get("inicio", ""))
        titulos.add(ct)
        saida.append(it)
    return saida


# -------------------------------------------------------------------- main
def carregar_anterior(caminho):
    try:
        with open(caminho, encoding="utf-8") as f:
            dados = json.load(f)
        return dados if isinstance(dados, dict) else {}
    except (OSError, ValueError):
        return {}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--fontes", default=ARQ_FONTES, help="arquivo de fontes (YAML)")
    ap.add_argument("--saida", default=ARQ_SAIDA, help="arquivo JSON gerado")
    ap.add_argument("--so", default="", help="ids de fontes a atualizar, separados por vírgula")
    args = ap.parse_args()

    with open(args.fontes, encoding="utf-8") as f:
        fontes = yaml.safe_load(f)["fontes"]
    ids = [f["id"] for f in fontes]
    if len(ids) != len(set(ids)):
        sys.exit("fontes.yml: há ids repetidos")
    so = {s.strip() for s in args.so.split(",") if s.strip()}
    desconhecidos = so - set(ids)
    if desconhecidos:
        sys.exit(f"--so: fontes desconhecidas: {', '.join(sorted(desconhecidos))}")

    anterior = carregar_anterior(args.saida)
    ant_noticias, ant_eventos = {}, {}
    for n in anterior.get("noticias", []):
        ant_noticias.setdefault(n.get("fonte_id"), []).append(n)
    for e in anterior.get("eventos", []):
        ant_eventos.setdefault(e.get("fonte_id"), []).append(e)

    agora = datetime.now(TZ).replace(second=0, microsecond=0)
    hoje = agora.date()
    coletor = Coletor()
    noticias, eventos, relatorio = [], [], []
    tentadas = falhas = 0

    for fonte in fontes:
        evento = bool(fonte.get("evento"))
        anteriores = (ant_eventos if evento else ant_noticias).get(fonte["id"], [])
        if so and fonte["id"] not in so:
            mantidos = ainda_validos_eventos(anteriores, hoje) if evento else ainda_validos_noticias(fonte, anteriores, agora)
            (eventos if evento else noticias).extend(mantidos)
            relatorio.append((fonte, "mantida", len(mantidos), ""))
            continue
        tentadas += 1
        inicio = time.time()
        try:
            brutos, erros = coletor.coletar(fonte, hoje)
            if evento:
                itens = preparar_eventos(fonte, brutos, hoje)
                eventos.extend(itens)
            else:
                itens = preparar_noticias(fonte, brutos, anteriores, agora)
                noticias.extend(itens)
            status = "parcial" if erros else "ok"
            relatorio.append((fonte, status, len(itens), f"{len(brutos)} lidos em {time.time() - inicio:.1f}s"
                              + (f"; {'; '.join(erros)}" if erros else "")))
        except Exception as exc:
            falhas += 1
            mantidos = ainda_validos_eventos(anteriores, hoje) if evento else ainda_validos_noticias(fonte, anteriores, agora)
            (eventos if evento else noticias).extend(mantidos)
            relatorio.append((fonte, "erro", len(mantidos), f"{type(exc).__name__}: {exc}"[:400]
                              + (f" (mantidos {len(mantidos)} da execução anterior)" if mantidos else "")))

    noticias = sem_duplicatas(sorted(noticias, key=lambda n: n["data_ordem"], reverse=True))
    eventos = sem_duplicatas(sorted(eventos, key=lambda e: (e["inicio"], e["titulo"])))

    contagem = {}
    for it in noticias + eventos:
        contagem[it["fonte_id"]] = contagem.get(it["fonte_id"], 0) + 1
    status_por_id = {f["id"]: s for f, s, _, _ in relatorio}
    saida = {
        "gerado_em": agora.isoformat(timespec="minutes"),
        "gerado_em_br": agora.strftime("%d/%m/%Y às %H:%M"),
        "noticias": noticias,
        "eventos": eventos,
        "fontes": [{
            "id": f["id"], "nome": f["nome"], "grupo": f["grupo"], "site": f.get("site", ""),
            "evento": bool(f.get("evento")), "itens": contagem.get(f["id"], 0),
            "status": status_por_id.get(f["id"], ""),
        } for f in fontes],
    }

    os.makedirs(os.path.dirname(os.path.abspath(args.saida)), exist_ok=True)
    tmp = args.saida + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(saida, f, ensure_ascii=False, indent=1)
        f.write("\n")
    os.replace(tmp, args.saida)

    # Relatório
    largura = max(len(f["id"]) for f in fontes)
    print(f"NeuroBag — notícias: {len(noticias)} itens, eventos: {len(eventos)} ({agora:%d/%m/%Y %H:%M})")
    for fonte, status, n, obs in relatorio:
        print(f"  {fonte['id']:<{largura}}  {status:<7}  {n:>3}  {obs}")
    resumo_md = os.environ.get("GITHUB_STEP_SUMMARY")
    if resumo_md:
        with open(resumo_md, "a", encoding="utf-8") as f:
            f.write(f"### Notícias do NeuroBag\n\n{len(noticias)} notícias e {len(eventos)} eventos.\n\n")
            f.write("| Fonte | Situação | Itens | Observações |\n|---|---|---|---|\n")
            for fonte, status, n, obs in relatorio:
                f.write(f"| {fonte['nome']} | {status} | {n} | {obs.replace('|', '/')} |\n")

    if tentadas and falhas == tentadas:
        print("Todas as fontes falharam.", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
