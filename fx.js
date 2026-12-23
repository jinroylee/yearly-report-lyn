/* 움직임 전용 파일. 지워도 보고서는 그대로 동작한다.
   운영체제에서 "동작 줄이기"를 켠 사람에게는 움직임을 보여 주지 않는다. */
window.FX = (() => {
  const $$ = (s, e = document) => [...e.querySelectorAll(s)], $ = (s, e = document) => e.querySelector(s);
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), mouse = matchMedia("(hover: hover) and (pointer: fine)");
  let printing = false; const on = () => !calm.matches && !document.hidden && !printing;
  const OUT = "cubic-bezier(.2,.8,.2,1)", ease = t => 1 - (1 - t) ** 3;

  /* ---------- 기본 동작 ---------- */
  const play = (el, frames, o = {}) => el?.animate(frames, { duration: 560, easing: OUT, fill: "backwards", ...o });
  const rise = (els, { step = 60, delay = 0, y = 22 } = {}) => els.forEach((e, i) => play(e, [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: "none" }], { delay: delay + i * step }));
  const wipe = (els, from, { step = 70, delay = 0, duration = 800 } = {}) => els.forEach((e, i) => play(e, [{ clipPath: `inset(${from})` }, { clipPath: "inset(0 0 0 0)" }], { delay: delay + i * step, duration }));
  const RIGHT = "0 100% 0 0", TOP = "100% 0 0 0", BOTTOM = "0 0 100% 0";

  // 숫자 세기: 단위·쉼표·소수 자릿수는 그대로 두고 숫자만 움직인다
  const NUM = /\d[\d,]*\.?\d*/, val = s => { const m = String(s).match(NUM); return m ? +m[0].replace(/,/g, "") : null; }, live = new Map();
  const leaf = e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (NUM.test(w.currentNode.data)) return w.currentNode; };
  function count(el, { from = 0, dur = 900, delay = 0 } = {}) {
    if (!el || !on()) return; const node = leaf(el); if (!node) return;
    const end = live.get(node)?.end ?? node.data, m = end.match(NUM), to = val(end), dec = (m[0].split(".")[1] || "").length; if (from === to) return;
    const comma = m[0].includes(","), region = el.closest("[aria-live]"), id = {}, t0 = performance.now() + delay;
    const put = v => node.data = end.slice(0, m.index) + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: comma }) + end.slice(m.index + m[0].length);
    live.set(node, { end, id }); region?.setAttribute("aria-busy", "true"); put(from);
    const step = now => { if (live.get(node)?.id !== id) return; const t = Math.min(1, Math.max(0, (now - t0) / dur)); if (t < 1 && node.isConnected && on()) { put(from + (to - from) * ease(t)); return requestAnimationFrame(step); } node.data = end; live.delete(node); region?.removeAttribute("aria-busy"); };
    requestAnimationFrame(step);
  }
  const counts = (els, { step = 80, ...o } = {}) => els.forEach((e, i) => count(e, { ...o, delay: (o.delay || 0) + i * step }));
  const settle = () => { live.forEach((v, n) => n.data = v.end); live.clear(); document.getAnimations().forEach(a => { try { a.finish(); } catch { a.cancel(); } }); };

  /* ---------- 메뉴를 따라다니는 알약 ---------- */
  let pill; const movePill = jump => { const nav = $("#nav"), a = $("#nav [aria-current]"); if (!a) return;
    if (!pill) { pill = document.createElement("i"); pill.className = "pill"; pill.setAttribute("aria-hidden", "true"); nav.prepend(pill); nav.classList.add("has-pill"); jump = true; }
    pill.style.transition = jump || calm.matches ? "none" : ""; Object.assign(pill.style, { width: a.offsetWidth + "px", height: a.offsetHeight + "px", transform: `translate(${a.offsetLeft}px,${a.offsetTop}px)` }); };
  addEventListener("resize", () => movePill(true)); document.fonts?.ready.then(() => movePill(true));

  /* ---------- 페이지별 등장 ---------- */
  const sweep = (svgs, delay = 0) => svgs.forEach((g, i) => { const c = $$("circle", g)[1], d = c?.getAttribute("stroke-dasharray"); if (d) play(c, [{ strokeDasharray: `0 ${d.split(" ")[1]}` }, { strokeDasharray: d }], { duration: 1100, delay: delay + i * 120 }); $$("path", g).forEach(p => play(p, [{ opacity: 0 }, { opacity: 1 }], { delay: delay + 900 + i * 120 })); });
  const ENTER = {
    overview(v) { rise($$(".bento>*", v), { step: 70 }); play($(".ring", v), [{ transform: "rotate(-200deg) scale(.7)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 1300 });
      count($(".hero strong", v), { dur: 1300 }); counts($$(".rev strong,.kpi strong", v), { delay: 200, step: 120 }); wipe($$(".spark", v), RIGHT, { delay: 350, duration: 1200 }); sweep($$(".rings figure svg", v), 450); },
    goals(v) { $$(".score section", v).forEach((s, i) => { const d = i * 130; rise([s], { delay: d }); count($("strong", s), { delay: d, dur: 1100 }); wipe([$(".bar i", s)], RIGHT, { delay: d + 150, duration: 1100 }); count($("p b", s), { delay: d + 150, dur: 1100 }); }); },
    trend(v) { rise([$(".explore", v), $(".month", v)], { step: 120 }); counts($$(".tabs strong", v), { step: 100 }); },
    channels(v) { rise($$(".list button", v), { step: 60 }); wipe($$(".list u", v), RIGHT, { delay: 200 }); rise([$(".detail", v)], { delay: 120 }); counts($$(".detail dd", v), { delay: 260 }); wipe($$(".detail .hb u", v), RIGHT, { delay: 400 }); wipe($$(".cols i", v), TOP, { delay: 400, step: 90 }); },
    funnel(v) { stream($(".flow", v)); $$(".flow li", v).forEach((l, i) => { rise([l], { delay: i * 170, y: 40 }); count($("strong", l), { delay: i * 170, dur: 1000 }); }); rise($$(".leak>*", v), { delay: 600, step: 120 }); count($(".leak .red strong", v), { delay: 800, dur: 1200 }); },
    market(v) { const b = $$(".heat button", v), c = +getComputedStyle($(".heat", v)).getPropertyValue("--c"); ripple(b, c, b.findIndex(x => x.ariaPressed === "true" || x.getAttribute("aria-pressed") === "true")); rise([$(".pick", v)], { delay: 200 }); count($(".pick strong", v), { delay: 250 }); },
    creatives(v) { rise($$(".gallery>button", v), { step: 55, y: 36 }); },
    formats(v) { const [w, l] = $$(".versus section", v); play(w, [{ transform: "translateX(-60px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 700 }); play(l, [{ transform: "translateX(60px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 700 }); counts($$(".versus strong", v), { delay: 200, step: 0, dur: 1200 }); rise([$(".rank", v)], { delay: 250 }); wipe($$(".rank u", v), RIGHT, { delay: 450 }); counts($$(".rank b", v), { delay: 450, step: 70 }); },
    creators(v) { count($(".big", v), { dur: 1300 }); play($(".big", v), [{ opacity: 0, transform: "scale(.9)", transformOrigin: "0 100%" }, { opacity: 1, transform: "none", transformOrigin: "0 100%" }]); const [a, b] = $$(".story .hb u", v), f = val(b.parentNode.nextElementSibling.textContent);
      play(a, [{ width: "100%" }, { width: a.style.width }], { delay: 250, duration: 1300 }); count($(".story .hb b", v), { from: f, delay: 250, dur: 1300 }); rise($$(".path li", v), { delay: 350, step: 110 }); counts($$(".path strong", v), { delay: 350, step: 110 }); rise([$("blockquote", v)], { delay: 850 }); },
    campaign(v) { rise([$(".time aside", v)]); $$(".time dl div", v).forEach((d, i) => { const was = $("span", d).textContent.match(/[\d.,]+(?=\D*$)/); count($("strong", d), { from: was ? +was[0].replace(/,/g, "") : 0, delay: 300 + i * 150, dur: 1100 }); });
      const ol = $(".time ol", v); ol.animate([{ clipPath: `inset(${BOTTOM})` }, { clipPath: "inset(0 0 0 0)" }], { duration: 1400, easing: "ease-in-out", fill: "backwards", pseudoElement: "::before" });
      $$("li", ol).forEach((l, i) => { l.animate([{ transform: "scale(0)" }, { transform: "scale(1.35)", offset: .7 }, { transform: "none" }], { duration: 480, delay: 100 + i * 300, fill: "backwards", pseudoElement: "::before" }); $$(":scope>*", l).forEach(e => play(e, [{ opacity: 0, transform: "translateX(-20px)" }, { opacity: 1, transform: "none" }], { delay: 160 + i * 300 })); }); },
    tests(v) { count($(".rate2 strong", v), { dur: 1200 }); rise($$(".board>section", v), { step: 90 }); const home = $(".board", v).getBoundingClientRect(); $$(".board .card", v).forEach((c, i) => { const r = c.getBoundingClientRect(); play(c, [{ opacity: 0, transform: `translate(${home.left + home.width / 2 - r.left - r.width / 2}px,${home.top - r.top - 40}px) rotate(${i % 2 ? 9 : -9}deg)` }, { opacity: 1, transform: "none" }], { delay: 150 + i * 110, duration: 700 }); }); },
    lessons(v) { rise($$("details", v), { step: 110 }); unfold($("details[open]", v)); },
    plan(v) { rise($$(".sim>*,.road", v), { step: 110 }); count($("#rev", v), { from: val($("#rev", v).textContent) * .74, delay: 200, dur: 1200 }); wipe($$(".road i", v), RIGHT, { delay: 450, step: 200, duration: 900 }); }
  };

  // 구매 여정: 점이 단계를 지나가며 줄어든다 (비율을 재현한 것이 아닌 비유)
  function stream(flow) {
    const box = $$("li>div", flow).map(d => d.getBoundingClientRect()), base = flow.getBoundingClientRect(); if (box.length < 2 || box[1].left < box[0].right) return;
    const layer = document.createElement("div"); layer.className = "stream"; layer.setAttribute("aria-hidden", "true"); flow.append(layer); const N = 34, stay = [N, 17, 9, 5];
    for (let i = 0; i < N; i++) { const dot = document.createElement("i"), last = stay.filter(s => i < s).length - 1, y = box[box.length - 1].top - base.top + 48 + (i * 37 % 24), X = k => box[k].left - base.left + box[k].width * (.25 + (i * 53 % 50) / 100); layer.append(dot);
      const f = [{ transform: `translate(${X(0)}px,${y}px) scale(0)`, opacity: 1 }]; for (let k = 0; k <= last; k++) f.push({ transform: `translate(${X(k)}px,${y}px) scale(1)`, opacity: 1 });
      f.push(last === box.length - 1 ? { transform: `translate(${X(last)}px,${y}px) scale(2.2)`, opacity: 0 } : { transform: `translate(${X(last) + 24}px,${y + 34}px) scale(.5)`, opacity: 0 }); dot.className = last === box.length - 1 ? "buy" : "";
      play(dot, f, { duration: 700 + last * 560, delay: 650 + i * 45, easing: "ease-in-out", fill: "both" }); }
    setTimeout(() => layer.remove(), 3600);
  }
  // 국가: 고른 칸에서 물결처럼 퍼진다
  const ripple = (cells, cols, at, small) => cells.forEach((b, i) => { const d = Math.hypot(i % cols - at % cols, Math.floor(i / cols) - Math.floor(at / cols)); if (small && !d) return; play(b, small ? [{ transform: "none" }, { transform: "scale(.93)" }, { transform: "none" }] : [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "none" }], { delay: d * (small ? 55 : 110), duration: small ? 320 : 520 }); });
  // 아쉬운 점: 부드럽게 펼치고 기대 → 실제로 숫자를 옮긴다
  function unfold(d) { if (!d || !on()) return; const b = $(":scope>div", d); play(b, [{ height: 0, paddingBottom: 0, opacity: 0, overflow: "hidden" }, { height: b.offsetHeight + "px", opacity: 1, overflow: "hidden" }], { duration: 420 }); count($("summary strong", d), { from: val($("summary span", d).textContent), dur: 800 }); }

  /* ---------- 고를 때: 이전 값에서 새 값으로 ---------- */
  const TRACK = { channels: [".detail dd,.detail .hb b,.cols b", ".detail .hb u", ".cols i"], market: [".pick strong,.pick dd", "", ""] };
  let snap = null;
  function before(v, id) { snap = null; if (!on()) return;
    if (id === "creatives") snap = { flip: new Map($$("[data-cr]", v).map(b => [b.dataset.cr, b.getBoundingClientRect()])) };
    else if (TRACK[id]) { const [n, w, h] = TRACK[id], q = s => s ? $$(s, v) : []; snap = { n: q(n).map(e => val(live.get(leaf(e))?.end ?? e.textContent)), w: q(w).map(e => e.style.width), h: q(h).map(e => e.style.height) }; } }
  function after(v, id, nav) {
    if (nav) { movePill(); if (on()) ENTER[id]?.(v); }
    else if (on() && snap) {
      if (snap.flip) $$("[data-cr]", v).forEach((b, i) => { const a = snap.flip.get(b.dataset.cr), r = b.getBoundingClientRect(); a ? play(b, [{ transform: `translate(${a.left - r.left}px,${a.top - r.top}px)` }, { transform: "none" }], { duration: 520 }) : play(b, [{ opacity: 0, transform: "scale(.8)" }, { opacity: 1, transform: "none" }], { delay: 60 + i * 30 }); });
      else { const [n, w, h] = TRACK[id]; $$(n, v).forEach((e, i) => count(e, { from: snap.n[i] ?? 0, dur: 520 })); if (w) $$(w, v).forEach((e, i) => play(e, [{ width: snap.w[i] }, { width: e.style.width }])); if (h) $$(h, v).forEach((e, i) => play(e, [{ height: snap.h[i] }, { height: e.style.height }]));
        if (id === "channels") $$(".detail h2,.detail .why,.detail .tag", v).forEach((e, i) => play(e, [{ opacity: 0, transform: "translateX(18px)" }, { opacity: 1, transform: "none" }], { delay: i * 40, duration: 380 }));
        if (id === "market") { const c = $$(".heat button", v); ripple(c, +getComputedStyle($(".heat", v)).getPropertyValue("--c"), c.findIndex(x => x.getAttribute("aria-pressed") === "true"), true); } }
    }
    snap = null;
  }

  /* ---------- 월별 추이: 선이 그려지고, 지표를 바꾸면 모양이 바뀐다 ---------- */
  let last = null, tick = 0;
  function chart(svg, now, was) { const lines = $$(".ln", svg), key = now.length, page = svg.closest(".page"), old = last; last = { key, page, now, was }; if (!on()) return;
    const base = +svg.dataset.base, d = p => "M" + p.map(q => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("L");
    if (!old || old.key !== key || old.page !== page) { lines.forEach(l => { const n = l.getTotalLength(); play(l, [{ strokeDasharray: `${n} ${n}`, strokeDashoffset: n }, { strokeDasharray: `${n} ${n}`, strokeDashoffset: 0 }], { duration: 1300, easing: "ease-in-out" }); }); play($(".ar", svg), [{ opacity: 0 }, { opacity: .07 }], { delay: 700 }); $$(".mk", svg).forEach(c => play(c, [{ opacity: 0 }, { opacity: 1 }], { delay: 900 })); return; }
    if (old.now.every((p, i) => p[1] === now[i][1])) { $$("circle.mk", svg).forEach(c => play(c, [{ r: "13px" }, { r: c.getAttribute("r") + "px" }], { duration: 300 })); return; }
    const me = ++tick, t0 = performance.now(), mix = (a, b, t) => b.map((q, i) => [q[0], a[i][1] + (q[1] - a[i][1]) * t]), marks = $$("circle.mk", svg).map(c => [c, c.dataset.s === "was" ? "was" : "now", +c.dataset.i]);
    const draw = t => { const P = { now: mix(old.now, now, t), was: mix(old.was, was, t) }; lines.forEach(l => l.setAttribute("d", d(P[l.dataset.s]))); $(".ar", svg).setAttribute("d", `${d(P.now)}L${now[now.length - 1][0]} ${base}L${now[0][0]} ${base}Z`); marks.forEach(([c, s, i]) => c.setAttribute("cy", P[s][i][1])); };
    draw(0); const step = n => { const t = Math.min(1, (n - t0) / 520); if (me !== tick || !on()) return draw(1); draw(ease(Math.max(0, t))); if (t < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
  }

  /* ---------- 마우스에 반응 ---------- */
  let hot; const cool = () => { if (hot) { hot.style.transform = ""; hot = null; } };
  document.addEventListener("pointermove", e => { if (!mouse.matches || e.pointerType !== "mouse" || !on()) return;
    const c = e.target.closest?.(".bento>a.card,.gallery .shot,.board .card"); if (c !== hot) cool(); if (!c) return; hot = c; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, k = c.matches(".shot") ? 12 : c.matches(".hero,.rev") ? 4 : 6;
    c.style.transform = `perspective(900px) rotateX(${(-y * k).toFixed(2)}deg) rotateY(${(x * k).toFixed(2)}deg) translateY(-4px)`; const g = $(".ring", c); if (g) g.style.transform = `rotate(${(x * 70 + y * 40).toFixed(1)}deg)`; });
  document.addEventListener("pointerleave", cool); addEventListener("hashchange", () => hot = null);
  document.addEventListener("pointerover", e => { const s = e.target.closest?.(".versus section"), v = $(".versus"); if (v) { v.classList.toggle("lean-win", !!s?.matches(".win")); v.classList.toggle("lean-lose", !!s?.matches(".lose")); }
    const m = e.target.closest?.("[data-cell]"), h = $(".heat"); if (h) { const heads = $$(":scope>b", h), cols = +getComputedStyle(h).getPropertyValue("--c"); heads.forEach(b => b.classList.remove("lit")); if (m) { const [i, j] = m.dataset.cell.split(",").map(Number); heads[j]?.classList.add("lit"); heads[cols + i]?.classList.add("lit"); } } });

  const wires = d => { if (on()) $$("#wires a", d).forEach((a, i) => { rise([a], { delay: i * 35, y: 14 }); $$("rect", a).forEach((r, j) => play(r, [{ opacity: 0, transform: "scale(.4)", transformBox: "fill-box", transformOrigin: "center" }, { opacity: 1, transform: "none", transformBox: "fill-box", transformOrigin: "center" }], { delay: 120 + i * 35 + j * 45, duration: 420 })); }); };
  const sheet = d => { if (!on()) return; counts($$("dd", d), { delay: 120, step: 80, dur: 700 }); };
  addEventListener("beforeprint", () => { printing = true; settle(); }); addEventListener("afterprint", () => printing = false);
  return { before, after, chart, count, unfold, wires, sheet, val, settle };
})();
