"""Gera a plataforma do curso (site estático + PDFs) a partir de content/."""
import json, re, random, shutil, subprocess, sys, html
from pathlib import Path
from urllib.parse import quote_plus
import markdown

ROOT = Path(__file__).parent
C = ROOT / "content"
OUT = ROOT / "Curso_Operacao_Petrobras"
sys.path.insert(0, str(C))
import plano as P  # noqa: E402

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PROVA2017_SRC = ROOT.parent / "provas" / "Petrobras_2017_Tecnico_Operacao_Junior_Cesgranrio.pdf"

# ---------------------------------------------------------------- questões
def parse_questions(fname):
    txt = (C / fname).read_text(encoding="utf-8")
    texts, qs = {}, []
    for block in re.split(r"\n(?=[#%])", "\n" + txt):
        block = block.strip()
        if not block:
            continue
        if block.startswith("%"):
            head, body = block[1:].split("\n", 1)
            tid, title = head.split("|")
            texts[tid.strip()] = {"titulo": title.strip(), "corpo": body.strip()}
            continue
        lines = block[1:].split("\n")
        head = lines[0].split("|")
        qid, bloco, area, tema = [h.strip() for h in head[:4]]
        texto = head[4].strip() if len(head) > 4 else None
        enun, opts, gab, expl = [], {}, None, []
        for ln in lines[1:]:
            m = re.match(r"^([A-E])\) (.*)$", ln)
            if m:
                opts[m.group(1)] = m.group(2).strip()
            elif ln.startswith("= "):
                gab = ln[2:].strip()
            elif ln.startswith("> "):
                expl.append(ln[2:].strip())
            elif not opts:
                enun.append(ln)
        assert len(opts) == 5 and gab in opts, (qid, opts.keys(), gab)
        qs.append(dict(id=qid, bloco=bloco, area=area, tema=tema, texto=texto,
                       enun="\n".join(enun).strip(), opts=[opts[k] for k in "ABCDE"],
                       gab="ABCDE".index(gab), expl=" ".join(expl)))
    return texts, qs

NUMERIC = re.compile(r"^[−\-+]?\s*(R\$\s*)?[\d(]")

def is_numeric(q):
    return all(NUMERIC.match(o) for o in q["opts"])

def place_answer(q, target):
    """Reordena alternativas textuais colocando a correta na posição target."""
    rnd = random.Random(q["id"] + "-cesgr")
    others = [i for i in range(5) if i != q["gab"]]
    rnd.shuffle(others)
    idx = others[:target] + [q["gab"]] + others[target:]
    q["opts"] = [q["opts"][i] for i in idx]
    q["gab"] = target

TEXTS, QS = {}, []
for f in ["q_port.txt", "q_mat.txt", "q_b1.txt", "q_b2.txt", "q_b3.txt"]:
    t, q = parse_questions(f)
    TEXTS.update(t)
    QS += q
QIDX = {q["id"]: q for q in QS}

def ids(prefix, a, b):
    return [f"{prefix}-{i:02d}" for i in range(a, b + 1)]

# Equilibra o gabarito (como a Cesgranrio faz) dentro de cada caderno de 60 e do básico 4
GROUPS = [ids("P", 1, 10) + ids("M", 1, 10) + ids("B1", 1, 20) + ids("B2", 1, 10) + ids("B3", 1, 10),
          ids("P", 11, 20) + ids("M", 11, 20) + ids("B1", 21, 40) + ids("B2", 11, 20) + ids("B3", 11, 20),
          ids("P", 21, 30) + ids("M", 21, 30) + ids("B1", 41, 60) + ids("B2", 21, 30) + ids("B3", 21, 30),
          ids("P", 31, 40) + ids("M", 31, 40)]
for g in GROUPS:
    cnt = [0] * 5
    for qid in g:
        if is_numeric(QIDX[qid]):
            cnt[QIDX[qid]["gab"]] += 1
    rr = random.Random(len(g))
    for qid in g:
        q = QIDX[qid]
        if not is_numeric(q):
            low = min(cnt)
            target = rr.choice([i for i in range(5) if cnt[i] == low])
            place_answer(q, target)
            cnt[target] += 1

