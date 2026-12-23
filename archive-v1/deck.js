/* 슬라이드 렌더러. renderSlide(theme, index)가 1920x1080 HTML을 돌려준다. */
(() => {
  const R = window.REPORT, ids = ["cover", ...Object.keys(R.slides)];
  const RED = "#E6002A", INK = "#3E3A39", SUB = "#6F6A68", CTX = "#BDB8B6", GRID = "#E6E3E2";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const br = s => esc(s).replace(/\n/g, "<br>");
  const sum = a => a.reduce((x, y) => x + y, 0);
  const txt = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 24}" font-weight="${o.w || 400}" fill="${o.f || SUB}" text-anchor="${o.a || "start"}">${esc(s)}</text>`;
  const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;

  // CI 심볼의 비율을 그대로 옮긴 원 그래픽 (장식용. 로고 자리에는 공식 파일만 사용)
  const arc = (r, a, b) => { const p = d => [r * Math.cos(d * Math.PI / 180), r * Math.sin(d * Math.PI / 180)].map(n => n.toFixed(2)).join(" ");
    return `M${p(a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${p(b)}`; };
  const ring = (main, thin, cls = "") => `<svg class="ring ${cls}" viewBox="-136 -136 272 272" aria-hidden="true" fill="none">
    <circle r="105.5" stroke="${main}" stroke-width="26"/><path d="${arc(130.5, -90, 157)}" stroke="${thin}" stroke-width="7"/><path d="${arc(79.5, 93, 322)}" stroke="${thin}" stroke-width="6"/></svg>`;

  /* ---------- 소재 자리 그림 (실제 썸네일이 들어오기 전까지) ---------- */
  const art = [
    `<rect width="270" height="480" fill="#F4ABAF"/><circle cx="135" cy="205" r="150" fill="#F9CDD0"/><path d="M40 480C44 372 84 330 135 330s91 42 95 150Z" fill="#fff"/><path d="M112 290h46v50c0 14-46 14-46 0Z" fill="#D98F7C"/><ellipse cx="135" cy="232" rx="58" ry="74" fill="#EDB09C"/><path d="M72 250c-18-96 18-128 63-128s81 32 63 128c-6-44-22-70-50-78-26 22-62 26-76 78Z" fill="#3E3A39"/><g transform="rotate(24 206 300)"><rect x="188" y="238" width="36" height="150" rx="18" fill="#fff"/><rect x="188" y="238" width="13" height="150" rx="6" fill="#F6E3E4"/><rect x="184" y="222" width="44" height="30" rx="12" fill="#8E8886"/><circle cx="206" cy="292" r="7" fill="#E6002A"/></g><path d="M176 392c-4-30 16-52 40-46 22 6 26 34 18 60l-20 74h-46Z" fill="#EDB09C"/>`,
    `<rect width="270" height="480" fill="#E6002A"/><path d="M-20 330C40 220 70 300 130 250S250 130 300 190v300H-20Z" fill="#F4ABAF"/><path d="M-20 372C50 270 84 344 146 296s104-92 154-50v240H-20Z" fill="#FBDDDF"/><path d="M-20 424c80-70 120-10 176-54s90-50 144-22v140H-20Z" fill="#fff"/><path d="M58 96c70-34 158-8 158 46 0 44-66 58-98 34-24-18 0-42 24-34" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round"/><path d="M58 90c70-34 146-12 154 30" fill="none" stroke="#FBDDDF" stroke-width="8" stroke-linecap="round"/>`,
    `<rect width="270" height="480" fill="#3E3A39"/><circle cx="206" cy="100" r="44" fill="#F4ABAF"/><circle cx="188" cy="88" r="40" fill="#3E3A39"/><rect y="392" width="270" height="88" fill="#2B2827"/><g><rect x="30" y="300" width="62" height="92" rx="10" fill="#F4ABAF"/><rect x="30" y="300" width="20" height="92" rx="10" fill="#E88F95"/><rect x="38" y="278" width="46" height="26" rx="6" fill="#fff"/><rect x="104" y="226" width="58" height="166" rx="12" fill="#fff"/><rect x="104" y="226" width="19" height="166" rx="9" fill="#E9E4E3"/><rect x="118" y="194" width="30" height="36" rx="6" fill="#E6002A"/><rect x="174" y="330" width="74" height="62" rx="12" fill="#E6002A"/><rect x="174" y="330" width="24" height="62" rx="12" fill="#B80022"/><rect x="170" y="312" width="82" height="24" rx="8" fill="#fff"/></g>`,
    `<rect width="270" height="480" fill="#FDEEEF"/><path d="M0 330h270v150H0Z" fill="#E6002A"/><circle cx="135" cy="222" r="104" fill="#fff"/><circle cx="135" cy="222" r="92" fill="none" stroke="#E6002A" stroke-width="20"/><path d="M135 222V158M135 222l34 26" stroke="#3E3A39" stroke-width="12" stroke-linecap="round"/><circle cx="135" cy="222" r="9" fill="#3E3A39"/><path d="M0 402h270" stroke="#F4ABAF" stroke-width="3" stroke-dasharray="14 10"/>`
  ];
  const phone = (c, i) => `<div class="phone">${c.image ? `<img src="${esc(c.image)}" alt="">` : `<svg viewBox="0 0 270 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${art[i % 4]}</svg>`}<b>${esc(c.hook)}</b></div>`;

  /* ---------- 본문: (theme, w, h) => html ---------- */
  const B = {
    goals(t, w) {
      if (t === "b") return `<div class="rings">${R.goals.map(g => { const ok = g.pct >= 100, L = 2 * Math.PI * 105.5, x = Math.min(g.pct, 100) / 100, over = Math.max(g.pct - 100, 0);
        return `<div><svg viewBox="-140 -140 280 280" role="img" aria-label="${esc(g.name)} 달성률 ${g.pct}%"><circle r="105.5" fill="none" stroke="#F9D5D7" stroke-width="26"/><circle r="105.5" fill="none" stroke="${ok ? RED : INK}" stroke-width="26" stroke-dasharray="${L * x} ${L}" transform="rotate(-90)"/>${over ? `<path d="${arc(130.5, -90, -90 + over * 3.6)}" fill="none" stroke="#F4ABAF" stroke-width="9"/>` : ""}<text y="19" text-anchor="middle" font-size="54" font-weight="700" fill="${INK}">${g.pct}%</text></svg><p><b>${esc(g.name)}</b><span>${esc(g.actual)} / 목표 ${esc(g.target)}</span></p></div>`; }).join("")}</div><p class="cap">바깥쪽 분홍 선은 목표를 넘긴 만큼이다.</p>`;
      const max = 120;
      return `<div class="meters">${R.goals.map(g => `<div class="${g.pct < 100 ? "miss" : ""}"><p><b>${esc(g.name)}</b><span>목표 ${esc(g.target)}</span></p><strong>${esc(g.actual)}</strong><div class="track"><i style="width:${g.pct / max * 100}%"></i><u style="left:${100 / max * 100}%"></u></div><em>${g.pct}%</em></div>`).join("")}</div><p class="cap">세로선이 목표 100%다.</p>`;
    },
    trend(t, w, h) {
      const { spend, revenue, notes } = R.monthly, l = 64, r = t === "b" ? 10 : 130, top = 70, bot = 50, max = 32, n = 12;
      const X = i => l + (w - l - r) * (t === "b" ? (i + .5) / n : i / (n - 1)), Y = v => top + (h - top - bot) * (1 - v / max);
      let o = [0, 10, 20, 30].map(v => `<path d="M${l} ${Y(v)}H${w - r}" stroke="${v ? GRID : CTX}"/>${txt(l - 14, Y(v) + 8, v, { a: "end" })}`).join("");
      o += txt(0, 26, "억원") + revenue.map((_, i) => txt(X(i), h - 8, i + 1 + "월", { a: "middle", s: t === "b" ? 22 : 24 })).join("");
      const line = a => "M" + a.map((v, i) => `${X(i)} ${Y(v)}`).join("L");
      const tip = i => `data-tip="${i + 1}월 · 매출 ${revenue[i]}억 · 광고비 ${spend[i]}억 · ROAS ${Math.round(revenue[i] / spend[i] * 100)}%"`;
      const peak = revenue.indexOf(Math.max(...revenue));
      if (t === "b") {
        const bw = 40, bar = (i, v, c, x, ww) => `<path d="M${x} ${Y(0)}V${Y(v) + 6}q0-6 6-6h${ww - 12}q6 0 6 6V${Y(0)}Z" fill="${c}"/>`;
        o += revenue.map((v, i) => bar(i, v, i === peak ? RED : CTX, X(i) - bw / 2, bw)).join("");
        o += notes.map(k => txt(X(k.m - 1), Y(revenue[k.m - 1]) - 46, k.t, { a: k.m > 10 ? "end" : "middle", w: 600, f: INK, s: 24 }) + txt(X(k.m - 1), Y(revenue[k.m - 1]) - 14, revenue[k.m - 1] + "억", { a: k.m > 10 ? "end" : "middle", s: 24 })).join("");
      } else {
        o += `<path d="${line(revenue)}L${X(11)} ${Y(0)}L${X(0)} ${Y(0)}Z" fill="${RED}" opacity=".08"/><path d="${line(spend)}" fill="none" stroke="${SUB}" stroke-width="3"/><path d="${line(revenue)}" fill="none" stroke="${RED}" stroke-width="5" stroke-linejoin="round"/>`;
        o += txt(X(11) + 18, Y(revenue[11]) + 2, "광고 매출", { w: 600, f: INK }) + txt(X(11) + 18, Y(revenue[11]) + 32, revenue[11] + "억") + txt(X(11) + 18, Y(spend[11]) + 2, "광고비", { w: 600, f: INK }) + txt(X(11) + 18, Y(spend[11]) + 32, spend[11] + "억");
        o += notes.map(k => { const i = k.m - 1, x = X(i), y = Y(revenue[i]), dn = k.m === 8; return `<circle cx="${x}" cy="${y}" r="9" fill="${RED}" stroke="#fff" stroke-width="3"/>` + txt(x, dn ? y + 44 : y - 52, k.t, { a: "middle", w: 600, f: INK }) + txt(x, dn ? y + 74 : y - 22, revenue[i] + "억", { a: "middle" }); }).join("");
      }
      o += revenue.map((_, i) => `<rect x="${X(i) - 30}" y="${top}" width="60" height="${h - top - bot}" fill="transparent" ${tip(i)}/>`).join("");
      return svg(w, h, o, "월별 광고 매출과 광고비, 억원");
    },
    mix(t, w, h) {
      const S = sum(R.channels.map(c => c.spend)), V = sum(R.channels.map(c => c.revenue));
      const D = R.channels.map(c => ({ ...c, a: c.spend / S * 100, b: c.revenue / V * 100 })), f = n => n.toFixed(1) + "%";
      if (t === "b") {
        const x1 = 250, x2 = w - 250, Y = v => 90 + (h - 130) * (1 - v / 45);
        return svg(w, h, txt(x1, 34, "예산 비중", { a: "end", w: 600, f: INK, s: 28 }) + txt(x2, 34, "매출 비중", { w: 600, f: INK, s: 28 }) + D.map(d => { const c = d.hi ? RED : CTX, k = { w: d.hi ? 700 : 400, f: d.hi ? INK : SUB, s: 28 };
          return `<g data-tip="${esc(d.name)} · 예산 ${f(d.a)} → 매출 ${f(d.b)}"><path d="M${x1 + 24} ${Y(d.a)}L${x2 - 24} ${Y(d.b)}" stroke="${c}" stroke-width="${d.hi ? 7 : 4}"/><circle cx="${x1 + 24}" cy="${Y(d.a)}" r="10" fill="${c}"/><circle cx="${x2 - 24}" cy="${Y(d.b)}" r="10" fill="${c}"/>${txt(x1, Y(d.a) + 10, `${d.name}  ${f(d.a)}`, { ...k, a: "end" })}${txt(x2, Y(d.b) + 10, `${f(d.b)}  ${d.name}`, k)}</g>`; }).join(""), "채널별 예산 비중과 매출 비중");
      }
      const l = 170, r = 90, X = v => l + (w - l - r) * v / 45, row = (h - 110) / D.length;
      let o = `<circle cx="${l + 8}" cy="20" r="9" fill="#fff" stroke="${SUB}" stroke-width="4"/>${txt(l + 28, 29, "예산 비중")}<circle cx="${l + 178}" cy="20" r="11" fill="${INK}"/>${txt(l + 200, 29, "매출 비중")}`;
      o += [0, 10, 20, 30, 40].map(v => `<path d="M${X(v)} 62V${h - 48}" stroke="${GRID}"/>${txt(X(v), h - 10, v + "%", { a: "middle" })}`).join("");
      o += D.map((d, i) => { const y = 62 + row * (i + .5), up = d.b > d.a, c = d.hi ? RED : INK, close = Math.abs(d.b - d.a) < 1.2;
        return `<g data-tip="${esc(d.name)} · 예산 ${f(d.a)} → 매출 ${f(d.b)}">${txt(0, y + 10, d.name, { s: 30, w: d.hi ? 700 : 500, f: INK })}<path d="M${X(d.a)} ${y}H${X(d.b)}" stroke="${d.hi ? RED : CTX}" stroke-width="8"/><circle cx="${X(d.a)}" cy="${y}" r="10" fill="#fff" stroke="${SUB}" stroke-width="4"/><circle cx="${X(d.b)}" cy="${y}" r="13" fill="${c}" stroke="#fff" stroke-width="3"/>${txt(X(d.b) + (up ? 24 : -24), y + 9, f(d.b), { a: up ? "start" : "end", w: 700, f: INK, s: 26 })}${close ? "" : txt(X(d.a) + (up ? -22 : 22), y + 9, f(d.a), { a: up ? "end" : "start" })}</g>`; }).join("");
      return svg(w, h, o, "채널별 예산 비중과 매출 비중 비교");
    },
    score: () => `<table><thead><tr><th>채널<th>광고비<th>매출<th>ROAS<th>CPA<th>CTR<th>2027 방향</thead><tbody>${R.channels.map(c => `<tr class="${c.hi ? "hi" : ""}"><th>${esc(c.name)}<td>${c.spend.toFixed(1)}억<td>${c.revenue.toFixed(1)}억<td class="k">${Math.round(c.revenue / c.spend * 100)}%<td>${c.cpa.toLocaleString("ko-KR")}원<td>${c.ctr}%<td><span class="pill ${c.act === "확대" ? "on" : ""}">${esc(c.act)}</span>`).join("")}</tbody></table>`,
    funnel: () => `<ol class="funnel">${R.funnel.map(f => { const d = f.rate ? +(f.now - f.was).toFixed(1) : 0; return `<li class="${d < 0 ? "bad" : ""}"><p>${esc(f.name)}</p><strong>${esc(f.v)}</strong>${f.rate ? `<div><span>${esc(f.rate)}</span><b>${f.now}%</b><em>${d < 0 ? "▼" : "▲"} ${Math.abs(d)}%p <small>전년 ${f.was}%</small></em></div>` : `<div class="none"><span>전환율은 바로 앞 단계 대비다</span></div>`}</li>`; }).join("")}</ol>`,
    creative: () => `<div class="ads">${R.creatives.map((c, i) => `<article>${phone(c, i)}<div><h3>${esc(c.name)}</h3><p>${esc(c.type)}</p><dl><dt>ROAS<dd>${esc(c.roas)}<dt>3초 시청률<dd>${esc(c.view)}</dl></div></article>`).join("")}</div>`,
    formats(t, w, h) {
      const { avg, rows } = R.formats, l = 190, r = 110, X = v => l + (w - l - r) * v / 600, row = (h - 60) / rows.length;
      return svg(w, h, rows.map(([n, v], i) => { const y = 60 + row * (i + .5), c = i === 0 ? RED : CTX, bh = 36;
        return `<g data-tip="${esc(n)} · ROAS ${v}% · 평균 대비 ${v - avg > 0 ? "+" : "−"}${Math.abs(v - avg)}%p">${txt(0, y + 10, n, { s: 30, w: i ? 500 : 700, f: INK })}<path d="M${l} ${y - bh / 2}H${X(v) - 6}q6 0 6 6v${bh - 12}q0 6-6 6H${l}Z" fill="${c}"/>${txt((v < avg && X(v) + 100 > X(avg) ? X(avg) : X(v)) + 16, y + 11, v + "%", { s: 30, w: 700, f: INK })}</g>`; }).join("") + `<path d="M${X(avg)} 48V${h}" stroke="${SUB}" stroke-width="2.5" stroke-dasharray="9 7"/>` + txt(X(avg), 30, `전체 평균 ${avg}%`, { a: "middle", w: 600, f: INK }), "소재 유형별 ROAS");
    },
    creators() { const m = Math.max(...R.creators.cpa.map(c => c[1]));
      return `<div class="cpa"><h3>구매당 비용(CPA)</h3>${R.creators.cpa.map(([n, v, hi]) => `<div class="${hi ? "hi" : ""}"><span>${esc(n)}</span><div><i style="width:${v / m * 76}%"></i><b>${v.toLocaleString("ko-KR")}원</b></div></div>`).join("")}</div><ol class="flow">${R.creators.flow.map(([v, l]) => `<li><strong>${esc(v)}</strong><span>${esc(l)}</span></li>`).join("")}</ol>`; },
    case() { const c = R.campaign; return `<ol class="steps">${c.steps.map(([d, n, x]) => `<li><em>${esc(d)}</em><h3>${esc(n)}</h3><p>${esc(x)}</p></li>`).join("")}</ol><div class="versus">${c.compare.map(([n, a, b]) => `<div><p>${esc(n)}</p><span>${esc(c.from)} ${esc(a)}</span><strong>${esc(b)}</strong></div>`).join("")}</div>`; },
    tests: () => `<table class="tests"><thead><tr><th>가설<th>지표<th>결과<th>판정</thead><tbody>${R.tests.map(([a, b, c, d]) => `<tr><th>${esc(a)}<td>${esc(b)}<td class="k">${esc(c)}<td><span class="pill ${d === "채택" ? "on" : ""}">${esc(d)}</span>`).join("")}</tbody></table>`,
    market() { const ramp = ["#FDEEEF", "#F9D0D3", "#F4ABAF", "#E3455F", RED], all = R.market.rows.flatMap(r => r.slice(1)), lo = Math.min(...all), hi = Math.max(...all);
      const cell = v => { const k = Math.min(4, Math.floor((v - lo) / (hi - lo + 1) * 5)); return `<td style="background:${ramp[k]};color:${k > 2 ? "#fff" : INK}">${v}%`; };
      return `<table class="heat"><thead><tr><th>${R.market.cols.map(c => `<th>${esc(c)}`).join("")}</thead><tbody>${R.market.rows.map(([n, ...v]) => `<tr><th>${esc(n)}${v.map(cell).join("")}`).join("")}</tbody></table>`; },
    misses: () => `<div class="misses">${R.misses.map(m => `<article><h3>${esc(m.name)}</h3><p class="gap"><span>${esc(m.want)}</span><strong>${esc(m.got)}</strong></p><dl><dt>원인<dd>${esc(m.why)}<dt>바꾼 방식<dd>${esc(m.fix)}</dl></article>`).join("")}</div>`,
    plan: () => `<div class="plan"><div class="q"><span></span>${[1, 2, 3, 4].map(q => `<b>${q}분기</b>`).join("")}</div>${R.plan.map((p, i) => `<div class="row"><div><h3>${esc(p.name)}</h3><p>${esc(p.d)}</p></div><i class="${i ? "" : "hi"}" style="grid-column:${p.from + 1}/${p.to + 2}">${esc(p.when)}</i></div>`).join("")}</div>`
  };

  /* ---------- 틀 ---------- */
  const logo = `<img class="logo" src="../assets/logo-dark.png" alt="APR">`;
  const foot = i => `<footer>${logo}<span>${esc(R.sampleNote)}</span><b>${i + 1}</b></footer>`;
  const stats = s => (s.side || []).map(x => `<div class="stat"><strong>${esc(x.v)}</strong><span>${esc(x.l)}</span></div>`).join("");
  const pills = k => `<nav>${R.sections.map((n, i) => `<span class="${i === k ? "on" : ""}">${esc(n)}</span>`).join("")}</nav>`;
  const size = { a: [1264, 640], b: [1080, 850], c: [1284, 610] };

  function cover(t) {
    const meta = `<p class="meta">${esc(R.team)}<br>${esc(R.author)} · ${esc(R.date)}</p>`, note = `<span class="note">${esc(R.sampleNote)}</span>`;
    if (t === "a") return `${logo}<div class="year">${R.year}</div><h1>${br(R.title)}</h1>${meta}${note}`;
    if (t === "b") return `${ring("#fff", "#F4ABAF")}${logo}<h1>${br(R.title)}</h1><div class="year">${R.year}</div>${meta}${note}`;
    return `${logo}<div class="wall">${[0, 1, 2, 3].map(i => phone(R.creatives[i], i)).join("")}</div><div class="txt"><div class="year">${R.year}</div><h1>${br(R.title)}</h1>${meta}</div>${note}`;
  }
  function summary(t, s, i) {
    const H = R.headline, k = R.kpis.map(x => `<div class="kpi"><span>${esc(x.l)}</span><strong>${esc(x.v)}</strong><em>전년 대비 ${esc(x.d)}</em></div>`).join("");
    const hero = `<div class="hero">${t === "b" ? ring("#fff", "#F4ABAF") : ""}<span>${esc(H.label)}</span><strong>${esc(H.value)}</strong><em>${esc(H.was)}</em></div>`;
    return `${t === "c" ? pills(s.section) : ""}<h2>${esc(s.title)}</h2><p class="lede">${esc(s.lede)}</p>${hero}<div class="kpis">${k}</div>${foot(i)}`;
  }
  window.SLIDES = ids;
  window.THEMES = { a: { name: "Signal", ko: "시그널" }, b: { name: "Full Circle", ko: "풀서클" }, c: { name: "Feed", ko: "피드" } };
  window.renderSlide = (t, i) => {
    const id = ids[i], s = R.slides[id];
    let h;
    if (id === "cover") h = cover(t);
    else if (id === "summary") h = summary(t, s, i);
    else {
      const [w, hh] = size[t], main = `<main>${B[id](t, w, hh)}</main>`, side = `<p class="lede">${esc(s.lede)}</p>${stats(s)}`;
      h = t === "a" ? `<aside><p class="sec">${esc(R.sections[s.section])}</p>${side}</aside><h2>${esc(s.title)}</h2>${main}`
        : t === "b" ? `<aside>${ring("currentColor", "currentColor")}<p class="sec">${esc(R.sections[s.section])}</p><h2>${esc(s.title)}</h2>${side}</aside>${main}`
        : `${pills(s.section)}<h2>${esc(s.title)}</h2>${main}<aside>${side}</aside>`;
      h += foot(i);
    }
    return `<section class="slide ${t} s-${id} sec${s ? s.section : ""}" data-i="${i}">${h}</section>`;
  };
  // 부모 폭에 맞춰 1920 슬라이드를 줄여 보여준다
  window.fitThumbs = () => document.querySelectorAll(".thumb").forEach(e => e.style.setProperty("--k", e.clientWidth / 1920));

  const tip = document.createElement("div"); tip.className = "tip"; tip.hidden = true;
  addEventListener("DOMContentLoaded", () => document.body.append(tip));
  addEventListener("pointermove", e => { const m = e.target.closest?.("[data-tip]"); tip.hidden = !m; if (m) { tip.textContent = m.dataset.tip; tip.style.left = Math.min(e.clientX + 16, innerWidth - tip.offsetWidth - 12) + "px"; tip.style.top = e.clientY + 18 + "px"; } });
})();
