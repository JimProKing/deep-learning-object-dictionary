/* 그룹: 학습 엔진 — Dense 층 · 활성화 함수 · 손실 함수 · 그레이디언트 · 옵티마이저 · 훈련 루프 */

/* 이 파일에서만 쓰는 그림 (core.js 의 SVG · figBox · ARW 를 조립한 순수 함수) */
const b_gc = "var(--gc)";
/* 역전파: 위 줄은 순전파 값, 아래 두 줄은 손실에서 거슬러 온 기울기 */
function b_backprop() {
  const xs = [16, 186, 356, 526], t = ["x = 1", "h = 2", "y = 6", "loss = 1"], a = ["× w1 (2)", "× w2 (3)", "(y − 5)²"];
  let s = "<text x='16' y='15' font-size='12.5' font-weight='700'>순전파 →</text>";
  xs.forEach((x, i) => {
    s += figBox(x, 24, 92, 40, t[i]);
    if (i) s += ARW(xs[i - 1] + 95, 44, x - 3, 44) + "<text x='" + (x - 39) + "' y='36' text-anchor='middle' font-size='12'>" + a[i - 1] + "</text>";
  });
  s += "<text x='620' y='91' text-anchor='end' font-size='12.5' font-weight='700' style='fill:var(--gc)'>← 역전파</text>" +
    "<path d='M572 66V118' fill='none' style='stroke:var(--gc)' stroke-width='1.7'/>" + ARW(572, 118, 476, 118, b_gc) +
    figBox(330, 98, 144, 40, "y 쪽 기울기 2", "2 × (6 − 5)", false, { dash: true }) + ARW(328, 118, 306, 118, b_gc) +
    figBox(160, 98, 144, 40, "h 쪽 기울기 6", "2 × w2 = 2 × 3", false, { dash: true }) +
    ARW(372, 140, 340, 164, b_gc) + figBox(246, 166, 144, 42, "w2 의 기울기 4", "2 × h = 2 × 2", true) +
    ARW(202, 140, 170, 164, b_gc) + figBox(76, 166, 144, 42, "w1 의 기울기 6", "6 × x = 6 × 1", true);
  return SVG(624, 212, s, "역전파: 손실에서 y, h 를 거슬러 가며 w2 의 기울기 4 와 w1 의 기울기 6 을 구한다");
}
/* 전체 배치의 한 걸음과 미니 배치의 비틀거리는 여러 걸음 */
function b_sgd() {
  const pan = (cx, cap, path) => {
    let p = "";
    [[128, 72], [92, 52], [56, 32], [22, 12]].forEach(([a, b]) => p += "<ellipse cx='" + cx + "' cy='96' rx='" + a + "' ry='" + b + "' fill='none' stroke='currentColor' opacity='.3'/>");
    for (let k = 1; k < path.length; k++) p += ARW(path[k - 1][0] + cx, path[k - 1][1], path[k][0] + cx, path[k][1], b_gc);
    return p + "<circle cx='" + cx + "' cy='96' r='4'/><circle cx='" + (path[0][0] + cx) + "' cy='" + path[0][1] + "' r='4.5' style='fill:var(--gc);stroke:currentColor' stroke-width='1.5'/>" +
      "<text x='" + cx + "' y='190' text-anchor='middle' font-size='12.5' font-weight='700'>" + cap + "</text>";
  };
  return SVG(600, 198, pan(150, "전체 60000장 · 1 에포크에 1걸음", [[-104, 54], [-58, 74]]) +
    pan(450, "128장씩 · 1 에포크에 469걸음", [[-104, 54], [-82, 80], [-64, 62], [-48, 92], [-30, 74], [-20, 100], [-6, 88], [0, 96]]),
    "전체 배치는 곧게 한 걸음, 미니 배치는 비틀거리며 여러 걸음으로 최저점에 간다");
}
/* 에포크 5줄 × 스텝 10칸 */
function b_counts() {
  let s = "";
  for (let e = 0; e < 5; e++) {
    const y = 6 + e * 30;
    s += "<text x='4' y='" + (y + 16) + "' font-size='12.5' font-weight='700'>에포크 " + (e + 1) + "</text>";
    for (let k = 0; k < 10; k++) s += "<rect x='" + (70 + k * 44) + "' y='" + y + "' width='40' height='22' rx='4' style='fill:var(--gc);fill-opacity:" + (e ? .12 : .34) + ";stroke:currentColor' stroke-width='1.2'/>";
    s += "<text x='516' y='" + (y + 16) + "' font-size='12.5'>10 스텝</text>";
  }
  return SVG(572, 180, s + "<text x='70' y='172' font-size='12.5' font-weight='700'>한 칸 = 배치 1개(샘플 100개) = 갱신 1번 · 합계 5 × 10 = 50 스텝</text>",
    "에포크 5줄, 줄마다 스텝 10칸, 합계 50 스텝");
}
/* fit · evaluate · predict 가 다섯 동작 중 어디까지 하는가 */
function b_cover() {
  const col = ["① 배치", "② 순전파", "③ 손실", "④ 역전파", "⑤ 갱신"], row = [["fit", 5, "가중치가 바뀐다"], ["evaluate", 3, "손실 · 지표"], ["predict", 2, "예측"]];
  let s = "";
  col.forEach((c, k) => s += "<text x='" + (122 + k * 84) + "' y='16' text-anchor='middle' font-size='12.5' font-weight='700'>" + c + "</text>");
  row.forEach(([name, n, out], i) => {
    const y = 26 + i * 38;
    s += "<text x='4' y='" + (y + 19) + "' font-size='13.5' font-weight='700' style='font-family:var(--mono)'>" + name + "</text>";
    for (let k = 0; k < 5; k++) s += "<rect x='" + (84 + k * 84) + "' y='" + y + "' width='76' height='28' rx='6' style='" +
      (k < n ? "fill:var(--gc);fill-opacity:.3;stroke:var(--gc)' stroke-width='2.2'" : "fill:none;stroke:currentColor' stroke-width='1.2' stroke-dasharray='4 4' opacity='.45'") + "/>";
    s += "<text x='510' y='" + (y + 19) + "' font-size='12.5'>→ " + out + "</text>";
  });
  return SVG(628, 142, s, "fit 은 다섯 동작 전부, evaluate 는 손실까지, predict 는 순전파까지 한다");
}

