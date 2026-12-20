/* 그룹: 일반화(과소·과대적합 · 검증 · 규제 · 워크플로) + 규모(튜닝과 앙상블 · 속도와 규모) */

/* 이 파일에서만 쓰는 그림 도우미 (순수 문자열 함수) */
/* 띠 나누기.  d_BAND([{ l:"왼쪽 이름", segs:[{t:"훈련", n:8, k:0, s:"아래 글"}, {gap:true}, ...], r:"오른쪽 글" }], { legend:[["훈련",0]] })
   n = 칸의 폭(비율), k = 0 흰색 · 1 옅은 그룹색 · 2 짙은 그룹색 */
function d_BAND(rows, o) {
  o = o || {};
  const LW = o.lw != null ? o.lw : 92, BW = o.bw || 420, RW = o.rw || 0, G = 0.3, h = o.h || 32;
  const tot = Math.max(...rows.map(r => r.segs.reduce((n, q) => n + (q.gap ? G : q.n || 1), 0))), u = BW / tot;
  const fill = k => k === 2 ? "fill:var(--gc);fill-opacity:.6;stroke:currentColor" : k === 1 ? "fill:var(--gc);fill-opacity:.22;stroke:currentColor" : "fill:#fff;stroke:currentColor";
  let s = "", y = 3;
  rows.forEach(r => {
    if (r.l) s += "<text x='" + (LW - 10) + "' y='" + (y + h / 2 + 4.5) + "' text-anchor='end' font-size='13' font-weight='700'>" + esc(r.l) + "</text>";
    let x = LW + 1;
    r.segs.forEach(q => {
      if (q.gap) { x += G * u; return; }
      const w = (q.n || 1) * u;
      s += "<rect x='" + r1(x) + "' y='" + y + "' width='" + r1(w) + "' height='" + h + "' rx='3' style='" + fill(q.k) + "' stroke-width='1.5'/>" +
        (q.t != null ? "<text x='" + r1(x + w / 2) + "' y='" + (y + h / 2 + 4.5) + "' text-anchor='middle' font-size='" + (o.fs || 13) + "' font-weight='700'>" + esc(q.t) + "</text>" : "") +
        (q.s ? "<text x='" + r1(x + w / 2) + "' y='" + (y + h + 15) + "' text-anchor='middle' font-size='12' opacity='.85'>" + esc(q.s) + "</text>" : "");
      x += w;
    });
    if (r.r) s += "<text x='" + (LW + BW + 12) + "' y='" + (y + h / 2 + 4.5) + "' font-size='13' font-weight='700'>" + esc(r.r) + "</text>";
    y += h + (r.segs.some(q => q.s) ? 22 : 0) + (o.gap != null ? o.gap : 10);
  });
  if (o.legend) {
    let x = LW + 1;
    o.legend.forEach(([t, k]) => {
      s += "<rect x='" + r1(x) + "' y='" + (y + 2) + "' width='14' height='14' rx='2' style='" + fill(k) + "' stroke-width='1.5'/><text x='" + r1(x + 20) + "' y='" + (y + 14) + "' font-size='12.5'>" + esc(t) + "</text>";
      x += 20 + tw(t, 12.5) + 18;
    });
    y += 22;
  }
  return SVG(LW + BW + RW + 4, y, s, o.alt || "데이터를 나눈 띠");
}
/* 작은 손실 곡선 여러 칸.  d_MINI([{ t:"상태", s:"다음 할 일", tr:[...훈련 손실 0~1], va:[...검증 손실 0~1] }])  두 칸씩 놓는다 */
function d_MINI(panels) {
  const pw = 210, ph = 150, L = 16, T = 46, gw = 150, gh = 84;
  let s = "";
  panels.forEach((p, i) => {
    const ox = (i % 2) * pw, oy = Math.floor(i / 2) * ph, n = p.tr.length;
    const pt = a => a.map((v, k) => r1(ox + L + 6 + k * (gw - 12) / (n - 1)) + "," + r1(oy + T + (1 - v) * gh)).join(" ");
    s += "<text x='" + (ox + L) + "' y='" + (oy + 16) + "' font-size='13' font-weight='700'>" + esc(p.t) + "</text>" +
      "<text x='" + (ox + L) + "' y='" + (oy + 33) + "' font-size='12' opacity='.85'>" + esc(p.s) + "</text>" +
      "<path d='M" + (ox + L) + " " + (oy + T - 4) + "V" + (oy + T + gh) + "H" + (ox + L + gw) + "' fill='none' stroke='currentColor' stroke-width='1.5'/>" +
      "<polyline points='" + pt(p.tr) + "' fill='none' stroke='currentColor' stroke-width='2' stroke-dasharray='7 4'/>" +
      "<polyline points='" + pt(p.va) + "' fill='none' style='stroke:var(--gc)' stroke-width='3'/>" +
      "<text x='" + (ox + L + gw + 5) + "' y='" + r1(oy + T + (1 - p.va[n - 1]) * gh + (p.va[n - 1] >= p.tr[n - 1] ? -1 : 11)) + "' font-size='12' font-weight='700' style='fill:var(--gc)'>검증</text>" +
      "<text x='" + (ox + L + gw + 5) + "' y='" + r1(oy + T + (1 - p.tr[n - 1]) * gh + (p.va[n - 1] >= p.tr[n - 1] ? 13 : -1)) + "' font-size='12' font-weight='700'>훈련</text>";
  });
  return SVG(pw * 2, ph * Math.ceil(panels.length / 2), s, "훈련 손실과 검증 손실 곡선의 네 가지 모양");
}

LAB.add({
  id: "fit-curve", g: "general", name: "과소적합 · 과대적합", en: "Underfitting / Overfitting",
  one: "훈련 손실과 검증 손실, 두 줄이 갈라지는 곳이 과대적합의 시작이다.",
  needs: ["loss", "compile-fit"],
  ctx: {
    key: "곡선의 점 하나가 에포크 한 번이다. 훈련 손실은 ==배치 루프의 손실==을 평균한 값이고, 검증 손실은 ==에포크 끝의 검증==에서 잰 값이다.",
    fig: LOOP({ hi: ["loss", "val"], note: { loss: "평균 → loss", val: "val_loss · 검증 곡선의 점 하나" } }),
  },
  mods: [
    {
      id: "two-lines", t: "두 줄을 같이 본다: 검증 손실의 바닥이 멈출 곳",
      key: "훈련 손실은 계속 내려간다. ==검증 손실이 바닥을 찍고 다시 오르는 곳==부터 과대적합이다.",
      fig: PLOT({ x: [0.5, 8.5], y: [0, 0.7], w: 560, h: 260, xl: "에포크", yl: "손실", xt: [1, 2, 3, 4, 5, 6, 7, 8], yt: [[0, "0"], [0.2, "0.2"], [0.4, "0.4"], [0.6, "0.6"]],
        fns: [{ f: [[1, 0.62], [2, 0.50], [3, 0.43], [4, 0.40], [5, 0.42], [6, 0.46], [7, 0.51], [8, 0.57]], label: "검증 손실", dots: true, at: 8.3, dy: -12 },
          { f: [[1, 0.60], [2, 0.45], [3, 0.35], [4, 0.28], [5, 0.22], [6, 0.17], [7, 0.13], [8, 0.10]], label: "훈련 손실", dots: true, at: 8.3, dy: -12 }],
        vl: [{ v: 4, label: "여기서 멈춘다 · 오른쪽은 과대적합" }], pts: [{ x: 4, y: 0.40, label: "바닥 0.40", dx: 0, dy: -12, anchor: "middle" }] }) +
        "<p>1~4 에포크는 두 줄이 같이 내려간다(과소적합). 5 에포크부터는 훈련 손실만 내려간다(과대적합).</p>",
      ex: `
에포크      1     2     3     4     5     6     7     8
훈련 손실  0.60  0.45  0.35  0.28  0.22  0.17  0.13  0.10   # 계속 ↓
검증 손실  0.62  0.50  0.43  0.40  0.42  0.46  0.51  0.57   # 4에서 바닥

1~4  →  둘 다 내려간다 (과소적합: 더 배울 게 있다)
5~8  →  훈련만 내려간다 (과대적합: 외우는 중)`,
      code: [
        [String.raw`history = model.fit(x, y, epochs=8, validation_split=0.2)`, "뒤 20% 를 검증용으로 떼고 8 에포크 훈련. 기록이 `history` 에 담긴다"],
        [String.raw`val_loss = history.history["val_loss"]`, "에포크별 검증 손실 리스트 → `[0.62, 0.50, 0.43, 0.40, ...]`  길이 8"],
        [String.raw`np.argmin(val_loss) + 1`, "가장 작은 값의 위치(0부터) + 1 → `4`  멈출 에포크"],
      ],
      use: [
        ["`EarlyStopping`", "이 바닥을 `fit` 이 직접 찾는다. `val_loss` 가 `patience` 번 못 내려가면 멈춘다"],
        ["`ModelCheckpoint`", "`save_best_only=True` 면 바닥을 찍은 에포크의 모델만 파일로 남는다"],
        ["책의 IMDB 예제", "20 에포크를 돌려 곡선을 보고, 바닥인 4 에포크로 새 모델을 다시 훈련한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter04_classification-and-regression.ipynb"],
      ],
      trap: "훈련 손실만 보면 8 에포크가 최고로 보인다. 고르는 기준은 언제나 검증 손실이다.",
    },
    {
      id: "underfit", t: "과소적합 = 둘 다 아직 내려가는 중",
      key: "훈련도 검증도 같이 좋아지고 있으면 ==아직 덜 배운 것==이다. 더 훈련하거나 모델을 키운다.",
      fig: d_MINI([
        { t: "과소적합", s: "같이 내려간다 → 더 오래 훈련", tr: [0.90, 0.68, 0.52, 0.40, 0.30], va: [0.96, 0.76, 0.61, 0.50, 0.41] },
        { t: "과소적합", s: "높은 데서 멈춘다 → 모델을 키운다", tr: [0.90, 0.72, 0.65, 0.63, 0.62], va: [0.96, 0.79, 0.73, 0.71, 0.71] },
        { t: "과대적합 시작", s: "검증만 오른다 → 멈추고 규제", tr: [0.90, 0.60, 0.38, 0.22, 0.10], va: [0.96, 0.68, 0.54, 0.60, 0.74] },
        { t: "훈련이 안 됨", s: "안 내려간다 → 학습률부터", tr: [0.84, 0.82, 0.84, 0.81, 0.83], va: [0.93, 0.92, 0.94, 0.91, 0.93] },
      ]),
      ex: `
훈련 손실      검증 손실        상태          다음 할 일
계속 ↓        같이 ↓      →  과소적합      더 오래 훈련
높은 데서 멈춤  같이 멈춤   →  과소적합      모델을 키운다
계속 ↓        ↓ 다가 ↑    →  과대적합 시작  여기서 멈추고 규제
안 내려감      안 내려감   →  훈련이 안 됨   학습률부터 본다`,
      code: [
        [String.raw`model = keras.Sequential([layers.Dense(10, activation="softmax")])`, "층 하나뿐인 작은 모델"],
        [String.raw`model.compile(optimizer="rmsprop",
              loss="sparse_categorical_crossentropy",
              metrics=["accuracy"])`, ""],
        [String.raw`history_small_model = model.fit(
    train_images, train_labels,
    epochs=20,
    batch_size=128,
    validation_split=0.2)`, "20 에포크를 돌려도 검증 손실이 다시 오르지 않고 평평 → 과소적합"],
      ],
      trap: "과대적합이 한 번도 안 나타나면 좋은 게 아니다. 모델의 힘이 모자란 것이다.",
    },
    {
      id: "overfit", t: "과대적합 = 이해가 아니라 암기",
      key: "훈련 점수와 검증 점수의 ==차이==가 외운 만큼이다.",
      fig: ROW(BARS({ v: [88, 87], labels: ["훈련", "검증"], cap: "3 에포크 · 차이 1", dec: 0, max: 100, bw: 54 }),
        BARS({ v: [100, 70], labels: ["훈련", "검증"], hi: [1], cap: "20 에포크 · 차이 30", dec: 0, max: 100, bw: 54 })),
      ex: `
              훈련 정확도   검증 정확도   차이
3 에포크         88%          87%         1     # 일반화
20 에포크       100%          70%        30     # 암기

기출 문제는 100점, 새 문제는 70점`,
      code: [
        [String.raw`acc = history.history["accuracy"]`, "에포크별 훈련 정확도. `compile` 의 `metrics` 에 넣은 이름이 키가 된다"],
        [String.raw`val_acc = history.history["val_accuracy"]`, "검증 쪽은 앞에 `val_` 이 붙는다"],
        [String.raw`acc[-1] - val_acc[-1]`, "`[-1]` 은 마지막 에포크 → `1.00 - 0.70 = 0.30`"],
      ],
      trap: "훈련 정확도 100% 는 자랑이 아니다. 검증 정확도만이 성적이다.",
    },
    {
      id: "causes", t: "원인 3가지: 잡음 · 드문 특성 · 우연한 상관",
      key: "모델은 ==훈련 데이터에만 있는 무늬==까지 배운다. 쓸모없는 특성은 중립이 아니라 해롭다.",
      ex: `
잡음         →  3 인데 레이블이 8 로 잘못 붙은 그림까지 맞추려 한다
드문 특성    →  어떤 단어가 딱 1번, 부정 리뷰에 나왔다 → '부정의 증거'로 외운다
우연한 상관  →  아무 뜻 없는 난수 칸에서도 레이블과 맞는 무늬를 찾아낸다

MNIST 784칸 + 난수 784칸  →  검증 정확도 약 1%p ↓
MNIST 784칸 + 0   784칸  →  그대로`,
      code: [
        [String.raw`noise = np.random.random((len(train_images), 784))`, "0~1 난수로 채운 `(60000, 784)`. 괄호 두 겹은 shape 튜플"],
        [String.raw`train_images_with_noise_channels = np.concatenate(
    [train_images, noise], axis=1)`, "옆으로 붙인다: `(60000, 784)` + `(60000, 784)` → `(60000, 1568)`"],
        [String.raw`train_images_with_zeros_channels = np.concatenate(
    [train_images, np.zeros((len(train_images), 784))], axis=1)`, "0 을 붙인 쪽. 정보량은 같고 외울 무늬만 없다"],
      ],
      trap: "`axis=0` 으로 붙이면 특성이 아니라 샘플이 늘어난다: `(120000, 784)`.",
    },
    {
      id: "interpolate", t: "일반화 = 본 것들 사이를 잇는다 (보간)",
      key: "진짜 데이터는 넓은 공간의 ==좁고 매끄러운 띠(매니폴드)==에 모여 있다. 모델은 본 점들 사이만 믿을 수 있다.",
      fig: PLOT({ x: [0, 6], y: [0, 12], w: 480, h: 250, xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 2, 4, 6, 8, 10, 12], xl: "x",
        fns: [{ f: [[1, 2], [3, 6]], label: "본 점 사이 · 이어서 맞힌다", at: 2.9, dy: 22, anchor: "start", dx: 12 },
          { f: [[3, 6], [6, 12]], label: "본 범위 밖 · 믿을 수 없다", at: 5.9, dy: 62 }],
        pts: [{ x: 1, y: 2, label: "본 점 (1, 2)", dx: 0, dy: -12, anchor: "middle" }, { x: 3, y: 6, label: "본 점 (3, 6)", dx: -10, dy: -6, anchor: "end" },
          { x: 2, y: 4, label: "x = 2 → 4", hi: false, dx: 10, dy: 14 }] }),
      ex: `
본 것      x = 1 → 2      x = 3 → 6
처음 본 것  x = 2  →  4          # 1 과 3 사이. 이어서 맞힌다
처음 본 것  x = 100  →  ?        # 본 범위 밖. 믿을 수 없다

28×28 그림 = 784칸.  칸을 아무 값으로 채우면 거의 전부 잡음이다
숫자처럼 보이는 그림은 그 중 극히 일부 (= 매니폴드)`,
      code: [
        [String.raw`random_train_labels = train_labels.copy()`, "복사본을 만든다. 넘파이의 `[:]` 는 복사가 아니라 뷰라서 원본까지 섞인다"],
        [String.raw`np.random.shuffle(random_train_labels)`, "제자리에서 섞는다(반환값 없음). 그림과 레이블의 짝이 끊긴다"],
        [String.raw`model.fit(train_images, random_train_labels,
          epochs=100,
          batch_size=128,
          validation_split=0.2)`, "그래도 훈련 손실은 내려간다(통째로 외움). 검증 정확도는 10% 근처(찍기)"],
      ],
      trap: "일반화는 모델의 능력이 아니라 데이터에 구조가 있어서 생긴다. 구조가 없으면 외우기만 한다.",
    },
    {
      id: "plot", t: "history 로 곡선을 그린다",
      key: "`history.history` 는 ==이름 → 에포크별 숫자 리스트==인 딕셔너리다. 두 줄을 한 그래프에 겹친다.",
      ex: `
history.history  →  {"loss":     [0.60, 0.45, 0.35, ...],
                     "val_loss": [0.62, 0.50, 0.43, ...]}

range(1, 8 + 1)  →  1, 2, ..., 8       # 가로축. 끝은 포함하지 않아서 +1`,
      code: [
        [String.raw`import matplotlib.pyplot as plt`, "그래프 도구. 관례로 `plt`"],
        [String.raw`history_dict = history.history`, "`fit()` 이 돌려준 기록"],
        [String.raw`loss_values = history_dict["loss"]`, "훈련 손실 리스트"],
        [String.raw`val_loss_values = history_dict["val_loss"]`, "검증 손실 리스트"],
        [String.raw`epochs = range(1, len(loss_values) + 1)`, "가로축 1 ~ 에포크 수"],
        [String.raw`plt.plot(epochs, loss_values, "r--", label="Training loss")`, "`\"r--\"` = 빨간 점선"],
        [String.raw`plt.plot(epochs, val_loss_values, "b", label="Validation loss")`, "`\"b\"` = 파란 실선. 같은 그래프에 겹쳐진다"],
        [String.raw`plt.xlabel("Epochs")
plt.ylabel("Loss")
plt.legend()
plt.show()`, "축 이름, 범례(label 표시), 화면에 띄우기"],
      ],
      use: [
        ["책의 IMDB 예제", "`loss` 와 `val_loss` 를 `\"r--\"` · `\"b\"` 로 한 그래프에 겹친다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter04_classification-and-regression.ipynb"],
        ["`TensorBoard` 콜백", "훈련이 끝나기를 기다리지 않고 같은 곡선을 브라우저에서 본다"],
        ["`CSVLogger` 콜백", "에포크별 기록을 파일로 남겨 실행이 끝난 뒤에도 그릴 수 있다"],
      ],
      trap: "`validation_split` 이나 `validation_data` 를 안 주면 `val_loss` 키가 아예 없다.",
    },
  ],
});

