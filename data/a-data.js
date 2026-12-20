/* 그룹: 데이터 — 텐서 · 텐서 연산 · 데이터 준비 */

LAB.add({
  id: "tensor", g: "data", name: "텐서", en: "Tensor",
  one: "숫자를 담는 다차원 상자. 모델에 들어가고 나오는 건 전부 이것이다.",
  needs: [],
  mods: [
    {
      id: "rank", t: "랭크 = 대괄호가 몇 겹인가",
      key: "랭크 = ==숫자 하나를 짚는 데 필요한 인덱스 개수== = 축 개수 = `ndim`. 표기로는 맨 앞에서 연달아 열리는 `[` 의 개수다.",
      fig: `
<table>
  <tr><th>랭크</th><th>텐서 (겹마다 색이 다르다)</th><th>shape</th><th>숫자 하나 짚기</th><th>선형대수 이름</th></tr>
  <tr><td>0</td><td>${BRK("7")}</td><td><code>()</code></td><td><code>x</code> → 7</td><td>스칼라 a ∈ ℝ</td></tr>
  <tr><td>1</td><td>${BRK("[1, 2, 3]")}</td><td><code>(3,)</code></td><td><code>x[2]</code> → 3</td><td>벡터 v ∈ ℝ³</td></tr>
  <tr><td>2</td><td>${BRK("[[1, 2, 3], [4, 5, 6]]")}</td><td><code>(2, 3)</code></td><td><code>x[1, 2]</code> → 6</td><td>행렬 A ∈ ℝ²ˣ³</td></tr>
  <tr><td>3</td><td>${BRK("[[[1, 2], [3, 4]], [[5, 6], [7, 8]]]")}</td><td><code>(2, 2, 2)</code></td><td><code>x[1, 0, 1]</code> → 6</td><td>2×2 행렬 2장을 쌓음</td></tr>
  <tr><td>4</td><td>${BRK("[[[[1, 2], [3, 4]]], [[[5, 6], [7, 8]]]]")}</td><td><code>(2, 1, 2, 2)</code></td><td><code>x[1, 0, 1, 1]</code> → 8</td><td>랭크 3 텐서 2개를 쌓음</td></tr>
</table>
<p style="margin:10px 0 0">${BRK("[")} 빨강 = 0번 축 · ${BRK("[[")} 파랑 = 1번 축 · ${BRK("[[[")} 초록 = 2번 축 · ${BRK("[[[[")} 보라 = 3번 축. 인덱스는 바깥 겹부터 하나씩 벗긴다.</p>`,
      code: [
        [String.raw`import numpy as np`, "숫자 배열 도구. 관례로 `np` 라고 부른다"],
        [String.raw`x = np.array([[1, 2, 3], [4, 5, 6]])`, "파이썬 리스트 → 텐서"],
        [String.raw`x.ndim`, "→ `2`  맨 앞에 `[` 가 2개"],
        [String.raw`x[1, 2]`, "→ `6`  인덱스 2개로 숫자 하나에 닿는다"],
        [String.raw`x[1]`, "→ `[4 5 6]`  인덱스 1개면 겹이 하나만 벗겨져 아직 벡터"],
        [String.raw`np.array(7).ndim`, "→ `0`  인덱스 없이도 이미 숫자 하나"],
      ],
      trap: "`[1, 2, 3]` 은 선형대수로는 3차원 벡터(ℝ³)지만 랭크는 1이다. '3차원'이 축 개수인지 축 길이인지 먼저 가린다.",
    },
    {
      id: "shape", t: "shape = 겹마다 몇 칸인가",
      key: "`shape[k]` = ==k번 축 인덱스가 가질 수 있는 값의 개수==(0 ~ shape[k]−1). 바깥 겹이 0번 축이다.",
      ex: `
[[5, 78, 2],
 [6, 79, 3]]      →  shape (2, 3)

바깥 겹: 묶음 2개     # 첫 숫자 2
안쪽 겹: 숫자 3개     # 둘째 숫자 3
전체 칸 수 = 2 × 3 = 6`,
      fig: ROW(M([[5, 78, 2], [6, 79, 3]], { cap: "shape (2, 3)" }), " ", M([12, 3, 6], { cap: "shape (3,)", cls: "b" }), " ", M([[1], [2], [3]], { cap: "shape (3, 1)", cls: "c" })),
      code: [
        [String.raw`x = np.array([[5, 78, 2], [6, 79, 3]])`, ""],
        [String.raw`x.shape`, "→ `(2, 3)`"],
        [String.raw`x.size`, "→ `6`  전체 칸 수 = shape 를 전부 곱한 값"],
        [String.raw`np.array([12, 3, 6]).shape`, "→ `(3,)`  원소 1개짜리 튜플은 쉼표가 붙는다"],
      ],
      trap: "`(3,)` 과 `(3, 1)` 은 다르다. 앞은 1겹, 뒤는 2겹이다.",
    },
    {
      id: "image-shape", t: "(256, 256, 3) = 256×256 판 3장",
      key: "컬러 이미지 한 장은 ==256×256 숫자판 3장(R · G · B)==이 겹친 것이다.",
      fig: `
<svg viewBox="0 0 620 210" width="620" role="img" aria-label="256×256 판 3장이 겹쳐 이미지 한 장이 된다">
  <g stroke="currentColor" stroke-width="2">
    <rect x="130" y="20" width="150" height="130" fill="#bcd6f5"/>
    <rect x="100" y="40" width="150" height="130" fill="#bfe6c8"/>
    <rect x="70" y="60" width="150" height="130" fill="#f6c1b7"/>
  </g>
  <g font-size="15" font-weight="700" fill="currentColor">
    <text x="82" y="82">R 판</text><text x="226" y="58" font-size="13">G</text><text x="256" y="38" font-size="13">B</text>
    <text x="145" y="206" text-anchor="middle" font-size="13">가로 256칸</text>
    <text x="52" y="130" text-anchor="middle" font-size="13" transform="rotate(-90 52 130)">세로 256칸</text>
  </g>
  <g font-size="16" fill="currentColor">
    <text x="330" y="62" font-family="monospace" font-weight="700" font-size="22">(256, 256, 3)</text>
    <text x="330" y="96">세로 256 · 가로 256 · 판 3장</text>
    <text x="330" y="126">전체 칸 = 256 × 256 × 3 = 196,608</text>
    <text x="330" y="166" font-weight="700">점 하나의 색 = 같은 자리의 숫자 3개</text>
    <text x="330" y="190" font-family="monospace">img[0, 0]  →  [255, 0, 0]  빨강</text>
  </g>
</svg>`,
      code: [
        [String.raw`img.shape`, "→ `(256, 256, 3)`  (세로, 가로, 채널)"],
        [String.raw`img[0, 0]`, "맨 왼쪽 위 점 → `[255, 0, 0]`  R·G·B 숫자 3개"],
        [String.raw`img[:, :, 0]`, "R 판만 꺼낸다. `:` 는 '그 축 전부' → shape `(256, 256)`"],
        [String.raw`img[..., 0]`, "같은 뜻. `...` 는 '앞 축 전부'"],
      ],
      trap: "흑백이면 판이 1장이다: `(28, 28, 1)` 또는 그냥 `(28, 28)`.",
    },
    {
      id: "dtype", t: "값의 범위는 shape 가 아니라 dtype 이 정한다",
      key: "`shape` 는 ==칸이 몇 개==인지, `dtype` 은 ==칸 하나에 어떤 숫자==가 들어가는지다. 둘은 서로 상관없다.",
      fig: ROW(M([[0, 255], [128, 7]], { cap: "shape (2, 2) · uint8 · 0~255 정수" }), " ", M([[0.0, 1.0], [0.5, 0.03]], { cap: "shape (2, 2) · float32 · 실수", cls: "b" })),
      ex: `
uint8    →  0 ~ 255 정수          # 이미지 원본
int32    →  정수                  # 레이블, 단어 번호
float32  →  실수                  # 모델 입력 · 가중치
bool     →  True / False          # 마스크`,
      code: [
        [String.raw`x = np.array([[0, 255], [128, 7]], dtype="uint8")`, "칸의 종류를 지정해서 만든다"],
        [String.raw`x.dtype`, "→ `uint8`"],
        [String.raw`x = x.astype("float32") / 255`, "실수로 바꾸고 255로 나눈다 → 값이 0~1"],
        [String.raw`x.shape`, "→ `(2, 2)`  값이 바뀌어도 shape 는 그대로"],
      ],
      trap: "`uint8` 에 256을 넣으면 0이 된다(넘침). 계산 전에 `float32` 로 바꾼다.",
    },
    {
      id: "batch-axis", t: "맨 앞 축 = 몇 개 묶었나 (배치)",
      key: "샘플 하나의 shape 앞에 ==개수==가 하나 더 붙는다. 맨 앞 축이 샘플(배치) 축이다.",
      ex: `
그림 1장            (28, 28)
그림 60000장  →  (60000, 28, 28)
그 중 128장   →  (  128, 28, 28)     # 배치 하나

모델은 한 번에 1장이 아니라 배치 하나를 받는다`,
      code: [
        [String.raw`from keras.datasets import mnist`, "손글씨 숫자 데이터"],
        [String.raw`(train_images, train_labels), _ = mnist.load_data()`, "튜플 풀기. `_` 는 '안 쓴다'는 표시"],
        [String.raw`train_images.shape`, "→ `(60000, 28, 28)`  28×28 그림 60000장"],
        [String.raw`batch = train_images[:128]`, "앞에서 128장 → `(128, 28, 28)`"],
        [String.raw`batch = train_images[128:256]`, "그다음 128장. n번째 배치는 `[128*n : 128*(n+1)]`"],
      ],
      trap: "소스코드의 `(None, 28, 28)` 에서 `None` 은 '배치 크기는 아직 모른다'는 뜻이다.",
    },
    {
      id: "real-shapes", t: "shape 를 보면 데이터 종류와 받을 층이 보인다",
      key: "축 하나 = 샘플 안에서 ==순서나 이웃이 뜻을 갖는 방향== 하나. 그 방향이 몇 개냐가 랭크를, 랭크가 받을 층을 정한다.",
      fig: `
<table>
  <tr><th>shape</th><th>데이터</th><th>이 축들이 생기는 조건</th><th>받는 층</th></tr>
  <tr><td><code>(samples, features)</code></td><td>표 · 벡터</td><td>특성 순서를 섞어도 뜻이 같다 → 위치 축이 없다</td><td><code>Dense</code></td></tr>
  <tr><td><code>(samples, timesteps, features)</code></td><td>시계열 · 문장</td><td>순서가 뜻을 바꾼다 → 시간 축 1개<br>한 시점에 숫자가 여러 개 → 특성 축</td><td><code>LSTM</code> · <code>Conv1D</code> · 트랜스포머</td></tr>
  <tr><td><code>(samples, height, width, channels)</code></td><td>이미지</td><td>위아래 · 좌우 이웃이 뜻을 갖는다 → 공간 축 2개<br>한 점에 색이 여러 개 → 채널 축</td><td><code>Conv2D</code></td></tr>
  <tr><td><code>(samples, frames, height, width, channels)</code></td><td>비디오</td><td>이미지 조건 + 장면 순서 → 시간 축 1개 더</td><td><code>Conv3D</code></td></tr>
</table>
<p style="margin:10px 0 0">맨 앞 <code>samples</code> 는 데이터가 아니라 묶음 축이다. 샘플 하나의 랭크 = 위 표의 랭크 − 1.</p>`,
      code: [
        [String.raw`x.shape   # (1000, 8)`, "집 1000채, 집마다 숫자 8개 → 랭크 2"],
        [String.raw`x.shape   # (32, 100, 256)`, "문장 32개 × 단어 100개 × 단어마다 숫자 256개 → 랭크 3"],
        [String.raw`x.shape   # (32, 224, 224, 3)`, "224×224 컬러 이미지 32장 → 랭크 4"],
        [String.raw`x.shape   # (32, 3, 224, 224)`, "같은 이미지를 파이토치 순서로. 채널이 앞에 온다"],
      ],
      trap: "이미지를 `(samples, 784)` 로 펴면 `Dense` 에 들어가지만, 공간 축이 사라져 이웃 정보는 버려진다.",
    },
    {
      id: "sentence-shape", t: "문장이 랭크 3인 이유 = 단어 번호 → 단어 벡터",
      key: "단어 ==순서==가 뜻이라 시간 축이 생기고, 임베딩이 단어 번호 하나를 ==실수 256개 벡터==로 바꿔 특성 축이 하나 더 붙는다.",
      ex: `
"I love you"                  # 문장 1개
→  [12, 7, 33]                # 단어 번호 3개. (3,)
→  [[0.1, ..., 0.4],          # 단어마다 실수 256개
    [0.9, ..., 0.2],
    [0.3, ..., 0.7]]          # (3, 256)

문장 32개를 길이 100으로 맞추면
번호만      →  (32, 100)        # 랭크 2
임베딩 후   →  (32, 100, 256)   # (samples, timesteps, features)`,
      code: [
        [String.raw`from keras import layers`, ""],
        [String.raw`ids = np.array([[12, 7, 33]])`, "문장 1개, 단어 번호 3개 → `(1, 3)`"],
        [String.raw`emb = layers.Embedding(input_dim=10000, output_dim=256)`, "단어 10000종, 단어마다 256칸짜리 벡터 표"],
        [String.raw`emb(ids).shape`, "번호마다 표의 한 줄을 꺼낸다 → `(1, 3, 256)`"],
      ],
      trap: "길이가 다른 문장은 한 텐서에 못 담는다. 패딩(0 채우기)이나 자르기로 `timesteps` 를 맞춰야 랭크 3이 된다.",
    },
    {
      id: "slice", t: "슬라이싱 = 축마다 범위를 고른다",
      key: "쉼표로 축을 나누고, 축마다 `시작:끝` 을 적는다. ==끝은 포함하지 않는다.==",
      ex: `
x = [10, 20, 30, 40, 50]

x[1:3]   →  [20, 30]        # 1번부터 3번 앞까지
x[:2]    →  [10, 20]        # 처음부터
x[-2:]   →  [40, 50]        # 뒤에서 2개
x[0]     →  10              # 하나만 → 겹이 하나 줄어든다`,
      code: [
        [String.raw`x = train_images          # (60000, 28, 28)`, ""],
        [String.raw`x[0]`, "0번 그림 한 장 → `(28, 28)`"],
        [String.raw`x[10:100]`, "10~99번 그림 → `(90, 28, 28)`"],
        [String.raw`x[:, 14:, 14:]`, "모든 그림의 오른쪽 아래 1/4 → `(60000, 14, 14)`"],
        [String.raw`x[:, 7:-7, 7:-7]`, "모든 그림의 가운데 14×14. 음수는 뒤에서부터 센다"],
      ],
    },
  ],
});

