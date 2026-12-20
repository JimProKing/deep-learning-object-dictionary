/* 세 화면(쇼케이스 · 마인드맵 · 실습설명서)이 같이 쓰는 뼈대.
   data/*.js 가 LAB.add({...}) 로 객체를 등록한다. 형식은 data/FORMAT.md 를 본다. */
const LAB = {
  groups: [
    { id: "data",   name: "데이터",        one: "모든 것은 숫자 상자에 담긴다",          color: "#e8a23a" },
    { id: "learn",  name: "학습 엔진",      one: "예측하고, 틀린 만큼 고친다",            color: "#d8452f" },
    { id: "keras",  name: "케라스 도구",    one: "부품을 조립해 모델을 만든다",           color: "#3b7dd8" },
    { id: "general",name: "일반화",        one: "처음 보는 데이터에서도 맞히게 한다",     color: "#2f9e7a" },
    { id: "vision", name: "이미지",        one: "작은 창으로 훑어 무늬를 찾는다",         color: "#8a5fd0" },
    { id: "seq",    name: "시퀀스 · 텍스트", one: "순서가 있는 데이터를 읽고 쓴다",        color: "#d2569a" },
    { id: "gen",    name: "이미지 생성",    one: "잠재 공간에서 새 그림을 꺼낸다",         color: "#2aa3b8" },
    { id: "scale",  name: "실전",          one: "더 좋게, 더 빠르게",                   color: "#6b7689" },
  ],
  objs: [],
  byId: {},
  add(o) {
    if (this.byId[o.id]) throw new Error("객체 id 중복: " + o.id);
    o.needs = o.needs || [];
    o.mods.forEach((m, i) => { m.no = i + 1; m.obj = o; });
    this.objs.push(o);
    this.byId[o.id] = o;
  },
  group(id) { return this.groups.find(g => g.id === id); },
  inGroup(id) { return this.objs.filter(o => o.g === id); },
  usedBy(id) { return this.objs.filter(o => o.needs.includes(id)); },
  modCount() { return this.objs.reduce((n, o) => n + o.mods.length, 0); },
  notesOf(id) { return (NOTES[id] || []).map(([img, cap]) => ({ img: NOTE_DIR + img, cap })); },
  noteCount() { return Object.values(NOTES).reduce((n, a) => n + a.length, 0); },
};

/* 손필기 사진 (notes/). 객체 id → [파일, 제목] */
const NOTE_DIR = "notes/";
const NOTES = {
  "tensor":       [["tensor.jpg", "텐서"]],
  "loss":         [["cheatsheet-ch04.png", "분류 · 회귀 정리표"]],
  "gradient":     [["autodiff.png", "그레이디언트 구하기"]],
  "train-loop":   [["nn-training.jpg", "신경망 학습"]],
  "framework":    [["keras-backend.png", "케라스와 백엔드"], ["frameworks-compare.png", "TF · 파이토치 · JAX"]],
  "model":        [["layer-model.png", "층과 모델"], ["functional.jpg", "함수형 API"], ["disclosure.jpg", "복잡성의 단계적 공개"]],
  "compile-fit":  [["compile-fit.png", "설정 → 훈련 → 평가 → 사용"]],
  "recipe":       [["imdb.jpg", "이진 분류 · 영화 리뷰"], ["reuters.jpg", "다중 분류 · 뉴스 토픽"], ["housing.jpg", "회귀 · 주택 가격"]],
  "callback":     [["callbacks.jpg", "콜백"]],
  "custom-train": [["custom-loop.jpg", "사용자 정의 훈련 루프"]],
  "fit-curve":    [["under-over-fit.png", "과소적합 · 과대적합"], ["loss-curve.jpg", "훈련 손실 · 검증 손실"], ["manifold.png", "매니폴드 가설과 보간"]],
  "evaluation":   [["train-val-test.png", "훈련 · 검증 · 테스트"]],
  "regularize":   [["regularize.jpg", "일반화 성능 향상 · 규제"], ["train-better.png", "훈련 성능 향상"]],
  "workflow":     [["workflow.jpg", "보편적 워크플로 3단계"], ["define-task.jpg", "작업 정의"], ["develop.jpg", "모델 개발 순서"], ["deploy.jpg", "모델 배포"]],
  "conv2d":       [["conv-op.jpg", "합성곱 연산"]],
  "pooling":      [["maxpool.jpg", "최대 풀링"]],
  "convnet":      [["convnet.jpg", "컨브넷 구조"], ["augment.jpg", "데이터 증강"]],
  "pretrained":   [["pretrained.jpg", "사전 훈련된 모델 활용"]],
  "conv-arch":    [["mhr.jpg", "모듈화 · 계층화 · 재사용"], ["residual.jpg", "잔차 연결"], ["batchnorm.jpg", "배치 정규화"], ["separable.jpg", "깊이별 분리 합성곱"]],
  "vit":          [["vit.jpg", "비전 트랜스포머 (ViT)"]],
  "interpret":    [["latent-space.jpg", "컨브넷의 잠재 공간 시각화"], ["gradcam.jpg", "클래스 활성화 히트맵 (Grad-CAM)"]],
  "segmentation": [["cv-tasks.jpg", "컴퓨터 비전 작업"], ["seg-model.jpg", "밑바닥부터 분할 모델"], ["sam.jpg", "SAM (Segment Anything)"]],
  "detection":    [["detectors.jpg", "2단계 vs 1단계 탐지기"], ["yolo.jpg", "YOLO 모델"], ["retinanet.jpg", "RetinaNet과 특성 피라미드"]],
  "timeseries":   [["temperature.jpg", "온도 예측 문제"]],
  "rnn":          [["rnn.jpg", "순환 신경망 (RNN)"], ["advanced-rnn.jpg", "순환 신경망 고급 기법"]],
  "tokenizer":    [["tokenize.jpg", "토큰화"], ["set-vs-seq.jpg", "집합 모델 vs 시퀀스 모델"]],
  "embedding":    [["embedding.jpg", "단어 임베딩"]],
  "attention":    [["attention.jpg", "점곱 어텐션"]],
  "transformer":  [["transformer-blocks.jpg", "트랜스포머 인코더 · 디코더 블록"], ["seq2seq.jpg", "시퀀스-투-시퀀스"]],
  "lm":           [["language-model.jpg", "언어 모델"], ["mini-gpt.jpg", "미니 GPT"], ["sampling.jpg", "샘플링 전략"]],
  "llm-use":      [["pretrained-transformer.jpg", "사전 훈련된 트랜스포머로 분류"], ["instruct-lora.jpg", "지시 미세 튜닝과 LoRA"], ["rlhf-rag.jpg", "RLHF · RAG · 추론 모델"]],
  "vae":          [["vae.jpg", "잠재 공간과 변분 오토인코더 (VAE)"]],
  "diffusion":    [["diffusion.jpg", "디퓨전 모델"], ["text-to-image.jpg", "텍스트-투-이미지 모델"]],
};

