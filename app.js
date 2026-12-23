/* 페이지 렌더러. 내용은 content.js, 모양은 app.css에 있다. */
{
const R = window.REPORT, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// "28%로"가 줄 끝에서 갈라지지 않게 붙인다
const line1 = s => esc(s).replace(/([%억])(?=[가-힣])/g, "$1\u2060");
const sum = a => a.reduce((x, y) => x + y, 0), roas = (r, s) => Math.round(r / s * 100), won = n => n.toLocaleString("ko-KR") + "원", sign = n => (n > 0 ? "+" : n < 0 ? "−" : "±") + Math.abs(n);
const M = R.monthly, S = sum(R.channels.map(c => c.spend)), V = sum(R.channels.map(c => c.revenue));
const page = id => R.pages.find(p => p.id === id);

const arc = (r, a, b) => { const p = d => [r * Math.cos(d * Math.PI / 180), r * Math.sin(d * Math.PI / 180)].map(n => n.toFixed(2)).join(" "); return `M${p(a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${p(b)}`; };
const ring = () => `<svg class="ring" viewBox="-136 -136 272 272" fill="none" aria-hidden="true"><circle r="105.5" stroke="#fff" stroke-width="26"/><path d="${arc(130.5, -90, 157)}" stroke="#F4ABAF" stroke-width="7"/><path d="${arc(79.5, 93, 322)}" stroke="#F4ABAF" stroke-width="6"/></svg>`;
const gauge = (g, inner = "") => { const L = 2 * Math.PI * 105.5, ok = g.pct >= 100, over = Math.max(g.pct - 100, 0); return `<svg viewBox="-140 -140 280 280" role="img" aria-label="${esc(g.name)} 달성률 ${g.pct}%"><circle r="105.5" fill="none" stroke="var(--tint2)" stroke-width="26"/><circle r="105.5" fill="none" stroke="${ok ? "var(--red)" : "var(--ink)"}" stroke-width="26" stroke-dasharray="${L * Math.min(g.pct, 100) / 100} ${L}" transform="rotate(-90)"/>${over ? `<path d="${arc(130.5, -90, -90 + over * 3.6)}" fill="none" stroke="var(--pink)" stroke-width="9"/>` : ""}${inner}</svg>`; };
const spark = (a, hi) => { const m = Math.max(...a), w = 240, h = 60, P = a.map((v, i) => `${(i / (a.length - 1) * w).toFixed(1)} ${(h - v / m * (h - 8)).toFixed(1)}`); return `<svg class="spark" viewBox="0 -4 ${w} ${h + 8}" preserveAspectRatio="none" aria-hidden="true"><path d="M${P.join("L")}L${w} ${h}L0 ${h}Z" fill="${hi}" opacity=".14"/><path d="M${P.join("L")}" fill="none" stroke="${hi}" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`; };
const thumb = (c, i) => c.image ? `<img src="${esc(c.image)}" alt="">` : `<svg viewBox="0 0 270 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[i % ART.length]}</svg>`;
const head = (p, extra = "") => `<header class="head"><div><h1>${line1(p.title)}</h1><p>${esc(p.lede)}</p></div>${extra}</header>`;
const chip = (name, on, attr) => `<button class="chip" ${attr} aria-pressed="${on}">${esc(name)}</button>`;
const tone = v => ({ "채택": "on", "확대": "on" }[v] || "");

/* 화면에서 고른 값. 새로고침하면 처음으로 돌아간다 */
const st = { metric: "revenue", range: "all", was: true, month: 10, ch: 0, cell: [0, 1], type: "전체", sort: "roas", lesson: 0, budget: R.plan.budget, roas: R.plan.roas };

const P = {
  /* 1. 벤토 */
  overview: { layout: "벤토 그리드", wire: [[0,0,50,44,1],[53,0,67,20,2],[53,24,32,20],[88,24,32,20],[0,48,76,32],[79,48,41,32]],
    html(p) { const k = R.kpis, H = R.headline, ok = R.goals.filter(g => g.pct >= 100).length;
      return `${head(p)}<div class="bento">
      <a class="card hero" href="#trend">${ring()}<span>연간 ROAS</span><strong>${H.value}<small>%</small></strong><em>2025년 ${H.was}%에서 ${H.value - H.was}%p 상승</em></a>
      <a class="card rev" href="#trend"><div><span>${k.revenue.l}</span><strong>${k.revenue.v}</strong><em>전년 대비 ${k.revenue.d}</em></div>${spark(M.revenue, "#E6002A")}</a>
      <a class="card kpi" href="#trend"><span>${k.spend.l}</span><strong>${k.spend.v}</strong><em>전년 대비 ${k.spend.d}</em></a>
      <a class="card kpi" href="#funnel"><span>${k.cpa.l}</span><strong>${k.cpa.v}</strong><em>전년 대비 ${k.cpa.d}</em></a>
      <section class="card finds"><h2>올해의 결론 세 가지</h2><ol>${R.findings.map(([id, t, d]) => `<li><a href="#${id}"><b>${esc(t)}</b><span>${esc(d)}</span><i aria-hidden="true">→</i></a></li>`).join("")}</ol></section>
      <a class="card rings" href="#goals"><h2>목표 ${R.goals.length}개 중 ${ok}개 달성</h2><div>${R.goals.map(g => `<figure>${gauge(g, `<text y="17" text-anchor="middle">${g.pct}%</text>`)}<figcaption>${esc(g.name)}</figcaption></figure>`).join("")}</div></a></div>`; } },

  /* 2. 스코어보드 */
  goals: { layout: "스코어보드", wire: [[0,0,120,17],[0,21,120,17],[0,42,120,17],[0,63,120,17,1]],
    html: p => `${head(p)}<div class="score">${R.goals.map(g => `<section class="${g.pct < 100 ? "miss" : ""}"><h2>${esc(g.name)}</h2><strong>${esc(g.actual)}</strong><div class="bar"><i style="width:${g.pct / 1.2}%"></i><u></u></div><p><b>${g.pct}%</b><span>목표 ${esc(g.target)}</span></p></section>`).join("")}</div><p class="foot">막대의 세로선이 목표 100%다.</p>` },

  /* 3. 탐색기: 지표 탭이 그래프를 바꾼다 */
  trend: { layout: "지표 탐색기", wire: [[0,0,38,14,1],[41,0,38,14],[82,0,38,14],[0,14,120,46],[0,64,120,16,2]],
    data() { const m = st.metric, r = (a, b) => a.map((v, i) => roas(v, b[i])); return m === "roas" ? [r(M.revenue, M.spend), r(M.revenueWas, M.spendWas), "%"] : [M[m], M[m + "Was"], "억"]; },
    html(p) { const T = { revenue: ["광고 매출", sum(M.revenue).toFixed(1) + "억"], spend: ["광고비", sum(M.spend).toFixed(1) + "억"], roas: ["ROAS", roas(sum(M.revenue), sum(M.spend)) + "%"] };
      return `${head(p)}<div class="card explore"><div class="tabs" role="group" aria-label="지표">${Object.entries(T).map(([k, [l, v]]) => `<button data-metric="${k}" aria-pressed="${st.metric === k}"><span>${l}</span><strong>${v}</strong></button>`).join("")}</div>
      <div class="tools"><div class="seg" role="group" aria-label="기간">${[["all", "연간"], ["h1", "상반기"], ["h2", "하반기"]].map(([k, l]) => `<button data-range="${k}" aria-pressed="${st.range === k}">${l}</button>`).join("")}</div><label class="switch"><input id="was" type="checkbox" ${st.was ? "checked" : ""}><i></i>2025년과 비교</label></div><div class="plot"></div></div><div class="month" aria-live="polite"></div>`; },
    after(v) { let shown = st.month;
      const draw = () => { const [now, was, u] = this.data(), box = $(".plot", v), a = st.range === "h2" ? 6 : 0, b = st.range === "h1" ? 6 : 12, n = b - a, w = Math.max(box.clientWidth, 300), h = 380, l = 52, r = 24, t = 34, bt = 38;
        const raw = Math.max(...now, ...was), step = st.metric === "roas" ? 200 : raw > 15 ? 10 : 2, max = Math.ceil(raw * 1.06 / step) * step, X = i => l + (w - l - r) * (i - a) / (n - 1), Y = q => t + (h - t - bt) * (1 - q / max);
        const line = d => "M" + d.slice(a, b).map((q, i) => `${X(i + a).toFixed(1)} ${Y(q).toFixed(1)}`).join("L");
        let o = ""; for (let q = 0; q <= max; q += step) o += `<path d="M${l} ${Y(q)}H${w - r}" stroke="var(--line)"/><text x="${l - 12}" y="${Y(q) + 5}" text-anchor="end">${q}</text>`;
        o += `<text x="0" y="14">${u === "억" ? "억원" : "%"}</text>`; for (let i = a; i < b; i++) o += `<text x="${X(i)}" y="${h - 8}" text-anchor="middle" class="${i === st.month ? "sel" : ""}">${i + 1}${w < 520 && n > 6 ? "" : "월"}</text>`;
        o += `<path d="${line(now)}L${X(b - 1)} ${Y(0)}L${X(a)} ${Y(0)}Z" class="ar" fill="var(--red)" opacity=".07"/>`;
        if (st.was) o += `<path class="ln" data-s="was" d="${line(was)}" fill="none" stroke="var(--ctx)" stroke-width="2.5"/>`;
        o += `<path class="ln" data-s="now" d="${line(now)}" fill="none" stroke="var(--red)" stroke-width="3.5" stroke-linejoin="round"/>`;
        const m = st.month; if (m >= a && m < b) o += `<path class="mk" d="M${X(m)} ${t - 8}V${Y(0)}" stroke="var(--ink)"/><circle class="mk" data-s="now" data-i="${m - a}" cx="${X(m)}" cy="${Y(now[m])}" r="7" fill="var(--red)" stroke="#fff" stroke-width="3"/>${st.was ? `<circle class="mk" data-s="was" data-i="${m - a}" cx="${X(m)}" cy="${Y(was[m])}" r="6" fill="var(--ctx)" stroke="#fff" stroke-width="3"/>` : ""}`;
        const bw = (w - l - r) / (n - 1); for (let i = a; i < b; i++) o += `<rect data-m="${i}" data-tip="${i + 1}월 ${now[i]}${u}${st.was ? ` · 2025년 ${was[i]}${u}` : ""}" x="${X(i) - bw / 2}" y="0" width="${bw}" height="${h}" fill="transparent"/>`;
        box.innerHTML = `<p class="key"><i style="background:var(--red)"></i>2026년${st.was ? `<i style="background:var(--ctx)"></i>2025년` : ""}</p><svg viewBox="0 0 ${w} ${h}" data-base="${Y(0)}" role="img" aria-label="월별 추이">${o}</svg>`;
        const pts = d => d.slice(a, b).map((q, i) => [X(i + a), Y(q)]); window.FX?.chart($("svg", box), pts(now), pts(was)); const pre = $$(".month dd", v).map(e => window.FX?.val(e.textContent));
        const R0 = M.revenue[m], S0 = M.spend[m], g = roas(R0, M.revenueWas[m]) - 100;
        $(".month", v).innerHTML = `<div class="mnav"><button data-step="-1" aria-label="이전 달" ${m === a ? "disabled" : ""}>←</button><h2>${m + 1}월</h2><button data-step="1" aria-label="다음 달" ${m === b - 1 ? "disabled" : ""}>→</button></div><dl><div><dt>매출<dd>${R0}억</div><div><dt>광고비<dd>${S0}억</div><div><dt>ROAS<dd>${roas(R0, S0)}%</div><div><dt>매출, 전년 대비<dd>${sign(g)}%</div></dl><p>${esc(M.notes[m + 1] || "특별한 행사 없이 운영한 달이다.")}</p>`;
        if (pre.length && m !== shown) $$(".month dd", v).forEach((e, i) => window.FX?.count(e, { from: pre[i], dur: 380 })); shown = m; };
      draw(); this.redraw = draw;
      v.onclick = e => { const b = e.target.closest("button"), c = e.target.closest("[data-m]"); if (c) { st.month = +c.dataset.m; return draw(); } if (!b) return;
        if (b.dataset.metric) st.metric = b.dataset.metric; else if (b.dataset.range) { st.range = b.dataset.range; if (st.range === "h1" && st.month > 5) st.month = 5; if (st.range === "h2" && st.month < 6) st.month = 10; } else if (b.dataset.step) { st.month += +b.dataset.step; draw(); return ($(`[data-step="${b.dataset.step}"]:not(:disabled)`, v) || $("[data-step]:not(:disabled)", v)).focus(); } else return;
        $$("[data-metric]", v).forEach(x => x.setAttribute("aria-pressed", x.dataset.metric === st.metric)); $$("[data-range]", v).forEach(x => x.setAttribute("aria-pressed", x.dataset.range === st.range)); draw(); };
      // 마우스로 누른 채 끌면 달이 따라 바뀐다
      $(".plot", v).onpointermove = e => { const c = e.pointerType === "mouse" && e.buttons === 1 && e.target.closest("[data-m]"); if (c && +c.dataset.m !== st.month) { st.month = +c.dataset.m; draw(); } };
      $("#was", v).onchange = e => { st.was = e.target.checked; draw(); }; } },

  /* 4. 목록 + 상세 */
  channels: { layout: "목록 + 상세", wire: [[0,0,40,14,1],[0,17,40,14],[0,34,40,14],[0,51,40,14],[44,0,76,80]],
    html(p) { const c = R.channels[st.ch], a = c.spend / S * 100, b = c.revenue / V * 100, m = Math.max(...R.channels.flatMap(x => x.q)), top = Math.max(...R.channels.map(x => x.revenue / x.spend));
      return `${head(p)}<div class="master"><div class="list" role="group" aria-label="채널">${R.channels.map((x, i) => `<button data-ch="${i}" aria-pressed="${i === st.ch}"><b>${esc(x.name)}</b><span>${roas(x.revenue, x.spend)}%</span><i><u style="width:${x.revenue / x.spend / top * 100}%"></u></i></button>`).join("")}<p>막대는 ROAS다. 전체 평균은 ${roas(V, S)}%.</p></div>
      <article class="card detail"><header><h2>${esc(c.name)}</h2><span class="tag ${tone(c.act)}">2027년 ${esc(c.act)}</span></header><p class="why">${esc(c.why)}</p>
      <dl class="nums"><div><dt>매출<dd>${c.revenue.toFixed(1)}억</div><div><dt>광고비<dd>${c.spend.toFixed(1)}억</div><div><dt>CPA<dd>${won(c.cpa)}</div><div><dt>CTR<dd>${c.ctr}%</div></dl>
      <div class="two"><section><h3>예산과 매출에서 차지한 비중</h3>${[["예산", a, ""], ["매출", b, "hi"]].map(([l, q, k]) => `<div class="hb ${k}"><span>${l}</span><i><u style="width:${q * 2}%"></u></i><b>${q.toFixed(1)}%</b></div>`).join("")}<p class="foot">매출 비중이 ${Math.abs(b - a).toFixed(1)}%p ${b > a ? "더 크다" : "더 작다"}.</p></section>
      <section><h3>분기별 ROAS</h3><div class="cols">${c.q.map((q, i) => `<div class="${i === 3 ? "hi" : ""}"><b>${q}%</b><i style="height:${q / m * 130}px"></i><span>${i + 1}분기</span></div>`).join("")}</div></section></div></article></div>`; },
    after(v) { v.onclick = e => { const b = e.target.closest("[data-ch]"); if (b) { st.ch = +b.dataset.ch; paint(); $(`[data-ch="${st.ch}"]`).focus(); } }; } },

  /* 5. 흐름도 */
  funnel: { layout: "흐름도", wire: [[0,0,27,36],[31,6,27,30],[62,12,27,24],[93,18,27,18,1],[0,42,58,38,1],[62,42,58,38]],
    html(p) { const F = R.funnel; return `${head(p)}<ol class="flow">${F.steps.map((s, i) => { const d = s.now ? +(s.now - s.was).toFixed(1) : 0; return `<li class="${d < 0 ? "bad" : ""}" style="--i:${i}">${s.now ? `<p class="rate"><b>${s.now}%</b><span>${d < 0 ? "▼" : "▲"} ${Math.abs(d)}%p, 전년 ${s.was}%</span></p>` : ""}<div><span>${esc(s.name)}</span><strong>${esc(s.v)}</strong></div></li>`; }).join("")}</ol>
      <div class="leak"><section class="card red"><h2>${esc(F.leak.t)}</h2><strong>${esc(F.leak.v)}</strong><p>${esc(F.leak.how)}</p></section><section class="card"><h2>그래서 이렇게 고친다</h2><ul>${F.fixes.map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join("")}</ul></section></div>`; } },

  /* 6. 매트릭스 */
  market: { layout: "매트릭스", wire: [[0,0,26,24],[29,0,26,24,1],[58,0,26,24],[0,28,26,24],[29,28,26,24,2],[58,28,26,24],[0,56,26,24],[29,56,26,24],[58,56,26,24],[88,0,32,80]],
    html(p) { const K = R.market, all = K.rows.flatMap(r => r.slice(1)), lo = Math.min(...all), hi = Math.max(...all), ramp = ["#FDEEEF", "#F9D0D3", "#F4ABAF", "#E3455F", "#E6002A"], [i, j] = st.cell, v = K.rows[i][j + 1], d = v - K.avg, rank = 1 + all.filter(x => x > v).length;
      return `${head(p)}<div class="matrix"><div class="heat" style="--c:${K.cols.length}"><span></span>${K.cols.map(c => `<b>${esc(c)}</b>`).join("")}${K.rows.map((r, a) => `<b class="rh">${esc(r[0])}</b>${r.slice(1).map((q, b) => { const s = Math.min(4, Math.floor((q - lo) / (hi - lo + 1) * 5)); return `<button data-cell="${a},${b}" aria-pressed="${a === i && b === j}" aria-label="${esc(r[0])} ${esc(K.cols[b])} ROAS ${q}%" style="background:${ramp[s]};color:${s > 2 ? "#fff" : "var(--ink)"}">${q}%</button>`; }).join("")}`).join("")}</div>
      <aside class="card pick" aria-live="polite"><h2>${esc(K.rows[i][0])} · ${esc(K.cols[j])}</h2><strong>${v}%</strong><dl><div><dt>전체 평균 대비<dd>${sign(d)}%p</div><div><dt>${all.length}개 조합 중<dd>${rank}위</div></dl><p>${d > 100 ? "예산을 먼저 늘릴 곳이다." : d >= 0 ? "평균 이상이다. 지금 규모를 지킨다." : d > -60 ? "평균보다 조금 낮다. 소재를 바꿔 다시 본다." : "평균보다 많이 낮다. 테스트 예산만 남긴다."}</p></aside></div>`; },
    after(v) { v.onclick = e => { const b = e.target.closest("[data-cell]"); if (b) { st.cell = b.dataset.cell.split(",").map(Number); paint(); $(`[data-cell="${st.cell}"]`).focus(); } }; } },

  /* 7. 갤러리 + 서랍 */
  creatives: { layout: "갤러리 + 서랍", wire: [[0,0,18,7,1],[21,0,18,7],[42,0,18,7],[0,12,27,68],[31,12,27,68,2],[62,12,27,68],[93,12,27,68]],
    html(p) { const types = ["전체", ...new Set(R.creatives.map(c => c.type))], L = R.creatives.map((c, i) => ({ ...c, i })).filter(c => st.type === "전체" || c.type === st.type).sort((a, b) => b[st.sort] - a[st.sort]);
      return `${head(p)}<div class="tools"><div class="chips" role="group" aria-label="유형">${types.map(t => chip(t, t === st.type, `data-type="${esc(t)}"`)).join("")}</div><label class="sel">정렬 <select id="sort">${[["roas", "ROAS"], ["view", "3초 시청률"], ["ctr", "CTR"]].map(([k, l]) => `<option value="${k}" ${st.sort === k ? "selected" : ""}>${l}</option>`).join("")}</select></label></div>
      <div class="gallery">${L.map((c, n) => `<button data-cr="${c.i}"><div class="shot">${thumb(c, c.i)}<q>${esc(c.hook)}</q></div><b>${esc(c.name)}</b><span>${esc(c.type)} · ${esc(c.ch)}</span><em>${st.sort === "roas" ? `ROAS ${c.roas}%` : st.sort === "view" ? `3초 시청률 ${c.view}%` : `CTR ${c.ctr}%`}</em></button>`).join("")}</div>`; },
    after(v) { v.onclick = e => { const t = e.target.closest("[data-type]"), c = e.target.closest("[data-cr]"); if (t) { st.type = t.dataset.type; paint(); $$("[data-type]").find(b => b.dataset.type === st.type).focus(); } if (c) drawer(+c.dataset.cr); };
      $("#sort", v).onchange = e => { st.sort = e.target.value; paint(); $("#sort").focus(); }; } },

  /* 8. 맞대결 */
  formats: { layout: "맞대결", wire: [[0,0,59,50,1],[62,0,58,50,2],[0,54,120,6],[0,63,90,6],[0,72,70,6]],
    html(p) { const F = R.formats, m = Math.max(...F.rows.map(r => r[1])) * 1.12, side = (x, k) => `<section class="${k}"><div class="shot">${thumb({ image: R.creatives[x.art].image }, x.art)}</div><div><h2>${esc(x.name)}</h2><strong>${x.v}%</strong><p>${esc(x.t)}</p></div></section>`;
      return `${head(p)}<div class="versus">${side(F.win, "win")}${side(F.lose, "lose")}</div><section class="card rank"><h2>유형별 ROAS</h2><div class="rows" style="--avg:${F.avg / m}">${F.rows.map(([n, q], i) => `<div class="hb ${n === F.win.name ? "hi" : ""}"><span>${esc(n)}</span><i><u style="width:${q / m * 100}%"></u></i><b>${q}%</b></div>`).join("")}<s><em>평균 ${F.avg}%</em></s></div></section>`; } },

  /* 9. 에디토리얼 */
  creators: { layout: "에디토리얼", wire: [[0,0,78,44,1],[82,10,38,12],[82,26,38,12],[0,50,120,2],[0,56,27,24],[31,56,27,24],[62,56,27,24],[93,56,27,24]],
    html(p) { const C = R.creators, m = Math.max(...C.cpa.map(c => c[1])); return `<article class="edit"><div class="big">${esc(C.gap)}</div><div class="story"><h1>${line1(p.title)}</h1><p>${esc(p.lede)}</p>${C.cpa.map(([n, q], i) => `<div class="hb ${i ? "" : "hi"}"><span>${esc(n)}</span><i><u style="width:${q / m * 100}%"></u></i><b>${won(q)}</b></div>`).join("")}</div>
      <ol class="path">${C.flow.map(([a, b]) => `<li><strong>${esc(a)}</strong><span>${esc(b)}</span></li>`).join("")}</ol><blockquote>${esc(C.rule)}</blockquote></article>`; } },

  /* 10. 타임라인 */
  campaign: { layout: "타임라인 + 고정 요약", wire: [[0,0,40,80,1],[48,0,3,80,2],[56,0,64,17],[56,21,64,17],[56,42,64,17],[56,63,64,17]],
    html(p) { const C = R.campaign; return `<div class="time"><aside class="card red"><h1>${line1(p.title)}</h1><p>${esc(p.lede)}</p><dl>${C.result.map(([n, a, b]) => `<div><dt>${esc(n)}<dd><span>${esc(C.from)} ${esc(a)}</span><strong>${esc(b)}</strong></div>`).join("")}</dl></aside><ol>${C.steps.map(([d, n, t, k]) => `<li><b>${esc(d)}</b><section class="card"><h2>${esc(n)}</h2><p>${esc(t)}</p><em>${esc(k)}</em></section></li>`).join("")}</ol></div>`; } },

  /* 11. 보드 */
  tests: { layout: "칸반 보드", wire: [[0,0,38,80,2],[41,0,38,56],[82,0,38,32]],
    html(p) { const [n, y] = R.testTotal, pct = Math.round(y / n * 100); return `${head(p, `<div class="rate2"><strong>${pct}%</strong><span>채택률 (${y} / ${n})</span></div>`)}<div class="board">${["채택", "보류", "기각"].map(k => { const L = R.tests.filter(t => t.v === k); return `<section class="${tone(k)}"><h2>${k}<span>${L.length}</span></h2>${L.map(t => `<article class="card"><h3>${esc(t.h)}</h3><p class="res"><span>${esc(t.m)}</span><strong>${esc(t.r)}</strong></p><p>${esc(t.n)}</p></article>`).join("")}</section>`; }).join("")}</div>`; } },

  /* 12. 펼침 목록 */
  lessons: { layout: "펼침 목록", wire: [[0,0,120,40,2],[0,44,120,16],[0,64,120,16]],
    html: p => `${head(p)}<div class="acc">${R.lessons.map((l, i) => `<details name="lesson" ${i === st.lesson ? "open" : ""}><summary><h2>${esc(l.name)}</h2><p><span>기대 ${esc(l.want)}</span><strong>${esc(l.got)}</strong></p></summary><div><section><h3>원인</h3><p>${esc(l.why)}</p></section><section><h3>바꾼 방식</h3><p>${esc(l.fix)}</p></section></div></details>`).join("")}</div>`,
    after(v) { $$("details", v).forEach(d => d.onclick = () => { if (!d.open) setTimeout(() => d.open && window.FX?.unfold(d)); }); } },

  /* 13. 시뮬레이터 + 로드맵 */
  plan: { layout: "시뮬레이터 + 로드맵", wire: [[0,0,58,42],[62,0,58,42,1],[0,47,60,9,1],[0,59,120,9],[30,71,60,9]],
    html(p) { const L = R.plan; return `${head(p)}<div class="sim"><section class="card"><h2>가정 바꿔 보기</h2>
      <label for="bud">연간 광고비<output id="budo"></output></label><input id="bud" type="range" min="30" max="90" step="1" value="${st.budget}">
      <label for="roa">목표 ROAS<output id="roao"></output></label><input id="roa" type="range" min="300" max="600" step="10" value="${st.roas}"><button class="chip" id="reset">제안 값으로 되돌리기</button></section>
      <section class="card red" aria-live="polite"><h2>예상 광고 매출</h2><strong id="rev"></strong><p id="cmp"></p></section></div>
      <section class="card road"><div class="q"><span></span>${[1, 2, 3, 4].map(q => `<b>${q}분기</b>`).join("")}</div>${L.road.map(([n, d, a, b], i) => `<div><p><b>${esc(n)}</b><span>${esc(d)}</span></p><i class="${i ? "" : "hi"}" style="grid-column:${a + 1}/${b + 2}">${a === b ? a : `${a}~${b}`}분기</i></div>`).join("")}</section>`; },
    after(v) { const N = R.plan.now, up = () => { const r = st.budget * st.roas / 100, d = r - N.revenue; $("#budo", v).textContent = st.budget + "억"; $("#roao", v).textContent = st.roas + "%"; const rv = $("#rev", v), was = window.FX?.val(rv.textContent); rv.textContent = r.toFixed(1) + "억"; if (was != null) window.FX.count(rv, { from: was, dur: 260 }); $("#cmp", v).textContent = `2026년보다 ${Math.abs(d).toFixed(1)}억 ${d >= 0 ? "많다" : "적다"}. 광고비는 ${sign(st.budget - N.budget)}억, ROAS는 ${sign(st.roas - N.roas)}%p.`; $$("input", v).forEach(i => i.style.setProperty("--p", (i.value - i.min) / (i.max - i.min) * 100 + "%")); };
      $("#bud", v).oninput = e => { st.budget = +e.target.value; up(); }; $("#roa", v).oninput = e => { st.roas = +e.target.value; up(); };
      $("#reset", v).onclick = () => { $("#bud", v).value = st.budget = R.plan.budget; $("#roa", v).value = st.roas = R.plan.roas; up(); }; up(); } }
};

function drawer(i) { const c = R.creatives[i], avg = roas(V, S), d = $("#drawer");
  d.innerHTML = `<button class="x" data-close aria-label="닫기">✕</button><div class="shot">${thumb(c, i)}<q>${esc(c.hook)}</q></div><h2>${esc(c.name)}</h2><p>${esc(c.type)} · ${esc(c.ch)}</p><dl class="nums"><div><dt>ROAS<dd>${c.roas}%</div><div><dt>3초 시청률<dd>${c.view}%</div><div><dt>CTR<dd>${c.ctr}%</div></dl><h3>배운 점</h3><p class="n">${esc(c.note)}</p><p>전체 평균 ROAS ${avg}%보다 ${Math.abs(c.roas - avg)}%p ${c.roas >= avg ? "높다" : "낮다"}.</p>`; d.showModal(); window.FX?.sheet(d); }

/* ---------- 껍데기 ---------- */
const view = $("#view"), ids = R.pages.map(p => p.id); let cur = "";
const body = p => `<div class="page p-${p.id}">${P[p.id].html(p)}<span class="psmp">${esc(R.sample)}</span></div>`;
function paint(nav = false) { if (!nav) window.FX?.before(view, cur); const p = page(cur), i = ids.indexOf(cur), nx = R.pages[i + 1], pv = R.pages[i - 1]; view.onclick = null;
  view.innerHTML = body(p) + `<footer>${pv ? `<a href="#${pv.id}">← ${esc(pv.menu)}</a>` : "<span></span>"}<span>${esc(R.sample)}</span>${nx ? `<a class="next" href="#${nx.id}">${esc(nx.menu)} →</a>` : "<span></span>"}</footer>`; P[cur].after?.(view); if (!nav) window.FX?.after(view, cur, false); }
function go() { const id = location.hash.slice(1), first = !cur; if (id === "view") return; cur = ids.includes(id) ? id : ids[0]; paint(true); scrollTo(0, 0);
  $$("#nav a").forEach(a => a.hash === "#" + cur ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")); $("#nav [aria-current]").scrollIntoView({ block: "nearest", inline: "center" }); window.FX?.after(view, cur, true);
  document.title = `${page(cur).menu} | ${R.name}`; if (!first) view.focus({ preventScroll: true }); }
$("#brand").textContent = `${R.name} ${R.year}`;
if (R.sample) $("#brand").insertAdjacentHTML("afterend", `<span class="smp">${esc(R.sample)}</span>`);
$("#nav").innerHTML = [...new Set(R.pages.map(p => p.group))].map(g => `<div><h2>${esc(g)}</h2>${R.pages.filter(p => p.group === g).map(p => `<a href="#${p.id}">${esc(p.menu)}</a>`).join("")}</div>`).join("");
$("#wires").innerHTML = R.pages.map(p => `<a href="#${p.id}"><svg viewBox="-6 -6 132 92" aria-hidden="true">${P[p.id].wire.map(([x, y, w, h, k]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(4, h / 2, w / 2)}" fill="${["#fff", "#E6002A", "#F4ABAF"][k || 0]}"/>`).join("")}</svg><b>${esc(P[p.id].layout)}</b><span>${esc(p.menu)}</span></a>`).join("");
$("#lt").textContent = `레이아웃 ${R.pages.length}가지`;
$("#open-layouts").onclick = () => { $("#layouts").showModal(); window.FX?.wires($("#layouts")); };
$$("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]") || e.target.closest("a")) d.close(); }));
addEventListener("hashchange", go);
let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => P[cur].redraw && cur === "trend" && P.trend.redraw(), 80); });
addEventListener("pointermove", e => { const m = e.target.closest?.("[data-tip]"), t = $("#tip"); t.hidden = !m; if (m) { t.textContent = m.dataset.tip; t.style.left = Math.min(e.clientX + 14, innerWidth - t.offsetWidth - 10) + "px"; t.style.top = e.clientY - 44 + "px"; } });
// 인쇄(PDF)할 때는 모든 페이지를 차례로 펼친다
addEventListener("beforeprint", () => { view.innerHTML = R.pages.map(body).join(""); R.pages.forEach((p, i) => P[p.id].after?.(view.children[i])); $$("details").forEach(d => { d.removeAttribute("name"); d.open = true; }); });
addEventListener("afterprint", () => paint());
go();
}