SIMULADOS = []
for n, (pa, ma, b1, b2, b3) in enumerate([(1, 1, 1, 1, 1), (11, 11, 21, 11, 11), (21, 21, 41, 21, 21)], 1):
    base = ids("P", pa, pa + 9) + ids("M", ma, ma + 9)
    esp = ids("B1", b1, b1 + 19) + ids("B2", b2, b2 + 9) + ids("B3", b3, b3 + 9)
    SIMULADOS.append(dict(id=f"c{n}", tipo="Completo", titulo=f"Simulado Completo {n}", minutos=240,
                          desc="60 questões no formato Cesgranrio/Petrobras: 10 Português, 10 Matemática, 20 Bloco I, 10 Bloco II, 10 Bloco III.",
                          qs=base + esp))
for n, (pa, ma) in enumerate([(1, 1), (11, 11), (21, 21), (31, 31)], 1):
    SIMULADOS.append(dict(id=f"bas{n}", tipo="Básico", titulo=f"Simulado Básico {n}", minutos=80,
                          desc="20 questões: 10 de Língua Portuguesa e 10 de Matemática." + (" Questões exclusivas (não aparecem nos completos)." if n == 4 else f" Mesmas questões básicas do Simulado Completo {n}."),
                          qs=ids("P", pa, pa + 9) + ids("M", ma, ma + 9)))
for n, (b1, b2, b3) in enumerate([(1, 1, 1), (21, 11, 11), (41, 21, 21)], 1):
    SIMULADOS.append(dict(id=f"esp{n}", tipo="Específico", titulo=f"Simulado Específico {n}", minutos=160,
                          desc=f"40 questões: 20 do Bloco I, 10 do Bloco II e 10 do Bloco III. Mesmas questões específicas do Simulado Completo {n}.",
                          qs=ids("B1", b1, b1 + 19) + ids("B2", b2, b2 + 9) + ids("B3", b3, b3 + 9)))
for s in SIMULADOS:
    for qid in s["qs"]:
        assert qid in QIDX, qid

# ---------------------------------------------------------------- prova 2017
RES2017 = []
for block in (C / "res2017.txt").read_text(encoding="utf-8").strip().split("\n#"):
    head, body = block.lstrip("#").split("\n", 1)
    num, area, tema, gab, status = head.split("|")
    RES2017.append(dict(n=int(num), area=area, tema=tema, gab=gab, status=status, expl=body.strip()))

# ---------------------------------------------------------------- apostilas
APOSTILAS = {}
for md in sorted(C.glob("ap*.md")):
    raw = md.read_text(encoding="utf-8")
    fm, body = re.match(r"---\n(.*?)\n---\n(.*)", raw, re.S).groups()
    meta = dict(l.split(": ", 1) for l in fm.strip().split("\n"))
    code = md.stem.split("_")[0]
    APOSTILAS[code] = dict(code=code, file=md.stem, titulo=meta["titulo"], sub=meta["sub"], bloco=meta["bloco"], body=body)

def video(q):
    q = re.sub(r"^(Revisão \+ questões|Treino Cesgranrio|Revisão|SMS|Caderno de erros): ?", "", q)
    return "https://www.youtube.com/results?search_query=" + quote_plus(q + " aula concurso")

def video_res(q):
    q = re.sub(r"^(Revisão \+ questões|Treino Cesgranrio|Revisão|SMS|Caderno de erros): ?", "", q)
    return "https://www.youtube.com/results?search_query=" + quote_plus(q + " questões resolvidas Cesgranrio")

def item(t, area):
    title, ap, filt = t
    return dict(t=title, ap=ap, f=filt, area=area, v=video(title), vr=video_res(title))

