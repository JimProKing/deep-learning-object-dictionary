/* 그룹: 시퀀스 — 시계열 데이터 · 순환 신경망 · 토큰화 · 임베딩 */

/* ---------- 이 파일 전용 그림 도우미 (g_ 로 시작. SVG 문자열이나 그 조각을 돌려주는 순수 함수) ---------- */

/* 흐름 한 줄: 단계 상자를 가로로 놓고, 화살표마다 그 자리를 지나는 값(shape)을 아래에 적는다.
   g_pipe([{t:"Embedding", s:"작은 글", hi:true}, ...], ["(batch, 600)", ...])   labs 는 상자 수 + 1 개 */
function g_pipe(boxes, labs, alt) {
  const W = 640, by = 8, bh = 50, n = labs.length;
  const ws = boxes.map(b => Math.max(tw(b.t, 14), b.s ? tw(b.s, 11.5) : 0) + 22);
  const gap = (W - 4 - ws.reduce((a, b) => a + b, 0)) / (boxes.length + 1);
  const lab = (i, xm) => {
    const ty = by + bh + 28 + (i % 2) * 21;
    return "<line x1='" + r1(xm) + "' y1='" + (by + bh / 2 + 6) + "' x2='" + r1(xm) + "' y2='" + (ty - 14) + "' stroke='currentColor' stroke-dasharray='2 3' opacity='.6'/>" +
      "<text x='" + r1(i === 0 ? 4 : i === n - 1 ? W - 4 : xm) + "' y='" + ty + "' text-anchor='" + (i === 0 ? "start" : i === n - 1 ? "end" : "middle") +
      "' font-size='12.5' font-weight='600' style='font-family:var(--mono)'>" + esc(labs[i]) + "</text>";
  };
  let s = "", x = 2;
  boxes.forEach((b, i) => {
    s += ARW(x + 3, by + bh / 2, x + gap - 3, by + bh / 2) + lab(i, x + gap / 2);
    x += gap;
    s += figBox(x, by, ws[i], bh, b.t, b.s, b.hi);
    x += ws[i];
  });
  s += ARW(x + 3, by + bh / 2, x + gap - 3, by + bh / 2) + lab(n - 1, x + gap / 2);
  return SVG(W, by + bh + 58, s, alt || boxes.map((b, i) => labs[i] + " → " + b.t).join(" → ") + " → " + labs[n - 1])
    .replace("<svg ", "<svg style='min-width:540px' ");   // 좁은 화면에서는 줄이지 않고 옆으로 민다
}

/* 넓은 그림은 좁은 화면에서 px 아래로 줄이지 않고 옆으로 민다(LOOP 와 같은 방식) */
function g_wide(svg, px) { return svg.replace("<svg ", "<svg style='min-width:" + px + "px' "); }

/* 숫자 칸 한 줄(SVG 조각).  g_strip([0,1,2], {x, y, cw, ch, hi:[연한 강조 칸], tg:[진한 강조 칸]}) */
function g_strip(vals, o) {
  const cw = o.cw || 34, ch = o.ch || 28, hi = o.hi || [], tg = o.tg || [];
  return vals.map((v, i) => {
    const x = o.x + i * cw, t = tg.includes(i), on = t || hi.includes(i);
    return "<rect x='" + x + "' y='" + o.y + "' width='" + cw + "' height='" + ch + "' style='" +
      (t ? "fill:var(--gc);fill-opacity:.7" : on ? "fill:var(--gc);fill-opacity:.2" : "fill:none") + ";stroke:currentColor' stroke-width='1.5'" + (on ? "" : " stroke-opacity='.3'") + "/>" +
      "<text x='" + (x + cw / 2) + "' y='" + (o.y + ch / 2 + 5) + "' text-anchor='middle' font-size='13.5'" + (on ? " font-weight='700'" : " opacity='.5'") + ">" + esc(v) + "</text>";
  }).join("");
}

/* 펼친 RNN: 같은 셀을 스텝 수만큼 옆으로 놓는다.
   g_unroll({ x:[입력], h:[스텝별 출력], h0:"0", out:[내보내는 출력 번호], gap:56, cap:"아래 한 줄" })   out 을 생략하면 전부 내보낸다 */
function g_unroll(o) {
  const n = o.x.length, cw = 62, ch = 40, gap = o.gap || 56, L = 50, top = 46, cy = top + ch / 2, W = L + n * cw + (n - 1) * gap + 14;
  let s = "<text x='6' y='" + (cy + 5) + "' font-size='13' font-weight='700'>" + esc(o.h0) + "</text>" + ARW(20, cy, L - 2, cy) +
    "<text x='4' y='" + (cy - 12) + "' font-size='12' opacity='.8'>상태</text>";
  for (let i = 0; i < n; i++) {
    const x = L + i * (cw + gap), xm = x + cw / 2, on = !o.out || o.out.includes(i);
    s += figBox(x, top, cw, ch, "셀") +
      "<text x='" + xm + "' y='" + (top + ch + 44) + "' text-anchor='middle' font-size='14' font-weight='700'>" + esc(o.x[i]) + "</text>" + ARW(xm, top + ch + 28, xm, top + ch + 2) +
      "<text x='" + xm + "' y='" + (top + ch + 62) + "' text-anchor='middle' font-size='12' opacity='.75'>t=" + i + "</text>" +
      "<g" + (on ? "" : " opacity='.22'") + ">" + ARW(xm, top - 2, xm, top - 22, on ? "var(--gc)" : "currentColor") +
      "<text x='" + xm + "' y='" + (top - 28) + "' text-anchor='middle' font-size='14' font-weight='700'>" + esc(o.h[i]) + "</text></g>";
    if (i < n - 1) s += ARW(x + cw + 2, cy, x + cw + gap - 2, cy) +
      "<text x='" + (x + cw + gap / 2) + "' y='" + (cy - 8) + "' text-anchor='middle' font-size='12.5' font-weight='600'>" + esc(o.h[i]) + "</text>";
  }
  if (o.cap) s += "<text x='" + W / 2 + "' y='" + (top + ch + 86) + "' text-anchor='middle' font-size='12.5' font-weight='600' style='font-family:var(--mono)'>" + esc(o.cap) + "</text>";
  return SVG(W, top + ch + (o.cap ? 94 : 70), s, o.alt || "펼친 RNN: 입력 " + o.x.join(", ") + " · 스텝별 출력 " + o.h.join(", "));
}

/* 토큰 조각 한 줄(SVG 조각): 글자 길이에 맞춘 칸들.  g_chips(["the", "cat"], x, y) */
function g_chips(toks, x, y) {
  let s = "";
  toks.forEach(t => {
    const w = Math.max(tw(t, 13.5) + 14, 23);
    s += "<rect x='" + r1(x) + "' y='" + y + "' width='" + r1(w) + "' height='26' rx='5' style='fill:var(--gc);fill-opacity:.16;stroke:currentColor' stroke-width='1.3'/>" +
      "<text x='" + r1(x + w / 2) + "' y='" + (y + 18) + "' text-anchor='middle' font-size='13.5' font-weight='600' style='font-family:var(--mono)'>" + esc(t) + "</text>";
    x += w + 5;
  });
  return s;
}