LAB.add({
  id: "evaluation", g: "general", name: "검증 방법", en: "Model evaluation",
  one: "고르는 데 쓴 점수는 부풀어 있다. 한 번도 안 쓴 데이터로 잰 것만 성적이다.",
  needs: ["dataset", "fit-curve"],
  ctx: {
    key: "훈련 세트는 ==배치 루프==에서, 검증 세트는 ==에포크 끝==에서 쓰인다. 테스트 세트는 `fit` 밖에서 맨 마지막에 한 번만 쓴다.",
    fig: LOOP({ hi: ["val"], note: { forward: "훈련 세트 배치", val: "검증 세트로 잰다" } }) +
      "<p>세 세트는 쓰이는 곳도, 하는 일도 다르다.</p>" +
      FLOW([{ t: "훈련 세트", s: "배치 루프 · 가중치를 고친다" }, { t: "검증 세트", s: "에포크 끝 · 설정을 고른다", hi: true }, { t: "테스트 세트", s: "fit 밖 · 마지막에 1번" }]),
  },
  mods: [
    {
      id: "leak", t: "고르는 데 쓴 점수는 부풀어 있다 (정보 누설)",
      key: "점수를 보고 설정을 고를 때마다 그 데이터의 정보가 모델로 샌다. 그래서 ==테스트로는 아무것도 고르지 않는다.==",
      fig: PLOT({ x: [70, 90], y: [0, 1.2], w: 520, h: 230, xl: "200문제로 잰 검증 정확도", xt: [[74, "74%"], [77, "77%"], [80, "80%"], [83, "83%"], [86, "86%"]], yt: [],
        fns: [{ f: x => Math.exp(-((x - 80) ** 2) / 18), label: "설정 100가지의 점수", at: 78, dx: -14, dy: -4 }],
        vl: [{ v: 80, label: "진짜 실력 80%" }], pts: [{ x: 86, y: 0.135, label: "뽑힌 최고점 86%", dx: 0, dy: -14, anchor: "middle" }] }),
      ex: `
설정 100가지. 진짜 실력은 전부 80% 라고 하자
200문제로 재면 점수가 우연히 흔들린다  →  대부분 77% ~ 83%, 가끔 그 밖   # 표준편차 약 3%p

가장 높은 점수를 고른다   →  86%      # 100번 중 운이 가장 좋았던 것
처음 보는 데이터에서는   →  80%      # 운은 따라오지 않는다`,
      code: [
        [String.raw`model.fit(training_data, ...)`, "`...` 은 책이 생략한 인자"],
        [String.raw`validation_score = model.evaluate(validation_data, ...)`, "이 점수를 보고 층 수 · 학습률을 고친다. 여러 번 봐도 된다"],
        [String.raw`test_score = model.evaluate(test_data, ...)`, "맨 마지막에 **한 번만**. 이걸 보고 다시 고치면 테스트도 오염된다"],
      ],
      trap: "검증 점수로 100번 고른 뒤 그 검증 점수를 최종 성적이라고 보고하면 안 된다.",
    },
    {
      id: "holdout", t: "홀드아웃 = 한 덩이 떼어 두기. 고른 뒤엔 합쳐서 다시 훈련",
      key: "데이터가 넉넉하면 검증용을 한 번 떼면 끝이다. 설정이 정해지면 ==훈련 + 검증을 합쳐== 새로 훈련한다.",
      fig: d_BAND([
        { l: "고르는 동안", segs: [{ t: "훈련 8000", n: 8, k: 0, s: "배운다" }, { t: "검증 2000", n: 2, k: 1, s: "고른다" }, { gap: true }, { t: "테스트", n: 2.5, k: 2, s: "안 본다" }] },
        { l: "설정 확정 후", segs: [{ t: "훈련 10000", n: 10, k: 0, s: "새 모델로 다시 훈련" }, { gap: true }, { t: "테스트", n: 2.5, k: 2, s: "한 번 잰다" }] },
      ], { fs: 12.5 }),
      ex: `
고르는 동안   [ 훈련 8000 | 검증 2000 ]   [ 테스트 ]
                 배운다      고른다         안 본다

설정 확정 후  [     훈련 10000        ]   [ 테스트 ]
                 새 모델로 다시 훈련        →  한 번 잰다`,
      code: [
        [String.raw`num_validation_samples = 2000`, "전체 10000개 중 검증으로 뗄 개수"],
        [String.raw`np.random.shuffle(data)`, "떼기 전에 섞는다"],
        [String.raw`validation_data = data[:num_validation_samples]`, "앞 2000개 = 검증"],
        [String.raw`training_data = data[num_validation_samples:]`, "나머지 8000개 = 훈련"],
        [String.raw`model = get_model()`, "설정이 정해진 뒤, **새** 모델을 만든다"],
        [String.raw`model.fit(np.concatenate([training_data,
          validation_data]), ...)`, "훈련과 검증을 이어 붙여 전부로 훈련"],
        [String.raw`test_score = model.evaluate(test_data, ...)`, "최종 성적"],
      ],
      use: [
        ["`validation_split`", "0.2 면 `fit` 이 섞기 **전에** 뒤쪽 20% 를 뗀다. 정렬된 데이터면 먼저 섞어 둔다"],
        ["`validation_data=`", "직접 나눈 `(x_val, y_val)` 을 넘긴다. 시계열처럼 나누는 규칙이 따로 있을 때"],
        ["책의 MNIST 튜닝", "뒤 10000개를 검증으로 떼어 고르고, 끝나면 전체로 다시 훈련한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter18_best-practices-for-the-real-world.ipynb"],
      ],
      trap: "검증 세트가 작으면 어떤 샘플이 뽑혔느냐에 따라 점수가 크게 흔들린다. 그때는 K-겹.",
    },
    {
      id: "kfold", t: "K-겹 = 돌아가며 검증하고 평균 낸다",
      key: "데이터를 K 조각으로 나눠 ==한 조각씩 번갈아 검증==에 쓴다. 모델을 K 번 새로 훈련하고 점수를 평균한다.",
      fig: d_BAND([0, 1, 2, 3].map(i => ({ l: "i = " + i, r: "→ " + ["2.4", "2.6", "2.2", "2.8"][i],
        segs: [0, 1, 2, 3].map(j => ({ t: j === i ? "검증" : "훈련", n: 1, k: j === i ? 2 : 0 })) })), { lw: 60, bw: 340, rw: 60, gap: 6 }) +
        "<p>폴드마다 새 모델을 훈련한다. 검증 점수 4개의 평균 2.5 가 이 설정의 점수다.</p>",
      ex: `
데이터 8개, K = 4  →  한 조각 2개        V = 검증, T = 훈련

i = 0   [ V V | T T | T T | T T ]   →  2.4
i = 1   [ T T | V V | T T | T T ]   →  2.6
i = 2   [ T T | T T | V V | T T ]   →  2.2
i = 3   [ T T | T T | T T | V V ]   →  2.8

평균 (2.4 + 2.6 + 2.2 + 2.8) / 4  →  2.5       # 검증 MAE. 낮을수록 좋다`,
      code: [
        [String.raw`all_scores = []`, "폴드별 점수를 모을 빈 리스트"],
        [String.raw`for i in range(k):`, "i = 0, 1, 2, 3"],
        [String.raw`    # fold_x_val, fold_x_train 자르기 (다음 모듈)`, ""],
        [String.raw`    model = get_model()`, "폴드마다 **새 모델**. 앞 폴드에서 배운 것을 들고 오면 안 된다"],
        [String.raw`    model.fit(fold_x_train, fold_y_train,
              epochs=num_epochs, batch_size=16, verbose=0)`, "`verbose=0` 은 진행 출력 끄기"],
        [String.raw`    scores = model.evaluate(fold_x_val, fold_y_val, verbose=0)`, "→ `[손실, 지표]`"],
        [String.raw`    val_loss, val_mae = scores`, "리스트를 두 변수로 푼다"],
        [String.raw`    all_scores.append(val_mae)`, "리스트 끝에 추가"],
        [String.raw`np.mean(all_scores)`, "→ `2.5`  이것이 검증 점수"],
      ],
      use: [
        ["책의 주택 가격 회귀", "샘플이 적어 K = 4 로 나누고 폴드별 검증 MAE 를 평균한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter04_classification-and-regression.ipynb"],
        ["에포크 수 정하기", "폴드별 에포크당 검증 점수를 평균해 곡선을 그리고 바닥을 고른다"],
        ["큰 데이터", "K 번 훈련할 시간이 없고 검증 세트도 충분히 커서 홀드아웃으로 끝낸다"],
      ],
      trap: "훈련을 K 번 하므로 시간이 K 배 든다. 데이터가 적을 때만 쓴다.",
    },
    {
      id: "kfold-slice", t: "K-겹 슬라이싱: 가운데를 떼고 앞뒤를 붙인다",
      key: "검증 조각은 `[i×n : (i+1)×n]`, 훈련은 ==그 앞과 뒤를 이어 붙인 것==이다.",
      fig: ROW(M([0, 1, 2, 3, 4, 5, 6, 7], { hi: [[0, 2], [0, 3]], cap: "x_train · i = 1" }), "→",
        M([2, 3], { hi: [[0, 0], [0, 1]], cap: "검증 [2:4]" }), M([0, 1, 4, 5, 6, 7], { cap: "훈련 = 앞 [:2] + 뒤 [4:]" })),
      ex: `
x_train = [0, 1, 2, 3, 4, 5, 6, 7]      k = 4,  n = 8 // 4 = 2

i = 1 일 때
x_train[2:4]   →  [2, 3]                # 검증
x_train[:2]    →  [0, 1]                # 앞
x_train[4:]    →  [4, 5, 6, 7]          # 뒤
앞 + 뒤        →  [0, 1, 4, 5, 6, 7]    # 훈련`,
      code: [
        [String.raw`k = 4`, ""],
        [String.raw`num_val_samples = len(x_train) // k`, "`//` 는 몫만 남기는 나눗셈 → `8 // 4 = 2`"],
        [String.raw`for i in range(k):`, ""],
        [String.raw`    fold_x_val = x_train[i * num_val_samples : (i + 1) * num_val_samples]`, "i = 1 이면 `x_train[2:4]`"],
        [String.raw`    fold_x_train = np.concatenate(
        [x_train[: i * num_val_samples],
         x_train[(i + 1) * num_val_samples :]],
        axis=0,
    )`, "앞 `[:2]` 과 뒤 `[4:]` 를 샘플 축으로 잇는다 → 6개"],
      ],
      trap: "`y_train` 도 똑같은 위치로 잘라야 입력과 정답의 짝이 맞는다.",
    },
    {
      id: "baseline", t: "상식 기준점 = 찍으면 몇 % 인가",
      key: "모델을 만들기 전에 ==아무것도 안 배운 답==의 점수를 먼저 구한다. 그걸 못 넘으면 배운 게 없다.",
      fig: ROW(BARS({ v: [50, 88], labels: ["기준점", "모델"], hi: [1], cap: "클래스 반반 · 훌륭", dec: 0, max: 100, bw: 54 }),
        BARS({ v: [90, 88], labels: ["기준점", "모델"], hi: [0], cap: "90 : 10 · 기준점 미달", dec: 0, max: 100, bw: 54 })) +
        "<p>같은 검증 정확도 88% 가 기준점에 따라 정반대로 읽힌다.</p>",
      ex: `
클래스 2개, 반반          →  찍으면 50%
클래스 10개, 고르게       →  찍으면 10%
클래스 2개, 90 : 10      →  많은 쪽만 답해도 90%

검증 정확도 88%  →  반반이면 훌륭, 90 : 10 이면 기준점 미달`,
      code: [
        [String.raw`import copy`, ""],
        [String.raw`test_labels_copy = copy.copy(test_labels)`, "원본을 건드리지 않게 복사"],
        [String.raw`np.random.shuffle(test_labels_copy)`, "섞은 레이블 = 무작위로 찍은 답"],
        [String.raw`hits_array = np.array(test_labels == test_labels_copy)`, "자리마다 같으면 `True` → `[False, True, False, ...]`"],
        [String.raw`hits_array.mean()`, "`True` = 1 로 센 평균 = 찍기 정확도. 클래스 10개가 고르면 약 `0.1`"],
      ],
      use: [
        ["책의 뉴스 분류", "테스트 레이블을 섞은 것과 원본이 같은 비율이 46개 클래스의 찍기 정확도다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter04_classification-and-regression.ipynb"],
        ["책의 기온 예측", "'24시간 뒤 기온은 지금과 같다'의 MAE 가 넘어야 할 기준점이다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter13_timeseries-forecasting.ipynb"],
        ["불균형 분류", "많은 쪽만 답하는 정확도가 기준점이다. 정확도 대신 재현율 · 정밀도로 잰다"],
      ],
      trap: "정확도 숫자 하나만으로는 판단할 수 없다. 항상 기준점과 나란히 놓는다.",
    },
    {
      id: "shuffle", t: "주의 1 · 대표성: 나누기 전에 섞는다",
      key: "정렬된 데이터를 앞에서 자르면 ==훈련에 없는 클래스==가 검증에 나온다.",
      fig: ROW(M([0, 0, 0, 1, 1, 1, 2, 2, 2], { hi: [[0, 6], [0, 7], [0, 8]], cap: "그대로 자른다 · 검증(뒤 3칸)에 2 뿐" }),
        M([1, 0, 2, 0, 1, 2, 0, 2, 1], { hi: [[0, 6], [0, 7], [0, 8]], cap: "섞고 자른다 · 양쪽에 0 · 1 · 2" })),
      ex: `
레이블 [0, 0, 0, 1, 1, 1, 2, 2, 2]

그대로 자르면  훈련 [0, 0, 0, 1, 1, 1]   검증 [2, 2, 2]     # 2 를 본 적이 없다
섞고 자르면    훈련 [1, 0, 2, 0, 1, 2]   검증 [0, 2, 1]     # 양쪽에 다 있다`,
      code: [
        [String.raw`np.random.shuffle(data)`, "첫 축(샘플)을 제자리에서 섞는다. 반환값이 없으니 `data = ...` 로 받지 않는다"],
        [String.raw`validation_data = data[:num_validation_samples]`, "섞은 **뒤에** 자른다"],
        [String.raw`training_data = data[num_validation_samples:]`, ""],
      ],
      trap: "입력과 레이블을 따로따로 섞으면 짝이 끊긴다. 같은 순서로 섞어야 한다.",
    },
    {
      id: "time-arrow", t: "주의 2 · 시간의 방향: 미래로 과거를 맞히지 않는다",
      key: "미래를 예측하는 문제는 ==섞지 않는다.== 검증과 테스트는 항상 훈련보다 나중 데이터다.",
      fig: d_BAND([
        { l: "옳다", r: "과거 → 미래", segs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(d => ({ t: d, n: 1, k: d <= 6 ? 0 : d <= 8 ? 1 : 2 })) },
        { l: "틀리다", r: "10일로 9일을 맞힘", segs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(d => ({ t: d, n: 1, k: [2, 7].includes(d) ? 1 : [5, 9].includes(d) ? 2 : 0 })) },
      ], { lw: 62, bw: 360, rw: 130, legend: [["훈련", 0], ["검증", 1], ["테스트", 2]] }),
      ex: `
날짜  1  2  3  4  5  6  7  8  9  10

옳다   훈련 [1 2 3 4 5 6]  검증 [7 8]  테스트 [9 10]     # 과거 → 미래
틀리다 훈련 [1 3 4 6 8 10] 검증 [2 7]  테스트 [5 9]      # 10일을 보고 9일을 맞힘`,
      code: [
        [String.raw`num_train_samples = int(0.5 * len(raw_data))`, "앞 50%. `int` 는 소수점 버림 → 100개면 `50`"],
        [String.raw`num_val_samples = int(0.25 * len(raw_data))`, "그다음 25% → `25`"],
        [String.raw`num_test_samples = len(raw_data) - num_train_samples - num_val_samples`, "나머지 → `25`"],
        [String.raw`train = raw_data[:num_train_samples]`, "`[0:50]`  가장 오래된 절반"],
        [String.raw`val = raw_data[num_train_samples : num_train_samples + num_val_samples]`, "`[50:75]`"],
        [String.raw`test = raw_data[num_train_samples + num_val_samples :]`, "`[75:]`  가장 최근"],
      ],
      use: [
        ["책의 기온 예측", "앞 50% 훈련 · 다음 25% 검증 · 마지막 25% 테스트로 순서대로 자른다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter13_timeseries-forecasting.ipynb"],
        ["구간별 데이터셋", "`timeseries_dataset_from_array` 의 `start_index` · `end_index` 로 구간을 정한다"],
        ["`validation_split`", "뒤쪽을 떼므로 시간순으로 정렬돼 있으면 검증이 저절로 가장 최근 데이터가 된다"],
      ],
      trap: "섞으면 점수는 좋아 보인다. 실제로는 쓸 수 없는 미래 정보로 맞힌 것이다.",
    },
    {
      id: "duplicate", t: "주의 3 · 중복: 같은 샘플이 양쪽에 있으면 안 된다",
      key: "훈련에서 본 샘플이 검증에도 있으면 ==외운 것을 맞힌== 점수가 섞인다.",
      ex: `
훈련  [a, b, c, d]
검증  [c, e]              # c 는 이미 본 문제

검증 2문제 중 1문제는 암기로 맞힌다  →  점수가 부풀어 오른다
같은 사람 · 같은 문서에서 나온 샘플도 한쪽에만 둔다`,
      code: [
        [String.raw`train_ids = ["a", "b", "c", "d"]`, ""],
        [String.raw`val_ids = ["c", "e"]`, ""],
        [String.raw`set(train_ids) & set(val_ids)`, "`set` 은 집합, `&` 는 교집합 → `{'c'}`  비어 있어야 정상"],
      ],
      trap: "데이터를 섞어서 나누면 중복 샘플이 양쪽으로 흩어지기 쉽다. 나누기 전에 중복부터 지운다.",
    },
  ],
});

