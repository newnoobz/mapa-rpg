"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const visor = $("visor"), palco = $("palco"), pinosEl = $("pinos"), painel = $("painel"), conteudo = $("conteudo");
  const { MAPAS, LUGARES, RUMORES, SESSOES } = window;
  if (!MAPAS || !LUGARES || !SESSOES) {
    painel.hidden = false;
    conteudo.textContent = "Os dados do mapa não carregaram. Confira se lugares.js e sessoes.js estão junto do index.html e se não falta vírgula ou aspas neles.";
    return;
  }
  const lugar = id => LUGARES.find(l => l.id === id);
  const cidadeDe = l => LUGARES.find(c => c.entrar === l.mapa);
  const calmo = matchMedia("(prefers-reduced-motion: reduce)");
  let mapaId = null, mapa, ativo = null, retorno = null, quadro = 0;
  let v = { x: 0, y: 0, z: 1 };
  let pinos = [];

  function el(tag, props = {}, ...filhos) {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...filhos.filter(f => f != null));
    return e;
  }

  /* Área do mapa que o painel não cobre */
  function area() {
    const W = innerWidth, H = innerHeight;
    if (painel.hidden) return { w: W, h: H };
    return W > 760 ? { w: W - painel.offsetWidth, h: H } : { w: W, h: H - painel.offsetHeight };
  }
  const zMin = () => Math.min(innerWidth / mapa.largura, innerHeight / mapa.altura) * .9;
  const zMax = () => Math.max(zMin() * 2, 4);

  function desenha() {
    v.z = Math.min(zMax(), Math.max(zMin(), v.z));
    const a = area(), w = mapa.largura * v.z, h = mapa.altura * v.z;
    v.x = Math.min(a.w * .6, Math.max(a.w * .4 - w, v.x));
    v.y = Math.min(a.h * .6, Math.max(a.h * .4 - h, v.y));
    palco.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.z})`;
    if (mapa.foco) pinosEl.classList.toggle("longe", v.z < .7);
    for (const { e, l } of pinos)
      e.style.transform = `translate(${v.x + l.x / 100 * w}px,${v.y + l.y / 100 * h}px)`;
  }

  function vaiPara(alvo, animar = true) {
    cancelAnimationFrame(quadro);
    if (!animar || calmo.matches) { v = alvo; desenha(); return; }
    const de = { ...v }, t0 = performance.now(), D = 550;
    const passo = t => {
      const k = Math.min(1, (t - t0) / D), s = 1 - (1 - k) ** 3;
      v = { x: de.x + (alvo.x - de.x) * s, y: de.y + (alvo.y - de.y) * s, z: de.z + (alvo.z - de.z) * s };
      desenha();
      if (k < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
  }
  function alvoEm(px, py, z) {
    const a = area();
    return { z, x: a.w / 2 - px / 100 * mapa.largura * z, y: a.h / 2 - py / 100 * mapa.altura * z };
  }
  function centraliza(animar) {
    const a = area(), f = mapa.foco || { x: 50, y: 50, largura: mapa.largura * 1.04, altura: mapa.altura * 1.04 };
    const perto = !mapa.foco && innerWidth <= 760 ? 1.5 : 1;
    vaiPara(alvoEm(f.x, f.y, Math.min(a.w / f.largura, a.h / f.altura) * perto), animar);
  }
  function zoomEm(cx, cy, fator, animar) {
    const z = Math.min(zMax(), Math.max(zMin(), v.z * fator)), k = z / v.z;
    vaiPara({ z, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k }, animar);
  }

  function abreMapa(id) {
    if (mapaId === id) return false;
    mapaId = id; mapa = MAPAS[id];
    palco.style.width = mapa.largura + "px"; palco.style.height = mapa.altura + "px";
    $("imagem").src = mapa.imagem; $("imagem").alt = "Mapa: " + mapa.nome;
    const nev = $("nevoa"); nev.hidden = !mapa.nevoa;
    if (mapa.nevoa) nev.style.webkitMaskImage = nev.style.maskImage = `url("${mapa.nevoa}")`;
    $("voltar").hidden = id === "continente"; document.body.classList.toggle("na-cidade", id !== "continente"); pinosEl.classList.remove("longe");
    pinosEl.replaceChildren();
    pinos = LUGARES.filter(l => l.mapa === id && l.x != null).map(l => {
      const e = el("button", { className: "pino" + (id === "continente" ? "" : " discreto") },
        el("span", { className: l.rotulo || "direita", textContent: l.nome }));
      e.dataset.id = l.id;
      e.addEventListener("click", () => { if (!moveu) { retorno = e; ir("lugar/" + l.id); } });
      e.addEventListener("focus", () => { if (e.matches(":focus-visible")) mostraSeFora(l); });
      pinosEl.append(e);
      return { e, l };
    });
    return true;
  }
  function mostraSeFora(l) {
    const a = area(), x = v.x + l.x / 100 * mapa.largura * v.z, y = v.y + l.y / 100 * mapa.altura * v.z;
    if (x < 40 || y < 40 || x > a.w - 40 || y > a.h - 40) vaiPara(alvoEm(l.x, l.y, v.z));
  }
  function marca(id) { ativo = id; for (const { e, l } of pinos) e.classList.toggle("ativo", l.id === id); }

  /* Painel */
  function abrePainel(...filhos) {
    painel.hidden = false; document.body.classList.add("com-painel");
    conteudo.replaceChildren(...filhos.filter(Boolean)); conteudo.scrollTop = 0;
  }
  function fechaPainel() { painel.hidden = true; document.body.classList.remove("com-painel"); }
  const titulo = t => el("h2", { id: "painel-titulo", tabIndex: -1, textContent: t });
  const linha = (t, sub, fn) => el("li", {}, el("button", { className: "linha", onclick: fn }, t, sub ? el("small", { textContent: sub }) : null));
  const nomeSessao = s => [s.numero && "Sessão " + s.numero, s.data].filter(Boolean).join(", ");

  function painelLugar(l) {
    const dentro = l.entrar ? LUGARES.filter(o => o.mapa === l.entrar) : [];
    const ids = [l.id, ...dentro.map(o => o.id)];
    const sessoes = SESSOES.filter(s => (s.lugares || []).some(i => ids.includes(i)));
    const rumores = (RUMORES || []).filter(r => r.lugar === l.id);
    const cid = cidadeDe(l), bloco = [];
    if (l.pessoas?.length) bloco.push(el("h3", { textContent: "Quem está aqui" }), el("ul", { className: "gente" },
      ...l.pessoas.map(p => el("li", {}, p.retrato ? el("img", { src: p.retrato, alt: "" }) : null,
        el("div", {}, p.nome, el("small", { textContent: p.papel || "" }))))));
    if (dentro.length) bloco.push(el("h3", { textContent: "Dentro da cidade" }),
      el("ul", {}, ...dentro.map(o => linha(o.nome, o.tipo, () => ir("lugar/" + o.id)))));
    if (rumores.length) bloco.push(el("h3", { textContent: "Rumores" }),
      ...rumores.map(r => el("p", { className: "rumor" }, el("strong", { textContent: r.nome }), el("br"), r.texto)));
    if (sessoes.length) bloco.push(el("h3", { textContent: "O que aconteceu aqui" }),
      el("ul", {}, ...sessoes.map(s => linha(s.titulo, nomeSessao(s), () => ir("diario/" + s.id)))));
    abrePainel(titulo(l.nome), el("p", { className: "tipo", textContent: cid ? `${l.tipo} em ${cid.nome}` : l.tipo }),
      l.imagem ? el("figure", {}, el("img", { src: l.imagem, alt: l.nome })) : null,
      el("p", { textContent: l.texto }),
      l.entrar && mapaId !== l.entrar ? el("button", { className: "entrar", textContent: "Ver o mapa da cidade", onclick: () => ir("mapa/" + l.entrar) }) : null,
      ...bloco);
  }
  function painelDiario(alvo) {
    const lis = SESSOES.map(s => {
      const quando = nomeSessao(s);
      return el("li", { className: s.id === alvo ? "alvo" : "" }, el("h3", { textContent: s.titulo }),
        quando ? el("time", { textContent: quando }) : null, el("p", { textContent: s.texto }),
        el("div", { className: "elos" }, ...(s.lugares || []).map(lugar).filter(Boolean)
          .map(l => el("button", { className: "elo", textContent: l.nome, onclick: () => ir("lugar/" + l.id) }))));
    });
    abrePainel(titulo("Diário das sessões"), el("ul", { className: "diario" }, ...lis));
    const a = conteudo.querySelector(".alvo"); if (a) conteudo.scrollTop = a.offsetTop - 24;
  }

  /* Endereços: #lugar/id, #mapa/id, #diario/id. Dá para mandar o link direto de um lugar. */
  function ir(h) { if (location.hash === "#" + h) rota(); else location.hash = h; }
  function rota(primeira) {
    const [tipo, id] = decodeURIComponent(location.hash.slice(1)).split("/");
    if (tipo === "lugar" && lugar(id)) {
      const l = lugar(id), trocou = abreMapa(l.mapa);
      painelLugar(l); marca(id);
      if (l.x != null) {
        const base = mapa.foco ? 2 : Math.min(area().w / mapa.largura, area().h / mapa.altura) * 1.5;
        vaiPara(alvoEm(l.x, l.y, trocou ? base : Math.max(v.z, base * .75)), !trocou);
      } else if (trocou) centraliza(false);
      $("painel-titulo").focus({ preventScroll: true });
    } else if (tipo === "diario") {
      const novo = !mapaId; if (novo) abreMapa("continente");
      painelDiario(id); marca(null); if (novo) centraliza(false); else desenha();
      $("painel-titulo").focus({ preventScroll: true });
    } else {
      const destino = tipo === "mapa" && MAPAS[id] ? id : tipo === "mapa" || !mapaId ? "continente" : mapaId;
      const estava = !painel.hidden; fechaPainel(); marca(null);
      if (abreMapa(destino) || primeira) centraliza(false); else desenha();
      if (estava) { if (retorno?.isConnected) retorno.focus({ preventScroll: true }); else visor.focus({ preventScroll: true }); }
      retorno = null;
    }
  }
  addEventListener("hashchange", () => rota());
  $("fechar").onclick = () => ir("mapa/" + mapaId);
  $("voltar").onclick = () => ir("mapa/continente");
  $("abrir-diario").onclick = e => { retorno = e.currentTarget; ir("diario"); };

  /* Arrastar, pinça e roda */
  const dedos = new Map(); let moveu = false, soma = 0;
  visor.addEventListener("pointerdown", e => {
    if (e.button) return;
    cancelAnimationFrame(quadro);
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size === 1) { moveu = false; soma = 0; }
  });
  addEventListener("pointermove", e => {
    const p = dedos.get(e.pointerId); if (!p) return;
    const antes = [...dedos.values()].map(d => ({ ...d }));
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    soma += Math.hypot(dx, dy);
    if (soma > 6 && !moveu) { moveu = true; visor.classList.add("arrastando"); }
    if (!moveu) return;
    if (dedos.size === 1) { v.x += dx; v.y += dy; desenha(); }
    else if (dedos.size === 2) {
      const d = [...dedos.values()], dist = q => Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y) || 1;
      const m = q => [(q[0].x + q[1].x) / 2, (q[0].y + q[1].y) / 2], [ax, ay] = m(antes), [bx, by] = m(d);
      v.x += bx - ax; v.y += by - ay;
      zoomEm(bx, by, dist(d) / dist(antes), false);
    }
  });
  const solta = e => { dedos.delete(e.pointerId); if (!dedos.size) { visor.classList.remove("arrastando"); setTimeout(() => { moveu = false; }); } };
  addEventListener("pointerup", solta); addEventListener("pointercancel", solta);
  visor.addEventListener("wheel", e => {
    e.preventDefault();
    zoomEm(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0015)), false);
  }, { passive: false });
  const meio = f => { const a = area(); zoomEm(a.w / 2, a.h / 2, f, true); };
  $("mais").onclick = () => meio(1.5); $("menos").onclick = () => meio(1 / 1.5); $("centro").onclick = () => centraliza(true);
  visor.addEventListener("keydown", e => {
    const p = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[e.key];
    if (p) { cancelAnimationFrame(quadro); v.x += p[0]; v.y += p[1]; desenha(); }
    else if (e.key === "+" || e.key === "=") meio(1.3);
    else if (e.key === "-") meio(1 / 1.3);
    else return;
    e.preventDefault();
  });

  /* Busca */
  const campo = $("campo"), res = $("resultados");
  const limpo = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const indice = LUGARES.flatMap(l => {
    const c = cidadeDe(l), onde = c ? `${l.tipo} em ${c.nome}` : l.tipo;
    return [{ nome: l.nome, sub: onde, id: l.id }, ...(l.pessoas || []).map(p => ({ nome: p.nome, sub: `${p.papel}, ${l.nome}`, id: l.id }))];
  }).concat((RUMORES || []).map(r => ({ nome: r.nome, sub: "Rumor", id: r.lugar })));
  function busca() {
    const t = limpo(campo.value.trim()); res.hidden = !t; if (!t) return;
    const achou = indice.filter(i => limpo(i.nome).includes(t)).slice(0, 8);
    res.replaceChildren(...(achou.length ? achou.map(i => el("li", {}, el("button", {
      onclick: () => { campo.value = ""; res.hidden = true; ir("lugar/" + i.id); }
    }, i.nome, el("small", { textContent: i.sub })))) : [el("li", { className: "vazio", textContent: "Nada com esse nome entre o que o grupo já descobriu." })]));
  }
  campo.addEventListener("input", busca); campo.addEventListener("focus", busca);
  campo.addEventListener("keydown", e => { if (e.key === "Enter") res.querySelector("button")?.click(); });
  document.addEventListener("pointerdown", e => { if (!e.target.closest("#busca")) res.hidden = true; });
  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (!res.hidden) { res.hidden = true; campo.value = ""; } else if (!painel.hidden) $("fechar").click();
  });

  let larg = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== larg) { larg = innerWidth; centraliza(false); } else desenha(); });
  rota(true);
})();