LAB.add({
  id: "dense", g: "learn", name: "Dense 층", en: "Dense (fully connected) layer",
  one: "입력에 가중치를 곱하고, 편향을 더하고, 활성화를 통과시킨다.",
  needs: ["tensor", "tensor-ops"],
  ctx: {
    key: "`Dense` 는 ==순전파의 본체==다. 입력이 층을 차례로 지나며 마지막 축만 바뀌고, 층 안의 `W` · `b` 가 옵티마이저가 고치는 대상이다.",
    fig: LOOP({ hi: ["forward"], note: { forward: "Dense 를 차례로" } }) +
      "<p>순전파 한 번을 펼치면 배치가 Dense 를 지날 때마다 shape 의 마지막 숫자가 유닛 수로 바뀐다.</p>" +
      FLOW([{ t: " (128, 784) ", plain: true }, { t: "Dense(512)", s: "relu", hi: true }, { t: " (128, 512) ", plain: true }, { t: "Dense(10)", s: "softmax", hi: true }, { t: " (128, 10) ", plain: true }], { alt: "(128, 784) → Dense(512) → (128, 512) → Dense(10) → (128, 10)" }),
  },
  mods: [
    {
      id: "formula", t: "Dense = relu(x @ W + b) 한 줄",
      key: "==곱하고(@) → 더하고(+) → 음수를 끈다(relu).== 층이 하는 일은 이 세 연산이 전부다.",
      fig: ROW(M([1, 2], { cap: "x" }), "@", M([[1, -1], [2, 0]], { cap: "W", cls: "b" }), "+", M([1, -1], { cap: "b", cls: "c" }), "=", M([6, -2], { cap: "relu 전" }), "→", M([6, 0], { cap: "relu 후", cls: "d" })),
      ex: `
x @ W   = [1×1 + 2×2,  1×(-1) + 2×0]  →  [5, -1]
  + b   = [5 + 1,  -1 + (-1)]         →  [6, -2]
  relu  = [max(6, 0), max(-2, 0)]     →  [6, 0]`,
      code: [
        [String.raw`x = np.array([[1., 2.]])`, "샘플 1개, 숫자 2개 → (1, 2)"],
        [String.raw`W = np.array([[1., -1.], [2., 0.]])`, "가중치 (2, 2)"],
        [String.raw`b = np.array([1., -1.])`, "편향 (2,)"],
        [String.raw`z = x @ W + b`, "→ `[[6. -2.]]`  (1, 2) @ (2, 2) → (1, 2)"],
        [String.raw`np.maximum(z, 0.)`, "relu → `[[6. 0.]]`"],
      ],
      use: [
        ["분류기 머리", "컨브넷 · 트랜스포머 끝에서 특성을 클래스 점수로 바꾼다"],
        ["트랜스포머 블록", "어텐션 뒤 피드포워드가 `Dense` 두 개다. 3겹 입력이면 마지막 축에만 건다"],
        ["표 데이터", "`Dense` 만 쌓은 모델(MLP)이 출발점이다"],
      ],
      trap: "책과 소스코드의 `dot(input, W)`, `matmul(inputs, W)`, `x @ W` 는 전부 같은 행렬 곱이다.",
    },
    {
      id: "w-shape", t: "W 의 shape = (입력 수, 유닛 수)",
      key: "`W` 는 (입력 수, 유닛 수), `b` 는 (유닛 수,) 다. ==W 의 열 하나가 유닛 하나==다.",
      fig: ROW(M([1, 2, 3], { cap: "x (3,)" }), "@", M([[1, 0], [0, 1], [2, 2]], { cap: "W (3, 2)", cls: "b", hi: [[0, 0], [1, 0], [2, 0]] }), "=", M([7, 8], { cap: "유닛 2개 (2,)", cls: "d", hi: [[0, 0]] })) +
        "<p>칠한 0번 열이 유닛 0 이다: 1×1 + 2×0 + 3×2 = 7</p>",
      ex: `
입력 3개 → 유닛 2개

W = [[1, 0],
     [0, 1],          (3, 2)     # (입력 수, 유닛 수)
     [2, 2]]
b = [0, 0]            (2,)       # (유닛 수,)

x = [1, 2, 3]
유닛 0 = 1×1 + 2×0 + 3×2  →  7     # W 의 0번 열과 점곱
유닛 1 = 1×0 + 2×1 + 3×2  →  8     # W 의 1번 열과 점곱`,
      code: [
        [String.raw`W = keras.Variable(
    shape=(784, 512), initializer="uniform"
)`, "값이 바뀔 수 있는 텐서. 작은 난수로 채운 (784, 512)"],
        [String.raw`b = keras.Variable(shape=(512,), initializer="zeros")`, "0으로 채운 (512,). `(512,)` 는 원소 1개짜리 튜플"],
        [String.raw`W.shape`, "→ `(784, 512)`  입력 784개 → 유닛 512개"],
      ],
      trap: "파이토치 `nn.Linear` 의 weight 는 거꾸로 (유닛 수, 입력 수) 로 저장된다.",
    },
    {
      id: "params", t: "파라미터 수 = 입력 × 유닛 + 유닛",
      key: "`W` 의 칸 수 + `b` 의 칸 수다. 모델 크기를 말할 때의 '파라미터 몇 개'가 이 숫자다.",
      ex: `
입력 3   → 유닛 2     3 × 2 + 2      →  8
입력 784 → 유닛 512   784 × 512 + 512  →  401,920
입력 512 → 유닛 10    512 × 10 + 10    →  5,130

두 층 합계  →  407,050`,
      code: [
        [String.raw`model = keras.Sequential([
    layers.Dense(512, activation="relu"),
    layers.Dense(10, activation="softmax"),
])`, "층 2개를 리스트에 담아 차례로 잇는다"],
        [String.raw`model(np.zeros((128, 784)))`, "(128, 784) 를 한 번 넣어야 W 의 크기가 (784, 512) 로 정해진다"],
        [String.raw`len(model.weights)`, "→ `4`  W, b, W, b"],
        [String.raw`model.summary()`, "층마다 출력 shape 와 파라미터 수 표. 합계 407,050"],
      ],
      use: [
        ["모델 이름의 7B", "파라미터 수의 합이 70억 개라는 뜻이다"],
        ["메모리 어림", "float32 는 하나에 4바이트. 407,050개 → 약 1.6MB"],
      ],
      trap: "`+ 유닛` 을 빼먹기 쉽다. 편향도 유닛마다 하나씩 있다.",
    },
    {
      id: "batch-flow", t: "배치가 지나가면 마지막 숫자만 바뀐다",
      key: "맨 앞(배치 크기)은 그대로, ==마지막 축만 유닛 수==로 바뀐다.",
      fig: FLOW([{ t: " (128, 784) ", plain: true }, { t: "Dense(512)", s: "W (784, 512)" }, { t: " (128, 512) ", plain: true }, { t: "Dense(10)", s: "W (512, 10)" }, { t: " (128, 10) ", plain: true }], { alt: "(128, 784) → Dense(512) → (128, 512) → Dense(10) → (128, 10)" }) +
        "<p>128 은 끝까지 그대로다. 들어오는 마지막 숫자와 W 의 앞 숫자가 같아야 한다(784 = 784, 512 = 512).</p>",
      ex: `
입력 배치                 (128, 784)
Dense(512)  @ (784, 512)  →  (128, 512)
Dense(10)   @ (512, 10)   →  (128, 10)      # 그림 128장 × 클래스 10개

앞 층의 유닛 수 = 다음 층의 입력 수`,
      code: [
        [String.raw`x = train_images.reshape((60000, 784)).astype("float32") / 255`, "(60000, 28, 28) → (60000, 784). 0~1 실수로"],
        [String.raw`batch = x[:128]`, "앞의 128장 → (128, 784)"],
        [String.raw`h = layers.Dense(512, activation="relu")(batch)`, "층을 만들고 바로 호출 → `(128, 512)`"],
        [String.raw`out = layers.Dense(10, activation="softmax")(h)`, "→ `(128, 10)`"],
        [String.raw`out[0]`, "0번 그림의 확률 10개 → shape `(10,)`"],
      ],
      trap: "`b` 는 (512,) 인데 (128, 512) 에 더해진다. 128줄로 복사되는 브로드캐스팅이다.",
    },
    {
      id: "linear", t: "활성화가 없으면 100층을 쌓아도 직선 하나",
      key: "곱하고 더하기를 두 번 해도 ==곱하고 더하기 한 번==과 같다. 사이에 relu 가 끼어야 꺾인다.",
      fig: PLOT({ x: [-2, 1.5], y: [-8, 14], w: 500, h: 270, xt: [-2, -1, 0, 1], yt: [-5, 0, 5, 10], xl: "x", yl: "z",
        fns: [{ f: x => 3 * Math.max(2 * x + 1, 0) + 2, label: "relu 넣음", at: -1.95, dy: -10, anchor: "start" },
          { f: x => 6 * x + 5, label: "활성화 없음 = 6x + 5", at: -1.45, dx: 12, dy: 16, anchor: "start" }],
        pts: [{ x: -1, y: 2, label: "(−1, 2)", dx: 0, dy: -11, anchor: "middle" }, { x: -1, y: -1, label: "(−1, −1)", hi: false, dx: -12, anchor: "end" }, { x: 1, y: 11, label: "(1, 11)", dx: -10, dy: -3, anchor: "end" }] }),
      ex: `
층1: y = 2x + 1      층2: z = 3y + 2

합치면  z = 3(2x + 1) + 2  →  6x + 5      # 층 하나와 같다

          x = 1    x = -1
활성화 없음  11      -1         # 6x + 5 그대로, 직선
relu 넣음   11       2         # relu(-1) = 0 → 3×0 + 2. 꺾였다`,
      code: [
        [String.raw`model = keras.Sequential([
    layers.Dense(16),
    layers.Dense(16),
    layers.Dense(1),
])`, "활성화 없음 → `Dense(1)` 하나와 표현력이 같다"],
        [String.raw`model = keras.Sequential([
    layers.Dense(16, activation="relu"),
    layers.Dense(16, activation="relu"),
    layers.Dense(1),
])`, "사이에 relu → 층을 쌓은 의미가 생긴다"],
      ],
      trap: "`activation` 을 안 쓰면 기본값은 '없음'이다. 중간층에서 빼먹으면 오류 없이 성능만 나빠진다.",
    },
    {
      id: "args", t: "Dense(64, activation=\"relu\") 읽는 법",
      key: "첫 숫자는 ==출력 개수(유닛 수)==다. 입력 개수는 적지 않는다. 첫 데이터를 보고 알아낸다.",
      ex: `
layers.Dense(64, activation="relu")
             ↑          ↑
        유닛 64개    끝에 relu

입력 (32, 100) 이 오면  →  W (100, 64)  →  출력 (32, 64)
입력 (32, 8)   이 오면  →  W (8, 64)    →  출력 (32, 64)`,
      code: [
        [String.raw`layers.Dense(64, activation="relu")`, "중간층. 유닛 64개, relu"],
        [String.raw`layers.Dense(46, activation="softmax")`, "출력층. 클래스 46개의 확률"],
        [String.raw`layers.Dense(1, activation="sigmoid")`, "출력층. 확률 하나"],
        [String.raw`layers.Dense(1)`, "출력층. 활성화 없음 → 아무 실수 하나"],
      ],
      trap: "유닛 수가 너무 작으면 정보가 거기서 사라진다. 클래스 46개 앞의 `Dense(4)` 는 병목이다.",
    },
    {
      id: "naive-init", t: "직접 만들기 ① __init__ = W 와 b 를 만든다",
      key: "층은 ==상태(W, b)==를 가진 객체다. `__init__` 은 객체를 만들 때 한 번 실행된다.",
      ex: `
NaiveDense(input_size=784, output_size=512)

self.W  →  (784, 512)  작은 난수
self.b  →  (512,)      전부 0`,
      code: [
        [String.raw`class NaiveDense:`, "클래스 = 객체의 설계도"],
        [String.raw`    def __init__(self, input_size, output_size, activation=None):`, "`self` 는 만들어지는 객체 자신. `=None` 은 안 주면 None"],
        [String.raw`        self.activation = activation`, "객체 안에 보관. 나중에 `self.activation` 으로 꺼낸다"],
        [String.raw`        self.W = keras.Variable(
            shape=(input_size, output_size), initializer="uniform"
        )`, "(입력 수, 유닛 수). 난수로 시작"],
        [String.raw`        self.b = keras.Variable(shape=(output_size,), initializer="zeros")`, "(유닛 수,). 0으로 시작"],
      ],
      trap: "W 를 0으로 시작하면 모든 유닛이 똑같이 움직인다. 그래서 W 는 난수, b 만 0이다.",
    },
    {
      id: "naive-call", t: "직접 만들기 ② __call__ = 계산, weights = 고칠 것 목록",
      key: "`layer(x)` 라고 쓰면 `__call__` 이 실행된다. `weights` 는 옵티마이저에게 넘길 목록이다.",
      ex: `
layer = NaiveDense(784, 512, activation=ops.relu)

layer(x)        x (128, 784)  →  (128, 512)
layer.weights   →  [W, b]                       # 2개`,
      code: [
        [String.raw`    def __call__(self, inputs):`, "객체를 함수처럼 부르면 실행된다"],
        [String.raw`        x = ops.matmul(inputs, self.W)`, "행렬 곱. (128, 784) → (128, 512)"],
        [String.raw`        x = x + self.b`, "편향을 더한다. shape 그대로"],
        [String.raw`        if self.activation is not None:`, "활성화 함수를 받았을 때만"],
        [String.raw`            x = self.activation(x)`, "받아 둔 함수를 호출. 예: `ops.relu(x)`"],
        [String.raw`        return x`, ""],
        [String.raw`    @property`, "아래 함수를 괄호 없이 `layer.weights` 로 쓰게 한다"],
        [String.raw`    def weights(self):`, ""],
        [String.raw`        return [self.W, self.b]`, "훈련으로 고칠 텐서 목록"],
      ],
      trap: "케라스 층은 `call` 에, 파이토치 모듈은 `forward` 에 같은 계산을 적는다.",
    },
  ],
});

