/* 그룹: 케라스 — 백엔드 · 층과 모델 · compile/fit · 조립법 · 콜백 · 사용자 정의 훈련 */

/* 이 파일 전용 그림 도우미 (순수 함수). 이름은 c_ 로 시작한다 */
/* 층의 유닛 수를 막대 높이로 그린다.  c_units([64, 4, 46], { hi: 1, cap: "병목" }) */
function c_units(u, o) {
  o = o || {};
  const bw = 66, gap = 42, mid = 58, W = u.length * bw + (u.length - 1) * gap + 8;
  let s = "";
  u.forEach((n, i) => {
    const x = 4 + i * (bw + gap), h = Math.max(n * 1.5, 6), on = o.hi === i;
    s += "<rect x='" + x + "' y='" + r1(mid - h / 2) + "' width='" + bw + "' height='" + r1(h) + "' rx='4' style='fill:var(--gc);fill-opacity:" + (on ? 1 : .26) + ";stroke:currentColor' stroke-width='1.5'/>" +
      "<text x='" + (x + bw / 2) + "' y='126' text-anchor='middle' font-size='12.5' font-weight='700' style='font-family:var(--mono)'>Dense(" + n + ")</text>";
    if (i) s += ARW(x - gap + 4, mid, x - 4, mid);
  });
  s += "<text x='" + W / 2 + "' y='148' text-anchor='middle' font-size='12.5' font-weight='600' opacity='.85'>" + (o.cap || "") + "</text>";
  return SVG(W, 154, s, "층의 유닛 수 " + u.join(" → ") + (o.cap ? " · " + o.cap : ""));
}
/* 입력 3개 → Concatenate → Dense → 출력 2개 */
function c_multiIO() {
  const s = figBox(4, 6, 148, 40, "title", "(None, 10000)") + figBox(4, 54, 148, 40, "text_body", "(None, 10000)") + figBox(4, 102, 148, 40, "tags", "(None, 100)") +
    ARW(154, 26, 194, 60) + ARW(154, 74, 194, 74) + ARW(154, 122, 194, 88) +
    figBox(196, 49, 130, 50, "Concatenate", "(None, 20100)", true) + ARW(328, 74, 364, 74) +
    figBox(366, 49, 104, 50, "Dense(64)", "(None, 64)") + ARW(472, 66, 510, 36) + ARW(472, 82, 510, 112) +
    figBox(512, 12, 124, 46, "priority", "(None, 1)", true) + figBox(512, 90, 124, 46, "department", "(None, 4)", true);
  return SVG(640, 148, s, "입력 셋을 Concatenate 로 이어 (None, 20100), Dense(64) 를 지나 출력 priority 와 department 로 갈라진다").replace("<svg ", "<svg style='min-width:540px' ");
}

LAB.add({
  id: "framework", g: "keras", name: "케라스와 백엔드", en: "Keras & backends",
  one: "케라스는 조립 키트, 계산은 텐서플로 · 파이토치 · JAX 중 하나가 한다.",
  needs: ["tensor-ops", "gradient"],
  ctx: {
    key: "루프와 층의 조립은 케라스가, 칸마다의 텐서 연산은 백엔드가 한다. 특히 ==역전파(기울기 계산)==는 백엔드마다 문법이 갈린다.",
    fig: LOOP({ hi: ["backward"], note: { forward: "백엔드가 계산", backward: "백엔드가 미분" }, title: "model.fit(...) · 루프의 틀은 케라스가 돌린다" }),
  },
  mods: [
    {
      id: "backend", t: "케라스 = 조립, 백엔드 = 계산",
      key: "케라스는 층 · 모델 · 훈련 루프를 맡고, ==텐서 계산과 미분은 백엔드==에 맡긴다. 백엔드를 바꿔도 케라스 코드는 그대로다.",
      fig: FLOW([{ t: "케라스 (고수준)", s: "층 · 모델 · 손실 · 옵티마이저 · 지표 · 훈련 루프" },
        { t: "백엔드 (저수준)", s: "텐서 · 변수 · 텐서 연산 · 자동 미분", hi: true, a: "계산을 맡긴다" },
        { t: "tensorflow | torch | jax", plain: true, a: "셋 중 하나" }], { dir: "v" }),
      ex: `
keras.ops.sum([1, 2, 3])  →  6        # 백엔드가 무엇이든 같은 답`,
      code: [
        [String.raw`import keras`, ""],
        [String.raw`from keras import layers`, "층 모음. `layers.Dense` 처럼 쓴다"],
        [String.raw`model = keras.Sequential([layers.Dense(1)])`, "세 백엔드 어디서나 같은 코드"],
        [String.raw`keras.backend.backend()`, "지금 백엔드 이름 → `\"tensorflow\"`"],
      ],
      trap: "케라스는 혼자서는 돌지 않는다. 백엔드가 하나는 설치돼 있어야 한다.",
    },
    {
      id: "set-backend", t: "백엔드는 import keras 전에 고른다",
      key: "환경 변수 `KERAS_BACKEND` 를 ==import keras 보다 먼저== 정한다. 안 정하면 텐서플로다.",
      fig: FLOW([{ t: "KERAS_BACKEND = \"jax\"" }, { t: "import keras", s: "이때 읽고 고정" }, { t: "백엔드 jax", hi: true }]) +
        FLOW([{ t: "import keras", s: "이때 읽고 고정" }, { t: "KERAS_BACKEND = \"jax\"", s: "늦었다", dash: true }, { t: "백엔드 tensorflow" }]),
      ex: `
KERAS_BACKEND = "jax"  →  import keras     ⇒  백엔드 jax
import keras  →  KERAS_BACKEND = "jax"     ⇒  백엔드 tensorflow     # 늦었다`,
      code: [
        [String.raw`import os`, "운영체제 설정을 다루는 표준 모듈"],
        [String.raw`os.environ["KERAS_BACKEND"] = "jax"`, "`os.environ` 은 환경 변수 딕셔너리. 값은 `tensorflow` · `torch` · `jax` 중 하나"],
        [String.raw`import keras`, "이 순간 환경 변수를 읽고 백엔드를 고정한다"],
        [String.raw`keras.backend.backend()`, "→ `\"jax\"`"],
      ],
      use: [
        ["노트북 첫 셀", "`os.environ` 으로 정한 뒤 `import keras`. 책 3장 노트북이 이 순서다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter03_introduction-to-ml-frameworks.ipynb"],
        ["설정 파일", "`~/.keras/keras.json` 의 `\"backend\"` 항목. 환경 변수가 없을 때 쓰인다"],
        ["keras-io 입문 가이드", "맨 위에서 `KERAS_BACKEND` 를 `\"jax\"` 로 정하고 시작한다", "https://github.com/keras-team/keras-io/blob/master/guides/intro_to_keras_for_engineers.py"],
      ],
      trap: "노트북에서 바꾸려면 커널을 재시작한다. 이미 import 된 케라스는 안 바뀐다.",
    },
    {
      id: "variable", t: "변수 만들기: 상자 · 표시 · 그냥 배열",
      key: "가중치를 담는 법이 다르다. tf 는 ==전용 상자==, torch 는 ==표시를 단 텐서==, jax 는 ==못 고치는 배열==이다.",
      ex: `
W: shape (2, 1)    b: shape (1,)        # 입력 2개 → 출력 1개

tf      tf.Variable(...)           고치기       W.assign_sub(g * 0.1)
torch   requires_grad=True 텐서     고치기       with torch.no_grad(): W -= g * 0.1
jax     그냥 배열                   새로 만든다   W = W - g * 0.1`,
      code: [
        [String.raw`W = tf.Variable(initial_value=tf.random.uniform(shape=(2, 1)))`, "텐서플로. 0~1 난수 (2, 1) 을 **바꿀 수 있는 상자**에 담는다"],
        [String.raw`b = tf.Variable(initial_value=tf.zeros(shape=(1,)))`, "0 으로 채운 (1,)"],
        [String.raw`W.assign_sub(grad * 0.1)`, "상자 안의 값에서 뺀다. `W - grad * 0.1` 을 제자리에서"],
        [String.raw`W = torch.rand(2, 1, requires_grad=True)`, "파이토치. `requires_grad=True` 는 '이 텐서의 기울기를 추적하라'"],
        [String.raw`b = torch.zeros(1, requires_grad=True)`, "shape 를 튜플이 아니라 숫자로 나열한다"],
        [String.raw`with torch.no_grad():
    W -= grad * 0.1`, "제자리에서 뺀다. 기울기 추적을 끈 블록 밖에서 하면 `RuntimeError`"],
        [String.raw`W = W - grad * 0.1`, "JAX. 배열을 못 고치므로 새 배열을 만들어 이름을 다시 붙인다"],
      ],
      use: [
        ["케라스 층의 가중치", "`layer.kernel` 은 `keras.Variable`. 백엔드의 변수를 감싸 `assign` 으로 고친다"],
        ["옵티마이저", "`optimizer.apply` 가 이 제자리 갱신을 대신 한다. 직접 쓸 일은 드물다"],
        ["책 3장 선형 분류기", "같은 갱신 한 스텝을 tf · torch · jax 세 판으로 쓴다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter03_introduction-to-ml-frameworks.ipynb"],
      ],
      trap: "텐서플로의 보통 텐서는 값을 못 바꾼다. 그래서 가중치는 `tf.Variable` 에 담는다.",
    },
    {
      id: "grad", t: "기울기 구하기: 녹화 · 역류 · 함수 변환",
      key: "`y = x²` 을 `x = 3` 에서 미분하면 `2x = 6`. 세 프레임워크가 같은 6 을 다른 문법으로 낸다.",
      fig: PLOT({ x: [0, 4], y: [0, 16], w: 440, h: 250, xl: "x", xt: [0, 1, 2, 3, 4], yt: [0, 4, 9, 16],
        fns: [{ f: x => x * x, label: "y = x²", at: 3.9, dx: -8, dy: 4 }, { f: x => 6 * x - 9, label: "접선 · 기울기 6", at: 2.3, dx: 10, dy: 12, anchor: "start" }],
        pts: [{ x: 3, y: 9, label: "(3, 9)", dx: -10, dy: -6, anchor: "end" }] }),
      ex: `
y = x ** 2,  x = 3    기울기 2x  →  6

tf      with tf.GradientTape() as tape: ...   tape.gradient(y, x)  →  6.0
torch   y.backward()                          x.grad               →  6.0
jax     df = jax.grad(f)                      df(3.0)              →  6.0`,
      code: [
        [String.raw`x = tf.Variable(3.0)`, "텐서플로"],
        [String.raw`with tf.GradientTape() as tape:
    y = x ** 2`, "`with` 블록 안의 계산을 `tape` 가 녹화한다"],
        [String.raw`tape.gradient(y, x)`, "녹화를 되감아 기울기를 구한다 → `6.0`"],
        [String.raw`x = torch.tensor(3.0, requires_grad=True)`, "파이토치"],
        [String.raw`y = x ** 2`, "텐서가 '나를 만든 계산'을 기억한다"],
        [String.raw`y.backward()`, "반환값이 없다. 기울기는 `x.grad` 에 들어간다"],
        [String.raw`x.grad`, "→ `tensor(6.)`"],
        [String.raw`def f(x):
    return x ** 2`, "JAX. 평범한 함수"],
        [String.raw`df = jax.grad(f)`, "함수를 넣으면 **기울기 함수**가 나온다"],
        [String.raw`df(3.0)`, "→ `6.0`"],
      ],
      use: [
        ["`fit` 안쪽", "케라스가 지금 백엔드의 방식으로 기울기를 구한다. 사용자는 이 줄을 안 쓴다"],
        ["사용자 정의 훈련", "`train_step` 을 직접 쓸 때만 백엔드별 문법이 드러난다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter07_deep-dive-keras.ipynb"],
        ["torch 판 train_step", "`self.zero_grad()` 로 비우고 `loss.backward()` 를 부른다", "https://github.com/keras-team/keras-io/blob/master/guides/custom_train_step_in_torch.py"],
      ],
      trap: "파이토치의 `.grad` 는 쌓여서, 비우지 않고 순전파와 `backward()` 를 한 번 더 하면 6 이 아니라 12 가 된다.",
    },
    {
      id: "ops", t: "keras.ops = 백엔드를 안 가리는 넘파이",
      key: "`keras.ops.xxx` 는 넘파이의 같은 이름 함수와 뜻이 같고, ==어느 백엔드에서나== 돈다.",
      ex: `
ops.sum([1, 2, 3])      →  6
ops.square([1, 2, 3])   →  [1, 4, 9]
ops.sqrt(16.0)          →  4.0
ops.matmul(x, W)        →  x @ W          # (2, 3) @ (3, 4) → (2, 4)`,
      code: [
        [String.raw`from keras import ops`, ""],
        [String.raw`x = ops.array([[1., 2.], [3., 4.]])`, "리스트 → 지금 백엔드의 텐서. shape (2, 2)"],
        [String.raw`ops.sum(x)`, "→ `10.0`"],
        [String.raw`ops.sum(x, axis=0)`, "0번 축을 없앤다 → `[4. 6.]`"],
        [String.raw`ops.matmul(x, x).shape`, "(2, 2) @ (2, 2) → `(2, 2)`"],
        [String.raw`ops.shape(x)[0]`, "맨 앞 축의 크기 → `2`"],
      ],
      use: [
        ["사용자 정의 층의 `call`", "`ops.matmul(inputs, self.w) + self.b` 로 쓰면 세 백엔드에서 돈다", "https://github.com/keras-team/keras-io/blob/master/guides/making_new_layers_and_models_via_subclassing.py"],
        ["사용자 정의 지표", "책 7장의 `RootMeanSquaredError` 가 `ops.one_hot` · `ops.sqrt` 로 쓰였다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter07_deep-dive-keras.ipynb"],
      ],
      trap: "층이나 지표를 직접 쓸 때 `tf.` 대신 `ops.` 로 쓰면 백엔드를 바꿔도 그대로 돈다.",
    },
    {
      id: "prefix", t: "접두어를 보면 어느 프레임워크인지 보인다",
      key: "소스코드의 `tf.` `torch.` `jnp.` `ops.` 는 ==같은 연산의 다른 이름표==다. 점 뒤의 이름을 읽으면 된다.",
      ex: `
tf.reduce_mean([1., 2., 3.])  →  2.0      # 이름이 달라도 하는 일은 평균`,
      fig: `
<table>
  <tr><th>하는 일</th><th>tf.</th><th>torch.</th><th>jnp. / jax.</th><th>keras.ops</th></tr>
  <tr><td>1 로 채운 (2, 2)</td><td><code>tf.ones((2, 2))</code></td><td><code>torch.ones(2, 2)</code></td><td><code>jnp.ones((2, 2))</code></td><td><code>ops.ones((2, 2))</code></td></tr>
  <tr><td>행렬 곱</td><td><code>tf.matmul(x, W)</code></td><td><code>torch.matmul(x, W)</code></td><td><code>jnp.matmul(x, W)</code></td><td><code>ops.matmul(x, W)</code></td></tr>
  <tr><td>평균</td><td><code>tf.reduce_mean(x)</code></td><td><code>torch.mean(x)</code></td><td><code>jnp.mean(x)</code></td><td><code>ops.mean(x)</code></td></tr>
  <tr><td>컴파일</td><td><code>@tf.function</code></td><td><code>torch.compile()</code></td><td><code>@jax.jit</code></td><td>-</td></tr>
</table>`,
      code: [
        [String.raw`import tensorflow as tf`, "관례로 `tf`"],
        [String.raw`import torch`, ""],
        [String.raw`import jax.numpy as jnp`, "JAX 의 넘파이 판. 관례로 `jnp`"],
        [String.raw`from keras import ops`, ""],
        [String.raw`tf.reduce_mean(tf.square(targets - predictions))`, "텐서플로 판 평균 제곱 오차"],
        [String.raw`jnp.mean(jnp.square(targets - predictions))`, "JAX 판. 넘파이와 이름이 같다"],
        [String.raw`ops.mean(ops.square(targets - predictions))`, "케라스 판. 어느 백엔드에서나 돈다"],
      ],
      trap: "`tf.keras.layers.Dense` 처럼 `tf.keras.` 로 시작하면 옛 문법이다. 뜻은 `keras.layers.Dense` 와 같다.",
    },
    {
      id: "torch-module", t: "torch.nn.Module 은 케라스 Layer 와 같은 틀",
      key: "파이토치 모델도 ==__init__ 에서 만들고 forward 에서 잇는다.== 케라스의 `call` 이 파이토치의 `forward` 다.",
      ex: `
class X(keras.Layer)      ↔   class X(torch.nn.Module)
call(self, x)             ↔   forward(self, x)
layers.Dense(64)          ↔   nn.Linear(3, 64)         # 입력 크기 3 을 직접 적는다
model.trainable_weights   ↔   model.parameters()`,
      code: [
        [String.raw`class LinearModel(torch.nn.Module):`, "괄호 안이 부모. `Module` 의 기능을 물려받는다"],
        [String.raw`    def __init__(self):`, "객체를 만들 때 한 번 실행"],
        [String.raw`        super().__init__()`, "부모의 준비 작업 먼저"],
        [String.raw`        self.W = torch.nn.Parameter(torch.rand(input_dim, output_dim))`, "(2, 1). `Parameter` 는 '학습할 가중치'라는 표시"],
        [String.raw`        self.b = torch.nn.Parameter(torch.zeros(output_dim))`, "(1,)"],
        [String.raw`    def forward(self, inputs):`, "케라스의 `call` 자리"],
        [String.raw`        return torch.matmul(inputs, self.W) + self.b`, "(2000, 2) @ (2, 1) + (1,) → (2000, 1)"],
        [String.raw`model = LinearModel()`, "`__init__` 실행"],
        [String.raw`predictions = model(inputs)`, "`model(x)` 가 `forward(x)` 를 부른다"],
      ],
      use: [
        ["torch 백엔드의 케라스", "`keras.Layer` 가 `torch.nn.Module` 이기도 해서 파이토치 코드에 끼워 넣을 수 있다"],
        ["torch 판 train_step", "케라스 모델에 `self.zero_grad()` 같은 `Module` 메서드를 그대로 부른다", "https://github.com/keras-team/keras-io/blob/master/guides/custom_train_step_in_torch.py"],
        ["책 3장", "같은 선형 분류기를 `torch.nn.Module` 로 다시 쓴다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter03_introduction-to-ml-frameworks.ipynb"],
      ],
      trap: "파이토치 손실은 인자 순서가 반대다: `loss_fn(예측, 정답)`. 케라스는 `loss_fn(정답, 예측)`.",
    },
  ],
});

