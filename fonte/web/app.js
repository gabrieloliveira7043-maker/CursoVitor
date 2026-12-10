(function () {
  "use strict";
  const D = window.DATA;
  const Q = {}; D.questions.forEach(q => (Q[q.id] = q));
  const AP = {}; D.apostilas.forEach(a => (AP[a.code] = a));
  const L = "ABCDE";
  const app = document.getElementById("app");
  const ON = !!window.ONLINE;
  if (ON) document.documentElement.classList.remove("gate-on");
  const P17 = ON ? "provas/prova2017.html" : "provas/Petrobras_2017_Tecnico_Operacao_Junior_Cesgranrio.pdf";
  // memória local + sincronização com a conta (online) para seguir entre computador e celular
  const mem = {};
  const ls = {
    get(k) { try { return localStorage.getItem("opj:" + k); } catch (e) { return null; } },
    set(k, v) { try { if (v === null) localStorage.removeItem("opj:" + k); else localStorage.setItem("opj:" + k, v); } catch (e) {} }
  };
  const SELF = document.currentScript && document.currentScript.src;
  let cloud = null; const pend = {};
  let user = null, syncState = ON ? "connecting" : "local", fbFail = false;
  const docId = k => k.replace(/[^A-Za-z0-9_-]/g, "_");
  const skipKey = k => k === "sideCollapsed" || k.startsWith("_");
  function send(k) {
    if (!cloud) return Promise.resolve();
    const raw = k in mem ? mem[k] : ls.get(k);
    const ref = cloud.col.doc(docId(k));
    return (raw === null || raw === undefined ? ref.delete() : ref.set({ k, v: raw, t: +(ls.get("_t:" + k) || Date.now()) })).catch(() => {});
  }
  function push(k) {
    if (!cloud || skipKey(k)) return;
    clearTimeout(pend[k]);
    pend[k] = setTimeout(() => { delete pend[k]; send(k); }, k.startsWith("simrun:") ? 8000 : 1200);
  }
  function flush() { return Promise.all(Object.keys(pend).map(k => { clearTimeout(pend[k]); delete pend[k]; return send(k); })); }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });
  window.addEventListener("pagehide", () => { flush(); });
  const localKeys = () => { try { return Object.keys(localStorage).filter(x => x.startsWith("opj:")).map(x => x.slice(4)).filter(k => !skipKey(k)); } catch (e) { return []; } };
  const store = {
    get(k, d) { const v = k in mem ? mem[k] : ls.get(k); if (v === null || v === undefined) return d; try { return JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { const s = JSON.stringify(v); mem[k] = s; ls.set(k, s); ls.set("_t:" + k, String(Date.now())); push(k); },
    del(k) { mem[k] = null; ls.set(k, null); ls.set("_t:" + k, String(Date.now())); push(k); },
    clearAll() { try { Object.keys(localStorage).filter(x => x.startsWith("opj:") && x !== "opj:sideCollapsed").forEach(x => localStorage.removeItem(x)); } catch (e) {} for (const k in mem) delete mem[k]; }
  };
  // junta o que está na nuvem com o que está neste aparelho: vale o mais recente de cada item
  async function attach(col) {
    const snap = await col.get();
    if (snap.metadata && snap.metadata.fromCache) throw new Error("offline");
    let changed = false; const seen = new Set();
    snap.docs.forEach(d => {
      const x = d.data(); if (!x || typeof x.k !== "string") return;
      seen.add(x.k);
      const lt = +(ls.get("_t:" + x.k) || 0);
      if ((x.t || 0) > lt) { mem[x.k] = x.v; ls.set(x.k, x.v); ls.set("_t:" + x.k, String(x.t || 0)); changed = true; }
    });
    cloud = { col };
    localKeys().filter(k => !seen.has(k)).forEach(push);
    return changed;
  }
  const onHome = () => /^#?\/?$/.test(location.hash);
  const refreshIfIdle = () => { if (!location.hash.startsWith("#/simulado/")) render(); };
  async function connectCloud() {
    if (!ON || !window.claude || !window.claude.use) { if (ON) { syncState = "local"; syncNote(); } return; }
    try {
      const [db, u] = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
      if (!db || !u) throw new Error("sem conta");
      const id = await u.id(); if (!id) throw new Error("sem id");
      const changed = await attach(db.collection("data/users/" + id));
      syncState = "cloud"; syncNote();
      if (changed) refreshIfIdle();
    } catch (e) { syncState = "local"; syncNote(); }
  }
  // site: conta Firebase (Google ou e-mail e senha). Sem login, o curso não abre.
  function connectFirebase() {
    showGate("loading");
    import(new URL("fb.js", SELF || location.href).href).then(() => {
      window.FB.onUser(async u => {
        cloud = null; user = u;
        if (!u) { syncState = "local"; acct(); showGate("form"); return; }
        let cleared = false;
        const last = ls.get("_uid");
        if (last && last !== u.uid) { store.clearAll(); cleared = true; }
        ls.set("_uid", u.uid);
        syncState = "connecting"; acct(); syncNote();
        hideGate();
        try { const changed = await attach(window.FB.col(u.uid)); syncState = "cloud"; if (changed || cleared) refreshIfIdle(); }
        catch (e) { syncState = "err"; if (cleared) refreshIfIdle(); }
        acct(); if (onHome()) render(); else syncNote();
      });
    }).catch(() => { fbFail = true; showGate("fail"); });
  }
  function noteText() {
    if (ON) return syncState === "cloud" ? "Progresso sincronizado com sua conta" : syncState === "connecting" ? "Conectando ao seu progresso…" : "Progresso salvo só neste aparelho";
    if (user) return syncState === "cloud" ? "Progresso salvo na nuvem" : syncState === "connecting" ? "Sincronizando seu progresso…" : "Sem conexão com a nuvem agora: o progresso fica salvo neste aparelho e sobe quando a conexão voltar";
    return fbFail ? "Progresso salvo só neste aparelho (o login não carregou agora)" : "Progresso salvo só neste aparelho";
  }
  function syncNote() {
    const el = document.getElementById("syncSt"); if (el) el.textContent = noteText();
  }
  function acct() {
    const box = document.getElementById("acct"); if (!box) return;
    if (ON) { box.hidden = true; return; }
    const dot = !user ? "off" : syncState === "cloud" ? "ok" : syncState === "connecting" ? "wait" : "off";
    if (!user) { box.innerHTML = ""; return; }
    box.innerHTML = `<div class="acct-st"><span class="dot ${dot}" aria-hidden="true"></span><span>${esc(noteText())}</span></div><div class="acct-who" title="${esc(user.email || "")}">${esc(user.name || user.email || "Sua conta")}</div><button class="acct-btn" id="acctOut">Sair da conta</button>`;
    const out = document.getElementById("acctOut");
    if (out) out.onclick = async () => {
      if (!(await ask("Sair da conta neste aparelho? Seu progresso continua salvo na nuvem e volta quando você entrar de novo.", "Sair", "Cancelar"))) return;
      await flush();
      try { await window.FB.logout(); } catch (e) {}
      store.clearAll(); render();
    };
  }
  let gate = null;
  const CHK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  function showGate(state) {
    document.documentElement.classList.add("gate-on");
    if (gate && gate.dataset.state === state) return;
    if (!gate) { gate = document.createElement("div"); gate.id = "gate"; gate.className = "gate"; document.body.appendChild(gate); }
    gate.dataset.state = state;
    gate.innerHTML = `<section class="gate-brand">
        <div class="gate-k">Curso preparatório · Petrobras</div>
        <h2>Técnico(a) de Operação Júnior</h2>
        <p>Preparação no estilo Cesgranrio, 2 horas por dia, do zero até a prova.</p>
        <ul class="gate-list">
          <li>${CHK}<span>Plano de 6 meses na ordem certa dos assuntos</span></li>
          <li>${CHK}<span>${D.questions.length} questões com correção e explicação na hora</span></li>
          <li>${CHK}<span>Simulados cronometrados com gabarito comentado</span></li>
          <li>${CHK}<span>Prova de 2017 resolvida e comentada</span></li>
        </ul>
      </section>
      <main class="gate-main"><div class="gate-card"></div></main>`;
    const card = gate.querySelector(".gate-card");
    if (state === "loading") card.innerHTML = `<div class="gate-load" role="status"><span class="spin" aria-hidden="true"></span>Carregando…</div>`;
    else if (state === "fail") {
      card.innerHTML = `<h1>Não foi possível conectar</h1><p class="muted">O login precisa de internet. Confira sua conexão e tente de novo.</p><button class="btn primary wide" type="button">Tentar de novo</button>`;
      card.querySelector("button").onclick = () => location.reload();
    } else { card.appendChild(loginForm()); card.querySelector(".gbtn").focus({ preventScroll: true }); }
  }
  function hideGate() { document.documentElement.classList.remove("gate-on"); if (gate) { gate.remove(); gate = null; } }
  function loginForm() {
    const f = document.createElement("form"); f.className = "login"; f.noValidate = true;
    f.setAttribute("aria-labelledby", "lgT");
    f.innerHTML = `<h1 id="lgT">Entre para estudar</h1>
      <p class="muted">Use sua conta Google ou seu e-mail. Seu progresso fica salvo e acompanha você no computador e no celular.</p>
      <button type="button" class="btn gbtn" data-a="google"><svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Continuar com o Google</button>
      <div class="or"><span>ou com e-mail e senha</span></div>
      <label class="fld">E-mail<input type="email" name="e" autocomplete="email" inputmode="email" required></label>
      <label class="fld">Senha<input type="password" name="p" autocomplete="current-password" minlength="6" required></label>
      <p class="lgerr" role="alert" aria-live="polite"></p>
      <div class="links"><button type="submit" class="btn primary" data-a="login">Entrar</button><button type="button" class="btn" data-a="signup">Criar conta</button></div>
      <div class="links lgsmall"><button type="button" class="linkbtn" data-a="reset">Esqueci a senha</button></div>`;
    const err = f.querySelector(".lgerr"), E = f.elements.e, Pw = f.elements.p;
    const say = (m, ok) => { err.textContent = m || ""; err.classList.toggle("ok", !!ok); };
    const busy = b => f.querySelectorAll("button").forEach(x => (x.disabled = b));
    async function run(a) {
      const em = E.value.trim(), pw = Pw.value;
      if (a !== "google") {
        if (!em) { say("Digite seu e-mail."); E.focus(); return; }
        if (a !== "reset" && pw.length < 6) { say(a === "signup" ? "Crie uma senha com pelo menos 6 caracteres." : "Digite sua senha."); Pw.focus(); return; }
      }
      say(""); busy(true);
      try {
        if (a === "google") await window.FB.google();
        else if (a === "login") await window.FB.login(em, pw);
        else if (a === "signup") await window.FB.signup(em, pw);
        else if (a === "reset") { await window.FB.reset(em); busy(false); say("Enviamos um link para " + em + " para você criar uma senha nova. Confira também o spam.", true); }
      } catch (e) { busy(false); const m = window.FB.msg(e); if (m) say(m); }
    }
    f.onsubmit = e => { e.preventDefault(); run("login"); };
    f.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b && b.type !== "submit") run(b.dataset.a); });
    return f;
  }

  // diálogo próprio (o visualizador online bloqueia alert/confirm)
  function ask(msg, okLabel, cancelLabel) {
    return new Promise(res => {
      const w = document.createElement("div"); w.className = "dlg";
      w.innerHTML = `<div class="dlg-box" role="dialog" aria-modal="true"><p></p><div class="links">${cancelLabel ? `<button class="btn" data-r="0"></button>` : ""}<button class="btn primary" data-r="1"></button></div></div>`;
      w.querySelector("p").textContent = msg;
      w.querySelector('[data-r="1"]').textContent = okLabel || "OK";
      if (cancelLabel) w.querySelector('[data-r="0"]').textContent = cancelLabel;
      const prev = document.activeElement;
      const done = v => { w.remove(); document.removeEventListener("keydown", onKey); if (prev && prev.focus) prev.focus({ preventScroll: true }); res(v); };
      const onKey = e => { if (e.key === "Escape") done(false); };
      w.onclick = e => { const b = e.target.closest("[data-r]"); if (b) done(b.dataset.r === "1"); else if (e.target === w && cancelLabel) done(false); };
      document.addEventListener("keydown", onKey);
      document.body.appendChild(w); w.querySelector('[data-r="1"]').focus();
    });
  }
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nl = s => esc(s).replace(/\n/g, "<br>");
  const blocoName = { BAS: "Básicas", B1: "Bloco I", B2: "Bloco II", B3: "Bloco III" };
  const isBas = q => q.bloco === "BAS";
  const apLink = code => code && AP[code] ? `<a class="btn sm" href="apostilas/${AP[code].file}.html">Apostila</a>` : "";
  const vidLink = (u, label) => u ? `<a class="btn sm" target="_blank" rel="noopener" href="${esc(u)}">${label || "Videoaula ↗"}</a>` : "";
  const qLink = (f, bas) => f ? `<a class="btn sm" href="#/questoes?banco=${bas ? "bas" : "all"}&f=${encodeURIComponent(f)}">Praticar</a>` : "";

  function params(h) {
    const p = {}; const i = h.indexOf("?");
    if (i >= 0) h.slice(i + 1).split("&").forEach(kv => { const [k, v] = kv.split("="); p[k] = decodeURIComponent(v || ""); });
    return p;
  }
  function matchF(q, f) {
    if (!f) return true;
    const t = (q.tema + " " + q.area).toLowerCase();
    return t.includes(f.toLowerCase());
  }
  function answered() { return store.get("ans", {}); }

  // ------------------------------------------------------------ views
  const V = {};

  V.home = () => {
    const ans = answered(); const ids = Object.keys(ans);
    const ok = ids.filter(i => ans[i].ok).length;
    const plan = store.get("plan", {}); const totalS = D.weeks.reduce((a, w) => a + w.days.reduce((b, d) => b + d.s.length, 0), 0);
    const done = Object.values(plan).filter(Boolean).length;
    const sims = D.simulados.filter(s => store.get("sim:" + s.id, null)).length;
    return `
    <div class="kicker">Petrobras · Nível médio · Ênfase Operação</div>
    <h1>Curso Técnico(a) de Operação Júnior</h1>
    <p class="lead">Preparação completa no estilo da Fundação Cesgranrio, montada a partir do edital Petrobras 2023 (Ênfase 8 – Operação), do edital Petrobras 2018, do edital Transpetro 2026 (Cesgranrio) e da prova real de Técnico de Operação Júnior de 2017.</p>
    <div class="stats">
      <div class="stat"><b>${Math.round(100 * done / totalS)}%</b><span>do plano concluído</span></div>
      <div class="stat"><b>${ids.length}/${D.questions.length}</b><span>questões respondidas</span></div>
      <div class="stat"><b>${ids.length ? Math.round(100 * ok / ids.length) : 0}%</b><span>de acerto no banco</span></div>
      <div class="stat"><b>${sims}/${D.simulados.length}</b><span>simulados feitos</span></div>
    </div>
    <div class="card">
      <h2>Como é a prova (formato Cesgranrio)</h2>
      <p class="muted small">Mesmo formato da prova de 2017 e do edital Transpetro 2026: 60 questões de 5 alternativas, 1 ponto cada, 4 horas.</p>
      <div class="exam">
        <div class="p"><b>10</b>Língua Portuguesa</div><div class="m"><b>10</b>Matemática</div>
        <div class="x1"><b>20</b>Bloco I</div><div class="x2"><b>10</b>Bloco II</div><div class="x3"><b>10</b>Bloco III</div>
      </div>
      <p class="small"><b>Bloco I</b>: química geral e inorgânica, estequiometria, soluções, equilíbrio, orgânica, Newton, eletrostática, circuitos, eletromagnetismo, termodinâmica, metrologia e instrumentação. <b>Bloco II</b>: estática, cinemática, energia, termologia, máquinas térmicas, termoquímica, radiação, hidrostática, gases. <b>Bloco III</b>: controle de processo, operações unitárias, equipamentos, mecânica dos fluidos, transmissores e SMS.</p>
    </div>
    <h2>Por onde começar</h2>
    <div class="grid">
      <a class="tile" href="#/metodo"><h3>1. Método 2h/dia</h3><p>Como dividir as 2 horas, revisão espaçada e caderno de erros.</p></a>
      <a class="tile" href="#/plano"><h3>2. Plano de 6 meses</h3><p>26 semanas, matérias intercaladas na ordem certa de pré-requisitos.</p></a>
      <a class="tile" href="#/maiscai"><h3>3. O que mais cai</h3><p>Ranking dos temas da prova de 2017 com material e treino.</p></a>
      <a class="tile" href="#/teoria/basica"><h3>Aulas básicas</h3><p>Português e Matemática: apostila + busca de videoaulas por tópico.</p></a>
      <a class="tile" href="#/teoria/especifica"><h3>Aulas específicas</h3><p>Química, Física, instrumentação, equipamentos, operações e SMS.</p></a>
      <a class="tile" href="#/apostilas"><h3>Apostilas em PDF</h3><p>11 apostilas com teoria, fórmulas e "já caiu na Cesgranrio".</p></a>
      <a class="tile" href="#/questoes?banco=esp"><h3>Banco de questões</h3><p>${D.questions.length} questões autorais no estilo Cesgranrio, com correção na hora.</p></a>
      <a class="tile" href="#/simulados"><h3>Simulados</h3><p>Completos (60), básicos (20) e específicos (40), com cronômetro e gabarito comentado.</p></a>
      <a class="tile" href="#/provas"><h3>Provas anteriores</h3><p>Prova real de 2017 em PDF, resolução comentada e onde achar as outras.</p></a>
    </div>
    <div class="note"><b id="syncSt">${esc(noteText())}</b><br>${ON ? "Plano, questões e simulados ficam salvos na sua conta Claude: abra este mesmo link no computador ou no celular e continue de onde parou." : user ? "Plano, questões e simulados ficam salvos na sua conta: entre com o mesmo login no computador ou no celular e continue de onde parou." : ""}</div>`;
  };

  V.metodo = () => `
    <div class="kicker">Método</div><h1>Como estudar 2 horas por dia e fechar o edital</h1>
    <p class="lead">O plano tem 26 semanas: 21 para ver todo o edital e 5 de revisão, provas anteriores e simulados. Cada dia útil tem duas sessões de matérias diferentes (intercalação), sempre teoria curta + muitas questões.</p>
    <div class="card"><h2>A sessão diária (120 min)</h2>
      <table class="res">
        <tr><th>Tempo</th><th>O que fazer</th></tr>
        <tr><td>0–10 min</td><td><b>Revisão espaçada</b>: releia o "Resumo de bolso" dos temas de ontem (D+1), de 7 dias atrás (D+7) e de 30 dias atrás (D+30). Tente lembrar antes de olhar.</td></tr>
        <tr><td>10–60 min</td><td><b>Sessão 1</b>: 20 min de videoaula (velocidade 1,25–1,5×) ou leitura da apostila → 30 min de questões do tema no banco.</td></tr>
        <tr><td>60–65 min</td><td>Pausa: levante, beba água.</td></tr>
        <tr><td>65–115 min</td><td><b>Sessão 2</b>: outra matéria, mesmo esquema (20 min teoria + 30 min questões).</td></tr>
        <tr><td>115–120 min</td><td><b>Caderno de erros</b>: anote cada questão errada em uma linha: o tema, o motivo do erro e a regra certa.</td></tr>
      </table>
    </div>
    <div class="card"><h2>As 6 regras do método</h2>
      <ol>
        <li><b>Questão é o centro.</b> A teoria serve para resolver questão. Assim que entender o básico, vá para o banco.</li>
        <li><b>Intercale matérias.</b> Cada dia tem duas matérias diferentes; isso melhora a retenção e evita cansaço.</li>
        <li><b>Respeite a ordem.</b> O plano foi montado para nada depender de algo que você ainda não viu: mol antes de soluções, logaritmo antes de pH, regência antes de crase, hidrostática antes de medição de pressão, Bernoulli antes de bombas, eletricidade antes de termopar e transmissores.</li>
        <li><b>Sábado é dia de consolidar</b>: questões mistas da semana + caderno de erros + resumos de bolso.</li>
        <li><b>Domingo é descanso</b>, ou recuperação de sessão atrasada, e, em algumas semanas, simulado.</li>
        <li><b>Mês 6 é de prova</b>: revisão dirigida pelo ranking do que mais cai, a prova real de 2017 e 3 simulados completos de 4 horas.</li>
      </ol>
    </div>
    <div class="card"><h2>Estratégia de prova Cesgranrio</h2>
      <ul>
        <li>4 horas para 60 questões ≈ 3,5 min por questão + 30 min para o cartão-resposta.</li>
        <li>Faça primeiro Português e as questões conceituais de Bloco III (rápidas); deixe as contas longas de Bloco I e II para depois.</li>
        <li>Leia o comando: "correta", "EXCETO", "mais próximo de". A Cesgranrio adora a alternativa "quase certa".</li>
        <li>Em contas, olhe as alternativas antes: muitas vezes basta a ordem de grandeza.</li>
        <li>Não deixe nada em branco (não há penalidade por erro no formato 2017/Transpetro).</li>
      </ul>
    </div>
    <a class="btn primary" href="#/plano">Ir para o plano de 6 meses →</a>`;

  V.plano = (p) => {
    const plan = store.get("plan", {});
    const mes = +(p.mes || store.get("planMes", 1));
    const tabs = Object.keys(D.meses).map(m => `<button class="${+m === mes ? "on" : ""}" data-mes="${m}">Mês ${m}</button>`).join("");
    const weeks = D.weeks.filter(w => w.mes === mes).map(w => {
      let tot = 0, dn = 0;
      const days = w.days.map((d, di) => `<div class="day"><div class="dn">${d.d}</div><div>${d.s.map((s, si) => {
        const k = `${w.n}-${di}-${si}`; tot++; if (plan[k]) dn++;
        const link = s.link ? `<a class="btn sm primary" href="${s.link}">Abrir</a>` : "";
        return `<div class="sess ${plan[k] ? "done" : ""}"><label><input type="checkbox" data-k="${k}" ${plan[k] ? "checked" : ""}><span><span class="pill ${esc(s.area)}">${esc(s.area)}</span> <span class="st">${esc(s.t)}</span></span></label>
          <span class="links">${link}${apLink(s.ap)}${vidLink(s.v)}${qLink(s.f, s.area === "Português" || s.area === "Matemática")}</span></div>`;
      }).join("")}</div></div>`).join("");
      const pct = Math.round(100 * dn / tot);
      return `<details class="week" ${dn < tot && !store.get("w" + w.n + "c", false) ? "" : ""}><summary><span>Semana ${w.n}</span><span class="muted small">${dn}/${tot}</span><span class="prog"><i style="width:${pct}%"></i></span></summary>${days}</details>`;
    }).join("");
    return `<div class="kicker">Plano de estudos</div><h1>Plano de 6 meses (2h por dia)</h1>
      <p class="lead">Marque cada sessão concluída. Os links levam à apostila do tema, a uma busca de videoaulas e às questões do banco filtradas pelo assunto.</p>
      <div class="links">${ON ? "" : `<a class="btn" href="pdf/plano.pdf">Baixar o plano em PDF</a>`} <a class="btn" href="#/metodo">Ver o método</a></div>
      <div class="tabs">${tabs}</div><h2>${esc(D.meses[mes])}</h2>${weeks}`;
  };

  function topicsView(list, title, lead, bas) {
    const groups = {};
    list.forEach(t => (groups[t.area] = groups[t.area] || []).push(t));
    return `<div class="kicker">Aulas teóricas</div><h1>${title}</h1><p class="lead">${lead}</p>
      <div class="note">As videoaulas abrem uma busca no YouTube já filtrada pelo tópico (escolha a aula de um professor de concursos e confira a duração). A apostila de cada tópico traz a teoria completa e o que já caiu na Cesgranrio.</div>
      ${Object.entries(groups).map(([g, ts]) => `<div class="card"><h2>${esc(g)}</h2>${ts.map((t, i) => `<div class="topic"><span><span class="muted small">${String(i + 1).padStart(2, "0")}</span> ${esc(t.t)}</span><span class="links">${apLink(t.ap)}${vidLink(t.v, "Videoaula ↗")}${qLink(t.f, bas)}</span></div>`).join("")}</div>`).join("")}`;
  }
  V.teoria = (p, rest) => rest === "basica"
    ? topicsView(D.topBas, "Aulas teóricas básicas", "Língua Portuguesa e Matemática na ordem do plano. Português segue a lógica: classes de palavras → termos da oração → concordância → regência → crase → pontuação → coesão. Matemática: álgebra → funções → exponencial/log → progressões → combinatória → matrizes → geometrias.", true)
    : topicsView(D.topEsp, "Aulas teóricas específicas", "Química, Física e os conteúdos do Bloco III (instrumentação, controle, fluidos, equipamentos, operações unitárias, refino e SMS), na ordem de pré-requisitos.", false);

  V.apostilas = () => `<div class="kicker">Material</div><h1>Apostilas em PDF</h1>
    <p class="lead">Escritas para o estilo de cobrança da Petrobras/Cesgranrio: teoria direta, tabelas, fórmulas, pegadinhas, as questões de 2017 que caíram sobre cada tema e um resumo de bolso no fim.</p>
    ${ON ? "" : `<div class="grid" style="margin-bottom:18px">
      <a class="tile" href="pdf/APOSTILA_COMPLETA_Especificas.pdf"><h3>Apostila completa: Específicas</h3><p>Blocos I, II e III em um único PDF.</p></a>
      <a class="tile" href="pdf/APOSTILA_COMPLETA_Basicas.pdf"><h3>Apostila completa: Básicas</h3><p>Português e Matemática em um único PDF.</p></a>
      <a class="tile" href="pdf/plano.pdf"><h3>Plano de estudos</h3><p>As 26 semanas para imprimir.</p></a>
    </div>`}
    ${D.apostilas.map(a => `<div class="card"><div class="kicker">${esc(a.bloco)}</div><h3>${esc(a.titulo)}</h3><p class="muted small">${esc(a.sub)}</p>
      <div class="links">${ON ? `<a class="btn sm primary" href="apostilas/${a.file}.html">Abrir apostila</a>` : `<a class="btn sm primary" href="pdf/${a.file}.pdf">PDF</a><a class="btn sm" href="apostilas/${a.file}.html">Ler no navegador</a>`}</div></div>`).join("")}`;

  V.maiscai = () => {
    const max = Math.max(...D.maisCai.map(m => m.n));
    const sorted = D.maisCai.slice().sort((a, b) => b.n - a.n);
    return `<div class="kicker">Prioridade</div><h1>O que mais cai</h1>
    <p class="lead">Ranking montado a partir da prova real de Técnico(a) de Operação Júnior 2017 (Cesgranrio), cruzado com os editais de 2018, 2023 e Transpetro 2026. O número indica quantas questões de 2017 caíram no tema.</p>
    <div class="note">Base estatística: uma prova completa de Operação (2017), a única deste cargo entre os arquivos enviados. Use o ranking como prioridade de revisão, não como garantia: todo o edital pode cair.</div>
    ${sorted.map((m, i) => `<div class="card rank"><div class="pos">${i + 1}</div><div>
      <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3 style="margin:0">${esc(m.nome)}</h3><span class="pill">${esc(m.bloco)}</span></div>
      <div class="bar"><i style="width:${100 * m.n / max}%"></i></div>
      <p class="small" style="margin-top:6px"><b>${m.n} questões em 2017</b> (${esc(m.ref)}). ${esc(m.desc)}</p>
      <div class="links">${apLink(m.ap)}${vidLink(m.v, "Videoaula ↗")}${vidLink(m.vr, "Questões resolvidas em vídeo ↗")}${qLink(m.f, m.bloco === "Básicos")}<a class="btn sm" href="#/prova2017">Ver resolução 2017</a></div>
    </div></div>`).join("")}`;
  };

  // ---------- banco de questões
  function qCard(q, n, mode, state) {
    // mode: "practice" | "solved"
    const st = state || {};
    const lock = mode === "solved" || st.a != null;
    const opts = q.opts.map((o, i) => {
      let cls = "";
      if (lock) { if (i === q.gab) cls = "right"; else if (st.a === i) cls = "wrong"; }
      return `<li class="${cls}" data-i="${i}"${lock ? "" : ' tabindex="0" role="button"'}><b>(${L[i]})</b><span>${nl(o)}</span></li>`;
    }).join("");
    const tx = q.texto ? `<details class="tx"><summary>Ver texto: ${esc(D.texts[q.texto].titulo)}</summary><div class="texto">${D.texts[q.texto].corpo.split("\n").map(p => `<p>${esc(p)}</p>`).join("")}</div></details>` : "";
    const ex = lock ? `<div class="expl"><b>Gabarito: ${L[q.gab]}.</b> ${nl(q.expl)}</div>` : "";
    return `<div class="q ${lock ? "locked" : ""}" data-id="${q.id}"><div class="qhead"><span class="qnum">${n}</span><span class="pill ${q.bloco}">${blocoName[q.bloco]}</span><span>${esc(q.area)} · ${esc(q.tema)}</span>
      ${st.a != null ? `<span class="${st.ok ? "tag-ok" : "tag-prov"}">${st.ok ? "✓ acertou" : "✗ errou"}</span>` : ""}</div>${tx}<p class="qt">${nl(q.enun)}</p><ol class="opts">${opts}</ol>${ex}</div>`;
  }

  function bancoList(p) {
    const banco = p.banco || "all";
    return D.questions.filter(q => (banco === "bas" ? isBas(q) : banco === "esp" ? !isBas(q) : true) && (!p.area || q.area === p.area) && (!p.bloco || q.bloco === p.bloco) && matchF(q, p.f));
  }
  function filtersBar(p, route) {
    const banco = p.banco || "all";
    const pool = D.questions.filter(q => (banco === "bas" ? isBas(q) : banco === "esp" ? !isBas(q) : true));
    const areas = [...new Set(pool.map(q => q.area))];
    const temas = [...new Set(pool.map(q => q.tema))].sort();
    return `<div class="filters" data-route="${route}">
      <select data-p="banco"><option value="bas" ${banco === "bas" ? "selected" : ""}>Básicas</option><option value="esp" ${banco === "esp" ? "selected" : ""}>Específicas</option><option value="all" ${banco === "all" ? "selected" : ""}>Todas</option></select>
      ${banco !== "bas" ? `<select data-p="bloco"><option value="">Todos os blocos</option>${["B1", "B2", "B3"].map(b => `<option value="${b}" ${p.bloco === b ? "selected" : ""}>${blocoName[b]}</option>`).join("")}</select>` : ""}
      <select data-p="area"><option value="">Todas as áreas</option>${areas.map(a => `<option ${p.area === a ? "selected" : ""}>${esc(a)}</option>`).join("")}</select>
      <select data-p="f"><option value="">Todos os temas</option>${temas.map(t => `<option ${p.f && t.toLowerCase() === p.f.toLowerCase() ? "selected" : ""}>${esc(t)}</option>`).join("")}${p.f && !temas.some(t => t.toLowerCase() === p.f.toLowerCase()) ? `<option selected value="${esc(p.f)}">contém: ${esc(p.f)}</option>` : ""}</select>
      ${route === "questoes" ? `<select data-p="st"><option value="">Todas</option><option value="nao" ${p.st === "nao" ? "selected" : ""}>Não respondidas</option><option value="err" ${p.st === "err" ? "selected" : ""}>Que errei</option></select>
      <button class="btn sm" id="resetQ">Zerar respostas deste filtro</button>` : ""}
    </div>`;
  }

  V.questoes = (p) => {
    const ans = answered();
    let list = bancoList(p);
    if (p.st === "nao") list = list.filter(q => !ans[q.id]);
    if (p.st === "err") list = list.filter(q => ans[q.id] && !ans[q.id].ok);
    const done = list.filter(q => ans[q.id]); const ok = done.filter(q => ans[q.id].ok).length;
    const title = (p.banco || "all") === "bas" ? "Banco de questões básicas" : (p.banco || "all") === "esp" ? "Banco de questões específicas" : "Banco de questões";
    return `<div class="kicker">Treino</div><h1>${title}</h1>
      <p class="lead">Questões autorais no estilo Cesgranrio, cobrindo todo o edital. Clique na alternativa: a correção e a explicação aparecem na hora.</p>
      ${filtersBar(p, "questoes")}
      <p class="small muted">${list.length} questões · respondidas: ${done.length} · acertos: ${ok}${done.length ? ` (${Math.round(100 * ok / done.length)}%)` : ""}</p>
      ${list.map((q, i) => qCard(q, i + 1, "practice", ans[q.id])).join("") || "<p>Nenhuma questão com esse filtro.</p>"}`;
  };

  V.resolucoes = (p) => {
    const list = bancoList(p);
    const bas = (p.banco || "all") === "bas";
    return `<div class="kicker">Resolução de questões</div><h1>Resolução comentada: ${bas ? "básicas" : "específicas"}</h1>
      <p class="lead">Todas as questões do banco com gabarito e explicação passo a passo. Use para estudar um tema "lendo questões" ou para conferir o raciocínio depois de treinar.</p>
      <div class="note">Para ver resoluções em vídeo de questões reais da Cesgranrio sobre o mesmo tema, use o botão "Questões resolvidas em vídeo" de cada tema na página <a href="#/maiscai">O que mais cai</a> ou nas aulas teóricas.</div>
      ${filtersBar(p, "resolucoes")}
      ${list.map((q, i) => qCard(q, i + 1, "solved")).join("")}`;
  };

  // ---------- simulados
  V.simulados = (p, rest) => {
    const res = rest === "resolucoes";
    const groups = ["Completo", "Básico", "Específico"];
    return `<div class="kicker">Simulados</div><h1>${res ? "Resolução dos simulados" : "Simulados no formato Cesgranrio"}</h1>
      <p class="lead">${res ? "Gabarito comentado de cada simulado, questão por questão." : "Respeitam a distribuição da prova: 10 Português, 10 Matemática, 20 Bloco I, 10 Bloco II e 10 Bloco III. Cronômetro com o tempo proporcional da prova real (4h para 60 questões)."}</p>
      <div class="note">Os simulados Específicos 1–3 e Básicos 1–3 usam as mesmas questões das partes correspondentes dos Simulados Completos 1–3: faça um ou outro. O Simulado Básico 4 tem questões exclusivas. Todas as questões dos simulados também estão no banco.</div>
      ${groups.map(g => `<h2>${g === "Completo" ? "Simulados completos (60 questões · 4h)" : g === "Básico" ? "Simulados de básicas (10 Port. + 10 Mat. · 1h20)" : "Simulados de específicas (20 + 10 + 10 · 2h40)"}</h2><div class="grid">${D.simulados.filter(s => s.tipo === g).map(s => {
        const r = store.get("sim:" + s.id, null);
        return `<div class="tile"><h3>${esc(s.titulo)}</h3><p>${esc(s.desc)}</p>
          ${r ? `<p class="small" style="margin-top:8px"><b>Última nota: ${r.ok}/${s.qs.length}</b> (${new Date(r.t).toLocaleDateString("pt-BR")})</p>` : ""}
          <div class="links" style="margin-top:10px">${res ? "" : `<a class="btn sm primary" href="#/simulado/${s.id}">Fazer simulado</a>`}<a class="btn sm" href="#/simulado/${s.id}/resolucao">Resolução</a>
          ${s.tipo === "Completo" && !ON ? `<a class="btn sm" href="pdf/${s.id}_caderno.pdf">Caderno PDF</a><a class="btn sm" href="pdf/${s.id}_resolucao.pdf">Gabarito PDF</a>` : ""}</div></div>`;
      }).join("")}</div>`).join("")}`;
  };

  let timerId = null;
  function secTitle(s, i) {
    const q = Q[s.qs[i]], prev = i ? Q[s.qs[i - 1]] : null;
    const key = q.bloco === "BAS" ? q.area : q.bloco;
    const pk = prev ? (prev.bloco === "BAS" ? prev.area : prev.bloco) : null;
    if (key === pk) return "";
    const names = { "Português": "CONHECIMENTOS BÁSICOS — LÍNGUA PORTUGUESA", "Matemática": "CONHECIMENTOS BÁSICOS — MATEMÁTICA", B1: "CONHECIMENTOS ESPECÍFICOS — BLOCO I", B2: "CONHECIMENTOS ESPECÍFICOS — BLOCO II", B3: "CONHECIMENTOS ESPECÍFICOS — BLOCO III" };
    return `<div class="sec">${names[key]}</div>`;
  }
  function textBefore(s, i, seen) {
    const q = Q[s.qs[i]];
    if (!q.texto || seen.has(q.texto)) return "";
    seen.add(q.texto);
    const t = D.texts[q.texto];
    return `<div class="texto"><h3>${esc(t.titulo)}</h3>${t.corpo.split("\n").map(p => `<p>${esc(p)}</p>`).join("")}<p class="small muted">Texto elaborado para este curso.</p></div>`;
  }
  function scoreHtml(s, sheet) {
    const parts = {};
    s.qs.forEach((id, i) => { const q = Q[id]; const k = q.bloco === "BAS" ? q.area : blocoName[q.bloco]; parts[k] = parts[k] || [0, 0]; parts[k][1]++; if (sheet[i] === q.gab) parts[k][0]++; });
    const tot = Object.values(parts).reduce((a, b) => a + b[0], 0);
    return `<div class="card"><h2>Resultado: ${tot}/${s.qs.length} (${Math.round(100 * tot / s.qs.length)}%)</h2><div class="score">${Object.entries(parts).map(([k, v]) => `<div><span class="small muted">${k}</span><b>${v[0]}/${v[1]}</b><div class="bar"><i style="width:${100 * v[0] / v[1]}%"></i></div></div>`).join("")}</div>
      <p class="small muted">Referência: nas seleções Petrobras costuma ser exigido um mínimo de acertos por prova (básicos e específicos) para não ser eliminado; confira o percentual no edital do seu concurso. Mire acima de 70% nos simulados.</p></div>`;
  }
  V.simulado = (p, rest) => {
    const [id, sub] = rest.split("/");
    const s = D.simulados.find(x => x.id === id);
    if (!s) return "<p>Simulado não encontrado.</p>";
    const saved = store.get("simrun:" + id, null);
    const result = store.get("sim:" + id, null);
    const solved = sub === "resolucao";
    if (solved) {
      const seen = new Set();
      return `<div class="kicker">Resolução</div><h1>${esc(s.titulo)}: gabarito comentado</h1>
        ${result ? scoreHtml(s, result.sheet) : ""}
        <div class="links" style="margin-bottom:12px"><a class="btn sm" href="#/simulados/resolucoes">← Todos os simulados</a>${s.tipo === "Completo" && !ON ? `<a class="btn sm" href="pdf/${s.id}_resolucao.pdf">Gabarito comentado em PDF</a>` : ""}</div>
        ${s.qs.map((qid, i) => secTitle(s, i) + textBefore(s, i, seen) + qCard(Q[qid], i + 1, "solved", result ? { a: result.sheet[i], ok: result.sheet[i] === Q[qid].gab } : null)).join("")}`;
    }
    const sheet = saved ? saved.sheet : Array(s.qs.length).fill(null);
    const seen = new Set();
    return `<div class="kicker">${esc(s.tipo)}</div><h1>${esc(s.titulo)}</h1><p class="muted">${esc(s.desc)} Tempo: ${Math.floor(s.minutos / 60)}h${s.minutos % 60 ? String(s.minutos % 60).padStart(2, "0") : ""}.</p>
      <div class="simbar"><span class="timer" id="timer">--:--</span>
        <button class="btn sm" id="simStart">${saved ? "Continuar cronômetro" : "Iniciar cronômetro"}</button>
        <span class="small muted" id="simCount"></span>
        <button class="btn sm primary" id="simEnd">Finalizar e corrigir</button>
        <button class="btn sm" id="simReset">Recomeçar</button></div>
      <div id="simQs" data-sim="${s.id}">${s.qs.map((qid, i) => {
        const q = Q[qid];
        return secTitle(s, i) + textBefore(s, i, seen) + `<div class="q" data-i="${i}"><div class="qhead"><span class="qnum">${i + 1}</span><span>${esc(q.area)}</span></div><p class="qt">${nl(q.enun)}</p><ol class="opts">${q.opts.map((o, j) => `<li class="${sheet[i] === j ? "sel" : ""}" data-j="${j}" tabindex="0" role="button" aria-pressed="${sheet[i] === j}"><b>(${L[j]})</b><span>${nl(o)}</span></li>`).join("")}</ol></div>`;
      }).join("")}</div>
      <p><button class="btn primary" id="simEnd2">Finalizar e corrigir</button></p>`;
  };

  // ---------- provas
  V.provas = () => `<div class="kicker">Provas anteriores</div><h1>Provas anteriores de Técnico(a) de Operação</h1>
    <p class="lead">Faça cada prova como se fosse o dia real: 4 horas, sem consulta, e só depois confira a resolução.</p>
    <div class="card"><h2>Petrobras 2017 · Técnico(a) de Operação Júnior · Cesgranrio</h2>
      <p class="small muted">Edital PSP RH 2017.1 · 60 questões (10 Port., 10 Mat., 20 Bloco 1, 10 Bloco 2, 10 Bloco 3). É a prova mais recente deste cargo feita pela Cesgranrio, a banca do próximo concurso.</p>
      <div class="links"><a class="btn primary" href="${P17}">Abrir a prova</a><a class="btn" href="#/prova2017">Resolução comentada (60 questões)</a>${ON ? "" : `<a class="btn" href="pdf/prova2017_resolucao.pdf">Resolução em PDF</a>`}</div></div>
    <div class="card"><h2>Outras provas para baixar</h2>
      <p>Dos arquivos enviados, só a prova de 2017 é de Técnico(a) de Operação. As demais provas antigas do cargo não estão incluídas aqui: baixe-as nos sites abaixo e salve na pasta <code>provas</code> deste curso.</p>
      <table class="res"><tr><th>Concurso</th><th>Banca</th><th>Onde procurar</th></tr>
        ${[["Petrobras 2023 (PSP RH 2023.2) · Ênfase Operação", "Cebraspe", "prova petrobras 2023 técnico operação cebraspe"],
           ["Petrobras 2014 / 2015 · Técnico(a) de Operação Júnior", "Cesgranrio", "prova petrobras 2014 técnico operação júnior cesgranrio"],
           ["Petrobras 2012 · Técnico(a) de Operação Júnior", "Cesgranrio", "prova petrobras 2012 técnico operação júnior cesgranrio"],
           ["Petrobras 2010 / 2011 · Técnico(a) de Operação Júnior", "Cesgranrio", "prova petrobras 2011 técnico operação júnior cesgranrio"],
           ["Transpetro · Técnico(a) de Operação Júnior (anos anteriores)", "Cesgranrio", "prova transpetro técnico operação júnior cesgranrio"],
           ["Petrobras Biocombustível / Liquigás · Técnico de Operação", "Cesgranrio", "prova técnico de operação cesgranrio petrobras biocombustível"]]
          .map(([n, b, s]) => `<tr><td>${n}</td><td>${b}</td><td><a target="_blank" rel="noopener" href="https://www.pciconcursos.com.br/provas/">PCI Concursos ↗</a> · <a target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(s + " pdf")}">Busca ↗</a></td></tr>`).join("")}
      </table>
      <p class="small muted" style="margin-top:8px">Ao baixar, prefira a fonte oficial (site da Cesgranrio ou do Cebraspe) ou um site de provas conhecido. O gabarito oficial sai junto com a prova.</p></div>`;

  V.prova2017 = () => `<div class="kicker">Resolução comentada</div><h1>Prova 2017: Técnico(a) de Operação Júnior</h1>
    <p class="lead">Abra a prova em PDF ao lado e confira questão por questão.</p>
    <div class="links" style="margin-bottom:12px"><a class="btn primary" href="${P17}">Abrir a prova</a>${ON ? "" : `<a class="btn" href="pdf/prova2017_resolucao.pdf">Resolução em PDF</a>`}</div>
    <div class="note">Esta resolução foi feita a partir do texto do PDF. Onde a extração perdeu uma figura ou um símbolo, a questão está marcada como <b>ver figura</b> ou <b>provável</b>: nesses casos o método de resolução está explicado, mas confirme a letra no gabarito oficial da Cesgranrio.</div>
    ${D.res2017.map(r => `<div class="q"><div class="qhead"><span class="qnum">${r.n}</span><span class="pill">${esc(r.area)}</span><span>${esc(r.tema)}</span>
      ${r.gab ? `<span class="${r.status === "ok" ? "tag-ok" : "tag-prov"}">Resposta: ${r.gab}${r.status === "ok" ? "" : " (provável)"}</span>` : `<span class="tag-prov">ver figura no PDF</span>`}</div>
      <div class="expl" style="margin-top:0">${nl(r.expl)}</div></div>`).join("")}`;

  // ------------------------------------------------------------ router
  let first = true;
  function render() {
    clearInterval(timerId);
    const h = location.hash.replace(/^#/, "") || "/";
    const path = h.split("?")[0];
    const p = params(h);
    const parts = path.split("/").filter(Boolean);
    const name = parts[0] || "home";
    const rest = parts.slice(1).join("/");
    const fn = V[name] || V.home;
    app.innerHTML = fn(p, rest);
    window.scrollTo(0, 0);
    if (!first) app.focus({ preventScroll: true });
    first = false;
    document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + h || (a.getAttribute("href") === "#" + path && !h.includes("?"))));
    closeMenu();
    if (name === "simulado" && !rest.includes("resolucao")) bindSim(rest);
  }

  // ------------------------------------------------------------ eventos
  app.addEventListener("change", e => {
    const t = e.target;
    if (t.matches("input[data-k]")) {
      const plan = store.get("plan", {}); plan[t.dataset.k] = t.checked; store.set("plan", plan);
      t.closest(".sess").classList.toggle("done", t.checked);
      const wk = t.closest("details"); const all = wk.querySelectorAll("input[data-k]"); const n = [...all].filter(x => x.checked).length;
      wk.querySelector(".prog i").style.width = (100 * n / all.length) + "%"; wk.querySelector("summary .muted").textContent = n + "/" + all.length;
    }
    if (t.matches(".filters select")) {
      const bar = t.closest(".filters"); const route = bar.dataset.route;
      const p = params(location.hash); p[t.dataset.p] = t.value;
      if (t.dataset.p === "banco") { delete p.area; delete p.f; delete p.bloco; }
      location.hash = "#/" + route + "?" + Object.entries(p).filter(([, v]) => v).map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&");
    }
  });
  app.addEventListener("click", e => {
    const tab = e.target.closest(".tabs button");
    if (tab) { store.set("planMes", +tab.dataset.mes); location.hash = "#/plano?mes=" + tab.dataset.mes; return; }
    if (e.target.id === "resetQ") {
      const ans = answered(); bancoList(params(location.hash)).forEach(q => delete ans[q.id]); store.set("ans", ans); render(); return;
    }
    const li = e.target.closest(".q:not(.locked) .opts li[data-i]");
    if (li) {
      const card = li.closest(".q"); const q = Q[card.dataset.id]; const i = +li.dataset.i;
      const ans = answered(); ans[q.id] = { a: i, ok: i === q.gab }; store.set("ans", ans);
      card.outerHTML = qCard(q, card.querySelector(".qnum").textContent, "practice", ans[q.id]);
    }
  });

  function bindSim(id) {
    const s = D.simulados.find(x => x.id === id); if (!s) return;
    const key = "simrun:" + id;
    let run = store.get(key, null) || { sheet: Array(s.qs.length).fill(null), left: s.minutos * 60, running: false };
    const timerEl = document.getElementById("timer"), countEl = document.getElementById("simCount");
    const fmt = x => `${Math.floor(x / 3600)}:${String(Math.floor(x % 3600 / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`;
    const upd = () => { timerEl.textContent = fmt(run.left); timerEl.classList.toggle("low", run.left < 600); countEl.textContent = run.sheet.filter(x => x != null).length + "/" + s.qs.length + " respondidas"; };
    const save = () => store.set(key, run);
    const tick = () => { run.left = Math.max(0, run.left - 1); upd(); if (run.left % 10 === 0) save(); if (!run.left) { clearInterval(timerId); timerId = null; save(); ask("Tempo esgotado! Clique em Finalizar e corrigir para ver o resultado."); } };
    upd();
    document.getElementById("simStart").onclick = e => {
      if (timerId) { clearInterval(timerId); timerId = null; e.target.textContent = "Continuar cronômetro"; save(); }
      else { timerId = setInterval(tick, 1000); e.target.textContent = "Pausar"; }
    };
    document.getElementById("simQs").onclick = e => {
      const li = e.target.closest("li[data-j]"); if (!li) return;
      const qd = li.closest(".q"); const i = +qd.dataset.i;
      run.sheet[i] = +li.dataset.j; qd.querySelectorAll("li").forEach(x => { x.classList.toggle("sel", x === li); x.setAttribute("aria-pressed", String(x === li)); }); save(); upd();
    };
    const finish = async () => {
      const blank = run.sheet.filter(x => x == null).length;
      if (blank && !(await ask(`Há ${blank} questões em branco. Finalizar mesmo assim?`, "Finalizar", "Voltar"))) return;
      clearInterval(timerId);
      const ok = run.sheet.filter((a, i) => a === Q[s.qs[i]].gab).length;
      store.set("sim:" + id, { ok, sheet: run.sheet, t: Date.now() });
      store.del(key);
      location.hash = "#/simulado/" + id + "/resolucao";
    };
    document.getElementById("simEnd").onclick = finish; document.getElementById("simEnd2").onclick = finish;
    document.getElementById("simReset").onclick = () => { ask("Apagar as respostas deste simulado e recomeçar?", "Apagar", "Cancelar").then(ok => { if (ok) { clearInterval(timerId); timerId = null; store.del(key); render(); } }); };
  }

  const side = document.getElementById("side"), scrim = document.getElementById("scrim"), menuBtn = document.getElementById("menuBtn");
  function closeMenu() { side.classList.remove("open"); scrim.classList.remove("on"); menuBtn.setAttribute("aria-expanded", "false"); }
  menuBtn.onclick = () => { const o = !side.classList.contains("open"); side.classList.toggle("open", o); scrim.classList.toggle("on", o); menuBtn.setAttribute("aria-expanded", String(o)); if (o) side.querySelector("a.on, a").focus({ preventScroll: true }); };
  scrim.onclick = closeMenu;
  document.addEventListener("keydown", e => { if (e.key === "Escape" && side.classList.contains("open")) { closeMenu(); menuBtn.focus(); } });
  // Enter/Espaço escolhem a alternativa focada
  app.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches(".opts li[tabindex]")) { e.preventDefault(); e.target.click(); } });
  const setCollapsed = c => { document.body.classList.toggle("collapsed", c); ls.set("sideCollapsed", c ? "1" : null); };
  if (ls.get("sideCollapsed") === "1") document.body.classList.add("collapsed");
  document.getElementById("collapseBtn").onclick = () => {
    if (window.matchMedia("(max-width:900px)").matches) closeMenu();
    else setCollapsed(true);
  };
  document.getElementById("openBtn").onclick = () => setCollapsed(false);
  window.addEventListener("hashchange", render);
  render();
  acct();
  if (ON) connectCloud(); else connectFirebase();
})();