LAB.add({
  id: "activation", g: "learn", name: "활성화 함수", en: "Activation function",
  one: "층의 계산 끝에 칸마다 통과시키는 함수. 층을 꺾고, 출력의 범위를 정한다.",
  needs: ["dense"],
  ctx: {
    key: "활성화는 ==순전파 안에서, 층의 `W·x + b` 계산 바로 뒤==에 걸린다. 중간층에서는 층을 꺾고, 마지막 층에서는 출력의 범위를 정한다.",
    fig: LOOP({ hi: ["forward"], note: { forward: "층 → 활성화 반복" } }) +
      "<p>순전파 한 번을 펼치면 층마다 계산 뒤에 활성화가 하나씩 붙어 있다.</p>" +
      FLOW([{ t: "x", plain: true }, { t: "Dense", s: "W·x + b" }, { t: "relu", hi: true }, { t: "Dense", s: "W·x + b" }, { t: "softmax", hi: true }, { t: "예측", plain: true }]),
  },
  mods: [
    {
      id: "relu", t: "relu = 음수는 0, 양수는 그대로",
      key: "==중간층의 기본값==이다. 칸마다 `max(x, 0)`.",
      fig: PLOT({ x: [-4, 4], y: [-1, 4], w: 460, h: 240,
        fns: [{ f: x => Math.max(x, 0), label: "relu(x) = max(x, 0)", at: 1.2, dx: 14, dy: 22, anchor: "start" }],
        pts: [{ x: -2, y: 0, label: "relu(−2) = 0", dx: 0, dy: -11, anchor: "middle" }, { x: 3, y: 3, label: "relu(3) = 3", dx: -10, dy: -4, anchor: "end" }] }),
      ex: `
relu([6, -2])           →  [6, 0]
relu([-3, 0, 0.5, 4])   →  [0, 0, 0.5, 4]`,
      code: [
        [String.raw`layers.Dense(16, activation="relu")`, "이름(문자열)으로 지정. 가장 흔한 모양"],
        [String.raw`NaiveDense(784, 512, activation=ops.relu)`, "함수 자체를 넘긴다. 괄호가 없으니 아직 호출 전"],
        [String.raw`ops.relu(x)`, "함수로 직접 호출. `x` 와 shape 가 같다"],
      ],
      use: [
        ["MLP · 컨브넷 은닉층", "`Dense` · `Conv2D` 뒤의 기본값. 양수 쪽 기울기가 1이라 깊어도 기울기가 흐른다"],
        ["죽은 ReLU", "입력이 계속 음수면 기울기가 0이라 그 유닛은 더 배우지 못한다"],
        ["GAN 판별자", "음수도 조금 통과시키는 `LeakyReLU` 로 바꿔 쓴다"],
      ],
      trap: "활성화는 shape 를 바꾸지 않는다. 값만 바꾼다.",
    },
    {
      id: "sigmoid", t: "sigmoid = 아무 숫자 → 0~1",
      key: "`1 / (1 + e^-x)`. 클수록 1에, 작을수록 0에 붙는다. ==확률 하나==로 읽는다.",
      fig: PLOT({ x: [-6, 6], y: [0, 1], w: 500, h: 240, xt: [-6, -4, -2, 0, 2, 4, 6], yt: [0, 0.5, 1],
        fns: [{ f: x => 1 / (1 + Math.exp(-x)), label: "sigmoid(x)", at: 5.8, dy: 18 }],
        pts: [{ x: 0, y: 0.5, label: "(0, 0.5)" }, { x: 2, y: 0.88, label: "(2, 0.88)", dy: 18 }, { x: -2, y: 0.12, label: "(−2, 0.12)", dx: -9, dy: -8, anchor: "end" }] }),
      ex: `
sigmoid(-5)  →  0.007
sigmoid(-2)  →  0.12
sigmoid( 0)  →  0.5         # 0 이 딱 반반
sigmoid( 2)  →  0.88
sigmoid( 5)  →  0.993

sigmoid(2) + sigmoid(-2) = 0.88 + 0.12  →  1`,
      code: [
        [String.raw`x = np.array([-2., 0., 2.])`, ""],
        [String.raw`1 / (1 + np.exp(-x))`, "`np.exp(-x)` 는 칸마다 e 의 -x 제곱 → `[0.12 0.5 0.88]`"],
        [String.raw`layers.Dense(1, activation="sigmoid")`, "이진 분류의 출력층. 출력 (배치, 1), 값은 0~1"],
      ],
      use: [
        ["이진 분류 출력층", "`Dense(1, activation=\"sigmoid\")` → 확률 하나"],
        ["다중 레이블 출력층", "클래스마다 따로 0~1. 합이 1일 필요가 없다"],
        ["LSTM · GRU 게이트", "`recurrent_activation` 기본값. 0~1 을 곱해 통과량을 정한다"],
        ["은닉층에는 드물다", "양 끝에서 기울기가 0에 가까워 깊은 망에서 기울기가 사라진다"],
      ],
      trap: "칸마다 따로 계산한다. 여러 칸에 쓰면 합이 1이 되지 않는다.",
    },
    {
      id: "tanh", t: "tanh = 아무 숫자 → -1~1",
      key: "sigmoid 와 같은 S 모양인데 ==범위가 -1~1==이고 0 이 0 으로 간다.",
      fig: PLOT({ x: [-4, 4], y: [-1, 1], w: 500, h: 250, yt: [-1, -0.5, 0, 0.5, 1],
        fns: [{ f: Math.tanh, label: "tanh", at: 1.3, dx: -10, dy: -2 }, { f: x => 1 / (1 + Math.exp(-x)), label: "sigmoid", at: -1.6, dy: -10 }],
        pts: [{ x: 0, y: 0, label: "tanh(0) = 0", dy: 18 }, { x: 0, y: 0.5, label: "sigmoid(0) = 0.5", hi: false, dx: -9, dy: -8, anchor: "end" }] }),
      ex: `
tanh(-2)  →  -0.96
tanh(-1)  →  -0.76
tanh( 0)  →   0
tanh( 1)  →   0.76
tanh( 2)  →   0.96`,
      code: [
        [String.raw`x = np.array([-1., 0., 1.])`, ""],
        [String.raw`np.tanh(x)`, "→ `[-0.76 0. 0.76]`"],
        [String.raw`layers.Dense(16, activation="tanh")`, "relu 자리에 쓸 수 있다. RNN 계열 층에서 자주 만난다"],
      ],
      use: [
        ["순환 층", "`LSTM` · `GRU` · `SimpleRNN` 의 `activation` 기본값. 상태 값을 -1~1 로 만든다"],
        ["GAN 생성자 출력층", "이미지를 -1~1 로 정규화했을 때 출력 범위를 맞춘다"],
        ["은닉층", "0 이 중심이라 sigmoid 보다 낫지만 지금은 relu 계열이 기본이다"],
      ],
    },
    {
      id: "softmax", t: "softmax = 점수 여러 개 → 합이 1인 확률",
      key: "큰 점수가 큰 확률을 갖고, ==전부 더하면 1==이다. 여러 클래스 중 하나를 고를 때 쓴다.",
      fig: ROW(BARS({ v: [2, 1, 0], labels: ["0번", "1번", "2번"], cap: "점수", dec: 0, max: 2.6 }), "softmax →",
        BARS({ v: [0.67, 0.24, 0.09], labels: ["0번", "1번", "2번"], hi: [0], cap: "확률 · 합 1", max: 1 })),
      ex: `
softmax([2, 1, 0])  →  [0.67, 0.24, 0.09]     # 합 = 1
softmax([1, 1, 1])  →  [0.33, 0.33, 0.33]     # 같은 점수면 똑같이
softmax([0, 0])     →  [0.5, 0.5]`,
      code: [
        [String.raw`layers.Dense(10, activation="softmax")`, "출력 (배치, 10). 줄마다 합이 1"],
        [String.raw`probs = model.predict(batch)`, "(128, 784) → (128, 10). 넘파이 배열로 돌려준다"],
        [String.raw`probs[0].sum()`, "→ `1.0`  0번 그림의 확률 10개의 합"],
        [String.raw`probs[0].argmax()`, "가장 큰 확률의 위치 = 모델이 고른 숫자"],
      ],
      use: [
        ["다중 분류 출력층", "`Dense(N, activation=\"softmax\")`. 정답 클래스가 하나일 때"],
        ["어텐션 가중치", "`MultiHeadAttention` 안에서 점수를 합이 1인 가중치로 바꾼다"],
        ["언어 모델 샘플링", "로짓을 temperature 로 나눈 뒤 softmax 한 분포에서 다음 토큰을 뽑는다"],
        ["훈련 코드", "층에서는 빼고 손실에 `from_logits=True` 를 주는 경우가 많다"],
      ],
      trap: "합이 1이 되는 방향은 마지막 축(클래스)이다. 배치 방향이 아니다.",
    },
    {
      id: "softmax-steps", t: "softmax 손계산 = e 제곱하고, 합으로 나눈다",
      key: "① 칸마다 `e^x` ② 전체 합으로 나눈다. `e^x` 는 항상 양수라 음수 점수도 확률이 된다.",
      fig: ROW(BARS({ v: [2, 1, 0], cap: "점수", dec: 0, max: 2.6, bw: 38 }), "e^x →",
        BARS({ v: [7.39, 2.72, 1], cap: "합 11.11", max: 9, bw: 38 }), "÷ 합 →",
        BARS({ v: [0.67, 0.24, 0.09], cap: "확률 · 합 1", max: 1, bw: 38 })),
      ex: `
점수     [2,     1,     0   ]
e^x    → [7.39,  2.72,  1   ]     # 합 = 11.11
÷ 합   → [0.67,  0.24,  0.09]

softmax([3, 2, 1])  →  [0.67, 0.24, 0.09]     # 전부 +1 해도 결과가 같다`,
      code: [
        [String.raw`z = np.array([2., 1., 0.])`, ""],
        [String.raw`e = np.exp(z)`, "→ `[7.39 2.72 1.]`"],
        [String.raw`e / e.sum()`, "→ `[0.67 0.24 0.09]`"],
        [String.raw`ops.softmax(z)`, "케라스가 제공하는 같은 연산"],
      ],
      trap: "점수의 크기가 아니라 ==점수 사이의 차이==가 확률을 정한다.",
    },
    {
      id: "other", t: "gelu · silu · leaky_relu = 음수를 0 으로 끊지 않는 relu",
      key: "양수 쪽은 relu 와 거의 같고 ==음수 쪽을 조금 남긴다.== 사전 훈련 모델의 소스코드에서 relu 자리에 나온다.",
      fig: PLOT({ x: [-4, 2], y: [-1, 2], w: 500, h: 260,
        fns: [{ f: x => 0.5 * x * (1 + Math.tanh(0.79788456 * (x + 0.044715 * x * x * x))), label: "gelu", at: 1.5, dx: -12, dy: -6 },
          { f: x => x / (1 + Math.exp(-x)), label: "silu", at: 1.6, dx: 12, dy: 22, anchor: "start" },
          { f: x => x > 0 ? x : 0.2 * x, label: "leaky_relu", at: -2.2, dy: 22, anchor: "middle" }] }),
      ex: `
x             -2      -1     0    1      2
relu           0       0     0    1      2
leaky_relu    -0.4    -0.2   0    1      2      # 음수에 0.2 를 곱한다
gelu          -0.05   -0.16  0    0.84   1.95
silu          -0.24   -0.27  0    0.73   1.76   # x × sigmoid(x)`,
      code: [
        [String.raw`layers.Dense(64, activation="gelu")`, "이름으로 지정하는 법은 relu 와 같다"],
        [String.raw`keras.activations.silu(x)`, "`x * sigmoid(x)`. `swish` 는 같은 함수의 다른 이름"],
        [String.raw`layers.LeakyReLU(negative_slope=0.2)`, "층으로 끼워 넣는 모양. 음수에 0.2 를 곱한다"],
      ],
      use: [
        ["BERT · GPT-2", "KerasHub 의 `BertBackbone` · `GPT2Backbone` 이 피드포워드에 gelu 를 쓴다"],
        ["EfficientNet", "`keras.applications` 의 EfficientNet 은 기본 활성화가 `swish` 다"],
        ["ConvNeXt", "블록 안의 활성화가 gelu 다"],
      ],
      trap: "층 `LeakyReLU` 의 기본 기울기는 0.3, 함수 `leaky_relu` 는 0.2 다. 숫자를 직접 적는다.",
    },
    {
      id: "output-layer", t: "출력층 활성화는 문제가 정한다",
      key: "중간층은 relu. ==마지막 층만== 문제 종류에 맞춰 고른다.",
      ex: `
이진 분류      Dense(1, activation="sigmoid")   →  0.88           # 확률 하나
다중 분류      Dense(46, activation="softmax")  →  46개, 합 1     # 하나만 고름
다중 레이블    Dense(N, activation="sigmoid")   →  N개, 각각 0~1  # 여러 개 가능
회귀          Dense(1)                         →  -3.2, 41.7 …   # 아무 실수`,
      code: [
        [String.raw`model = keras.Sequential([
    layers.Dense(64, activation="relu"),
    layers.Dense(64, activation="relu"),
    layers.Dense(1)
])`, "회귀(집값). 마지막 층에 활성화가 없다"],
        [String.raw`model = keras.Sequential([
    layers.Dense(16, activation="relu"),
    layers.Dense(16, activation="relu"),
    layers.Dense(1, activation="sigmoid")
])`, "이진 분류(리뷰 긍정/부정). 마지막만 다르다"],
      ],
      trap: "회귀 출력에 sigmoid 를 붙이면 0~1 밖의 값을 영영 못 낸다.",
    },
    {
      id: "logits", t: "logits = 활성화를 거치기 전의 점수",
      key: "softmax·sigmoid ==직전의 날것 점수==를 로짓이라 부른다. 모델이 로짓을 내면 손실에 그렇다고 알려 준다.",
      fig: FLOW([{ t: "Dense(10)", s: "활성화 없음" }, { t: "로짓", s: "[2, 1, 0]", hi: true }, { t: "손실", s: "from_logits=True", a: "softmax 는 손실 안에서" }]) +
        FLOW([{ t: "Dense(10, softmax)", s: "층에서 softmax" }, { t: "확률", s: "[0.67, 0.24, 0.09]" }, { t: "손실", s: "from_logits=False", a: "그대로 받는다" }]),
      ex: `
logits  [2, 1, 0]            # 합이 1이 아니다. 음수도 된다
   ↓ softmax
probs   [0.67, 0.24, 0.09]   # 합 = 1

둘 다 가장 큰 칸은 0번  →  고르는 답은 같다`,
      code: [
        [String.raw`layers.Dense(10)`, "활성화 없는 출력층 → 로짓 10개"],
        [String.raw`loss = keras.losses.SparseCategoricalCrossentropy(
    from_logits=True
)`, "'예측이 확률이 아니라 로짓이다' → 손실이 softmax 를 대신 한다"],
        [String.raw`layers.Dense(10, activation="softmax")`, "확률을 내는 출력층이면"],
        [String.raw`loss = "sparse_categorical_crossentropy"`, "`from_logits` 없이 쓴다(기본값 False)"],
      ],
      trap: "층에 softmax 를 넣고 `from_logits=True` 도 주면 softmax 가 두 번 걸린다. 오류는 안 난다.",
    },
  ],
});