LAB.add({
  id: "model", g: "keras", name: "층과 모델", en: "Layer & Model",
  one: "층은 가중치를 가진 계산 한 덩어리, 모델은 층을 이은 것.",
  needs: ["dense", "activation"],
  ctx: {
    key: "모델은 ==순전파==를 맡는다. 배치가 층을 차례로 지나며 shape 이 바뀌고, 층이 든 가중치가 옵티마이저가 고치는 대상이다.",
    fig: LOOP({ hi: ["forward"], note: { forward: "model(x) 호출" } }) +
      "<p>순전파 한 번을 펼치면 층마다 shape 이 바뀐다.</p>" +
      FLOW([{ t: "(batch, 3)", plain: true }, { t: "Dense(64)", s: "relu", hi: true }, { t: "(batch, 64)", plain: true }, { t: "Dense(10)", s: "softmax", hi: true }, { t: "(batch, 10)", plain: true }]),
  },
  mods: [
    {
      id: "layer", t: "층 = 가중치 + 계산",
      key: "층은 ==가중치(상태)==를 들고 있다가, 불리면 ==입력 텐서 → 출력 텐서== 계산을 한다.",
      fig: ROW(M([1, 2], { cap: "x (2,)" }), "@", M([[1, 0, 2], [0, 1, 1]], { cap: "W (2, 3)", cls: "b" }), "+", M([0, 0, 1], { cap: "b (3,)", cls: "b" }), "=", M([1, 2, 5], { cap: "y (3,)" })) +
        "<p>W 와 b 는 층이 들고 있는 가중치, x 와 y 는 지나가는 텐서다.</p>",
      ex: `
Dense(3) 에 x = [1, 2] 를 넣으면         # y = x @ W + b

W = [[1, 0, 2],        b = [0, 0, 1]
     [0, 1, 1]]

x @ W  →  [1, 2, 4]        # (2,) @ (2, 3) → (3,)
  + b  →  [1, 2, 5]`,
      code: [
        [String.raw`from keras import layers`, ""],
        [String.raw`layer = layers.Dense(3)`, "층 객체를 만든다. 3 은 출력 숫자 개수(units)"],
        [String.raw`x = np.ones((4, 2))`, "샘플 4개, 샘플마다 숫자 2개"],
        [String.raw`y = layer(x)`, "층을 함수처럼 부른다 → 안의 `call` 이 실행된다. (4, 2) → (4, 3)"],
        [String.raw`layer.kernel.shape`, "W → `(2, 3)`  (입력 2, 출력 3)"],
        [String.raw`layer.bias.shape`, "b → `(3,)`"],
      ],
      trap: "`layer.call(x)` 가 아니라 `layer(x)` 로 부른다. 직접 `call` 을 부르면 가중치 만들기를 건너뛴다.",
    },
    {
      id: "build", t: "가중치는 첫 입력을 보고 만들어진다",
      key: "`Dense(64)` 는 출력이 64개라는 것만 안다. `W` 의 shape `(입력 수, 64)` 는 ==첫 입력이 들어올 때== 정해진다.",
      fig: FLOW([{ t: "Dense(64)", s: "가중치 없음", dash: true }, { t: "Dense(64)", s: "W (3, 64) · b (64,)", hi: true, a: "첫 입력 (None, 3)" }]),
      ex: `
Dense(64) 를 만든 직후        →  가중치 없음
입력 (None, 3) 을 본 뒤       →  W (3, 64),   b (64,)
입력이 (None, 784) 였다면     →  W (784, 64), b (64,)`,
      code: [
        [String.raw`model = keras.Sequential([
    layers.Dense(64, activation="relu"),
    layers.Dense(10, activation="softmax"),
])`, "입력 크기를 어디에도 안 적었다"],
        [String.raw`model.weights`, "→ `[]`  아직 만들 수 없다"],
        [String.raw`model.build(input_shape=(None, 3))`, "'숫자 3개짜리 입력이 온다'고 알려 준다. `None` 은 배치 크기 미정"],
        [String.raw`len(model.weights)`, "→ `4`  W1 (3, 64), b1 (64,), W2 (64, 10), b2 (10,)"],
      ],
      trap: "파이토치는 미루지 않는다. `nn.Linear(3, 64)` 처럼 입력 크기를 직접 적는다.",
    },
    {
      id: "sequential", t: "Sequential = 층을 한 줄로",
      key: "리스트에 층을 순서대로 넣는다. 앞 층의 출력이 ==그대로 다음 층의 입력==이 된다.",
      fig: FLOW([{ t: "(None, 3)", plain: true }, { t: "Dense(64)", s: "relu" }, { t: "(None, 64)", plain: true }, { t: "Dense(10)", s: "softmax" }, { t: "(None, 10)", plain: true }]),
      ex: `
(None, 3)  → Dense(64) →  (None, 64)  → Dense(10) →  (None, 10)`,
      code: [
        [String.raw`model = keras.Sequential([
    layers.Dense(64, activation="relu"),
    layers.Dense(10, activation="softmax")
])`, "대괄호는 파이썬 리스트. 층을 순서대로 나열한다"],
        [String.raw`model = keras.Sequential()`, "같은 모델을 하나씩 붙여 만드는 방법"],
        [String.raw`model.add(keras.Input(shape=(3,)))`, "입력 명세. shape 은 **샘플 하나**의 크기(배치 축은 안 적는다)"],
        [String.raw`model.add(layers.Dense(64, activation="relu"))`, "(None, 3) → (None, 64)"],
        [String.raw`model.add(layers.Dense(10, activation="softmax"))`, "(None, 64) → (None, 10)"],
      ],
      use: [
        ["MNIST 컨브넷", "`Conv2D` · `MaxPooling2D` · `Flatten` · `Dense` 를 한 줄로 쌓는다", "https://github.com/keras-team/keras-io/blob/master/examples/vision/mnist_convnet.py"],
        ["책 4장의 분류 · 회귀", "`Dense` 두세 개를 쌓은 모델은 전부 `Sequential` 이다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter04_classification-and-regression.ipynb"],
        ["전처리 · 증강 묶음", "`RandomFlip` 같은 층 몇 개를 `Sequential` 로 묶어 큰 모델의 부품으로 쓴다"],
      ],
      trap: "갈래가 나뉘거나 입력이 둘이면 Sequential 로는 못 쓴다. 함수형 API 로 간다.",
    },
    {
      id: "summary", t: "summary() 읽기: Output Shape 과 Param #",
      key: "줄마다 층 하나다. `None` 은 ==배치 크기 미정==, Param # 은 ==입력 × 출력 + 출력==(W + b)이다.",
      ex: `
Layer (type)              Output Shape      Param #
my_first_layer (Dense)    (None, 64)            256      # 3 × 64 + 64
my_last_layer (Dense)     (None, 10)            650      # 64 × 10 + 10
Total params: 906                                        # 256 + 650`,
      code: [
        [String.raw`model = keras.Sequential(name="my_example_model")`, ""],
        [String.raw`model.add(keras.Input(shape=(3,)))`, "입력이 숫자 3개"],
        [String.raw`model.add(layers.Dense(64, activation="relu", name="my_first_layer"))`, "`name` 은 표에 찍히는 이름. 안 주면 `dense`, `dense_1` 로 자동"],
        [String.raw`model.add(layers.Dense(10, activation="softmax", name="my_last_layer"))`, ""],
        [String.raw`model.summary()`, "표를 찍는다"],
      ],
      trap: "입력 크기를 모르면 표가 `?` 와 `0 (unbuilt)` 로 비어 나온다. `keras.Input` 을 맨 앞에 두거나 `build` 를 먼저 부른다.",
    },
    {
      id: "functional", t: "함수형 API = 층을 함수처럼 불러 잇는다",
      key: "`Input` 으로 시작해 `x = 층(x)` 로 흘려보내고, ==처음과 끝을 Model 로 묶는다.==",
      fig: FLOW([{ t: "inputs", s: "(None, 3)", hi: true, dash: true }, { t: "Dense(64)" }, { t: "features", s: "(None, 64)", dash: true }, { t: "Dense(10)" }, { t: "outputs", s: "(None, 10)", hi: true, dash: true }]) +
        "<p>점선은 심볼릭 텐서, 실선은 층이다. <code>keras.Model</code> 은 강조한 두 끝을 받아 그 사이의 층을 모은다.</p>",
      ex: `
layers.Dense(64)(inputs)       # 괄호 두 번: 앞은 층을 만들고, 뒤는 그 층을 부른다

inputs    (None, 3)
features  (None, 64)
outputs   (None, 10)           # 숫자는 없다. shape 만 흐른다`,
      code: [
        [String.raw`inputs = keras.Input(shape=(3,), name="my_input")`, "입력 명세(심볼릭 텐서). 진짜 데이터가 아니다 → (None, 3)"],
        [String.raw`features = layers.Dense(64, activation="relu")(inputs)`, "층을 만들고 곧바로 `inputs` 에 적용 → (None, 64)"],
        [String.raw`outputs = layers.Dense(10, activation="softmax")(features)`, "→ (None, 10)"],
        [String.raw`model = keras.Model(inputs=inputs, outputs=outputs)`, "입력에서 출력까지 이어진 층을 모아 모델로"],
        [String.raw`features.shape`, "→ `(None, 64)`"],
      ],
      use: [
        ["잔차 연결", "`layers.add([x, block_output])` 처럼 갈래를 다시 합치는 모델", "https://github.com/keras-team/keras-io/blob/master/guides/functional_api.py"],
        ["특성 추출기", "`keras.Model(inputs=vgg19.input, outputs=features_list)` 로 중간 출력을 꺼낸다", "https://github.com/keras-team/keras-io/blob/master/guides/functional_api.py"],
        ["`keras.applications`", "사전 훈련 모델이 함수형이라 `model.layers` 와 층의 `output` 을 볼 수 있다"],
      ],
      trap: "이 코드는 계산을 하지 않는다. '이 층 다음에 저 층'이라는 연결만 기록한다.",
    },
    {
      id: "multi-io", t: "입력 여럿 · 출력 여럿 = 리스트로 묶는다",
      key: "입력들은 `Concatenate` 로 ==옆으로 이어 붙이고==, 같은 특성에서 ==출력 층을 두 개== 뽑는다.",
      fig: c_multiIO(),
      ex: `
10000 + 10000 + 100 = 20100          # Concatenate 뒤의 마지막 축
Dense(64) 의 Param # = 20100 × 64 + 64 = 1,286,464`,
      code: [
        [String.raw`title = keras.Input(shape=(10000,), name="title")`, "입력 1: 제목(멀티-핫)"],
        [String.raw`text_body = keras.Input(shape=(10000,), name="text_body")`, "입력 2: 본문"],
        [String.raw`tags = keras.Input(shape=(100,), name="tags")`, "입력 3: 태그"],
        [String.raw`features = layers.Concatenate()([title, text_body, tags])`, "리스트로 받은 텐서를 마지막 축으로 이어 붙인다 → (None, 20100)"],
        [String.raw`features = layers.Dense(64, activation="relu")(features)`, "→ (None, 64)"],
        [String.raw`priority = layers.Dense(1, activation="sigmoid", name="priority")(features)`, "출력 1: 우선순위 0~1 → (None, 1)"],
        [String.raw`department = layers.Dense(
    4, activation="softmax", name="department")(features)`, "출력 2: 부서 4개의 확률 → (None, 4). 같은 `features` 에서 갈라진다"],
        [String.raw`model = keras.Model(inputs=[title, text_body, tags],
                    outputs=[priority, department])`, "입력 3개, 출력 2개를 리스트로"],
      ],
      use: [
        ["책 7장 고객 문의 모델", "입력 3개와 출력 2개를 리스트로 묶은 이 모듈의 코드", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter07_deep-dive-keras.ipynb"],
        ["keras-io 함수형 가이드", "같은 문제를 `Embedding` · `LSTM` 으로 풀고 출력마다 손실과 `loss_weights` 를 준다", "https://github.com/keras-team/keras-io/blob/master/guides/functional_api.py"],
      ],
      trap: "출력이 둘이면 손실도 둘이다. `loss=[\"mean_squared_error\", \"sparse_categorical_crossentropy\"]` 처럼 출력 순서대로 준다.",
    },
    {
      id: "class-syntax", t: "class 읽는 법: __init__ 은 만들 때, self 는 나 자신",
      key: "`class` 는 틀이다. `__init__` 은 ==객체를 만들 때 한 번== 실행되고, `self.이름` 에 넣은 값은 그 객체가 계속 들고 다닌다.",
      ex: `
c = Counter(10)   →  c.n 은 10
c.add(5)          →  15
c.add(5)          →  20             # self.n 을 기억하고 있다`,
      code: [
        [String.raw`class Counter:`, "틀의 이름"],
        [String.raw`    def __init__(self, start):`, "`Counter(10)` 하면 실행. `self` 는 자동으로 들어온다"],
        [String.raw`        self.n = start`, "객체에 `n` 이라는 칸을 만들어 10 을 넣는다"],
        [String.raw`    def add(self, k):`, "객체가 할 수 있는 일(메서드)"],
        [String.raw`        self.n = self.n + k`, "들고 있던 값을 고친다"],
        [String.raw`        return self.n`, ""],
        [String.raw`c = Counter(10)`, "틀로 객체 하나를 찍어 낸다"],
        [String.raw`c.add(5)`, "→ `15`. `self` 자리는 비워 두고 부른다"],
      ],
      trap: "정의에는 `self` 가 있지만 부를 때는 안 적는다: `def add(self, k)` → `c.add(5)`.",
    },
    {
      id: "layer-class", t: "층을 class 로 쓰면: __init__ · build · call",
      key: "==`__init__` 은 설정 저장, `build` 는 가중치 생성, `call` 은 계산==이다. 소스코드의 층은 거의 이 세 칸이다.",
      fig: FLOW([{ t: "__init__", s: "만들 때 1번 · 설정 저장" }, { t: "build", s: "첫 호출 때 1번 · 가중치 생성", hi: true, a: "layer(x)" }, { t: "call", s: "부를 때마다 · 계산" }]),
      ex: `
layer = SimpleDense(32)     →  __init__     # 유닛 수만 기억
y = layer(x)                →  build → call  # x 가 (None, 784) 면 W 는 (784, 32)
y.shape                     →  (None, 32)`,
      code: [
        [String.raw`class SimpleDense(keras.Layer):`, "괄호 안이 부모. `keras.Layer` 의 기능을 물려받는다(상속)"],
        [String.raw`    def __init__(self, units, activation=None):`, "`SimpleDense(32)` 하면 실행. `=None` 은 안 줬을 때의 기본값"],
        [String.raw`        super().__init__()`, "부모(`keras.Layer`)의 `__init__` 을 먼저 실행. 빼먹으면 오류"],
        [String.raw`        self.units = units`, "받은 값을 객체에 적어 둔다. 다른 메서드에서 `self.units` 로 꺼낸다"],
        [String.raw`        self.activation = activation`, ""],
        [String.raw`    def build(self, input_shape):`, "첫 입력이 올 때 케라스가 한 번 부른다. 예: `(None, 784)`"],
        [String.raw`        batch_dim, input_dim = input_shape`, "튜플 풀기 → `None`, `784`"],
        [String.raw`        self.W = self.add_weight(
            shape=(input_dim, self.units), initializer="random_normal")`, "가중치 (784, 32) 를 만든다. `add_weight` 는 부모가 물려준 메서드"],
        [String.raw`        self.b = self.add_weight(shape=(self.units,), initializer="zeros")`, "(32,)"],
        [String.raw`    def call(self, inputs):`, "`layer(x)` 하면 실행되는 계산"],
        [String.raw`        y = keras.ops.matmul(inputs, self.W) + self.b`, "(None, 784) @ (784, 32) + (32,) → (None, 32)"],
        [String.raw`        if self.activation is not None:
            y = self.activation(y)`, "활성화 함수를 받았으면 적용한다"],
        [String.raw`        return y`, ""],
      ],
      use: [
        ["책 3장 `SimpleDense`", "이 층 네 개를 `Sequential` 에 쌓아 `Dense` 처럼 쓴다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter03_introduction-to-ml-frameworks.ipynb"],
        ["keras-io 서브클래싱 가이드", "`__init__` 에서 만들던 가중치를 `build` 로 옮겨 입력 크기를 안 적게 한다", "https://github.com/keras-team/keras-io/blob/master/guides/making_new_layers_and_models_via_subclassing.py"],
      ],
      trap: "`super().__init__()` 을 빼먹으면 부모가 준비되지 않아 오류가 난다.",
    },
    {
      id: "subclass", t: "서브클래싱 = __init__ 에서 만들고 call 에서 잇는다",
      key: "`keras.Model` 을 상속해 ==층은 __init__ 에서 한 번 만들고==, `call` 에서 순서대로 부른다. `call` 안은 평범한 파이썬이다.",
      ex: `
model = CustomerTicketModel(num_departments=4)   →  __init__ 실행. 층 4개 생성
priority, department = model(data)               →  call(data) 실행
                                                    (None, 1) 과 (None, 4)
model.fit(...)                                   →  배치마다 call`,
      code: [
        [String.raw`class CustomerTicketModel(keras.Model):`, "`keras.Model` 을 상속 → `fit` · `predict` 를 물려받는다"],
        [String.raw`    def __init__(self, num_departments):`, ""],
        [String.raw`        super().__init__()`, "부모의 준비 작업 먼저"],
        [String.raw`        self.concat_layer = layers.Concatenate()`, "층을 만들어 `self` 에 달아 둔다. 아직 잇지 않는다"],
        [String.raw`        self.mixing_layer = layers.Dense(64, activation="relu")`, ""],
        [String.raw`        self.priority_scorer = layers.Dense(1, activation="sigmoid")`, ""],
        [String.raw`        self.department_classifier = layers.Dense(
            num_departments, activation="softmax")`, "인자로 받은 4 가 출력 유닛 수가 된다"],
        [String.raw`    def call(self, inputs):`, "`model(data)` 하면 실행. 여기서 층을 잇는다"],
        [String.raw`        features = self.concat_layer(
            [inputs["title"], inputs["text_body"], inputs["tags"]])`, "`inputs` 는 딕셔너리. 키로 꺼내 이어 붙인다 → (None, 20100)"],
        [String.raw`        features = self.mixing_layer(features)`, "→ (None, 64)"],
        [String.raw`        priority = self.priority_scorer(features)`, "→ (None, 1)"],
        [String.raw`        department = self.department_classifier(features)`, "→ (None, 4)"],
        [String.raw`        return priority, department`, "쉼표로 둘을 돌려주면 튜플이 된다"],
      ],
      trap: "`call` 안에서 층을 만들면 부를 때마다 새 가중치가 생겨 아무것도 못 배운다.",
    },
    {
      id: "mix", t: "세 방식은 섞어 쓴다",
      key: "전부 같은 `Layer` · `Model` 이라 서로 끼워 넣을 수 있다. ==서브클래싱한 부품을 함수형으로 조립==하는 조합이 가장 흔하다.",
      ex: `
Classifier(num_classes=10)  →  Dense(10, softmax)
Classifier(num_classes=2)   →  Dense(1, sigmoid)        # if 로 갈린다

(None, 3) → Dense(64) → (None, 64) → Classifier(10) → (None, 10)`,
      code: [
        [String.raw`class Classifier(keras.Model):`, "서브클래싱으로 만든 부품"],
        [String.raw`    def __init__(self, num_classes=2):`, ""],
        [String.raw`        super().__init__()`, ""],
        [String.raw`        if num_classes == 2:
            num_units = 1
            activation = "sigmoid"`, "둘 중 하나면 확률 하나로 충분하다"],
        [String.raw`        else:
            num_units = num_classes
            activation = "softmax"`, "여럿이면 클래스 수만큼"],
        [String.raw`        self.dense = layers.Dense(num_units, activation=activation)`, ""],
        [String.raw`    def call(self, inputs):
        return self.dense(inputs)`, ""],
        [String.raw`inputs = keras.Input(shape=(3,))`, "여기부터 함수형"],
        [String.raw`features = layers.Dense(64, activation="relu")(inputs)`, "→ (None, 64)"],
        [String.raw`outputs = Classifier(num_classes=10)(features)`, "서브클래싱 모델을 층처럼 부른다 → (None, 10)"],
        [String.raw`model = keras.Model(inputs=inputs, outputs=outputs)`, ""],
      ],
      trap: "서브클래싱 모델은 연결이 `call` 코드 안에 숨는다. `summary()` 로 연결을 못 보고 중간 출력도 못 꺼낸다.",
    },
  ],
});

LAB.add({
  id: "compile-fit", g: "keras", name: "compile → fit → evaluate → predict", en: "compile / fit / evaluate / predict",
  one: "학습 방법을 붙이고, 훈련하고, 재고, 쓴다. 어떤 모델이든 이 네 줄이다.",
  needs: ["model", "loss", "optimizer", "train-loop"],
  ctx: {
    key: "`compile` 이 손실 · 옵티마이저 · 지표 칸을 채우고, ==`fit` 이 이 루프 전체를 돌린다.== `evaluate` 와 `predict` 는 루프 밖에서 순전파만 한다.",
    fig: LOOP({ hi: ["fit"], note: { loss: "loss=...", update: "optimizer=...", metrics: "metrics=[...]" } }) +
      "<p>네 메서드를 부르는 순서. 가중치를 고치는 것은 <code>fit</code> 뿐이다.</p>" +
      FLOW([{ t: "compile", s: "손실 · 옵티마이저 · 지표" }, { t: "fit", s: "가중치를 고친다", hi: true }, { t: "evaluate", s: "재기만 한다" }, { t: "predict", s: "예측만 낸다" }]),
  },
  mods: [
    {
      id: "compile", t: "compile = 손실 · 옵티마이저 · 지표를 정한다",
      key: "==손실==은 옵티마이저가 줄이는 숫자, ==옵티마이저==는 가중치를 고치는 방법, ==지표==는 사람이 보는 숫자다.",
      fig: LOOP({ hi: ["loss", "update", "metrics"], grad: true, note: { loss: "loss=...", update: "optimizer=...", metrics: "metrics=[...]" } }),
      ex: `
예측 [0.9, 0.2, 0.6]     정답 [1, 0, 0]

loss      →  0.415      # 옵티마이저가 줄인다 (미분 가능)
accuracy  →  0.67       # 사람이 본다. 0.5 기준 [1, 0, 1] → 3개 중 2개 맞음`,
      code: [
        [String.raw`model.compile(optimizer="adam",`, "가중치를 고치는 방법"],
        [String.raw`              loss="binary_crossentropy",`, "줄일 숫자. 출력 하나에 하나"],
        [String.raw`              metrics=["accuracy"])`, "지켜볼 숫자. 여러 개일 수 있어 **리스트**"],
      ],
      use: [
        ["책 4장 IMDB", "`loss=\"binary_crossentropy\"` 와 `metrics=[\"accuracy\"]` 를 문자열로 준다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter04_classification-and-regression.ipynb"],
        ["출력이 둘인 모델", "출력 이름마다 손실을 주고 `loss_weights` 로 섞는다", "https://github.com/keras-team/keras-io/blob/master/guides/functional_api.py"],
        ["사용자 정의 스텝", "손실이 `train_step` 안에 있어 `compile(optimizer=...)` 만 부른다"],
      ],
      trap: "정확도는 가중치를 조금 바꿔도 값이 그대로라 기울기가 0이다. 그래서 손실이 아니라 지표 자리에 둔다.",
    },
    {
      id: "objects", t: "문자열 대신 객체를 넘기면 설정을 바꿀 수 있다",
      key: "문자열은 기본 설정 객체의 줄임말이다. ==학습률을 바꾸려면 객체==로 넘긴다.",
      ex: `
"rmsprop"             →  keras.optimizers.RMSprop()           # 학습률 0.001
"mean_squared_error"  →  keras.losses.MeanSquaredError()

RMSprop(learning_rate=0.1)   # 보폭을 100배로`,
      code: [
        [String.raw`model.compile(optimizer=keras.optimizers.RMSprop(learning_rate=0.1),`, "기본값 0.001 대신 0.1"],
        [String.raw`              loss=keras.losses.MeanSquaredError(),`, "문자열 `mean_squared_error` 와 같은 뜻"],
        [String.raw`              metrics=[keras.metrics.BinaryAccuracy()])`, "0.5 를 기준으로 맞았는지 센다"],
      ],
      use: [
        ["학습률 낮추기", "`keras.optimizers.Adam(3e-4)` 처럼 객체에 숫자를 준다", "https://github.com/keras-team/keras-io/blob/master/examples/vision/image_classification_from_scratch.py"],
        ["로짓을 내는 모델", "마지막 층에 활성화가 없으면 `BinaryCrossentropy(from_logits=True)` 객체가 필요하다", "https://github.com/keras-team/keras-io/blob/master/examples/vision/image_classification_from_scratch.py"],
        ["지표 이름 바꾸기", "`BinaryAccuracy(name=\"acc\")` 로 주면 로그의 키가 `acc` · `val_acc` 가 된다"],
      ],
      trap: "옛 코드의 `lr=0.001` 은 지금의 `learning_rate=0.001` 이다.",
    },
    {
      id: "fit", t: "fit = 배치로 잘라 epochs 번 돈다",
      key: "`batch_size` 개씩 넣으며 가중치를 고치고, 전체를 `epochs` 번 반복한다. 에포크 끝마다 `validation_data` 로 잰다.",
      fig: LOOP({ hi: ["batch", "val"], title: "model.fit(훈련 15000개, batch_size=512, epochs=20, validation_data=...)",
        epochT: "에포크 루프 · 20번 반복", batchT: "배치 루프 · 에포크마다 30번 (15000 ÷ 512 올림)", note: { val: "validation_data 로 잰다 · 갱신 없음" } }),
      ex: `
훈련 샘플 15000개, batch_size=512, epochs=20

15000 ÷ 512 = 29.3  →  한 에포크에 30번 고친다      # 마지막 배치는 152개
30 × 20             →  총 600번`,
      code: [
        [String.raw`history = model.fit(partial_x_train,`, "입력 (15000, 10000)"],
        [String.raw`                    partial_y_train,`, "정답 (15000,)"],
        [String.raw`                    epochs=20,`, "전체 데이터를 20바퀴"],
        [String.raw`                    batch_size=512,`, "한 번에 512개씩"],
        [String.raw`                    validation_data=(x_val, y_val))`, "훈련에 안 쓰는 (입력, 정답) 튜플. 에포크 끝마다 여기서 잰다"],
      ],
      use: [
        ["검증 세트 떼기", "`validation_split=0.2` 는 훈련 데이터의 끝 20% 를 검증에 쓴다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter04_classification-and-regression.ipynb"],
        ["Dataset 을 넘길 때", "배치가 이미 잘려 있어 `batch_size` 를 주지 않고 정답도 따로 안 준다"],
        ["`callbacks=[...]`", "조기 종료 · 체크포인트는 에포크 끝의 검증 값을 보고 움직인다"],
      ],
      trap: "검증 데이터로는 가중치를 고치지 않는다. 재기만 한다.",
    },
    {
      id: "history", t: "history.history = 에포크별 기록 딕셔너리",
      key: "키는 지표 이름, 값은 ==에포크마다 하나씩 쌓인 리스트==다. 검증용은 앞에 `val_` 이 붙는다.",
      fig: PLOT({ x: [0.5, 6.3], y: [0.1, 0.55], w: 500, h: 250, xl: "에포크", xt: [1, 2, 3, 4, 5], yt: [[0.2, "0.2"], [0.3, "0.3"], [0.4, "0.4"], [0.5, "0.5"]],
        fns: [{ f: [[1, 0.40], [2, 0.31], [3, 0.28], [4, 0.27], [5, 0.29]], label: "val_loss", at: 5.15, dy: 4, anchor: "start" },
          { f: [[1, 0.50], [2, 0.33], [3, 0.25], [4, 0.20], [5, 0.16]], label: "loss", at: 5.15, dy: 4, anchor: "start" }],
        pts: [{ x: 4, y: 0.27, label: "최저 0.27 · 4번째", dx: 0, dy: -12, anchor: "middle" }] }),
      ex: `
history.history  →
{"loss":         [0.50, 0.33, 0.25, 0.20, 0.16],      # 계속 내려간다
 "accuracy":     [0.79, 0.89, 0.92, 0.93, 0.95],
 "val_loss":     [0.40, 0.31, 0.28, 0.27, 0.29],      # 4번째가 최저, 그 뒤 오른다
 "val_accuracy": [0.86, 0.88, 0.89, 0.89, 0.88]}      # 숫자는 예시`,
      code: [
        [String.raw`history_dict = history.history`, "`fit` 이 돌려준 객체 안의 딕셔너리"],
        [String.raw`val_loss_values = history_dict["val_loss"]`, "키로 꺼낸다 → 리스트. 길이는 epochs"],
        [String.raw`epochs = range(1, len(val_loss_values) + 1)`, "1 부터 에포크 수까지. `range` 는 끝을 포함하지 않아 +1"],
        [String.raw`np.argmin(val_loss_values) + 1`, "가장 작은 값의 위치(0부터) + 1 → 위 예시면 `4`"],
        [String.raw`plt.plot(epochs, val_loss_values, "b", label="Validation loss")`, "가로 에포크, 세로 검증 손실. `\"b\"` 는 파란 실선"],
      ],
      trap: "`history` 가 아니라 `history.history` 가 딕셔너리다. `history` 는 그걸 담은 객체다.",
    },
    {
      id: "evaluate", t: "evaluate = [손실, 지표] 를 돌려준다",
      key: "테스트 데이터로 한 번 재서 ==[손실, 지표1, 지표2, …]== 리스트를 준다. 지표 순서는 compile 에 적은 순서다.",
      ex: `
metrics=["accuracy"]                  →  [손실, 정확도]            # 길이 2
metrics=["accuracy", top_3_accuracy]  →  [손실, 정확도, top-3]     # 길이 3

IMDB:  results[1]  →  약 0.88`,
      code: [
        [String.raw`results = model.evaluate(x_test, y_test)`, "가중치는 안 고친다. 재기만 한다"],
        [String.raw`test_loss, test_acc = results`, "리스트를 두 변수로 푼다"],
        [String.raw`results[1]`, "지표만 → 책 기준 약 `0.88`"],
        [String.raw`model.evaluate(test_dataset)[1]`, "Dataset 을 넘기면 정답을 따로 안 준다. `[1]` 로 지표만 꺼낸다"],
      ],
      trap: "metrics 를 안 줬으면 리스트가 아니라 손실 숫자 하나만 나온다.",
    },
    {
      id: "predict", t: "predict = 확률을 낸다. 클래스는 argmax 로",
      key: "출력은 ==(샘플 수, 출력 유닛 수)== 의 확률 배열이다. 몇 번 클래스인지는 가장 큰 값의 위치(`argmax`)다.",
      fig: ROW(BARS({ v: [0.1, 0.7, 0.2], labels: ["0번", "1번", "2번"], hi: [1], cap: "샘플 0 · argmax → 1", max: 1 }),
        BARS({ v: [0.8, 0.1, 0.1], labels: ["0번", "1번", "2번"], hi: [0], cap: "샘플 1 · argmax → 0", max: 1 })),
      ex: `
model.predict(x)  →  [[0.1, 0.7, 0.2],         # (2, 3)  샘플 2개 × 클래스 3개
                      [0.8, 0.1, 0.1]]
.argmax(axis=-1)  →  [1, 0]                    # 줄마다 가장 큰 칸의 번호`,
      code: [
        [String.raw`predictions = model.predict(test_images)`, "MNIST 면 (10000, 784) → (10000, 10)"],
        [String.raw`predictions[0]`, "0번 그림의 확률 10개. 합은 1"],
        [String.raw`predictions[0].argmax()`, "가장 큰 확률의 위치 → `7`  (숫자 7 로 예측)"],
        [String.raw`predictions.argmax(axis=-1)`, "모든 그림의 예측 숫자 → (10000,). 기울기가 흐르지 않는 연산이라 추론 · 지표에만 쓴다"],
      ],
      trap: "옛 코드의 `model.predict_classes(x)` 는 없어졌다. `model.predict(x).argmax(axis=-1)` 로 쓴다.",
    },
    {
      id: "call-vs-predict", t: "model(x) 는 한꺼번에, model.predict(x) 는 배치로",
      key: "`model(x)` 는 ==전체를 한 번에== 계산해 텐서를 주고, `predict` 는 ==잘라서 돌린 뒤 넘파이 배열==로 합쳐 준다.",
      ex: `
샘플 10000개

model(x)                          →  한 번에 10000개  # 메모리가 모자랄 수 있다
model.predict(x, batch_size=128)  →  128개씩 79번     # 10000 ÷ 128 = 78.1, 올림`,
      code: [
        [String.raw`predictions = model(new_inputs)`, "한 번에. 백엔드 텐서가 나온다"],
        [String.raw`predictions = model.predict(new_inputs, batch_size=128)`, "128개씩. 넘파이 배열이 나온다"],
        [String.raw`predictions = model(new_inputs, training=False)`, "드롭아웃을 끈 추론 모드. `predict` 는 알아서 이렇게 부른다"],
      ],
      trap: "훈련 루프 안에서는 `model(x)` 를 쓴다. `predict` 가 준 넘파이 배열로는 기울기를 못 구한다.",
    },
    {
      id: "save", t: "저장 = 파일 하나, 불러오기 = 한 줄",
      key: "`.keras` 파일 하나에 ==구조 + 가중치 + compile 설정==이 다 들어간다.",
      ex: `
model.save("model.keras")                         →  파일 1개
served = keras.models.load_model("model.keras")   →  같은 모델

served.predict(x) 와 model.predict(x)             →  같은 값`,
      code: [
        [String.raw`model.save("model.keras")`, "확장자는 `.keras`"],
        [String.raw`served = keras.models.load_model("model.keras")`, "구조를 다시 짤 필요 없다. `keras.saving.load_model` 도 같은 함수"],
        [String.raw`np.allclose(served.predict(x_test), model.predict(x_test))`, "두 배열이 같은가 → `True`"],
        [String.raw`served.evaluate(x_test, y_test)`, "불러온 모델로 곧바로 평가"],
      ],
      use: [
        ["keras-io 저장 가이드", "`save` → `load_model` 뒤 두 모델의 예측이 같은지 확인한다", "https://github.com/keras-team/keras-io/blob/master/guides/serialization_and_saving.py"],
        ["`ModelCheckpoint`", "콜백이 에포크 끝마다 같은 `.keras` 파일을 써서 가장 좋은 모델을 남긴다"],
        ["가중치만 저장", "`model.save_weights(\"x.weights.h5\")`. 구조는 코드로 다시 짜야 한다"],
      ],
      trap: "옛 코드의 `model.save(\"model.h5\")` 는 예전 형식이다. 지금은 `.keras` 를 쓴다.",
    },
  ],
});

LAB.add({
  id: "recipe", g: "keras", name: "문제 유형별 조립법", en: "Classification & regression recipes",
  one: "문제 유형이 정하는 것은 마지막 층과 손실 둘뿐이다.",
  needs: ["compile-fit", "activation", "loss", "dataset"],
  ctx: {
    key: "문제 유형은 ==순전파의 마지막 층==과 ==손실== 두 칸만 바꾼다. 루프의 나머지와 중간층은 그대로다.",
    fig: LOOP({ hi: ["forward", "loss"], note: { forward: "마지막 층이 바뀐다", loss: "짝 손실이 바뀐다" } }) +
      "<p>순전파를 펼치면 바뀌는 곳은 맨 끝이다.</p>" +
      FLOW([{ t: "(batch, 10000)", plain: true }, { t: "Dense", s: "relu" }, { t: "Dense", s: "relu" }, { t: "마지막 층", s: "유닛 수 · 활성화", hi: true }, { t: "손실", s: "마지막 층의 짝", hi: true }]),
  },
  mods: [
    {
      id: "binary", t: "이진 분류 = Dense(1, sigmoid) + binary_crossentropy",
      key: "출력은 ==0~1 사이 숫자 하나==다. 시그모이드가 어떤 값이든 0~1 로 눌러 '긍정일 확률'로 읽게 한다.",
      fig: PLOT({ x: [-6, 6], y: [0, 1], w: 500, h: 240, xt: [-6, -4, -2, 0, 2, 4, 6], yt: [0, 0.5, 1], hl: [{ v: 0.5, label: "0.5 를 넘으면 긍정" }],
        fns: [{ f: x => 1 / (1 + Math.exp(-x)), label: "sigmoid(x)", at: 1.2, dx: 10, dy: 16, anchor: "start" }],
        pts: [{ x: -4, y: 0.02, label: "(−4, 0.02)", dx: 0, dy: -11, anchor: "middle" }, { x: 0, y: 0.5, label: "(0, 0.5)", dx: -9, dy: 16, anchor: "end" }, { x: 4, y: 0.98, label: "(4, 0.98)", dx: 0, dy: 19, anchor: "middle" }] }),
      ex: `
IMDB 영화 리뷰: 긍정 1 / 부정 0

(None, 10000) → Dense(16) → Dense(16) → Dense(1, sigmoid) → (None, 1)

sigmoid(4)   →  0.98      # 긍정
sigmoid(0)   →  0.5
sigmoid(-4)  →  0.02      # 부정`,
      code: [
        [String.raw`model = keras.Sequential([
    layers.Dense(16, activation="relu"),
    layers.Dense(16, activation="relu"),`, "중간층 2개. 16 은 표현 공간의 차원"],
        [String.raw`    layers.Dense(1, activation="sigmoid")
])`, "출력 1개, 0~1 로 누른다 → (None, 1)"],
        [String.raw`model.compile(optimizer="adam",
              loss="binary_crossentropy",
              metrics=["accuracy"])`, "확률 하나를 내는 모델의 짝 손실"],
        [String.raw`model.fit(x_train, y_train, epochs=4, batch_size=512)`, "검증 손실이 4번째 에포크쯤 바닥이라 4 에포크만"],
        [String.raw`results = model.evaluate(x_test, y_test)`, "→ `[손실, 정확도]`  정확도 약 0.88"],
      ],
      use: [
        ["책 4장 IMDB", "이 모듈의 모델. 4 에포크만 훈련해 테스트 세트로 잰다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter04_classification-and-regression.ipynb"],
        ["텍스트 분류", "`Conv1D` 모델도 끝은 `Dense(1, activation=\"sigmoid\")` + `binary_crossentropy`", "https://github.com/keras-team/keras-io/blob/master/examples/nlp/text_classification_from_scratch.py"],
        ["로짓으로 내는 변형", "마지막을 `Dense(1)` 로 두고 `BinaryCrossentropy(from_logits=True)` 를 쓴다", "https://github.com/keras-team/keras-io/blob/master/examples/vision/image_classification_from_scratch.py"],
      ],
      trap: "`x_train` 은 멀티-핫 (25000, 10000), `y_train` 은 0 과 1 이 든 (25000,) 이다.",
    },
    {
      id: "multiclass", t: "다중 분류 = Dense(N, softmax) + categorical_crossentropy",
      key: "출력은 ==클래스 수만큼의 확률, 합이 1==이다. 로이터 뉴스는 토픽이 46개라 `Dense(46)` 이다.",
      fig: ROW(BARS({ v: [2, 1, 0], labels: ["0번", "1번", "2번"], cap: "마지막 층의 점수", dec: 0, max: 2.6 }), "softmax →",
        BARS({ v: [0.67, 0.24, 0.09], labels: ["0번", "1번", "2번"], hi: [0], cap: "확률 · 합 1", max: 1 })),
      ex: `
(None, 10000) → Dense(64) → Dense(64) → Dense(46, softmax) → (None, 46)

softmax([2, 1, 0])  →  [0.67, 0.24, 0.09]      # 합 = 1`,
      code: [
        [String.raw`model = keras.Sequential([
    layers.Dense(64, activation="relu"),
    layers.Dense(64, activation="relu"),`, "중간층을 16 → 64 로 넓혔다"],
        [String.raw`    layers.Dense(46, activation="softmax")
])`, "토픽 46개의 확률 → (None, 46)"],
        [String.raw`model.compile(optimizer="adam",
              loss="categorical_crossentropy",
              metrics=["accuracy"])`, "레이블이 원-핫 (N, 46) 일 때의 손실"],
        [String.raw`model.fit(x_train, y_train, epochs=9, batch_size=512)`, ""],
        [String.raw`results = model.evaluate(x_test, y_test)`, "정확도 약 0.80. 레이블을 섞어 맞혀 본 무작위 기준은 약 0.19"],
      ],
      use: [
        ["책 4장 로이터", "이 모듈의 모델. 레이블을 섞어 잰 무작위 기준과 비교한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter04_classification-and-regression.ipynb"],
        ["MNIST 컨브넷", "`to_categorical` 로 원-핫을 만들어 `categorical_crossentropy` 에 준다", "https://github.com/keras-team/keras-io/blob/master/examples/vision/mnist_convnet.py"],
        ["정수 레이블", "원-핫으로 안 바꾸고 `sparse_categorical_crossentropy` 를 쓴다. 클래스가 많을수록 메모리를 아낀다"],
      ],
      trap: "레이블이 원-핫이면 `categorical_crossentropy`, 정수 그대로면 `sparse_categorical_crossentropy` 다.",
    },
    {
      id: "bottleneck", t: "중간층이 출력보다 작으면 정보 병목",
      key: "층은 ==앞 층이 넘겨준 숫자만== 쓸 수 있다. 46개를 가를 정보를 4칸에 밀어 넣으면 사라지고, 뒤 층이 복구하지 못한다.",
      fig: ROW(c_units([64, 64, 46], { cap: "정상" }), "vs", c_units([64, 4, 46], { hi: 1, cap: "병목 · 4칸으로 46가지를 가른다" })),
      ex: `
64 → 64 → 46      # 정상
64 →  4 → 46      # 병목: 숫자 4개로 46가지를 갈라야 한다 → 검증 정확도가 크게 떨어진다`,
      code: [
        [String.raw`model = keras.Sequential([
    layers.Dense(64, activation="relu"),`, "(None, 10000) → (None, 64)"],
        [String.raw`    layers.Dense(4, activation="relu"),`, "(None, 64) → (None, 4). 여기서 정보가 잘린다"],
        [String.raw`    layers.Dense(46, activation="softmax")
])`, "(None, 4) → (None, 46). 4칸에서 확률 46개를 만들어야 한다"],
      ],
      trap: "IMDB 는 16, 로이터는 64 를 쓴 이유다. 클래스가 많으면 중간층도 넓힌다.",
    },
    {
      id: "regression", t: "스칼라 회귀 = Dense(1) 활성화 없음 + mse",
      key: "출력은 ==범위 제한 없는 숫자 하나==다. 마지막 층에 활성화를 붙이지 않는다. 손실은 mse, 지표는 mae.",
      ex: `
정답 [2, 4]    예측 [3, 2]    오차 [1, -2]

mse = (1² + (-2)²) ÷ 2  →  2.5      # 손실: 제곱의 평균
mae = (|1| + |-2|) ÷ 2  →  1.5      # 지표: 평균 1.5 만큼 틀린다 (타깃과 같은 단위)`,
      code: [
        [String.raw`def get_model():`, "모델을 새로 만들어 돌려주는 함수. 여러 번 새로 만들 때 쓴다"],
        [String.raw`    model = keras.Sequential([
        layers.Dense(64, activation="relu"),
        layers.Dense(64, activation="relu"),`, "캘리포니아 주택: 입력 (None, 8)"],
        [String.raw`        layers.Dense(1)
    ])`, "활성화 없음 → 어떤 값이든 낼 수 있다. (None, 64) → (None, 1)"],
        [String.raw`    model.compile(optimizer="adam",
                  loss="mean_squared_error",
                  metrics=["mean_absolute_error"])`, "손실 mse, 지표 mae"],
        [String.raw`    return model`, ""],
        [String.raw`model = get_model()`, ""],
        [String.raw`model.fit(x_train, y_train, epochs=130, batch_size=16, verbose=0)`, "훈련 샘플 480개. `verbose=0` 은 진행 출력 끔"],
      ],
      use: [
        ["책 4장 주택 가격", "K-겹 검증으로 에포크 수를 고른 뒤 전체 훈련 데이터로 다시 훈련한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter04_classification-and-regression.ipynb"],
        ["시계열 예측", "`LSTM` 뒤에 `Dense(1)` 을 두고 `loss=\"mse\"` 로 다음 기온을 맞힌다", "https://github.com/keras-team/keras-io/blob/master/examples/timeseries/timeseries_weather_forecasting.py"],
        ["타깃 정규화", "출력에 범위 제한이 없어도 타깃을 작은 값으로 맞추면 훈련이 안정된다"],
      ],
      trap: "마지막에 sigmoid 를 붙이면 0~1 밖의 값을 영영 못 낸다.",
    },
    {
      id: "table", t: "한눈에: 마지막 층과 손실만 바뀐다",
      key: "문제 유형을 알면 ==출력 유닛 · 마지막 활성화 · 손실==이 정해진다. 중간층은 셋 다 `Dense` + `relu` 다.",
      fig: `
<table>
  <tr><th>문제</th><th>출력 유닛</th><th>마지막 활성화</th><th>손실</th><th>지표</th></tr>
  <tr><td>이진 분류 (IMDB)</td><td>1</td><td><code>sigmoid</code></td><td><code>binary_crossentropy</code></td><td><code>accuracy</code></td></tr>
  <tr><td>다중 분류 (로이터)</td><td>46 = 클래스 수</td><td><code>softmax</code></td><td><code>categorical_crossentropy</code></td><td><code>accuracy</code></td></tr>
  <tr><td>스칼라 회귀 (주택)</td><td>1</td><td>없음</td><td><code>mean_squared_error</code></td><td><code>mean_absolute_error</code></td></tr>
</table>`,
      code: [
        [String.raw`layers.Dense(1, activation="sigmoid")`, "이진 분류 → 확률 하나"],
        [String.raw`layers.Dense(46, activation="softmax")`, "다중 분류 → 확률 46개, 합 1"],
        [String.raw`layers.Dense(1)`, "회귀 → 숫자 하나, 범위 제한 없음"],
      ],
      trap: "한 샘플에 정답이 여러 개(다중 레이블)면 `Dense(N, activation=\"sigmoid\")` + `binary_crossentropy` 다.",
    },
    {
      id: "read-pred", t: "예측값 읽기: 확률 · 번호 · 그냥 숫자",
      key: "`predict` 호출은 같아도 ==마지막 층에 따라 읽는 법이 다르다.==",
      ex: `
이진   [[0.98], [0.03]]           →  0.5 를 넘으면 긍정:  긍정, 부정
다중   [0.01, 0.02, 0.90, ...]    →  argmax 는 2:  2번 토픽         # 46칸, 합 1
회귀   [[2.5], [1.1]]             →  그대로 가격                    # 타깃과 같은 단위`,
      code: [
        [String.raw`predictions = model.predict(x_test)`, "어느 문제든 호출은 같다"],
        [String.raw`predictions[0].shape          # 다중: (46,)`, "0번 기사의 토픽별 확률 46개"],
        [String.raw`np.sum(predictions[0])        # 다중: 1.0`, "softmax 라서 합이 1"],
        [String.raw`np.argmax(predictions[0])     # 다중: 토픽 번호`, "가장 큰 확률의 위치"],
        [String.raw`predictions[0] > 0.5          # 이진: [ True]`, "sigmoid 출력 0.98 이 0.5 를 넘는가 → 긍정"],
        [String.raw`predictions[0]                # 회귀: [2.5]`, "변환 없이 그대로 읽는다"],
      ],
      trap: "이진 분류와 회귀의 출력 shape 는 (N,) 이 아니라 (N, 1) 이다. 값 하나도 대괄호에 싸여 나온다.",
    },
  ],
});

LAB.add({
  id: "callback", g: "keras", name: "콜백", en: "Callbacks",
  one: "훈련 도중 정해진 시점마다 불려서 멈추고, 저장하고, 기록하는 객체.",
  needs: ["compile-fit"],
  ctx: {
    key: "`fit` 이 루프의 ==정해진 지점마다== 콜백의 메서드를 부른다. 가장 많이 쓰는 지점은 검증이 끝난 직후의 `on_epoch_end` 다.",
    fig: LOOP({ hi: ["cb"], hooks: true }),
  },
  mods: [
    {
      id: "what", t: "콜백 = fit 이 정해진 시점마다 부르는 객체",
      key: "콜백 객체들을 ==리스트로 묶어 callbacks 인자==에 넘기면, `fit` 이 에포크 · 배치의 시작과 끝마다 그 메서드를 부른다.",
      ex: `
fit 시작
  에포크 0:  배치 · 배치 · 배치  →  [에포크 끝] 콜백들 호출
  에포크 1:  배치 · 배치 · 배치  →  [에포크 끝] 콜백들 호출
  ...
epochs=10  →  에포크 끝 호출 10번`,
      code: [
        [String.raw`callbacks_list = [`, "콜백 객체의 리스트"],
        [String.raw`    keras.callbacks.EarlyStopping(monitor="val_loss", patience=2),`, "나아지지 않으면 멈춘다"],
        [String.raw`    keras.callbacks.ModelCheckpoint(
        filepath="checkpoint_path.keras",
        monitor="val_loss", save_best_only=True),
]`, "가장 좋았던 모델을 파일로 남긴다"],
        [String.raw`model.fit(train_images, train_labels,
          epochs=10,
          callbacks=callbacks_list,`, "여기로 넘긴다"],
        [String.raw`          validation_data=(val_images, val_labels))`, "`val_loss` 를 지켜보려면 검증 데이터가 있어야 한다"],
      ],
      trap: "콜백이 하나여도 리스트로 감싼다: `callbacks=[cb]`.",
    },
    {
      id: "timing", t: "메서드 이름이 곧 불리는 시점이다",
      key: "`on_epoch_end` 는 ==에포크마다 한 번==, `on_train_batch_end` 는 ==배치마다 한 번== 불린다.",
      fig: LOOP({ hi: ["cb"], title: "model.fit(훈련 1000개, batch_size=100, epochs=3, 검증 200개)",
        epochT: "에포크 루프 · 3번 반복", batchT: "배치 루프 · 에포크마다 10번 (1000 ÷ 100)", note: { val: "on_test_batch_end ×6" },
        hooks: { on_train_begin: 1, on_epoch_begin: 3, on_train_batch_begin: 30, on_train_batch_end: 30, on_epoch_end: 3, on_train_end: 1 } }),
      ex: `
훈련 1000개 · 배치 100 · 3 에포크 · 검증 200개

on_train_begin      →  1번
on_epoch_end        →  3번
on_train_batch_end  →  30번       # 1000 ÷ 100 = 10, × 3
on_test_batch_end   →  6번        # 검증: 200 ÷ 100 = 2, × 3
on_train_end        →  1번`,
      code: [
        [String.raw`class MyCallback(keras.callbacks.Callback):`, "필요한 메서드만 골라 쓴다"],
        [String.raw`    def on_train_begin(self, logs): ...`, "훈련 시작 때 한 번. `...` 은 '내용 생략' 자리 표시"],
        [String.raw`    def on_epoch_begin(self, epoch, logs): ...`, "에포크 시작. `epoch` 는 몇 번째인지"],
        [String.raw`    def on_batch_end(self, batch, logs): ...`, "훈련 배치 끝. `on_train_batch_end` 의 다른 이름"],
        [String.raw`    def on_epoch_end(self, epoch, logs): ...`, "에포크 끝. 조기 종료와 체크포인트가 여기서 판단한다"],
        [String.raw`    def on_train_end(self, logs): ...`, "훈련 끝에 한 번"],
      ],
      trap: "`epoch` 와 `batch` 는 0부터 센다. 화면의 `Epoch 1/10` 이 코드에서는 `epoch=0` 이다.",
    },
    {
      id: "early-stopping", t: "EarlyStopping = patience 번 연속 못 깨면 멈춘다",
      key: "`monitor` 로 지켜볼 숫자를 고르고, ==최고 기록을 patience 에포크 연속 못 깨면== 훈련을 멈춘다.",
      fig: PLOT({ x: [0.5, 10.5], y: [0.265, 0.32], w: 560, h: 240, xl: "에포크", yl: "val_loss", xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], yt: [[0.27, "0.27"], [0.28, "0.28"], [0.29, "0.29"], [0.30, "0.30"], [0.31, "0.31"]],
        fns: [{ f: [[1, 0.30], [2, 0.28], [3, 0.29], [4, 0.31]] }], vl: [{ v: 4.5, label: "여기서 멈춤 · 5~10번째는 돌지 않는다" }],
        pts: [{ x: 1, y: 0.30, hi: false }, { x: 2, y: 0.28, label: "최저 0.28", dx: 0, dy: 20, anchor: "middle" },
          { x: 3, y: 0.29, label: "못 깸 · 1", hi: false, dx: 8, dy: 16 }, { x: 4, y: 0.31, label: "못 깸 · 2", hi: false, dx: -10, dy: -4, anchor: "end" }] }),
      ex: `
monitor="val_loss", patience=2

1번째  0.30      # 첫 기록
2번째  0.28      # 최저 갱신 → 카운트 0
3번째  0.29      # 0.28 을 못 깸 → 카운트 1
4번째  0.31      # 못 깸 → 카운트 2 → 멈춘다

epochs=10 이어도 5~10번째는 돌지 않는다`,
      code: [
        [String.raw`keras.callbacks.EarlyStopping(`, ""],
        [String.raw`    monitor="val_loss",`, "지켜볼 숫자. `logs` 딕셔너리의 키 이름"],
        [String.raw`    patience=2,`, "최저 기록을 2 에포크 연속 못 깨면 멈춘다"],
        [String.raw`    restore_best_weights=True,
)`, "멈출 때 가중치를 최저였던 2번째 에포크의 것으로 되돌린다"],
      ],
      trap: "되돌리지 않으면 멈춘 순간의 모델은 최고가 아니다. 위에서는 0.31 짜리가 남는다.",
    },
    {
      id: "checkpoint", t: "ModelCheckpoint = 가장 좋았던 모델을 파일로",
      key: "에포크 끝마다 저장하되, `save_best_only=True` 면 ==monitor 가 최고 기록일 때만== 덮어쓴다.",
      fig: PLOT({ x: [0.5, 4.5], y: [0.265, 0.32], w: 460, h: 230, xl: "에포크", yl: "val_loss", xt: [1, 2, 3, 4], yt: [[0.27, "0.27"], [0.28, "0.28"], [0.29, "0.29"], [0.30, "0.30"], [0.31, "0.31"]],
        fns: [{ f: [[1, 0.30], [2, 0.28], [3, 0.29], [4, 0.31]] }],
        pts: [{ x: 1, y: 0.30, label: "저장", dx: 0, dy: -11, anchor: "middle" }, { x: 2, y: 0.28, label: "저장 · 파일에 남는 모델", dx: 0, dy: 20, anchor: "middle" },
          { x: 3, y: 0.29, label: "건너뜀", hi: false, dx: 8, dy: 16 }, { x: 4, y: 0.31, label: "건너뜀", hi: false, dx: -10, dy: -4, anchor: "end" }] }),
      ex: `
val_loss  0.30  →  저장
          0.28  →  저장 (덮어쓴다)
          0.29  →  건너뜀
          0.31  →  건너뜀

파일에 남은 것  →  2번째 에포크의 모델 (0.28)`,
      code: [
        [String.raw`keras.callbacks.ModelCheckpoint(`, ""],
        [String.raw`    filepath="checkpoint_path.keras",`, "저장할 파일 경로"],
        [String.raw`    monitor="val_loss",`, "이 숫자로 '가장 좋다'를 판단"],
        [String.raw`    save_best_only=True,
)`, "최저일 때만 덮어쓴다"],
        [String.raw`model = keras.models.load_model("checkpoint_path.keras")`, "훈련이 끝난 뒤 가장 좋았던 모델을 불러온다"],
      ],
      trap: "옛 코드는 `filepath` 가 `.h5` 로 끝난다. 케라스 3 은 `.keras` 다.",
    },
    {
      id: "custom", t: "직접 만들기 = Callback 을 상속해 on_… 메서드를 쓴다",
      key: "`keras.callbacks.Callback` 을 상속하고 ==원하는 시점의 메서드만== 쓴다. 그때의 숫자는 `logs` 딕셔너리로 들어온다.",
      ex: `
on_epoch_end(epoch=0, logs)

logs  →  {"loss": 0.31, "accuracy": 0.91,
          "val_loss": 0.28, "val_accuracy": 0.92}       # 숫자는 예시

logs.get("loss")  →  0.31
on_batch_end 의 logs 에는 val_ 이 없다                  # 검증은 에포크 끝에 한다`,
      code: [
        [String.raw`class LossHistory(keras.callbacks.Callback):`, "`Callback` 을 상속"],
        [String.raw`    def on_train_begin(self, logs):
        self.per_batch_losses = []`, "훈련 시작 때 빈 리스트를 만든다"],
        [String.raw`    def on_batch_end(self, batch, logs):
        self.per_batch_losses.append(logs.get("loss"))`, "배치마다 손실을 꺼내 리스트에 붙인다. `.get` 은 키로 꺼내기"],
        [String.raw`    def on_epoch_end(self, epoch, logs):
        plt.clf()`, "에포크 끝. 그림판을 비운다"],
        [String.raw`        plt.plot(range(len(self.per_batch_losses)), self.per_batch_losses,
                 label="Training loss for each batch")`, "가로 0, 1, 2, …  세로 배치별 손실"],
        [String.raw`        plt.savefig(f"plot_at_epoch_{epoch}", dpi=300)`, "f-문자열: `{epoch}` 자리에 값이 들어간다 → `plot_at_epoch_0`"],
        [String.raw`        self.per_batch_losses = []`, "다음 에포크를 위해 비운다"],
      ],
      trap: "콜백 안에서 모델이 필요하면 `self.model` 로 접근한다.",
    },
    {
      id: "tensorboard", t: "TensorBoard = 곡선을 브라우저로 본다",
      key: "손실 · 지표를 ==로그 폴더에 기록==하고, 별도 프로그램 `tensorboard` 가 그 폴더를 읽어 그래프로 보여 준다.",
      fig: FLOW([{ t: "fit", s: "TensorBoard 콜백" }, { t: "로그 폴더", s: "loss · val_loss", hi: true, a: "에포크마다 기록" },
        { t: "tensorboard", s: "별도 프로그램", a: "읽는다" }, { t: "브라우저", s: "곡선", a: "그린다" }]),
      ex: `
fit (10 에포크)               →  로그 폴더에 loss · val_loss 점 10개씩
tensorboard --logdir 로그폴더  →  브라우저에 곡선 2개`,
      code: [
        [String.raw`tensorboard = keras.callbacks.TensorBoard(
    log_dir="/full_path_to_your_log_dir",
)`, "기록을 쌓을 폴더"],
        [String.raw`model.fit(train_images, train_labels,
          epochs=10,
          validation_data=(val_images, val_labels),
          callbacks=[tensorboard])`, "다른 콜백과 똑같이 리스트로 넘긴다"],
        [String.raw`# 터미널에서:  tensorboard --logdir /full_path_to_your_log_dir`, "같은 폴더를 가리켜 실행한다"],
      ],
      trap: "Weights & Biases, MLflow 를 쓰는 코드도 하는 일은 같다. 숫자를 기록해 곡선으로 본다.",
    },
  ],
});