/* ---------- 글자 도구 ---------- */
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

/* 짧은 글 표기: `코드`  **굵게**  ==형광펜==  !!빨간펜!! */
function fmt(s) {
  return esc(s || "")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/==([^=]+)==/g, "<mark>$1</mark>")
    .replace(/!!([^!]+)!!/g, "<span class='pen'>$1</span>");
}

/* 예시 칸: 줄 단위 등폭. '→' '=' 뒤의 결과를 굵게, '#' 뒤는 흐리게 */
function fmtEx(s) {
  return String(s).replace(/^\n+|\s+$/g, "").split("\n").map(line => {
    let note = "";
    const i = line.indexOf("  #");
    if (i >= 0) { note = "<span class='exn'>" + esc(line.slice(i + 3).trim()) + "</span>"; line = line.slice(0, i); }
    let h = esc(line).replace(/(→|⇒)/g, "<span class='exa'>$1</span>");
    return "<div class='exl'><span>" + (h || "&nbsp;") + "</span>" + note + "</div>";
  }).join("");
}

const PY_KW = "False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ");
function pyHi(src) {
  const re = /(#.*$)|("""[\s\S]*?"""|'''[\s\S]*?'''|[frb]?"(?:\\.|[^"\\\n])*"|[frb]?'(?:\\.|[^'\\\n])*')|(\b\d[\d_]*\.?\d*(?:e[+-]?\d+)?\b)|(@?[A-Za-z_]\w*)/gm;
  let out = "", last = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index));
    const t = m[0];
    if (m[1]) out += "<i class='c'>" + esc(t) + "</i>";
    else if (m[2]) out += "<i class='s'>" + esc(t) + "</i>";
    else if (m[3]) out += "<i class='n'>" + esc(t) + "</i>";
    else if (PY_KW.includes(t)) out += "<i class='k'>" + esc(t) + "</i>";
    else if (src[re.lastIndex] === "(") out += "<i class='f'>" + esc(t) + "</i>";
    else out += esc(t);
    last = re.lastIndex;
  }
  return out + esc(src.slice(last));
}

/* 코드 + 줄별 해설.  code = [[코드, 해설], ...] */
function codeGrid(code) {
  if (!code || !code.length) return "";
  const rows = code.map(([c, n]) =>
    "<div class='cg-c'><pre>" + pyHi(String(c).replace(/^\n+|\s+$/g, "")) + "</pre></div>" +
    "<div class='cg-n'>" + (n ? fmt(n) : "") + "</div>").join("");
  return "<div class='cg'><button class='copy' title='코드 복사'>복사</button>" + rows + "</div>";
}
function codeText(code) { return code.map(([c]) => String(c).replace(/^\n+|\s+$/g, "")).join("\n"); }