LAB.add({
  id: "loss", g: "learn", name: "손실 함수", en: "Loss function",
  one: "예측이 정답에서 얼마나 틀렸는지를 숫자 하나로. 훈련은 이 숫자를 줄이는 일이다.",
  needs: ["activation"],
  ctx: {
    key: "손실은 ==순전파 바로 뒤==에서 예측과 정답을 비교해 숫자 하나를 낸다. 역전파는 이 숫자에서 출발해 거슬러 간다.",
    fig: LOOP({ hi: ["loss"], note: { loss: "숫자 하나로" }, grad: true }),
  },
  mods: [
    {
      id: "scalar", t: "손실 = 틀린 정도를 숫자 하나로",
      key: "샘플마다 틀린 정도를 구하고 ==평균 내서 숫자 하나==로 만든다. 0 이면 완벽, 클수록 많이 틀렸다.",
      fig: ROW(BARS({ v: [0.1, 2.3, 0.4, 0.2], labels: ["0번", "1번", "2번", "3번"], cap: "샘플별 손실 (4,)", max: 2.6 }), "평균 →",
        BARS({ v: [0.75], labels: ["배치"], hi: [0], cap: "손실 ()", max: 2.6, w: 110 })),
      ex: `
샘플별 손실  [0.1, 2.3, 0.4, 0.2]      # 1번 샘플을 크게 틀렸다
평균        (0.1 + 2.3 + 0.4 + 0.2) ÷ 4  →  0.75`,
      code: [
        [String.raw`predictions = model(images_batch)`, "(128, 784) → (128, 10)"],
        [String.raw`loss = ops.sparse_categorical_crossentropy(
    labels_batch, predictions
)`, "(정답, 예측) 순서. 샘플마다 하나 → `(128,)`"],
        [String.raw`average_loss = ops.mean(loss)`, "평균 → 숫자 하나, shape `()`"],
      ],
      trap: "인자 순서는 (정답, 예측) 이다. `y_true, y_pred` 라는 이름으로 자주 나온다.",
    },
    {
      id: "mse", t: "MSE = 차이를 제곱해서 평균",
      key: "회귀의 기본 손실. 제곱이라 ==크게 틀린 샘플==이 훨씬 크게 잡힌다.",
      fig: PLOT({ x: [-3, 3], y: [0, 9], w: 460, h: 260, xt: [-3, -2, -1, 0, 1, 2, 3], yt: [0, 1, 4, 9], xl: "차이 = 정답 − 예측", yl: "샘플 손실",
        fns: [{ f: x => x * x, label: "차이²", at: 2.75, dx: -10, dy: 4 }],
        pts: [{ x: 1, y: 1, label: "차이 1 → 1", dy: 16 }, { x: -2, y: 4, label: "차이 −2 → 4", dx: 11 }, { x: 0, y: 0, label: "차이 0 → 0", dx: 0, dy: -12, anchor: "middle" }] }),
      ex: `
정답   [3, 5, 2, 6]
예측   [2, 5, 4, 7]
차이   [1, 0, -2, -1]
제곱   [1, 0, 4, 1]      →  평균 6 ÷ 4  →  1.5

차이 2 는 차이 1 의 4배로 계산된다`,
      code: [
        [String.raw`targets = np.array([3., 5., 2., 6.])`, ""],
        [String.raw`predictions = np.array([2., 5., 4., 7.])`, ""],
        [String.raw`per_sample = np.square(targets - predictions)`, "칸마다 빼고 제곱 → `[1. 0. 4. 1.]`"],
        [String.raw`per_sample.mean()`, "→ `1.5`"],
        [String.raw`model.compile(optimizer="adam", loss="mean_squared_error")`, "케라스에서는 이름으로. `\"mse\"` 도 같다"],
      ],
      use: [
        ["회귀", "집값 · 온도 예측의 기본 손실. `loss=\"mse\"`"],
        ["오토인코더 · 디퓨전", "복원한 그림이나 예측한 노이즈를 정답과 칸마다 비교한다"],
        ["이상치가 많을 때", "제곱이 이상치에 끌려가므로 `\"huber\"` 나 `\"mae\"` 로 바꾼다"],
      ],
      trap: "단위가 제곱이다. 집값(만 달러)의 MSE 는 '만 달러의 제곱'이라 바로 읽기 어렵다.",
    },
    {
      id: "mae", t: "MAE = 차이의 절댓값을 평균",
      key: "==평균적으로 얼마만큼 틀리나==를 정답과 같은 단위로 말해 준다. 회귀에서 사람이 보는 지표로 쓴다.",
      fig: PLOT({ x: [-3, 3], y: [0, 9], w: 460, h: 260, xt: [-3, -2, -1, 0, 1, 2, 3], yt: [0, 1, 2, 3, 4, 9], xl: "차이 = 정답 − 예측", yl: "샘플 손실",
        fns: [{ f: x => Math.abs(x), label: "|차이|", at: -2.9, dx: 6, dy: -11, anchor: "start" }, { f: x => x * x, label: "차이²", at: -2.3, dx: 12, dy: 2, anchor: "start" }],
        pts: [{ x: 2, y: 2, label: "차이 2 → 2", dx: 0, dy: 21, anchor: "middle" }, { x: 2, y: 4, label: "차이 2 → 4", hi: false, dx: -10, dy: -4, anchor: "end" }] }),
      ex: `
정답   [3, 5, 2, 6]
예측   [2, 5, 4, 7]
|차이| [1, 0, 2, 1]      →  평균 4 ÷ 4  →  1.0     # 평균 1만큼 틀린다

같은 데이터의 MSE 는 1.5`,
      code: [
        [String.raw`targets = np.array([3., 5., 2., 6.])`, ""],
        [String.raw`predictions = np.array([2., 5., 4., 7.])`, ""],
        [String.raw`np.abs(targets - predictions).mean()`, "`np.abs` 는 칸마다 절댓값 → `1.0`"],
        [String.raw`model.compile(
    optimizer="adam",
    loss="mean_squared_error",
    metrics=["mean_absolute_error"],
)`, "MSE 로 훈련하고, MAE 로 읽는다"],
      ],
      use: [
        ["회귀 지표", "`metrics=[\"mae\"]`. 정답과 단위가 같아 바로 읽힌다"],
        ["손실로 쓰면", "이상치에 덜 끌려간다. 대신 오차가 작아져도 기울기 크기가 그대로다"],
      ],
    },
    {
      id: "bce", t: "이진 크로스엔트로피 = 정답 쪽 확률의 -log",
      key: "정답에 준 확률 `p` 에 `-log(p)` 를 매긴다. ==자신 있게 틀릴수록== 손실이 폭발한다.",
      fig: PLOT({ x: [0, 1], y: [0, 5], w: 480, h: 270, xt: [0, 0.1, 0.5, 0.9, 1], yt: [0, 1, 2, 3, 4, 5], xl: "정답에 준 확률 p", yl: "손실",
        fns: [{ f: x => x > 0 ? -Math.log(x) : NaN, label: "−log(p)", at: 0.03, dx: 12, dy: 4, anchor: "start" }],
        pts: [{ x: 0.1, y: 2.3, label: "(0.1, 2.30) 자신 있게 틀림" }, { x: 0.5, y: 0.693, label: "(0.5, 0.693)", dy: -8 }, { x: 0.9, y: 0.105, label: "(0.9, 0.105)", dx: 0, dy: -12, anchor: "middle" }] }),
      ex: `
정답에 준 확률   손실 -log(p)
   0.99      →  0.01
   0.9       →  0.105
   0.5       →  0.693
   0.1       →  2.30         # 자신 있게 틀림
   0.01      →  4.61

정답 1, 예측 0.9  →  -log(0.9)      →  0.105
정답 0, 예측 0.2  →  -log(1 - 0.2)  →  0.223     # 정답이 0 이면 1-p 를 본다`,
      code: [
        [String.raw`y = np.array([1., 0.])`, "정답"],
        [String.raw`p = np.array([0.9, 0.2])`, "sigmoid 가 낸 '1일 확률'"],
        [String.raw`loss = -(y * np.log(p) + (1 - y) * np.log(1 - p))`, "y 가 1이면 앞 항만, 0이면 뒤 항만 남는다 → `[0.105 0.223]`"],
        [String.raw`loss.mean()`, "→ `0.164`"],
        [String.raw`model.compile(optimizer="adam",
              loss="binary_crossentropy",
              metrics=["accuracy"])`, "케라스에서는 이름으로"],
      ],
      use: [
        ["이진 분류", "sigmoid 출력층과 짝이다"],
        ["다중 레이블", "칸마다 이진 문제로 보고 평균 낸다"],
        ["클래스 불균형", "쉬운 샘플의 비중을 줄인 `BinaryFocalCrossentropy`. RetinaNet 이 쓴다"],
      ],
      trap: "여기서 `log` 는 자연로그(ln)다. `np.log` 가 그것이다.",
    },
    {
      id: "cce", t: "범주형 크로스엔트로피 = 정답 클래스 확률의 -log",
      key: "확률 여러 개 중 ==정답 자리의 확률 하나만== 본다. 나머지 칸은 계산에 안 들어간다.",
      fig: ROW(BARS({ v: [0.7, 0.2, 0.1], labels: ["0번", "1번", "2번"], hi: [0], cap: "예측 · 정답은 0번", max: 1 }), "칠한 칸만 →", "−log(0.7) = 0.357"),
      ex: `
예측  [0.7, 0.2, 0.1]

정답이 0번  →  -log(0.7)  →  0.357
정답이 1번  →  -log(0.2)  →  1.61
정답이 2번  →  -log(0.1)  →  2.30

클래스 10개를 찍으면 확률 0.1 씩  →  손실 2.30     # 훈련 첫 손실이 이 근처`,
      code: [
        [String.raw`p = np.array([[0.7, 0.2, 0.1], [0.1, 0.1, 0.8]])`, "샘플 2개 × 클래스 3개 확률 (2, 3)"],
        [String.raw`y = np.array([[1, 0, 0], [0, 0, 1]])`, "원-핫 정답 (2, 3). 정답은 0번, 2번"],
        [String.raw`loss = -(y * np.log(p)).sum(axis=-1)`, "0 을 곱한 칸은 사라진다 → `[0.357 0.223]`  (2,)"],
        [String.raw`loss.mean()`, "→ `0.29`"],
      ],
      use: [
        ["다중 분류", "softmax 출력층과 짝이다"],
        ["언어 모델", "위치마다 '다음 토큰 맞히기' 분류로 보고 이 손실을 평균 낸다"],
        ["label_smoothing", "정답 1 을 0.9 로 낮춰 과신을 줄인다. `CategoricalCrossentropy` 의 인자"],
      ],
      trap: "손실 0.357 은 '정답에 확률 0.7 을 줬다'는 뜻이다. `e^-손실` 로 되돌릴 수 있다.",
    },
    {
      id: "sparse", t: "categorical vs sparse = 정답 모양만 다르다",
      key: "정답이 원-핫이면 `categorical_`, ==정수 번호 그대로==면 `sparse_categorical_`. 계산 값은 같다.",
      ex: `
예측 [0.1, 0.1, 0.8]

정답 [0, 0, 1]   categorical_crossentropy         →  -log(0.8)  →  0.223
정답 2           sparse_categorical_crossentropy  →  -log(0.8)  →  0.223`,
      code: [
        [String.raw`p = np.array([[0.7, 0.2, 0.1], [0.1, 0.1, 0.8]])`, "샘플 2개 × 클래스 3개 확률 (2, 3)"],
        [String.raw`y = np.array([0, 2])`, "정수 레이블 (2,)"],
        [String.raw`picked = p[np.arange(2), y]`, "0번 줄의 0번 칸, 1번 줄의 2번 칸 → `[0.7 0.8]`"],
        [String.raw`-np.log(picked)`, "→ `[0.357 0.223]`  원-핫으로 구한 값과 같다"],
        [String.raw`ops.sparse_categorical_crossentropy(y, p)`, "케라스가 제공하는 같은 계산"],
        [String.raw`model.compile(optimizer="adam",
              loss="sparse_categorical_crossentropy",
              metrics=["accuracy"])`, "레이블이 `[5, 0, 4, ...]` 같은 정수일 때"],
      ],
      use: [
        ["레이블이 번호일 때", "MNIST 의 0~9, 토큰 번호. 대부분의 데이터가 이 모양이다"],
        ["클래스가 많을 때", "어휘 5만 개를 원-핫으로 펴면 레이블 하나가 5만 칸이다"],
        ["categorical 이 필요할 때", "정답이 0/1 이 아닌 분포일 때. mixup, label_smoothing"],
      ],
      trap: "짝이 틀리면 shape 오류가 난다. 레이블 shape 이 (N,) 이면 sparse, (N, 클래스 수) 면 categorical.",
    },
    {
      id: "pairs", t: "문제마다 정해진 짝: 마지막 층 + 손실",
      key: "문제 종류가 정해지면 ==마지막 층과 손실은 같이== 정해진다.",
      ex: `
문제            마지막 층                    손실
이진 분류       Dense(1, "sigmoid")    →  binary_crossentropy
다중 분류       Dense(N, "softmax")    →  categorical_crossentropy
                                          sparse_categorical_crossentropy
다중 레이블     Dense(N, "sigmoid")    →  binary_crossentropy
회귀           Dense(1)               →  mse`,
      code: [
        [String.raw`model = keras.Sequential([
    layers.Dense(64, activation="relu"),
    layers.Dense(64, activation="relu"),
    layers.Dense(46, activation="softmax")
])`, "기사를 46개 토픽 중 하나로 → softmax 46개"],
        [String.raw`model.compile(optimizer="adam",
              loss="categorical_crossentropy",
              metrics=["accuracy"])`, "softmax 의 짝. 레이블은 원-핫 (N, 46)"],
      ],
      trap: "다중 레이블은 클래스가 여러 개여도 sigmoid + binary 다. 칸마다 '맞다/아니다'를 따로 묻는다.",
    },
    {
      id: "vs-metric", t: "손실은 모델이 줄이고, 지표는 사람이 본다",
      key: "손실은 ==기울기를 줘야== 한다. 정확도는 맞다/틀리다의 계단이라 기울기가 거의 어디서나 0 이어서 손실로 못 쓴다.",
      fig: PLOT({ x: [0, 1], y: [0, 3], w: 480, h: 260, xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 1, 2, 3], xl: "정답 1 에 준 확률", vl: [{ v: 0.5, label: "0.5 에서만 뛴다" }],
        fns: [{ f: x => x > 0 ? -Math.log(x) : NaN, label: "손실 · 어디서나 기운다", at: 0.09, dx: 10, dy: 4, anchor: "start" },
          { f: [[0, 0], [0.5, 0], [0.5, 1], [1, 1]], label: "정확도 · 평평한 계단", dy: -9 }] }),
      ex: `
정답 1 일 때
예측 0.51  →  정확도: 맞음   손실 0.673
예측 0.99  →  정확도: 맞음   손실 0.010     # 정확도는 같고 손실만 다르다
예측 0.49  →  정확도: 틀림   손실 0.713

0.49 → 0.51 로 조금 나아져도 손실은 조금, 정확도는 0 → 1 로 뚝 뛴다`,
      code: [
        [String.raw`model.compile(
    optimizer="adam",
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"],
)`, "`loss` 는 하나: 옵티마이저가 줄인다. `metrics` 는 리스트: 로그에 찍힐 뿐"],
        [String.raw`test_loss, test_acc = model.evaluate(test_images, test_labels)`, "손실과 지표를 순서대로 돌려준다. 튜플 풀기"],
      ],
      use: [
        ["분류", "손실은 크로스엔트로피, 지표는 `accuracy`"],
        ["회귀", "손실은 `mse`, 지표는 `mae`"],
        ["조기 종료 · 체크포인트", "`monitor` 에 검증 손실이나 검증 지표의 이름을 준다"],
      ],
      trap: "예측을 0.51 에서 0.99 로 올려도 손실만 줄고 정확도는 그대로다.",
    },
  ],
});