LAB.add({
  id: "tensor-ops", g: "data", name: "텐서 연산", en: "Tensor operations",
  one: "텐서를 받아 텐서를 내는 계산. 층이 하는 일은 전부 이 몇 가지의 조합이다.",
  needs: ["tensor"],
  mods: [
    {
      id: "elementwise", t: "원소별 연산 = 같은 자리끼리",
      key: "`+ - * /` 는 ==같은 자리의 숫자끼리== 계산한다. shape 는 그대로다.",
      ex: `
[1, 2, 3] + 1             →  [2, 3, 4]
[1, 2, 3] + [10, 20, 30]  →  [11, 22, 33]
[1, 2, 3] * [10, 20, 30]  →  [10, 40, 90]
[1, 2, 3] ** 2            →  [1, 4, 9]`,
      code: [
        [String.raw`x = np.array([1, 2, 3])`, ""],
        [String.raw`y = np.array([10, 20, 30])`, ""],
        [String.raw`x + y`, "→ `[11 22 33]`"],
        [String.raw`x * y`, "→ `[10 40 90]`  곱셈도 자리끼리. 행렬 곱이 아니다"],
      ],
      trap: "`*` 는 행렬 곱이 아니다. 행렬 곱은 `@` 또는 `np.matmul` 이다.",
    },
    {
      id: "relu", t: "relu = 음수만 0으로",
      key: "칸마다 `max(x, 0)`. 이것도 원소별 연산이다.",
      ex: `
relu([-2, 3, -1, 5])  →  [0, 3, 0, 5]`,
      code: [
        [String.raw`x = np.array([-2., 3., -1., 5.])`, "`-2.` 의 점은 실수(float)라는 표시"],
        [String.raw`np.maximum(x, 0.)`, "칸마다 0과 비교해 큰 쪽 → `[0. 3. 0. 5.]`"],
        [String.raw`keras.ops.relu(x)`, "케라스가 제공하는 같은 연산"],
      ],
    },
    {
      id: "broadcast", t: "브로드캐스팅 = 작은 쪽을 복사해 맞춘다",
      key: "shape 가 다르면 ==작은 텐서를 복사해 큰 쪽에 맞춘 뒤== 자리끼리 계산한다.",
      ex: `
[[1, 2, 3], [4, 5, 6]] + [10, 20, 30]
[[1, 2, 3], [4, 5, 6]] + [[10, 20, 30], [10, 20, 30]]     # 이렇게 된다
  →  [[11, 22, 33], [14, 25, 36]]`,
      fig: ROW(M([[1, 2, 3], [4, 5, 6]], { cap: "(2, 3)" }), "+", M([10, 20, 30], { cap: "(3,)", cls: "b" }), "  →  ", M([[1, 2, 3], [4, 5, 6]]), "+", M([[10, 20, 30], [10, 20, 30]], { cap: "복사해서 (2, 3)", cls: "b", hi: [[1, 0], [1, 1], [1, 2]] }), "=", M([[11, 22, 33], [14, 25, 36]], { cls: "c" })),
      code: [
        [String.raw`X = np.array([[1, 2, 3], [4, 5, 6]])   # (2, 3)`, ""],
        [String.raw`y = np.array([10, 20, 30])             # (3,)`, ""],
        [String.raw`X + y`, "y 가 2줄로 복사된다 → `[[11 22 33] [14 25 36]]`"],
        [String.raw`X + 1`, "숫자 하나는 모든 칸으로 복사된다"],
      ],
      trap: "실제로 메모리에 복사하지는 않는다. 계산 결과만 복사한 것과 같다.",
    },
    {
      id: "broadcast-rule", t: "브로드캐스팅 규칙 = 뒤에서부터 맞춘다",
      key: "shape 를 ==오른쪽 끝부터== 비교한다. 같거나, 한쪽이 1이거나, 없으면 통과.",
      ex: `
(2, 3) + (3,)     →  (2, 3)     # 3 = 3, 앞은 없음 → 복사
(2, 3) + (2, 1)   →  (2, 3)     # 1 → 3으로 복사, 2 = 2
(2, 3) + (2,)     →  오류        # 3 ≠ 2
(64, 3, 32, 10) + (32, 10)  →  (64, 3, 32, 10)`,
      code: [
        [String.raw`X = np.ones((2, 3))`, "1로 채운 (2, 3) 텐서. 괄호가 두 겹인 건 shape 튜플을 넘기기 때문"],
        [String.raw`X + np.array([10, 20])`, "오류: `operands could not be broadcast together`"],
        [String.raw`X + np.array([[10], [20]])`, "(2, 1) 이면 된다. 줄마다 10, 20 이 더해진다"],
      ],
      trap: "`Dense` 의 `W·x + b` 에서 `b` 는 (units,) 인데 배치 전체에 더해진다. 이게 브로드캐스팅이다.",
    },
    {
      id: "dot", t: "점곱 = 곱해서 다 더한다",
      key: "같은 자리끼리 곱한 뒤 ==전부 더해 숫자 하나==로 만든다.",
      ex: `
[1, 2, 3] · [4, 5, 6]
  = 1×4 + 2×5 + 3×6
  = 4 + 10 + 18
  →  32`,
      code: [
        [String.raw`x = np.array([1, 2, 3])`, ""],
        [String.raw`y = np.array([4, 5, 6])`, ""],
        [String.raw`np.dot(x, y)`, "→ `32`"],
        [String.raw`x @ y`, "같은 뜻. `@` 는 점곱·행렬 곱 연산자"],
      ],
      trap: "두 벡터가 닮을수록 점곱이 크다. 어텐션이 이걸 '비슷한 정도'로 쓴다.",
    },
    {
      id: "matmul", t: "행렬 곱 = 줄마다 점곱. (a, b) · (b, c) → (a, c)",
      key: "==안쪽 숫자가 같아야== 곱할 수 있고, 결과는 바깥 숫자 둘이다.",
      fig: ROW(M([[1, 2], [3, 4], [5, 6]], { cap: "(3, 2)", hi: [[0, 0], [0, 1]] }), "@", M([[1, 0, 2, 1], [0, 1, 0, 1]], { cap: "(2, 4)", cls: "b", hi: [[0, 2], [1, 2]] }), "=", M([[1, 2, 2, 3], [3, 4, 6, 7], [5, 6, 10, 11]], { cap: "(3, 4)", cls: "c", hi: [[0, 2]] })),
      ex: `
색칠한 칸: [1, 2] · [2, 0] = 1×2 + 2×0  →  2     # 0번 줄 · 2번 칸
(3, 2) @ (2, 4)  →  (3, 4)                       # 가운데 2가 사라진다`,
      code: [
        [String.raw`x = np.ones((128, 784))`, "입력 배치: 128장, 한 장에 숫자 784개"],
        [String.raw`W = np.ones((784, 512))`, "가중치"],
        [String.raw`(x @ W).shape`, "→ `(128, 512)`  784 가 사라진다"],
      ],
      trap: "`(128, 784) @ (512, 784)` 는 오류다. 안쪽이 784 ≠ 512.",
    },
    {
      id: "reshape", t: "reshape = 순서는 그대로, 줄바꿈만 다시",
      key: "숫자를 한 줄로 늘어놓은 순서는 그대로 두고 ==자르는 위치만 바꾼다.== 전체 칸 수는 같아야 한다.",
      ex: `
[[0, 1],
 [2, 3],          (3, 2)
 [4, 5]]

reshape(6)      →  [0, 1, 2, 3, 4, 5]
reshape(2, 3)   →  [[0, 1, 2], [3, 4, 5]]
reshape(-1, 2)  →  [[0, 1], [2, 3], [4, 5]]     # -1 = 알아서 계산`,
      code: [
        [String.raw`x = train_images                 # (60000, 28, 28)`, ""],
        [String.raw`x = x.reshape((60000, 28 * 28))`, "그림마다 28×28 을 한 줄로 편다 → `(60000, 784)`"],
        [String.raw`x = x.reshape((-1, 28, 28, 1))`, "`-1` 은 나머지로 계산 → `(60000, 28, 28, 1)`"],
      ],
      trap: "`Flatten` 층이 하는 일이 이것이다: 배치 축만 남기고 한 줄로 편다.",
    },
    {
      id: "transpose", t: "전치 = 행과 열을 바꾼다",
      key: "`x[i, j]` 가 `x[j, i]` 자리로 간다. reshape 와 달리 ==숫자 순서가 바뀐다.==",
      fig: ROW(M([[0, 1], [2, 3], [4, 5]], { cap: "(3, 2)" }), "→ .T →", M([[0, 2, 4], [1, 3, 5]], { cap: "(2, 3)", cls: "b" })),
      code: [
        [String.raw`x = np.array([[0, 1], [2, 3], [4, 5]])`, "(3, 2)"],
        [String.raw`x.T`, "→ `[[0 2 4] [1 3 5]]`  (2, 3)"],
        [String.raw`np.transpose(img, (2, 0, 1))`, "축 순서를 직접 지정: (H, W, C) → (C, H, W)"],
      ],
      trap: "`reshape(2, 3)` 은 `[[0,1,2],[3,4,5]]`, `.T` 는 `[[0,2,4],[1,3,5]]`. shape 는 같아도 내용이 다르다.",
    },
    {
      id: "axis", t: "axis = 그 축을 없애는 방향으로 합친다",
      key: "`axis=0` 이면 ==0번 축이 사라진다.== (2, 3) 에서 2가 사라져 (3,) 이 남는다.",
      ex: `
x = [[1, 2, 3],
     [4, 5, 6]]           (2, 3)

x.sum()         →  21             # 전부
x.sum(axis=0)   →  [5, 7, 9]      # 세로로 합침 → (3,)
x.sum(axis=1)   →  [6, 15]        # 가로로 합침 → (2,)
x.sum(axis=-1)  →  [6, 15]        # -1 = 마지막 축`,
      code: [
        [String.raw`probs = np.array([[0.1, 0.7, 0.2], [0.8, 0.1, 0.1]])`, "샘플 2개 × 클래스 3개의 확률"],
        [String.raw`probs.argmax(axis=-1)`, "줄마다 가장 큰 값의 **위치** → `[1 0]`"],
        [String.raw`probs.mean(axis=0)`, "클래스별 평균 → `[0.45 0.4 0.15]`"],
        [String.raw`probs.sum(axis=-1, keepdims=True)`, "`keepdims` 는 사라질 축을 1로 남긴다 → (2, 1)"],
      ],
      trap: "`axis=0` 은 '0번 축 방향으로 계산'이 아니라 '0번 축을 없앤다'로 외운다.",
    },
  ],
});