LAB.add({
  id: "custom-train", g: "keras", name: "사용자 정의 훈련", en: "Custom metrics & training loops",
  one: "fit 이 해 주던 일을 직접 쓴다. 지표를 누적하고, 한 스텝을 정의한다.",
  needs: ["compile-fit", "gradient", "train-loop", "framework"],
  ctx: {
    key: "`fit` 이 해 주던 ==배치 루프 안쪽(train_step)==을 직접 쓴다. 루프까지 직접 쓰면 콜백 · history · 진행 막대도 직접 만들어야 한다.",
    fig: LOOP({ hi: ["batch"], batchT: "배치 루프 · 이 안의 train_step 을 직접 쓴다", note: { metrics: "쌓고 · 읽고 · 비움", cb: "직접 쓴 루프에는 없다" } }),
  },
  mods: [
    {
      id: "metric-object", t: "지표 객체 = 쌓고 → 읽고 → 비운다",
      key: "지표는 숫자가 아니라 ==누적 상태를 가진 객체==다. `update_state` 로 쌓고, `result` 로 읽고, `reset_state` 로 비운다.",
      fig: FLOW([{ t: "update_state", s: "0.9 · 0.6 · 0.3 을 쌓는다" }, { t: "result()", s: "→ 0.6", hi: true }, { t: "reset_state()", s: "비운다" }, { t: "result()", s: "→ 0.0" }]),
      ex: `
m = keras.metrics.Mean()

m.update_state(0.9)
m.update_state(0.6)
m.update_state(0.3)
m.result()         →  0.6       # (0.9 + 0.6 + 0.3) ÷ 3
m.reset_state()
m.result()         →  0.0       # 비었다`,
      code: [
        [String.raw`metric = keras.metrics.SparseCategoricalAccuracy()`, "정수 레이블용 정확도"],
        [String.raw`targets = [0, 1, 2]`, "정답 번호 3개"],
        [String.raw`predictions = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]`, "예측 확률. argmax 가 0, 1, 2 → 전부 맞음"],
        [String.raw`metric.update_state(targets, predictions)`, "(정답, 예측) 순서. 맞은 수와 전체 수를 쌓는다"],
        [String.raw`metric.result()`, "→ `1.0`  3개 중 3개"],
        [String.raw`metric.reset_state()`, "0 으로 되돌린다"],
      ],
      use: [
        ["`fit` 진행 막대", "`loss` · `accuracy` 는 그 배치의 값이 아니라 에포크 시작부터 쌓인 평균이다"],
        ["직접 쓴 루프", "에포크 끝에서 `result()` 를 찍고 `reset_state()` 를 부른다", "https://github.com/keras-team/keras-io/blob/master/guides/writing_a_custom_training_loop_in_tensorflow.py"],
        ["정밀도 · 재현율", "`Precision` 은 비율이 아니라 `true_positives` · `false_positives` 개수를 쌓는다"],
      ],
      trap: "`result()` 를 읽어도 비워지지 않는다. `reset_state()` 를 안 부르면 지난 에포크 값이 섞인다.",
    },
    {
      id: "custom-metric", t: "지표 만들기 ①: 합과 개수를 쌓는다",
      key: "배치별 값을 평균 내면 틀린다. ==합과 개수를 따로 쌓아 두고== 마지막에 한 번 나눈다.",
      ex: `
배치 1: 100개 중 90개 맞음   (0.9)
배치 2:  10개 중  5개 맞음   (0.5)

배치 값의 평균   (0.9 + 0.5) ÷ 2  →  0.70      # 틀림
합 ÷ 개수        95 ÷ 110         →  0.86      # 맞음`,
      code: [
        [String.raw`class RootMeanSquaredError(keras.metrics.Metric):`, "`Metric` 을 상속"],
        [String.raw`    def __init__(self, name="rmse", **kwargs):`, "`**kwargs` 는 이름 안 붙인 나머지 키워드 인자를 딕셔너리로 받는다"],
        [String.raw`        super().__init__(name=name, **kwargs)`, "받은 것을 그대로 부모에게 넘긴다"],
        [String.raw`        self.mse_sum = self.add_weight(name="mse_sum", initializer="zeros")`, "제곱 오차의 합을 쌓을 변수. 0 에서 시작"],
        [String.raw`        self.total_samples = self.add_weight(
            name="total_samples", initializer="zeros", dtype="int32")`, "샘플 수를 쌓을 정수 변수"],
        [String.raw`    def update_state(self, y_true, y_pred, sample_weight=None):`, "배치마다 불린다"],
        [String.raw`        y_true = ops.one_hot(y_true, num_classes=ops.shape(y_pred)[1])`, "정수 레이블 → 원-핫. 클래스 수는 예측의 둘째 축에서 읽는다"],
        [String.raw`        mse = ops.sum(ops.square(y_true - y_pred))`, "이 배치의 제곱 오차를 전부 더한 숫자 하나"],
        [String.raw`        self.mse_sum.assign_add(mse)`, "변수에 더한다(`+=`)"],
        [String.raw`        num_samples = ops.shape(y_pred)[0]`, "배치 크기"],
        [String.raw`        self.total_samples.assign_add(num_samples)`, ""],
      ],
      trap: "지표의 변수는 옵티마이저가 고치는 가중치가 아니라서 `update_state` 에서 `assign_add` 로 직접 더한다.",
    },
    {
      id: "metric-result", t: "지표 만들기 ②: result 에서 계산, reset_state 에서 0으로",
      key: "`result()` 는 ==쌓인 합 ÷ 개수==로 최종 숫자를 내고, `reset_state()` 는 변수를 0 으로 되돌린다.",
      ex: `
배치 1: 정답 0 → [1, 0, 0]  예측 [0.8, 0.1, 0.1]  제곱합 0.04 + 0.01 + 0.01 = 0.06
배치 2: 정답 1 → [0, 1, 0]  예측 [0.5, 0.5, 0.0]  제곱합 0.25 + 0.25 + 0    = 0.50

mse_sum 0.56,  total_samples 2
result()  →  sqrt(0.56 ÷ 2)  →  0.53`,
      code: [
        [String.raw`    def result(self):
        return ops.sqrt(
            self.mse_sum / ops.cast(self.total_samples, "float32"))`, "합 ÷ 개수의 제곱근. `cast` 는 dtype 바꾸기(정수 → 실수)"],
        [String.raw`    def reset_state(self):
        self.mse_sum.assign(0.)
        self.total_samples.assign(0)`, "에포크가 바뀔 때 불린다. `assign` 은 값 덮어쓰기"],
        [String.raw`model.compile(optimizer="adam",
              loss="sparse_categorical_crossentropy",
              metrics=["accuracy", RootMeanSquaredError()])`, "객체를 metrics 리스트에 넣는다 → 화면에 `rmse` 로 찍힌다"],
      ],
      trap: "'제곱근의 평균'과 '평균의 제곱근'은 다르다. 그래서 제곱근은 마지막에 한 번만 씌운다.",
    },
    {
      id: "train-step", t: "훈련 한 스텝 = 예측 → 손실 → 기울기 → 고치기",
      key: "`fit` 이 배치마다 하는 일은 이 네 단계다. ==기울기를 구하는 줄만 백엔드마다 다르다.==",
      fig: LOOP({ hi: ["forward", "loss", "backward", "update"], batchT: "배치 루프 · 배치 하나마다 train_step 한 번",
        note: { forward: "① 예측", loss: "② 숫자 하나", backward: "③ 기울기 계산", update: "④ 가중치 갱신" } }),
      ex: `
① 예측     predictions = model(inputs)
② 손실     loss = loss_fn(targets, predictions)
③ 기울기   역전파로 가중치마다 하나씩      # 계산만 한다. 가중치는 그대로
④ 고치기   옵티마이저가 w 를 고친다        # SGD 라면 w − 학습률 × 기울기: 2 − 0.1 × 12  →  0.8`,
      code: [
        [String.raw`import tensorflow as tf`, "텐서플로 판"],
        [String.raw`loss_fn = keras.losses.SparseCategoricalCrossentropy()`, "손실 객체. 함수처럼 부른다"],
        [String.raw`optimizer = keras.optimizers.Adam()`, ""],
        [String.raw`def train_step(inputs, targets):`, "배치 하나를 받는다"],
        [String.raw`    with tf.GradientTape() as tape:`, "블록 안의 계산을 녹화"],
        [String.raw`        predictions = model(inputs, training=True)`, "① 예측"],
        [String.raw`        loss = loss_fn(targets, predictions)`, "② 손실. (정답, 예측) 순서 → 숫자 하나"],
        [String.raw`    gradients = tape.gradient(loss, model.trainable_weights)`, "③ 역전파로 기울기를 구한다. 가중치 리스트와 길이가 같은 리스트"],
        [String.raw`    optimizer.apply(gradients, model.trainable_weights)`, "④ 옵티마이저가 기울기를 받아 가중치를 고친다"],
        [String.raw`    return loss`, ""],
      ],
      use: [
        ["책 7장", "같은 한 스텝을 텐서플로 · 파이토치 · JAX 세 판으로 쓴다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter07_deep-dive-keras.ipynb"],
        ["keras-io 훈련 루프 가이드", "`GradientTape` 안에서 순전파, 밖에서 `optimizer.apply`", "https://github.com/keras-team/keras-io/blob/master/guides/writing_a_custom_training_loop_in_tensorflow.py"],
        ["전이 학습", "얼린 층은 `trainable_weights` 에서 빠져 기울기도 갱신도 받지 않는다", "https://github.com/keras-team/keras-io/blob/master/guides/transfer_learning.py"],
      ],
      trap: "`model.weights` 에는 옵티마이저가 고치지 않는 가중치(배치 정규화의 이동 평균)도 있어서 `model.trainable_weights` 를 넘긴다.",
    },
    {
      id: "training-flag", t: "training=True = 지금은 훈련 중이라는 스위치",
      key: "드롭아웃 같은 층은 ==훈련 때와 추론 때 다르게== 동작한다. 모델을 직접 부를 때는 어느 쪽인지 인자로 알려 줘야 한다.",
      fig: ROW(M([1, 1, 1, 1], { cap: "입력" }), "Dropout(0.5) →", M([2, 0, 2, 0], { cap: "training=True (한 예)", hi: [[0, 1], [0, 3]] }), "·", M([1, 1, 1, 1], { cap: "training=False" })),
      ex: `
Dropout(0.5) 에 [1, 1, 1, 1] 을 넣으면

training=True   →  [2, 0, 2, 0]       # 칸마다 확률 0.5 로 0, 남은 건 2배 (한 예)
training=False  →  [1, 1, 1, 1]       # 그대로 통과`,
      code: [
        [String.raw`predictions = model(inputs, training=True)`, "훈련 루프 안: 드롭아웃 켬"],
        [String.raw`predictions = model(inputs, training=False)`, "평가 · 추론: 드롭아웃 끔"],
        [String.raw`model.fit(...)`, "알아서 `training=True` 로 부른다"],
        [String.raw`model.evaluate(...)`, "알아서 `training=False`"],
        [String.raw`model.predict(...)`, "알아서 `training=False`"],
      ],
      use: [
        ["`BatchNormalization`", "`training=True` 면 배치의 평균 · 분산, `False` 면 쌓아 둔 이동 평균을 쓴다"],
        ["미세 조정", "얼린 기반 모델은 `base_model(inputs, training=False)` 로 불러 추론 모드에 둔다", "https://github.com/keras-team/keras-io/blob/master/guides/transfer_learning.py"],
        ["직접 쓴 검증 스텝", "`model(x, training=False)` 로 부른다", "https://github.com/keras-team/keras-io/blob/master/guides/writing_a_custom_training_loop_in_tensorflow.py"],
      ],
      trap: "빼먹어도 오류가 안 난다. 드롭아웃이 꺼진 채 훈련되어 과대적합만 심해진다.",
    },
    {
      id: "loop", t: "루프 = 에포크 × 배치로 train_step 을 부른다",
      key: "바깥 `for` 가 에포크, 안쪽 `for` 가 배치다. 손실은 `Mean` 지표에 쌓아 ==에포크 평균==으로 읽는다.",
      fig: LOOP({ hi: ["epoch", "batch"], title: "직접 쓴 훈련 루프 · fit 을 부르지 않는다", epochT: "for epoch in range(3) · 시작마다 reset_state()",
        batchT: "for inputs_batch, targets_batch in training_dataset", note: { metrics: "Mean 에 쌓는다", val: "직접 써야 있다", cb: "없다 · fit 이 해 주던 일" } }),
      ex: `
에포크 0:  배치 손실 0.9, 0.6, 0.3            →  평균 0.6
에포크 1:  (비우고)  0.3, 0.2, 0.1            →  평균 0.2      # 안 비우면 0.4`,
      code: [
        [String.raw`loss_tracker = keras.metrics.Mean()`, "평균을 내는 지표 객체"],
        [String.raw`for epoch in range(3):`, "epoch 는 0, 1, 2"],
        [String.raw`    loss_tracker.reset_state()`, "에포크 시작마다 비운다"],
        [String.raw`    for inputs_batch, targets_batch in training_dataset:`, "배치 하나씩. 튜플을 두 변수로 푼다"],
        [String.raw`        loss = train_step(inputs_batch, targets_batch)`, "가중치를 한 번 고치고 손실을 받는다"],
        [String.raw`        loss_tracker.update_state(loss)`, "손실을 쌓는다"],
        [String.raw`    print(f"{epoch}번째 에포크 손실: {loss_tracker.result():.4f}")`, "`:.4f` 는 소수 넷째 자리까지"],
      ],
      trap: "이렇게 쓰면 콜백 · 진행 막대 · `history` 가 없다. 전부 `fit` 이 해 주던 일이다.",
    },
    {
      id: "override", t: "절충안 = fit 은 그대로, train_step 만 바꾼다",
      key: "`keras.Model` 을 상속해 `train_step` 만 다시 쓰면 ==fit 이 배치마다 그 train_step 을 부른다.== 콜백과 진행 막대는 그대로다.",
      fig: LOOP({ hi: ["forward", "loss", "backward", "update", "metrics"], title: "model.fit(x, y, epochs=3) · 루프 · 검증 · 콜백은 fit 그대로",
        epochT: "에포크 루프 · 3번 반복", batchT: "배치 루프 · 에포크마다 10번 · 다시 쓴 train_step 을 부른다", note: { metrics: "{\"loss\": ...} 반환" } }),
      ex: `
model = CustomModel(inputs, outputs)        # 함수형처럼 만든다
model.compile(optimizer="adam")             # 손실은 train_step 안에 있다
model.fit(x, y, epochs=3)                   # 샘플 1000개, 배치 100
  →  배치마다 train_step 호출               # 에포크당 10번, 총 30번
  →  돌려준 {"loss": 0.42} 가 진행 막대 · history · 콜백의 logs 로 간다`,
      code: [
        [String.raw`loss_fn = keras.losses.SparseCategoricalCrossentropy()`, ""],
        [String.raw`loss_tracker = keras.metrics.Mean(name="loss")`, "화면에 `loss` 로 찍힐 평균 지표"],
        [String.raw`class CustomModel(keras.Model):`, "`fit` 은 물려받고 한 스텝만 다시 쓴다"],
        [String.raw`    def train_step(self, data):`, "`fit` 이 배치 하나를 `data` 로 넘긴다"],
        [String.raw`        inputs, targets = data`, "(입력, 정답) 튜플 풀기"],
        [String.raw`        with tf.GradientTape() as tape:
            predictions = self(inputs, training=True)`, "`self` 가 모델이다. `self(x)` 는 `model(x)`"],
        [String.raw`            loss = loss_fn(targets, predictions)`, ""],
        [String.raw`        gradients = tape.gradient(loss, self.trainable_weights)`, ""],
        [String.raw`        self.optimizer.apply(gradients, self.trainable_weights)`, "`compile` 에 넘긴 옵티마이저가 `self.optimizer` 에 있다"],
        [String.raw`        loss_tracker.update_state(loss)`, ""],
        [String.raw`        return {"loss": loss_tracker.result()}`, "딕셔너리로 돌려준다 → 화면의 `loss: 0.42`"],
        [String.raw`    @property
    def metrics(self):`, "`@property` 는 괄호 없이 `model.metrics` 로 읽게 한다"],
        [String.raw`        return [loss_tracker]`, "여기 적은 지표는 `fit` 이 에포크마다 알아서 비운다"],
      ],
      use: [
        ["GAN", "판별자와 생성자를 옵티마이저 둘로 번갈아 갱신한다. `fit` 의 기본 스텝으로는 안 된다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/dcgan_overriding_train_step.py"],
        ["VAE", "재구성 손실 + KL 손실을 스텝 안에서 더하고 `metrics` 로 추적기를 돌려준다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/vae.py"],
        ["keras-io 가이드", "`self.compute_loss` 를 쓰면 `compile` 에 준 손실을 그대로 쓸 수 있다", "https://github.com/keras-team/keras-io/blob/master/guides/custom_train_step_in_tensorflow.py"],
      ],
      trap: "기울기 줄은 백엔드마다 다르다. 위는 텐서플로 판이고 파이토치는 `loss.backward()`, JAX 는 상태 없는 함수로 쓴다.",
    },
    {
      id: "tf-function", t: "@tf.function = 그래프로 컴파일해 빠르게",
      key: "함수 위에 `@tf.function` 을 붙이면 텐서플로가 그 함수를 ==계산 그래프로 컴파일==해 빠르게 돌린다. JAX 는 `@jax.jit` 이다.",
      ex: `
@장식                            def f(x): ...
def f(x): ...       같은 뜻      f = 장식(f)          # 함수를 받아 새 함수로 바꿔 끼운다

스텝 40번  →  컴파일은 첫 호출 1번, 나머지 39번은 컴파일된 것을 재사용`,
      code: [
        [String.raw`@tf.function(jit_compile=True)`, "아래 함수를 그래프로 컴파일. `jit_compile=True` 는 더 강한 최적화"],
        [String.raw`def training_step(inputs, targets, W, b):`, ""],
        [String.raw`    with tf.GradientTape() as tape:
        predictions = model(inputs, W, b)`, "여기서 `model` 은 `W·x + b` 를 계산하는 평범한 함수"],
        [String.raw`        loss = mean_squared_error(predictions, targets)`, ""],
        [String.raw`    grad_loss_wrt_W, grad_loss_wrt_b = tape.gradient(loss, [W, b])`, "변수 2개를 리스트로 주면 기울기도 2개. 튜플 풀기"],
        [String.raw`    W.assign_sub(grad_loss_wrt_W * learning_rate)`, "W 에서 뺀다"],
        [String.raw`    b.assign_sub(grad_loss_wrt_b * learning_rate)`, ""],
        [String.raw`    return loss`, ""],
        [String.raw`for step in range(40):
    loss = training_step(inputs, targets, W, b)`, "부르는 쪽은 달라지지 않는다"],
      ],
      use: [
        ["`fit` · `evaluate`", "텐서플로 백엔드에서는 스텝을 알아서 그래프로 컴파일한다. `run_eagerly=True` 로 끈다"],
        ["직접 쓴 루프", "`train_step` 위에 `@tf.function` 한 줄을 붙여 속도를 되찾는다", "https://github.com/keras-team/keras-io/blob/master/guides/writing_a_custom_training_loop_in_tensorflow.py"],
        ["책 3장", "선형 분류기의 `training_step` 에 `jit_compile=True` 를 붙인 이 모듈의 코드", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter03_introduction-to-ml-frameworks.ipynb"],
      ],
      trap: "컴파일된 함수 안의 `print` 는 매번 실행되지 않는다. 디버깅할 때는 데코레이터를 떼고 돌린다.",
    },
  ],
});