# ---------------------------------------------------------------- plano
WEEKS = []
mi = qi = pi = fi = 0
for w in range(1, 27):
    days = []
    if w <= 21:
        days.append(("Segunda", [item(P.MAT[mi], "Matemática"), item(P.QUIM[qi], "Química")]))
        days.append(("Terça", [item(P.PORT[pi], "Português"), item(P.FIS[fi], "Física")]))
        days.append(("Quarta", [item(P.MAT[mi + 1], "Matemática"), item(P.QUIM[qi + 1], "Química")]))
        days.append(("Quinta", [item(P.PORT[pi + 1], "Português"), item(P.FIS[fi + 1], "Física")]))
        mi += 2; qi += 2; pi += 2; fi += 2
        sexB = item(P.ESP_B[w - 15], "Específicas") if w >= 15 else dict(t="Revisão da semana: questões do banco sobre os temas vistos", ap="", f="", area="Revisão", v="", vr="")
        days.append(("Sexta", [item(P.ESP_A[w - 1], "SMS" if w <= 5 else "Específicas"), sexB]))
        days.append(("Sábado", [dict(t="Questões mistas da semana (40 min) + caderno de erros (20 min)", ap="", f="", area="Questões", v="", vr=""),
                                 dict(t="Revisão espaçada: resumos de bolso das apostilas (D+1, D+7, D+30)", ap="", f="", area="Revisão", v="", vr="")]))
    else:
        rv = P.REVISAO[w - 22]
        for d, top in zip(["Segunda", "Terça", "Quarta", "Quinta", "Sexta"], rv):
            days.append((d, [dict(t=f"Revisão do que mais cai: {top}", ap="", f="", area="Revisão", v=video(top), vr=video_res(top)),
                             dict(t=f"Bateria de questões + caderno de erros: {top}", ap="", f="", area="Questões", v="", vr="")]))
        if w <= 25:
            nome, link = P.DOMINGOS[w]
            days.append(("Sábado", [dict(t=nome + " — parte 1 (questões 1 a 30, 2h)", ap="", f="", area="Simulado", link=link, v="", vr="")]))
    if w in P.DOMINGOS:
        nome, link = P.DOMINGOS[w]
        txt = nome + (" — parte 2 (questões 31 a 60) + correção com a resolução" if 22 <= w <= 25 else "")
        days.append(("Domingo", [dict(t=txt, ap="", f="", area="Simulado", link=link, v="", vr="")]))
    else:
        days.append(("Domingo", [dict(t="Descanso (ou recuperar uma sessão atrasada)", ap="", f="", area="Descanso", v="", vr="")]))
    WEEKS.append(dict(n=w, mes=(w - 1) // 4 + 1 if w <= 21 else 6, days=[dict(d=d, s=s) for d, s in days]))
assert mi == 42 and qi == 42 and pi == 42 and fi == 42

MESES = {1: "Mês 1 – Fundamentos sem pré-requisito", 2: "Mês 2 – Ferramentas de cálculo", 3: "Mês 3 – Termologia, equilíbrio e gramática da frase",
         4: "Mês 4 – Eletricidade, orgânica e processos", 5: "Mês 5 – Controle, equipamentos e fechamento do edital", 6: "Mês 6 – Revisão, provas e simulados"}

TOP_BAS = [item(t, "Português") for t in P.PORT[:29]] + [item(t, "Matemática") for t in P.MAT[:38]]
TOP_ESP = ([item(t, "Química") for t in P.QUIM[:33]] + [item(t, "Física") for t in P.FIS[:36]] +
           [item(t, "Bloco III / SMS") for t in P.ESP_A + P.ESP_B[1:4] + P.ESP_B[5:]])

# ---------------------------------------------------------------- o que mais cai (prova 2017 + editais)
MAIS_CAI = [
    ("Estequiometria, mol e cálculos com mistura", "Bloco I", 3, "Q23, Q35, Q37", "ap02", "estequiométricos", "Reagente limitante, pureza, massa de mistura e contagem de partículas com Avogadro."),
    ("Equilíbrio químico, Le Chatelier e Kps", "Bloco I", 3, "Q36, Q38, Q39", "ap03", "equilíbrio", "Cálculo de Kc com tabela, efeito de perturbações (CO2/HCO3⁻) e precipitação seletiva."),
    ("Termodinâmica, entalpia e máquinas térmicas", "Blocos I e II", 4, "Q21, Q43, Q44, Q46", "ap05", "máquinas térmicas", "ΔH = ΔU + VΔP, flash em válvula, ciclos com compressão em estágios e bomba de calor em coluna."),
    ("Circuitos elétricos e eletrônica (LED/diodo)", "Bloco I", 3, "Q22, Q30, Q31", "ap06", "cargas em movimento", "Resistor em série com carga nominal, LEDs em CA, condução no cobre."),
    ("Equipamentos: bombas, válvulas e permutadores", "Bloco III", 3, "Q56, Q57, Q58", "ap08", "bombas", "Espelho fixo, válvula borboleta, bomba alternativa (separação sucção/descarga)."),
    ("Controle de processo e transmissores", "Bloco III", 3, "Q53, Q54, Q55", "ap07", "controle de processo", "Diagrama de blocos (MV × PV), inundação de coluna, sinal 0,2–1,0 bar."),
    ("Hidrostática e estática", "Bloco II", 2, "Q48, Q49", "ap04", "hidrostática", "Empuxo com velocidade constante, atrito equilibrando a tração em roldana."),
    ("Gases e escalas de temperatura", "Bloco II", 2, "Q47, Q50", "ap05", "gases", "Escala linear própria e n ∝ PV/T."),
    ("Mecânica dos fluidos", "Bloco III", 2, "Q59, Q60", "ap08", "mecânica dos fluidos", "Regime turbulento e condição de não escorregamento."),
    ("SMS: mapa de risco e EPC", "Bloco III", 2, "Q51, Q52", "ap09", "sms", "Cores do mapa de risco e diferença EPI × EPC."),
    ("Funções inorgânicas e óxido-redução", "Bloco I", 2, "Q26, Q27", "ap01", "ácidos, bases", "Óxido anfótero e agente oxidante em três reações."),
    ("Orgânica: hidrocarbonetos e polímeros", "Bloco I", 2, "Q25, Q28", "ap03", "polímeros", "Poliéster × copolímero; classificar cadeias desenhadas."),
    ("Eletrostática e indução eletromagnética", "Bloco I", 2, "Q32, Q33", "ap06", "eletromagnetismo", "Linhas de campo e tensão induzida por ímã atravessando espira."),
    ("Metrologia e instrumentação", "Bloco I", 2, "Q34, Q40", "ap07", "metrologia", "Termopar e leitura de paquímetro de 0,05 mm."),
    ("Termoquímica e radiação eletromagnética", "Bloco II", 2, "Q41, Q42", "ap06", "radiação", "Entalpia de combustão com densidade; comparar λ, f, E e período."),
    ("Leis de Newton e soluções", "Bloco I", 2, "Q24, Q29", "ap04", "newton", "Sistema com contrapeso; concentração e diluição."),
    ("Português: crase, vírgula, concordância e regência", "Básicos", 5, "Q2, Q3, Q8, Q9, Q5", "ap10", "português", "Sempre: crase, vírgula de adjunto deslocado, SE apassivador, regência com relativo, colocação."),
    ("Português: interpretação, referência e conectivos", "Básicos", 3, "Q1, Q6, Q10", "ap10", "interpretação", "Definição no texto, retomada pronominal e relação entre frases."),
    ("Português: ortografia, hífen e porquês", "Básicos", 2, "Q4, Q7", "ap10", "ortografia", "Hífen de verbo + substantivo; o porquê."),
    ("Matemática: geometrias (plana, espacial, analítica)", "Básicos", 3, "Q17, Q18, Q19", "ap11", "geometria", "Sólidos inscritos, triângulo equilátero, reta perpendicular."),
    ("Matemática: exponencial, logaritmo e PG", "Básicos", 3, "Q12, Q13, Q15", "ap11", "log", "Condição de existência, aᵇ = 1, termo de PG pela soma."),
    ("Matemática: conjuntos, combinatória, matriz e porcentagem", "Básicos", 4, "Q11, Q14, Q16, Q20", "ap11", "combinatória", "Subconjuntos, casos com restrição, Vandermonde, aumentos sucessivos."),
]
MAIS_CAI = [dict(nome=a, bloco=b, n=n, ref=r, ap=ap, f=f, desc=d, v=video(a.split(":")[-1]), vr=video_res(a.split(":")[-1]))
            for a, b, n, r, ap, f, d in MAIS_CAI]

DATA = dict(questions=QS, texts=TEXTS, simulados=SIMULADOS, weeks=WEEKS, meses=MESES,
            apostilas=[dict(code=a["code"], file=a["file"], titulo=a["titulo"], sub=a["sub"], bloco=a["bloco"]) for a in APOSTILAS.values()],
            topBas=TOP_BAS, topEsp=TOP_ESP, maisCai=MAIS_CAI, res2017=RES2017)

# ---------------------------------------------------------------- saída
if OUT.exists():
    shutil.rmtree(OUT)
for d in ["apostilas", "pdf", "provas", "assets"]:
    (OUT / d).mkdir(parents=True)

(OUT / "assets" / "data.js").write_text("window.DATA=" + json.dumps(DATA, ensure_ascii=False).replace("</", "<\\/") + ";", encoding="utf-8")
shutil.copy(ROOT / "web" / "app.js", OUT / "assets" / "app.js")
shutil.copy(ROOT / "web" / "style.css", OUT / "assets" / "style.css")
shutil.copy(ROOT / "web" / "print.css", OUT / "assets" / "print.css")
shutil.copy(ROOT / "web" / "fb.js", OUT / "assets" / "fb.js")
import hashlib
def _bust(html, base):
    for f in ("assets/style.css", "assets/data.js", "assets/app.js"):
        h = hashlib.md5((base / f).read_bytes()).hexdigest()[:8]
        html = html.replace('"' + f + '"', '"' + f + "?v=" + h + '"')
    return html
(OUT / "index.html").write_text(_bust((ROOT / "web" / "index.html").read_text(encoding="utf-8"), OUT), encoding="utf-8")
shutil.copy(PROVA2017_SRC, OUT / "provas" / "Petrobras_2017_Tecnico_Operacao_Junior_Cesgranrio.pdf")

def page(title, body, extra_head=""):
    return f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title><link rel="stylesheet" href="../assets/print.css">{extra_head}</head><body>{body}</body></html>"""

def cover(kicker, title, sub):
    return f"""<section class="cover"><div class="kicker">{html.escape(kicker)}</div><h1>{html.escape(title)}</h1>
<p class="sub">{html.escape(sub)}</p><p class="cover-foot">Curso Técnico(a) de Operação Júnior · Petrobras · foco Cesgranrio</p></section>"""

md = markdown.Markdown(extensions=["tables", "sane_lists"])
for a in APOSTILAS.values():
    body_html = md.reset().convert(a["body"])
    body_html = re.sub(r"<blockquote>\s*<p><strong>(Já caiu[^<]*|Pegadinha[^<]*|Macete[^<]*|Dica[^<]*|Como a Cesgranrio cobra[^<]*|Por que estudar cedo[^<]*)</strong>",
                       lambda m: f'<blockquote class="call"><p><strong>{m.group(1)}</strong>', body_html)
    doc = cover(a["bloco"], a["titulo"], a["sub"]) + f'<main class="doc">{body_html}</main>'
    nav = '<nav class="topnav noprint"><a href="../index.html#/apostilas">← Voltar ao curso</a> · <a href="../pdf/' + a["file"] + '.pdf">Baixar PDF</a></nav>'
    (OUT / "apostilas" / f"{a['file']}.html").write_text(page(a["titulo"], nav + doc), encoding="utf-8")

def esc(s):
    return html.escape(s).replace("\n", "<br>")

def q_html(q, n, show=False):
    letters = "ABCDE"
    opts = "".join(f'<li class="{"ok" if show and i == q["gab"] else ""}"><b>({letters[i]})</b> {esc(o)}</li>' for i, o in enumerate(q["opts"]))
    res = f'<div class="res"><b>Gabarito: {letters[q["gab"]]}</b> — {esc(q["expl"])}</div>' if show else ""
    return f'<div class="q"><div class="qn">{n}</div><div class="qb"><p class="qt">{esc(q["enun"])}</p><ol class="opts">{opts}</ol>{res}</div></div>'

def section_title(i):
    return {0: "CONHECIMENTOS BÁSICOS — LÍNGUA PORTUGUESA", 10: "MATEMÁTICA", 20: "CONHECIMENTOS ESPECÍFICOS — BLOCO I", 40: "BLOCO II", 50: "BLOCO III"}.get(i)

for s in SIMULADOS:
    if s["tipo"] != "Completo":
        continue
    for show in (False, True):
        parts, seen = [], set()
        for i, qid in enumerate(s["qs"]):
            st = section_title(i)
            if st:
                parts.append(f'<h2 class="sec">{st}</h2>')
            q = QIDX[qid]
            if q["texto"] and q["texto"] not in seen:
                seen.add(q["texto"])
                t = TEXTS[q["texto"]]
                parts.append(f'<div class="texto"><h3>{esc(t["titulo"])}</h3>' + "".join(f"<p>{esc(p)}</p>" for p in t["corpo"].split("\n")) + '<p class="fonte">Texto elaborado para este curso.</p></div>')
            parts.append(q_html(q, i + 1, show))
        if not show:
            grid = "".join(f'<span>{i + 1:02d} <b>(&nbsp;&nbsp;)</b></span>' for i in range(60))
            parts.append(f'<h2 class="sec">FOLHA DE RESPOSTAS</h2><div class="grid">{grid}</div>')
        else:
            gab = "".join(f'<span>{i + 1:02d} <b>{"ABCDE"[QIDX[q]["gab"]]}</b></span>' for i, q in enumerate(s["qs"]))
            parts.insert(0, f'<h2 class="sec">GABARITO RÁPIDO</h2><div class="grid">{gab}</div>')
        kind = "Gabarito comentado" if show else "Caderno de questões · 4 horas"
        fname = f"{s['id']}_{'resolucao' if show else 'caderno'}"
        (OUT / "pdf" / f"_{fname}.html").write_text(page(s["titulo"], cover(kind, s["titulo"], s["desc"]) + '<main class="doc prova">' + "".join(parts) + "</main>"), encoding="utf-8")

rows = "".join(
    f'<div class="q"><div class="qn">{r["n"]}</div><div class="qb"><p class="qt"><b>{esc(r["area"])}</b> · {esc(r["tema"])}</p>'
    f'<div class="res"><b>Resposta: {r["gab"] or "ver figura"}</b>{" (provável — confira no PDF)" if r["status"] in ("provavel", "figura") and r["gab"] else ""} — {esc(r["expl"])}</div></div></div>'
    for r in RES2017)
(OUT / "pdf" / "_prova2017_resolucao.html").write_text(page("Resolução 2017", cover("Prova real · Cesgranrio 2017", "Resolução comentada: Técnico(a) de Operação Júnior", "Edital PSP RH 2017.1 · 60 questões resolvidas e explicadas") + '<main class="doc prova"><p class="aviso">Resolução elaborada para este curso. Onde a extração do PDF perdeu figuras ou símbolos, a questão está marcada como "ver figura" ou "provável". Confira sempre com o gabarito oficial publicado pela Cesgranrio.</p>' + rows + "</main>"), encoding="utf-8")

# plano em PDF
wk = []
for w in WEEKS:
    if w["n"] == 1 or WEEKS[w["n"] - 2]["mes"] != w["mes"]:
        wk.append(f'<h2 class="sec">{MESES[w["mes"]]}</h2>')
    cells = "".join(f'<tr><td class="d">{d["d"]}</td><td>' + "<br>".join(f'<span class="tag">{esc(s["area"])}</span> {esc(s["t"])}' for s in d["s"]) + "</td></tr>" for d in w["days"])
    wk.append(f'<table class="plan"><caption>Semana {w["n"]}</caption>{cells}</table>')
(OUT / "pdf" / "_plano.html").write_text(page("Plano de estudos", cover("2 horas por dia · 26 semanas", "Plano de Estudos em 6 Meses", "Português, Matemática, Química, Física e conhecimentos específicos intercalados em ordem de pré-requisito.") + '<main class="doc">' + "".join(wk) + "</main>"), encoding="utf-8")

# ---------------------------------------------------------------- PDFs via Chrome headless
def to_pdf(src, dst):
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--no-margins",
                    f"--print-to-pdf={dst}", src.resolve().as_uri()], check=True, capture_output=True, timeout=180)

if "--nopdf" not in sys.argv:
    import pymupdf
    for a in APOSTILAS.values():
        to_pdf(OUT / "apostilas" / f"{a['file']}.html", OUT / "pdf" / f"{a['file']}.pdf")
    for h in sorted((OUT / "pdf").glob("_*.html")):
        to_pdf(h, OUT / "pdf" / (h.stem[1:] + ".pdf"))
        h.unlink()
    # apostilas combinadas
    for name, codes in [("APOSTILA_COMPLETA_Especificas", ["ap01", "ap02", "ap03", "ap04", "ap05", "ap06", "ap07", "ap08", "ap09"]),
                        ("APOSTILA_COMPLETA_Basicas", ["ap10", "ap11"])]:
        out = pymupdf.open()
        for c in codes:
            out.insert_pdf(pymupdf.open(OUT / "pdf" / f"{APOSTILAS[c]['file']}.pdf"))
        out.save(OUT / "pdf" / f"{name}.pdf")
    # css de impressão não deve sumir: as páginas html das apostilas o usam
print("OK", len(QS), "questões;", len(SIMULADOS), "simulados;", len(APOSTILAS), "apostilas")

# ---------------------------------------------------------------- versão online (sem PDFs; prova como imagens)
if "--online" in sys.argv:
    import pymupdf
    ONL = ROOT / "online"
    if ONL.exists():
        shutil.rmtree(ONL)
    shutil.copytree(OUT / "assets", ONL / "assets")
    (ONL / "apostilas").mkdir(parents=True)
    for f in (OUT / "apostilas").glob("*.html"):
        t = f.read_text(encoding="utf-8")
        t = re.sub(r' · <a href="\.\./pdf/[^"]+">Baixar PDF</a>', "", t)
        (ONL / "apostilas" / f.name).write_text(t, encoding="utf-8")
    idx = (ROOT / "web" / "index.html").read_text(encoding="utf-8")
    idx = idx.replace("</title>", '</title>\n<meta name="claude:search" content="Curso preparatório para Técnico(a) de Operação Júnior da Petrobras no estilo da banca Cesgranrio. Tem plano de estudos de 6 meses com 2 horas por dia, apostilas, banco de questões com correção na hora, simulados cronometrados e a prova de 2017 resolvida. Funciona como uma plataforma de cursinho online, no computador e no celular.">', 1)
    idx = idx.replace('<script src="assets/data.js">', '<script>window.ONLINE=true</script>\n<script src="assets/data.js">', 1)
    (ONL / "index.html").write_text(_bust(idx, ONL), encoding="utf-8")
    pv = ONL / "provas"; (pv / "p2017").mkdir(parents=True)
    doc = pymupdf.open(PROVA2017_SRC)
    imgs = []
    for i, pg in enumerate(doc):
        name = f"p{i + 1:02d}.jpg"
        pg.get_pixmap(dpi=120).save(pv / "p2017" / name, jpg_quality=72)
        imgs.append(f'<figure><img src="p2017/{name}" alt="Página {i + 1} da prova" loading="lazy"><figcaption>Página {i + 1} de {doc.page_count}</figcaption></figure>')
    (pv / "prova2017.html").write_text(f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Prova 2017 – Técnico(a) de Operação Júnior</title><style>
body{{margin:0;background:#2a302e;font-family:"Segoe UI",system-ui,sans-serif;color:#fff}}
.top{{position:sticky;top:0;background:#14231f;padding:12px 16px;display:flex;gap:14px;flex-wrap:wrap;align-items:center;z-index:2}}
.top a{{color:#bfe3d8}} main{{max-width:900px;margin:0 auto;padding:16px 8px 60px}}
figure{{margin:0 0 18px}} img{{width:100%;height:auto;display:block;background:#fff;border-radius:4px}}
figcaption{{text-align:center;font-size:13px;color:#aab;margin-top:4px}}
</style></head><body><div class="top"><a href="../index.html#/provas">← Voltar ao curso</a><a href="../index.html#/prova2017">Ver a resolução comentada</a>
<span style="color:#aab;font-size:13px">Petrobras 2017 · Cesgranrio · 60 questões · 4 horas</span></div><main>{''.join(imgs)}</main></body></html>""", encoding="utf-8")
    print("online OK", sum(f.stat().st_size for f in ONL.rglob('*') if f.is_file()) // 1024, "KB")