LAB.add({
  id: "dataset", g: "data", name: "데이터 준비", en: "Preprocessing",
  one: "무엇이든 float 텐서로 바꾸고, 값을 작게 맞추고, 배치로 자른다.",
  needs: ["tensor", "tensor-ops"],
  mods: [
    {
      id: "scale", t: "스케일 = 값을 0~1 로",
      key: "큰 값은 훈련을 흔든다. 255로 나눠 ==0~1 사이 실수==로 만든다.",
      ex: `
[0, 128, 255]  ÷ 255  →  [0.0, 0.5, 1.0]`,
      code: [
        [String.raw`x = train_images.reshape((60000, 28 * 28))`, "(60000, 28, 28) → (60000, 784)"],
        [String.raw`x = x.astype("float32") / 255`, "uint8 → float32, 0~255 → 0~1"],
      ],
    },
    {
      id: "standardize", t: "표준화 = 평균 0, 표준편차 1",
      key: "열마다 단위가 다르면 ==열별로== 평균을 빼고 표준편차로 나눈다.",
      ex: `
방 개수 [2, 4, 6]     평균 4,   표준편차 1.63  →  [-1.22, 0, 1.22]
집값   [100, 300, 500] 평균 300, 표준편차 163   →  [-1.22, 0, 1.22]

단위가 달라도 같은 눈금이 된다`,
      code: [
        [String.raw`mean = x_train.mean(axis=0)`, "열(특성)마다 평균. 0번 축(샘플)이 사라진다"],
        [String.raw`std = x_train.std(axis=0)`, "열마다 표준편차"],
        [String.raw`x_train = (x_train - mean) / std`, "브로드캐스팅으로 모든 줄에 적용"],
        [String.raw`x_test = (x_test - mean) / std`, "테스트에도 **훈련 데이터의** mean, std 를 쓴다"],
      ],
      trap: "테스트 데이터로 mean·std 를 구하면 정답을 미리 본 것이다(정보 누설).",
    },
    {
      id: "multi-hot", t: "멀티-핫 = 있는 번호 자리에 1",
      key: "길이가 제각각인 번호 목록을 ==길이가 같은 0/1 벡터==로 바꾼다.",
      ex: `
단어 번호 [3, 5]  →  [0, 0, 0, 1, 0, 1, 0, 0]     # 사전 크기 8
                              ↑     ↑
                             3번   5번`,
      code: [
        [String.raw`def multi_hot(sequences, num_classes):`, "sequences: 번호 목록 여러 개"],
        [String.raw`    out = np.zeros((len(sequences), num_classes))`, "0으로 채운 (문장 수, 사전 크기) 표"],
        [String.raw`    for i, seq in enumerate(sequences):`, "`enumerate` 는 (순번, 값) 을 같이 준다"],
        [String.raw`        out[i][seq] = 1.0`, "i번 줄에서, seq 에 든 번호 자리를 전부 1로"],
        [String.raw`    return out`, ""],
        [String.raw`x_train = multi_hot(train_data, 10000)`, "→ `(25000, 10000)`"],
      ],
      trap: "순서와 횟수는 버린다. '어떤 단어가 있었나'만 남는다.",
    },
    {
      id: "one-hot", t: "원-핫 = 정답 번호 자리만 1",
      key: "정답 레이블 하나를 ==클래스 수 길이의 벡터==로 바꾼다. 1은 딱 하나다.",
      ex: `
클래스 4개일 때

레이블 2  →  [0, 0, 1, 0]
레이블 0  →  [1, 0, 0, 0]`,
      code: [
        [String.raw`from keras.utils import to_categorical`, ""],
        [String.raw`y = np.array([2, 0])`, "정수 레이블 (2,)"],
        [String.raw`to_categorical(y, num_classes=4)`, "→ `[[0 0 1 0] [1 0 0 0]]`  (2, 4)"],
      ],
      trap: "원-핫이면 손실은 `categorical_crossentropy`, 정수 그대로면 `sparse_categorical_crossentropy`.",
    },
    {
      id: "split", t: "나누기 = 훈련 / 검증 / 테스트",
      key: "훈련으로 배우고, 검증으로 고르고, 테스트는 ==마지막에 한 번만== 본다.",
      ex: `
전체 10000개
[ 훈련 7000 | 검증 1500 | 테스트 1500 ]
    배운다      고른다       마지막 성적`,
      code: [
        [String.raw`x_val = x_train[:1500]`, "앞 1500개를 검증용으로 떼어낸다"],
        [String.raw`y_val = y_train[:1500]`, "레이블도 **같은 위치**를 뗀다"],
        [String.raw`partial_x_train = x_train[1500:]`, "나머지로 훈련"],
        [String.raw`partial_y_train = y_train[1500:]`, ""],
      ],
      trap: "데이터가 클래스 순으로 정렬돼 있으면 떼기 전에 먼저 섞는다.",
    },
    {
      id: "batching", t: "배치 = 조금씩 잘라 먹인다",
      key: "전체를 한 번에 넣지 않고 ==128개씩== 잘라 넣는다. 전체를 한 바퀴 돌면 1 에포크.",
      ex: `
샘플 60000개, 배치 128

60000 ÷ 128  →  469번 가중치를 고친다     # = 1 에포크
5 에포크     →  2345번`,
      code: [
        [String.raw`import math`, ""],
        [String.raw`batch_size = 128`, ""],
        [String.raw`steps = math.ceil(len(x) / batch_size)`, "`ceil` 은 올림. 남는 조각도 배치 하나 → `469`"],
        [String.raw`for i in range(steps):`, "i = 0, 1, …, 468"],
        [String.raw`    batch = x[i * batch_size : (i + 1) * batch_size]`, "i번째 배치를 잘라낸다. 마지막 배치는 더 짧다"],
      ],
    },
    {
      id: "tfdata", t: "Dataset = 배치를 하나씩 내주는 줄",
      key: "데이터가 메모리에 다 안 들어가면 ==배치를 하나씩 꺼내 주는 객체==를 쓴다. `for` 로 돌린다.",
      ex: `
dataset  →  (이미지 32장, 레이블 32개)
         →  (이미지 32장, 레이블 32개)
         →  ...`,
      code: [
        [String.raw`from keras.utils import image_dataset_from_directory`, ""],
        [String.raw`train_ds = image_dataset_from_directory(
    "train/",
    image_size=(180, 180),
    batch_size=32,
)`, "폴더 이름을 레이블로 삼아 이미지를 읽는다. 크기를 맞추고 32장씩 묶는다"],
        [String.raw`for images, labels in train_ds:`, "한 바퀴에 배치 하나. 튜플을 두 변수로 푼다"],
        [String.raw`    print(images.shape, labels.shape)`, "→ `(32, 180, 180, 3) (32,)`"],
        [String.raw`    break`, "첫 배치만 보고 멈춘다"],
      ],
      trap: "`model.fit(train_ds)` 처럼 Dataset 을 넘기면 `batch_size` 와 `y` 를 따로 주지 않는다.",
    },
  ],
});