LAB.add({
  id: "gradient", g: "learn", name: "그레이디언트", en: "Gradient",
  one: "가중치를 조금 올리면 손실이 얼마나 변하는가. 가중치마다 하나씩 있는 기울기.",
  needs: ["loss"],
  ctx: {
    key: "그레이디언트는 ==역전파 단계==에서 나온다. 손실에서 거슬러 가며 가중치마다 기울기를 계산할 뿐, 가중치는 아직 바뀌지 않는다.",
    fig: LOOP({ hi: ["backward"], grad: true }),
  },
  mods: [
    {
      id: "slope", t: "기울기 = w 를 조금 올리면 손실이 몇 배로 따라오나",
      key: "`loss = w²`, `w = 3` 이면 기울기는 6 이다. ==w 를 0.01 올리면 손실이 약 0.06== 오른다.",
      fig: PLOT({ x: [0, 4], y: [0, 16], w: 460, h: 270, xt: [0, 1, 2, 3, 4], yt: [0, 4, 9, 16], xl: "w", yl: "loss",
        fns: [{ f: x => x * x, label: "loss = w²", at: 3.9, dx: -12, dy: 4 }, { f: x => 6 * x - 9, label: "접선 · 기울기 6", at: 2.2, dx: 12, dy: 10, anchor: "start" }],
        pts: [{ x: 3, y: 9, label: "(3, 9)", dx: -10, dy: -5, anchor: "end" }] }),
      ex: `
loss = w²

w = 3      →  loss 9
w = 3.01   →  loss 9.0601          # 0.0601 늘었다

0.0601 ÷ 0.01  →  약 6             # 이것이 기울기
공식으로: w² 의 기울기 = 2w = 2 × 3  →  6`,
      code: [
        [String.raw`def loss_fn(w):`, ""],
        [String.raw`    return w * w`, ""],
        [String.raw`(loss_fn(3.01) - loss_fn(3.0)) / 0.01`, "조금 올려 보고 변화를 잰다 → 약 `6.01`"],
      ],
      trap: "이렇게 올려 보며 재면 가중치 하나마다 모델을 다시 돌려야 한다. 그래서 미분으로 한 번에 구한다.",
    },
    {
      id: "direction", t: "기울기의 반대 방향으로 가면 손실이 준다",
      key: "기울기가 ==양수면 w 를 내리고, 음수면 올린다.== 그래서 항상 `w - 기울기` 방향이다.",
      fig: PLOT({ x: [-4, 4], y: [0, 16], w: 500, h: 270, yt: [0, 4, 9, 16], xl: "w", yl: "loss",
        fns: [{ f: x => x * x, label: "loss = w²", at: 3.9, dx: -12, dy: 4 },
          { f: [[3, 9], [2.4, 5.76]], arrow: true, c: "currentColor" }, { f: [[-3, 9], [-2.4, 5.76]], arrow: true, c: "currentColor" }],
        pts: [{ x: 3, y: 9, label: "기울기 6 → 내린다", dx: -11, dy: -3, anchor: "end" }, { x: -3, y: 9, label: "기울기 −6 → 올린다", dx: 11, dy: -3 },
          { x: 0, y: 0, label: "가장 낮은 곳", hi: false, dx: 0, dy: -12, anchor: "middle" }] }),
      ex: `
loss = w²   (가장 낮은 곳은 w = 0)

w =  3  →  기울기  6 (양수)  →  w 를 내린다   3 - 0.6  →  2.4
w = -3  →  기울기 -6 (음수)  →  w 를 올린다  -3 + 0.6  →  -2.4

loss  9  →  5.76      # 두 경우 모두 줄었다`,
      code: [
        [String.raw`w = 3.0`, ""],
        [String.raw`gradient = 2 * w`, "→ `6.0`"],
        [String.raw`w = w - 0.1 * gradient`, "반대 방향으로 조금 → `2.4`"],
        [String.raw`w * w`, "→ `5.76`  9 에서 줄었다"],
      ],
      trap: "기울기는 '어느 쪽으로 가면 손실이 커지나'다. 그대로 더하면 손실이 커진다.",
    },
    {
      id: "chain", t: "연쇄 법칙 = 단계별 기울기를 곱한다",
      key: "계산이 여러 단계면 ==각 단계의 기울기를 곱하면== 전체 기울기다.",
      fig: FLOW([{ t: "x = 2 ", plain: true }, { t: "y = 6", s: "y = 3x", a: "기울기 3" }, { t: "loss = 36", s: "loss = y²", a: "기울기 2y = 12" }], { alt: "x = 2 → y = 6 → loss = 36, 화살표의 기울기는 3 과 12" }) +
        "<p>화살표마다 적힌 기울기를 곱한다: 3 × 12 = 36</p>",
      ex: `
y = 3x          loss = y²          x = 2  →  y = 6  →  loss = 36

loss 가 y 에 대해:  2y = 12
y 가 x 에 대해:     3
loss 가 x 에 대해:  12 × 3  →  36

검산: loss = (3x)² = 9x²  →  기울기 18x = 18 × 2  →  36`,
      code: [
        [String.raw`x = 2.0`, ""],
        [String.raw`y = 3 * x`, "→ `6.0`"],
        [String.raw`loss = y * y`, "→ `36.0`"],
        [String.raw`dloss_dy = 2 * y`, "→ `12.0`  `dloss_dy` 는 'loss 를 y 로 미분'이라는 이름"],
        [String.raw`dy_dx = 3`, ""],
        [String.raw`dloss_dx = dloss_dy * dy_dx`, "곱한다 → `36.0`"],
      ],
      trap: "소스코드의 `grad_loss_wrt_W` 는 'W 에 대한 loss 의 그레이디언트'다. wrt = with respect to.",
    },
    {
      id: "shape", t: "그레이디언트의 shape = 가중치의 shape",
      key: "기울기는 ==가중치 칸마다 하나==다. 그래서 `W` 와 그레이디언트는 shape 가 똑같다.",
      fig: ROW(M([[1, 2], [3, 4]], { cap: "W (2, 2)", hi: [[1, 0]] }), "칸마다 2 × w →", M([[2, 4], [6, 8]], { cap: "grad (2, 2)", cls: "b", hi: [[1, 0]] })),
      ex: `
W    = [[1, 2],        (2, 2)      loss = 모든 칸의 제곱의 합
        [3, 4]]                         = 1 + 4 + 9 + 16 = 30

grad = [[2, 4],        (2, 2)      # 칸마다 2 × w
        [6, 8]]

grad[1][0] = 6  →  W[1][0] 을 0.01 올리면 손실이 약 0.06 오른다`,
      code: [
        [String.raw`W = tf.Variable([[1., 2.], [3., 4.]])`, "(2, 2)"],
        [String.raw`with tf.GradientTape() as tape:
    loss = tf.reduce_sum(tf.square(W))`, "칸마다 제곱해 전부 더한다 → `30.0`  숫자 하나"],
        [String.raw`grad = tape.gradient(loss, W)`, "→ `[[2. 4.] [6. 8.]]`  `[W, b]` 처럼 리스트로 물으면 같은 순서의 리스트로 답한다"],
        [String.raw`grad.shape`, "→ `(2, 2)`  W 와 같다"],
      ],
      trap: "손실은 숫자 하나여야 한다. 그래서 미분 전에 평균을 낸다.",
    },
    {
      id: "tape", t: "tf.GradientTape = 계산을 녹화했다가 기울기를 묻는다",
      key: "`with` 블록 ==안에서 한 계산만== 녹화된다. 블록을 나와서 `tape.gradient(무엇을, 무엇으로)` 를 묻는다.",
      ex: `
x = 3
녹화:  y = x × x  →  9
질문:  y 를 x 로 미분하면?  →  6`,
      code: [
        [String.raw`import tensorflow as tf`, ""],
        [String.raw`x = tf.Variable(initial_value=3.0)`, "값이 바뀔 수 있는 텐서. 테이프가 지켜보는 대상"],
        [String.raw`with tf.GradientTape() as tape:`, "`with A as 이름:` 들여쓴 블록 동안만 A 가 켜진다"],
        [String.raw`    y = x * x`, "녹화되는 계산 → `9.0`"],
        [String.raw`grad = tape.gradient(y, x)`, "들여쓰기 밖 = 녹화 끝. → `6.0`"],
      ],
      use: [
        ["`fit` 을 쓸 때", "케라스가 대신 하므로 직접 쓸 일이 없다"],
        ["사용자 정의 훈련", "텐서플로 백엔드에서 `train_step` 을 직접 쓸 때", "https://github.com/keras-team/keras-io/blob/master/guides/custom_train_step_in_tensorflow.py"],
        ["Grad-CAM · 입력 최적화", "가중치가 아니라 입력이나 중간 출력에 대한 기울기를 구할 때", "https://github.com/keras-team/keras-io/blob/master/examples/vision/grad_cam.py"],
      ],
      trap: "블록 밖에서 한 계산은 테이프가 모른다. 기울기가 `None` 으로 나오면 이것부터 의심한다.",
    },
    {
      id: "torch", t: "파이토치 = backward() 를 부르면 .grad 에 채워진다",
      key: "텐서가 자기 계산을 기억한다. `.grad` 는 ==덮어쓰지 않고 더해지므로== 스텝마다 비운다.",
      ex: `
w = 3,  loss = w²

loss 계산 + backward()       →  w.grad = 6
한 번 더 계산 + backward()   →  w.grad = 12       # 6 + 6. 누적됐다
w.grad = None                →  비운다`,
      code: [
        [String.raw`import torch`, ""],
        [String.raw`w = torch.tensor(3.0, requires_grad=True)`, "'이 텐서의 기울기가 필요하다'는 표시"],
        [String.raw`loss = w * w`, ""],
        [String.raw`loss.backward()`, "뒤로 거슬러 가며 기울기를 계산. 반환값은 없다"],
        [String.raw`w.grad`, "→ `tensor(6.)`"],
        [String.raw`w.grad = None`, "다음 스텝 전에 비운다"],
      ],
      use: [
        ["파이토치 훈련 루프", "`loss.backward()` → `optimizer.step()` → `optimizer.zero_grad()`"],
        ["기울기 누적", "더해지는 성질을 이용해 작은 배치 여러 번을 큰 배치 한 번처럼 쓴다"],
      ],
      trap: "실제 코드에서는 `model.zero_grad()` 나 `optimizer.zero_grad()` 가 이 비우기를 한다.",
    },
    {
      id: "jax", t: "JAX = 함수를 넣으면 기울기 함수가 나온다",
      key: "`jax.grad(f)` 는 값이 아니라 ==함수==를 돌려준다. 그 함수에 숫자를 넣어야 기울기가 나온다.",
      ex: `
loss_fn(w) = w²

jax.grad(loss_fn)        →  grad_fn        # 아직 숫자가 아니다
grad_fn(3.0)             →  6.0
grad_fn(5.0)             →  10.0`,
      code: [
        [String.raw`import jax`, ""],
        [String.raw`def loss_fn(w):`, ""],
        [String.raw`    return w * w`, ""],
        [String.raw`grad_fn = jax.grad(loss_fn)`, "함수를 받아 새 함수를 만든다. `loss_fn` 뒤에 괄호가 없다"],
        [String.raw`grad_fn(3.0)`, "→ `6.0`"],
        [String.raw`loss, grad = jax.value_and_grad(loss_fn)(3.0)`, "손실 값도 같이 → `9.0`, `6.0`. 괄호 두 번: 만들고 바로 호출"],
      ],
      use: [
        ["`value_and_grad`", "손실 값과 기울기를 한 번에 받는다. 실제 코드에서는 이쪽이 더 흔하다", "https://github.com/keras-team/keras-io/blob/master/guides/writing_a_custom_training_loop_in_jax.py"],
        ["`jit` 과 조합", "기울기 함수도 함수라 그대로 컴파일해 빠르게 돌린다"],
      ],
      trap: "==첫 번째 인자==에 대해서만 미분한다. 그래서 가중치 묶음을 첫 인자로 받는다: `compute_loss(state, x, y)`.",
    },
    {
      id: "backprop", t: "역전파 = 손실에서 출발해 뒤에서 앞으로 곱해 간다",
      key: "연쇄 법칙을 ==마지막 층부터 거꾸로== 적용한다. 뒤에서 구한 값을 앞 층이 다시 쓴다.",
      fig: b_backprop(),
      ex: `
정방향 →   x = 1   h = w1·x = 2   y = w2·h = 6   loss = (y - 5)² = 1
           (w1 = 2, w2 = 3)

← 역방향
loss → y    2 × (6 - 5)            →  2
     → w2   2 × h  = 2 × 2         →  4     # w2 의 기울기
     → h    2 × w2 = 2 × 3         →  6
     → w1   6 × x  = 6 × 1         →  6     # w1 의 기울기`,
      code: [
        [String.raw`loss_value = loss(
    y_true, softmax(dot(relu(dot(inputs, W1) + b1), W2) + b2)
)`, "두 층 모델의 손실은 함수 속의 함수다. 안쪽이 먼저 계산된다"],
        [String.raw`gradients = tape.gradient(average_loss, model.weights)`, "역전파 전체가 이 한 줄. 손으로 하지 않는다"],
        [String.raw`[g.shape for g in gradients]`, "→ `(784, 512), (512,), (512, 10), (10,)`  가중치와 같은 순서·모양"],
      ],
      use: [
        ["기울기 소실 · 폭주", "층마다 곱이 쌓여 깊은 망에서 0 이나 아주 큰 값이 된다"],
        ["막는 구조", "잔차 연결 · 정규화 층 · relu 가 곱이 줄어들지 않게 한다"],
        ["기울기 클리핑", "옵티마이저의 `clipnorm=1.0`. RNN · 트랜스포머 훈련에서 큰 기울기를 자른다"],
      ],
      trap: "`[f(g) for g in 목록]` 은 목록의 원소마다 f 를 적용해 새 리스트를 만드는 문법이다.",
    },
  ],
});