LAB.add({
  id: "timeseries", g: "seq", name: "시계열 데이터", en: "Timeseries",
  one: "시간 순서로 잰 값의 줄. '과거 N개 → 미래 1개' 쌍으로 잘라서 먹인다.",
  needs: ["tensor", "dataset"],
  ctx: {
    key: "긴 표 하나를 ==모델에 넣기 직전에== '과거 120개 → 미래 1개' 쌍으로 자른다. 입력 파이프라인의 일이라 가중치가 없다.",
    fig: g_pipe([{ t: "정규화", s: "훈련 구간의 통계로" }, { t: "윈도우 자르기", s: "timeseries_dataset_from_array", hi: true }, { t: "모델", s: "LSTM → Dense" }],
      ["(420451, 14)", "(420451, 14)", "(256, 120, 14) + 타깃 (256,)", "(256, 1)"]) +
      "<p>표 전체 (시각, 값) 가 윈도우 256개짜리 배치 (윈도우, 시각, 값) 로 바뀐다. 모델은 윈도우마다 기온 하나를 낸다.</p>",
  },
  mods: [
    {
      id: "table", t: "시계열 = (timesteps, features) 표",
      key: "한 줄이 ==한 시각==, 한 열이 ==잰 값 하나==다. 줄의 순서가 곧 정보다.",
      fig: ROW(M([[996, -8, 93], [996, -8, 93], [997, -9, 94]], { hi: [[1, 0], [1, 1], [1, 2]], cap: "한 줄 = 한 시각 (10분)" }),
        M([[996, -8, 93], [996, -8, 93], [997, -9, 94]], { hi: [[0, 1], [1, 1], [2, 1]], cap: "한 열 = 값 하나 (기온)", cls: "b" })) +
        "<p>shape (3, 3) = (timesteps, features). 위에서 아래로 시간이 흐른다.</p>",
      ex: `
          기압   기온   습도
 0분   [ 996,   -8,   93 ]
10분   [ 996,   -8,   93 ]      →  shape (3, 3)
20분   [ 997,   -9,   94 ]         # 시각 3개 × 값 3개

예나 날씨 기록: 10분마다 값 14개  →  (420451, 14)`,
      code: [
        [String.raw`temperature = np.zeros((len(lines),))`, "기온만 담을 1겹 상자 → `(420451,)`"],
        [String.raw`raw_data = np.zeros((len(lines), len(header) - 1))`, "전체 표. 맨 앞 열(날짜)은 뺀다 → `(420451, 14)`"],
        [String.raw`for i, line in enumerate(lines):`, "`enumerate` 는 (줄 번호, 줄) 을 같이 준다"],
        [String.raw`    values = [float(x) for x in line.split(",")[1:]]`, "쉼표로 자르고, `[1:]` 로 날짜를 버리고, 전부 실수로"],
        [String.raw`    temperature[i] = values[1]`, "1번 열이 기온. 이게 정답(타깃)이 된다"],
        [String.raw`    raw_data[i, :] = values[:]`, "i번 줄에 값 14개를 채운다"],
      ],
      trap: "배치로 묶으면 맨 앞에 축이 하나 더 붙는다: `(samples, timesteps, features)`.",
    },
    {
      id: "window", t: "윈도우 = 긴 줄에서 '과거 3개 → 다음 1개' 를 잘라낸다",
      key: "긴 줄 하나를 ==한 칸씩 밀면서== 자르면 샘플이 여러 개 나온다.",
      fig: g_wide(SVG(470, 210, [0, 1, 2, 3, 4].map(r =>
        "<text x='6' y='" + (29 + r * 34) + "' font-size='12.5' style='font-family:var(--mono)'>i=" + r + "</text>" +
        g_strip([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], { x: 46, y: 10 + r * 34, hi: [r, r + 1, r + 2], tg: [r + 3] })).join("") +
        g_strip([""], { x: 46, y: 184, cw: 20, ch: 16, hi: [0] }) + "<text x='72' y='197' font-size='12.5'>입력 (과거 3개)</text>" +
        g_strip([""], { x: 196, y: 184, cw: 20, ch: 16, tg: [0] }) + "<text x='222' y='197' font-size='12.5'>타깃 (바로 다음 값)</text>",
        "줄 0~9 에서 한 칸씩 밀며 자른 윈도우 5개. 입력 3칸과 바로 다음 타깃 1칸"), 420) +
        "<p>같은 줄에서 윈도우 5개가 나온다. 이웃한 윈도우는 2칸이 겹친다.</p>",
      ex: `
줄: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

[0, 1, 2]  →  3
[1, 2, 3]  →  4
[2, 3, 4]  →  5
[3, 4, 5]  →  6
[4, 5, 6]  →  7       # 과거 3개(입력) → 바로 다음 값(타깃)`,
      code: [
        [String.raw`seq = np.arange(10)`, "→ `[0 1 2 3 4 5 6 7 8 9]`"],
        [String.raw`ds = keras.utils.timeseries_dataset_from_array(
    seq[:-3],
    targets=seq[3:],
    sequence_length=3,
    batch_size=2,
)`, "입력 줄 `[0..6]`, 타깃 줄 `[3..9]`. i번 칸에서 시작한 윈도우의 정답은 `targets[i]`"],
        [String.raw`for inputs, targets in ds:`, "배치 하나씩. 튜플을 두 변수로 푼다"],
        [String.raw`    print(inputs.shape, targets.shape)`, "→ `(2, 3) (2,)` 두 번, 마지막 배치는 `(1, 3) (1,)`. 윈도우가 5개라 2 + 2 + 1"],
      ],
      trap: "윈도우끼리 겹친다. 미리 다 만들면 메모리 낭비라서 필요할 때 잘라 주는 Dataset 을 쓴다.",
    },
    {
      id: "rate-length-delay", t: "sampling_rate · sequence_length · delay 를 숫자로",
      key: "`sampling_rate` = 몇 칸마다 하나 집나, `sequence_length` = 몇 개 집나. `delay` 는 인자가 아니라 ==첫 칸에서 타깃까지의 칸 수==를 담은 변수다.",
      fig: g_wide(SVG(636, 128, g_strip([0, 1, 2, 3, 4, 5, 6, 7], { x: 30, y: 42, cw: 44, ch: 30, hi: [0, 2, 4], tg: [6] }) +
        "<path d='M52 36v-8h88v8' fill='none' stroke='currentColor' stroke-width='1.5'/><text x='96' y='20' text-anchor='middle' font-size='12.5' font-weight='600'>sampling_rate = 2칸</text>" +
        ARW(52, 88, 316, 88, "var(--gc)") + "<text x='184' y='108' text-anchor='middle' font-size='12.5' font-weight='700'>delay = 6칸 (윈도우 첫 칸 → 타깃)</text>" +
        g_strip([""], { x: 400, y: 40, cw: 20, ch: 16, hi: [0] }) + "<text x='426' y='53' font-size='12.5'>집은 칸 3개 = sequence_length</text>" +
        g_strip([""], { x: 400, y: 64, cw: 20, ch: 16, tg: [0] }) + "<text x='426' y='77' font-size='12.5'>타깃 = 마지막 입력의 1스텝 뒤</text>",
        "줄 0~7 에서 0, 2, 4번 칸을 집고 6번 칸이 타깃. 첫 칸에서 타깃까지 delay 6칸"), 560),
      ex: `
작게:  sampling_rate=2, sequence_length=3, 타깃 = 마지막 입력의 1스텝 뒤
  줄 [0 1 2 3 4 5 6 7 ...]  →  입력 [0, 2, 4]  →  타깃 6
  delay = 2 × (3 + 1 - 1)  →  6

책:    10분 간격 기록
  sampling_rate   = 6     →  6칸마다 = 1시간에 하나
  sequence_length = 120   →  120시간 = 5일치
  delay = 6 × (120 + 24 - 1)  →  858칸
  마지막 입력 = 6 × 119 = 714칸째,  858 - 714 = 144칸 = 24시간 뒤`,
      code: [
        [String.raw`sampling_rate = 6`, "10분 × 6 = 1시간 간격으로 본다"],
        [String.raw`sequence_length = 120`, "윈도우 하나에 120개 = 5일"],
        [String.raw`delay = sampling_rate * (sequence_length + 24 - 1)`, "→ `858`  윈도우 첫 칸에서 타깃까지의 칸 수. 타깃은 마지막 입력의 24시간 뒤"],
        [String.raw`batch_size = 256`, "윈도우 256개가 배치 하나"],
      ],
      use: [
        ["책의 예제", "13장 기온 예측. 정답 줄을 `delay` 만큼 당겨 `targets` 로 넘긴다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter13_timeseries-forecasting.ipynb"],
        ["keras-io 날씨 예측", "같은 예나 데이터. `step = 6`, `past = 720` 에서 `sequence_length = 120` 을 구한다", "https://github.com/keras-team/keras-io/blob/master/examples/timeseries/timeseries_weather_forecasting.py"],
        ["`sequence_stride`", "윈도우 시작 칸의 간격. 기본값 1 이고, 키우면 윈도우끼리 덜 겹친다"],
      ],
      trap: "`sequence_length` 는 원본 칸 수가 아니라 ==집은 개수==다. 원본에서는 0번부터 714번 칸까지(약 5일)에 걸친다.",
    },
    {
      id: "from-array", t: "timeseries_dataset_from_array 인자 읽기",
      key: "첫 인자가 입력 줄, `targets` 가 정답 줄이다. ==i번 윈도우의 정답은 `targets[i]`== 라서 정답 줄을 `delay` 만큼 당겨서 넘긴다.",
      ex: `
배치 하나  →  samples (256, 120, 14)     # 윈도우 256개 × 120시각 × 값 14개
              targets (256,)             # 윈도우마다 기온 1개`,
      code: [
        [String.raw`train_dataset = keras.utils.timeseries_dataset_from_array(`, ""],
        [String.raw`    raw_data[:-delay],`, "입력 줄. 뒤 858칸은 정답이 없으니 뺀다"],
        [String.raw`    targets=temperature[delay:],`, "정답 줄. 858칸 당긴다 → `targets[i]` = 원본 `i + 858` 번 기온"],
        [String.raw`    sampling_rate=sampling_rate,`, "6칸마다 하나"],
        [String.raw`    sequence_length=sequence_length,`, "120개"],
        [String.raw`    shuffle=True,`, "윈도우를 내주는 순서만 섞는다. 윈도우 안의 시간 순서는 그대로"],
        [String.raw`    batch_size=batch_size,`, "256개씩 묶는다"],
        [String.raw`    start_index=0,`, "윈도우를 자를 구간의 시작"],
        [String.raw`    end_index=num_train_samples`, "구간의 끝. 훈련 구간 안에서만 자른다"],
        [String.raw`)`, ""],
      ],
    },
    {
      id: "time-split", t: "나누기 = 시간 순서로 자른다. 섞지 않는다",
      key: "검증·테스트는 훈련보다 ==나중 시각==이어야 한다. 섞어서 나누면 미래를 보고 과거를 맞히게 된다.",
      fig: g_wide(SVG(624, 112,
        "<rect x='10' y='10' width='300' height='46' style='fill:var(--gc);fill-opacity:.3;stroke:currentColor' stroke-width='1.5'/>" +
        "<rect x='310' y='10' width='150' height='46' style='fill:var(--gc);fill-opacity:.12;stroke:currentColor' stroke-width='1.5'/>" +
        "<rect x='460' y='10' width='150' height='46' style='fill:none;stroke:currentColor' stroke-width='1.5'/>" +
        [["훈련 50%", "210225줄", 160], ["검증 25%", "105112줄", 385], ["테스트 25%", "105114줄", 535]].map(([a, b, x]) =>
          "<text x='" + x + "' y='30' text-anchor='middle' font-size='14' font-weight='700'>" + a + "</text><text x='" + x + "' y='48' text-anchor='middle' font-size='12'>" + b + "</text>").join("") +
        ARW(10, 80, 610, 80) + "<text x='10' y='100' font-size='12.5'>과거</text><text x='610' y='100' text-anchor='end' font-size='12.5'>미래</text>" +
        "<text x='310' y='100' text-anchor='middle' font-size='12.5' font-weight='600'>시간 순서 그대로 자른다</text>",
        "시간 순서대로 앞 50% 훈련, 다음 25% 검증, 마지막 25% 테스트"), 500),
      ex: `
시간 →
[ 훈련 50%          | 검증 25%  | 테스트 25% ]
   210225줄           105112줄    105114줄       # 합 420451

작게: [1, 2, 3, 4, 5, 6, 7, 8]  →  훈련 [1, 2, 3, 4]  검증 [5, 6]  테스트 [7, 8]`,
      code: [
        [String.raw`num_train_samples = int(0.5 * len(raw_data))`, "앞 절반 → `210225`. `int` 는 소수점을 버린다"],
        [String.raw`num_val_samples = int(0.25 * len(raw_data))`, "→ `105112`"],
        [String.raw`num_test_samples = len(raw_data) - num_train_samples - num_val_samples`, "나머지 → `105114`"],
        [String.raw`val_dataset = keras.utils.timeseries_dataset_from_array(
    raw_data[:-delay],
    targets=temperature[delay:],
    sampling_rate=sampling_rate,
    sequence_length=sequence_length,
    shuffle=True,
    batch_size=batch_size,
    start_index=num_train_samples,
    end_index=num_train_samples + num_val_samples
)`, "같은 줄에서 구간만 바꾼다: 210225번부터 315337번 앞까지. 테스트는 `end_index` 없이 끝까지"],
      ],
      trap: "섞어 나누면 검증 샘플의 바로 앞뒤 시각이 훈련에 들어가 검증 점수가 가짜로 좋아진다.",
    },
    {
      id: "normalize", t: "정규화 = 훈련 구간의 평균·표준편차로",
      key: "열마다 평균을 빼고 표준편차로 나눈다. 통계는 ==훈련 구간에서만== 구하고 전체에 적용한다.",
      ex: `
기온 [10, 20, 30, 40],  훈련 구간 = 앞 2개 [10, 20]

평균 15, 표준편차 5
(전체 - 15) ÷ 5  →  [-1, 1, 3, 5]`,
      code: [
        [String.raw`mean = raw_data[:num_train_samples].mean(axis=0)`, "훈련 구간만 잘라 열별 평균 → `(14,)`"],
        [String.raw`raw_data -= mean`, "`-=` 는 제자리에서 뺀다. 브로드캐스팅으로 모든 줄에 적용"],
        [String.raw`std = raw_data[:num_train_samples].std(axis=0)`, "훈련 구간의 열별 표준편차 → `(14,)`"],
        [String.raw`raw_data /= std`, "전체 줄을 나눈다. shape 는 그대로 `(420451, 14)`"],
      ],
      use: [
        ["keras-io 날씨 예측", "`data[:train_split]` 의 mean · std 로 전체를 정규화한다", "https://github.com/keras-team/keras-io/blob/master/examples/timeseries/timeseries_weather_forecasting.py"],
        ["`Normalization` 층", "`adapt()` 로 평균 · 분산을 층에 담는다. 이때도 훈련 데이터만 넘긴다"],
      ],
      trap: "정답 줄 `temperature` 는 정규화하지 않았다. 그래서 MAE 가 그대로 °C 단위다.",
    },
    {
      id: "baseline", t: "상식 기준점 = '24시간 뒤 기온은 지금과 같다'",
      key: "모델 없이 찍은 답의 오차를 먼저 잰다. 이 숫자를 못 넘는 모델은 쓸모없다.",
      fig: PLOT({ x: [-12, 36], y: [7, 14], w: 500, h: 240, xt: [[-12, "12시간 전"], [0, "지금"], [24, "24시간 뒤"]], yt: [8, 10, 12, 14], yl: "기온 (°C)",
        fns: [{ f: x => 10 + x / 24 + 2 * Math.sin(Math.PI * x / 12), label: "실제 기온", at: 8, dx: 10, dy: -12, anchor: "start" },
          { f: [[0, 10], [24, 10]], arrow: true, c: "currentColor" }],
        pts: [{ x: 0, y: 10, label: "지금 10", dx: -9, dy: -8, anchor: "end" }, { x: 24, y: 10, label: "예측 10", hi: false, dx: 9, dy: 16 }, { x: 24, y: 11, label: "정답 11", dx: 9, dy: -6 }],
        alt: "지금 기온 10도를 24시간 뒤의 예측으로 그대로 쓴다. 정답은 11도라 오차 1" }) +
        "<p>지금 값을 오른쪽으로 그대로 옮긴 것이 예측이다. 정답과의 세로 간격이 오차다.</p>",
      ex: `
예측(지금 기온) [10, 12, 15]
정답(24시간 뒤) [11, 12, 18]
오차 절댓값     [ 1,  0,  3]   →  MAE = 4 ÷ 3 = 1.33

책 기준 검증 MAE  →  2.44°C       # 모든 모델의 비교 상대`,
      code: [
        [String.raw`def evaluate_naive_method(dataset):`, ""],
        [String.raw`    total_abs_err = 0.0
    samples_seen = 0`, "오차 합계와 샘플 수를 0에서 시작"],
        [String.raw`    for samples, targets in dataset:`, "samples `(256, 120, 14)`, targets `(256,)`"],
        [String.raw`        preds = samples[:, -1, 1] * std[1] + mean[1]`, "모든 윈도우의 `-1`(마지막 시각), 1번 열(기온) → `(256,)`. 정규화를 되돌려 °C 로"],
        [String.raw`        total_abs_err += np.sum(np.abs(preds - targets))`, "오차 절댓값을 전부 더한다"],
        [String.raw`        samples_seen += samples.shape[0]`, "이번 배치의 윈도우 수"],
        [String.raw`    return total_abs_err / samples_seen`, "평균 절대 오차(MAE)"],
      ],
      trap: "펴서 `Dense` 에 넣은 모델은 이 기준점 근처거나 조금 못하다. 펴는 순간 시간 순서가 사라진다.",
    },
  ],
});