/* 그림 도우미: 숫자 격자.  M([[1,2],[3,4]])  ·  M([1,2,3])  ·  옵션 {hi:[[r,c]..], cls:"a", cap:"(2, 2)"} */
function M(a, opt) {
  opt = opt || {};
  const rows = Array.isArray(a[0]) ? a : [a];
  const hi = (opt.hi || []).map(p => p.join(","));
  const tr = rows.map((r, i) => "<tr>" + r.map((v, j) =>
    "<td" + (hi.includes(i + "," + j) ? " class='hi'" : "") + ">" + esc(v) + "</td>").join("") + "</tr>").join("");
  return "<span class='mx " + (opt.cls || "") + "'><table>" + tr + "</table>" + (opt.cap ? "<em>" + esc(opt.cap) + "</em>" : "") + "</span>";
}
/* 대괄호를 겹(축)마다 다른 색으로 칠한다.  BRK("[[1, 2], [3, 4]]")  가장 바깥 겹 = d1 = 0번 축 */
function BRK(s) {
  let d = 0;
  return "<code class='brk'>" + esc(s).replace(/[\[\]]/g, c =>
    c === "[" ? "<b class='d" + (++d) + "'>[</b>" : "<b class='d" + (d--) + "'>]</b>") + "</code>";
}
/* 가로로 늘어놓기.  ROW(M(..), "+", M(..), "=", M(..)) */
function ROW() {
  return "<div class='mrow'>" + [].map.call(arguments, x =>
    /^</.test(x) ? x : "<span class='op'>" + esc(x) + "</span>").join("") + "</div>";
}

/* ---------- 그림 도우미: 인라인 SVG 문자열을 돌려주는 순수 함수 (DOM 을 건드리지 않는다) ----------
   공통: 폭 640 이하 · 글자와 선은 currentColor · 강조는 그룹색 var(--gc) · viewBox 로 줄어든다 */