LAB.add({
  id: "optimizer", g: "learn", name: "옵티마이저", en: "Optimizer",
  one: "그레이디언트를 받아 가중치를 실제로 고치는 규칙.",
  needs: ["gradient"],
  ctx: {
    key: "옵티마이저는 ==역전파 바로 뒤==에서 기울기를 받아 가중치를 고친다. 배치마다 한 번, 훈련 가능한 가중치가 바뀌는 곳은 이 칸뿐이다.",
    fig: LOOP({ hi: ["update"], note: { backward: "기울기를 넘긴다", update: "w − lr × grad" } }),
  },
  mods: [
    {
      id: "update", t: "갱신 규칙 = w - lr × grad",
      key: "기울기에 ==학습률(lr)==을 곱한 만큼 뺀다. 이 한 줄이 '학습'이다.",
      fig: PLOT({ x: [0, 3.5], y: [0, 10], w: 480, h: 270, xt: [0, 1, 1.536, 1.92, 2.4, 3].map(v => [v, String(v)]), yt: [0, 2.36, 3.69, 5.76, 9], xl: "w", yl: "loss",
        fns: [{ f: x => x * x, label: "loss = w²", at: 0.45, dx: 0, dy: -16, anchor: "middle" }],
        pts: [{ x: 3, y: 9, label: "시작", dx: -11, dy: -3, anchor: "end" }, { x: 2.4, y: 5.76, label: "1걸음", dx: -11, dy: -3, anchor: "end" },
          { x: 1.92, y: 3.69, label: "2걸음", dx: -11, dy: -3, anchor: "end" }, { x: 1.536, y: 2.36, label: "3걸음", dx: -11, dy: -3, anchor: "end" }] }) +
        "<p>기울기가 작아질수록 점 사이가 좁아진다: 0.6 → 0.48 → 0.384</p>",
      ex: `
loss = w²,  lr = 0.1

w = 3      grad 6      3 - 0.1 × 6        →  2.4       # loss 9 → 5.76
w = 2.4    grad 4.8    2.4 - 0.1 × 4.8    →  1.92      # loss 3.69
w = 1.92   grad 3.84   1.92 - 0.1 × 3.84  →  1.536     # loss 2.36`,
      code: [
        [String.raw`learning_rate = 0.1`, "한 걸음의 크기"],
        [String.raw`w = 3.0`, ""],
        [String.raw`for step in range(3):`, "3번 반복"],
        [String.raw`    gradient = 2 * w`, "w² 의 기울기"],
        [String.raw`    w = w - learning_rate * gradient`, "→ `2.4`, `1.92`, `1.536`"],
      ],
      trap: "가중치가 0 에 가까워질수록 기울기도 작아져 걸음이 저절로 줄어든다.",
    },
    {
      id: "lr", t: "학습률: 크면 튀고, 작으면 안 간다",
      key: "같은 `loss = w²`, `w = 3` 에서 ==lr 만 바꾼== 결과다.",
      fig: ROW(
        PLOT({ x: [-4, 4], y: [0, 16], w: 200, h: 200, xt: [-3, 0, 3], yt: [0, 9], xl: "lr 0.001 · 안 간다", alt: "lr 0.001 은 거의 제자리다",
          fns: [{ f: x => x * x, c: "currentColor" }], pts: [{ x: 3, y: 9 }] }),
        PLOT({ x: [-4, 4], y: [0, 16], w: 200, h: 200, xt: [-3, 0, 3], yt: [0, 9], xl: "lr 0.1 · 내려간다", alt: "lr 0.1 은 3, 2.4, 1.92 로 내려간다",
          fns: [{ f: x => x * x, c: "currentColor" }, { f: [[3, 9], [2.4, 5.76], [1.92, 3.69], [1.536, 2.36], [1.229, 1.51], [0.983, 0.97]], arrow: true, dots: true, c: "var(--gc)" }], pts: [{ x: 3, y: 9 }] }),
        PLOT({ x: [-13, 13], y: [0, 160], w: 200, h: 200, xt: [-6, 3, 12], yt: [0, 36, 144], xl: "lr 1.5 · 발산", alt: "lr 1.5 는 3, −6, 12 로 튀어 나간다",
          fns: [{ f: x => x * x, c: "currentColor" }, { f: [[3, 9], [-6, 36], [12, 144]], arrow: true, dots: true, c: "var(--gc)" }], pts: [{ x: 3, y: 9 }] })),
      ex: `
lr = 0.001   3 → 2.994 → 2.988 → …      # 절반이 되려면 약 350걸음
lr = 0.1     3 → 2.4   → 1.92  → …      # 잘 내려간다
lr = 0.5     3 → 0                      # 이 함수에서는 한 번에 도착
lr = 1       3 → -3 → 3 → -3 → …        # 제자리에서 왕복
lr = 1.5     3 → -6 → 12 → -24 → …      # 발산. 손실이 커진다`,
      code: [
        [String.raw`keras.optimizers.RMSprop(learning_rate=1.0)`, "너무 크다 → 손실이 들쭉날쭉하거나 발산"],
        [String.raw`keras.optimizers.RMSprop(learning_rate=1e-2)`, "`1e-2` = 0.01"],
        [String.raw`keras.optimizers.Adam(learning_rate=1e-5)`, "`1e-5` = 0.00001. 이미 훈련된 모델을 살짝만 고칠 때"],
      ],
      use: [
        ["스케줄", "훈련하며 줄여 간다. `CosineDecay`, 콜백 `ReduceLROnPlateau`"],
        ["워밍업", "트랜스포머는 처음 몇 천 스텝 동안 0 에서 서서히 올린다"],
        ["미세 조정", "사전 훈련 가중치를 망가뜨리지 않게 `2e-5` 수준으로 낮춘다(BERT)"],
      ],
      trap: "손실이 `nan` 이 되거나 오르내리기만 하면 학습률부터 10배 줄여 본다.",
    },
    {
      id: "sgd", t: "SGD = 배치 하나 보고 한 걸음",
      key: "전체 데이터가 아니라 ==배치 하나로 기울기를 구해 바로 한 걸음== 간다. 가장 단순한 옵티마이저다.",
      fig: b_sgd(),
      ex: `
전체 60000장으로 기울기 1번  →  1 에포크에 1걸음
128장씩 잘라서               →  1 에포크에 469걸음     # 미니 배치 SGD

배치마다 기울기가 조금씩 다르다  →  비틀거리며 내려간다`,
      code: [
        [String.raw`learning_rate = 1e-3`, "0.001"],
        [String.raw`def update_weights(gradients, weights):`, "둘 다 리스트. 순서가 같다: [W, b, W, b]"],
        [String.raw`    for g, w in zip(gradients, weights):`, "`zip` 은 두 리스트를 짝지어 하나씩 꺼낸다"],
        [String.raw`        w.assign(w - g * learning_rate)`, "변수의 값을 새 값으로 바꿔 넣는다"],
      ],
      trap: "`w = w - ...` 가 아니라 `w.assign(...)` 이다. 변수 객체는 그대로 두고 안의 값만 바꾼다.",
    },
    {
      id: "momentum", t: "모멘텀 = 이전 걸음을 기억한다",
      key: "지금 기울기에 ==직전 속도==를 더해 움직인다. 같은 방향이 이어지면 빨라지고, 평평한 곳도 지나간다.",
      fig: ROW(BARS({ v: [0.1, 0.1, 0.1, 0], labels: ["1걸음", "2걸음", "3걸음", "4걸음"], cap: "SGD 걸음 크기", max: 0.2, dec: 4, bw: 52 }),
        BARS({ v: [0.1, 0.15, 0.175, 0.0875], labels: ["1걸음", "2걸음", "3걸음", "4걸음"], hi: [3], cap: "모멘텀 걸음 크기", max: 0.2, dec: 4, bw: 52 })) +
        "<p>기울기는 1, 1, 1, 0 이다. 기울기가 0 이 된 4걸음째에 SGD 는 멈추고 모멘텀은 계속 간다.</p>",
      ex: `
lr = 0.1,  momentum = 0.5,  기울기 1, 1, 1, 0

            1걸음     2걸음     3걸음     4걸음(기울기 0)
SGD 걸음    -0.1      -0.1      -0.1      0
모멘텀 걸음  -0.1      -0.15     -0.175    -0.0875     # 0.5 × 이전 걸음 - 0.1 × 기울기

2걸음:  0.5 × (-0.1) - 0.1 × 1    →  -0.15
4걸음:  0.5 × (-0.175) - 0.1 × 0  →  -0.0875     # 기울기가 0 이어도 간다`,
      code: [
        [String.raw`learning_rate = 0.1`, ""],
        [String.raw`momentum = 0.5`, "이전 속도를 얼마나 남길지"],
        [String.raw`past_velocity = 0.0`, "처음엔 속도가 없다"],
        [String.raw`velocity = momentum * past_velocity - learning_rate * gradient`, "이전 속도의 일부 + 지금 기울기만큼의 걸음 → `-0.1`, `-0.15`, `-0.175`"],
        [String.raw`w = w + velocity`, "속도만큼 움직인다"],
        [String.raw`past_velocity = velocity`, "다음 걸음을 위해 기억"],
        [String.raw`keras.optimizers.SGD(learning_rate=0.1, momentum=0.5)`, "케라스에서는 인자 하나. 위와 같은 식이다"],
        [String.raw`keras.optimizers.SGD(learning_rate=0.1, momentum=0.5, nesterov=True)`, "변형: `w + momentum * velocity - learning_rate * gradient` 로 한 발 더 간다"],
      ],
      use: [
        ["컨브넷", "ResNet 논문의 설정이 SGD + 모멘텀 0.9 다"],
        ["케라스 기본값", "`SGD()` 의 `momentum` 은 0 이다. 쓰려면 직접 적는다"],
      ],
      trap: "옵티마이저도 상태(속도)를 가진다. 그래서 훈련을 이어 하려면 옵티마이저도 저장한다.",
    },
    {
      id: "adaptive", t: "Adam · RMSprop = 가중치마다 보폭을 따로",
      key: "기울기가 큰 가중치는 보폭을 줄이고, 작은 가중치는 키운다. ==Adam 이 기본 선택==이다.",
      fig: ROW(BARS({ v: [0.1, 0.00001], labels: ["w0", "w1"], cap: "SGD 걸음", dec: 5, bw: 62 }), BARS({ v: [0.001, 0.001], labels: ["w0", "w1"], hi: [0, 1], cap: "Adam 걸음", dec: 3, bw: 62 })) +
        "<p>기울기는 w0 이 100, w1 이 0.01 이다. 막대 높이는 그림마다 따로 맞췄다.</p>",
      ex: `
기울기        [100,   0.01]         # 가중치 2개, 크기가 만 배 차이

SGD  (lr 0.001)   걸음 [0.1,   0.00001]     # 하나는 뛰고 하나는 멈춰 있다
Adam (lr 0.001)   걸음 [0.001, 0.001]       # 첫 걸음은 둘 다 lr 만큼`,
      code: [
        [String.raw`model.compile(optimizer="adam",
              loss="binary_crossentropy",
              metrics=["accuracy"])`, "이름만 주면 기본 설정(학습률 0.001)"],
        [String.raw`keras.optimizers.RMSprop(learning_rate=0.1)`, "RMSprop 도 같은 계열. 쓰는 모양이 같다"],
      ],
      use: [
        ["처음 고를 때", "`Adam`, 학습률 `1e-3`(케라스 기본값). 조정 없이도 대체로 돈다"],
        ["트랜스포머 · LLM", "가중치 감쇠를 따로 떼어 낸 `AdamW` 를 쓴다"],
        ["`compile` 기본값", "옵티마이저를 안 적으면 `rmsprop` 이다"],
        ["SGD 와 다른 점", "SGD 는 모든 가중치가 같은 학습률, Adam 은 가중치마다 다르다"],
      ],
      trap: "Adam 은 '모멘텀 + 가중치별 보폭'이다. 내부 식을 몰라도 `learning_rate` 하나만 읽으면 된다.",
    },
    {
      id: "forms", t: "코드에서 만나는 세 가지 모양",
      key: "==문자열==은 기본 설정, ==객체==는 학습률을 바꿀 때, 변수에 담은 객체는 훈련 루프를 직접 쓸 때 쓴다.",
      ex: `
optimizer="adam"                              # 기본 학습률 0.001
keras.optimizers.Adam(learning_rate=1e-3)     # 위와 같다
keras.optimizers.Adam(5e-5)                   # 이름 없이 첫 인자 = 학습률

1e-3 = 0.001      5e-5 = 0.00005`,
      code: [
        [String.raw`model.compile(optimizer="adam", loss="mse")`, "문자열"],
        [String.raw`model.compile(
    optimizer=keras.optimizers.RMSprop(learning_rate=0.1),
    loss=keras.losses.MeanSquaredError(),
    metrics=[keras.metrics.BinaryAccuracy()],
)`, "객체. 손실과 지표도 문자열 대신 객체로 줄 수 있다"],
        [String.raw`optimizer = keras.optimizers.Adam()`, "변수에 담아 두는 모양. 훈련 루프를 직접 쓸 때"],
      ],
      trap: "`Adam()` 처럼 괄호를 붙여야 객체가 만들어진다. `Adam` 만 쓰면 클래스 자체다.",
    },
    {
      id: "apply", t: "optimizer.apply(grads, weights) = 갱신 한 번",
      key: "기울기 목록과 가중치 목록을 ==같은 순서로== 넘기면 가중치가 그 자리에서 바뀐다. 반환값을 받지 않는다.",
      fig: ROW(M([3, 1], { cap: "weights" }), "− 0.1 ×", M([6, -2], { cap: "grads", cls: "b" }), "=", M([2.4, 1.2], { cap: "apply 후 weights", cls: "d" })),
      ex: `
weights  [3,   1  ]
grads    [6,  -2  ]        lr = 0.1 인 SGD 라면

apply 후  [3 - 0.6,  1 + 0.2]  →  [2.4, 1.2]`,
      code: [
        [String.raw`optimizer = keras.optimizers.Adam()`, ""],
        [String.raw`def train_step(inputs, targets):`, ""],
        [String.raw`    with tf.GradientTape() as tape:`, "녹화 시작"],
        [String.raw`        predictions = model(inputs, training=True)`, "정방향. `training=True` 는 '지금은 훈련 중'"],
        [String.raw`        loss = loss_fn(targets, predictions)`, "손실 = 숫자 하나"],
        [String.raw`    gradients = tape.gradient(loss, model.trainable_weights)`, "가중치마다 기울기"],
        [String.raw`    optimizer.apply(gradients, model.trainable_weights)`, "옵티마이저의 규칙대로 모든 가중치를 고친다. SGD 라면 `w - lr * grad`"],
        [String.raw`    return loss`, ""],
      ],
      trap: "파이토치 옵티마이저는 `optimizer.step()` 이 같은 일을 한다. 그 뒤에 `model.zero_grad()` 가 따라온다.",
    },
  ],
});