LAB.add({
  id: "rnn", g: "seq", name: "순환 신경망 (RNN · LSTM · GRU)", en: "SimpleRNN / LSTM / GRU",
  one: "시퀀스를 한 스텝씩 읽으며, 지금까지 본 것을 '상태'에 담아 다음 스텝으로 넘긴다.",
  needs: ["timeseries", "dense", "activation", "regularize"],
  ctx: {
    key: "순환 층은 ==3겹 `(batch, timesteps, features)` 를 받아== 시간 축을 따라 읽고, 2겹으로 줄여 `Dense` 에 넘긴다.",
    fig: g_pipe([{ t: "LSTM(16)", s: "120스텝을 차례로 읽는다", hi: true }, { t: "Dense(1)", s: "기온 하나" }],
      ["(batch, 120, 14)", "(batch, 16)", "(batch, 1)"]) +
      "<p>순환 층 안에서는 같은 셀이 120번 돌고, 마지막 스텝의 상태 16칸만 밖으로 나온다.</p>",
  },
  mods: [
    {
      id: "loop", t: "RNN = for 루프 + 상태",
      key: "스텝마다 ==지금 입력과 이전 상태==를 합쳐 출력을 내고, 그 출력이 다음 스텝의 상태가 된다.",
      fig: g_unroll({ x: [1, 2, 3], h: ["1", "2.5", "4.25"], h0: "0" }) +
        "<p>셀 3개는 같은 가중치를 쓰는 셀 하나를 시간 순서로 펼쳐 그린 것이다. 위로 나간 출력이 옆으로도 넘어간다.</p>",
      ex: `
장난감: 가중치 W = 1, U = 0.5, b = 0, 활성화 없음
state = 1 × input + 0.5 × state

입력 [1, 2, 3],  처음 state = 0

t=0:  1 + 0.5 × 0     →  1
t=1:  2 + 0.5 × 1     →  2.5
t=2:  3 + 0.5 × 2.5   →  4.25      # 앞의 1, 2 가 조금씩 남아 있다`,
      code: [
        [String.raw`state_t = 0`, "처음엔 본 게 없다"],
        [String.raw`for input_t in input_sequence:`, "시각을 하나씩 꺼낸다"],
        [String.raw`    output_t = activation(dot(W, input_t) + dot(U, state_t) + b)`, "`Dense` 식에 `dot(U, state_t)` 하나가 더 붙었다"],
        [String.raw`    state_t = output_t`, "이번 출력이 다음 스텝의 상태"],
      ],
      trap: "W, U, b 는 모든 스텝이 ==같은 것==을 쓴다. 스텝마다 가중치가 따로 있지 않다.",
    },
    {
      id: "numpy", t: "넘파이로 쓴 SimpleRNN",
      key: "입력 32칸 → 출력 64칸. `W` 는 입력을, `U` 는 이전 상태를 64칸으로 바꾼다.",
      ex: `
W (64, 32) · input_t (32,)   →  (64,)
U (64, 64) · state_t (64,)   →  (64,)
b                               (64,)      # 셋을 더하고 tanh → output_t (64,)

가중치 수 = 64×32 + 64×64 + 64 = 2048 + 4096 + 64  →  6208`,
      code: [
        [String.raw`inputs = np.random.random((100, 32))`, "시각 100개 × 값 32개 (배치 축 없는 샘플 하나)"],
        [String.raw`state_t = np.zeros((64,))`, "처음 상태는 0 으로 채운 64칸"],
        [String.raw`W = np.random.random((64, 32))`, "입력용 가중치"],
        [String.raw`U = np.random.random((64, 64))`, "상태용 가중치"],
        [String.raw`b = np.random.random((64,))`, "편향"],
        [String.raw`successive_outputs = []`, "스텝별 출력을 모을 빈 리스트"],
        [String.raw`for input_t in inputs:`, "2겹 텐서를 `for` 로 돌리면 줄 하나씩 나온다 → `(32,)`"],
        [String.raw`    output_t = np.tanh(np.dot(W, input_t) + np.dot(U, state_t) + b)`, "`tanh` 는 값을 -1~1 로 누른다 → `(64,)`"],
        [String.raw`    successive_outputs.append(output_t)`, "리스트 끝에 붙인다. 다 돌면 64칸 벡터 100개"],
        [String.raw`    state_t = output_t`, "다음 스텝으로 넘긴다"],
      ],
      trap: "가중치 수에 timesteps(100)는 없다. 시퀀스가 길어져도 가중치는 6208개 그대로다.",
    },
    {
      id: "return-sequences", t: "return_sequences = 마지막만 줄까, 전부 줄까",
      key: "`False`(기본값)는 ==마지막 스텝의 출력만==, `True` 는 ==모든 스텝의 출력==을 돌려준다.",
      fig: ROW(g_unroll({ x: [1, 2, 3], h: ["1", "2.5", "4.25"], h0: "0", out: [2], gap: 34, cap: "False → 4.25" }),
        g_unroll({ x: [1, 2, 3], h: ["1", "2.5", "4.25"], h0: "0", gap: 34, cap: "True → [1, 2.5, 4.25]" })),
      ex: `
위 장난감의 스텝별 출력: 1, 2.5, 4.25

return_sequences=False  →  4.25              # 마지막만
return_sequences=True   →  [1, 2.5, 4.25]    # 전부

입력 (batch, 120, 14),  units = 16
False  →  (batch, 16)
True   →  (batch, 120, 16)`,
      code: [
        [String.raw`num_features = 14`, "시각마다 값 14개"],
        [String.raw`steps = 120`, "시각 120개"],
        [String.raw`inputs = keras.Input(shape=(steps, num_features))`, "→ `(None, 120, 14)`. `None` 은 배치 크기"],
        [String.raw`outputs = layers.SimpleRNN(16)(inputs)`, "마지막 스텝만 → `(None, 16)`. 시간 축이 사라진다"],
        [String.raw`outputs = layers.SimpleRNN(16, return_sequences=True)(inputs)`, "모든 스텝 → `(None, 120, 16)`"],
      ],
      use: [
        ["시퀀스 → 값 하나", "분류 · 회귀. 마지막 순환 층은 기본값 `False` 로 둔다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter13_timeseries-forecasting.ipynb"],
        ["스텝마다 예측", "`True` 인 층 뒤에 `Dense` 를 붙이면 스텝마다 따로 적용된다", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/addition_rnn.py"],
        ["seq2seq 디코더", "`return_sequences=True, return_state=True` 로 출력과 상태를 함께 받는다", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/lstm_seq2seq.py"],
      ],
      trap: "첫 숫자 `16` 은 `units`, 곧 상태(출력)의 칸 수다. timesteps 와 상관없다.",
    },
    {
      id: "lstm", t: "LSTM = 오래 기억하는 통로 c 를 따로 둔다",
      key: "`SimpleRNN` 은 긴 시퀀스에서 앞쪽을 잊는다. LSTM 은 ==별도 통로 `c`== 에 정보를 실어 두고, 게이트가 0~1 을 곱해 통과량을 정한다.",
      fig: g_wide(SVG(640, 170,
        "<text x='320' y='16' text-anchor='middle' font-size='12.5' opacity='.85'>통로 c · 스텝을 건너 옆으로 흐른다</text>" +
        "<text x='8' y='59' font-size='14' font-weight='700' style='font-family:var(--mono)'>c = [2, 4]</text>" + ARW(100, 54, 172, 54, "var(--gc)") +
        "<circle cx='190' cy='54' r='16' style='fill:var(--gc);fill-opacity:.2;stroke:currentColor' stroke-width='1.5'/><text x='190' y='60' text-anchor='middle' font-size='18' font-weight='700'>×</text>" +
        ARW(208, 54, 372, 54, "var(--gc)") + "<text x='290' y='44' text-anchor='middle' font-size='13' font-weight='600' style='font-family:var(--mono)'>[2, 0]</text>" +
        "<circle cx='390' cy='54' r='16' style='fill:var(--gc);fill-opacity:.2;stroke:currentColor' stroke-width='1.5'/><text x='390' y='60' text-anchor='middle' font-size='18' font-weight='700'>+</text>" +
        ARW(408, 54, 462, 54, "var(--gc)") + "<text x='468' y='59' font-size='14' font-weight='700' style='font-family:var(--mono)'>c_next = [2, -0.5]</text>" +
        ARW(190, 112, 190, 72) + "<text x='190' y='130' text-anchor='middle' font-size='13.5' font-weight='700' style='font-family:var(--mono)'>f = [1, 0]</text>" +
        "<text x='190' y='150' text-anchor='middle' font-size='12.5'>잊기 게이트 · 얼마나 남길까</text>" +
        ARW(390, 112, 390, 72) + "<text x='390' y='130' text-anchor='middle' font-size='13.5' font-weight='700' style='font-family:var(--mono)'>i × k = [0, -0.5]</text>" +
        "<text x='390' y='150' text-anchor='middle' font-size='12.5'>입력 게이트 × 후보 · 얼마나 올릴까</text>",
        "통로 c 의 값 [2, 4] 에 잊기 게이트 [1, 0] 을 곱해 [2, 0], 여기에 입력 게이트와 후보의 곱 [0, -0.5] 를 더해 [2, -0.5]"), 560) +
        "<p>통로의 값은 곱하기 한 번, 더하기 한 번만 거친다. 게이트가 1 이면 그대로 지나간다.</p>",
      ex: `
c = [2, 4]        # 통로에 실려 있던 값
f = [1, 0]        # 잊기:  1 = 그대로 둔다, 0 = 지운다
i = [0, 1]        # 입력:  0 = 안 올린다, 1 = 올린다
k = [0.5, -0.5]   # 새로 올릴 후보

c_next = i × k + c × f
       = [0 × 0.5 + 2 × 1,  1 × (-0.5) + 4 × 0]
       →  [2, -0.5]              # 앞 칸은 그대로 지나갔고, 뒤 칸은 새 값으로 바뀌었다`,
      code: [
        [String.raw`i_t = activation(dot(state_t, Ui) + dot(input_t, Wi) + bi)`, "입력 게이트: 새 값을 얼마나 올릴까"],
        [String.raw`f_t = activation(dot(state_t, Uf) + dot(input_t, Wf) + bf)`, "잊기 게이트: 통로의 값을 얼마나 남길까"],
        [String.raw`k_t = activation(dot(state_t, Uk) + dot(input_t, Wk) + bk)`, "통로에 올릴 후보 값"],
        [String.raw`c_t+1 = i_t * k_t + c_t * f_t`, "다음 통로 = 새로 올린 것 + 남긴 것. `*` 는 자리끼리 곱"],
        [String.raw`output_t = activation(c_t) * activation(
    dot(input_t, Wo) + dot(state_t, Uo) + bo)`, "출력 게이트: 통로의 값을 얼마나 꺼낼까. 케라스 `LSTM` 은 방금 갱신한 통로 값에 tanh 를 씌워 곱한다"],
      ],
      use: [
        ["게이트의 활성화", "`recurrent_activation` 기본값 sigmoid. 0~1 이라 통과량으로 곱한다"],
        ["후보 · 출력의 활성화", "`activation` 기본값 tanh. 값을 -1~1 로 누른다"],
        ["`return_state=True`", "출력 뒤에 상태 `h` 와 통로 `c` 를 따로 돌려준다. 디코더의 초기 상태로 넘긴다", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/lstm_seq2seq.py"],
      ],
      trap: "의사 코드다(`c_t+1` 은 파이썬 문법이 아니다). 줄마다 `SimpleRNN` 식과 같은 모양이라 W·U·b 가 4벌이다.",
    },
    {
      id: "lstm-gru", t: "쓸 때는 층 이름만 바꾼다. GRU = 가벼운 LSTM",
      key: "`SimpleRNN` → `LSTM` → `GRU` 는 ==자리만 바꿔 끼우면== 된다. 입출력 shape 는 셋이 같다.",
      ex: `
입력 (batch, 120, 14),  units = 16   →  출력 셋 다 (batch, 16)

            W·U·b 묶음     가중치 수 (입력 14, units 16)
SimpleRNN   1벌           14×16 + 16×16 + 16      →  496
LSTM        4벌           4 × 496                 →  1984
GRU         3벌           3 × (496 + 16)          →  1536     # 케라스는 편향이 2벌

기준점 2.44  →  LSTM(16) 하나로 검증 MAE 2.36°C     # 책 기준`,
      code: [
        [String.raw`inputs = keras.Input(shape=(sequence_length, raw_data.shape[-1]))`, "`raw_data.shape[-1]` 은 마지막 축의 칸 수 = 14 → `(None, 120, 14)`"],
        [String.raw`x = layers.LSTM(16)(inputs)`, "마지막 스텝의 출력 → `(None, 16)`. `layers.GRU(16)` 으로 바꿔도 shape 는 같다"],
        [String.raw`outputs = layers.Dense(1)(x)`, "숫자 하나(기온). 회귀라서 활성화 없음 → `(None, 1)`"],
        [String.raw`model = keras.Model(inputs, outputs)`, ""],
        [String.raw`model.compile(optimizer="adam", loss="mse", metrics=["mae"])`, "손실은 제곱 오차, 눈으로 볼 지표는 절대 오차(°C)"],
      ],
      use: [
        ["책의 예제", "13장. `LSTM(16)` → `Dense(1)`, 쌓을 때는 `GRU(32)` 두 층", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter13_timeseries-forecasting.ipynb"],
        ["keras-io 날씨 예측", "같은 예나 데이터에 `LSTM(32)` → `Dense(1)`, 손실 `mse`", "https://github.com/keras-team/keras-io/blob/master/examples/timeseries/timeseries_weather_forecasting.py"],
        ["GRU 를 고를 때", "같은 units 에서 가중치가 LSTM 의 3/4 쯤이다(1536 대 1984)"],
      ],
      trap: "게이트 이름(잊기·입력·출력)은 설계 의도일 뿐이다. 실제로 무엇을 하는지는 학습된 가중치가 정한다.",
    },
    {
      id: "recurrent-dropout", t: "recurrent_dropout = 모든 스텝에 같은 마스크",
      key: "스텝마다 다른 칸을 끄면 스텝을 건너 전달되는 신호가 망가진다. ==같은 칸을 끝까지== 끈다.",
      fig: ROW(M([[1, 0, 1, 1], [0, 1, 1, 0], [1, 1, 0, 1]], { hi: [[0, 1], [1, 0], [1, 3], [2, 2]], cap: "스텝마다 다른 마스크" }), "vs",
        M([[1, 0, 1, 1], [1, 0, 1, 1], [1, 0, 1, 1]], { hi: [[0, 1], [1, 1], [2, 1]], cap: "순환 드롭아웃 · 같은 마스크", cls: "c" })) +
        "<p>줄 = 스텝(t=0, 1, 2), 열 = 상태의 칸. 색칠한 0 이 끈 칸이다. 오른쪽은 같은 열만 내내 꺼져 나머지 칸의 신호가 끝까지 이어진다.</p>",
      ex: `
1 = 통과, 0 = 끔

보통 드롭아웃을 스텝마다      순환 드롭아웃
t=0  [1, 0, 1, 1]            t=0  [1, 0, 1, 1]
t=1  [0, 1, 1, 0]            t=1  [1, 0, 1, 1]
t=2  [1, 1, 0, 1]            t=2  [1, 0, 1, 1]     # 같은 마스크

LSTM 2.36  →  드롭아웃을 넣으면 검증 MAE 2.27°C     # 책 기준`,
      code: [
        [String.raw`inputs = keras.Input(shape=(sequence_length, raw_data.shape[-1]))`, "`(None, 120, 14)`"],
        [String.raw`x = layers.LSTM(32, recurrent_dropout=0.25)(inputs)`, "스텝 사이로 넘어가는 상태의 25% 를 끈다 → `(None, 32)`"],
        [String.raw`x = layers.Dropout(0.5)(x)`, "순환 층을 나온 뒤에는 보통 드롭아웃"],
        [String.raw`outputs = layers.Dense(1)(x)`, "→ `(None, 1)`"],
      ],
      trap: "드롭아웃을 넣으면 과대적합이 늦게 온다. 그래서 에포크를 10 → 50 으로 늘려 훈련한다.",
    },
    {
      id: "stack", t: "층 쌓기 = 중간 층은 return_sequences=True",
      key: "뒤 순환 층도 `(batch, timesteps, features)` 를 받아야 한다. 앞 층이 ==모든 스텝==을 넘겨야 한다.",
      fig: g_pipe([{ t: "GRU(32)", s: "return_sequences=True", hi: true }, { t: "GRU(32)", s: "마지막 스텝만" }, { t: "Dense(1)" }],
        ["(batch, 120, 14)", "(batch, 120, 32)", "(batch, 32)", "(batch, 1)"]),
      ex: `
(batch, 120, 14)
  GRU(32, return_sequences=True)   →  (batch, 120, 32)     # 시간 축이 살아 있다
  GRU(32)                          →  (batch, 32)          # 마지막 층은 마지막 스텝만
  Dense(1)                         →  (batch, 1)`,
      code: [
        [String.raw`inputs = keras.Input(shape=(sequence_length, raw_data.shape[-1]))`, "`(None, 120, 14)`"],
        [String.raw`x = layers.GRU(32, recurrent_dropout=0.5, return_sequences=True)(inputs)`, "중간 층: 전부 넘긴다 → `(None, 120, 32)`"],
        [String.raw`x = layers.GRU(32, recurrent_dropout=0.5)(x)`, "마지막 순환 층 → `(None, 32)`"],
        [String.raw`x = layers.Dropout(0.5)(x)`, ""],
        [String.raw`outputs = layers.Dense(1)(x)`, "→ `(None, 1)`"],
      ],
      trap: "첫 층에서 `return_sequences=True` 를 빼면 `(None, 32)` 가 나와 둘째 순환 층이 오류를 낸다(3겹이 필요한데 2겹).",
    },
    {
      id: "bidirectional", t: "Bidirectional = 앞→뒤, 뒤→앞 을 이어 붙인다",
      key: "같은 층을 2개 만들어 하나는 순서대로, 하나는 거꾸로 읽고 ==출력을 이어 붙인다==. 칸 수가 units × 2 가 된다.",
      fig: g_wide(SVG(580, 132, [["정방향 LSTM(16)", [1, 2, 3], 12], ["역방향 LSTM(16)", [3, 2, 1], 78]].map(([t, v, y]) =>
        "<text x='4' y='" + (y + 23) + "' font-size='13' font-weight='700'>" + t + "</text>" +
        v.map((n, i) => g_strip([n], { x: 138 + i * 58, y: y, cw: 34, ch: 34, hi: [0] }) + ARW(174 + i * 58, y + 17, 194 + i * 58 + (i === 2 ? 14 : 0), y + 17)).join("") +
        figBox(326, y - 1, 66, 36, "16칸")).join("") +
        ARW(394, 29, 436, 56) + ARW(394, 95, 436, 70) + figBox(438, 40, 134, 46, "32칸", "이어 붙임 (concat)", true),
        "정방향은 1, 2, 3 순서로, 역방향은 3, 2, 1 순서로 읽어 16칸씩 내고 이어 붙여 32칸"), 520) +
        "<p>두 층은 가중치를 따로 갖는다. 읽는 순서만 반대다.</p>",
      ex: `
입력 순서      [1, 2, 3]
정방향이 읽는 순서  1 → 2 → 3    →  출력 16칸
역방향이 읽는 순서  3 → 2 → 1    →  출력 16칸
이어 붙이면                      →  32칸

Bidirectional(LSTM(16))  →  (batch, 32)`,
      code: [
        [String.raw`inputs = keras.Input(shape=(sequence_length, raw_data.shape[-1]))`, "`(None, 120, 14)`"],
        [String.raw`x = layers.Bidirectional(layers.LSTM(16))(inputs)`, "층을 인자로 넘겨 감싼다. 16 + 16 → `(None, 32)`"],
        [String.raw`outputs = layers.Dense(1)(x)`, "→ `(None, 1)`"],
      ],
      use: [
        ["책의 예제", "14장 리뷰 분류. `Embedding` 뒤에 `Bidirectional(LSTM(64))` → `(None, 128)`", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter14_text-classification.ipynb"],
        ["keras-io IMDB", "양방향 LSTM 두 층. 첫 층만 `return_sequences=True`", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/bidirectional_lstm_imdb.py"],
        ["`merge_mode`", "기본값 `\"concat\"`. `\"sum\"` 으로 바꾸면 칸 수가 units 그대로다"],
      ],
      trap: "기온에서는 도움이 안 된다(최근 값이 가장 중요한데 거꾸로 읽으면 그게 가장 먼저 잊힌다). 텍스트에서는 잘 통한다.",
    },
  ],
});

LAB.add({
  id: "tokenizer", g: "seq", name: "토큰화", en: "Tokenization / TextVectorization",
  one: "글을 조각(토큰)으로 자르고 조각마다 번호를 붙인다. 모델은 번호만 받는다.",
  needs: ["dataset"],
  ctx: {
    key: "토큰화는 ==모델 앞의 전처리==다. 문자열을 정수 번호로 바꾸며, 사전은 훈련 전에 `adapt()` 로 한 번 만들고 역전파와 무관하다.",
    fig: g_pipe([{ t: "TextVectorization", s: "표준화 → 분할 → 인덱싱", hi: true }, { t: "Embedding" }, { t: "양방향 LSTM" }, { t: "Dense(1)" }],
      ["(batch,) 문자열", "(batch, 600) 정수", "(batch, 600, 64)", "(batch, 128)", "(batch, 1)"]) +
      "<p>글 하나가 번호 600개가 된다. 그 뒤부터가 가중치를 가진 모델이다.</p>",
  },
  mods: [
    {
      id: "three-steps", t: "텍스트 → 토큰 → 번호. 세 단계",
      key: "==표준화==(소문자로) → ==분할==(조각내기) → ==인덱싱==(사전에서 번호 찾기). 사전에 없는 조각은 `[UNK]` 번호가 된다.",
      fig: g_pipe([{ t: "표준화", s: "소문자로" }, { t: "분할", s: "조각내기" }, { t: "인덱싱", s: "사전에서 번호 찾기" }],
        ['"The cat sat."', '"the cat sat."', '["the", "cat", "sat", "."]', "[1, 2, 3, 4]"]),
      ex: `
사전: {"[UNK]": 0, "the": 1, "cat": 2, "sat": 3, ".": 4}

"The cat sat."
  표준화  →  "the cat sat."
  분할    →  ["the", "cat", "sat", "."]
  인덱싱  →  [1, 2, 3, 4]

"The dog sat."  →  [1, 0, 3, 4]       # dog 는 사전에 없다 → 0번 [UNK]`,
      code: [
        [String.raw`class WordTokenizer:`, ""],
        [String.raw`    def __init__(self, vocabulary):
        self.vocabulary = vocabulary
        self.unk_id = vocabulary["[UNK]"]`, "사전(딕셔너리: 토큰 → 번호)을 받아 둔다. `[UNK]` 의 번호도 따로 기억"],
        [String.raw`    def standardize(self, inputs):
        return inputs.lower()`, "전부 소문자로"],
        [String.raw`    def split(self, inputs):
        return re.findall(r"[\w]+|[.,!?;]", inputs)`, "`findall` 은 패턴에 맞는 조각을 전부 리스트로. 패턴 = 글자 덩어리, 또는 구두점 하나"],
        [String.raw`    def index(self, tokens):
        return [self.vocabulary.get(t, self.unk_id) for t in tokens]`, "`.get(t, 기본값)` 은 t 가 없으면 기본값을 준다. 컴프리헨션으로 토큰마다 번호를 찾는다"],
        [String.raw`    def __call__(self, inputs):
        inputs = self.standardize(inputs)
        tokens = self.split(inputs)
        indices = self.index(tokens)
        return indices`, "`__call__` 이 있으면 객체를 함수처럼 부를 수 있다: `tokenizer(\"The cat sat.\")` → `[1, 2, 3, 4]`"],
      ],
      trap: "번호의 크기에는 뜻이 없다. 3번이 2번보다 '크다'거나 '비슷하다'는 뜻이 아니다.",
    },
    {
      id: "levels", t: "무엇을 토큰으로 삼나: 문자 · 단어 · 부분 단어",
      key: "조각이 작을수록 사전은 작고 시퀀스는 길다. 부분 단어는 ==자주 나오는 단어는 통째로, 드문 단어는 조각으로== 자른다.",
      fig: g_wide(SVG(560, 122, [["문자", ["t", "h", "e", "_", "c", "a", "t", "s", "_", "s", "a", "t"], "토큰 12개"], ["단어", ["the", "cats", "sat"], "토큰 3개"], ["부분 단어", ["the", "cat", "s", "sat"], "토큰 4개"]].map(([t, toks, c], i) =>
        "<text x='4' y='" + (26 + i * 40) + "' font-size='13.5' font-weight='700'>" + t + "</text>" + g_chips(toks, 84, 8 + i * 40) +
        "<text x='552' y='" + (26 + i * 40) + "' text-anchor='end' font-size='13' font-weight='600'>" + c + "</text>").join(""),
        "the cats sat 을 문자로 자르면 12개, 단어로 3개, 부분 단어로 the, cat, s, sat 4개"), 500) +
        "<p>같은 글 \"the cats sat\" 을 세 가지로 잘랐다. _ 는 공백이다.</p>",
      ex: `
"the cats sat"

문자       →  t h e _ c a t s _ s a t         # 토큰 12개, 사전 수십 개, 모르는 단어 없음
단어       →  the / cats / sat                # 토큰 3개, 사전이 끝없이 커짐, 없으면 [UNK]
부분 단어  →  the / cat / s / sat             # 토큰 4개, 사전 크기를 직접 정함

부분 단어가 어디서 잘리는지는 사전에 따라 다르다`,
      code: [
        [String.raw`re.findall(r".", "the cats sat")`, "`.` 은 아무 글자 하나. 공백도 토큰이 된다 → 12개"],
        [String.raw`re.findall(r"[\w]+|[.,!?;]", "the cats sat")`, "→ `['the', 'cats', 'sat']`"],
      ],
      use: [
        ["GPT-2", "KerasHub `GPT2Tokenizer` 는 `BytePairTokenizer`(BPE) 를 상속한다"],
        ["BERT", "`BertTokenizer` 는 `WordPieceTokenizer`. 단어 중간 조각에 `##` 를 붙인다: cat, ##s"],
        ["Gemma", "`GemmaTokenizer` 는 `SentencePieceTokenizer` 를 상속한다"],
        ["작은 GPT 만들기", "`compute_word_piece_vocabulary` 로 사전을 만들어 `WordPieceTokenizer` 에 넘긴다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/text_generation_gpt.py"],
      ],
      trap: "오늘날의 LLM 은 거의 모두 부분 단어 토큰화를 쓴다.",
    },
    {
      id: "bpe", t: "BPE = 가장 자주 붙어 나오는 쌍을 하나로 합친다",
      key: "글자 단위에서 시작해 ==제일 흔한 이웃 쌍==을 합치는 일을, 사전이 원하는 크기가 될 때까지 반복한다.",
      fig: BARS({ v: [7, 5, 3, 3, 2], labels: ["l o", "o w", "n e", "e w", "o t"], hi: [0], dec: 0, bw: 52, cap: "이웃 쌍의 횟수 · 가장 많은 (l, o) 를 lo 로 합친다" }),
      ex: `
단어 횟수: {"l o w": 5, "l o t": 2, "n e w": 3}

쌍 세기:  (l,o) 7   (o,w) 5   (o,t) 2   (n,e) 3   (e,w) 3
1회 병합 (l,o)   →  {"lo w": 5, "lo t": 2, "n e w": 3}

쌍 세기:  (lo,w) 5  (lo,t) 2  (n,e) 3   (e,w) 3
2회 병합 (lo,w)  →  {"low": 5, "lo t": 2, "n e w": 3}

사전에 추가된 토큰: "lo", "low"`,
      code: [
        [String.raw`def count_pairs(counts):`, "counts: {공백으로 띄운 단어: 횟수}"],
        [String.raw`    pairs = collections.Counter()`, "없는 키도 0 에서 시작하는 세기용 딕셔너리"],
        [String.raw`    for word, freq in counts.items():`, "`.items()` 는 (키, 값) 쌍을 준다"],
        [String.raw`        symbols = word.split()`, "`\"l o w\"` → `['l', 'o', 'w']`"],
        [String.raw`        for pair in zip(symbols[:-1], symbols[1:]):`, "한 칸 어긋나게 짝지어 이웃 쌍을 만든다 → `('l','o')`, `('o','w')`"],
        [String.raw`            pairs[pair] += freq`, "단어 횟수만큼 더한다"],
        [String.raw`    return pairs`, ""],
        [String.raw`pairs = count_pairs(counts)`, ""],
        [String.raw`first, second = max(pairs, key=pairs.get)`, "값(횟수)이 가장 큰 키를 고른다 → `('l', 'o')`. 튜플을 두 변수로 푼다"],
        [String.raw`counts = merge_pair(counts, first, second)`, "`merge_pair` 는 따로 정의한 도우미 함수다. 모든 단어에서 `l o` 를 `lo` 로 바꾼다"],
      ],
      trap: "처음 보는 단어도 사전의 조각으로 쪼개져 `[UNK]` 를 피한다. 글자 자체가 사전에 없을 때만 `[UNK]` 가 된다.",
    },
    {
      id: "adapt", t: "adapt() = 데이터를 훑어 사전을 만든다",
      key: "`TextVectorization` 층은 `adapt()` 때 단어를 세어 ==자주 나온 순으로== 번호를 붙인다. 0번은 패딩, 1번은 `[UNK]` 로 비워 둔다.",
      fig: BARS({ v: [3, 2, 1], labels: ["the → 2번", "cat → 3번", "sat → 4번"], hi: [0], dec: 0, bw: 74, cap: "단어 횟수 · 많이 나온 순서로 2번부터" }),
      ex: `
adapt 에 넣은 글:  "the cat sat" / "the cat" / "the"
횟수:  the 3,  cat 2,  sat 1

사전  →  0: ""(패딩)   1: [UNK]   2: the   3: cat   4: sat

"The dog sat!"  →  [2, 1, 4]        # 소문자로, 구두점 제거, dog 는 [UNK]`,
      code: [
        [String.raw`max_length = 600`, ""],
        [String.raw`max_tokens = 30_000`, "`_` 는 자릿수 구분용. 30000 과 같다"],
        [String.raw`text_vectorization = layers.TextVectorization(`, "표준화·분할·인덱싱을 한 층이 다 한다"],
        [String.raw`    max_tokens=max_tokens,`, "사전 크기 상한. 패딩 · `[UNK]` 2칸을 포함해 30000칸. 밀려난 단어는 `[UNK]`"],
        [String.raw`    split="whitespace",`, "공백으로 자른다(단어 토큰화)"],
        [String.raw`    output_mode="int",`, "출력은 번호의 줄"],
        [String.raw`    output_sequence_length=max_length,`, "길이를 600 으로 맞춘다"],
        [String.raw`)`, ""],
        [String.raw`train_ds_no_labels = train_ds.map(lambda x, y: x)`, "`lambda x, y: x` 는 (글, 레이블) 에서 글만 남기는 이름 없는 함수"],
        [String.raw`text_vectorization.adapt(train_ds_no_labels)`, "훈련 글을 훑어 사전을 만든다. 가중치 학습이 아니라 단어 세기다"],
      ],
      use: [
        ["keras-io 텍스트 분류", "`adapt(text_ds)` 뒤 `output_mode=\"int\"` 번호를 `Embedding` 에 넣는다", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/text_classification_from_scratch.py"],
        ["`standardize`", "기본값은 소문자 + 구두점 제거. `<br />` 같은 태그는 함수를 넘겨 지운다", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/text_classification_from_scratch.py"],
        ["`vocabulary=`", "이미 만든 사전을 넘기면 `adapt()` 없이 같은 번호를 쓴다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter14_text-classification.ipynb"],
      ],
      trap: "`adapt()` 는 훈련 데이터로만 한다. 직접 만든 `WordTokenizer` 예시와 달리 여기서는 `[UNK]` 가 1번이다.",
    },
    {
      id: "padding", t: "패딩 = 짧으면 0 으로 채우고, 길면 자른다",
      key: "배치는 네모난 텐서라서 ==문장 길이가 같아야== 한다. `output_sequence_length` 에 맞춘다.",
      fig: ROW(M([2, 3, 4], { cap: "3개 · 짧다" }), "→", M([2, 3, 4, 0, 0], { hi: [[0, 3], [0, 4]], cap: "(5,) · 뒤를 0 으로 채움" })) + "<div style='height:14px'></div>" +
        ROW(M([2, 3, 4, 2, 3, 4, 2], { hi: [[0, 5], [0, 6]], cap: "7개 · 길다", cls: "b" }), "→", M([2, 3, 4, 2, 3], { cap: "(5,) · 뒤 2개를 자름", cls: "b" })),
      ex: `
output_sequence_length = 5

"the cat sat"                  →  [2, 3, 4, 0, 0]     # 뒤를 0 으로 채움
"the cat sat the cat sat the"  →  [2, 3, 4, 2, 3]     # 5개만 남기고 뒤를 자름

배치: 글 32개  →  (32, 600) 정수`,
      code: [
        [String.raw`sequence_train_ds = train_ds.map(`, "`map` 은 배치마다 함수를 적용한 새 Dataset 을 만든다"],
        [String.raw`    lambda x, y: (text_vectorization(x), y), num_parallel_calls=8`, "글 x 만 번호로 바꾸고 레이블 y 는 그대로. 8개 작업으로 나눠 처리"],
        [String.raw`)`, ""],
        [String.raw`for inputs, targets in sequence_train_ds:`, ""],
        [String.raw`    print(inputs.shape)`, "→ `(32, 600)`  문자열 32개가 번호 600개짜리 줄 32개로"],
        [String.raw`    break`, "첫 배치만 본다"],
      ],
      trap: "0 은 단어가 아니라 '빈칸'이다. 뒤 층이 이걸 무시하게 하려면 `Embedding(mask_zero=True)` 를 쓴다.",
    },
    {
      id: "output-mode", t: "output_mode: multi_hot(집합) vs int(시퀀스)",
      key: "`\"multi_hot\"` 은 ==어떤 단어가 있었나==만 0/1 로, `\"int\"` 는 ==번호를 순서대로== 낸다.",
      fig: ROW(M([["[UNK]", "the", "cat", "sat"], [0, 1, 1, 0]], { hi: [[1, 1], [1, 2]], cap: "multi_hot (4,) = 사전 크기" }), "vs",
        M([["the", "cat", "the"], [2, 3, 2]], { cap: "int (3,) = 단어 수", cls: "b" })) +
        "<p>\"the cat the\" 한 줄. 윗줄은 설명용 이름표이고 층이 내는 값은 아랫줄이다.</p>",
      ex: `
"the cat the"

multi_hot  →  [UNK] the cat sat
              [ 0,   1,  1,  0 ]      # 길이 = 사전 크기. 순서·횟수는 버린다
int        →  [2, 3, 2]               # 길이 = 단어 수. 순서가 남는다

배치 shape:  multi_hot (32, 20000)   /   int (32, 600)`,
      code: [
        [String.raw`max_tokens = 20_000`, ""],
        [String.raw`text_vectorization = layers.TextVectorization(
    max_tokens=max_tokens,
    split="whitespace",
    output_mode="multi_hot",
)`, "글 하나 → 길이 20000 의 0/1 벡터. `output_sequence_length` 가 필요 없다"],
        [String.raw`text_vectorization.adapt(train_ds_no_labels)`, "사전 만들기"],
        [String.raw`inputs = keras.Input(shape=(max_tokens,))`, "`(None, 20000)`"],
        [String.raw`outputs = layers.Dense(1, activation="sigmoid")(inputs)`, "0/1 벡터는 바로 `Dense` 에 넣는다 → `(None, 1)` 긍정일 확률"],
      ],
      use: [
        ["집합 모델", "`multi_hot` → `Dense`. 순서를 버려도 되는 분류의 가벼운 기준 모델", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter14_text-classification.ipynb"],
        ["시퀀스 모델", "`int` → `Embedding` → 순환 층이나 트랜스포머"],
        ["`count` · `tf_idf`", "0/1 대신 횟수나, 드문 단어일수록 큰 값을 넣는다"],
      ],
      trap: "multi_hot 은 `Dense` 로, int 는 `Embedding` 으로 간다. 책 기준 이 `Dense` 하나짜리 모델이 테스트 정확도 약 88%다.",
    },
    {
      id: "bigram", t: "바이그램 = 이웃한 두 단어도 토큰으로",
      key: "집합 모델은 순서를 버려서 단어가 같으면 같은 글로 본다. ==두 단어 쌍==을 토큰에 넣어 순서를 조금 되살린다.",
      fig: M([["", "not", "good", "bad", "not good", "not bad"], ["\"not good bad\"", 1, 1, 1, 1, 0], ["\"not bad good\"", 1, 1, 1, 0, 1]],
        { hi: [[1, 4], [1, 5], [2, 4], [2, 5]], cap: "단어 칸은 두 글이 같다 · 쌍 칸에서 갈린다" }) +
        "<p>쌍 칸은 일부만 그렸다. 단어만 세면 두 글의 벡터가 똑같다.</p>",
      ex: `
"this is not bad"

ngrams 없음  →  this, is, not, bad                              # 4개
ngrams=2     →  this, is, not, bad, this is, is not, not bad    # 4 + 3 = 7개

"not bad" 가 토큰 하나가 된다
책 기준 테스트 정확도: 88%  →  90%`,
      code: [
        [String.raw`max_tokens = 30_000`, "쌍까지 들어가니 사전을 20000 → 30000 으로 키운다"],
        [String.raw`text_vectorization = layers.TextVectorization(`, ""],
        [String.raw`    max_tokens=max_tokens,`, ""],
        [String.raw`    split="whitespace",`, ""],
        [String.raw`    output_mode="multi_hot",`, "여전히 0/1 벡터 → `(32, 30000)`"],
        [String.raw`    ngrams=2,`, "단어 1개짜리와 2개짜리를 모두 토큰으로"],
        [String.raw`)`, ""],
        [String.raw`text_vectorization.adapt(train_ds_no_labels)`, "쌍도 세어서 사전에 넣는다"],
      ],
      trap: "데이터가 적을 때는 이 단순한 모델이 양방향 LSTM(책 기준 87%)을 이긴다.",
    },
  ],
});

LAB.add({
  id: "embedding", g: "seq", name: "임베딩", en: "Embedding",
  one: "토큰 번호를 실수 벡터로 바꾸는 표. 번호로 그 줄을 꺼낸다.",
  needs: ["tokenizer", "rnn"],
  ctx: {
    key: "임베딩은 ==텍스트 모델의 첫 층==이다. 토큰화가 낸 정수 번호를 받아 실수 벡터로 바꾸고, 그 뒤의 층은 모두 이 벡터를 읽는다.",
    fig: g_pipe([{ t: "Embedding(30000, 64)", s: "번호마다 표의 한 줄", hi: true }, { t: "양방향 LSTM(64)" }, { t: "Dense(1)" }],
      ["(batch, 600) 정수", "(batch, 600, 64) 실수", "(batch, 128)", "(batch, 1)"]) +
      "<p>정수가 실수로 바뀌는 곳은 여기 하나뿐이다. 표 (30000, 64) 는 이 층의 가중치다.</p>",
  },
  mods: [
    {
      id: "lookup", t: "임베딩 = 표에서 그 번호 줄을 꺼낸다",
      key: "표의 shape 는 ==(사전 크기, 차원)==. 번호 3 이 들어오면 3번 줄을 그대로 내준다. 계산이 아니라 찾기다.",
      fig: ROW(M([3], { cap: "번호", cls: "b" }), "→", M([[0.0, 0.1], [0.2, 0.5], [0.9, 0.2], [0.8, 0.3], [0.1, 0.9]], { cap: "표 (5, 2) · 줄 번호 0~4", hi: [[3, 0], [3, 1]] }), "→", M([0.8, 0.3], { cap: "벡터 (2,)", cls: "c" })),
      ex: `
table[3]       →  [0.8, 0.3]
table[[3, 4]]  →  [[0.8, 0.3], [0.1, 0.9]]     # 번호 여러 개 → 줄 여러 개`,
      code: [
        [String.raw`table = np.array([[0.0, 0.1], [0.2, 0.5], [0.9, 0.2],
                  [0.8, 0.3], [0.1, 0.9]])`, "사전 크기 5, 차원 2 → `(5, 2)`"],
        [String.raw`table[3]`, "3번 줄 → `[0.8 0.3]`"],
        [String.raw`table[np.array([3, 4, 3])]`, "번호 배열로 꺼내면 줄이 그 순서로 쌓인다 → `(3, 2)`"],
      ],
      trap: "번호는 0부터 센다. 3번 줄은 위에서 네 번째 줄이다.",
    },
    {
      id: "vs-one-hot", t: "원-핫과 비교: 30000칸 중 1 하나 vs 실수 64개",
      key: "원-핫은 ==사전 크기만큼 길고 거의 다 0==이며, 모든 단어가 서로 똑같이 멀다. 임베딩은 짧고 촘촘하다.",
      fig: ROW(M([0, 0, 0, 1, 0, 0, "…", 0], { hi: [[0, 3]], cap: "원-핫 (30000,) · 1 은 3번 칸 하나" }), "vs",
        M([0.8, 0.3, -0.1, "…", 0.5], { cap: "임베딩 (64,) · 전부 실수", cls: "c" })),
      ex: `
원-핫     [0, 0, 0, 1, 0, ..., 0]            # 30000칸, 1 은 하나
임베딩    [0.8, 0.3, -0.1, ..., 0.5]         # 64칸, 전부 실수

글 하나(600토큰):  원-핫 600 × 30000 = 18,000,000칸   /   임베딩 600 × 64 = 38,400칸

원-핫의 거리:  고양이 [1,0,0]  개 [0,1,0]  주전자 [0,0,1]
고양이~개 = 고양이~주전자 = √2 ≈ 1.41         # 누구와도 같은 거리`,
      code: [
        [String.raw`inputs = keras.Input(shape=(max_length,), dtype="int32")`, "번호 600개 → `(None, 600)`. 번호라서 정수형"],
        [String.raw`x = one_hot_encoding(inputs)`, "원-핫으로: `(None, 600)` → `(None, 600, 30000)`. 무겁고 느리다"],
        [String.raw`x = keras.layers.Embedding(
    input_dim=max_tokens, output_dim=hidden_dim)(inputs)`, "임베딩으로: `(None, 600)` → `(None, 600, 64)`. 둘 중 하나만 쓴다"],
      ],
      trap: "원-핫 벡터에 `Dense`(편향 없음)를 곱하면 가중치의 한 줄만 남는다. 임베딩은 그 곱셈을 '찾기'로 바꾼 것이다.",
    },
    {
      id: "layer", t: "Embedding 층: (batch, 길이) 정수 → (batch, 길이, 차원) 실수",
      key: "번호 하나가 벡터 하나로 바뀌므로 ==맨 뒤에 축이 하나 붙는다==.",
      fig: ROW(M([[3, 4, 3]], { cap: "(1, 3) 정수", cls: "b" }), "→", M([[0.8, 0.3], [0.1, 0.9], [0.8, 0.3]], { cap: "(1, 3, 2) 실수 · 번호마다 한 줄", cls: "c" })),
      ex: `
위 (5, 2) 표로

[[3, 4, 3]]                              (1, 3)  정수
  →  [[[0.8, 0.3],
       [0.1, 0.9],
       [0.8, 0.3]]]                      (1, 3, 2)  실수

책: (batch, 600)  →  (batch, 600, 64)`,
      code: [
        [String.raw`hidden_dim = 64`, "벡터 하나의 칸 수"],
        [String.raw`inputs = keras.Input(shape=(max_length,), dtype="int32")`, "`(None, 600)`"],
        [String.raw`x = keras.layers.Embedding(`, ""],
        [String.raw`    input_dim=max_tokens,`, "표의 줄 수 = 사전 크기 30000. 번호는 0~29999 만 들어올 수 있다"],
        [String.raw`    output_dim=hidden_dim,`, "표의 열 수 = 벡터 차원 64"],
        [String.raw`    mask_zero=True,`, "번호 0(패딩)은 무시하라고 뒤 층에 알린다"],
        [String.raw`)(inputs)`, "→ `(None, 600, 64)`"],
      ],
      use: [
        ["텍스트 분류", "모델의 첫 층. `input_dim` 을 `TextVectorization` 의 `max_tokens` 와 맞춘다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter14_text-classification.ipynb"],
        ["트랜스포머", "토큰 표와 위치 표, `Embedding` 두 개의 출력을 더해 블록에 넣는다", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/text_classification_with_transformer.py"],
        ["컨브넷 앞", "`Embedding` → `Conv1D` 로 이웃한 토큰 벡터 몇 개를 함께 읽는다", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/text_classification_from_scratch.py"],
      ],
      trap: "`input_dim` 은 입력의 shape 가 아니다. ==사전 크기==다. 번호는 0~29999 만 되고, 30000 이상은 꺼낼 줄이 없다.",
    },
    {
      id: "mask", t: "mask_zero=True = 패딩 0 은 없는 셈 친다",
      key: "길이를 맞추려 채운 0 은 단어가 아니다. 마스크가 ==어느 칸이 진짜인지== 뒤 층에 알려 주고, 순환 층은 가짜 칸을 건너뛴다.",
      fig: M([[2, 3, 4, 0, 0], ["T", "T", "T", "F", "F"]], { hi: [[0, 3], [0, 4], [1, 3], [1, 4]], cap: "윗줄 번호 · 아랫줄 마스크 (색칠 = 건너뛰는 패딩 칸)" }),
      ex: `
번호    [2, 3, 4, 0, 0]
마스크  [T, T, T, F, F]        # 0 이 아닌 칸만 True

LSTM 은 앞 3칸만 읽고 멈춘다
마스크가 없으면 0 을 597번 더 읽느라 앞의 내용을 잊는다`,
      code: [
        [String.raw`x = keras.layers.Embedding(
    input_dim=max_tokens,
    output_dim=hidden_dim,
    mask_zero=True,
)(inputs)`, "벡터와 함께 마스크도 만들어 다음 층으로 넘긴다"],
        [String.raw`x = keras.layers.Bidirectional(keras.layers.LSTM(hidden_dim))(x)`, "마스크를 받아 패딩 칸을 건너뛴다. 64 + 64 → `(None, 128)`"],
        [String.raw`x = keras.layers.Dropout(0.5)(x)`, ""],
        [String.raw`outputs = keras.layers.Dense(1, activation="sigmoid")(x)`, "긍정일 확률 → `(None, 1)`"],
      ],
      trap: "그래서 토큰화에서 0번을 패딩용으로 비워 둔 것이다. 0번에 진짜 단어를 두면 그 단어가 사라진다.",
    },
    {
      id: "meaning", t: "비슷한 단어는 가까이, 같은 관계는 같은 방향",
      key: "잘 학습된 표에서는 ==뜻이 비슷한 단어의 벡터가 가깝고==, 벡터의 ==방향==이 의미를 갖는다.",
      fig: PLOT({ x: [0, 3], y: [0, 4], w: 400, h: 300, xt: [0, 1, 2, 3], yt: [0, 1, 2, 3, 4],
        fns: [{ f: [[1, 1], [1, 3]], arrow: true, c: "var(--gc)", label: "+[0, 2]", at: 1, dx: 9, dy: 66, anchor: "start" },
          { f: [[2, 1], [2, 3]], arrow: true, c: "var(--gc)", label: "+[0, 2]", at: 2, dx: 9, dy: 66, anchor: "start" }],
        pts: [{ x: 1, y: 1, label: "고양이 [1, 1]", dx: 0, dy: 20, anchor: "middle" }, { x: 1, y: 3, label: "호랑이 [1, 3]", dx: 0, dy: -11, anchor: "middle" },
          { x: 2, y: 1, label: "개 [2, 1]", dx: 0, dy: 20, anchor: "middle" }, { x: 2, y: 3, label: "늑대 [2, 3]", dx: 0, dy: -11, anchor: "middle" }],
        alt: "2차원 평면의 고양이, 호랑이, 개, 늑대. 고양이에서 호랑이, 개에서 늑대로 가는 화살표가 둘 다 [0, 2] 로 평행하다" }) +
        "<p>두 화살표가 평행하다. 같은 관계는 같은 방향으로 나타난다.</p>",
      ex: `
가까움 (점곱이 클수록 닮았다)
  고양이 [0.9, 0.8] · 개     [0.8, 0.9]   =  0.72 + 0.72   →   1.44
  고양이 [0.9, 0.8] · 주전자 [-0.7, 0.1]  = -0.63 + 0.08   →  -0.55

방향
  고양이 [1, 1]   호랑이 [1, 3]   개 [2, 1]   늑대 [2, 3]
  호랑이 - 고양이  →  [0, 2]
  늑대   - 개      →  [0, 2]        # 같은 방향 = '야생화'
  개 + [0, 2]      →  [2, 3] = 늑대`,
      code: [
        [String.raw`cat, tiger = np.array([1, 1]), np.array([1, 3])`, "쉼표로 두 변수에 한꺼번에 넣는다"],
        [String.raw`dog, wolf = np.array([2, 1]), np.array([2, 3])`, ""],
        [String.raw`tiger - cat`, "→ `[0 2]`  고양이에서 호랑이로 가는 방향"],
        [String.raw`dog + (tiger - cat)`, "→ `[2 3]`  늑대와 같다"],
      ],
      trap: "숫자는 설명용으로 지어낸 것이다. 실제 벡터는 수백 차원이고 칸 하나하나에 이름 붙일 뜻은 없다.",
    },
    {
      id: "weights", t: "표도 가중치다. 파라미터 수 = 사전 크기 × 차원",
      key: "표의 숫자는 처음엔 무작위다. 다른 가중치처럼 ==역전파가 기울기를 구하고 옵티마이저가 고친다==.",
      ex: `
Embedding(30000, 64)  →  30000 × 64 = 1,920,000개

비교: 그 뒤의 Dense(30000)  (입력 64칸)
      64 × 30000 + 30000 = 1,950,000개`,
      code: [
        [String.raw`cbow_embedding = layers.Embedding(
    max_tokens,
    hidden_dim,
)`, "이름 없이 순서대로 줘도 된다: 첫째가 `input_dim`(30000), 둘째가 `output_dim`(64)"],
        [String.raw`x = cbow_embedding(inputs)`, "`(None, 8)` → `(None, 8, 64)`"],
        [String.raw`cbow_model.summary()`, "→ Embedding 줄: 출력 `(None, 8, 64)`, 파라미터 `1,920,000`"],
        [String.raw`cbow_embedding.embeddings`, "표 그 자체. shape `(30000, 64)` 의 가중치"],
      ],
      trap: "한 배치에서 기울기가 생기는 건 그 배치에 ==나온 번호의 줄==뿐이다. 드문 단어의 줄은 거의 안 배운다.",
    },
    {
      id: "pretrain", t: "사전 훈련 = 레이블 없는 과제로 표를 먼저 배운다",
      key: "긍정/부정 레이블만으로는 좋은 표를 못 배운다. ==가운데 단어를 가리고 주변 단어로 맞히는 과제==(CBOW)로 먼저 훈련한 표를 가져다 쓴다.",
      fig: M([5, 8, 2, 9, 7, 3, 6, 4, 1], { hi: [[0, 4]], cap: "윈도우 9칸 · 색칠한 가운데 7 = 정답, 나머지 8칸 = 입력" }),
      ex: `
윈도우(토큰 9개)  [5, 8, 2, 9, 7, 3, 6, 4, 1]
                               ↑ 가운데(4번 칸)

입력(주변 8개)  →  [5, 8, 2, 9, 3, 6, 4, 1]
정답            →  7                          # 글 자체에서 나온다. 사람이 붙인 레이블이 없다`,
      code: [
        [String.raw`context_size = 4`, "가운데 단어의 왼쪽 4개, 오른쪽 4개를 본다"],
        [String.raw`def split_label(window):`, "window: 번호 9개"],
        [String.raw`    left = window[:context_size]`, "앞 4개 → `[5, 8, 2, 9]`"],
        [String.raw`    right = window[context_size + 1 :]`, "5번 칸부터 끝까지 → `[3, 6, 4, 1]`"],
        [String.raw`    bag = tf.concat((left, right), axis=0)`, "둘을 이어 붙인다 → 8개"],
        [String.raw`    label = window[4]`, "가운데 단어 → `7`"],
        [String.raw`    return bag, label`, "(입력, 정답) 쌍"],
        [String.raw`lstm_embedding.embeddings.assign(cbow_embedding.embeddings)`, "CBOW 로 배운 표를 분류 모델의 `Embedding` 층에 덮어쓴다. `assign` 은 가중치 값 바꾸기"],
      ],
      use: [
        ["책의 예제", "CBOW 로 배운 표를 `embeddings.assign` 으로 분류 모델에 덮어쓴다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter14_text-classification.ipynb"],
        ["GloVe 가져오기", "내려받은 벡터를 `set_weights` 로 채우고 `trainable=False` 로 얼린다", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/pretrained_word_embeddings.py"],
        ["사전이 같아야 한다", "표의 줄 번호가 토큰 번호다. 같은 사전으로 토큰화해야 줄이 맞는다"],
      ],
      trap: "표를 처음부터 배우면 책 기준 테스트 약 84%, 훈련 99%로 과대적합한다. 바이그램(90%)보다 못하다.",
    },
    {
      id: "after", t: "임베딩 뒤에 붙이는 것: 평균(집합) 또는 LSTM(시퀀스)",
      key: "임베딩 출력은 3겹 `(batch, 길이, 차원)` 이다. 글 하나에 답 하나를 내려면 ==시간 축을 없애 2겹으로== 만든다.",
      fig: ROW(M([[1, 2], [3, 4], [5, 6]], { cap: "(3, 2) · 토큰 3개" }), "평균 →", M([3, 4], { cap: "(2,) · 순서가 사라진다", cls: "c" })),
      ex: `
GlobalAveragePooling1D = 길이 축으로 평균 (순서를 버린다)
  [[1, 2],
   [3, 4],
   [5, 6]]      (3, 2)  →  [3, 4]      (2,)

(batch, 8, 64)    →  GlobalAveragePooling1D   →  (batch, 64)
(batch, 600, 64)  →  Bidirectional(LSTM(64))  →  (batch, 128)     # 순서를 읽는다`,
      code: [
        [String.raw`inputs = keras.Input(shape=(2 * context_size,))`, "주변 단어 번호 8개 → `(None, 8)`"],
        [String.raw`x = cbow_embedding(inputs)`, "→ `(None, 8, 64)`"],
        [String.raw`x = layers.GlobalAveragePooling1D()(x)`, "벡터 8개를 칸별로 평균 → `(None, 64)`"],
        [String.raw`outputs = layers.Dense(max_tokens, activation="sigmoid")(x)`, "2겹이 된 뒤에 `Dense`. 가운데 단어 후보 30000개의 점수 → `(None, 30000)`"],
      ],
      use: [
        ["집합 모델", "`GlobalAveragePooling1D` → `Dense`. 책의 CBOW 모델이 이 모양이다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter14_text-classification.ipynb"],
        ["컨브넷", "`Conv1D` 뒤 `GlobalMaxPooling1D` 로 시간 축을 없앤다", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/text_classification_from_scratch.py"],
        ["스텝마다 답", "`Dense` 를 3겹에 바로 붙이면 마지막 축에만 적용된다. 시간 축이 남는다"],
      ],
      trap: "평균은 '어떤 단어가 있었나'만 남긴다. 순서가 필요하면 순환 층이나 트랜스포머를 붙인다.",
    },
  ],
});