let FIG_N = 0;
const FIG_DASH = ["", "7 4", "2 4"];                       // 곡선 구분: 실선(강조색) · 파선 · 점선
const r1 = v => Math.round(v * 10) / 10;
function tw(s, px) { let n = 0; for (const ch of String(s)) n += ch.charCodeAt(0) > 0x2e7f ? 1 : .6; return n * px; }
function SVG(w, h, body, alt) {
  return "<svg viewBox='0 0 " + w + " " + h + "' width='" + w + "' role='img' aria-label='" + esc(alt || "그림").replace(/'/g, "&#39;") + "'>" +
    "<g fill='currentColor' font-size='13'>" + body + "</g></svg>";
}
function ARW(x1, y1, x2, y2, c) {
  const a = Math.atan2(y2 - y1, x2 - x1), s = 8, col = c || "currentColor";
  const p = (d, t) => r1(x2 - d * Math.cos(a) + t * Math.sin(a)) + "," + r1(y2 - d * Math.sin(a) - t * Math.cos(a));
  return "<line x1='" + r1(x1) + "' y1='" + r1(y1) + "' x2='" + r1(x2 - 5 * Math.cos(a)) + "' y2='" + r1(y2 - 5 * Math.sin(a)) + "' style='stroke:" + col + "' stroke-width='1.7'/>" +
    "<polygon points='" + r1(x2) + "," + r1(y2) + " " + p(s, s * .5) + " " + p(s, -s * .5) + "' style='fill:" + col + "'/>";
}
function figBox(x, y, w, h, t, s, hi, o) {   // 상자 하나: 제목 t, 작은 글 s, hi 면 그룹색
  o = o || {};
  return "<rect x='" + r1(x) + "' y='" + r1(y) + "' width='" + r1(w) + "' height='" + h + "' rx='7' style='" +
    (hi ? "fill:var(--gc);fill-opacity:.26;stroke:var(--gc)" : "fill:none;stroke:currentColor") + "' stroke-width='" + (hi ? 2.6 : 1.5) + "'" + (o.dash ? " stroke-dasharray='5 4'" : "") + "/>" +
    "<text x='" + r1(x + w / 2) + "' y='" + r1(y + (s ? h / 2 - 3 : h / 2 + 5)) + "' text-anchor='middle' font-size='14' font-weight='700'>" + esc(t) + "</text>" +
    (s ? "<text x='" + r1(x + w / 2) + "' y='" + r1(y + h / 2 + 14) + "' text-anchor='middle' font-size='11.5' opacity='.8'>" + esc(s) + "</text>" : "");
}

/* 함수 그래프.
   PLOT({ x:[-6,6], y:[0,1], fns:[{f:x=>..., label:"sigmoid", at:3}], pts:[{x:0,y:.5,label:"(0, 0.5)"}],
          xt:[..], yt:[..], hl:[0.5], vl:[0], xl:"x", yl:"y", w:520, h:260 })
   fns[].f 는 함수이거나 [[x,y],...] 점 목록(dots:true 면 점도 찍고, arrow:true 면 점 사이를 화살표로 잇는다).
   눈금 xt · yt 의 항목은 숫자 또는 [값, "글자"]. pts[].hi:false 면 빈 점. */
function PLOT(o) {
  const W = o.w || 520, H = o.h || 250, L = 46, R = 18, T = 16, B = o.xl ? 46 : 30;
  const x0 = o.x[0], x1 = o.x[1], y0 = o.y[0], y1 = o.y[1], pw = W - L - R, ph = H - T - B;
  const X = x => r1(L + (x - x0) / (x1 - x0) * pw), Y = y => r1(T + (y1 - y) / (y1 - y0) * ph);
  const id = "fp" + (++FIG_N);
  const ticks = (a, b) => { const st = b - a <= 2 ? .5 : Math.ceil((b - a) / 8), out = []; for (let v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) out.push(r1(v)); return out; };
  const tv = t => Array.isArray(t) ? t : [t, String(t).replace("-", "−")];
  let s = "";
  (o.xt || ticks(x0, x1)).map(tv).forEach(([v, lab]) => {
    s += "<line x1='" + X(v) + "' y1='" + T + "' x2='" + X(v) + "' y2='" + (T + ph) + "' stroke='currentColor' opacity='.1'/>" +
      "<text x='" + X(v) + "' y='" + (T + ph + 17) + "' text-anchor='middle' font-size='12'>" + esc(lab) + "</text>";
  });
  (o.yt || ticks(y0, y1)).map(tv).forEach(([v, lab]) => {
    s += "<line x1='" + L + "' y1='" + Y(v) + "' x2='" + (L + pw) + "' y2='" + Y(v) + "' stroke='currentColor' opacity='.1'/>" +
      "<text x='" + (L - 7) + "' y='" + (Y(v) + 4) + "' text-anchor='end' font-size='12'>" + esc(lab) + "</text>";
  });
  if (y0 < 0 && y1 > 0) s += "<line x1='" + L + "' y1='" + Y(0) + "' x2='" + (L + pw) + "' y2='" + Y(0) + "' stroke='currentColor' opacity='.5'/>";
  if (x0 < 0 && x1 > 0) s += "<line x1='" + X(0) + "' y1='" + T + "' x2='" + X(0) + "' y2='" + (T + ph) + "' stroke='currentColor' opacity='.5'/>";
  s += "<path d='M" + L + " " + T + "V" + (T + ph) + "H" + (L + pw) + "' fill='none' stroke='currentColor' stroke-width='1.5'/>";
  const ref = (v, hz) => { const q = typeof v === "object" ? v : { v }; const a = hz ? Y(q.v) : X(q.v);
    return "<line " + (hz ? "x1='" + L + "' x2='" + (L + pw) + "' y1='" + a + "' y2='" + a : "y1='" + T + "' y2='" + (T + ph) + "' x1='" + a + "' x2='" + a) + "' stroke='currentColor' stroke-dasharray='4 4' opacity='.55'/>" +
      (q.label ? "<text " + (hz ? "x='" + (L + pw - 4) + "' y='" + (a - 5) + "' text-anchor='end'" : "x='" + (a + 5) + "' y='" + (T + 13) + "'") + " font-size='12' opacity='.85'>" + esc(q.label) + "</text>" : ""); };
  (o.hl || []).forEach(v => s += ref(v, true));
  (o.vl || []).forEach(v => s += ref(v, false));
  s += "<clipPath id='" + id + "'><rect x='" + L + "' y='" + (T - 2) + "' width='" + pw + "' height='" + (ph + 4) + "'/></clipPath>";
  (o.fns || []).forEach((fn, i) => {
    const col = fn.c || (i ? "currentColor" : "var(--gc)"), span = y1 - y0;
    let P = fn.f;
    if (typeof P === "function") { P = []; for (let k = 0; k <= 120; k++) { const x = x0 + (x1 - x0) * k / 120, y = fn.f(x); P.push(isFinite(y) ? [x, Math.max(y0 - span, Math.min(y1 + span, y))] : null); } }
    let d = "", pen = false;
    P.forEach(p => { if (!p) { pen = false; return; } d += (pen ? "L" : "M") + X(p[0]) + " " + Y(p[1]); pen = true; });
    if (fn.arrow) for (let k = 1; k < P.length; k++) s += ARW(+X(P[k - 1][0]), +Y(P[k - 1][1]), +X(P[k][0]), +Y(P[k][1]), col);
    else s += "<path d='" + d + "' fill='none' style='stroke:" + col + "' stroke-width='" + (i ? 2 : 3) + "' stroke-linejoin='round'" +
      ((fn.dash != null ? fn.dash : FIG_DASH[i % 3]) ? " stroke-dasharray='" + (fn.dash != null ? fn.dash : FIG_DASH[i % 3]) + "'" : "") + " clip-path='url(#" + id + ")'/>";
    if (fn.dots) P.forEach(p => p && (s += "<circle cx='" + X(p[0]) + "' cy='" + Y(p[1]) + "' r='4' style='fill:" + col + "'/>"));
    if (fn.label) {
      const ax = fn.at != null ? fn.at : x1, ay = typeof fn.f === "function" ? fn.f(ax) : P[P.length - 1][1];
      s += "<text x='" + (X(ax) + (fn.dx || 0)) + "' y='" + (Y(Math.max(y0, Math.min(y1, ay))) + (fn.dy != null ? fn.dy : -9)) + "' text-anchor='" + (fn.anchor || "end") + "' font-size='13.5' font-weight='700' style='fill:" + col + "'>" + esc(fn.label) + "</text>";
    }
  });
  (o.pts || []).forEach(p => {
    s += "<circle cx='" + X(p.x) + "' cy='" + Y(p.y) + "' r='5' style='" + (p.hi === false ? "fill:#fff;stroke:currentColor" : "fill:var(--gc);stroke:currentColor") + "' stroke-width='1.5'/>" +
      (p.label ? "<text x='" + (X(p.x) + (p.dx != null ? p.dx : 9)) + "' y='" + (Y(p.y) + (p.dy != null ? p.dy : 5)) + "' text-anchor='" + (p.anchor || "start") + "' font-size='12.5' font-weight='600'>" + esc(p.label) + "</text>" : "");
  });
  if (o.xl) s += "<text x='" + (L + pw / 2) + "' y='" + (H - 8) + "' text-anchor='middle' font-size='12.5'>" + esc(o.xl) + "</text>";
  if (o.yl) s += "<text x='" + (L + 6) + "' y='" + (T + 12) + "' font-size='12.5'>" + esc(o.yl) + "</text>";
  return SVG(W, H, s, o.alt || (o.fns || []).map(f => f.label).filter(Boolean).join(" · ") + " 그래프");
}

/* 막대 그래프.  BARS({ v:[0.67,0.24,0.09], labels:["0번","1번","2번"], hi:[0], cap:"확률 (합 1)", max:1 })
   음수 값은 기준선 아래로 그린다. dec = 소수 자릿수(기본 2). */
function BARS(o) {
  const n = o.v.length, bw = o.bw || 46, gap = 16, L = 14, W = o.w || L * 2 + n * bw + (n - 1) * gap, T = 22, capH = o.cap ? 20 : 0, ph = (o.h || 170) - T - 22 - capH, H = T + ph + 22 + capH;
  const hi = o.hi || [], mx = Math.max(o.max || 0, ...o.v, 1e-9), mn = Math.min(o.min || 0, ...o.v, 0), dec = o.dec != null ? o.dec : 2;
  const lo = mn < 0 ? 16 : 0, Y = v => T + (mx - v) / (mx - mn) * (ph - lo), x0 = (W - (n * bw + (n - 1) * gap)) / 2;
  let s = "<line x1='4' y1='" + r1(Y(0)) + "' x2='" + (W - 4) + "' y2='" + r1(Y(0)) + "' stroke='currentColor' stroke-width='1.5'/>";
  o.v.forEach((v, i) => {
    const x = x0 + i * (bw + gap), ya = Y(Math.max(v, 0)), yb = Y(Math.min(v, 0)), h = Math.max(yb - ya, 1.5);
    s += "<rect x='" + r1(x) + "' y='" + r1(ya) + "' width='" + bw + "' height='" + r1(h) + "' style='fill:var(--gc);fill-opacity:" + (hi.includes(i) ? 1 : .32) + ";stroke:currentColor' stroke-width='1.5'/>" +
      "<text x='" + r1(x + bw / 2) + "' y='" + r1(v < 0 ? yb + 14 : ya - 5) + "' text-anchor='middle' font-size='12.5' font-weight='700'>" + esc(String(+v.toFixed(dec)).replace("-", "−")) + "</text>" +
      (o.labels ? "<text x='" + r1(x + bw / 2) + "' y='" + (T + ph + 16) + "' text-anchor='middle' font-size='12'>" + esc(o.labels[i]) + "</text>" : "");
  });
  if (o.cap) s += "<text x='" + W / 2 + "' y='" + (H - 4) + "' text-anchor='middle' font-size='12.5' font-weight='600' opacity='.8'>" + esc(o.cap) + "</text>";
  return SVG(W, H, s, o.cap || "막대 그래프");
}

/* 흐름도: 상자와 화살표.  FLOW(["입력", {t:"Dense", s:"W·x + b"}, {t:"relu", hi:true}], {dir:"h"})
   항목: 문자열 또는 {t:제목, s:작은 글, hi:강조, plain:테두리 없음, dash:점선 테두리, a:"들어오는 화살표 위 글자"}. dir "v" 는 세로. */
function FLOW(items, o) {
  o = o || {};
  const it = items.map(x => typeof x === "string" ? { t: x } : x), v = o.dir === "v";
  it.forEach(b => { b.w = Math.max(tw(b.t, 14), b.s ? tw(b.s, 11.5) : 0) + (b.plain ? 6 : 26); b.h = b.s ? 50 : 36; });
  const bh = Math.max(...it.map(b => b.h)), bwMax = Math.max(...it.map(b => b.w));
  let s = "", p = 2, W, H;
  it.forEach((b, i) => {
    if (i) { const g = v ? 30 : Math.max(34, b.a ? tw(b.a, 11.5) + 16 : 0);
      if (v) { s += ARW(2 + bwMax / 2, p + 3, 2 + bwMax / 2, p + g - 3) + (b.a ? "<text x='" + (bwMax / 2 + 12) + "' y='" + (p + g / 2 + 4) + "' font-size='11.5' opacity='.85'>" + esc(b.a) + "</text>" : ""); }
      else { s += ARW(p + 4, 12 + bh / 2, p + g - 4, 12 + bh / 2) + (b.a ? "<text x='" + r1(p + g / 2) + "' y='" + (12 + bh / 2 - 8) + "' text-anchor='middle' font-size='11.5' opacity='.85'>" + esc(b.a) + "</text>" : ""); }
      p += g; }
    const x = v ? 2 + (bwMax - b.w) / 2 : p, y = v ? p : 12 + (bh - b.h) / 2;
    s += b.plain ? "<text x='" + r1(x + b.w / 2) + "' y='" + r1(y + b.h / 2 + 5) + "' text-anchor='middle' font-size='14' font-weight='600' style='font-family:var(--mono)'>" + esc(b.t) + "</text>"
      : figBox(x, y, b.w, b.h, b.t, b.s, b.hi, b);
    p += v ? b.h : b.w;
  });
  if (v) { W = bwMax + 4 + Math.max(0, ...it.map(b => b.a ? tw(b.a, 11.5) + 14 - bwMax / 2 + 12 : 0)); H = p + 2; } else { W = p + 2; H = bh + 24; }
  const svg = SVG(Math.ceil(W), Math.ceil(H), s, o.alt || it.map(b => b.t).join(" → "));
  return !v && W > 420 ? svg.replace("<svg ", "<svg style='min-width:" + Math.min(540, Math.round(W * 0.82)) + "px' ") : svg;
}

/* 훈련 루프 구조도: fit ⊃ 에포크 루프 ⊃ 배치 루프(train_step 5단계) + 에포크 끝(검증 → 콜백).
   LOOP({ hi:["loss"], note:{loss:"틀린 정도를 숫자 하나로"}, hooks:true, grad:true, title:"model.fit(...)" })
   hi 에 쓸 수 있는 이름: fit · epoch · batch · forward · loss · backward · update · metrics · val · cb
   hooks: true 면 콜백 훅이 불리는 지점을 표시한다. {on_epoch_end:3, ...} 처럼 주면 호출 횟수(×3)도 적는다.
   grad: true 면 기울기가 흐르는 구간과 흐르지 않는 단계(지표)를 구분해 그린다. */
function LOOP(o) {
  o = o || {};
  const hi = o.hi || [], note = o.note || {}, hk = o.hooks, cnt = typeof hk === "object" ? hk : {}, on = k => hi.includes(k);
  const steps = [["forward", "순전파", "예측을 낸다"], ["loss", "손실", "틀린 정도"], ["backward", "역전파", "기울기 계산"], ["update", "옵티마이저", "가중치 갱신"], ["metrics", "지표 갱신", "정확도 등"]];
  const frame = (x, y, w, h, k, t) => "<rect x='" + x + "' y='" + y + "' width='" + w + "' height='" + h + "' rx='10' style='" + (on(k) ? "fill:var(--gc);fill-opacity:.08;stroke:var(--gc)" : "fill:none;stroke:currentColor") + "' stroke-width='" + (on(k) ? 2.6 : 1.5) + "'/>" +
    "<text x='" + (x + 12) + "' y='" + (y + 20) + "' font-size='13' font-weight='700'>" + esc(t) + "</text>";
  const pill = (name, xr, y) => { if (!hk) return ""; const t = name + (cnt[name] != null ? " ×" + cnt[name] : ""), w = tw(t, 11.5) + 16;
    return "<rect x='" + r1(xr - w) + "' y='" + y + "' width='" + r1(w) + "' height='19' rx='9.5' style='fill:var(--gc);fill-opacity:.2;stroke:var(--gc)' stroke-width='1.5'/>" +
      "<text x='" + r1(xr - w / 2) + "' y='" + (y + 13.5) + "' text-anchor='middle' font-size='11.5' font-weight='700' style='font-family:var(--mono)'>" + esc(t) + "</text>"; };
  const sw = 100, sg = 18, sx = 34, sy = 100, sh = 50;
  let s = "", y = sy + sh + 8;
  steps.forEach(([k, t, sub], i) => {
    const x = sx + i * (sw + sg);
    s += figBox(x, sy, sw, sh, t, note[k] || sub, on(k));
    if (i) s += ARW(x - sg + 2, sy + sh / 2, x - 2, sy + sh / 2);
  });
  if (o.grad) {
    const xa = sx, xb = sx + 2 * sw + sg, xm = sx + 4 * (sw + sg);
    s += "<path d='M" + xb + " " + (y + 4) + "v8H" + xa + "v-8' fill='none' style='stroke:var(--gc)' stroke-width='2'/>" + ARW(xa + 30, y + 12, xa + 8, y + 12, "var(--gc)") +
      "<text x='" + (xa + xb) / 2 + "' y='" + (y + 28) + "' text-anchor='middle' font-size='11.5' font-weight='700'>역전파가 거슬러 가는 구간 · 미분할 수 있어야 한다</text>" +
      "<text x='" + (xm + sw / 2) + "' y='" + (y + 16) + "' text-anchor='middle' font-size='11.5' font-weight='700' opacity='.75'>기울기 경로 밖</text>";
    y += 34;
  }
  if (hk) { s += pill("on_train_batch_end", sx + 5 * sw + 4 * sg, y); y += 25; }
  const bBot = y + 4;
  s = frame(24, 68, 592, bBot - 68, "batch", o.batchT || "배치 루프 · 배치 하나마다 train_step 한 번") + pill("on_train_batch_begin", 608, 74) + s;
  const ey = bBot + 12, vw = 196, cw = 214;
  s += "<text x='36' y='" + (ey + 27) + "' font-size='13' font-weight='700'>에포크 끝</text>" + ARW(100, ey + 22, 122, ey + 22) +
    figBox(124, ey, vw, 44, "검증", note.val || "val_loss · val 지표를 잰다", on("val")) + ARW(124 + vw + 2, ey + 22, 124 + vw + 30, ey + 22) +
    figBox(124 + vw + 32, ey, cw, 44, "콜백 호출", note.cb || ("on_epoch_end(epoch, logs)" + (cnt.on_epoch_end != null ? " ×" + cnt.on_epoch_end : "")), on("cb"));
  const eBot = ey + 44 + 12, H = eBot + (hk ? 34 : 10) + 2;
  s = frame(2, 2, 636, H - 4, "fit", o.title || "model.fit(...) · 훈련 전체") + pill("on_train_begin", 628, 8) +
    frame(13, 35, 614, eBot - 35, "epoch", o.epochT || "에포크 루프 · 훈련 데이터 전체를 한 바퀴") + pill("on_epoch_begin", 618, 41) + s +
    (hk ? pill("on_train_end", 628, eBot + 7) : "");
  return SVG(640, H, s, o.alt || "훈련 루프 구조도: fit 안에 에포크 루프, 그 안에 배치 루프와 train_step 다섯 단계").replace("<svg ", "<svg style='min-width:540px' ");   // 좁은 화면에서는 줄이지 않고 옆으로 민다
}

/* 객체의 '전체 구조 속 위치' 카드.  ctx: { key: "한두 문장", fig: LOOP({...}) } */
function ctxHTML(o) {
  if (!o.ctx) return "";
  return "<section class='ctx' style='--gc:" + LAB.group(o.g).color + "'><h4>전체 구조 속 위치</h4>" +
    "<p class='key'>" + fmt(o.ctx.key) + "</p>" + (o.ctx.fig ? "<div class='fig'>" + o.ctx.fig + "</div>" : "") + "</section>";
}

/* 제목 "용어 = 결론" 을 두 부분으로 나눠 그린다. " = " 이 없으면 그대로 */
function titleHTML(t) {
  t = String(t || "");
  const i = t.indexOf(" = ");
  if (i < 0 || (t.slice(0, i).match(/`/g) || []).length % 2) return fmt(t);
  return "<span class='tk'>" + fmt(t.slice(0, i)) + "</span><span class='te'> = </span><span class='tr'>" + fmt(t.slice(i + 3)) + "</span>";
}

/* '실무에서' 참고 박스.  use = [[쓰는 곳, 한 구절 설명, (선택) GitHub 주소], ...] */
function useHTML(use) {
  if (!Array.isArray(use) || !use.length) return "";
  return "<div class='use'><b>실무에서</b><dl>" + use.map(u => "<dt>" + fmt(u[0]) + "</dt><dd>" + fmt(u[1]) +
    (u[2] ? " <a class='ul' href='" + esc(u[2]).replace(/'/g, "%27") + "' target='_blank' rel='noopener'>코드 보기</a>" : "") + "</dd>").join("") + "</dl></div>";
}

/* 모듈 한 장 */
function modHTML(m, o) {
  const g = LAB.group(o.g);
  return "<article class='mod' id='" + o.id + "--" + m.id + "' style='--gc:" + g.color + "'>" +
    "<header><span class='mno'>" + o.name + " " + m.no + "/" + o.mods.length + "</span><h3>" + titleHTML(m.t) + "</h3></header>" +
    "<p class='key'>" + fmt(m.key) + "</p>" +
    (m.fig ? "<div class='fig'>" + m.fig + "</div>" : "") +
    (m.ex ? "<div class='ex'>" + fmtEx(m.ex) + "</div>" : "") +
    codeGrid(m.code) + useHTML(m.use) +
    (m.trap ? "<p class='trap'><b>착각 주의</b>" + fmt(m.trap) + "</p>" : "") +
    "</article>";
}

/* 만든 사람. 연락처는 어느 화면에서나 아래에 떠 있고, 문구는 맨 아래에 있다 */
const AUTHOR = {
  name: "JimProKing",
  say: "겸손하고 꾸준하게 공부해 나가겠습니다.<br>문의는 연락처로 부탁드립니다.",
  links: [
    { k: "GitHub", v: "JimProKing", h: "https://github.com/JimProKing",
      i: "<svg viewBox='0 0 16 16'><path fill='currentColor' d='M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z'/></svg>" },
    { k: "Blog", v: "디지털서당 (티스토리)", h: "https://jimmy1592.tistory.com/",
      i: "<svg viewBox='0 0 24 24'><g fill='#ff5a2c'><circle cx='3.6' cy='3.6' r='3.1'/><circle cx='12' cy='3.6' r='3.1'/><circle cx='20.4' cy='3.6' r='3.1'/><circle cx='12' cy='12' r='3.1'/><circle cx='12' cy='20.4' r='3.1'/></g></svg>" },
    { k: "YouTube", v: "디지털서당", h: "https://www.youtube.com/@%EB%94%94%EC%A7%80%ED%84%B8%EC%84%9C%EB%8B%B9-666",
      i: "<svg viewBox='0 0 24 24'><rect x='0' y='3.5' width='24' height='17' rx='5' fill='#ff0000'/><path d='M9.7 8.3v7.4l6.4-3.7z' fill='#fff'/></svg>" },
    { k: "Email", v: "caramel2516@naver.com", h: "", copy: "caramel2516@naver.com",
      i: "<svg viewBox='0 0 24 24'><rect x='1' y='1' width='22' height='22' rx='5' fill='#03c75a'/><path d='M14.2 12.4 9.7 6H6v12h3.8v-6.4l4.5 6.4H18V6h-3.8z' fill='#fff'/></svg>" },
    { k: "KakaoTalk", v: "caramel112", h: "", copy: "caramel112",
      i: "<svg viewBox='0 0 24 24'><rect x='1' y='1' width='22' height='22' rx='5' fill='#fee500'/><path d='M12 5.6c-3.9 0-7 2.45-7 5.5 0 1.95 1.3 3.66 3.25 4.63l-.7 2.6c-.06.23.2.42.4.28l3.1-2.06c.31.03.63.05.95.05 3.9 0 7-2.46 7-5.5s-3.1-5.5-7-5.5z' fill='#191919'/></svg>" },
  ],
};
function siteFooter() {
  return "<footer class='who'><small>만든 사람 · " + AUTHOR.name + "</small><p>" + AUTHOR.say + "</p></footer>";
}
function dockHTML() {   // 윗줄: 누르면 이동하는 곳 · 아랫줄: 누르면 복사되는 연락처
  const go = AUTHOR.links.filter(l => l.h), cp = AUTHOR.links.filter(l => !l.h);
  return "<div class='dock' id='dock'><div class='dock-go'>" + go.map(l =>
      "<a href='" + l.h + "' target='_blank' rel='noopener' aria-label='" + l.k + " " + esc(l.v) + "' data-tip='" + l.k + " · " + esc(l.v) + "'>" + l.i + "</a>").join("") +
    "<button type='button' class='dock-x' aria-label='연락처와 하단 가리기' data-tip='가리기'><svg viewBox='0 0 16 16'><path d='M3.5 6l4.5 4.5L12.5 6' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/></svg></button>" +
    "</div><div class='dock-cp'>" + cp.map(l =>
      "<button type='button' data-copy='" + l.copy + "' aria-label='" + l.k + " " + l.copy + " 복사' data-tip='누르면 복사'>" + l.i + "<span>" + esc(l.v) + "</span></button>").join("") +
    "</div><button type='button' class='dock-open' aria-label='연락처와 하단 보이기'>연락처 보기</button></div>";
}
document.addEventListener("DOMContentLoaded", () => {
  document.body.insertAdjacentHTML("beforeend", dockHTML());
  const dock = document.getElementById("dock");
  // 가리기: 연락처 띠와 맨 아래 문구 띠를 함께 접는다. 다시 열 때까지 기억한다
  const hide = on => { dock.classList.toggle("off", on); document.body.classList.toggle("who-off", on); try { localStorage.setItem("dock-off", on ? "1" : ""); } catch (e) {} };
  try { if (localStorage.getItem("dock-off")) hide(true); } catch (e) {}
  dock.addEventListener("click", e => {
    if (e.target.closest(".dock-x")) return hide(true);
    if (e.target.closest(".dock-open")) return hide(false);
    const b = e.target.closest("[data-copy]");
    if (!b) return;
    const done = () => { b.dataset.tip = "복사됨"; b.classList.add("show"); setTimeout(() => { b.dataset.tip = "누르면 복사"; b.classList.remove("show"); }, 1500); };
    navigator.clipboard ? navigator.clipboard.writeText(b.dataset.copy).then(done, done) : done();
  });
});

function topbar(cur) {
  const items = [["index.html", "처음"], ["showcase.html", "노트"], ["mindmap.html", "마인드맵"], ["lab.html", "실습설명서"]];
  return "<nav class='top'><a class='brand' href='index.html'>딥러닝<b>객체 사전</b></a><span class='sp'></span>" +
    items.map(([h, t]) => "<a href='" + h + "'" + (h === cur ? " class='on'" : "") + ">" + t + "</a>").join("") + "</nav>";
}

document.addEventListener("click", e => {
  const b = e.target.closest(".copy");
  if (!b) return;
  const pres = b.parentNode.querySelectorAll(".cg-c pre");
  const text = [].map.call(pres, p => p.textContent).join("\n");
  navigator.clipboard && navigator.clipboard.writeText(text).then(() => { b.textContent = "복사됨"; setTimeout(() => b.textContent = "복사", 1200); });
});