LAB.add({
  id: "train-loop", g: "learn", name: "훈련 루프", en: "Training loop",
  one: "배치를 넣고, 틀린 정도를 재고, 가중치를 고친다. 이것을 수천 번 반복한다.",
  needs: ["dataset", "dense", "loss", "gradient", "optimizer"],
  ctx: {
    key: "훈련 루프는 ==구조도 전체==다. 에포크 루프 안에서 배치 루프가 돌고, 배치마다 순전파부터 갱신까지를 한 번씩 한다.",
    fig: LOOP({ hi: ["fit", "epoch", "batch"] }),
  },
  mods: [
    {
      id: "four-steps", t: "한 스텝 = 뽑고 → 예측하고 → 재고 → 기울기 구하고 → 고친다",
      key: "① 배치 뽑기 ② 순전파(예측) ③ 손실 ④ 역전파(기울기 계산) ⑤ 갱신(옵티마이저). ==이 다섯 동작이 한 스텝==이다.",
      fig: FLOW([{ t: "① 배치", s: "x = 2, 정답 10" }, { t: "② 순전파", s: "예측 6" }, { t: "③ 손실", s: "16" }, { t: "④ 역전파", s: "기울기 −16" }, { t: "⑤ 갱신", s: "w 3 → 4.6", hi: true }]) +
        "<p>가중치가 바뀌는 곳은 ⑤ 하나다. ④ 는 기울기를 계산만 한다.</p>",
      ex: `
모델: 예측 = w × x        w = 3,  lr = 0.1

① 배치    x = 2,  정답 10
② 예측    3 × 2                    →  6
③ 손실    (6 - 10)²                →  16
④ 역전파  2 × (6 - 10) × 2         →  기울기 -16
⑤ 갱신    3 - 0.1 × (-16)          →  w = 4.6

다음 스텝:  예측 9.2  →  손실 0.64      # 16 에서 줄었다`,
      code: [
        [String.raw`def train_step(inputs, targets):`, "① 배치는 인자로 들어온다"],
        [String.raw`    predictions = model(inputs, training=True)`, "② 순전파"],
        [String.raw`    loss = loss_fn(targets, predictions)`, "③ 손실"],
        [String.raw`    gradients = get_gradients_of(loss, wrt=model.trainable_weights)`, "④ 역전파. 의사 코드: 프레임워크마다 이 줄만 다르다"],
        [String.raw`    optimizer.apply(gradients, model.trainable_weights)`, "⑤ 갱신"],
      ],
      trap: "어떤 모델의 소스코드든 훈련 부분은 이 네 줄의 변형이다.",
    },
    {
      id: "counts", t: "에포크 · 배치 · 스텝의 숫자 관계",
      key: "==스텝 = 배치 1개 = 갱신 1번.== 에포크 = 데이터 전체를 한 바퀴.",
      fig: b_counts(),
      ex: `
샘플 1000개,  batch_size 100,  epochs 5

1 에포크  =  1000 ÷ 100  →  10 스텝
5 에포크               →  50 스텝        # 가중치를 50번 고친다

MNIST:  60000 ÷ 128 = 468.75  →  469 스텝     # 마지막 배치는 96장`,
      code: [
        [String.raw`import math`, "`math.ceil` 을 쓰려고"],
        [String.raw`class BatchGenerator:
    def __init__(self, images, labels, batch_size=128):
        self.index = 0
        self.images = images
        self.labels = labels
        self.batch_size = batch_size
        self.num_batches = math.ceil(len(images) / batch_size)`, "`index` 는 어디까지 꺼냈나. `ceil` 은 올림 → `469`"],
        [String.raw`    def next(self):
        images = self.images[self.index : self.index + self.batch_size]
        labels = self.labels[self.index : self.index + self.batch_size]
        self.index += self.batch_size
        return images, labels`, "index 부터 128개를 자르고 index 를 128 민다. 이미지와 레이블은 같은 위치"],
      ],
      use: [
        ["배치 크기", "GPU 메모리가 상한을 정한다. 32~512 가 흔하다"],
        ["큰 모델", "데이터가 커서 에포크 대신 '몇 스텝 훈련했다'로 센다"],
      ],
      trap: "`batch_size` 를 2배로 하면 에포크당 스텝이 절반이 된다. 갱신 횟수가 준다.",
    },
    {
      id: "step-code", t: "밑바닥 구현 ① one_training_step",
      key: "②③ 은 ==테이프 안에서== 하고, ④ 역전파는 `tape.gradient` 가, ⑤ 갱신은 `update_weights` 가 한다.",
      fig: FLOW([{ t: "images_batch", s: "(128, 784)" }, { t: "predictions", s: "(128, 10)", a: "② model(...)" }, { t: "loss", s: "(128,)", a: "③ 샘플별 손실" }, { t: "average_loss", s: "()", a: "ops.mean" },
        { t: "gradients", s: "가중치와 같은 shape 4개", a: "④ tape.gradient", hi: true }], { dir: "v" }),
      ex: `
images_batch (128, 784)  →  predictions (128, 10)
                         →  loss (128,)  →  average_loss ()
                         →  gradients [(784, 512), (512,), (512, 10), (10,)]`,
      code: [
        [String.raw`def one_training_step(model, images_batch, labels_batch):`, ""],
        [String.raw`    with tf.GradientTape() as tape:`, "여기부터 녹화"],
        [String.raw`        predictions = model(images_batch)`, "② 순전파 → (128, 10)"],
        [String.raw`        loss = ops.sparse_categorical_crossentropy(
            labels_batch, predictions
        )`, "③ 샘플별 손실 → (128,)"],
        [String.raw`        average_loss = ops.mean(loss)`, "숫자 하나로"],
        [String.raw`    gradients = tape.gradient(average_loss, model.weights)`, "④ 역전파. 가중치 4개에 대한 기울기 4개"],
        [String.raw`    update_weights(gradients, model.weights)`, "⑤ 갱신: `w.assign(w - g * learning_rate)`"],
        [String.raw`    return average_loss`, "로그에 찍을 값"],
      ],
      trap: "`tape.gradient` 는 `with` 블록 밖(들여쓰기 한 칸 앞)에 있다.",
    },
    {
      id: "loop-code", t: "밑바닥 구현 ② fit = for 문 두 겹",
      key: "==바깥 for 가 에포크, 안쪽 for 가 배치==다. 안쪽에서 스텝 함수를 부른다.",
      ex: `
epochs = 10,  배치 469개

for 에포크 0..9:               # 10바퀴
    for 배치 0..468:           # 469번
        one_training_step      # 총 10 × 469 = 4690번`,
      code: [
        [String.raw`def fit(model, images, labels, epochs, batch_size=128):`, ""],
        [String.raw`    for epoch_counter in range(epochs):`, "에포크 반복"],
        [String.raw`        print(f"에포크 {epoch_counter}")`, "`f\"...{변수}\"` 는 중괄호 자리에 값을 넣는다"],
        [String.raw`        batch_generator = BatchGenerator(images, labels, batch_size)`, "에포크마다 처음부터 다시 자른다"],
        [String.raw`        for batch_counter in range(batch_generator.num_batches):`, "배치 반복: 0 ~ 468"],
        [String.raw`            images_batch, labels_batch = batch_generator.next()`, "① 배치 뽑기"],
        [String.raw`            loss = one_training_step(model, images_batch, labels_batch)`, "②③④⑤"],
        [String.raw`            if batch_counter % 100 == 0:`, "`%` 는 나머지. 100번에 한 번만"],
        [String.raw`                print(f"{batch_counter}번째 배치 손실: {loss:.2f}")`, "`:.2f` 는 소수 둘째 자리까지"],
      ],
    },
    {
      id: "keras-fit", t: "model.fit 한 줄 = 위의 for 문 두 겹",
      key: "`compile` 로 손실과 옵티마이저를 정해 두면, `fit` 이 ==다섯 동작을 알아서 반복==한다.",
      fig: LOOP({ hi: ["loss", "update", "metrics"], title: "model.fit(x, y, epochs=5, batch_size=128)", epochT: "epochs=5 → 에포크 루프 5바퀴", batchT: "batch_size=128 → 배치 루프 469번",
        note: { loss: "loss=...", update: "optimizer=...", metrics: "metrics=[...]" } }) +
        "<p>fit 의 두 인자는 두 루프의 횟수를, compile 의 세 인자는 칠한 세 칸을 정한다.</p>",
      ex: `
model.fit(x, y, epochs=5, batch_size=128)

epochs=5        →  바깥 for 5바퀴
batch_size=128  →  안쪽 for 469번
loss            →  ③ 에서 쓸 함수
optimizer       →  ⑤ 에서 쓸 규칙
합계            →  5 × 469 = 2345 스텝`,
      code: [
        [String.raw`model.compile(
    optimizer="adam",
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"],
)`, "⑤ 갱신 규칙, ③ 손실, 사람이 볼 지표"],
        [String.raw`history = model.fit(
    train_images, train_labels, epochs=5, batch_size=128
)`, "(60000, 784) 와 (60000,) 을 넘긴다. 자르기는 fit 이 한다"],
        [String.raw`history.history["loss"]`, "에포크별 손실 리스트 → 길이 5"],
      ],
      use: [
        ["지도 학습 대부분", "분류 · 회귀 · 미세 조정은 `fit` 으로 끝난다"],
        ["GAN 처럼 모델이 둘일 때", "한 스텝에 둘을 번갈아 고치므로 `train_step` 을 직접 쓴다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/dcgan_overriding_train_step.py"],
      ],
      trap: "`history.history` 의 앞은 `fit` 이 돌려준 History 객체, 뒤는 그 안의 딕셔너리다.",
    },
    {
      id: "log", t: "로그 읽기 = 손실이 줄어드는지만 본다",
      key: "`469/469` 는 끝낸 스텝 수, `loss` 는 그 에포크의 평균 손실이다. ==에포크마다 loss 가 내려가면== 배우는 중이다.",
      fig: PLOT({ x: [0.5, 5.5], y: [0, 0.3], w: 460, h: 240, xt: [1, 2, 3, 4, 5], yt: [0, 0.1, 0.2, 0.3], xl: "에포크", yl: "loss",
        fns: [{ f: [[1, 0.26], [2, 0.10], [3, 0.07], [4, 0.05], [5, 0.04]], dots: true, label: "훈련 손실", dy: -12 }],
        pts: [{ x: 1, y: 0.26, label: "0.26" }, { x: 2, y: 0.10, label: "0.10", dy: -8 }, { x: 5, y: 0.04, label: "0.04", dx: 0, dy: 20, anchor: "middle" }] }),
      ex: `
Epoch 1/5   469/469   accuracy: 0.925   loss: 0.26     # 숫자는 예시
Epoch 2/5   469/469   accuracy: 0.969   loss: 0.10
Epoch 3/5   469/469   accuracy: 0.979   loss: 0.07
Epoch 4/5   469/469   accuracy: 0.985   loss: 0.05
Epoch 5/5   469/469   accuracy: 0.989   loss: 0.04

클래스 10개를 찍는 수준의 손실 = -log(0.1) = 2.30  →  거기서 출발한다`,
      code: [
        [String.raw`history = model.fit(partial_x_train,
                    partial_y_train,
                    epochs=20,
                    batch_size=512,
                    validation_data=(x_val, y_val))`, "검증 데이터를 주면 로그에 `val_loss` 가 같이 찍힌다"],
        [String.raw`history_dict = history.history`, "딕셔너리: 이름 → 에포크별 값 리스트"],
        [String.raw`loss_values = history_dict["loss"]`, "훈련 손실 20개"],
        [String.raw`val_loss_values = history_dict["val_loss"]`, "검증 손실 20개. 이쪽이 다시 오르면 과대적합"],
      ],
      trap: "훈련 손실은 계속 내려가는 게 당연하다. 믿을 숫자는 `val_` 이 붙은 쪽이다.",
    },
    {
      id: "evaluate", t: "평가는 가중치를 고치지 않는다",
      key: "`evaluate` 는 ==② 예측 ③ 손실까지==, `predict` 는 ② 예측만 한다. ④ 가 없으니 몇 번을 돌려도 모델은 그대로다.",
      fig: b_cover(),
      ex: `
fit       ① ② ③ ④ ⑤   가중치가 바뀐다
evaluate  ① ② ③       손실 · 지표만 돌려준다
predict   ① ②         예측만 돌려준다

훈련 정확도 0.989   테스트 정확도 0.9785      # 처음 보는 데이터에서는 조금 낮다`,
      code: [
        [String.raw`test_loss, test_acc = model.evaluate(test_images, test_labels)`, "(10000, 784) 로 채점 → `test_acc` 는 `0.9785`"],
        [String.raw`predictions = model.predict(new_inputs, batch_size=128)`, "정답 없이 예측만. 128개씩 나눠 계산"],
        [String.raw`predictions = model(new_inputs)`, "직접 호출해도 예측. 한꺼번에 계산한다"],
      ],
      use: [
        ["검증", "`fit(validation_data=...)` 가 에포크 끝마다 `evaluate` 와 같은 일을 한다"],
        ["서비스", "`predict` 만 쓴다. 기울기를 계산하지 않아 메모리를 덜 쓴다"],
      ],
      trap: "파이토치에서는 평가 코드를 `with torch.no_grad():` 로 감싼다. '기울기 기록을 끈다'는 뜻이다.",
    },
  ],
});