LAB.add({
  id: "regularize", g: "general", name: "규제", en: "Regularization",
  one: "모델이 훈련 데이터를 통째로 외우지 못하게 일부러 방해한다.",
  needs: ["fit-curve", "dense", "callback"],
  ctx: {
    key: "규제마다 끼어드는 곳이 다르다. ==드롭아웃은 순전파==, ==L2 는 손실==, ==조기 종료는 에포크 끝의 콜백==에서 일한다.",
    fig: LOOP({ hi: ["forward", "loss", "cb"], note: { forward: "드롭아웃이 끈다", loss: "+ L2 벌점", cb: "조기 종료가 멈출지 정한다" } }),
  },
  mods: [
    {
      id: "train-first", t: "먼저: 훈련이 안 되면 학습률부터",
      key: "규제는 과대적합이 온 뒤의 일이다. 훈련 손실이 안 내려가면 ==학습률을 10배씩== 바꿔 본다.",
      fig: ROW(PLOT({ x: [-2.5, 2.5], y: [0, 5], w: 270, h: 220, xt: [], yt: [], xl: "가중치 · 학습률이 너무 크다", yl: "손실", alt: "학습률이 크면 골짜기를 건너뛰며 손실이 커진다",
          fns: [{ f: x => x * x, c: "currentColor" }, { f: [[-1, 1], [1.4, 1.96], [-1.96, 3.84]], arrow: true, dots: true, c: "var(--gc)" }] }),
        PLOT({ x: [-2.5, 2.5], y: [0, 5], w: 270, h: 220, xt: [], yt: [], xl: "가중치 · 학습률이 알맞다", yl: "손실", alt: "학습률이 알맞으면 골짜기 바닥으로 내려간다",
          fns: [{ f: x => x * x, c: "currentColor" }, { f: [[-2, 4], [-0.8, 0.64], [-0.32, 0.1]], arrow: true, dots: true, c: "var(--gc)" }] })) +
        "<p>한 걸음 = 기울기 × 학습률. 보폭이 크면 골짜기를 건너뛰어 오히려 올라간다.</p>",
      ex: `
learning_rate = 1.0    →  정확도 20~40% 에서 맴돈다     # 보폭이 커서 골짜기를 건너뛴다
learning_rate = 0.01   →  바로 훈련된다

너무 크면 손실이 튄다  ·  너무 작으면 멈춘 것처럼 보인다`,
      code: [
        [String.raw`model.compile(optimizer=keras.optimizers.RMSprop(learning_rate=1.0),
              loss="sparse_categorical_crossentropy",
              metrics=["accuracy"])`, "문자열 `\"rmsprop\"` 대신 객체를 넘기면 학습률을 정할 수 있다. 1.0 은 너무 크다"],
        [String.raw`model.compile(optimizer=keras.optimizers.RMSprop(learning_rate=1e-2),
              loss="sparse_categorical_crossentropy",
              metrics=["accuracy"])`, "`1e-2` = 0.01. 같은 모델이 이제 훈련된다"],
      ],
      use: [
        ["옵티마이저 기본값", "`RMSprop` · `Adam` 은 0.001, `SGD` 는 0.01. 문자열로 넘기면 이 값이다"],
        ["`ReduceLROnPlateau`", "`val_loss` 가 `patience` 에포크 멈추면 학습률에 `factor`(기본 0.1)를 곱한다"],
        ["학습률 스케줄", "`CosineDecay(..., warmup_steps=)` 처럼 처음엔 올리고 뒤로 갈수록 줄인다"],
      ],
      trap: "학습률을 바꿔도 안 되면 배치 크기를, 그래도 안 되면 데이터와 레이블을 의심한다.",
    },
    {
      id: "capacity-up", t: "먼저: 과대적합이 안 오면 모델을 키운다",
      key: "검증 손실이 다시 오르지 않고 평평하면 ==힘이 모자란 것==이다. 층을 늘리거나 유닛을 늘린다.",
      fig: PLOT({ x: [1, 20], y: [0, 1], w: 520, h: 240, xl: "에포크", yl: "검증 손실", xt: [1, 5, 10, 15, 20], yt: [],
        fns: [{ f: [[1, 0.55], [3, 0.38], [5, 0.32], [7, 0.30], [10, 0.34], [15, 0.45], [20, 0.58]], label: "가중치 407,050 개 · 내려갔다 오른다", at: 20, dy: 84 },
          { f: [[1, 0.90], [3, 0.82], [5, 0.78], [8, 0.76], [12, 0.75], [20, 0.75]], label: "가중치 7,850 개 · 평평하게 멈춘다", at: 20, dy: -10 }] }) +
        "<p>곡선의 모양만 나타낸 그림이다. 다시 오르는 지점이 보여야 규제할 것이 생긴다.</p>",
      ex: `
Dense(10) 하나                →  784×10 + 10            = 7,850 개
Dense(512) + Dense(10)        →  784×512 + 512 + 5,130  = 407,050 개

가중치 7,850 개     →  검증 손실이 평평하게 멈춘다     # 과소적합
가중치 407,050 개   →  검증 손실이 내려갔다 오른다     # 이제 규제할 차례`,
      code: [
        [String.raw`model = keras.Sequential([layers.Dense(10, activation="softmax")])`, "작은 모델. 과대적합이 오지 않는다"],
        [String.raw`model = keras.Sequential([
    layers.Dense(512, activation="relu"),
    layers.Dense(10, activation="softmax")
])`, "층을 하나 더하고 512 유닛으로 키웠다"],
      ],
      trap: "훈련은 되는데 검증이 기준점을 못 넘으면 크기가 아니라 구조(층 종류)가 문제에 안 맞는 것이다.",
    },
    {
      id: "capacity-down", t: "규제 1 · 유닛 수를 줄인다",
      key: "외울 자리가 모자라면 ==중요한 무늬만== 남긴다. 작게 시작해 검증 손실이 안 줄 때까지 키운다.",
      fig: PLOT({ x: [1, 20], y: [0.2, 1], w: 520, h: 250, xl: "에포크", yl: "검증 손실", xt: [1, 5, 10, 15, 20], yt: [],
        fns: [{ f: [[1, 0.62], [3, 0.46], [6, 0.35], [10, 0.30], [14, 0.31], [20, 0.36]], label: "유닛 4 · 늦게 오른다", at: 20, dy: 20 },
          { f: [[1, 0.45], [2, 0.34], [4, 0.29], [6, 0.31], [10, 0.40], [20, 0.60]], label: "유닛 16", at: 20, dy: -9 },
          { f: [[1, 0.31], [2, 0.36], [4, 0.47], [8, 0.64], [12, 0.76], [20, 0.92]], label: "유닛 512 · 곧바로 오른다", at: 20, dy: 28, dx: -6 }] }) +
        "<p>곡선의 모양만 나타낸 그림이다. 모델이 클수록 검증 손실이 일찍, 가파르게 오른다.</p>",
      ex: `
입력 10000 칸, 층 3개 (유닛, 유닛, 1)

유닛 4     →  가중치    40,029 개   # 천천히, 늦게 과대적합
유닛 16    →  가중치   160,305 개   # 기준
유닛 512   →  가중치 5,383,681 개   # 1 에포크 만에 과대적합`,
      code: [
        [String.raw`model = keras.Sequential([
    layers.Dense(16, activation="relu"),
    layers.Dense(16, activation="relu"),
    layers.Dense(1, activation="sigmoid")
])`, "원본. 10000×16+16 + 16×16+16 + 16+1 = 160,305"],
        [String.raw`model = keras.Sequential([
    layers.Dense(4, activation="relu"),
    layers.Dense(4, activation="relu"),
    layers.Dense(1, activation="sigmoid")
])`, "16 → 4. 10000×4+4 + 4×4+4 + 4+1 = 40,029"],
      ],
      trap: "너무 줄이면 과소적합이다. 훈련 손실조차 안 내려가면 줄인 게 지나친 것이다.",
    },
    {
      id: "l2", t: "규제 2 · L2: 큰 가중치에 벌점",
      key: "손실에 ==0.002 × 가중치²의 합==을 더한다. 가중치가 작아야 손실이 작아진다.",
      fig: PLOT({ x: [-5, 5], y: [0, 18], w: 500, h: 260, xl: "가중치 w", yl: "벌점 (× 0.002 하기 전)", yt: [0, 4, 8, 12, 16],
        fns: [{ f: w => w * w, label: "L2: w²", at: 1.6, dx: -8, dy: -12 }, { f: Math.abs, label: "L1: |w|", at: 5, dx: -4, dy: -9 }],
        pts: [{ x: 3, y: 9, label: "3² = 9", dx: -10, dy: 0, anchor: "end" }, { x: -4, y: 16, label: "(−4)² = 16", dx: 10 },
          { x: 3, y: 3, label: "|3| = 3", hi: false, dx: 4, dy: 20 }, { x: -4, y: 4, label: "|−4| = 4", hi: false, dx: 0, dy: 22, anchor: "middle" }] }),
      ex: `
가중치 [3, -4],  원래 손실 0.30

L2 벌점  0.002 × (3² + 4²) = 0.002 × 25   →  0.05
손실     0.30 + 0.05                       →  0.35

L1 벌점  0.002 × (|3| + |-4|) = 0.002 × 7  →  0.014     # 제곱 대신 절댓값`,
      code: [
        [String.raw`from keras import regularizers`, ""],
        [String.raw`layers.Dense(16,
             kernel_regularizer=regularizers.l2(0.002),
             activation="relu")`, "`kernel` = 이 층의 가중치 행렬 W. 그 제곱 합 × 0.002 가 손실에 더해진다"],
        [String.raw`regularizers.l1(0.001)`, "L1: 절댓값의 합 × 0.001"],
        [String.raw`regularizers.l1_l2(l1=0.001, l2=0.001)`, "둘 다"],
      ],
      use: [
        ["층의 인자", "`Dense` · `Conv2D` 의 `kernel_regularizer=`. 벌점은 `model.losses` 에 모인다"],
        ["책의 IMDB 예제", "은닉층 두 개에 `l2(0.002)` 를 걸고 검증 손실 곡선을 원본과 비교한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter05_fundamentals-of-ml.ipynb"],
        ["`AdamW`", "`weight_decay=`. 손실에 더하지 않고 갱신할 때 가중치를 직접 줄인다. ViT 예제가 이 방식", "https://github.com/keras-team/keras-io/blob/master/examples/vision/image_classification_with_vision_transformer.py"],
      ],
      trap: "벌점은 `loss` 와 `val_loss` 양쪽에 다 들어간다. 규제를 건 모델과 안 건 모델은 손실 대신 지표로 비교한다.",
    },
    {
      id: "dropout", t: "규제 3 · 드롭아웃: 무작위로 끄고 남은 건 키운다",
      key: "훈련 중 층 출력의 일부를 ==무작위로 0==으로 만들고, 남은 값은 `1 / (1 - rate)` 배 한다.",
      fig: ROW(M(["0.2", "0.5", "1.3", "0.8"], { cap: "앞 층의 출력" }), "→", M(["0", "0.5", "1.3", "0"], { hi: [[0, 0], [0, 3]], cap: "절반을 끈다" }), "× 2 →",
        M(["0", "1.0", "2.6", "0"], { hi: [[0, 0], [0, 3]], cls: "c", cap: "다음 층의 입력" })),
      ex: `
출력        [0.2, 0.5, 1.3, 0.8]         rate = 0.5
절반을 끈다  [0,   0.5, 1.3, 0  ]         # 어느 칸이 꺼질지는 매번 다르다
× 2         [0,   1.0, 2.6, 0  ]         # 1 / (1 - 0.5) = 2

rate = 0.2  →  남은 값 × 1.25            # 1 / 0.8`,
      code: [
        [String.raw`model = keras.Sequential([
    layers.Dense(16, activation="relu"),
    layers.Dropout(0.5),
    layers.Dense(16, activation="relu"),
    layers.Dropout(0.5),
    layers.Dense(1, activation="sigmoid")
])`, "`Dropout` 은 바로 **앞 층의 출력**에 작용한다. 가중치가 없고 shape 도 안 바꾼다. 비율은 보통 0.2~0.5"],
      ],
      use: [
        ["분류기 바로 앞", "마지막 `Dense` 앞에 하나. 책의 컨브넷은 풀링 뒤에 `Dropout(0.25)`", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter08_image-classification.ipynb"],
        ["순환 층", "`LSTM` · `GRU` 는 `dropout=` · `recurrent_dropout=` 인자로 건다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter13_timeseries-forecasting.ipynb"],
        ["컨브넷 특성 맵", "`SpatialDropout2D` 는 칸이 아니라 채널을 통째로 끈다"],
      ],
      trap: "`Dropout(0.5)` 의 0.5 는 남기는 비율이 아니라 **끄는** 비율이다.",
    },
    {
      id: "dropout-test", t: "드롭아웃은 테스트 때 꺼진다",
      key: "예측할 때는 ==아무것도 끄지 않는다.== 훈련 때 미리 키워 뒀기 때문에 출력 크기가 평균적으로 같다.",
      ex: `
값이 전부 1.0 인 유닛 100개,  rate = 0.2

훈련   평균 80개 생존 × 1.25  →  합 100
테스트  100개 그대로 × 1      →  합 100        # 규모가 같다`,
      code: [
        [String.raw`layer = layers.Dropout(0.5)`, ""],
        [String.raw`layer(x, training=True)`, "훈련 모드: `[0.2, 0.5, 1.3, 0.8]` → 예) `[0, 1.0, 2.6, 0]`"],
        [String.raw`layer(x, training=False)`, "추론 모드: `[0.2, 0.5, 1.3, 0.8]` 그대로 통과"],
        [String.raw`model.fit(x, y)`, "`fit` 은 알아서 `training=True`"],
        [String.raw`model.predict(x)`, "`predict` · `evaluate` 는 알아서 `training=False`"],
      ],
      trap: "훈련 정확도가 검증 정확도보다 낮게 나올 수 있다. 훈련 때만 절반이 꺼져 있어서다.",
    },
    {
      id: "early-stop", t: "조기 종료 = 검증 손실이 바닥일 때 멈춘다",
      key: "`patience` 에포크 동안 나아지지 않으면 멈춘다. 에포크 수를 손으로 찾을 필요가 없다.",
      fig: PLOT({ x: [0.5, 8.5], y: [0.38, 0.52], w: 540, h: 240, xl: "에포크", yl: "val_loss", xt: [1, 2, 3, 4, 5, 6, 7, 8], yt: [[0.40, "0.40"], [0.45, "0.45"], [0.50, "0.50"]],
        fns: [{ f: [[1, 0.50], [2, 0.42], [3, 0.40], [4, 0.41], [5, 0.43]] }], vl: [{ v: 5.5, label: "여기서 멈춤 · 6~100번째는 돌지 않는다" }],
        pts: [{ x: 1, y: 0.50, hi: false }, { x: 2, y: 0.42, hi: false }, { x: 3, y: 0.40, label: "최저 0.40", dx: 0, dy: 21, anchor: "middle" },
          { x: 4, y: 0.41, label: "못 넘음 · 1", hi: false, dx: 6, dy: 19 }, { x: 5, y: 0.43, label: "못 넘음 · 2", hi: false, dx: -10, dy: -5, anchor: "end" }] }),
      ex: `
에포크     1     2     3     4     5
검증 손실  0.50  0.42  0.40  0.41  0.43       patience = 2

최저는 3 (0.40).  4, 5 가 연속으로 못 넘었다  →  5 뒤에 멈춘다
restore_best_weights=True  →  3 에포크의 가중치로 되돌린다`,
      code: [
        [String.raw`callbacks = [
    keras.callbacks.EarlyStopping(
        monitor="val_loss",
        patience=2,
        restore_best_weights=True,
    )
]`, "지켜볼 값은 `val_loss`. 2번 연속 못 넘으면 중단, 가장 좋았던 가중치로 복원"],
        [String.raw`model.fit(x, y, epochs=100, validation_split=0.2,
          callbacks=callbacks)`, "`epochs` 는 넉넉히 준다. 실제로는 5에서 끝난다"],
      ],
      use: [
        ["책의 텍스트 분류", "`monitor=\"val_loss\"`, `patience=2`, `restore_best_weights=True` 를 그대로 쓴다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter14_text-classification.ipynb"],
        ["`ModelCheckpoint`", "같이 쓴다. `save_best_only=True` 로 바닥의 모델을 파일로도 남긴다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter07_deep-dive-keras.ipynb"],
        ["`start_from_epoch=`", "초반 몇 에포크는 세지 않는다. 학습률 워밍업처럼 처음이 불안정할 때"],
      ],
      trap: "`restore_best_weights` 가 없으면 멈춘 순간(5 에포크, 0.43)의 가중치가 남는다.",
    },
    {
      id: "more-data", t: "데이터를 더 모으는 것이 최고의 규제",
      key: "규제는 외우기를 방해할 뿐 새 정보를 주지 않는다. 데이터가 ==촘촘해지면== 사이를 잇기가 쉬워진다.",
      fig: (() => {
        const X = v => 110 + v * 36, row = (y, name, seen, note) =>
          "<text x='96' y='" + (y + 5) + "' text-anchor='end' font-size='13' font-weight='700'>" + name + "</text>" +
          "<line x1='" + X(0) + "' y1='" + y + "' x2='" + X(10) + "' y2='" + y + "' stroke='currentColor' stroke-width='1.5'/>" +
          seen.map(v => "<circle cx='" + X(v) + "' cy='" + y + "' r='6' style='fill:var(--gc);stroke:currentColor' stroke-width='1.5'/><text x='" + X(v) + "' y='" + (y + 24) + "' text-anchor='middle' font-size='12'>" + v + "</text>").join("") +
          "<circle cx='" + X(5) + "' cy='" + y + "' r='6' style='fill:#fff;stroke:currentColor' stroke-width='1.5'/><text x='" + X(5) + "' y='" + (y - 13) + "' text-anchor='middle' font-size='12.5' font-weight='700'>x = 5 ?</text>" +
          "<text x='" + (X(10) + 22) + "' y='" + (y + 5) + "' font-size='12.5'>" + note + "</text>";
        return SVG(630, 122, row(30, "본 점 2개", [0, 10], "가장 가까운 점까지 5") + row(92, "본 점 6개", [0, 2, 4, 6, 8, 10], "가장 가까운 점까지 1"), "본 점이 촘촘할수록 처음 보는 x = 5 가 본 점에 가깝다");
      })(),
      ex: `
본 점  x = 0, 10               →  x = 5 는?   양쪽에서 5 씩 떨어져 있다  # 짐작
본 점  x = 0, 2, 4, 6, 8, 10   →  x = 5 는?   4 와 6 바로 사이          # 거의 확실

순서:  데이터 늘리기 · 고치기  →  조기 종료  →  용량 줄이기 · L2 · 드롭아웃`,
      use: [
        ["데이터 증강", "`RandomFlip` · `RandomRotation` 층이 같은 그림을 매번 다르게 바꿔 보여 준다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter08_image-classification.ipynb"],
        ["사전 훈련 모델", "큰 데이터에서 배운 가중치를 가져와 작은 데이터의 빈자리를 메운다"],
      ],
      trap: "레이블이 틀린 데이터는 늘려도 소용없다. 양보다 먼저 잘못 붙은 레이블을 고친다.",
    },
  ],
});

LAB.add({
  id: "workflow", g: "general", name: "워크플로", en: "ML workflow",
  one: "작업 정의 → 모델 개발 → 배포. 모델 코드는 가운데 한 칸일 뿐이다.",
  needs: ["evaluation", "regularize", "compile-fit"],
  ctx: {
    key: "훈련 루프(`fit`)는 ==가운데 칸 '모델 개발' 안==에서만 돈다. 앞 칸은 데이터와 지표를 정하고, 뒤 칸은 저장한 모델 파일을 다룬다.",
    fig: FLOW([{ t: "1 작업 정의", s: "입력 · 출력 · 데이터 · 지표" }, { t: "2 모델 개발", s: "기준점 → 과대적합 → 규제", hi: true }, { t: "3 배포", s: "내보내기 · 감시 · 재훈련" }]) +
      "<p>가운데 칸을 펼치면 그 안에서 훈련과 검증이 되풀이된다.</p>" +
      FLOW([{ t: "텐서로 바꾸기" }, { t: "model.fit(...)", s: "훈련 루프", hi: true }, { t: "검증 점수", s: "기준점과 비교" }, { t: "모델을 고친다", s: "키우기 · 규제 · 튜닝", a: "되풀이" }, { t: "테스트 1번", a: "확정" }]),
  },
  mods: [
    {
      id: "stages", t: "3단계 체크리스트",
      key: "코드를 쓰기 전에 ==무엇을 맞힐지, 무엇으로 잴지==가 먼저다.",
      ex: `
1. 작업 정의   [ ] 입력과 출력      [ ] 데이터 모으고 직접 보기   [ ] 성공 지표
2. 모델 개발   [ ] 텐서로 바꾸기    [ ] 평가 방법 고르기
              [ ] 기준점 넘기      [ ] 일부러 과대적합          [ ] 규제 · 튜닝
3. 배포       [ ] 기대치 맞추기    [ ] 내보내기                 [ ] 감시 · 재훈련`,
      trap: "모델의 일반화는 거의 전부 데이터에서 나온다. 가장 품이 드는 칸은 1번이다.",
    },
    {
      id: "define", t: "작업 정의: 입력 · 출력이 마지막 층과 손실을 정한다",
      key: "무엇을 넣어 무엇을 맞히는지 정하면 ==문제 유형==이 나오고, 유형이 마지막 층과 손실을 정한다.",
      ex: `
리뷰 → 긍정 / 부정    이진 분류  →  Dense(1, sigmoid) + binary_crossentropy
문의 → 부서 5개 중 1  다중 분류  →  Dense(5, softmax) + sparse_categorical_crossentropy
집 정보 → 집값        회귀      →  Dense(1)          + mean_squared_error`,
      code: [
        [String.raw`layers.Dense(1, activation="sigmoid")`, "이진 분류: 0~1 숫자 하나 = 긍정일 확률"],
        [String.raw`layers.Dense(5, activation="softmax")`, "다중 분류: 합이 1 인 확률 5개"],
        [String.raw`layers.Dense(1)`, "회귀: 활성화 없이 숫자 하나 그대로"],
      ],
      trap: "'입력으로 출력을 맞힐 수 있다'는 것 자체가 가설이다. 모델을 돌려 보기 전에는 모른다.",
    },
    {
      id: "look", t: "작업 정의: 데이터를 직접 본다",
      key: "모델에 넣기 전에 ==클래스 비율==부터 센다. 그 비율이 넘어야 할 기준점이다.",
      fig: BARS({ v: [600, 200, 150, 50], labels: ["기타", "환불", "배송", "계정"], hi: [0], dec: 0, bw: 56, cap: "문의 1000건 · 가장 큰 막대 600 = 기준점 60%" }),
      ex: `
문의 1000건:  기타 600 · 환불 200 · 배송 150 · 계정 50

전부 '기타' 라고 답하면  →  600 / 1000 = 60%     # 넘어야 할 기준점

같이 볼 것   대표성: 훈련 사진은 전문가 촬영, 실제 입력은 휴대폰 사진
            누출:  본문 끝의 '→ 환불팀 전달' 메모만 보고 맞힌다`,
      code: [
        [String.raw`pos_rate = y_all.mean()`, "0/1 레이블의 평균 = 1 의 비율 → 예) `0.1`  10개 중 1개꼴"],
        [String.raw`max(pos_rate, 1 - pos_rate)`, "많은 쪽만 답했을 때의 정확도 → `0.9`  이것이 기준점"],
      ],
      trap: "2013년의 스팸으로 훈련한 필터는 오늘의 스팸을 못 잡는다. 데이터는 시간이 지나면 낡는다(개념 이동).",
    },
    {
      id: "metric", t: "작업 정의: 성공 지표. 불균형이면 정확도는 속인다",
      key: "클래스가 치우쳐 있으면 정확도 대신 ==재현율(진짜 중 찾아낸 비율)==과 정밀도를 본다.",
      fig: "<table><tr><th></th><th>예측: 정상</th><th>예측: 암</th></tr>" +
        "<tr><th>실제 정상 990명</th><td>990 · 맞힘</td><td>0</td></tr>" +
        "<tr><th>실제 암 10명</th><td><b>10 · 놓침</b></td><td><b>0 · 찾음</b></td></tr></table>" +
        "<p>정확도 = 맞힌 990 ÷ 전체 1000 = 99%. 재현율 = 찾은 0 ÷ 실제 암 10 = 0%.</p>",
      ex: `
1000명 중 암 환자 10명.  모델이 전원 '정상' 이라고 답한다

정확도  990 / 1000  →  99%        # 좋아 보인다
재현율    0 / 10    →   0%        # 암을 하나도 못 찾았다`,
      code: [
        [String.raw`labels = np.array([1, 0, 0, 0, 0, 0, 0, 0, 0, 0])`, "10명 중 1명만 양성(1)"],
        [String.raw`preds = np.zeros(10)`, "전부 0(정상)이라고 답하는 모델"],
        [String.raw`(preds == labels).mean()`, "맞힌 비율 → `0.9`  정확도 90%"],
        [String.raw`preds[labels == 1].mean()`, "`labels == 1` 인 자리만 고른다(불리언 인덱싱) → `0.0`  재현율 0%"],
      ],
      use: [
        ["`metrics=[...]`", "`keras.metrics.Recall()` · `Precision()` 을 넣으면 에포크마다 `val_recall` 이 찍힌다"],
        ["사기 거래 탐지 예제", "양성이 드문 데이터라 정밀도 · 재현율을 재고 `class_weight` 로 양성을 키운다", "https://github.com/keras-team/keras-io/blob/master/examples/structured_data/imbalanced_classification.py"],
        ["`AUC()`", "기준값 하나가 아니라 모든 기준값에 걸친 성적. 기준값을 정하기 전에 본다"],
      ],
      trap: "지표는 프로젝트의 모든 선택을 이끈다. 고객이 실제로 원하는 것과 맞닿은 숫자여야 한다.",
    },
    {
      id: "develop", t: "모델 개발: 기준점 넘기 → 일부러 과대적합 → 규제",
      key: "가장 좋은 모델은 과소적합과 과대적합의 ==경계==에 있다. 경계를 알려면 한 번 넘어가 봐야 한다.",
      fig: PLOT({ x: [-0.5, 3.6], y: [50, 104], w: 540, h: 250, yl: "정확도", xt: [[0, "기준점"], [1, "① 작은 모델"], [2, "② 키운다"], [3, "③ 드롭아웃"]], yt: [[60, "60%"], [70, "70%"], [80, "80%"], [90, "90%"], [100, "100%"]],
        fns: [{ f: [[0, 60], [1, 75], [2, 82], [3, 86]], label: "검증", at: 3.55, dy: 5 }, { f: [[2, 99], [3, 90]], label: "훈련", at: 3.55, dy: 1 }],
        pts: [{ x: 0, y: 60, label: "60", dx: 0, dy: -11, anchor: "middle" }, { x: 1, y: 75, label: "75", dx: 0, dy: -11, anchor: "middle" }, { x: 2, y: 82, label: "82", dx: 0, dy: 20, anchor: "middle" },
          { x: 3, y: 86, label: "86", dx: 0, dy: 20, anchor: "middle" }, { x: 2, y: 99, label: "99 · 차이 17", hi: false, dx: -10, dy: 4, anchor: "end" }, { x: 3, y: 90, label: "90 · 차이 4", hi: false, dx: -4, dy: -12, anchor: "middle" }] }),
      ex: `
기준점 (많은 쪽만 답하기)         검증 60%
① 작은 모델                     검증 75%    # 기준점을 넘었다 = 배울 게 있다
② 키운다        훈련 99%         검증 82%    # 과대적합 도달 = 힘은 충분
③ 드롭아웃      훈련 90%         검증 86%    # 경계로 되돌아온다
④ 훈련 + 검증으로 다시 훈련  →  테스트 1번`,
      code: [
        [String.raw`layers.Dense(16, activation="relu"),`, "① 작게 시작"],
        [String.raw`layers.Dense(512, activation="relu"),
layers.Dense(512, activation="relu"),`, "② 층을 더하고 키운다. 검증 손실이 오르기 시작하면 도달"],
        [String.raw`layers.Dense(512, activation="relu"),
layers.Dropout(0.5),`, "③ 규제를 넣고 검증 점수를 다시 본다"],
      ],
      trap: "여러 번 해도 기준점을 못 넘으면 모델이 아니라 '입력에 답이 들어 있다'는 가정을 의심한다.",
    },
    {
      id: "expect", t: "배포: '정확도 98%' 대신 실패의 모습을 말한다",
      key: "듣는 사람은 98% 를 100% 로 듣는다. ==몇 건을 잘못 잡고 몇 건을 놓치는지==로 말한다.",
      fig: ROW(BARS({ v: [0.9, 0.6, 0.4, 0.2], hi: [0, 1], max: 1, dec: 1, cap: "기준 0.5 · 사기 2건", bw: 40 }),
        BARS({ v: [0.9, 0.6, 0.4, 0.2], hi: [0, 1, 2], max: 1, dec: 1, cap: "기준 0.3 · 사기 3건", bw: 40 })) +
        "<p>모델이 낸 확률은 그대로다. 기준을 낮추면 사기로 표시하는 막대(짙은 색)만 늘어난다.</p>",
      ex: `
'정확도 98%'  →  '정상 100건 중 5건을 사기로 잘못 표시, 사기 100건 중 37건을 놓침'

확률       [0.9, 0.6, 0.4, 0.2]
기준 0.5   [사기, 사기, 정상, 정상]
기준 0.3   [사기, 사기, 사기, 정상]       # 덜 놓치지만 더 많이 잘못 잡는다`,
      code: [
        [String.raw`probs = np.array([0.9, 0.6, 0.4, 0.2])`, "모델이 낸 '사기일 확률'"],
        [String.raw`probs > 0.5`, "칸마다 비교 → `[True, True, False, False]`"],
        [String.raw`probs > 0.3`, "기준을 낮춘다 → `[True, True, True, False]`"],
      ],
      trap: "기준을 어디에 둘지는 모델이 아니라 사업이 정한다. 놓치는 것과 잘못 잡는 것 중 뭐가 더 비싼가.",
    },
    {
      id: "export", t: "배포: 어디서 돌릴지 고른다",
      key: "훈련 코드를 그대로 서비스에 올리는 일은 드물다. ==저장한 모델 파일==을 서버 · 기기 · 브라우저로 가져간다.",
      ex: `
서버 (REST API)  →  인터넷 필요 · 큰 모델 가능 · 입력이 서버로 간다
기기 안          →  인터넷 불필요 · 빠른 응답 · 모델이 작아야 한다
브라우저         →  사용자 컴퓨터에서 계산 · 입력이 밖으로 안 나간다

작게 만드는 법   →  가지치기 (영향 작은 가중치 제거) · 양자화 (float32 → int8, 크기 1/4)`,
      code: [
        [String.raw`model.save("model.keras")`, "구조 + 가중치를 파일 하나로 저장"],
        [String.raw`model = keras.saving.load_model("model.keras")`, "서비스 쪽에서 불러온다. 훈련 코드는 필요 없다"],
        [String.raw`model.predict(x)`, "추론만 한다"],
      ],
      use: [
        ["`.keras` 파일", "구조 · 가중치 · 컴파일 설정이 든 zip 하나. `load_model` 로 통째로 되살린다", "https://github.com/keras-team/keras-io/blob/master/guides/serialization_and_saving.py"],
        ["`model.export(경로)`", "추론만 하는 SavedModel 로 내보낸다. 파이썬 모델 코드 없이 서빙 서버가 읽는다"],
        ["기기 안 (LiteRT)", "`model.export(\"model.tflite\", format=\"litert\")` 로 휴대폰용 파일을 만든다", "https://github.com/keras-team/keras-io/blob/master/guides/litert_export.py"],
      ],
      trap: "옛 소스코드의 `model.save(\"model.h5\")` 는 예전 파일 형식이다. 케라스 3 은 `.keras`.",
    },
    {
      id: "monitor", t: "배포: 감시하고 다시 훈련한다",
      key: "코드가 그대로여도 ==세상이 바뀌어== 성능이 떨어진다. 새 데이터로 계속 재고 다시 훈련한다.",
      fig: PLOT({ x: [0, 13], y: [80, 100], w: 500, h: 230, xl: "배포 후", yl: "정확도", xt: [[1, "1개월"], [4, "4개월"], [8, "8개월"], [12, "12개월"]], yt: [[80, "80%"], [85, "85%"], [90, "90%"], [95, "95%"], [100, "100%"]],
        fns: [{ f: [[1, 95], [4, 93], [8, 90], [12, 86]] }],
        pts: [{ x: 1, y: 95, label: "95%", dx: 0, dy: -12, anchor: "middle" }, { x: 4, y: 93, label: "93%", dx: 0, dy: -12, anchor: "middle" }, { x: 8, y: 90, label: "90%", dx: 0, dy: -12, anchor: "middle" }, { x: 12, y: 86, label: "86%", dx: 0, dy: -12, anchor: "middle" }] }),
      ex: `
배포 후     1개월   4개월   8개월   12개월
정확도      95%    93%    90%    86%        # 모델 코드는 한 줄도 안 바뀌었다

사용자 취향 · 상품 구성이 바뀜 (개념 이동)  →  새 데이터로 재훈련
모델이 틀린 샘플을 특히 챙겨 모은다`,
      code: [
        [String.raw`model.evaluate(x_new, y_new)`, "최근 데이터로 다시 잰다. 정답을 바로 못 얻으면 일부를 사람이 검수"],
        [String.raw`model = get_model()`, "점수가 떨어졌으면 다음 세대 모델"],
        [String.raw`model.fit(np.concatenate([x_old, x_new]),
          np.concatenate([y_old, y_new]), ...)`, "옛 데이터에 새 데이터를 이어 붙여 훈련"],
      ],
      trap: "배포는 끝이 아니다. 배포한 날부터 다음 모델을 준비한다.",
    },
  ],
});

LAB.add({
  id: "tuning", g: "scale", name: "튜닝과 앙상블", en: "Hyperparameter tuning / Ensembling",
  one: "사람이 정하던 숫자를 튜너가 찾고, 여러 모델의 예측을 평균해 마지막 몇 % 를 얻는다.",
  needs: ["model", "compile-fit", "evaluation"],
  ctx: {
    key: "튜너는 훈련 루프 ==바깥을 한 겹 더== 돈다. 시도마다 새 모델로 `fit` 전체를 돌리고 검증 점수를 적는다. 앙상블은 훈련이 다 끝난 뒤의 일이다.",
    fig: LOOP({ hi: ["fit", "val"], title: "tuner.search(...) 가 시도마다 한 번씩 돌리는 model.fit(...)", note: { val: "이 점수로 설정을 고른다" } }) +
      "<p>바깥 루프는 튜너가 돌린다. 앙상블은 그 뒤에 여러 모델의 예측을 섞는다.</p>" +
      FLOW([{ t: "튜너", s: "설정을 고른다" }, { t: "build_model(hp)", s: "새 모델" }, { t: "fit", s: "훈련 전체", hi: true }, { t: "검증 점수", s: "기록 · 다음 시도로" }, { t: "predict 평균", s: "앙상블", a: "탐색 끝", dash: true }]),
  },
  mods: [
    {
      id: "hyperparam", t: "하이퍼파라미터 = 훈련이 못 정하는 숫자",
      key: "가중치는 훈련이 정한다. ==층 수 · 유닛 수 · 학습률 · 드롭아웃 비율==은 훈련 전에 사람이 정한다.",
      ex: `
Dense(16)            16      →  하이퍼파라미터     # 사람이 적는다
Dropout(0.5)         0.5     →  하이퍼파라미터
learning_rate=1e-3   0.001   →  하이퍼파라미터
층을 2개 쌓았다       2       →  하이퍼파라미터

W = [[0.13, -0.42, ...]]     →  파라미터          # 훈련이 채운다 (옵티마이저가 갱신)`,
      code: [
        [String.raw`model = keras.Sequential([
    layers.Dense(16, activation="relu"),
    layers.Dropout(0.5),
    layers.Dense(10, activation="softmax")
])`, "`16`, `0.5`, 층 개수: 코드에 직접 적은 숫자는 전부 하이퍼파라미터"],
        [String.raw`model.compile(optimizer=keras.optimizers.RMSprop(learning_rate=1e-3),
              loss="sparse_categorical_crossentropy")`, "`1e-3` 도, 옵티마이저 종류도"],
      ],
      trap: "하이퍼파라미터에는 기울기가 없다. 값을 바꿀 때마다 모델을 처음부터 훈련해 봐야 점수를 안다.",
    },
    {
      id: "cost", t: "전부 해 볼 수 없다: 조합은 곱으로 는다",
      key: "후보가 3개인 값이 4종류면 3⁴ = 81 조합이다. 그래서 ==일부만 골라== 시험한다.",
      fig: BARS({ v: [81, 256, 40], labels: ["후보 3개씩", "후보 4개씩", "튜너"], hi: [2], dec: 0, bw: 70, cap: "훈련 횟수 · 전부 해 보기 vs 20 × 2 번만" }),
      ex: `
유닛 3 × 학습률 3 × 드롭아웃 3 × 층 수 3  →  81 조합
81 × 10분                                →  810분 = 13.5시간
후보를 4개씩으로 늘리면 4⁴ = 256           →  약 43시간

max_trials=20, executions_per_trial=2    →  20 × 2 = 40번만 훈련`,
      code: [
        [String.raw`import keras_tuner as kt`, "KerasTuner. 관례로 `kt`"],
        [String.raw`tuner = kt.BayesianOptimization(
    build_model,
    objective="val_accuracy",
    max_trials=20,
    executions_per_trial=2,
    directory="mnist_kt_test",
    overwrite=True,
)`, "`build_model`: 모델 만드는 함수(괄호 없이 함수 자체를 넘긴다). `objective`: 높일 점수. 조합 20개 × 2번씩"],
      ],
      trap: "`executions_per_trial=2` 는 같은 조합을 2번 훈련해 평균 낸다는 뜻이다. 한 번의 운을 줄인다.",
    },
    {
      id: "build-model", t: "build_model(hp): 숫자 자리에 hp.… 를 넣는다",
      key: "평소 모델 코드에서 ==숫자가 있던 자리==에 `hp.Int` · `hp.Choice` 를 적는다. 튜너가 부를 때마다 다른 값이 나온다.",
      ex: `
hp.Int("units", min_value=16, max_value=64, step=16)  →  16, 32, 48, 64 중 하나
hp.Choice("optimizer", ["rmsprop", "adam"])           →  둘 중 하나

가능한 조합  4 × 2  →  8 가지`,
      code: [
        [String.raw`def build_model(hp):`, "튜너가 `hp` 를 채워서 여러 번 부른다"],
        [String.raw`    units = hp.Int(name="units", min_value=16, max_value=64, step=16)`, "16 부터 64 까지 16 간격의 정수 하나. `name` 은 기록에 남는 이름"],
        [String.raw`    model = keras.Sequential([
        layers.Dense(units, activation="relu"),
        layers.Dense(10, activation="softmax")
    ])`, "`16` 이 있던 자리에 `units`"],
        [String.raw`    optimizer = hp.Choice(name="optimizer", values=["rmsprop", "adam"])`, "목록에서 하나 고른다"],
        [String.raw`    model.compile(
        optimizer=optimizer,
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"])`, "`metrics` 에 accuracy 가 있어야 `val_accuracy` 가 생긴다"],
        [String.raw`    return model`, "컴파일까지 끝낸 모델을 돌려준다"],
      ],
      use: [
        ["학습률", "`hp.Float(\"lr\", 1e-4, 1e-2, sampling=\"log\")` 로 로그 간격으로 뽑는다", "https://github.com/keras-team/keras-io/blob/master/guides/keras_tuner/getting_started.py"],
        ["층 수", "`for i in range(hp.Int(\"num_layers\", 1, 3)):` 로 층을 쌓는 횟수 자체를 탐색한다", "https://github.com/keras-team/keras-io/blob/master/guides/keras_tuner/getting_started.py"],
        ["책의 MNIST 튜닝", "유닛 수(16~64)와 옵티마이저 종류, 두 가지만 탐색한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter18_best-practices-for-the-real-world.ipynb"],
      ],
      trap: "`hp.Int` 는 정수 텐서가 아니라 그냥 파이썬 숫자를 돌려준다. 그래서 `Dense(units)` 에 바로 넣는다.",
    },
    {
      id: "search", t: "탐색 → 최적 설정 꺼내기 → 다시 훈련",
      key: "`search` 는 `fit` 과 같은 인자를 받는다. 끝나면 ==좋았던 설정==을 꺼내 그걸로 모델을 새로 만든다.",
      fig: FLOW([{ t: "튜너", s: "다음 설정을 고른다" }, { t: "build_model(hp)", s: "새 모델" }, { t: "fit", s: "처음부터 훈련" }, { t: "val_accuracy", s: "기록", hi: true }]) +
        "<p>이 네 칸을 max_trials 번 되풀이한다. 끝난 뒤에는 한 번만:</p>" +
        FLOW([{ t: "get_best_hyperparameters", s: "점수 높은 설정" }, { t: "build_model(best_hps[0])", s: "새 모델" }, { t: "fit", s: "훈련 + 검증 전부로" }, { t: "테스트 1번" }]),
      ex: `
1번째  units=32, adam      →  val_accuracy 0.971
2번째  units=64, rmsprop   →  val_accuracy 0.975      # 튜너가 다음 조합을 고른다
...
get_best_hyperparameters(4)  →  점수 높은 순으로 설정 4개`,
      code: [
        [String.raw`tuner.search(
    x_train, y_train,
    batch_size=128,
    epochs=100,
    validation_data=(x_val, y_val),
)`, "조합마다 모델을 만들어 훈련하고 검증 점수를 기록한다"],
        [String.raw`top_n = 4`, ""],
        [String.raw`best_hps = tuner.get_best_hyperparameters(top_n)`, "→ 길이 4 인 리스트. `best_hps[0]` 이 1등 설정"],
        [String.raw`model = build_model(best_hps[0])`, "1등 설정으로 **새** 모델. 훈련은 처음부터 다시"],
      ],
      use: [
        ["튜너 종류", "`RandomSearch` · `BayesianOptimization` · `Hyperband`. 다음 설정을 고르는 방식만 다르다", "https://github.com/keras-team/keras-io/blob/master/guides/keras_tuner/getting_started.py"],
        ["책의 MNIST 튜닝", "`search` 에 `EarlyStopping(patience=5)` 를 넘겨 가망 없는 시도를 일찍 끊는다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter18_best-practices-for-the-real-world.ipynb"],
        ["전체로 재훈련", "`np.concatenate((x_train, x_val))` 로 합쳐 1등 설정의 새 모델을 훈련한다", "https://github.com/keras-team/keras-io/blob/master/guides/keras_tuner/getting_started.py"],
      ],
      trap: "다시 훈련할 때는 훈련 + 검증 데이터를 합치고, 데이터가 늘었으니 에포크를 조금 늘린다.",
    },
    {
      id: "val-overfit", t: "튜닝은 검증 세트에 과대적합한다",
      key: "튜너는 검증 점수로 수십~수백 번 고른다. 그 최고점에는 ==운이 섞여== 있다.",
      fig: BARS({ v: [91, 88], labels: ["최고 검증 점수", "테스트 점수"], hi: [1], dec: 0, max: 100, bw: 96, cap: "조합 200개 중 1등 · 보고할 숫자는 오른쪽" }),
      ex: `
조합 200개 중 최고 검증 정확도   →  91%      # 그 검증 세트에 우연히 잘 맞은 조합
같은 모델의 테스트 정확도        →  88%      # 보고할 숫자는 이쪽

많이 탐색할수록 두 숫자의 차이가 벌어진다`,
      code: [
        [String.raw`model = build_model(best_hps[0])`, ""],
        [String.raw`model.fit(np.concatenate([x_train, x_val]),
          np.concatenate([y_train, y_val]), ...)`, "훈련 + 검증을 합쳐 최종 훈련"],
        [String.raw`model.evaluate(x_test, y_test)`, "탐색에 한 번도 쓰지 않은 테스트로 한 번만 잰다"],
      ],
      trap: "학습률 · 모델 크기 · 규제 강도만 거칠게 맞춰도 이득의 대부분을 얻는다.",
    },
    {
      id: "ensemble", t: "앙상블 = 예측을 평균한다",
      key: "여러 모델이 낸 ==확률을 칸마다 평균==하고, 가장 큰 칸을 답으로 고른다.",
      fig: ROW(BARS({ v: [0.5, 0.4, 0.1], hi: [0], max: 1, dec: 1, bw: 30, cap: "모델 A · 답 0" }), BARS({ v: [0.3, 0.6, 0.1], hi: [1], max: 1, dec: 1, bw: 30, cap: "모델 B · 답 1" }),
        BARS({ v: [0.2, 0.5, 0.3], hi: [1], max: 1, dec: 1, bw: 30, cap: "모델 C · 답 1" }), "평균 →", BARS({ v: [0.33, 0.50, 0.17], hi: [1], max: 1, bw: 34, cap: "앙상블 · 답 1" })),
      ex: `
          클래스 0   클래스 1   클래스 2     각자의 답
모델 A      0.5       0.4       0.1          0
모델 B      0.3       0.6       0.1          1
모델 C      0.2       0.5       0.3          1
평균        0.33      0.50      0.17    →    1

(0.5 + 0.3 + 0.2) / 3 = 0.33      (0.4 + 0.6 + 0.5) / 3 = 0.50`,
      code: [
        [String.raw`preds_a = model_a.predict(x_val)`, "→ `(샘플 수, 클래스 수)` 확률 표"],
        [String.raw`preds_b = model_b.predict(x_val)`, "같은 shape"],
        [String.raw`preds_c = model_c.predict(x_val)`, ""],
        [String.raw`final_preds = (preds_a + preds_b + preds_c) / 3`, "같은 자리끼리 더해 3으로 나눈다. shape 그대로"],
        [String.raw`final_preds.argmax(axis=-1)`, "줄마다 가장 큰 칸의 위치 = 최종 답"],
      ],
      trap: "평균 내는 것은 답(0, 1, 1)이 아니라 확률이다. 확신의 크기까지 반영된다.",
    },
    {
      id: "diversity", t: "서로 다르게 틀리는 모델을 섞어야 이득",
      key: "같은 곳에서 틀리는 모델은 평균해도 같은 곳에서 틀린다. ==틀리는 곳이 달라야== 서로 메운다.",
      fig: ROW(M([["O", "O", "O", "O", "X", "X"], ["O", "O", "O", "O", "X", "X"], ["O", "O", "O", "O", "X", "X"]], { hi: [[0, 4], [0, 5], [1, 4], [1, 5], [2, 4], [2, 5]], cap: "같이 틀린다 · 다수결 4 / 6" }),
        M([["O", "O", "O", "O", "X", "X"], ["O", "O", "X", "X", "O", "O"], ["X", "X", "O", "O", "O", "O"]], { hi: [[0, 4], [0, 5], [1, 2], [1, 3], [2, 0], [2, 1]], cap: "다르게 틀린다 · 다수결 6 / 6" })) +
        "<p>줄 = 모델 A · B · C, 칸 = 문제 6개. 세로로 봐서 X 가 하나뿐이면 나머지 둘이 이긴다.</p>",
      ex: `
문제 6개, O = 맞힘.  세 모델 모두 4 / 6

같이 틀림   A  O O O O X X       다르게 틀림   A  O O O O X X
           B  O O O O X X                    B  O O X X O O
           C  O O O O X X                    C  X X O O O O
다수결         O O O O X X  →  4 / 6   다수결    O O O O O O  →  6 / 6`,
      code: [
        [String.raw`final_preds = 0.5 * preds_a + 0.3 * preds_b + 0.2 * preds_c`, "가중 평균. 검증 성적이 좋은 모델에 큰 가중치, 합은 1"],
        [String.raw`# 0.5*[0.5, 0.4, 0.1] + 0.3*[0.3, 0.6, 0.1] + 0.2*[0.2, 0.5, 0.3]`, "앞 모듈의 세 모델로 계산하면"],
        [String.raw`# = [0.38, 0.48, 0.14]`, "0.25+0.09+0.04, 0.20+0.18+0.10, 0.05+0.03+0.06 → 답은 `1`"],
      ],
      trap: "시드만 바꾼 같은 구조보다, 성능이 조금 낮아도 종류가 다른 모델(트리 모델 + 신경망)이 더 보탬이 된다.",
    },
  ],
});

LAB.add({
  id: "speed", g: "scale", name: "속도와 규모", en: "Mixed precision / Quantization / Multi-GPU",
  one: "숫자를 가볍게 하거나 장치를 늘려서, 같은 모델을 더 빨리 · 더 작게 돌린다.",
  needs: ["tensor", "optimizer", "compile-fit"],
  ctx: {
    key: "혼합 정밀도는 ==순전파 · 역전파의 dtype==을 바꾸고, 다중 GPU 는 배치 하나를 장치 수로 나눈다. 양자화는 훈련이 끝난 뒤 추론에만 쓴다.",
    fig: LOOP({ hi: ["forward", "backward", "update"], note: { forward: "float16 계산", backward: "손실 스케일링", update: "float32 가중치" }, batchT: "배치 루프 · 다중 GPU 는 배치 하나를 GPU 수로 나눠 계산한다" }) +
      "<p>양자화는 이 루프 밖, 훈련이 끝난 모델에 한다.</p>" +
      FLOW([{ t: "fit", s: "혼합 정밀도 · 다중 GPU · jit" }, { t: "훈련된 모델", s: "float32 가중치" }, { t: "양자화", s: "float32 → int8", hi: true }, { t: "predict", s: "작고 빠른 추론" }]),
  },
  mods: [
    {
      id: "bits", t: "비트 수 = 숫자 하나의 무게",
      key: "dtype 이름 뒤의 숫자가 칸 하나의 비트 수다. ==비트가 절반이면 메모리도 절반==이다.",
      fig: BARS({ v: [4, 2, 1], labels: ["float32", "float16", "int8"], hi: [0], dec: 0, bw: 64, cap: "가중치 10억 개가 차지하는 메모리 (GB)" }),
      ex: `
dtype      비트   유효 숫자        가중치 10억 개
float32     32   약 7자리     →    4 GB        # 기본
float16     16   약 3자리     →    2 GB        # 절반
int8         8   정수 -128~127  →  1 GB        # 1/4

파라미터 수 × 바이트 = 필요한 메모리           # 32비트 = 4바이트`,
      code: [
        [String.raw`params = 7_000_000_000`, "70억. `_` 는 읽기 쉬우라고 넣는 자릿수 구분"],
        [String.raw`params * 2 / 1e9`, "float16 = 2바이트 → `14.0` GB"],
        [String.raw`params * 1 / 1e9`, "int8 = 1바이트 → `7.0` GB"],
        [String.raw`params * 0.5 / 1e9`, "4비트 = 0.5바이트 → `3.5` GB"],
      ],
      trap: "이건 가중치만의 크기다. 계산 중간값이 쓸 메모리가 더 필요하다.",
    },
    {
      id: "mixed", t: "혼합 정밀도 = 계산은 float16, 가중치는 float32",
      key: "float16 은 작은 변화를 못 담는다. 그래서 ==계산만 float16==으로 하고 가중치는 float32 로 보관한다.",
      ex: `
가중치 1.0 에 갱신량 0.0001 을 더한다

float16   1.0 + 0.0001  →  1.0          # 유효 숫자 3자리. 갱신이 사라진다
float32   1.0 + 0.0001  →  1.0001       # 제대로 쌓인다`,
      code: [
        [String.raw`keras.config.set_dtype_policy("mixed_float16")`, "이 한 줄 뒤에 만드는 층은 float16 으로 계산, 가중치는 float32 로 저장"],
        [String.raw`np.float16(1.0) + np.float16(0.0001)`, "→ `1.0`  float16 끼리 더하면 0.0001 이 묻힌다"],
        [String.raw`np.float32(1.0) + np.float32(0.0001)`, "→ `1.0001`"],
      ],
      use: [
        ["GPT-2 생성 예제", "첫머리에서 `mixed_float16` 정책을 켠다. 옛 이름 `mixed_precision.set_global_policy` 를 쓴다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/gpt2_text_generation_with_keras_hub.py"],
        ["효과가 나는 곳", "float16 연산이 빠른 GPU · TPU. 가중치는 float32 그대로라 저장 파일 크기는 같다"],
        ["층별 정책", "`layers.Dense(10, dtype=\"float32\")` 처럼 층 하나만 다른 dtype 으로 돌릴 수 있다"],
      ],
      trap: "전부 float16 으로 바꾸면 훈련이 망가진다. '혼합'인 이유다.",
    },
    {
      id: "loss-scale", t: "손실 스케일링 = 작은 기울기를 키워서 계산",
      key: "float16 에서는 아주 작은 기울기가 0 이 된다(언더플로). ==손실에 큰 수를 곱해== 계산하고 갱신 직전에 다시 나눈다.",
      fig: FLOW([{ t: "손실" }, { t: "× 1024", hi: true }, { t: "역전파", s: "float16 기울기 · 0 이 안 된다" }, { t: "÷ 1024", hi: true }, { t: "옵티마이저", s: "float32 로 갱신" }]),
      ex: `
기울기 0.00000001 (1e-8)

float16 에 담으면        →  0              # 사라진다
손실 × 1024 로 계산하면   →  0.00001024     # 0 이 아니다
갱신 직전에 ÷ 1024        →  0.00000001     # float32 에서 원래 크기로`,
      code: [
        [String.raw`np.float16(1e-8)`, "→ `0.0`  float16 이 담을 수 있는 가장 작은 수보다 작다"],
        [String.raw`np.float16(1e-8 * 1024)`, "→ 약 `1e-05`  1024배 하면 살아남는다"],
        [String.raw`keras.config.set_dtype_policy("mixed_float16")`, "이 정책이 켜져 있으면"],
        [String.raw`model.compile(optimizer="adam", loss="mse")`, "`compile` 이 옵티마이저를 `LossScaleOptimizer` 로 감싼다(`auto_scale_loss=True` 가 기본)"],
        [String.raw`type(model.optimizer).__name__`, "→ `'LossScaleOptimizer'`  곱하고 나누기를 이 객체가 한다. 배율은 훈련 중에 스스로 조절"],
      ],
      trap: "소스코드에 손실 스케일링 코드가 따로 안 보여도 된다. `fit()` 을 쓰면 자동이다.",
    },
    {
      id: "quantize", t: "양자화 = float32 → int8 (-127 ~ 127)",
      key: "가장 큰 절댓값이 ==딱 127==이 되게 배율을 곱하고 반올림한다. 배율을 같이 저장해 두면 되돌릴 수 있다.",
      fig: ROW(M(["0.503", "-1.27", "0.018"], { cap: "float32 · 칸당 4바이트" }), "× 100 · 반올림 →", M([50, -127, 2], { hi: [[0, 1]], cls: "b", cap: "int8 · 칸당 1바이트" }), "÷ 100 →",
        M(["0.50", "-1.27", "0.02"], { cap: "되돌린 값" })),
      ex: `
가중치        [0.503, -1.27, 0.018]
절댓값 최대    1.27
scale         127 / 1.27          →  100
× scale       [50.3, -127, 1.8]
반올림         [50, -127, 2]       →  int8 로 저장
÷ scale       [0.50, -1.27, 0.02]  # 되돌린 값. 오차 [0.003, 0, 0.002]`,
      code: [
        [String.raw`def abs_max_quantize(value):`, ""],
        [String.raw`    abs_max = ops.max(ops.abs(value), keepdims=True)`, "절댓값 중 최대 → `1.27`"],
        [String.raw`    scale = ops.divide(127, abs_max + 1e-7)`, "배율 → `100`. `1e-7` 은 0 으로 나누기 방지"],
        [String.raw`    scaled_value = value * scale`, "→ `[50.3, -127, 1.8]`"],
        [String.raw`    scaled_value = ops.clip(ops.round(scaled_value), -127, 127)`, "반올림 후 -127~127 로 자른다 → `[50, -127, 2]`"],
        [String.raw`    scaled_value = ops.cast(scaled_value, dtype="int8")`, "dtype 을 8비트 정수로. 칸당 4바이트 → 1바이트"],
        [String.raw`    return scaled_value, scale`, "값 두 개를 튜플로 돌려준다"],
      ],
      use: [
        ["8비트 양자화", "`model.quantize(\"int8\")` 로 제자리 변환 뒤 `save` 하면 정수 가중치로 저장된다", "https://github.com/keras-team/keras-io/blob/master/guides/int8_quantization_in_keras.py"],
        ["KerasHub 의 LLM", "`gemma3.quantize(\"int8\")` 한 줄 뒤 `save_to_preset` 으로 내보낸다", "https://github.com/keras-team/keras-io/blob/master/guides/int8_quantization_in_keras.py"],
        ["4비트", "`model.quantize(\"int4\")`. 더 작지만 오차가 커서 바꾼 뒤 정확도를 꼭 다시 잰다", "https://github.com/keras-team/keras-io/blob/master/guides/int4_quantization_in_keras.py"],
      ],
      trap: "유난히 큰 값 하나가 있으면 눈금이 넓어져 작은 값들이 0 이나 ±1 로 뭉개진다.",
    },
    {
      id: "quant-matmul", t: "양자화한 곱셈 = 정수끼리 곱하고 배율로 한 번 나눈다",
      key: "입력과 가중치를 각각 정수로 바꿔 곱한 뒤 ==두 scale 의 곱==으로 나누면 원래 결과가 된다.",
      fig: ROW(M([127, 50], { cls: "b", cap: "x × 100" }), "·", M([[20], [-127]], { cls: "b", cap: "w × 100" }), "=", M([-3810], { cls: "b", cap: "정수 점곱" }), "÷ 10000 =", M(["-0.381"], { hi: [[0, 0]], cap: "float32" })),
      ex: `
x = [1.27, 0.5]     ×100  →  [127, 50]
w = [0.2, -1.27]    ×100  →  [20, -127]

정수 점곱   127×20 + 50×(-127) = 2540 - 6350  →  -3810
되돌리기    -3810 / (100 × 100)               →  -0.381
원래 계산   1.27×0.2 + 0.5×(-1.27)            →  -0.381     # 같다`,
      code: [
        [String.raw`int_x, x_scale = abs_max_quantize(x)`, "튜플을 두 변수로 푼다 → `[127, 50]`, `100`"],
        [String.raw`int_kernel, kernel_scale = abs_max_quantize(kernel)`, "→ `[20, -127]`, `100`"],
        [String.raw`int_y = ops.matmul(int_x, int_kernel)`, "정수끼리 행렬 곱 → `-3810`"],
        [String.raw`y = ops.cast(int_y, dtype="float32") / (x_scale * kernel_scale)`, "실수로 바꿔 `100 × 100` 으로 나눈다 → `-0.381`"],
      ],
      trap: "양자화는 훈련이 끝난 뒤 추론용이다. 크기는 1/4, 정확도는 조금 떨어지니 다시 재 본다.",
    },
    {
      id: "data-parallel", t: "다중 GPU(데이터 병렬) = 모델을 복제하고 배치를 나눈다",
      key: "같은 모델을 GPU 마다 복제하고 ==배치를 GPU 수로 나눠== 준다. 기울기를 평균 내 가중치를 한 번 고친다.",
      fig: FLOW([{ t: "배치 256" }, { t: "64 | 64 | 64 | 64", s: "GPU 4개가 동시에 순전파 · 역전파", hi: true, a: "나눈다" }, { t: "기울기 4개", s: "평균" }, { t: "옵티마이저", s: "갱신 1번" }]),
      ex: `
샘플 64,000개           GPU 1개     GPU 4개
GPU 당 배치               64          64
전체 배치                 64         256        # 64 × 4
에포크당 스텝           1,000        250        # 64,000 / 256

256장  →  [64 | 64 | 64 | 64]  →  기울기 4개 평균  →  갱신 1번`,
      code: [
        [String.raw`distribution = keras.distribution.DataParallel(
    devices=["gpu:0", "gpu:1"])`, "장치 이름 목록. GPU 2개에 모델을 복제한다"],
        [String.raw`keras.distribution.set_distribution(distribution)`, "전역 설정. **모델을 만들기 전에** 부른다. JAX 백엔드에서만 구현돼 있다"],
        [String.raw`model = get_model()`, "이 뒤에 만든 모델이 두 GPU 에 올라간다"],
        [String.raw`model.fit(x, y, batch_size=128)`, "`fit` 코드는 그대로. 128장이 64 + 64 로 나뉜다"],
      ],
      use: [
        ["분산 API 안내서", "`DataParallel(devices=devices)` 를 만들어 `set_distribution` 에 넘기는 순서 그대로다", "https://github.com/keras-team/keras-io/blob/master/guides/distribution.py"],
        ["텐서플로 백엔드", "`MirroredStrategy` 의 `scope()` 안에서 모델을 만들고 컴파일한다", "https://github.com/keras-team/keras-io/blob/master/guides/distributed_training_with_tensorflow.py"],
        ["배치와 학습률", "GPU 수를 곱해 전체 배치를 키우고 학습률도 같은 배수로 키운다", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/data_parallel_training_with_keras_hub.py"],
      ],
      trap: "텐서플로 소스코드에서는 같은 일을 `tf.distribute.MirroredStrategy()` 와 `with strategy.scope():` 로 한다.",
    },
    {
      id: "model-parallel", t: "모델 병렬 = 가중치 자체를 쪼개 올린다",
      key: "모델이 GPU 하나에 안 들어가면 ==가중치 행렬을 잘라== 여러 장치에 나눠 둔다.",
      fig: d_BAND([
        { l: "kernel", r: "(784, 512)", segs: [0, 1, 2, 3].map(() => ({ t: "(784, 128)", n: 1, k: 1 })) },
        { l: "bias", r: "(512,)", segs: [0, 1, 2, 3].map(() => ({ t: "(128,)", n: 1, k: 1 })) },
      ], { lw: 64, bw: 380, rw: 90, h: 36 }) +
        "<p>유닛 축 512 를 \"model\" 축의 4칸에 128 씩 나눠 올린다. 첫 축 784 는 자르지 않는다.</p>",
      ex: `
GPU 8개  →  격자 (2, 4)       "data" 축 2  ×  "model" 축 4

kernel (784, 512),  레이아웃 = (None, "model")
  →  둘째 축 512 를 4 조각으로      (784, 128) × 4
bias (512,),  레이아웃 = ("model",)
  →  (128,) × 4`,
      code: [
        [String.raw`devices = [f"gpu:{i}" for i in range(8)]`, "리스트 컴프리헨션 + f-문자열 → `['gpu:0', ..., 'gpu:7']`"],
        [String.raw`device_mesh = keras.distribution.DeviceMesh(
    shape=(2, 4),
    axis_names=["data", "model"],
    devices=devices,
)`, "8개를 2 × 4 격자로 놓고 축에 이름을 붙인다"],
        [String.raw`layout_map = keras.distribution.LayoutMap(device_mesh)`, "'어느 가중치를 어느 축으로 자를지' 적는 표"],
        [String.raw`layout_map["sequential/dense/kernel"] = (None, "model")`, "키 = 가중치 경로. 첫 축은 안 자르고(`None`) 둘째 축을 `model` 축으로 자른다"],
        [String.raw`layout_map["sequential/dense/bias"] = ("model",)`, "원소 1개 튜플이라 쉼표가 붙는다"],
        [String.raw`model_parallel = keras.distribution.ModelParallel(
    layout_map=layout_map,
    batch_dim_name="data",
)`, "배치는 `data` 축(2개)으로 나눈다"],
        [String.raw`keras.distribution.set_distribution(model_parallel)`, "전역 설정"],
      ],
      trap: "모델이 GPU 하나에 들어가면 데이터 병렬로 충분하다. 모델 병렬은 초대형 LLM 의 방식이다.",
    },
    {
      id: "jit", t: "jit_compile = 함수를 통째로 컴파일한다 (XLA)",
      key: "연산을 하나씩 실행하는 대신 ==함수 전체를 한 덩어리로 컴파일==해 둔다. 처음 한 번만 느리다.",
      ex: `
평소    x @ W  →  + b  →  손실  →  기울기       # 연산마다 따로 실행
jit    [ x @ W + b → 손실 → 기울기 ]          # 한 덩어리

1번째 호출   →  컴파일하느라 느리다
2번째부터   →  컴파일해 둔 것을 다시 쓴다`,
      code: [
        [String.raw`@tf.function(jit_compile=True)`, "`@` 는 데코레이터: 바로 아래 함수를 감싸 컴파일된 버전으로 바꾼다"],
        [String.raw`def training_step(inputs, targets, W, b):`, "훈련 스텝 하나"],
        [String.raw`    with tf.GradientTape() as tape:
        predictions = model(inputs, W, b)
        loss = mean_squared_error(predictions, targets)`, "`with` 블록 안의 계산이 기록된다"],
        [String.raw`    grad_loss_wrt_W, grad_loss_wrt_b = tape.gradient(loss, [W, b])`, "기울기 2개를 두 변수로 푼다"],
        [String.raw`    W.assign_sub(grad_loss_wrt_W * learning_rate)
    b.assign_sub(grad_loss_wrt_b * learning_rate)`, "`assign_sub` = 제자리에서 빼기 (`-=`)"],
        [String.raw`    return loss`, ""],
      ],
      use: [
        ["`compile` 인자", "`jit_compile=\"auto\"` 가 기본. TF · JAX 에서 지원하면 `fit` 이 XLA 를 켠다"],
        ["책의 선형 분류기", "직접 쓴 `training_step` 위에 `@tf.function(jit_compile=True)` 를 붙인다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter03_introduction-to-ml-frameworks.ipynb"],
        ["JAX 백엔드", "같은 일을 `@jax.jit` 이 한다. 첫 호출에서 추적하고 다음부터 그 결과를 쓴다", "https://github.com/keras-team/keras-io/blob/master/guides/writing_a_custom_training_loop_in_jax.py"],
      ],
      trap: "입력 shape 가 바뀌면 다시 컴파일한다. 배치 크기가 매번 다르면 오히려 느려진다.",
    },
  ],
});
