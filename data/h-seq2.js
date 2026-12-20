/* 그룹: 시퀀스 (2) — 어텐션 · 트랜스포머 · 언어 모델과 생성 · 사전 훈련 LLM 쓰기 */

/* ---------- 이 파일 전용 그림 도우미 (인라인 SVG 문자열을 돌려주는 순수 함수. 이름은 h_ 로 시작) ---------- */
const h_min = (svg, px) => svg.replace("<svg ", "<svg style='min-width:" + px + "px' ");   // 좁은 화면에서는 줄이지 않고 옆으로 민다
const h_w = b => Math.max(tw(b.t, 14), b.s ? tw(b.s, 11.5) : 0) + (b.plain ? 8 : b.add ? 18 : 24);
const h_txt = (x, y, t, o) => "<text x='" + r1(x) + "' y='" + r1(y) + "' text-anchor='" + ((o && o.anchor) || "middle") + "' font-size='" + ((o && o.px) || 11.5) + "'" +
  (o && o.bold ? " font-weight='700'" : "") + (o && o.mono ? " style='font-family:var(--mono)'" : "") + " opacity='" + ((o && o.op) || .85) + "'>" + esc(t) + "</text>";
function h_node(b, x, y, h) {   // 상자 하나. plain 이면 테두리 없는 글자(작은 글 s 는 아랫줄)
  if (!b.plain) return figBox(x, y, b.w, h, b.t, b.s, b.hi, b);
  return "<text x='" + r1(x + b.w / 2) + "' y='" + r1(y + h / 2 + (b.s ? -2 : 5)) + "' text-anchor='middle' font-size='14' font-weight='600' style='font-family:var(--mono)'>" + esc(b.t) + "</text>" +
    (b.s ? h_txt(x + b.w / 2, y + h / 2 + 15, b.s) : "");
}

/* 가로 사슬: 상자 → 상자 → …  잔차(위로 건너뛰는 선) · 아래에서 들어오는 입력 · 되돌아가는 선 · 묶음 테두리를 그린다.
   items: 문자열 또는 { t, s, hi, plain, dash, add(좁은 더하기 상자), u:"상자 아래 글", a:"들어오는 화살표 위 글", side:{t, s, hi}(아래에서 들어오는 상자) }
   o: { skips:[[i, j]] i번의 출력이 j번으로 건너뛴다 · skipHi · back:{from, to, t, tie} · groups:[[i, j, "글"]] · gap · min } */
function h_chain(items, o) {
  o = o || {};
  const it = items.map(x => typeof x === "string" ? { t: x } : Object.assign({}, x));
  const skips = o.skips || [], groups = o.groups || [], bh = it.some(b => b.s) ? 50 : 40;
  const T = groups.length ? (skips.length ? 52 : 32) : skips.length ? 30 : 6, cy = T + bh / 2, anyU = it.some(b => b.u);
  let x = 6, s = "", right = 0;
  it.forEach((b, i) => {
    b.w = h_w(b);
    if (i) { const g = Math.max(o.gap || 22, b.a ? tw(b.a, 11.5) + 14 : 0);
      s += ARW(x + 3, cy, x + g - 3, cy) + (b.a ? h_txt(x + g / 2, cy - 8, b.a) : "");
      b.gx = x + g / 2; x += g; }
    b.x = x; b.cx = x + b.w / 2; x += b.w;
  });
  it.forEach(b => { s += h_node(b, b.x, T, bh);
    if (b.u) { s += h_txt(b.cx, T + bh + 16, b.u, { mono: true, op: 1 }); right = Math.max(right, b.cx + tw(b.u, 11.5) / 2); } });
  let bot = T + bh + (anyU ? 22 : 0);
  skips.forEach(([i, j]) => { const col = o.skipHi ? "var(--gc)" : "currentColor", xs = it[i + 1].gx, ya = T - 14;
    s += "<circle cx='" + r1(xs) + "' cy='" + cy + "' r='3' style='fill:" + col + "'/>" +
      "<path d='M" + r1(xs) + " " + cy + "V" + ya + "H" + r1(it[j].cx) + "' fill='none' style='stroke:" + col + "' stroke-width='1.7'/>" + ARW(it[j].cx, ya, it[j].cx, T - 1, col); });
  groups.forEach(([i, j, t]) => { const gx = it[i].x - 9, gw = it[j].x + it[j].w + 9 - gx, gy = T - (skips.length ? 30 : 10);
    s += "<rect x='" + r1(gx) + "' y='" + gy + "' width='" + r1(gw) + "' height='" + (bot + 8 - gy) + "' rx='9' fill='none' style='stroke:var(--gc)' stroke-width='2' stroke-dasharray='6 4'/>" +
      h_txt(gx + 2, gy - 7, t, { anchor: "start", px: 12.5, bold: true, op: 1 }); });
  if (groups.length) bot += 10;
  const sides = it.filter(b => b.side);
  if (sides.length) { const sy = bot + 26, sh = sides.some(b => b.side.s) ? 46 : 38;
    sides.forEach(b => { const d = Object.assign({}, b.side); d.w = h_w(d); const sx = Math.max(4, b.cx - d.w / 2);
      s += h_node(d, sx, sy, sh) + ARW(b.cx, sy - 2, b.cx, bot + 2); right = Math.max(right, sx + d.w); });
    bot = sy + sh; }
  if (o.back) { const k = o.back, a = it[k.from], z = it[k.to], yb = bot + 18, col = k.tie ? "var(--gc)" : "currentColor";
    s += "<path d='M" + r1(a.cx) + " " + (bot + 2) + "V" + yb + "H" + r1(z.cx) + (k.tie ? "V" + (bot + 2) : "") + "' fill='none' style='stroke:" + col + "' stroke-width='1.7'" + (k.tie ? " stroke-dasharray='5 4'" : "") + "/>" +
      (k.tie ? "" : ARW(z.cx, yb, z.cx, bot + 2)) + h_txt((a.cx + z.cx) / 2, yb + 16, k.t, { px: 12, bold: true, op: 1 });
    right = Math.max(right, (a.cx + z.cx) / 2 + tw(k.t, 12) / 2); bot = yb + 22; }
  const svg = SVG(Math.ceil(Math.max(x, right) + 6), Math.ceil(bot + 6), s, o.alt || it.map(b => b.t).join(" → "));
  return o.min ? h_min(svg, o.min) : svg;
}

/* 갈라졌다 모이는 그림: 입력 → 가운데 여러 길 → 합치는 곳 → 출력.
   h_fan({ in:{t, s}, mids:[{t, s, hi, dash} 또는 {dots:"글"}], join:{t, s} 또는 {plus:true}, out:{t, s}, min }) */
function h_fan(o) {
  const L = Object.assign({}, o.in), J = Object.assign({}, o.join), R = Object.assign({ plain: true }, o.out), mids = o.mids.map(b => Object.assign({}, b));
  L.w = h_w(L); R.w = h_w(R); J.w = J.plus ? 30 : h_w(J);
  const mw = Math.max(...mids.map(b => b.dots ? 0 : h_w(b))), mh = 46, vg = 12, g = 46;
  let y = 6; mids.forEach(b => { b.w = mw; b.h = b.dots ? 22 : mh; b.y = y; y += b.h + vg; });
  const H = y - vg + 6, cy = H / 2, mx = 6 + L.w + g, jx = mx + mw + g;
  let s = h_node(L, 6, cy - 25, 50);
  mids.forEach(b => { const my = b.y + b.h / 2;
    if (b.dots) { s += h_txt(mx + mw / 2, my + 5, b.dots, { px: 12.5, bold: true }); return; }
    s += ARW(6 + L.w + 3, cy, mx - 3, my) + h_node(b, mx, b.y, b.h) + ARW(mx + mw + 3, my, jx - 3, cy); });
  s += J.plus ? "<circle cx='" + (jx + 15) + "' cy='" + cy + "' r='14' fill='none' stroke='currentColor' stroke-width='1.5'/><text x='" + (jx + 15) + "' y='" + (cy + 6) + "' text-anchor='middle' font-size='18' font-weight='700'>+</text>"
    : h_node(J, jx, cy - 25, 50);
  s += ARW(jx + J.w + 3, cy, jx + J.w + 25, cy) + h_node(R, jx + J.w + 28, cy - 25, 50);
  const svg = SVG(Math.ceil(jx + J.w + 28 + R.w + 6), Math.ceil(H), s, o.alt || L.t + " → " + mids.filter(b => !b.dots).map(b => b.t).join(" · ") + " → " + R.t);
  return o.min ? h_min(svg, o.min) : svg;
}

/* 두 줄 흐름도: 윗줄 · 아랫줄을 각각 왼쪽에서 오른쪽으로 그리고, 윗줄 i번에서 아랫줄 j번으로 화살표를 내린다.
   h_lanes(윗줄 항목들, 아랫줄 항목들, [i, j, "글"], { min }) */
function h_lanes(top, bot, link, o) {
  o = o || {};
  const prep = a => a.map(x => { const b = typeof x === "string" ? { t: x } : Object.assign({}, x); b.w = h_w(b); return b; });
  top = prep(top); bot = prep(bot);
  top[0].w = bot[0].w = Math.max(top[0].w, bot[0].w);
  const bh = 50, y1 = 6, y2 = y1 + bh + 46;
  let s = "", W = 0;
  [[top, y1], [bot, y2]].forEach(([l, y]) => { let x = 6;
    l.forEach((b, i) => { if (i) { s += ARW(x + 3, y + bh / 2, x + 21, y + bh / 2); x += 24; }
      b.cx = x + b.w / 2; s += h_node(b, x, y, bh); x += b.w; });
    W = Math.max(W, x); });
  const a = top[link[0]], z = bot[link[1]];
  s += ARW(a.cx, y1 + bh + 2, z.cx, y2 - 2, "var(--gc)") + h_txt(Math.max(a.cx, z.cx) + 10, y1 + bh + 27, link[2], { anchor: "start", px: 12, bold: true, op: 1 });
  W = Math.max(W, Math.max(a.cx, z.cx) + 10 + tw(link[2], 12));
  const svg = SVG(Math.ceil(W + 6), y2 + bh + 6, s, o.alt || top.map(b => b.t).join(" → ") + " / " + bot.map(b => b.t).join(" → "));
  return o.min ? h_min(svg, o.min) : svg;
}

/* 빈 격자: 표의 모양(줄 수 × 칸 수)만 보여 준다.
   h_grid({ r:4, c:6, rl:"줄 이름", cl:"칸 이름", cap:"아래 글", fill:(i, j) => 0~1(그룹색 진하기), cell:20 }) */
function h_grid(o) {
  const c = o.cell || 20, lw = o.rl ? tw(o.rl, 12) + 12 : 4, T = o.cl ? 22 : 4, gw = o.c * c, gh = o.r * c;
  const W = Math.max(lw + gw + 4, o.cap ? tw(o.cap, 12.5) + 8 : 0);
  let s = "";
  for (let i = 0; i < o.r; i++) for (let j = 0; j < o.c; j++) { const f = o.fill ? o.fill(i, j) : 0;
    s += "<rect x='" + (lw + j * c) + "' y='" + (T + i * c) + "' width='" + c + "' height='" + c + "' style='fill:" + (f ? "var(--gc)" : "none") + ";fill-opacity:" + f + ";stroke:currentColor' stroke-width='1.2'/>"; }
  if (o.cl) s += h_txt(lw + gw / 2, 14, o.cl, { px: 12, op: 1 });
  if (o.rl) s += h_txt(lw - 7, T + gh / 2 + 4, o.rl, { anchor: "end", px: 12, op: 1 });
  if (o.cap) s += h_txt(W / 2, T + gh + 18, o.cap, { px: 12.5, bold: true });
  return SVG(Math.ceil(W), T + gh + (o.cap ? 26 : 4), s, o.cap || "격자 " + o.r + " × " + o.c);
}

LAB.add({
  id: "attention", g: "seq", name: "어텐션", en: "Attention",
  one: "단어마다 다른 단어를 '얼마나 볼지' 점수를 매겨, 그 비율로 섞는다.",
  needs: ["tensor-ops", "activation", "embedding"],
  ctx: {
    key: "어텐션은 ==트랜스포머 블록의 첫 부품==이다. `(batch, 길이, 차원)` 을 받아 단어끼리 섞고 같은 shape 로 내보낸다.",
    fig: FLOW([{ t: "토큰 번호", plain: true }, { t: "임베딩 + 위치", a: "(batch, 길이)" },
      { t: "어텐션", s: "단어끼리 섞는다", hi: true, a: "(batch, 길이, 256)" }, { t: "Dense 2개", s: "단어마다 따로 바꾼다", a: "(batch, 길이, 256)" },
      { t: "다음 블록 또는 출력층", plain: true, a: "(batch, 길이, 256)" }], { dir: "v" }) +
      "<p>어텐션 상자 안은 세 단계다. 가운데에서만 점수 표 (batch, 길이, 길이) 가 생겼다가 사라진다.</p>" +
      FLOW([{ t: "① 점곱", s: "쿼리 · 키" }, { t: "② softmax", s: "줄마다 합 1", a: "점수 (batch, 길이, 길이)" }, { t: "③ 가중 평균", s: "밸류를 섞는다", a: "비율" }, { t: "출력", plain: true }]),
  },
  mods: [
    {
      id: "score", t: "① 점수 = 점곱. 닮을수록 크다",
      key: "고칠 단어의 벡터를 ==모든 단어 벡터와 점곱==한다. 단어 3개면 점수도 3개다.",
      ex: `
the     = [1, -1]
train   = [1,  0]
station = [1,  1]          # 지금 고칠 단어

station · the      = 1×1 + 1×(-1)  →  0
station · train    = 1×1 + 1×0     →  1
station · station  = 1×1 + 1×1     →  2`,
      fig: ROW(M([[1, -1], [1, 0], [1, 1]], { cap: "단어 3개 (3, 2)", hi: [[2, 0], [2, 1]] }), "@", M([1, 1], { cap: "station (2,)", cls: "b" }), "=", M([0, 1, 2], { cap: "점수 (3,)", cls: "c" })),
      code: [
        [String.raw`x = np.array([[1., -1.], [1., 0.], [1., 1.]])`, "the, train, station. 단어 3개 × 숫자 2개 → `(3, 2)`"],
        [String.raw`q = x[2]`, "2번 줄 = station → `[1. 1.]`"],
        [String.raw`scores = x @ q`, "줄마다 q 와 점곱. `(3, 2) @ (2,)` → `(3,)` → `[0. 1. 2.]`"],
      ],
      trap: "점수는 아직 비율이 아니다. 합이 1 도 아니고 음수도 나온다.",
    },
    {
      id: "softmax", t: "② softmax = 점수를 합이 1 인 비율로",
      key: "점수마다 `e^점수` 를 구해 ==전체 합으로 나눈다.== 큰 점수가 큰 몫을 가져간다.",
      fig: ROW(BARS({ v: [0, 1, 2], labels: ["the", "train", "station"], cap: "점수", dec: 0, max: 2.6 }), "softmax →",
        BARS({ v: [0.09, 0.24, 0.67], labels: ["the", "train", "station"], hi: [2], cap: "비율 · 합 1", max: 1 })),
      ex: `
점수       [0,    1,    2   ]
e^점수     [1,    2.72, 7.39]      # 합 = 11.11
÷ 11.11  →  [0.09, 0.24, 0.67]      # 합 = 1

station 은 the 9%, train 24%, 자기 자신 67% 를 본다`,
      code: [
        [String.raw`scores = np.array([0., 1., 2.])`, "①에서 구한 점수"],
        [String.raw`e = np.exp(scores)`, "칸마다 e 의 거듭제곱 → `[1. 2.72 7.39]`"],
        [String.raw`w = e / e.sum()`, "합 11.11 로 나눈다 → `[0.09 0.24 0.67]`"],
        [String.raw`w.sum()`, "→ `1.0`"],
      ],
      trap: "점수 차이가 1 이면 비율은 약 2.7배 차이다. 차이가 커지면 한 단어가 거의 다 가져간다.",
    },
    {
      id: "weighted", t: "③ 그 비율대로 벡터를 섞는다 (가중 평균)",
      key: "단어 벡터에 ==비율을 곱해 전부 더한다.== 이것이 station 의 새 벡터다.",
      fig: PLOT({ x: [0, 2], y: [-1.4, 1.4], w: 440, h: 260, xt: [0, 1, 2], yt: [-1, 0, 1], xl: "벡터의 0번 칸", yl: "1번 칸", alt: "세 단어 벡터와 섞인 새 벡터",
        fns: [{ f: [[1, 1], [1, 0.63]], arrow: true }],
        pts: [{ x: 1, y: -1, label: "the · 9%", hi: false }, { x: 1, y: 0, label: "train · 24%", hi: false }, { x: 1, y: 1, label: "station · 67%", hi: false },
          { x: 1, y: 0.58, label: "새 station [1, 0.58]" }] }) +
        "<p>새 벡터는 세 단어 사이에 놓인다. 비율이 큰 단어일수록 가깝다.</p>",
      ex: `
0.09 × the      = 0.09 × [1, -1]  =  [0.09, -0.09]
0.24 × train    = 0.24 × [1,  0]  =  [0.24,  0   ]
0.67 × station  = 0.67 × [1,  1]  =  [0.67,  0.67]
                                    ─────────────
더하면                            →  [1.00,  0.58]

station  [1, 1]  →  [1, 0.58]      # train 쪽으로 끌려갔다`,
      code: [
        [String.raw`w = np.array([0.09, 0.24, 0.67])`, "②에서 구한 비율 `(3,)`"],
        [String.raw`x = np.array([[1., -1.], [1., 0.], [1., 1.]])`, "단어 벡터 `(3, 2)`"],
        [String.raw`w @ x`, "`(3,) @ (3, 2)` → `(2,)` → `[1. 0.58]`"],
      ],
      trap: "출력은 '가장 닮은 단어 하나'가 아니다. 모든 단어가 비율만큼 섞인 벡터다.",
    },
    {
      id: "matrix", t: "단어 전부를 한 번에: 점수 행렬은 (길이, 길이)",
      key: "모든 단어가 각자 ①②③을 한다. 점수는 ==(길이, 길이)== 표가 되고, 출력 shape 는 입력과 같다.",
      fig: ROW(M([[2, 1, 0], [1, 1, 1], [0, 1, 2]], { cap: "점수 (3, 3)", hi: [[2, 0], [2, 1], [2, 2]] }), "softmax →", M([[0.67, 0.24, 0.09], [0.33, 0.33, 0.33], [0.09, 0.24, 0.67]], { cap: "비율 · 줄마다 합 1", cls: "b", hi: [[2, 0], [2, 1], [2, 2]] }), "@ x =", M([[1, -0.58], [1, 0], [1, 0.58]], { cap: "출력 (3, 2)", cls: "c", hi: [[2, 0], [2, 1]] })),
      ex: `
i 번 줄 = i 번 단어가 각 단어를 보는 정도      # 색칠 = station 의 줄
입력 (batch, 3, 2)  →  점수 (batch, 3, 3)  →  출력 (batch, 3, 2)`,
      code: [
        [String.raw`def dot_product_attention(target, source):`, "target: 고칠 쪽 `(b, t, d)`, source: 참고할 쪽 `(b, s, d)`"],
        [String.raw`    scores = np.einsum("btd,bsd->bts", target, source)`, "① 화살표 뒤에 없는 `d` 를 따라 곱해 더한다(점곱) → `(b, t, s)`"],
        [String.raw`    scores = softmax(scores, axis=-1)`, "② 마지막 축(줄)마다 합이 1"],
        [String.raw`    return np.einsum("bts,bsd->btd", scores, source)`, "③ `s` 가 사라진다 = 단어들을 비율로 더한다 → `(b, t, d)`"],
        [String.raw`dot_product_attention(x, x)`, "같은 문장을 둘 다에 넣으면 위 그림이 나온다"],
      ],
      trap: "`einsum` 의 글자는 축 이름이다. `b`=배치, `t`·`s`=길이, `d`=차원. 화살표 뒤에 없는 글자의 축이 사라진다.",
    },
    {
      id: "qkv", t: "쿼리 · 키 · 밸류 = 찾는 것 · 색인 · 내용",
      key: "==쿼리와 키로 점수==를 매기고, 그 비율로 ==밸류를 섞는다.== 검색어 · 사진 태그 · 사진과 같다.",
      fig: h_chain([{ t: "query", s: "[1, 1]" }, { t: "점곱", s: "점수 [0, 1, 2]", side: { t: "key", s: "색인 3개", hi: true } }, { t: "softmax", s: "[0.09, 0.24, 0.67]" },
        { t: "가중 평균", s: "비율대로 섞는다", side: { t: "value", s: "내용 3개", hi: true } }, { t: "[7.6, 9.1]", plain: true }], { alt: "query 와 key 로 점수를 내고 그 비율로 value 를 섞는다" }) +
        "<p>키는 점수를 매기는 데만, 밸류는 섞는 데만 들어간다.</p>",
      ex: `
query          [1, 1]                         # 찾는 것
key   (색인)   [1, -1]   [1, 0]    [1, 1]
value (내용)   [10, 0]   [0, 10]   [10, 10]

query · key  →  [0, 1, 2]  →  softmax  →  [0.09, 0.24, 0.67]
0.09×[10, 0] + 0.24×[0, 10] + 0.67×[10, 10]  →  [7.6, 9.1]`,
      code: [
        [String.raw`q = np.array([1., 1.])`, "쿼리 `(2,)`"],
        [String.raw`K = np.array([[1., -1.], [1., 0.], [1., 1.]])`, "키 3개 `(3, 2)`"],
        [String.raw`V = np.array([[10., 0.], [0., 10.], [10., 10.]])`, "밸류 3개 `(3, 2)`"],
        [String.raw`w = np.exp(K @ q) / np.exp(K @ q).sum()`, "점수는 **키**로 → `[0.09 0.24 0.67]`"],
        [String.raw`w @ V`, "섞는 건 **밸류** → `[7.6 9.1]`"],
      ],
      trap: "①②③ 에서는 키와 밸류가 같은 벡터였다. 소스코드에서 `key=x, value=x` 가 그 경우다.",
    },
    {
      id: "learned", t: "Dense 를 거쳐야 '무엇이 관련 있나'를 배운다",
      key: "점곱·softmax·가중 평균에는 가중치가 없다. 쿼리·키·밸류를 ==각각 Dense 에 통과==시킨 뒤 어텐션한다.",
      ex: `
Dense 없이:   station [1, 1] · 키들           →  점수 [0, 1, 2]
Dense 거쳐:   [1, 1] @ [[1, 0], [0, 0]] = [1, 0]
              [1, 0] · 키들                   →  점수 [1, 1, 1]

W 가 바뀌면 점수가 바뀐다 = 볼 곳을 배운다
가중치 수(256차원): Dense 4개 × (256×256 + 256)  →  263,168`,
      code: [
        [String.raw`query_dense = layers.Dense(dim)`, "쿼리용 가중치"],
        [String.raw`key_dense = layers.Dense(dim)`, "키용"],
        [String.raw`value_dense = layers.Dense(dim)`, "밸류용"],
        [String.raw`output_dense = layers.Dense(dim)`, "마지막에 한 번 더"],
        [String.raw`def parameterized_attention(query, key, value):`, ""],
        [String.raw`    query = query_dense(query)`, "shape 는 그대로 `(b, t, dim)`, 값만 바뀐다"],
        [String.raw`    key = key_dense(key)`, ""],
        [String.raw`    value = value_dense(value)`, ""],
        [String.raw`    scores = ops.einsum("btd,bsd->bts", query, key)`, "① 쿼리 · 키. 층의 출력은 백엔드 텐서라 `np` 대신 `ops` 를 쓴다"],
        [String.raw`    scores = ops.softmax(scores, axis=-1)`, "②"],
        [String.raw`    outputs = ops.einsum("bts,bsd->btd", scores, value)`, "③ 밸류를 섞는다"],
        [String.raw`    return output_dense(outputs)`, ""],
      ],
      trap: "소스코드의 `q_proj`, `k_proj`, `v_proj`, `out_proj` 가 이 Dense 4개다.",
    },
    {
      id: "scaled", t: "스케일드 = 점수를 √차원 으로 나눈다",
      key: "차원이 크면 점곱도 커져 softmax 가 ==한 단어에 몰린다.== `√d` 로 나눠 눌러 준다.",
      fig: ROW(BARS({ v: [0.9997, 0.0003, 0], labels: ["0번", "1번", "2번"], hi: [0], cap: "그대로 · softmax([16, 8, 0])", dec: 4, bw: 58, max: 1 }), " ",
        BARS({ v: [0.67, 0.24, 0.09], labels: ["0번", "1번", "2번"], hi: [0], cap: "÷ 8 · softmax([2, 1, 0])", bw: 58, max: 1 })),
      ex: `
차원 d = 64   →  √64 = 8

그대로     softmax([16, 8, 0])  →  [0.9997, 0.0003, 0.0000]     # 한 단어만 본다
÷ 8        softmax([ 2, 1, 0])  →  [0.67,   0.24,   0.09  ]     # 골고루 본다`,
      code: [
        [String.raw`import math`, ""],
        [String.raw`head_dim = 64`, "헤드 하나의 벡터 길이"],
        [String.raw`math.sqrt(head_dim)`, "→ `8.0`"],
        [String.raw`scores = softmax(scores / math.sqrt(head_dim), axis=-1)`, "나눈 뒤 softmax. 순위는 그대로, 쏠림만 줄어든다"],
      ],
      trap: "나누는 수는 문장 길이가 아니라 벡터 차원이다. 책의 번역 모델은 √32 ≈ 5.66.",
    },
    {
      id: "multi-head", t: "멀티 헤드 = 차원을 나눠 여러 번 본 뒤 이어 붙인다",
      key: "헤드마다 ==작은 벡터로 따로 어텐션==하고 결과를 옆으로 붙인다. 256 차원 · 8 헤드면 헤드당 32.",
      fig: h_fan({ in: { t: "x", s: "(b, 길이, 256)" },
        mids: [{ t: "헤드 0", s: "Dense(32) → 어텐션" }, { t: "헤드 1", s: "Dense(32) → 어텐션" }, { dots: "⋮ 헤드 2~6" }, { t: "헤드 7", s: "Dense(32) → 어텐션" }],
        join: { t: "이어 붙이기", s: "8 × 32" }, out: { t: "(b, 길이, 256)" }, min: 500 }),
      ex: `
256 ÷ 8  →  32                       # key_dim

헤드 0:  (b, 길이, 256) → Dense(32) → 어텐션 → (b, 길이, 32)
헤드 1:  (b, 길이, 256) → Dense(32) → 어텐션 → (b, 길이, 32)
 ...     (8개)
이어 붙이기:  8 × 32  →  (b, 길이, 256)

concatenate([1, 2], [3, 4])  →  [1, 2, 3, 4]`,
      code: [
        [String.raw`head_dim = hidden_dim // num_heads`, "`//` 는 몫만. 256 // 8 → `32`. 케라스 층에서는 이 값이 `key_dim`"],
        [String.raw`query_dense = [layers.Dense(head_dim) for i in range(num_heads)]`, "컴프리헨션: Dense 를 헤드 수만큼 만든 리스트"],
        [String.raw`head_outputs = []`, ""],
        [String.raw`for i in range(num_heads):`, "헤드마다"],
        [String.raw`    ...`, "`query_dense[i]` 로 줄인 뒤 ①②③"],
        [String.raw`    head_outputs.append(head_output)`, "`(b, t, 32)` 를 리스트에 모은다"],
        [String.raw`outputs = ops.concatenate(head_outputs, axis=-1)`, "마지막 축으로 붙인다 → `(b, t, 256)`"],
      ],
      use: [
        ["원 논문(base)", "512 차원 · 8 헤드 → 헤드당 64"],
        ["BERT-base", "768 차원 · 12 헤드 → 헤드당 64"],
        ["책의 번역 모델", "256 차원 · 8 헤드 → `key_dim` 32", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter15_language-models-and-the-transformer.ipynb"],
      ],
      trap: "헤드를 늘려도 가중치 수는 그대로다. 헤드당 차원이 그만큼 줄기 때문이다.",
    },
    {
      id: "self-cross", t: "셀프 vs 크로스 = 쿼리와 키·밸류의 출처가 같은가",
      key: "==같은 문장==이면 셀프, ==다른 문장==이면 크로스. 출력 길이는 언제나 쿼리 쪽 길이다.",
      fig: ROW(h_grid({ r: 6, c: 6, rl: "query 6단어", cl: "key 6단어", cap: "셀프 · 점수 (6, 6)", fill: () => .16 }), " ",
        h_grid({ r: 4, c: 6, rl: "query 4단어", cl: "key 6단어", cap: "크로스 · 점수 (4, 6)", fill: () => .16 })) +
        "<p>줄 수는 쿼리의 길이, 칸 수는 키의 길이다. 출력은 줄마다 하나씩 나온다.</p>",
      ex: `
셀프     query = key = value = 영어 문장 (b, 6, 256)
         점수 (b, 6, 6)   →  출력 (b, 6, 256)

크로스   query = 스페인어 4단어 (b, 4, 256)
         key = value = 영어 6단어 (b, 6, 256)
         점수 (b, 4, 6)   →  출력 (b, 4, 256)`,
      code: [
        [String.raw`x = self.self_attention(query=x, key=x, value=x)`, "셋 다 `x` → 셀프"],
        [String.raw`x = self.cross_attention(
    query=x, key=source, value=source
)`, "쿼리는 `x`(만드는 문장), 키·밸류는 `source`(인코더 출력) → 크로스"],
      ],
      use: [
        ["인코더 블록", "셀프만 쓴다. 소스 문장이 자기 안에서 문맥을 섞는다"],
        ["번역 디코더 블록", "셀프 다음에 크로스. `key` · `value` 에 인코더 출력을 준다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter15_language-models-and-the-transformer.ipynb"],
        ["GPT 류 블록", "크로스가 없다. 프롬프트도 같은 줄에 두고 셀프로만 본다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter16_text-generation.ipynb"],
      ],
      trap: "크로스에서 두 문장은 길이가 달라도 되고, 층 안의 Dense 가 `key_dim` 으로 맞추므로 마지막 차원이 달라도 된다.",
    },
    {
      id: "causal-mask", t: "인과 마스크 = 미래 단어의 점수를 -∞ 로",
      key: "i 번 단어는 ==0~i 번만== 본다. 가릴 칸의 점수를 -∞ 로 바꾸면 softmax 에서 0 이 된다.",
      fig: ROW(M([[1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 1, 0], [1, 1, 1, 1]], { cap: "마스크 (4, 4) · 1 = 본다" }), " ", M([[2, "-∞", "-∞", "-∞"], [2, 1, "-∞", "-∞"], [2, 1, 0, "-∞"], [2, 1, 0, 1]], { cap: "가린 점수", cls: "b", hi: [[1, 0], [1, 1], [1, 2], [1, 3]] }), "softmax →", M([[1, 0, 0, 0], [0.73, 0.27, 0, 0], [0.67, 0.24, 0.09, 0], [0.53, 0.20, 0.07, 0.20]], { cap: "비율 · 줄마다 합 1", cls: "c", hi: [[1, 0], [1, 1], [1, 2], [1, 3]] })),
      ex: `
1번 줄:  softmax([2, 1, -∞, -∞])  →  [0.73, 0.27, 0, 0]      # e^(-∞) = 0`,
      code: [
        [String.raw`x = self.self_attention(
    query=x, key=x, value=x, use_causal_mask=True
)`, "아래 삼각형만 남기는 마스크를 층이 알아서 만든다"],
      ],
      use: [
        ["GPT 류 블록", "모든 셀프 어텐션에 `use_causal_mask=True`", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter16_text-generation.ipynb"],
        ["번역 디코더", "셀프 어텐션에만 건다. 크로스 어텐션은 소스 문장 전체를 본다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter15_language-models-and-the-transformer.ipynb"],
        ["BERT 류 인코더", "걸지 않는다. 왼쪽과 오른쪽 문맥을 다 본다"],
        ["직접 만들 때", "`i >= j` 인 칸만 1 인 아래 삼각 행렬을 `attention_mask` 로 준다", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/neural_machine_translation_with_transformer.py"],
      ],
      trap: "마스크는 점수에 곱하는 게 아니다. 0 을 곱하면 softmax 에서 e^0 = 1 로 살아난다.",
    },
    {
      id: "padding-mask", t: "패딩 마스크 = 빈칸(0)은 보지 않는다",
      key: "길이를 맞추려 채운 ==0 번 토큰의 열==을 가린다. 어느 단어도 패딩을 보지 않는다.",
      fig: ROW(M([[5, 8, 0, 0]], { cap: "토큰 번호 (1, 4)" }), "!= 0 →", M([[1, 1, 0, 0]], { cap: "마스크 · 1 = 본다", cls: "b" }), " ",
        M([[2, 1, "-∞", "-∞"], [1, 2, "-∞", "-∞"], [0, 1, "-∞", "-∞"], [1, 0, "-∞", "-∞"]], { cap: "가린 점수 (4, 4) · 열이 통째로", cls: "c",
          hi: [[0, 2], [0, 3], [1, 2], [1, 3], [2, 2], [2, 3], [3, 2], [3, 3]] })),
      ex: `
토큰 번호      [[5, 8, 0, 0]]              (1, 4)
source != 0    [[True, True, False, False]]  (1, 4)
[:, None, :]   [[[True, True, False, False]]]  (1, 1, 4)

점수 한 줄  [2, 1, 3, 3]  →  [2, 1, -∞, -∞]  →  [0.73, 0.27, 0, 0]`,
      code: [
        [String.raw`source_mask = source != 0`, "칸마다 0 이 아닌가 → bool `(batch, 길이)`"],
        [String.raw`mask = source_mask[:, None, :]`, "`None` 자리에 축이 하나 생긴다 → `(batch, 1, 길이)`"],
        [String.raw`x = self.self_attention(
    query=x, key=x, value=x, attention_mask=mask
)`, "점수 `(batch, 길이, 길이)` 의 모든 줄에 같은 마스크가 복사된다"],
      ],
      trap: "가리는 건 열(보이는 쪽)이다. 패딩 자리의 출력 자체는 `sample_weight` 로 손실에서 따로 뺀다.",
    },
    {
      id: "mha-layer", t: "layers.MultiHeadAttention = 위 전부를 한 층으로",
      key: "만들 때는 ==헤드 수와 헤드당 차원==, 부를 때는 ==query · key · value 와 마스크==를 준다.",
      ex: `
MultiHeadAttention(num_heads=8, key_dim=32)

query (b, 4, 256)                 # 고칠 쪽
key   (b, 6, 256)                 # 점수 매길 쪽
value (b, 6, 256)                 # 섞을 내용
  →  출력 (b, 4, 256)             # query 와 같은 shape`,
      code: [
        [String.raw`attn = layers.MultiHeadAttention(num_heads, key_dim)`, "`num_heads`=헤드 수, `key_dim`=헤드 하나의 차원"],
        [String.raw`attn = layers.MultiHeadAttention(
    num_heads, key_dim, dropout=0.1
)`, "`dropout`: 훈련 중 비율(②의 결과)을 10% 지운다"],
        [String.raw`x = attn(query=x, key=x, value=x)`, "셀프 어텐션"],
        [String.raw`x = attn(query=x, key=x, value=x, attention_mask=mask)`, "`attention_mask`: True 인 칸만 본다 `(b, t, s)` 또는 `(b, 1, s)`"],
        [String.raw`x = attn(query=x, key=x, value=x, use_causal_mask=True)`, "미래를 가린다"],
      ],
      use: [
        ["책의 블록", "인코더에 1개, 번역 디코더에 2개(셀프 · 크로스)", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter15_language-models-and-the-transformer.ipynb"],
        ["keras-io 번역 예제", "`key_dim=embed_dim` 으로 헤드당 차원을 줄이지 않고 쓴다", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/neural_machine_translation_with_transformer.py"],
        ["비율 꺼내 보기", "`return_attention_scores=True` → `(batch, 헤드, t, s)` 도 돌려준다"],
      ],
      trap: "`key_dim` 은 전체 차원이 아니라 헤드당 차원이다. 그래서 `hidden_dim // num_heads` 를 넘긴다.",
    },
  ],
});

LAB.add({
  id: "transformer", g: "seq", name: "트랜스포머", en: "Transformer",
  one: "어텐션 + Dense 를 잔차·정규화로 묶은 블록. 이 블록을 쌓은 것이 GPT 다.",
  needs: ["attention", "dense", "embedding", "model"],
  ctx: {
    key: "임베딩을 거친 시퀀스가 ==트랜스포머 블록을 N번 지나며 같은 shape==로 문맥을 쌓는다. 번역 모델은 인코더와 디코더 두 줄을 크로스 어텐션으로 잇는다.",
    fig: h_chain([{ t: "토큰 번호", plain: true, u: "(batch, 길이)" }, { t: "임베딩 + 위치", u: "(batch, 길이, 256)" },
      { t: "트랜스포머 블록 × N", s: "shape 불변", hi: true, u: "(batch, 길이, 256)" }, { t: "Dense(사전)", u: "(batch, 길이, 사전)" }], { min: 520 }),
  },
  mods: [
    {
      id: "block", t: "인코더 블록 = 어텐션 → Dense 2개. shape 는 내내 같다",
      key: "==(batch, 길이, 차원)== 이 들어가 그대로 나온다. 그래서 같은 블록을 몇 개든 쌓을 수 있다.",
      fig: FLOW([{ t: "입력", plain: true }, { t: "셀프 어텐션", s: "단어끼리 섞기", a: "(64, 20, 256)" }, { t: "+ 잔차 · 정규화", a: "(64, 20, 256)" },
        { t: "Dense(2056, relu)", s: "잠깐 넓어진다", hi: true, a: "(64, 20, 256)" }, { t: "Dense(256)", a: "(64, 20, 2056)" },
        { t: "+ 잔차 · 정규화", a: "(64, 20, 256)" }, { t: "출력", plain: true, a: "(64, 20, 256)" }], { dir: "v", alt: "인코더 블록 내부의 shape 흐름: 가운데 Dense 에서만 2056 으로 넓어졌다 256 으로 돌아온다" }),
      ex: `
입력                      (64, 20, 256)
 셀프 어텐션            →  (64, 20, 256)
 + 입력, 정규화         →  (64, 20, 256)
 Dense(2056, relu)      →  (64, 20, 2056)     # 잠깐 넓어진다
 Dense(256)             →  (64, 20, 256)
 + 앞의 값, 정규화      →  (64, 20, 256)`,
      code: [
        [String.raw`hidden_dim = 256`, "토큰 하나의 벡터 길이"],
        [String.raw`intermediate_dim = 2056`, "가운데 Dense 의 폭"],
        [String.raw`num_heads = 8`, "헤드당 256 // 8 = 32 차원"],
        [String.raw`encoder_output = TransformerEncoder(
    hidden_dim, intermediate_dim, num_heads
)(source=x, source_mask=source != 0)`, "층을 만들고 `(...)(...)` 로 바로 부른다 → `(batch, 길이, 256)`"],
      ],
      use: [
        ["책의 번역 모델", "`hidden_dim=256, intermediate_dim=2056, num_heads=8` 로 인코더를 구성한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter15_language-models-and-the-transformer.ipynb"],
        ["keras-io 텍스트 분류", "`TransformerBlock` 한 층 뒤에 평균 풀링과 `Dense` 로 IMDB 리뷰를 분류한다", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/text_classification_with_transformer.py"],
      ],
      trap: "어텐션은 단어끼리 섞고, Dense 는 단어 하나하나를 따로 바꾼다.",
    },
    {
      id: "residual", t: "잔차 = 들어온 값을 다시 더한다",
      key: "층의 출력에 ==층에 넣기 전 값==을 더한다. 층은 '고칠 만큼'만 내면 된다.",
      fig: h_chain([{ t: "x", s: "[1.0, 2.0]", plain: true }, { t: "어텐션", s: "[0.1, −0.3]" }, { t: "+", add: true, hi: true }, { t: "출력", s: "[1.1, 1.7]", plain: true }],
        { skips: [[0, 2]], skipHi: true, alt: "들어온 값 [1.0, 2.0] 이 어텐션을 건너뛰어 출력 [0.1, −0.3] 과 더해져 [1.1, 1.7] 이 된다" }),
      ex: `
들어온 값         [1.0,  2.0]
어텐션의 출력     [0.1, -0.3]
더하면         →  [1.1,  1.7]

shape 가 같아야 더할 수 있다 → 블록 안의 폭이 256 으로 고정된 이유`,
      code: [
        [String.raw`residual = x = source`, "연쇄 대입: `residual` 과 `x` 둘 다 `source` 를 가리킨다"],
        [String.raw`x = self.self_attention(query=x, key=x, value=x)`, "`x` 만 새 값으로 바뀐다"],
        [String.raw`x = x + residual`, "넣기 전 값을 더한다. 같은 자리끼리"],
        [String.raw`residual = x`, "다음 잔차를 위해 지금 값을 잡아 둔다"],
      ],
      trap: "소스코드에서 `x = x + residual` 이나 `x + self.attn(x)` 가 보이면 전부 이것이다.",
    },
    {
      id: "layernorm", t: "LayerNormalization = 토큰 하나 안에서 평균 0",
      key: "LayerNorm 은 ==가로(토큰 하나 안)==로, BatchNorm 은 ==세로(배치 방향)==로 평균을 낸다. 3겹 `(batch, 길이, 256)` 에서는 토큰마다 256칸 안에서 낸다.",
      fig: ROW(M([[1, 3], [5, 7]], { cap: "x · 줄 = 토큰(샘플)" }), "LayerNorm →", M([[-1, 1], [-1, 1]], { cap: "줄마다 평균 0", cls: "b" }), " ", "BatchNorm →", M([[-1, -1], [1, 1]], { cap: "열마다 평균 0", cls: "c" })),
      ex: `
LayerNorm  0번 줄 [1, 3]: 평균 2, 표준편차 1  →  [-1, 1]
BatchNorm  0번 열 [1, 5]: 평균 3, 표준편차 2  →  [-1, 1]`,
      code: [
        [String.raw`x = np.array([[1., 3.], [5., 7.]])`, ""],
        [String.raw`mean = x.mean(axis=-1, keepdims=True)`, "마지막 축으로 평균 → `[[2.] [6.]]`"],
        [String.raw`std = x.std(axis=-1, keepdims=True)`, "→ `[[1.] [1.]]`"],
        [String.raw`(x - mean) / std`, "→ `[[-1. 1.] [-1. 1.]]`"],
        [String.raw`self.self_attention_layernorm = layers.LayerNormalization()`, "층으로는 인자 없이 만든다. shape 는 그대로"],
      ],
      trap: "LayerNorm 은 배치의 다른 문장을 보지 않는다. 문장 길이·배치 크기가 달라져도 결과가 같다.",
    },
    {
      id: "encoder-init", t: "TransformerEncoder.__init__ = 부품 5개를 만들어 둔다",
      key: "`__init__` 은 ==층을 만들기만== 한다. 계산은 `call` 에서 한다.",
      ex: `
TransformerEncoder(hidden_dim=256, intermediate_dim=2056, num_heads=8)

key_dim = 256 // 8  →  32
부품: 어텐션 1 · 정규화 2 · Dense 2`,
      code: [
        [String.raw`class TransformerEncoder(keras.Layer):`, "`keras.Layer` 를 물려받아 직접 만든 층"],
        [String.raw`    def __init__(self, hidden_dim, intermediate_dim, num_heads):`, "층을 만들 때 한 번 실행"],
        [String.raw`        super().__init__()`, "부모(`keras.Layer`)의 준비를 먼저"],
        [String.raw`        key_dim = hidden_dim // num_heads`, "헤드당 차원 → `32`"],
        [String.raw`        self.self_attention = layers.MultiHeadAttention(
            num_heads, key_dim)`, "`self.` 에 담아 두어야 `call` 에서 쓸 수 있다"],
        [String.raw`        self.self_attention_layernorm = layers.LayerNormalization()`, "어텐션 뒤 정규화"],
        [String.raw`        self.feed_forward_1 = layers.Dense(
            intermediate_dim, activation="relu")`, "256 → 2056"],
        [String.raw`        self.feed_forward_2 = layers.Dense(hidden_dim)`, "2056 → 256. 활성화 없음"],
        [String.raw`        self.feed_forward_layernorm = layers.LayerNormalization()`, "Dense 뒤 정규화"],
      ],
      trap: "정규화 층이 2개인 건 각자 자기 가중치를 갖기 때문이다. 하나를 두 번 쓰지 않는다.",
    },
    {
      id: "encoder-call", t: "TransformerEncoder.call = 같은 3줄이 두 번",
      key: "==층 → 잔차 더하기 → 정규화== 를 어텐션에 한 번, Dense 에 한 번 한다.",
      fig: h_chain([{ t: "source", plain: true }, { t: "어텐션" }, { t: "+", add: true }, { t: "정규화" }, { t: "Dense × 2" }, { t: "+", add: true }, { t: "정규화" }],
        { skips: [[0, 2], [3, 5]], groups: [[1, 3, "① 어텐션 묶음"], [4, 6, "② Dense 묶음"]], min: 520, alt: "어텐션 → 잔차 → 정규화와 Dense 2개 → 잔차 → 정규화, 같은 세 단계가 두 번 이어진다" }),
      ex: `
x (64, 20, 256)
 ├ 어텐션 ─ + residual ─ 정규화      →  (64, 20, 256)
 └ Dense·Dense ─ + residual ─ 정규화  →  (64, 20, 256)`,
      code: [
        [String.raw`def call(self, source, source_mask):`, "층을 부를 때마다 실행"],
        [String.raw`    residual = x = source`, "입력 `(batch, 길이, 256)`"],
        [String.raw`    mask = source_mask[:, None, :]`, "패딩 마스크 `(batch, 길이)` → `(batch, 1, 길이)`"],
        [String.raw`    x = self.self_attention(
        query=x, key=x, value=x, attention_mask=mask)`, "단어끼리 섞는다"],
        [String.raw`    x = x + residual`, "잔차"],
        [String.raw`    x = self.self_attention_layernorm(x)`, "정규화"],
        [String.raw`    residual = x`, "두 번째 잔차의 기준"],
        [String.raw`    x = self.feed_forward_1(x)`, "→ `(batch, 길이, 2056)`"],
        [String.raw`    x = self.feed_forward_2(x)`, "→ `(batch, 길이, 256)`"],
        [String.raw`    x = x + residual`, "잔차"],
        [String.raw`    x = self.feed_forward_layernorm(x)`, "정규화"],
        [String.raw`    return x`, "`(batch, 길이, 256)`"],
      ],
      trap: "GPT 류 코드는 정규화를 층 **앞**에 두기도 한다(pre-norm). 부품은 같고 순서만 다르다.",
    },
    {
      id: "position", t: "위치 임베딩 = 자리 번호도 벡터로 바꿔 더한다",
      key: "어텐션은 ==단어 순서를 모른다==(가중 평균은 순서를 바꿔도 같다). 그래서 자리 번호의 벡터를 더한다.",
      fig: ROW(M([1, 2], { cap: "토큰 벡터" }), "+", M([0.1, 0], { cap: "0번 자리", cls: "b" }), "=", M([1.1, 2], { cap: "0번의 단어", cls: "c" }),
        "  ", M([1, 2], { cap: "같은 토큰" }), "+", M([0, 0.1], { cap: "1번 자리", cls: "d" }), "=", M([1, 2.1], { cap: "1번의 단어", cls: "c" })),
      ex: `
토큰 번호   [[7, 3, 9]]      →  토큰 벡터  (1, 3, 256)
자리 번호   [[0, 1, 2]]      →  자리 벡터  (1, 3, 256)
                                더하면   →  (1, 3, 256)

같은 단어 [1, 2] 가   0번 자리 [0.1, 0]  →  [1.1, 2]
                      1번 자리 [0, 0.1]  →  [1, 2.1]`,
      code: [
        [String.raw`class PositionalEmbedding(keras.Layer):`, ""],
        [String.raw`    def __init__(self, sequence_length, input_dim, output_dim):`, "최대 길이, 사전 크기, 벡터 길이"],
        [String.raw`        super().__init__()`, ""],
        [String.raw`        self.token_embeddings = layers.Embedding(
            input_dim, output_dim)`, "단어 표 `(사전 크기, 256)`"],
        [String.raw`        self.position_embeddings = layers.Embedding(
            sequence_length, output_dim)`, "자리 표 `(최대 길이, 256)`. 이것도 학습된다"],
        [String.raw`    def call(self, inputs):`, "inputs: 토큰 번호 `(batch, 길이)`"],
        [String.raw`        positions = ops.cumsum(ops.ones_like(inputs), axis=-1) - 1`, "`[[1,1,1]]` → 누적합 `[[1,2,3]]` → -1 → `[[0,1,2]]`"],
        [String.raw`        embedded_tokens = self.token_embeddings(inputs)`, "→ `(batch, 길이, 256)`"],
        [String.raw`        embedded_positions = self.position_embeddings(positions)`, "→ `(batch, 길이, 256)`"],
        [String.raw`        return embedded_tokens + embedded_positions`, "같은 자리끼리 더한다"],
      ],
      use: [
        ["학습 위치 임베딩", "책과 BERT · GPT-2 는 자리 번호마다 벡터를 표로 두고 함께 훈련한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter15_language-models-and-the-transformer.ipynb"],
        ["회전 위치 (RoPE)", "Gemma · Llama 같은 최신 LLM 은 더하지 않고 쿼리·키 벡터를 자리만큼 회전한다"],
      ],
      trap: "붙이는(concat) 게 아니라 더한다. 차원은 256 그대로다.",
    },
    {
      id: "decoder", t: "디코더 블록 = 인과 셀프 → 크로스 → Dense",
      key: "인코더 블록과 두 가지가 다르다: 셀프 어텐션이 ==미래를 가리고==, 가운데에 ==크로스 어텐션==이 낀다.",
      fig: h_chain([{ t: "target", plain: true }, { t: "인과 셀프", s: "미래 가림", hi: true }, { t: "+", add: true },
        { t: "크로스", s: "소스 참조", hi: true, side: { t: "인코더 출력", s: "key · value" } }, { t: "+", add: true }, { t: "Dense × 2" }, { t: "+", add: true }],
        { skips: [[0, 2], [2, 4], [4, 6]], min: 500, alt: "디코더 블록: 인과 셀프 어텐션, 인코더 출력을 받는 크로스 어텐션, Dense 2개 (각각 잔차 연결)" }) +
        "<p>각 + 뒤에 LayerNormalization 이 이어진다.</p>",
      ex: `
target (b, 4, 256)                source = 인코더 출력 (b, 6, 256)
 인과 셀프 어텐션   + 잔차, 정규화  →  (b, 4, 256)
 크로스 어텐션      + 잔차, 정규화  →  (b, 4, 256)     # source 를 본다
 Dense 2개          + 잔차, 정규화  →  (b, 4, 256)`,
      code: [
        [String.raw`def call(self, target, source, source_mask):`, "target: 만드는 문장, source: 인코더 출력"],
        [String.raw`    residual = x = target`, ""],
        [String.raw`    x = self.self_attention(
        query=x, key=x, value=x, use_causal_mask=True)`, "자기 문장의 앞쪽만 본다"],
        [String.raw`    x = x + residual`, ""],
        [String.raw`    x = self.self_attention_layernorm(x)`, ""],
        [String.raw`    residual = x`, ""],
        [String.raw`    mask = source_mask[:, None, :]`, "소스 문장의 패딩 마스크"],
        [String.raw`    x = self.cross_attention(
        query=x, key=source, value=source, attention_mask=mask
    )`, "쿼리는 만드는 문장, 키·밸류는 소스 문장"],
        [String.raw`    x = x + residual`, ""],
        [String.raw`    x = self.cross_attention_layernorm(x)`, "이 뒤 Dense 2개 부분은 인코더와 같다"],
      ],
      trap: "인과 마스크를 빼면 훈련 손실은 아주 낮아지고(정답을 본다) 생성은 무너진다.",
    },
    {
      id: "enc-dec", t: "인코더-디코더 = 번역. 디코더 입력은 한 칸 밀린 정답",
      key: "인코더가 영어를 읽고, 디코더가 ==지금까지의 스페인어 + 인코더 출력==으로 다음 단어를 낸다.",
      fig: h_lanes([{ t: "영어", plain: true }, { t: "임베딩 + 위치" }, { t: "인코더 블록", hi: true }],
        [{ t: "spa[:, :-1]", s: "[start] estoy bien", plain: true }, { t: "임베딩 + 위치" }, { t: "디코더 블록", hi: true }, { t: "Dense(사전)", s: "↔ spa[:, 1:]" }],
        [2, 2, "크로스 어텐션"], { min: 520, alt: "영어 인코더 출력이 크로스 어텐션으로 스페인어 디코더에 들어가 다음 단어를 예측한다" }),
      ex: `
spa  = [start] estoy bien [end]      →  번호 [[2, 15, 8, 3]]

디코더 입력  spa[:, :-1]  →  [[2, 15, 8]]      # [start] estoy bien
정답         spa[:, 1:]   →  [[15, 8, 3]]      # estoy bien [end]

다음 단어 정확도(책): RNN 65% · 트랜스포머 67% · 위치 임베딩 빼면 58%`,
      code: [
        [String.raw`def format_dataset(eng, spa):`, "eng, spa: 번호로 바뀐 문장 배치"],
        [String.raw`    features = {"english": eng, "spanish": spa[:, :-1]}`, "`:-1` = 마지막 칸만 뺀다. 입력 이름별 딕셔너리"],
        [String.raw`    labels = spa[:, 1:]`, "`1:` = 첫 칸만 뺀다 → 한 칸 밀린 정답"],
        [String.raw`    sample_weights = labels != 0`, "패딩(0) 자리는 손실에서 뺀다"],
        [String.raw`    return features, labels, sample_weights`, ""],
        [String.raw`x = TransformerDecoder(hidden_dim, intermediate_dim, num_heads)(
    target=x, source=encoder_output, source_mask=source != 0,
)`, "디코더에 인코더 출력을 넘긴다"],
        [String.raw`target_predictions = layers.Dense(vocab_size, activation="softmax")(x)`, "→ `(batch, 길이, 사전 크기)` 자리마다 다음 단어 확률"],
        [String.raw`transformer = keras.Model([source, target], target_predictions)`, "입력이 2개인 모델"],
      ],
      use: [
        ["책의 영→스 번역", "인코더 1개 · 디코더 1개로 영어 문장을 스페인어로 번역한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter15_language-models-and-the-transformer.ipynb"],
        ["keras-io 번역 예제", "같은 인코더-디코더 구조와 한 칸 밀린 정답으로 훈련한다", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/neural_machine_translation_with_transformer.py"],
      ],
      trap: "쓸 때는 정답이 없다. `[start]` 만 넣고, 나온 단어를 붙여 다시 넣기를 `[end]` 까지 반복한다.",
    },
    {
      id: "enc-or-dec", t: "인코더만 = 읽기(BERT) · 디코더만 = 쓰기(GPT)",
      key: "차이는 ==마스크 하나==다. 인코더는 양쪽을 다 보고, 디코더는 왼쪽만 본다.",
      fig: ROW(M([[1, 1, 1], [1, 1, 1], [1, 1, 1]], { cap: "인코더만 · 전부 본다" }), " ", M([[1, 0, 0], [1, 1, 0], [1, 1, 1]], { cap: "디코더만 · 왼쪽만", cls: "b" })),
      ex: `
인코더만  "the [MASK] sat"  →  cat          # 가운데 채우기 → 분류에 쓴다
디코더만  "the cat"         →  sat          # 다음 단어 → 생성에 쓴다`,
      code: [
        [String.raw`def call(self, inputs):`, "GPT 의 블록: 소스 문장이 없어 인자가 하나"],
        [String.raw`    residual = x = inputs`, ""],
        [String.raw`    x = self.self_attention(
        query=x, key=x, value=x, use_causal_mask=True)`, "인과 셀프 어텐션만. 크로스 어텐션은 없다"],
        [String.raw`    x = self.dropout(x)`, "훈련 중 10% 를 지운다"],
        [String.raw`    x = x + residual`, ""],
        [String.raw`    x = self.self_attention_layernorm(x)`, "이 뒤는 Dense 2개 · 잔차 · 정규화"],
      ],
      use: [
        ["인코더 계열", "BERT · RoBERTa. 분류 · 검색 임베딩처럼 문장 전체를 읽을 때 쓴다"],
        ["디코더 계열", "GPT · Gemma · Llama. 앞 토큰을 이어 쓰며 답을 생성할 때 쓴다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/text_generation_with_miniature_gpt.py"],
      ],
      trap: "GPT 의 '디코더'에는 인코더도 크로스 어텐션도 없다. 인과 마스크가 붙은 인코더 블록과 같은 모양이다.",
    },
    {
      id: "get-config", t: "get_config = 저장용. 계산과 무관하다",
      key: "`__init__` 에 넘긴 값을 ==딕셔너리로 돌려준다.== 저장한 모델을 다시 만들 때 쓴다.",
      ex: `
TransformerEncoder(256, 2056, 8).get_config()
  →  {"hidden_dim": 256, "intermediate_dim": 2056, "num_heads": 8, ...}

불러올 때:  TransformerEncoder(**config)      # 같은 값으로 다시 만든다`,
      code: [
        [String.raw`def __init__(self, hidden_dim, intermediate_dim, num_heads, **kwargs):`, "`**kwargs` 가 있어야 저장된 `name` · `dtype` 등을 다시 받는다"],
        [String.raw`    super().__init__(**kwargs)`, "부모 인자를 넘긴다"],
        [String.raw`    self.hidden_dim = hidden_dim
    self.intermediate_dim = intermediate_dim
    self.num_heads = num_heads`, "나중에 돌려주려고 생성 인자를 모두 적어 둔다"],
        [String.raw`def get_config(self):`, ""],
        [String.raw`    config = super().get_config()`, "부모가 아는 것(이름 등)을 먼저 받는다"],
        [String.raw`    config.update({
        "hidden_dim": self.hidden_dim,
        "intermediate_dim": self.intermediate_dim,
        "num_heads": self.num_heads,
    })`, "인자를 딕셔너리에 보탠다"],
        [String.raw`    return config`, ""],
      ],
      trap: "소스코드를 읽을 때 `get_config` · `from_config` 는 건너뛰어도 된다. 모델의 동작은 `call` 에 있다.",
    },
  ],
});

LAB.add({
  id: "lm", g: "seq", name: "언어 모델과 생성", en: "Language model · Generation",
  one: "앞 토큰들을 보고 다음 토큰의 확률을 낸다. 이걸 반복하면 글이 된다.",
  needs: ["transformer", "tokenizer", "loss"],
  ctx: {
    key: "토큰 번호가 임베딩과 디코더 블록을 지나 ==자리마다 어휘 전체의 점수==가 된다. 생성할 때는 마지막 자리에서 하나를 골라 뒤에 붙이고 다시 넣는다.",
    fig: h_chain([{ t: "토큰 번호", plain: true, u: "(batch, 길이)" }, { t: "임베딩 + 위치", u: "(batch, 길이, 512)" },
      { t: "디코더 블록 × 8", hi: true, u: "(batch, 길이, 512)" }, { t: "어휘 점수", u: "(batch, 길이, 어휘)" }], { min: 520 }) +
      "<p>훈련은 자리마다 교차 엔트로피를 한꺼번에 낸다. 생성할 때는 기울기 없이 한 토큰씩 되풀이한다.</p>" +
      h_chain([{ t: "토큰들", plain: true }, { t: "모델" }, { t: "마지막 자리", s: "[:, -1]" }, { t: "하나 고르기", s: "argmax · 샘플링", hi: true }],
        { back: { from: 3, to: 0, t: "뒤에 붙여 다시 입력" } }),
  },
  mods: [
    {
      id: "next-token", t: "언어 모델 = 다음 토큰의 확률 분포를 낸다",
      key: "출력은 단어 하나가 아니라 ==어휘 전체에 대한 확률==이다. 합은 1.",
      fig: BARS({ v: [0.05, 0.05, 0.10, 0.10, 0.70], labels: ["the", "cat", "sat", "on", "mat"], hi: [4], max: 0.8, cap: "다음 토큰 확률 (합 1)" }),
      ex: `
입력  "the cat sat on the"

어휘     the    cat    sat    on     mat
확률  →  [0.05,  0.05,  0.10,  0.10,  0.70]      # 합 = 1`,
      code: [
        [String.raw`inputs = layers.Input(shape=(sequence_length,), dtype="int")`, "토큰 번호 `(batch, 100)`"],
        [String.raw`x = layers.Embedding(vocabulary_size, embedding_dim)(inputs)`, "→ `(batch, 100, 256)`"],
        [String.raw`x = layers.GRU(hidden_dim, return_sequences=True)(x)`, "→ `(batch, 100, 1024)` 자리마다 출력"],
        [String.raw`x = layers.Dropout(0.1)(x)`, ""],
        [String.raw`outputs = layers.Dense(vocabulary_size, activation="softmax")(x)`, "→ `(batch, 100, 어휘 크기)` 자리마다 확률 분포"],
        [String.raw`model = keras.Model(inputs, outputs)`, ""],
      ],
      use: [
        ["책의 셰익스피어 예제", "글자 단위 GRU 언어 모델로 다음 글자 확률을 예측한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter16_text-generation.ipynb"],
        ["keras-io 미니 GPT", "GRU 대신 인과 트랜스포머 블록을 쌓아 다음 토큰을 예측한다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/text_generation_with_miniature_gpt.py"],
      ],
      trap: "가운데가 GRU 든 트랜스포머든 처음(Embedding)과 끝(Dense(어휘 크기))은 같다.",
    },
    {
      id: "shift", t: "훈련 데이터 = 입력과 한 칸 밀린 정답",
      key: "정답은 ==텍스트의 다음 토큰==이다. 레이블을 사람이 달 필요가 없다.",
      fig: ROW(M([["입력", "the", "cat"], ["정답", "cat", "sat"]], { hi: [[0, 1], [1, 1]], cap: "자리 0: the → cat · 자리 1: the cat → sat" })),
      ex: `
텍스트  the cat sat

입력  text[:-1]  →  [the, cat]
정답  text[1:]   →  [cat, sat]

자리 0:  the      →  cat
자리 1:  the cat  →  sat           # 문장 하나에서 문제 2개`,
      code: [
        [String.raw`sequence_length = 100`, ""],
        [String.raw`def split_input(input, sequence_length):`, "긴 텍스트를 100자씩 자른다"],
        [String.raw`    for i in range(0, len(input), sequence_length):`, "i = 0, 100, 200, …"],
        [String.raw`        yield input[i : i + sequence_length]`, "`yield`: 조각을 하나씩 내준다(한꺼번에 만들지 않는다)"],
        [String.raw`features = list(split_input(shakespeare[:-1], sequence_length))`, "`[:-1]` 마지막 글자만 뺀 것 → 입력"],
        [String.raw`labels = list(split_input(shakespeare[1:], sequence_length))`, "`[1:]` 첫 글자만 뺀 것 → 한 칸 밀린 정답"],
        [String.raw`dataset = tf.data.Dataset.from_tensor_slices((features, labels))`, "(입력, 정답) 쌍의 줄"],
      ],
      trap: "입력과 정답은 길이가 같다. 정답이 문장 끝의 토큰 하나뿐인 게 아니다.",
    },
    {
      id: "out-loss", t: "출력 (batch, 길이, 어휘 크기) · 손실은 자리마다",
      key: "자리마다 ==정답 토큰에 준 확률의 -log== 를 구해 평균한다. 다중 분류를 길이만큼 한 것이다.",
      fig: PLOT({ x: [0.05, 1], y: [0, 3.2], w: 480, h: 220, xl: "정답 토큰에 준 확률 p", yl: "손실 −ln p", xt: [[0.25, "0.25"], [0.5, "0.50"], [0.75, "0.75"], [1, "1.0"]], yt: [0, 1, 2, 3],
        fns: [{ f: p => -Math.log(p), label: "−ln p", at: 0.2, anchor: "start", dx: 6, dy: -6 }],
        pts: [{ x: 0.5, y: 0.693, label: "(0.50, 0.69)", dx: 8, dy: -4 }, { x: 0.25, y: 1.386, label: "(0.25, 1.39)", dx: 8, dy: -4 }] }),
      ex: `
어휘 3개, 자리 2개        출력 (1, 2, 3)   정답 (1, 2)    # softmax 를 거친 확률

자리 0  [0.50, 0.25, 0.25]  정답 0  →  -ln 0.50 = 0.69
자리 1  [0.25, 0.25, 0.50]  정답 1  →  -ln 0.25 = 1.39
                                 평균  →  1.04`,
      code: [
        [String.raw`mini_gpt.compile(
    optimizer=keras.optimizers.Adam(schedule),
    loss=keras.losses.SparseCategoricalCrossentropy(from_logits=True),
    metrics=["accuracy"],
)`, "`Sparse`: 정답이 정수 번호. `from_logits=True`: 모델이 softmax 전 점수를 낸다"],
      ],
      trap: "`accuracy` 는 '다음 토큰을 맞힌 비율'이다. 어휘가 적은 글자 단위 모델이 부분 단어 모델보다 숫자가 높게 나온다.",
    },
    {
      id: "loop", t: "생성 = 예측 → 하나 고르기 → 뒤에 붙이기 → 반복",
      key: "모델은 한 번에 토큰 하나만 정한다. ==자기 출력을 입력 끝에 붙여== 다시 넣는다(자기회귀).",
      fig: h_chain([{ t: "[the, cat]", plain: true }, { t: "mini_gpt" }, { t: "마지막 자리", s: "prediction[0, -1]" }, { t: "고르기", s: "sat", hi: true }],
        { back: { from: 3, to: 0, t: "tokens.append(sat) → max_length 까지 반복" } }),
      ex: `
[the]            →  cat
[the, cat]       →  sat
[the, cat, sat]  →  on
...                              # max_length 까지`,
      code: [
        [String.raw`def generate(prompt, max_length=64):`, ""],
        [String.raw`    tokens = list(ops.convert_to_numpy(tokenizer(prompt)))`, "글 → 번호 리스트. 예: `[12, 7]`"],
        [String.raw`    prompt_length = len(tokens)`, ""],
        [String.raw`    for _ in range(max_length - prompt_length):`, "남은 칸만큼 반복. `_` = 순번은 안 쓴다"],
        [String.raw`        prediction = mini_gpt(ops.convert_to_numpy([tokens]))`, "`[tokens]` 로 배치 축을 붙인다 → 출력 `(1, 길이, 어휘)`"],
        [String.raw`        prediction = ops.convert_to_numpy(prediction[0, -1])`, "0번 문장의 **마지막 자리**만 → `(어휘,)`"],
        [String.raw`        tokens.append(np.argmax(prediction).item())`, "가장 큰 칸의 번호를 뒤에 붙인다. `.item()` = 파이썬 숫자로"],
        [String.raw`    return tokenizer.detokenize(np.array(tokens))`, "번호 → 글"],
      ],
      trap: "훈련 때는 모든 자리를 한 번에 맞히지만, 생성 때는 마지막 자리의 예측만 쓴다.",
    },
    {
      id: "greedy-sample", t: "그리디 = 1등만 · 샘플링 = 확률대로 뽑기",
      key: "그리디는 ==항상 같은 글==이 나오고 같은 구절을 되풀이한다. 샘플링은 부를 때마다 다르다.",
      fig: ROW(BARS({ v: [0.7, 0.2, 0.1], labels: ["0번", "1번", "2번"], hi: [0], max: 0.8, dec: 1, bw: 44, cap: "그리디 · 매번 0번만" }),
        BARS({ v: [70, 20, 10], labels: ["0번", "1번", "2번"], hi: [0, 1, 2], max: 80, dec: 0, bw: 44, cap: "샘플링 100번 · 비율대로" })),
      ex: `
확률  [0.7, 0.2, 0.1]

그리디 (argmax)   →  언제나 0번
샘플링 100번      →  0번 약 70회, 1번 약 20회, 2번 약 10회`,
      code: [
        [String.raw`np.argmax(prediction).item()`, "그리디: 가장 큰 칸의 **위치**"],
        [String.raw`def random_sample(preds, temperature=1.0):`, "preds: 마지막 자리의 logits `(어휘,)`"],
        [String.raw`    preds = preds / temperature`, "온도로 나눈다(다음 모듈)"],
        [String.raw`    return keras.random.categorical(preds[None, :], num_samples=1)[0]`, "`[None, :]` 배치 축 추가 → 확률대로 번호 1개를 뽑는다"],
      ],
      use: [
        ["KerasHub 샘플러", "`model.compile(sampler=\"greedy\")` · `\"random\"` 으로 고르기 방식을 바꾼다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/gpt2_text_generation_with_keras_hub.py"],
        ["책의 텍스트 생성", "`keras.random.categorical(preds / temperature, 1)` 로 다음 토큰을 뽑는다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter16_text-generation.ipynb"],
      ],
      trap: "`keras.random.categorical` 은 확률이 아니라 logits 를 받는다. softmax 는 안에서 한다.",
    },
    {
      id: "temperature", t: "온도 = logits 를 나누는 수. 낮으면 뾰족, 높으면 평평",
      key: "softmax 전에 ==logits ÷ 온도==. 0 에 가까우면 그리디, 크면 무작위에 가까워진다.",
      fig: ROW(BARS({ v: [0.87, 0.12, 0.02], labels: ["0", "1", "2"], hi: [0], max: 1, bw: 32, cap: "온도 0.5 · 뾰족" }),
        BARS({ v: [0.67, 0.24, 0.09], labels: ["0", "1", "2"], hi: [0], max: 1, bw: 32, cap: "온도 1.0 · 원본" }),
        BARS({ v: [0.51, 0.31, 0.19], labels: ["0", "1", "2"], hi: [0], max: 1, bw: 32, cap: "온도 2.0 · 평평" })),
      ex: `
logits [2, 1, 0]

온도 0.5  →  [4, 2,   0]  →  softmax  →  [0.87, 0.12, 0.02]     # 뾰족
온도 1    →  [2, 1,   0]  →  softmax  →  [0.67, 0.24, 0.09]
온도 2    →  [1, 0.5, 0]  →  softmax  →  [0.51, 0.31, 0.19]     # 평평

(반올림이라 합이 1.01 로 보이는 줄이 있다)`,
      code: [
        [String.raw`preds = np.array([2., 1., 0.])`, "마지막 자리의 logits"],
        [String.raw`preds = preds / 0.5`, "→ `[4. 2. 0.]`  차이가 2배로 벌어진다"],
        [String.raw`e = np.exp(preds)`, "→ `[54.6 7.39 1.]`  합 62.99"],
        [String.raw`e / e.sum()`, "→ `[0.87 0.12 0.02]`"],
      ],
      use: [
        ["코드 · 사실 답", "온도 0~0.3. 1등 확률을 높여 안정적이고 일정한 답을 얻는다"],
        ["창작 · 대화", "온도 0.7~1.0. `TopPSampler(p=0.9, temperature=0.8)` 처럼 top-p 와 같이 쓴다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/gpt2_text_generation_with_keras_hub.py"],
      ],
      trap: "순위는 바뀌지 않는다. 1등은 어느 온도에서도 1등이고, 격차만 달라진다.",
    },
    {
      id: "top-k", t: "top-k · top-p = 꼬리를 자르고 그 안에서 뽑는다",
      key: "top-k 는 ==상위 k 개==만, top-p 는 ==확률을 큰 것부터 더해 p 에 닿을 때까지==만 남긴다.",
      fig: ROW(BARS({ v: [0.67, 0.24, 0.09], labels: ["0번", "1번", "2번(자름)"], hi: [0, 1], max: 0.8, bw: 48, cap: "원래 확률" }),
        "상위 2개만 →", BARS({ v: [0.73, 0.27], labels: ["0번", "1번"], hi: [0, 1], max: 0.8, bw: 48, cap: "다시 softmax · 합 1" })),
      ex: `
logits [2, 1, 0]    확률 [0.67, 0.24, 0.09]

top-k (k=2)   →  [2, 1] 만 남긴다
top-p (0.9)   →  0.67 + 0.24 = 0.91 ≥ 0.9  →  2개까지

남은 2개로 다시 softmax([2, 1])  →  [0.73, 0.27]`,
      code: [
        [String.raw`def top_k(preds, k=5, temperature=1.0):`, ""],
        [String.raw`    preds = preds / temperature`, "온도 먼저"],
        [String.raw`    top_preds, top_indices = ops.top_k(preds, k=k, sorted=False)`, "큰 값 k 개와 그 **원래 번호**. 튜플을 두 변수로 푼다"],
        [String.raw`    choice = keras.random.categorical(
        top_preds[None, :], num_samples=1)[0]`, "k 개 안에서 뽑는다 → 0 ~ k-1 중 하나"],
        [String.raw`    return ops.take_along_axis(top_indices, choice, axis=-1)`, "뽑힌 순번을 원래 토큰 번호로 되돌린다"],
      ],
      use: [
        ["KerasHub 샘플러", "`TopKSampler(k=5)` · `TopPSampler(p=0.9)` 가 위 연산을 한 줄로 처리한다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/gpt2_text_generation_with_keras_hub.py"],
        ["책의 예제", "`ops.top_k` + `keras.random.categorical` + `ops.take_along_axis` 로 직접 쓴다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter16_text-generation.ipynb"],
      ],
      trap: "`choice` 는 토큰 번호가 아니라 'k 개 중 몇 번째'다. 그래서 마지막 줄이 필요하다.",
    },
    {
      id: "mini-gpt", t: "미니 GPT = 임베딩 + 위치 → 디코더 블록 N개 → 어휘 점수",
      key: "번호가 벡터가 되고, 블록을 8번 지나, ==자리마다 어휘 크기만큼의 점수(logits)==가 된다.",
      fig: h_chain([{ t: "토큰 번호", plain: true, u: "(b, 길이)" }, { t: "임베딩 + 위치", u: "(b, 길이, 512)" },
        { t: "디코더 블록 × 8", hi: true, u: "(b, 길이, 512)" }, { t: "단어 표 전치", s: "reverse=True", u: "(b, 길이, 어휘)" }],
        { back: { from: 3, to: 1, t: "같은 단어 표 가중치를 공유", tie: true }, min: 540 }),
      ex: `
토큰 번호              (batch, 길이)
 임베딩 + 위치       →  (batch, 길이, 512)
 디코더 블록 × 8     →  (batch, 길이, 512)        # shape 불변
 어휘 점수           →  (batch, 길이, 어휘 크기)

헤드당 차원 = 512 // 8  →  64`,
      code: [
        [String.raw`hidden_dim = 512`, ""],
        [String.raw`intermediate_dim = 2056`, ""],
        [String.raw`num_heads = 8`, ""],
        [String.raw`num_layers = 8`, "블록 수"],
        [String.raw`inputs = keras.Input(shape=(None,), dtype="int32", name="inputs")`, "`None` = 길이는 아무거나"],
        [String.raw`embedding = PositionalEmbedding(sequence_length, vocab_size, hidden_dim)`, "층을 변수에 잡아 둔다(끝에서 또 쓴다)"],
        [String.raw`x = embedding(inputs)`, "→ `(batch, 길이, 512)`"],
        [String.raw`x = layers.LayerNormalization()(x)`, ""],
        [String.raw`for i in range(num_layers):`, "같은 모양의 블록을 8번. 블록마다 가중치는 따로"],
        [String.raw`    x = TransformerDecoder(hidden_dim, intermediate_dim, num_heads)(x)`, "크로스 어텐션 없는 GPT 용 블록(트랜스포머 9번 모듈) → `(batch, 길이, 512)`"],
        [String.raw`outputs = embedding(x, reverse=True)`, "GPT 용 `call` 은 `reverse=True` 면 단어 표의 전치와 행렬곱 → `(batch, 길이, 어휘)`"],
        [String.raw`mini_gpt = keras.Model(inputs, outputs)`, ""],
      ],
      use: [
        ["책의 MiniGPT", "디코더 블록 8개와 가중치 공유 임베딩으로 위키 텍스트를 사전 훈련한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter16_text-generation.ipynb"],
        ["keras-io 미니 GPT", "IMDB 리뷰로 작은 GPT 를 훈련하고 콜백으로 매 에포크 문장을 뽑아 본다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/text_generation_with_miniature_gpt.py"],
      ],
      trap: "출력에 softmax 가 없다. 확률이 아니라 logits 이고, 손실에 `from_logits=True` 를 준다.",
    },
    {
      id: "pretrain", t: "사전 훈련 = 대량의 텍스트로 다음 토큰 맞히기",
      key: "LLM = ==트랜스포머 + 다음 토큰 맞히기 + 레이블 없는 대량 텍스트.== 미니 GPT 와 원리는 같고 규모만 다르다.",
      fig: PLOT({ x: [0, 3000], y: [0, 2.4e-4], w: 480, h: 210, xl: "훈련 스텝", yl: "학습률", xt: [0, 1000, 2000, 3000], yt: [[0, "0"], [1e-4, "1e-4"], [2e-4, "2e-4"]],
        vl: [{ v: 1000, label: "웜업 끝" }], fns: [{ f: [[0, 0], [1000, 2e-4], [3000, 2e-4]], label: "학습률" }],
        pts: [{ x: 500, y: 1e-4, label: "(500, 1e-4)", dx: 8, dy: 4, hi: false }, { x: 1000, y: 2e-4, label: "(1000, 2e-4)", dx: 8, dy: 14 }] }),
      ex: `
배치 하나 = 문장 128개 × 토큰 256개
128 × 256  →  32,768 문제           # 한 번의 가중치 갱신에

학습률 웜업:  step 500 / 1000  →  2e-4 × 0.5 = 1e-4`,
      code: [
        [String.raw`num_epochs = 8`, ""],
        [String.raw`steps_per_epoch = num_train_batches // num_epochs`, "전체 배치를 8 에포크로 나눠 돈다"],
        [String.raw`mini_gpt.fit(
    train_ds,
    validation_data=val_ds,
    epochs=num_epochs,
    steps_per_epoch=steps_per_epoch,
    validation_steps=validation_steps,
)`, "`train_ds` 는 (입력, 한 칸 밀린 정답) 배치를 내준다"],
        [String.raw`scale = ops.minimum(step / self.warmup_steps, 1.0)`, "웜업: 0 → 1 로 오르고 1 에서 멈춘다"],
        [String.raw`return self.rate * scale`, "학습률 = 2e-4 × scale"],
      ],
      trap: "사전 훈련만 한 모델은 '이어 쓰기'만 한다. 질문을 넣으면 답 대신 질문에 이어질 글을 쓴다.",
    },
  ],
});

LAB.add({
  id: "llm-use", g: "seq", name: "사전 훈련 LLM 쓰기", en: "Using pretrained LLMs",
  one: "남이 훈련한 큰 모델을 불러와, 조금만 고치거나 프롬프트만 바꿔 쓴다.",
  needs: ["lm", "pretrained"],
  ctx: {
    key: "사전 훈련 모델은 ==토크나이저 → 패커 → 백본==까지 이미 훈련돼 있다. 미세 조정은 작업 머리를 얹고 옵티마이저가 고치는 가중치 범위(전체 vs LoRA A·B)만 바꾼다.",
    fig: h_chain([{ t: "글", plain: true }, { t: "Tokenizer", s: "번호" }, { t: "Packer", s: "ids · mask" },
      { t: "사전 훈련 백본", s: "(b, 512, 768)", hi: true }, { t: "머리 · 생성", s: "작업별 출력" }], { min: 520 }) +
      "<p>미세 조정할 때는 훈련 루프의 옵티마이저 단계에서 고치는 가중치만 달라진다.</p>" +
      LOOP({ hi: ["update"], note: { update: "전체 또는 A·B 만" } }),
  },
  mods: [
    {
      id: "from-preset", t: "from_preset = 이름으로 구조와 가중치를 한 번에",
      key: "프리셋 이름 하나로 ==훈련된 모델==을 받는다. 클래스 이름이 무엇을 받는지 정한다.",
      ex: `
Tokenizer.from_preset("roberta_base_en")  →  글 ↔ 번호
Backbone.from_preset("roberta_base_en")   →  번호 → 벡터 (머리 없음)
CausalLM.from_preset("gemma3_1b")         →  글 → 글 (전부 포함)

gemma3_1b = 가중치 약 10억 개`,
      code: [
        [String.raw`import keras_hub`, "사전 훈련 모델 모음"],
        [String.raw`tokenizer = keras_hub.models.Tokenizer.from_preset("roberta_base_en")`, "사전 훈련 때 쓴 **같은** 토크나이저"],
        [String.raw`backbone = keras_hub.models.Backbone.from_preset("roberta_base_en")`, "인코더 몸통"],
        [String.raw`gemma_lm = keras_hub.models.CausalLM.from_preset(
    "gemma3_1b",
    dtype="float32",
)`, "다음 토큰을 내는 LLM. `dtype` 은 가중치의 숫자 종류"],
      ],
      use: [
        ["KerasHub 안내서", "`from_preset` 으로 토크나이저 · 백본 · 태스크 모델을 불러오는 표준 방식", "https://github.com/keras-team/keras-io/blob/master/guides/keras_hub/getting_started.py"],
        ["책의 예제", "`roberta_base_en` 으로 분류를, `gemma3_1b` 로 지시 미세 조정을 한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter15_language-models-and-the-transformer.ipynb"],
      ],
      trap: "토크나이저와 백본의 프리셋이 다르면 번호와 임베딩이 어긋나 사전 훈련이 쓸모없어진다.",
    },
    {
      id: "pipeline", t: "토크나이저 → 전처리 → 백본 → 태스크 모델",
      key: "==글 → 번호 → 길이 맞춘 번호 + 마스크 → 벡터 → 답.== 태스크 모델은 이 전부를 묶은 것이다.",
      fig: h_chain([{ t: "글", plain: true }, { t: "Tokenizer", s: "[17, 42]" }, { t: "Packer", s: "512칸 + 마스크" },
        { t: "Backbone", s: "(b, 512, 768)" }, { t: "머리", s: "답" }],
        { groups: [[1, 4, "태스크 모델(CausalLM 등)이 이 전부를 품는다"]], min: 520 }),
      ex: `
"good movie"
 tokenizer   →  [17, 42]                          # 번호는 예시
 packer      →  token_ids    [s, 17, 42, e, p, p, ...]   길이 512
                padding_mask [1,  1,  1, 1, 0, 0, ...]
 backbone    →  (batch, 512, 768)                 # 토큰마다 768칸 벡터

s = 시작, e = 끝, p = 패딩 토큰`,
      code: [
        [String.raw`def preprocess(text, label):`, ""],
        [String.raw`    packer = keras_hub.layers.StartEndPacker(
        sequence_length=512,
        start_value=tokenizer.start_token_id,
        end_value=tokenizer.end_token_id,
        pad_value=tokenizer.pad_token_id,
        return_padding_mask=True,
    )`, "앞뒤에 시작·끝 토큰을 붙이고 512 칸까지 패딩으로 채운다"],
        [String.raw`    token_ids, padding_mask = packer(tokenizer(text))`, "글 → 번호 → (길이 맞춘 번호, 진짜 토큰 표시)"],
        [String.raw`    return {"token_ids": token_ids, "padding_mask": padding_mask}, label`, "백본의 입력 이름에 맞춘 딕셔너리"],
        [String.raw`preprocessed_train_ds = train_ds.map(preprocess)`, "데이터셋의 모든 샘플에 적용"],
      ],
      trap: "`CausalLM` 같은 태스크 모델은 전처리를 품고 있어 글을 바로 넣는다. `Backbone` 만 쓸 때는 직접 한다.",
    },
    {
      id: "classify", t: "분류용 미세 조정 = 백본 + 작은 머리",
      key: "백본 출력에서 ==맨 앞 토큰의 벡터==만 꺼내 Dense 를 얹고, 작은 학습률로 전체를 훈련한다.",
      fig: h_chain([{ t: "backbone 출력", s: "(b, 512, 768)" }, { t: "x[:, 0, :]", s: "0번 토큰만", hi: true, u: "(b, 768)" },
        { t: "Dense(768)", u: "(b, 768)" }, { t: "Dense(1, sigmoid)", u: "(b, 1)" }], { min: 500 }),
      ex: `
backbone        →  (batch, 512, 768)
x[:, 0, :]      →  (batch, 768)          # 0번 자리 = 문장 전체의 요약
Dense(768)      →  (batch, 768)
Dense(1)        →  (batch, 1)            # 긍정일 확률

IMDB 테스트 정확도(책): 1 에포크에 93%   # 바이그램 모델 90%`,
      code: [
        [String.raw`inputs = backbone.input`, "백본의 입력(번호 + 마스크)을 그대로 쓴다"],
        [String.raw`x = backbone(inputs)`, "→ `(batch, 512, 768)`"],
        [String.raw`x = x[:, 0, :]`, "모든 문장 · 0번 토큰 · 모든 차원 → `(batch, 768)`"],
        [String.raw`x = layers.Dropout(0.1)(x)`, ""],
        [String.raw`x = layers.Dense(768, activation="relu")(x)`, ""],
        [String.raw`x = layers.Dropout(0.1)(x)`, ""],
        [String.raw`outputs = layers.Dense(1, activation="sigmoid")(x)`, "0~1 숫자 하나"],
        [String.raw`classifier = keras.Model(inputs, outputs)`, ""],
        [String.raw`classifier.compile(
    optimizer=keras.optimizers.Adam(5e-5),
    loss="binary_crossentropy",
    metrics=["accuracy"],
)`, "학습률 0.00005. 크면 사전 훈련된 가중치가 망가진다"],
      ],
      use: [
        ["책의 IMDB 분류", "`roberta_base_en` 백본 위에 Dense 머리를 얹어 `Adam(5e-5)` 로 미세 조정한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter15_language-models-and-the-transformer.ipynb"],
        ["태스크 모델 한 줄", "`TextClassifier.from_preset(\"roberta_base_en\")` 은 전처리와 머리를 같이 만든다", "https://github.com/keras-team/keras-io/blob/master/guides/keras_hub/getting_started.py"],
      ],
      trap: "책이 불러오는 모델은 BERT 가 아니라 그 개선판 RoBERTa 다.",
    },
    {
      id: "instruct", t: "지시 미세 조정 = 틀에 끼운 (지시, 응답)을 이어 쓰게",
      key: "과제는 그대로 ==다음 토큰 맞히기==다. 데이터 모양만 '지시 뒤에 응답이 온다'로 바꾼다.",
      ex: `
지시 "하늘은 왜 파란가?"   응답 "빛이 산란되어서다."

훈련 텍스트 한 덩어리:
[instruction]
하늘은 왜 파란가?[end]
[response]
빛이 산란되어서다.[end]`,
      code: [
        [String.raw`PROMPT_TEMPLATE = """[instruction]\n{}[end]\n[response]\n"""`, "`{}` 가 끼울 자리. `\\n` 은 줄바꿈"],
        [String.raw`RESPONSE_TEMPLATE = """{}[end]"""`, "`[end]` 를 배워야 답을 끝낼 줄 안다"],
        [String.raw`data = {"prompts": [], "responses": []}`, "빈 리스트 2개를 담은 딕셔너리"],
        [String.raw`with open(dataset_path) as file:`, "`with`: 파일을 열고, 끝나면 알아서 닫는다"],
        [String.raw`    for line in file:`, "한 줄 = 샘플 하나(JSON)"],
        [String.raw`        features = json.loads(line)`, "JSON 글자 → 딕셔너리"],
        [String.raw`        if features["context"]:
            continue`, "참고 문서가 붙은 샘플은 건너뛴다"],
        [String.raw`        data["prompts"].append(
            PROMPT_TEMPLATE.format(features["instruction"]))`, "`.format(값)`: `{}` 자리에 값을 끼운다"],
        [String.raw`        data["responses"].append(
            RESPONSE_TEMPLATE.format(features["response"]))`, ""],
      ],
      use: [
        ["책의 지시 튜닝", "Databricks Dolly 데이터를 `[instruction]` · `[response]` 틀로 묶어 훈련한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter16_text-generation.ipynb"],
        ["모델별 채팅 틀", "실무 프리셋은 `<start_of_turn>` 같은 고유 틀을 쓰므로 모델 카드의 틀을 맞춘다"],
      ],
      trap: "쓸 때도 훈련 때와 **똑같은 틀**로 프롬프트를 만들어야 한다. 틀이 다르면 다시 이어 쓰기만 한다.",
    },
    {
      id: "lora", t: "LoRA = W 는 얼리고 작은 행렬 2개만 훈련",
      key: "큰 행렬을 고치는 대신 ==작은 두 행렬의 곱==을 옆에 더한다. 훈련할 숫자가 확 준다.",
      fig: ROW(M([[1], [2], [3]], { cap: "A (3, 1)" }), "@", M([[1, 0, 2]], { cap: "B (1, 3)", cls: "b" }), "=", M([[1, 0, 2], [2, 0, 4], [3, 0, 6]], { cap: "(3, 3) · 숫자 6개로 9칸", cls: "c" })),
      ex: `
W  1000 × 1000              →  1,000,000 개     # 얼린다
A  1000 × 8,  B  8 × 1000   →  2 × 1000 × 8 = 16,000 개  (1.6%)

책의 예: 2048 × 2048 = 4,194,304  vs  2 × 2048 × 8 = 32,768`,
      code: [
        [String.raw`gemma_lm.backbone.enable_lora(rank=8)`, "백본의 W 를 얼리고 rank 8 짜리 A·B 를 붙인다"],
        [String.raw`gemma_lm.compile(
    loss=keras.losses.SparseCategoricalCrossentropy(from_logits=True),
    optimizer=keras.optimizers.Adam(5e-5),
    weighted_metrics=[keras.metrics.SparseCategoricalAccuracy()],
)`, "손실은 그대로 다음 토큰 맞히기"],
        [String.raw`gemma_lm.fit(train_ds, validation_data=val_ds, epochs=1)`, "A·B 만 바뀐다"],
      ],
      use: [
        ["KerasHub 한 줄", "`backbone.enable_lora(rank=8)` 로 어텐션 가중치를 얼리고 저랭크 행렬을 붙인다", "https://github.com/keras-team/keras-io/blob/master/guides/keras_hub/getting_started.py"],
        ["keras-io GPT-2 LoRA", "전체 미세 조정과 LoRA 의 파라미터 수 · 메모리 · 속도를 직접 비교한다", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/parameter_efficient_finetuning_of_gpt2_with_lora.py"],
      ],
      trap: "`rank` 를 키우면 더 큰 변화를 배우지만 훈련할 숫자도 늘어 LoRA 를 쓰는 이유가 줄어든다.",
    },
    {
      id: "lora-layer", t: "LoRA 층 = 얼린 길 + 작은 길을 더한다",
      key: "입력이 ==두 길==로 간다. 얼린 `kernel` 과, 좁은 `alpha → beta`. 두 결과를 더한다.",
      fig: h_fan({ in: { t: "inputs", s: "(b, 1000)" },
        mids: [{ t: "얼린 kernel", s: "(1000, 1000) · 고정", dash: true }, { t: "alpha → beta", s: "(1000, 8) → (8, 1000)", hi: true }],
        join: { plus: true }, out: { t: "출력", s: "(b, 1000)" }, min: 500 }),
      ex: `
inputs (b, 1000)
 얼린 길   @ kernel (1000, 1000)                →  (b, 1000)
 작은 길   @ alpha (1000, 8) @ beta (8, 1000)   →  (b, 8)  →  (b, 1000)
 더하면                                         →  (b, 1000)`,
      code: [
        [String.raw`class LoraLinear(keras.Layer):`, ""],
        [String.raw`    def __init__(self, input_dim, output_dim, rank):`, ""],
        [String.raw`        super().__init__()`, ""],
        [String.raw`        self.kernel = self.add_weight(
            shape=(input_dim, output_dim), trainable=False
        )`, "원래 W. `trainable=False` = 얼린다"],
        [String.raw`        self.alpha = self.add_weight(shape=(input_dim, rank))`, "A `(1000, 8)` 훈련된다"],
        [String.raw`        self.beta = self.add_weight(shape=(rank, output_dim))`, "B `(8, 1000)` 훈련된다"],
        [String.raw`    def call(self, inputs):`, ""],
        [String.raw`        frozen = ops.matmul(inputs, self.kernel)`, "얼린 길 → `(b, 1000)`"],
        [String.raw`        update = ops.matmul(ops.matmul(inputs, self.alpha), self.beta)`, "안쪽부터: `(b, 8)` → `(b, 1000)`"],
        [String.raw`        return frozen + update`, "더한다"],
      ],
      trap: "PEFT 등의 `lora_A` · `lora_B` · `r` 이 여기의 `alpha` · `beta` · `rank` 다. `lora_alpha` 는 행렬이 아니라 스케일 상수다.",
    },
    {
      id: "rag", t: "RAG = 찾아서 프롬프트에 붙인 뒤 답하게",
      key: "==질문 → 관련 문서 검색 → 문서 + 질문을 프롬프트로.== 모델을 다시 훈련하지 않는다.",
      fig: h_chain([{ t: "질문", s: "[1, 0]", plain: true }, { t: "문서 검색", s: "점곱 0.9 vs 0", hi: true },
        { t: "문서 + 질문", s: "프롬프트 조립" }, { t: "LLM", s: "generate()" }, { t: "답", plain: true }], { min: 500 }),
      ex: `
질문 벡터 [1, 0]
문서 0 "반품은 수령 후 7일 이내"   [0.9, 0.1]  →  점곱 0.9     # 뽑힌다
문서 1 "배송은 2~3일 걸린다"       [0,   1  ]  →  점곱 0

프롬프트 = 문서 0 + "반품은 며칠 안에 되나?"   →   "7일 이내"`,
      code: [
        [String.raw`# 의사 코드`, ""],
        [String.raw`docs = ["반품은 수령 후 7일 이내", "배송은 2~3일 걸린다"]`, "검색할 문서 목록"],
        [String.raw`question = "반품은 며칠 안에 되나?"`, "사용자 질문"],
        [String.raw`q_vec = np.array([1., 0.])`, "질문을 임베딩한 벡터"],
        [String.raw`doc_vecs = np.array([[0.9, 0.1], [0., 1.]])`, "문서마다 미리 구해 둔 벡터 `(2, 2)`"],
        [String.raw`scores = doc_vecs @ q_vec`, "문서마다 점곱 → `[0.9 0.]`"],
        [String.raw`best = scores.argmax()`, "가장 닮은 문서의 번호 → `0`"],
        [String.raw`prompt = docs[best] + "\n" + question`, "찾은 문서를 질문 앞에 붙인다"],
        [String.raw`gemma_lm.generate(prompt, max_length=64)`, "기억이 아니라 붙여 준 글을 읽고 답한다"],
      ],
      trap: "매달 바뀌는 정보는 미세 조정이 아니라 RAG 다. 문서만 바꾸면 된다.",
    },
    {
      id: "rlhf", t: "RLHF = 사람이 고른 답 쪽으로 다시 훈련",
      key: "사람의 선호로 ==점수 매기는 모델(보상 모델)==을 만들고, 점수가 높은 응답을 더 내게 훈련한다.",
      fig: h_chain([{ t: "프롬프트", plain: true }, { t: "LLM 생성" }, { t: "보상 모델", s: "점수 [0.9, 0.2, 0.7]", hi: true },
        { t: "cutoff 거르기", s: "0.5 초과만" }, { t: "model.fit", hi: true }],
        { back: { from: 4, to: 1, t: "갱신된 LLM 으로 다시 생성" }, min: 520 }),
      ex: `
응답 3개의 보상 점수  [0.9, 0.2, 0.7]      cutoff = 0.5

0.9 > 0.5  →  남긴다
0.2 > 0.5  →  버린다
0.7 > 0.5  →  남긴다

남은 2개로 model.fit`,
      code: [
        [String.raw`for prompts in dataset:`, "의사 코드: 가장 단순한 형태"],
        [String.raw`    responses = model.generate(prompts)`, "지금 모델로 응답을 만든다"],
        [String.raw`    rewards = reward_model.predict(responses)`, "보상 모델이 응답마다 점수를 준다"],
        [String.raw`    good_responses = []`, ""],
        [String.raw`    for response, score in zip(responses, rewards):`, "`zip`: 두 리스트를 같은 순번끼리 짝지어 준다"],
        [String.raw`        if score > cutoff:`, ""],
        [String.raw`            good_responses.append(response)`, "점수가 높은 응답만 모은다"],
        [String.raw`    model.fit(good_responses)`, "그 응답을 더 잘 내도록 훈련"],
      ],
      trap: "보상 모델은 이 루프 동안 고정이다. 훈련되는 건 LLM 뿐이다.",
    },
    {
      id: "reasoning", t: "추론 모델 = 답 전에 풀이를 먼저 쓰게",
      key: "풀이도 토큰이다. ==먼저 쓴 풀이가 다음 토큰의 입력==이 되어 정답률이 오른다(사고 사슬).",
      ex: `
문제  "3개씩 4봉지를 사서 2개를 먹었다. 남은 개수는?"

바로 답      →  "10"                              # 한 번에 맞혀야 한다
풀이 먼저    →  "3 × 4 = 12, 12 - 2 = 10. 답 10"   # 12 를 보고 10 을 쓴다`,
      code: [
        [String.raw`question = "3개씩 4봉지를 사서 2개를 먹었다. 남은 개수는?"`, ""],
        [String.raw`prompt = question + " 단계별로 풀어라."`, "풀이를 쓰라고 시킨다"],
        [String.raw`gemma_lm.generate(prompt, max_length=64)`, "생성 루프는 그대로. 길게 쓸 뿐이다"],
      ],
      trap: "추론 모델은 구조가 다른 모델이 아니다. '생각을 길게 쓰는' 방식을 훈련한 같은 언어 모델이다.",
    },
  ],
});
