/* 그룹: 비전 — 합성곱 · 풀링 · 컨브넷 조립 · 사전 훈련 모델 · 아키텍처 패턴 */

LAB.add({
  id: "conv2d", g: "vision", name: "합성곱 층 (Conv2D)", en: "Conv2D",
  one: "작은 숫자판(필터)을 이미지 위로 밀고 다니며 무늬를 찾는 층.",
  needs: ["tensor", "tensor-ops", "dense", "activation"],
  mods: [
    {
      id: "window", t: "창 하나 = 자리끼리 곱해서 다 더한다",
      key: "필터는 ==작은 숫자판==이다. 입력에 대고 같은 자리끼리 곱해 전부 더하면 숫자 하나가 나온다(점곱).",
      fig: ROW(M([[1, 2, 0, 1], [0, 1, 3, 2], [2, 1, 0, 1], [1, 0, 2, 3]], { cap: "입력 4×4", hi: [[0, 0], [0, 1], [1, 0], [1, 1]] }), "·", M([[1, 0], [0, 1]], { cap: "필터 2×2", cls: "b" }), "=", M([[2, "?", "?"], ["?", "?", "?"], ["?", "?", "?"]], { cap: "출력", cls: "c", hi: [[0, 0]] })),
      ex: `
창 [[1, 2],      필터 [[1, 0],
    [0, 1]]           [0, 1]]

1×1 + 2×0 + 0×0 + 1×1  →  2`,
      code: [
        [String.raw`x = np.array([[1, 2, 0, 1], [0, 1, 3, 2],
              [2, 1, 0, 1], [1, 0, 2, 3]])`, "입력 (4, 4)"],
        [String.raw`k = np.array([[1, 0], [0, 1]])`, "필터 (2, 2). 실제로는 훈련으로 찾는 가중치다"],
        [String.raw`window = x[0:2, 0:2]`, "왼쪽 위 2×2 창 → `[[1 2] [0 1]]`"],
        [String.raw`(window * k).sum()`, "`*` 는 자리끼리 곱, `.sum()` 은 전부 더하기 → `2`"],
      ],
      trap: "필터 숫자는 사람이 정하지 않는다. 필터가 곧 가중치다.",
    },
    {
      id: "slide", t: "창을 한 칸씩 밀면 지도(특성 맵)가 나온다",
      key: "창을 옮길 때마다 숫자 하나. 그 숫자를 ==창이 있던 자리대로== 모은 것이 특성 맵이다.",
      fig: ROW(M([[1, 2, 0, 1], [0, 1, 3, 2], [2, 1, 0, 1], [1, 0, 2, 3]], { cap: "창을 오른쪽으로 한 칸", hi: [[0, 1], [0, 2], [1, 1], [1, 2]] }), "·", M([[1, 0], [0, 1]], { cap: "같은 필터", cls: "b" }), "=", M([[2, 5, 2], [1, 1, 4], [2, 3, 3]], { cap: "특성 맵 3×3", cls: "c", hi: [[0, 1]] })),
      ex: `
색칠한 창: 2×1 + 0×0 + 1×0 + 3×1  →  5     # 출력 0번 줄 1번 칸
창이 설 수 있는 자리: 가로 3곳 × 세로 3곳  →  출력 3×3`,
      code: [
        [String.raw`out = np.zeros((3, 3))`, "결과를 담을 3×3 판"],
        [String.raw`for i in range(3):`, "창의 세로 위치 0, 1, 2"],
        [String.raw`    for j in range(3):`, "창의 가로 위치 0, 1, 2"],
        [String.raw`        out[i, j] = (x[i:i+2, j:j+2] * k).sum()`, "(i, j) 에서 시작하는 2×2 창과 필터의 점곱"],
        [String.raw`out`, "→ `[[2 5 2] [1 1 4] [2 3 3]]`"],
      ],
      trap: "특성 맵의 큰 값 = '이 자리에 그 무늬가 있다'. 색이 아니라 응답이다.",
    },
    {
      id: "out-size", t: "출력 크기 = 입력 - 필터 + 1",
      key: "창이 가장자리 밖으로 못 나가서 줄어든다. `padding=\"same\"` 은 ==0 을 둘러== 크기를 지킨다.",
      fig: ROW(M([[0, 0, 0, 0, 0, 0], [0, 1, 2, 0, 1, 0], [0, 0, 1, 3, 2, 0], [0, 2, 1, 0, 1, 0], [0, 1, 0, 2, 3, 0], [0, 0, 0, 0, 0, 0]], { cap: "4×4 에 0 을 한 줄 둘러 6×6", hi: [[1, 1], [1, 2], [1, 3], [1, 4], [2, 1], [2, 2], [2, 3], [2, 4], [3, 1], [3, 2], [3, 3], [3, 4], [4, 1], [4, 2], [4, 3], [4, 4]] }), "3×3 필터 →", "6 - 3 + 1 = 4 (그대로)"),
      ex: `
 4 - 2 + 1  →   3
28 - 3 + 1  →  26        # 3×3 필터는 한 변이 2 줄어든다
26 - 3 + 1  →  24

padding="same"  :  28  →  28`,
      code: [
        [String.raw`inputs = keras.Input(shape=(28, 28, 1))`, "28×28 흑백 한 장. 배치 축은 적지 않는다"],
        [String.raw`layers.Conv2D(64, 3)(inputs).shape`, "→ `(None, 26, 26, 64)`  28 - 3 + 1 = 26"],
        [String.raw`layers.Conv2D(64, 3, padding="same")(inputs).shape`, "→ `(None, 28, 28, 64)`  0 을 둘러서 그대로"],
        [String.raw`layers.Conv2D(64, 5)(inputs).shape`, "→ `(None, 24, 24, 64)`  28 - 5 + 1 = 24"],
      ],
      trap: "기본값은 `padding=\"valid\"`(패딩 없음)다. 안 적혀 있으면 줄어든다.",
    },
    {
      id: "strides", t: "strides=2 = 두 칸씩 건너뛴다 → 절반",
      key: "`strides` 는 창을 ==몇 칸씩 옮기나==다. 2면 자리를 하나 걸러 계산해서 출력이 절반이 된다.",
      fig: ROW(M([[2, 5, 2], [1, 1, 4], [2, 3, 3]], { cap: "strides=1 → 3×3", cls: "c", hi: [[0, 0], [0, 2], [2, 0], [2, 2]] }), "하나 걸러 →", M([[2, 2], [2, 3]], { cap: "strides=2 → 2×2", cls: "d" })),
      ex: `
출력 = (입력 - 필터) ÷ 보폭 (내림) + 1

(4 - 2) ÷ 2 + 1    →   2
(28 - 3) ÷ 2 + 1   →  13        # 12.5 → 12, +1
padding="same" 이면 입력 ÷ 보폭 (올림):  28 → 14`,
      code: [
        [String.raw`layers.Conv2D(64, 3, strides=2)(inputs).shape`, "→ `(None, 13, 13, 64)`"],
        [String.raw`layers.Conv2D(64, 3, strides=2, padding="same")(inputs).shape`, "→ `(None, 14, 14, 64)`  딱 절반"],
        [String.raw`layers.Conv2D(64, 1, strides=2)(inputs).shape`, "1×1 창을 두 칸씩 → `(None, 14, 14, 64)`  크기만 절반"],
      ],
    },
    {
      id: "filters", t: "필터 개수 = 출력 채널 수",
      key: "필터 하나가 ==지도 한 장==을 만든다. 필터 64개면 지도 64장이 겹쳐 채널 64가 된다.",
      fig: ROW(M([[1, 2, 0, 1], [0, 1, 3, 2], [2, 1, 0, 1], [1, 0, 2, 3]], { cap: "입력 (4, 4, 1)" }), "→") +
        ROW(M([[1, 0], [0, 1]], { cap: "필터 0 ( \\ 무늬)", cls: "b" }), "→", M([[2, 5, 2], [1, 1, 4], [2, 3, 3]], { cap: "지도 0", cls: "c" }), " ", M([[0, 1], [1, 0]], { cap: "필터 1 ( / 무늬)", cls: "b" }), "→", M([[2, 1, 4], [3, 4, 2], [2, 0, 3]], { cap: "지도 1", cls: "c" })),
      ex: `
필터 2개   →  지도 2장   →  출력 (3, 3, 2)
(28, 28, 1)  →  Conv2D(64, 3)  →  (26, 26, 64)     # 26×26 지도 64장`,
      code: [
        [String.raw`inputs = keras.Input(shape=(28, 28, 1))`, ""],
        [String.raw`x = layers.Conv2D(filters=64, kernel_size=3)(inputs)`, "3×3 필터 64개"],
        [String.raw`x.shape`, "→ `(None, 26, 26, 64)`  마지막 64 = 필터 개수"],
        [String.raw`x[..., 0]`, "0번 필터가 만든 지도 한 장 → `(None, 26, 26)`"],
      ],
      trap: "출력의 채널은 색(RGB)이 아니다. '몇 번 필터의 응답인가'다.",
    },
    {
      id: "depth", t: "필터의 깊이 = 입력 채널 수",
      key: "입력이 여러 장이면 필터도 ==같은 장수==다. 장마다 곱해 더한 것을 다시 다 더해 숫자 하나.",
      fig: ROW(M([[1, 2], [0, 1]], { cap: "창 · 채널 0" }), "·", M([[1, 0], [0, 1]], { cap: "필터 · 채널 0", cls: "b" }), "= 2", " ", M([[1, 0], [1, 1]], { cap: "창 · 채널 1" }), "·", M([[0, 1], [1, 0]], { cap: "필터 · 채널 1", cls: "b" }), "= 1", "→ 2 + 1 = 3"),
      ex: `
가중치 shape = (필터 높이, 필터 너비, 입력 채널, 필터 수)
파라미터 수  = 높이 × 너비 × 입력 채널 × 필터 수 + 필터 수(편향)

(3, 3,  1,  64)  →  3×3×1×64   + 64   =     640
(3, 3, 64, 128)  →  3×3×64×128 + 128  =  73,856`,
      code: [
        [String.raw`conv1 = layers.Conv2D(64, 3)`, "층을 변수에 담아 두면 가중치를 들여다볼 수 있다"],
        [String.raw`x = conv1(keras.Input(shape=(28, 28, 1)))`, "입력 채널 1 → `(None, 26, 26, 64)`"],
        [String.raw`conv1.kernel.shape`, "→ `(3, 3, 1, 64)`"],
        [String.raw`conv1.count_params()`, "→ `640`  = 576 + 편향 64"],
        [String.raw`conv2 = layers.Conv2D(128, 3)`, ""],
        [String.raw`x = conv2(x)`, "입력 채널 64 → `(None, 24, 24, 128)`"],
        [String.raw`conv2.count_params()`, "→ `73856`  필터 하나가 3×3×64 덩어리"],
      ],
      trap: "파라미터 수 식에 이미지 크기가 없다. 28×28 이든 1000×1000 이든 같다.",
    },
    {
      id: "vs-dense", t: "Dense 와 차이 = 자리가 달라도 같은 무늬를 찾는다",
      key: "같은 필터를 모든 자리에 쓰므로 무늬가 옮겨 가면 ==응답도 그만큼 옮겨 갈 뿐==이다(이동 불변).",
      fig: ROW(M([[5, 0, 0, 0], [0, 5, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], { cap: "무늬가 왼쪽 위", hi: [[0, 0], [1, 1]] }), "→", M([[10, 0, 0], [0, 5, 0], [0, 0, 0]], { cap: "응답도 왼쪽 위", cls: "c", hi: [[0, 0]] }), " ", M([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 5, 0], [0, 0, 0, 5]], { cap: "무늬가 오른쪽 아래", hi: [[2, 2], [3, 3]] }), "→", M([[0, 0, 0], [0, 5, 0], [0, 0, 10]], { cap: "응답도 오른쪽 아래", cls: "c", hi: [[2, 2]] })),
      ex: `
필터 [[1, 0], [0, 1]] 하나로 두 자리 모두 10 이 나온다

28×28 입력 → 출력 64
Dense(64)      784 × 64 + 64    →  50,240 개     # 자리마다 가중치가 따로
Conv2D(64, 3)  3×3×1×64 + 64    →     640 개     # 필터를 돌려 쓴다`,
      code: [
        [String.raw`layers.Dense(64)`, "784칸 전부에 가중치 하나씩. 전체에 걸친 패턴을 본다"],
        [String.raw`layers.Conv2D(64, 3)`, "3×3 창 안의 패턴만 본다. 같은 가중치를 모든 자리에 쓴다"],
      ],
      trap: "Dense 는 왼쪽 위에서 배운 무늬를 오른쪽 아래에서 다시 배워야 한다.",
    },
    {
      id: "args", t: "Conv2D 한 줄 읽기",
      key: "==필터 몇 개, 창 크기, 활성화== 순서로 읽는다. 뒤의 `(inputs)` 는 만든 층에 텐서를 넣는 호출이다.",
      ex: `
relu 전  [[ 2, -5],        relu 후  [[2, 0],
          [-1,  4]]                  [0, 4]]     # 음수 응답은 버린다

안 적으면:  strides=1 · padding="valid" · use_bias=True`,
      code: [
        [String.raw`x = layers.Conv2D(
    filters=64,
    kernel_size=3,
    activation="relu",
)(inputs)`, "필터 64개 · 3×3 창(`3` 은 `(3, 3)` 의 줄임) · 점곱 뒤 relu"],
        [String.raw`x = layers.Conv2D(64, 3, activation="relu")(inputs)`, "같은 뜻. 앞 두 인자는 이름 없이 자주 쓴다"],
        [String.raw`x = layers.Conv2D(64, 3, padding="same", use_bias=False)(x)`, "크기 유지 · 편향 없음"],
        [String.raw`x = layers.Conv2D(64, 1)(x)`, "1×1 창: 이웃은 안 보고 채널 수만 64 로 바꾼다"],
      ],
      trap: "`Conv2D(64, 3)` 의 64 는 크기가 아니라 필터 개수다.",
    },
  ],
});

LAB.add({
  id: "pooling", g: "vision", name: "풀링", en: "Pooling",
  one: "지도를 구역으로 나눠 구역마다 숫자 하나만 남긴다. 가중치는 없다.",
  needs: ["conv2d"],
  mods: [
    {
      id: "max", t: "MaxPooling2D(2) = 2×2 칸마다 가장 큰 값",
      key: "지도를 ==겹치지 않는 2×2 구역==으로 나누고 구역마다 최댓값 하나만 남긴다.",
      fig: ROW(M([[1, 3, 2, 0], [5, 2, 1, 1], [0, 4, 8, 3], [1, 2, 0, 7]], { cap: "4×4", hi: [[0, 0], [0, 1], [1, 0], [1, 1]] }), "→ max →", M([[5, 2], [4, 8]], { cap: "2×2", cls: "c", hi: [[0, 0]] })),
      ex: `
max(1, 3, 5, 2)  →  5        max(2, 0, 1, 1)  →  2
max(0, 4, 1, 2)  →  4        max(8, 3, 0, 7)  →  8`,
      code: [
        [String.raw`x = layers.MaxPooling2D(pool_size=2)(x)`, "2×2 창, 두 칸씩 이동(보폭 기본값 = 창 크기)"],
        [String.raw`x = layers.MaxPooling2D(2)(x)`, "같은 뜻"],
      ],
    },
    {
      id: "shape", t: "가로·세로만 절반, 채널은 그대로",
      key: "지도 ==한 장씩 따로== 줄인다. 장수(채널)는 안 변하고 파라미터는 0개다.",
      ex: `
(26, 26, 64)   →  (13, 13, 64)
(11, 11, 128)  →  ( 5,  5, 128)     # 11 ÷ 2 = 5.5 → 내림 5
(178, 178, 32) →  (89, 89, 32)      # 파라미터 0개`,
      code: [
        [String.raw`x = layers.Conv2D(64, 3, activation="relu")(inputs)`, "(28, 28, 1) → (26, 26, 64)"],
        [String.raw`x = layers.MaxPooling2D(2)(x)`, "→ (13, 13, 64)"],
        [String.raw`x = layers.Conv2D(128, 3, activation="relu")(x)`, "→ (11, 11, 128)"],
        [String.raw`x = layers.MaxPooling2D(2)(x)`, "→ (5, 5, 128)  남는 한 줄은 버린다"],
      ],
      trap: "홀수면 마지막 줄이 버려진다. 11 → 5.",
    },
    {
      id: "why", t: "왜 줄이나 = 뒤 층의 창이 넓게 보게",
      key: "지도가 절반이 되면 다음 3×3 창은 ==원본의 두 배 넓은 영역==을 덮는다(수용 영역). 계산량도 준다.",
      ex: `
마지막 층의 한 칸이 보는 원본 영역 (28×28 MNIST)

풀링 없이 Conv 3번      3 → 5 → 7          →   7×7     # 숫자의 일부만
Conv-Pool-Conv-Pool-Conv  3 → 4 → 8 → 10 → 18  →  18×18   # 숫자 대부분

마지막 지도 크기: (22, 22, 256) = 123,904 칸  vs  (3, 3, 256) = 2,304 칸`,
      code: [
        [String.raw`x = layers.Conv2D(64, 3, activation="relu")(inputs)`, "풀링 없는 모델. → (26, 26, 64)"],
        [String.raw`x = layers.Conv2D(128, 3, activation="relu")(x)`, "→ (24, 24, 128)"],
        [String.raw`x = layers.Conv2D(256, 3, activation="relu")(x)`, "→ (22, 22, 256)  한 칸이 원본 7×7 만 본다"],
      ],
      trap: "풀링 대신 `Conv2D(..., strides=2)` 로 줄이는 모델도 많다. 하는 일은 같다.",
    },
    {
      id: "avg", t: "평균 풀링 = 구역의 평균",
      key: "최댓값은 ==무늬가 있었다==는 사실을 남기고, 평균은 그것을 흐린다. 그래서 중간에는 max 를 쓴다.",
      fig: ROW(M([[1, 3, 2, 0], [5, 2, 1, 1], [0, 4, 8, 3], [1, 2, 0, 7]], { cap: "4×4", hi: [[2, 2], [2, 3], [3, 2], [3, 3]] }), "→", M([[5, 2], [4, 8]], { cap: "max", cls: "c", hi: [[1, 1]] }), " ", M([[2.75, 1], [1.75, 4.5]], { cap: "average", cls: "d", hi: [[1, 1]] })),
      ex: `
색칠한 구역 [8, 3, 0, 7]
max      →  8
average  →  (8 + 3 + 0 + 7) ÷ 4 = 4.5     # 강한 응답 8 이 묻힌다`,
      code: [
        [String.raw`x = layers.MaxPooling2D(2)(x)`, "구역의 최댓값"],
        [String.raw`x = layers.AveragePooling2D(2)(x)`, "구역의 평균. shape 변화는 같다"],
      ],
    },
    {
      id: "pool-args", t: "pool_size 와 strides 읽기",
      key: "`pool_size` 는 창 크기, `strides` 는 보폭이다. ==보폭이 2면 창이 3이어도 절반==이 된다.",
      ex: `
[1, 3, 2, 0, 5]
MaxPooling(2)                             →  [3, 2]       # 5 → 2, 끝의 5 는 버림
MaxPooling(3, strides=2, padding="same")  →  [3, 3, 5]    # 5 → 3 (올림)

[_,1,3] → 3     [3,2,0] → 3     [0,5,_] → 5       # _ 는 패딩`,
      code: [
        [String.raw`x = layers.MaxPooling2D(3, strides=2, padding="same")(x)`, "3×3 창을 두 칸씩. 입력 ÷ 2 올림: 176 → 88, 11 → 6"],
        [String.raw`x = layers.MaxPooling2D(2, padding="same")(x)`, "2×2 창. 홀수여도 버리지 않는다: 15 → 8"],
      ],
      trap: "`strides` 를 안 적으면 `pool_size` 와 같다. `MaxPooling2D(3)` 은 3분의 1로 줄인다.",
    },
    {
      id: "gap", t: "GlobalAveragePooling2D = 지도 한 장을 숫자 하나로",
      key: "지도 한 장 ==전체의 평균== 하나만 남긴다. 장수만큼 숫자가 남아 벡터가 된다.",
      fig: ROW(M([[1, 3, 2, 0], [5, 2, 1, 1], [0, 4, 8, 3], [1, 2, 0, 7]], { cap: "지도 한 장 (합 40)" }), "→ 40 ÷ 16 →", M([2.5], { cap: "숫자 하나", cls: "c" })),
      ex: `
(7, 7, 256)  →  (256,)       # 7×7 지도 256장 → 평균 256개
(3, 3, 256)  →  (256,)       # 지도 크기가 달라도 결과 길이는 같다`,
      code: [
        [String.raw`x = layers.Conv2D(256, 3, activation="relu")(x)`, "→ (3, 3, 256)"],
        [String.raw`x = layers.GlobalAveragePooling2D()(x)`, "→ (256,)  인자가 없다. 가로·세로 축이 사라진다"],
        [String.raw`outputs = layers.Dense(10, activation="softmax")(x)`, "벡터가 됐으니 Dense 에 넣을 수 있다 → (10,)"],
      ],
      trap: "'어디에'는 버리고 '무엇이 있었나'만 남는다. 분류에는 그걸로 충분하다.",
    },
    {
      id: "flatten", t: "Flatten 과의 차이 = 펴기 vs 평균 내기",
      key: "`Flatten` 은 ==모든 칸을 그대로== 한 줄로 편다. 숫자가 훨씬 많이 남아 뒤의 Dense 가 커진다.",
      ex: `
(7, 7, 256)
Flatten                 →  7 × 7 × 256 = 12,544 개
GlobalAveragePooling2D  →  256 개

뒤에 Dense(10) 을 붙이면
12,544 × 10 + 10  →  125,450 개
   256 × 10 + 10  →    2,570 개`,
      code: [
        [String.raw`x = layers.Flatten()(x)`, "(7, 7, 256) → (12544,)  위치 정보가 남는다"],
        [String.raw`x = layers.GlobalAveragePooling2D()(x)`, "(7, 7, 256) → (256,)  위치 정보가 사라진다"],
      ],
      trap: "둘 다 가중치는 0개다. 차이는 뒤따르는 Dense 의 크기에서 난다.",
    },
  ],
});

LAB.add({
  id: "convnet", g: "vision", name: "컨브넷 조립", en: "ConvNet",
  one: "Conv → Pool 을 반복해 지도를 줄이고, 벡터로 만들어 Dense 로 분류한다.",
  needs: ["conv2d", "pooling", "model", "regularize"],
  mods: [
    {
      id: "flow", t: "shape 를 한 줄씩 따라간다",
      key: "컨브넷 읽기 = ==줄마다 (높이, 너비, 채널) 적기==. Conv 는 -2, Pool 은 ÷2, 채널은 필터 수.",
      ex: `
Input                   (28, 28, 1)
Conv2D(64, 3)           (26, 26, 64)        640
MaxPooling2D(2)         (13, 13, 64)          0
Conv2D(128, 3)          (11, 11, 128)    73,856
MaxPooling2D(2)         (5, 5, 128)           0
Conv2D(256, 3)          (3, 3, 256)     295,168
GlobalAveragePooling2D  (256,)                0
Dense(10)               (10,)             2,570     # 합계 372,234`,
      code: [
        [String.raw`inputs = keras.Input(shape=(28, 28, 1))`, "펴지 않은 흑백 이미지"],
        [String.raw`x = layers.Conv2D(filters=64, kernel_size=3, activation="relu")(inputs)`, "→ (26, 26, 64)"],
        [String.raw`x = layers.MaxPooling2D(pool_size=2)(x)`, "→ (13, 13, 64)"],
        [String.raw`x = layers.Conv2D(filters=128, kernel_size=3, activation="relu")(x)`, "→ (11, 11, 128)"],
        [String.raw`x = layers.MaxPooling2D(pool_size=2)(x)`, "→ (5, 5, 128)"],
        [String.raw`x = layers.Conv2D(filters=256, kernel_size=3, activation="relu")(x)`, "→ (3, 3, 256)"],
        [String.raw`x = layers.GlobalAveragePooling2D()(x)`, "→ (256,)  지도 256장 → 숫자 256개"],
        [String.raw`outputs = layers.Dense(10, activation="softmax")(x)`, "→ (10,)  숫자 0~9 의 확률"],
        [String.raw`model = keras.Model(inputs=inputs, outputs=outputs)`, "입구와 출구를 묶어 모델로"],
      ],
    },
    {
      id: "pyramid", t: "깊어질수록 지도는 작아지고 채널은 늘어난다",
      key: "==어디에==(가로·세로)는 줄이고 ==무엇이==(채널)는 늘린다. 거의 모든 컨브넷이 이 모양이다.",
      ex: `
가로·세로   28 → 26 → 13 → 11 → 5 → 3
채널         1 → 64 → 128 → 256

Dense(10) 파라미터  256 × 10 + 10  →  2,570
Conv2D(256, 3)      3×3×128×256 + 256  →  295,168     # 대부분이 여기 있다`,
      code: [
        [String.raw`model.summary()`, "층마다 출력 shape 와 파라미터 수를 표로 찍는다"],
        [String.raw`model.count_params()`, "→ `372234`  = 640 + 73,856 + 295,168 + 2,570"],
      ],
      trap: "`summary()` 의 `(None, 26, 26, 64)` 에서 `None` 은 배치 크기다.",
    },
    {
      id: "input-4d", t: "입력은 펴지 않는다: (장수, 높이, 너비, 채널)",
      key: "Dense 모델은 784 로 폈지만 컨브넷은 ==판 모양 그대로== 넣는다. 흑백이라도 채널 축 1 을 붙인다.",
      ex: `
(60000, 28, 28)  →  reshape  →  (60000, 28, 28, 1)

테스트 정확도 (책 기준)
Dense 모델  97.8%   →   컨브넷  99.1%     # 오류 2.2% → 0.9%`,
      code: [
        [String.raw`from keras.datasets import mnist`, ""],
        [String.raw`(train_images, train_labels), (test_images, test_labels) = mnist.load_data()`, "튜플 두 개를 변수 네 개로 푼다"],
        [String.raw`train_images = train_images.reshape((60000, 28, 28, 1))`, "(60000, 28, 28) → (60000, 28, 28, 1)"],
        [String.raw`train_images = train_images.astype("float32") / 255`, "0~255 → 0~1"],
        [String.raw`model.compile(optimizer="adam",
              loss="sparse_categorical_crossentropy",
              metrics=["accuracy"])`, "정수 레이블 그대로 쓰는 다중 분류 손실"],
        [String.raw`model.fit(train_images, train_labels, epochs=5, batch_size=64)`, "64장씩, 5바퀴"],
      ],
    },
    {
      id: "rescaling", t: "Rescaling(1./255) = 모델 안에서 255로 나눈다",
      key: "입력에 ==숫자 하나를 곱하는 층==이다. 모델 첫 줄에 두면 0~255 이미지를 그대로 넣어도 된다.",
      ex: `
[0, 51, 255] × (1 ÷ 255)  →  [0.0, 0.2, 1.0]`,
      code: [
        [String.raw`inputs = keras.Input(shape=(180, 180, 3))`, "180×180 컬러. 값은 0~255"],
        [String.raw`x = layers.Rescaling(1.0/255)(inputs)`, "칸마다 1/255 를 곱한다. shape 그대로, 가중치 0개"],
      ],
      trap: "사전 훈련 모델은 이 층 대신 그 모델에 딸린 전처리기를 쓴다.",
    },
    {
      id: "small-data", t: "강아지 vs 고양이: Conv-Pool 다섯 번",
      key: "이미지가 크면 블록을 더 쌓는다. 채널은 ==32 → 512 로 두 배씩==, 크기는 180 → 7.",
      ex: `
180 →178→ 89 →87→ 43 →41→ 20 →18→ 9 →7       # Conv -2, Pool ÷2
채널   32     64     128    256    512

(7, 7, 512)  →  GAP  →  (512,)  →  Dense(1, sigmoid)  →  (1,)
훈련 2,000장: 훈련 정확도 약 100%, 검증 70%대     # 과대적합`,
      code: [
        [String.raw`inputs = keras.Input(shape=(180, 180, 3))`, ""],
        [String.raw`x = layers.Rescaling(1.0/255)(inputs)`, "0~1 로"],
        [String.raw`x = layers.Conv2D(filters=32, kernel_size=3, activation="relu")(x)`, "→ (178, 178, 32)"],
        [String.raw`x = layers.MaxPooling2D(pool_size=2)(x)`, "→ (89, 89, 32)"],
        [String.raw`x = layers.Conv2D(filters=64, kernel_size=3, activation="relu")(x)`, "→ (87, 87, 64)"],
        [String.raw`x = layers.MaxPooling2D(pool_size=2)(x)`, "→ (43, 43, 64)"],
        [String.raw`x = layers.Conv2D(filters=128, kernel_size=3, activation="relu")(x)`, "→ (41, 41, 128)"],
        [String.raw`x = layers.MaxPooling2D(pool_size=2)(x)`, "→ (20, 20, 128)"],
        [String.raw`x = layers.Conv2D(filters=256, kernel_size=3, activation="relu")(x)`, "→ (18, 18, 256)"],
        [String.raw`x = layers.MaxPooling2D(pool_size=2)(x)`, "→ (9, 9, 256)"],
        [String.raw`x = layers.Conv2D(filters=512, kernel_size=3, activation="relu")(x)`, "→ (7, 7, 512)"],
        [String.raw`x = layers.GlobalAveragePooling2D()(x)`, "→ (512,)"],
        [String.raw`outputs = layers.Dense(1, activation="sigmoid")(x)`, "→ (1,)  강아지일 확률 하나"],
        [String.raw`model = keras.Model(inputs=inputs, outputs=outputs)`, ""],
      ],
      trap: "둘 중 하나를 고르는 문제라 출력은 1칸 + sigmoid, 손실은 `binary_crossentropy` 다.",
    },
    {
      id: "augment", t: "데이터 증강 = 같은 사진을 매번 조금 다르게",
      key: "뒤집고 돌리고 확대해도 ==고양이는 고양이==다. 무작위로 바꿔 모델이 같은 사진을 두 번 못 보게 한다.",
      fig: ROW(M([[1, 2, 3], [4, 5, 6]], { cap: "원본" }), "→ 좌우 뒤집기 →", M([[3, 2, 1], [6, 5, 4]], { cap: "RandomFlip(\"horizontal\")", cls: "b" })),
      ex: `
RandomFlip("horizontal")  →  절반의 확률로 좌우 뒤집기
RandomRotation(0.1)       →  ±10% 회전 = 360° × 0.1 = ±36° 안에서
RandomZoom(0.2)           →  ±20% 안에서 확대·축소`,
      code: [
        [String.raw`data_augmentation_layers = [
    layers.RandomFlip("horizontal"),
    layers.RandomRotation(0.1),
    layers.RandomZoom(0.2),
]`, "증강 층 3개를 리스트에 담는다. shape 는 안 바뀐다"],
      ],
      trap: "레이블이 바뀌는 변환은 안 된다. 숫자 6 을 180° 돌리면 9 다.",
    },
    {
      id: "augment-map", t: "증강은 훈련 데이터에만 건다",
      key: "`Dataset.map(f)` 은 ==배치마다 f 를 적용==한다. 훈련용에만 걸고 검증·테스트는 원본 그대로 둔다.",
      ex: `
train_dataset       →  map(증강)  →  augmented_train_dataset     # fit 에 쓴다
validation_dataset  →  그대로                                    # 평가는 원본으로

(이미지 64장, 레이블 64개)  →  (바뀐 이미지 64장, 같은 레이블 64개)`,
      code: [
        [String.raw`def data_augmentation(images, targets):`, "배치 하나(이미지, 레이블)를 받는 함수"],
        [String.raw`    for layer in data_augmentation_layers:`, "증강 층을 차례로"],
        [String.raw`        images = layer(images)`, "이미지에만 적용. 결과를 다시 다음 층에 넣는다"],
        [String.raw`    return images, targets`, "레이블은 손대지 않고 돌려준다"],
        [String.raw`augmented_train_dataset = train_dataset.map(
    data_augmentation, num_parallel_calls=8
)`, "모든 배치에 위 함수를 적용. 8개를 동시에 처리"],
        [String.raw`augmented_train_dataset = augmented_train_dataset.prefetch(tf.data.AUTOTUNE)`, "GPU 가 계산하는 동안 다음 배치를 미리 준비"],
      ],
      trap: "증강 층을 모델 안에 넣는 코드도 있다. 그때는 추론할 때 저절로 꺼진다.",
    },
    {
      id: "augment-result", t: "증강 + 드롭아웃: 70%대 → 80~85%",
      key: "증강은 새 정보를 만들지 못해 과대적합을 늦출 뿐이다. 그래서 ==분류기 앞에 드롭아웃==을 같이 넣는다.",
      ex: `
Dropout(0.25): 훈련 때 25% 를 0 으로, 나머지는 ÷ 0.75
[2, 4, 6, 8]  →  [2.67, 0, 8, 10.67]

테스트 정확도 (책 기준)
그대로 훈련        70%대
증강 + 드롭아웃    80~85%  (83.9%)`,
      code: [
        [String.raw`x = layers.GlobalAveragePooling2D()(x)`, "(7, 7, 512) → (512,)"],
        [String.raw`x = layers.Dropout(0.25)(x)`, "훈련 때만 512개 중 약 4분의 1을 끈다"],
        [String.raw`outputs = layers.Dense(1, activation="sigmoid")(x)`, ""],
        [String.raw`model = keras.Model(inputs=inputs, outputs=outputs)`, ""],
        [String.raw`model.compile(loss="binary_crossentropy",
              optimizer="adam",
              metrics=["accuracy"])`, "0/1 분류용 손실"],
        [String.raw`history = model.fit(
    augmented_train_dataset,
    epochs=50,
    validation_data=validation_dataset,
    callbacks=callbacks)`, "훈련은 증강한 것으로, 검증은 원본으로"],
      ],
      trap: "밑바닥부터 훈련해서는 여기서 더 올리기 어렵다. 다음 수는 사전 훈련 모델이다.",
    },
  ],
});

LAB.add({
  id: "pretrained", g: "vision", name: "사전 훈련 모델", en: "Pretrained model",
  one: "남이 큰 데이터로 훈련해 둔 합성곱 부분을 가져와 내 분류기만 얹는다.",
  needs: ["convnet", "optimizer"],
  mods: [
    {
      id: "base", t: "컨브넷 = 합성곱 기반 + 분류기. 기반만 가져온다",
      key: "Conv·Pool 부분(==합성곱 기반, 백본==)은 모서리·질감 같은 일반 특성을 배웠다. 이것만 재사용한다.",
      ex: `
ImageNet (140만 장, 1,000 클래스) 로 훈련한 Xception

[ 합성곱 기반 ]  →  [ 분류기 1,000 클래스 ]
   가져온다              버린다

(180, 180, 3)  →  conv_base  →  (6, 6, 2048)  →  내 분류기  →  (1,)`,
      code: [
        [String.raw`import keras_hub`, "사전 훈련 모델 모음 라이브러리"],
        [String.raw`conv_base = keras_hub.models.Backbone.from_preset(
    "xception_41_imagenet"
)`, "이름표(preset)로 구조와 가중치를 내려받는다. 분류기는 없다"],
      ],
      trap: "기반 안에서도 아래층은 일반적이고 위층일수록 원래 문제에 특화돼 있다.",
    },
    {
      id: "extract", t: "특성 추출 ①: 기반에 한 번 통과시켜 저장",
      key: "이미지를 기반에 ==딱 한 번== 넣어 나온 지도를 저장해 둔다. 빠르지만 증강은 못 쓴다.",
      ex: `
훈련 2,000장, 배치 64  →  배치 32개 (64장 × 31 + 16장)

배치마다 (64, 180, 180, 3)  →  conv_base  →  (64, 6, 6, 2048)
np.concatenate 로 이으면    →  (2000, 6, 6, 2048)`,
      code: [
        [String.raw`def get_features_and_labels(dataset):`, ""],
        [String.raw`    all_features = []`, "배치별 결과를 모을 빈 리스트"],
        [String.raw`    all_labels = []`, ""],
        [String.raw`    for images, labels in dataset:`, "배치 하나씩 꺼낸다"],
        [String.raw`        preprocessed_images = preprocessor(images)`, "이 모델이 훈련될 때 쓴 방식으로 값 범위를 맞춘다"],
        [String.raw`        features = conv_base.predict(preprocessed_images, verbose=0)`, "→ (64, 6, 6, 2048)  `verbose=0` 은 진행 표시 끄기"],
        [String.raw`        all_features.append(features)`, ""],
        [String.raw`        all_labels.append(labels)`, ""],
        [String.raw`    return np.concatenate(all_features), np.concatenate(all_labels)`, "배치들을 0번 축으로 이어 붙인다 → (2000, 6, 6, 2048), (2000,)"],
        [String.raw`train_features, train_labels = get_features_and_labels(train_dataset)`, "튜플을 두 변수로 푼다"],
      ],
    },
    {
      id: "head", t: "특성 추출 ②: 저장한 특성 위에 분류기만 훈련",
      key: "입력이 이미지가 아니라 ==(6, 6, 2048) 특성==이다. 훈련할 것은 작은 Dense 둘뿐이다.",
      ex: `
(6, 6, 2048)  →  GAP  →  (2048,)  →  Dense(256)  →  Dense(1)

Dense(256)  2048 × 256 + 256  →  524,544
Dense(1)     256 × 1   + 1    →      257
합계                          →  524,801`,
      code: [
        [String.raw`inputs = keras.Input(shape=(6, 6, 2048))`, "기반의 출력이 이 모델의 입력"],
        [String.raw`x = layers.GlobalAveragePooling2D()(inputs)`, "→ (2048,)"],
        [String.raw`x = layers.Dense(256, activation="relu")(x)`, "→ (256,)"],
        [String.raw`x = layers.Dropout(0.25)(x)`, ""],
        [String.raw`outputs = layers.Dense(1, activation="sigmoid")(x)`, "→ (1,)"],
        [String.raw`model = keras.Model(inputs, outputs)`, ""],
        [String.raw`model.compile(loss="binary_crossentropy",
              optimizer="adam",
              metrics=["accuracy"])`, ""],
        [String.raw`history = model.fit(
    train_features, train_labels,
    epochs=10,
    validation_data=(val_features, val_labels))`, "이미지 대신 저장해 둔 특성으로 훈련"],
      ],
      trap: "`Flatten` 이면 6×6×2048 = 73,728 개가 되어 첫 Dense 만 약 1,887만 개다.",
    },
    {
      id: "freeze", t: "trainable=False = 그 가중치는 고치지 않는다",
      key: "얼린 층은 계산에는 쓰이지만 ==훈련 때 값이 안 변한다==. 훈련 대상 파라미터 수에서 빠진다.",
      ex: `
                      얼리기 전        얼린 뒤
기반 (약 2,100만)     훈련한다    →   고정
분류기 524,801        훈련한다    →   훈련한다

훈련되는 파라미터     약 2,150만  →   524,801`,
      code: [
        [String.raw`conv_base = keras_hub.models.Backbone.from_preset(
    "xception_41_imagenet",
    trainable=False,
)`, "불러오면서 바로 얼린다"],
        [String.raw`conv_base.trainable = False`, "같은 일을 나중에 하는 방법"],
        [String.raw`len(conv_base.trainable_weights)`, "→ `0`  훈련할 가중치 텐서가 하나도 없다"],
      ],
      trap: "안 얼리면 갓 만든 분류기의 큰 기울기가 기반의 잘 배운 가중치를 망가뜨린다.",
    },
    {
      id: "end-to-end", t: "얼린 기반 + 분류기를 한 모델로",
      key: "기반을 ==층 하나처럼== 끼워 넣는다. 이미지가 매번 기반을 지나가므로 증강을 쓸 수 있다.",
      ex: `
(180, 180, 3) → preprocessor → conv_base → (6, 6, 2048)
              → GAP (2048,) → Dense(256) → Dropout → Dense(1)

테스트 정확도 (책 기준)
밑바닥부터 80%대   →   사전 훈련 기반 97.5% 안팎`,
      code: [
        [String.raw`inputs = keras.Input(shape=(180, 180, 3))`, "원본 이미지를 받는다"],
        [String.raw`x = preprocessor(inputs)`, "모델에 딸린 전처리"],
        [String.raw`x = conv_base(x)`, "모델도 층처럼 부른다 → (6, 6, 2048)"],
        [String.raw`x = layers.GlobalAveragePooling2D()(x)`, "→ (2048,)"],
        [String.raw`x = layers.Dense(256)(x)`, "→ (256,)"],
        [String.raw`x = layers.Dropout(0.25)(x)`, ""],
        [String.raw`outputs = layers.Dense(1, activation="sigmoid")(x)`, "→ (1,)"],
        [String.raw`model = keras.Model(inputs, outputs)`, ""],
        [String.raw`model.compile(
    loss="binary_crossentropy",
    optimizer="adam",
    metrics=["accuracy"],
)`, "얼린 뒤에 compile 해야 반영된다"],
      ],
      trap: "`trainable` 을 바꾼 뒤에는 `compile()` 을 다시 불러야 한다.",
    },
    {
      id: "applications", t: "다른 코드의 모양: include_top=False, weights=\"imagenet\"",
      key: "`keras.applications` 로 불러오는 코드에서는 ==분류기를 뗄지==와 ==어떤 가중치==인지를 인자로 적는다.",
      ex: `
weights="imagenet"   →  ImageNet 으로 훈련한 가중치를 내려받는다
weights=None         →  구조만. 가중치는 무작위

include_top=True     →  출력 (1000,)          # 원래 분류기까지
include_top=False    →  출력 (6, 6, 2048)     # 합성곱 기반만`,
      code: [
        [String.raw`conv_base = keras.applications.Xception(
    weights="imagenet",
    include_top=False,
    input_shape=(180, 180, 3),
)`, "top = 맨 위 분류기. False 면 떼고 가져온다"],
        [String.raw`conv_base.trainable = False`, "얼린다"],
        [String.raw`conv_base.output.shape`, "→ `(None, 6, 6, 2048)`"],
      ],
      trap: "`Backbone.from_preset(...)` 은 처음부터 분류기가 없어 `include_top` 이 필요 없다.",
    },
    {
      id: "fine-tune", t: "미세 조정 = 위쪽 몇 층만 녹여 아주 조금씩",
      key: "기반의 ==맨 위 몇 층==만 풀어 분류기와 함께 훈련한다. 학습률은 `1e-5` 처럼 아주 작게.",
      ex: `
layers = [a, b, c, d, e, f]
layers[:-4]  →  [a, b]           # 뒤 4개를 뺀 나머지 → 얼린다
layers[-4:]  →  [c, d, e, f]     # 뒤 4개 → 훈련한다

기울기 2 일 때 한 번에 움직이는 양
0.001 × 2  →  0.002        1e-5 × 2  →  0.00002     # 100배 작다`,
      code: [
        [String.raw`conv_base.trainable = True`, "일단 전부 녹인다"],
        [String.raw`for layer in conv_base.layers[:-4]:`, "`[:-4]` 는 끝 4개를 뺀 앞쪽 전부"],
        [String.raw`    layer.trainable = False`, "앞쪽은 다시 얼린다 → 끝 4개 층만 훈련"],
        [String.raw`model.compile(loss="binary_crossentropy",
              optimizer=keras.optimizers.Adam(learning_rate=1e-5),
              metrics=["accuracy"])`, "`1e-5` = 0.00001. 문자열 `\"adam\"` 대신 객체로 줘야 학습률을 정한다"],
        [String.raw`history = model.fit(
    augmented_train_dataset,
    epochs=30,
    validation_data=validation_dataset,
    callbacks=callbacks)`, "녹인 층 + 분류기를 함께 훈련"],
      ],
      trap: "많이 녹일수록 작은 데이터에 과대적합한다. 배치 정규화 층은 얼린 채로 둔다.",
    },
    {
      id: "order", t: "순서가 중요: 분류기 먼저, 녹이기는 나중",
      key: "분류기가 훈련돼 있어야 ==기반으로 흘러가는 오차가 작다==. 처음부터 녹이면 배운 것이 망가진다.",
      ex: `
1. 기반 위에 분류기를 얹는다
2. 기반을 얼린다                     trainable = False
3. 분류기를 훈련한다                 optimizer="adam"
4. 기반의 위쪽 몇 층을 녹인다        trainable = True (일부)
5. 아주 작은 학습률로 함께 훈련한다  Adam(learning_rate=1e-5)`,
      code: [
        [String.raw`conv_base.trainable = False`, "2단계"],
        [String.raw`model.compile(loss="binary_crossentropy", optimizer="adam")`, ""],
        [String.raw`model.fit(augmented_train_dataset, epochs=10)`, "3단계: 분류기만 훈련된다"],
        [String.raw`conv_base.trainable = True`, "4단계"],
        [String.raw`for layer in conv_base.layers[:-4]:
    layer.trainable = False`, "위쪽 4개 층만 남기고 다시 얼린다"],
        [String.raw`model.compile(loss="binary_crossentropy",
              optimizer=keras.optimizers.Adam(learning_rate=1e-5))`, "5단계: 다시 compile, 학습률은 작게"],
        [String.raw`model.fit(augmented_train_dataset, epochs=30)`, ""],
      ],
      trap: "3단계를 건너뛰면 무작위 분류기의 큰 기울기가 녹인 층을 휩쓴다.",
    },
  ],
});

LAB.add({
  id: "conv-arch", g: "vision", name: "아키텍처 패턴", en: "Architecture patterns",
  one: "깊은 컨브넷의 세 부품: 잔차 연결 · 배치 정규화 · 분리 합성곱. 블록으로 묶어 반복한다.",
  needs: ["conv2d", "pooling", "gradient"],
  mods: [
    {
      id: "residual", t: "잔차 연결 = 입력을 출력에 더한다",
      key: "블록에 들어가기 전의 값을 따로 잡아 두었다가 ==블록 출력에 더한다==. 블록은 '더할 차이'만 배운다.",
      fig: ROW(M([1, 2, 3], { cap: "x (지름길)" }), "+", M([0.5, -1, 0], { cap: "block(x)", cls: "b" }), "=", M([1.5, 1, 3], { cap: "출력", cls: "c" })),
      ex: `
block(x) 가 [0, 0, 0] 이면  →  출력 = x     # 블록을 더 쌓아도 최소한 나빠지지 않는다`,
      code: [
        [String.raw`residual = x`, "지름길로 보낼 원본을 잡아 둔다"],
        [String.raw`x = block(x)`, "본선: 층 몇 개를 지난다"],
        [String.raw`x = layers.add([x, residual])`, "자리끼리 더한다. 리스트로 묶어 넘긴다"],
      ],
      trap: "더하기는 자리끼리다. 두 텐서의 shape 가 정확히 같아야 한다.",
    },
    {
      id: "match", t: "shape 가 다르면 1×1 합성곱으로 지름길을 맞춘다",
      key: "채널 수가 다르면 `Conv2D(채널, 1)`, 크기까지 절반이면 `strides=2` 를 ==지름길 쪽에== 넣는다.",
      fig: ROW(M([1, 2], { cap: "한 점 · 채널 2" }), "@", M([[1, 0, 1], [0, 1, 1]], { cap: "1×1 필터 (2 → 3)", cls: "b" }), "=", M([1, 2, 3], { cap: "같은 점 · 채널 3", cls: "c" })),
      ex: `
본선    (30, 30, 32) → Conv(64) → (30, 30, 64) → Pool → (15, 15, 64)
지름길  (30, 30, 32) → Conv2D(64, 1, strides=2)       → (15, 15, 64)

1×1 합성곱 파라미터  1×1×32×64 + 64  →  2,112`,
      code: [
        [String.raw`inputs = keras.Input(shape=(32, 32, 3))`, ""],
        [String.raw`x = layers.Conv2D(32, 3, activation="relu")(inputs)`, "→ (30, 30, 32)"],
        [String.raw`residual = x`, "(30, 30, 32)"],
        [String.raw`x = layers.Conv2D(64, 3, activation="relu", padding="same")(x)`, "채널이 바뀐다 → (30, 30, 64)"],
        [String.raw`x = layers.MaxPooling2D(2, padding="same")(x)`, "크기가 바뀐다 → (15, 15, 64)"],
        [String.raw`residual = layers.Conv2D(64, 1, strides=2)(residual)`, "지름길도 채널 64, 크기 절반 → (15, 15, 64)"],
        [String.raw`x = layers.add([x, residual])`, "이제 더할 수 있다 → (15, 15, 64)"],
      ],
      trap: "지름길의 1×1 합성곱에는 활성화를 주지 않는다.",
    },
    {
      id: "why-residual", t: "왜: 기울기가 지름길로 줄지 않고 흐른다",
      key: "역전파는 층마다 기울기를 ==곱해== 내려간다. `x + f(x)` 의 기울기는 `1 + f'(x)` 라 0 으로 줄지 않는다.",
      ex: `
층마다 기울기가 0.1 일 때, 3층을 지나면

일반   0.1 × 0.1 × 0.1                    →  0.001     # 사라진다
잔차   (1 + 0.1) × (1 + 0.1) × (1 + 0.1)  →  1.331     # 살아 있다

0.5 를 30번 곱하면 약 10억분의 1`,
      code: [
        [String.raw`residual = x`, ""],
        [String.raw`x = block(x)`, "이 길의 기울기는 작아질 수 있다"],
        [String.raw`x = layers.add([x, residual])`, "덧셈은 기울기를 양쪽에 그대로 넘긴다 → 지름길로 +1"],
      ],
      trap: "트랜스포머도 모든 블록에 이 더하기가 있다.",
    },
    {
      id: "bn", t: "배치 정규화 = 배치 안에서 평균 0, 표준편차 1",
      key: "층 사이에서 값을 다시 고르게 한다. 채널마다 ==배치의 평균을 빼고 표준편차로 나눈다.==",
      fig: ROW(M([2, 4, 6], { cap: "한 채널의 배치 값" }), "- 4", "÷ 1.63", "=", M([-1.22, 0, 1.22], { cap: "평균 0 · 표준편차 1", cls: "c" })),
      ex: `
평균      (2 + 4 + 6) ÷ 3      →  4
분산      (4 + 0 + 4) ÷ 3      →  2.67
표준편차  √2.67                →  1.63
(2 - 4) ÷ 1.63  →  -1.22       (6 - 4) ÷ 1.63  →  1.22`,
      code: [
        [String.raw`x = layers.BatchNormalization()(x)`, "shape 그대로. 채널마다 따로 정규화"],
      ],
      trap: "정규화한 뒤 γ 를 곱하고 β 를 더한다. 이 둘은 훈련되는 가중치다(처음엔 1, 0).",
    },
    {
      id: "bn-mode", t: "훈련 때와 추론 때 다르게 동작한다",
      key: "훈련 때는 ==지금 배치==의 평균·분산을, 추론 때는 훈련 중 모아 둔 ==이동 평균==을 쓴다.",
      ex: `
훈련  배치 [2, 4, 6]  →  이 배치의 평균 4, 표준편차 1.63 사용
추론  샘플 [5] 하나   →  배치 통계를 낼 수 없다 (표준편차 0)
                      →  저장해 둔 4, 1.63 사용: (5 - 4) ÷ 1.63 = 0.61

채널 32개  →  파라미터 32 × 4 = 128
γ · β 64개는 훈련,  이동 평균 · 이동 분산 64개는 훈련 불가`,
      code: [
        [String.raw`x = layers.BatchNormalization()(x)`, "채널당 숫자 4개: γ, β, 이동 평균, 이동 분산"],
        [String.raw`model.fit(train_dataset)`, "훈련 모드: 배치 통계로 정규화하고 이동 평균을 갱신"],
        [String.raw`model.predict(test_dataset)`, "추론 모드: 저장된 이동 평균으로 정규화"],
      ],
      trap: "`summary()` 의 Non-trainable params 는 대개 이 이동 평균·분산이다.",
    },
    {
      id: "bn-order", t: "순서: Conv(use_bias=False) → BN → Activation",
      key: "BN 이 평균을 빼 버리므로 ==앞 층의 편향은 쓸모없다==. 활성화는 BN 뒤에 따로 둔다.",
      ex: `
편향 없음    [ 2,  4,  6]  →  BN  →  [-1.22, 0, 1.22]
편향 +10     [12, 14, 16]  →  BN  →  [-1.22, 0, 1.22]     # 똑같다

Conv2D(32, 3) 입력 채널 32:  9,248  →  use_bias=False  →  9,216`,
      code: [
        [String.raw`x = layers.Conv2D(32, 3, use_bias=False)(x)`, "편향 없음, 활성화도 안 준다"],
        [String.raw`x = layers.BatchNormalization()(x)`, "평균 0, 표준편차 1 로"],
        [String.raw`x = layers.Activation("relu")(x)`, "활성화만 하는 층. `activation=\"relu\"` 인자를 밖으로 뺀 것"],
      ],
      trap: "BN → relu → Conv 순서(활성화를 앞에)로 쓰는 코드도 있다. 어느 쪽인지만 확인한다.",
    },
    {
      id: "separable", t: "깊이별 분리 합성곱 = 채널마다 따로 + 1×1 로 섞기",
      key: "일반 합성곱이 한 번에 하는 일을 둘로 나눈다: ==채널별 3×3== 다음 ==1×1 로 채널 섞기==. 가중치가 약 1/8.",
      ex: `
3×3, 입력 64 → 출력 64 (편향 제외)

Conv2D           3×3×64 덩어리 필터 64개   3×3×64×64  →  36,864
SeparableConv2D  ① 채널마다 3×3 하나씩     3×3×64     →     576
                 ② 1×1 로 64 → 64 섞기     64×64      →   4,096
                                           합계       →   4,672`,
      code: [
        [String.raw`x = layers.Conv2D(64, 3, padding="same", use_bias=False)(x)`, "일반 합성곱: 36,864개"],
        [String.raw`x = layers.SeparableConv2D(64, 3, padding="same", use_bias=False)(x)`, "인자는 같다. 4,672개. shape 변화도 같다"],
      ],
      trap: "RGB 입력을 받는 첫 층에는 안 쓴다. 세 채널이 서로 너무 닮아 따로 볼 수 없다.",
    },
    {
      id: "mini-xception", t: "블록 하나를 만들어 for 로 반복한다",
      key: "잘 만든 블록 하나를 ==필터 수만 늘려 가며 반복==한다(모듈화·계층화·재사용). 루프는 모델을 만들 때 한 번 돈다.",
      ex: `
(180, 180, 3) → Conv2D(32, 5) → (176, 176, 32)

size      32    64    128   256   512
크기  176 → 88 → 44 → 22 → 11 → 6        # 블록마다 절반
마지막 (6, 6, 512) → GAP (512,) → Dropout(0.5) → Dense(1)

같은 데이터로 테스트 정확도 83.9% → 90.8% (책 기준)`,
      code: [
        [String.raw`x = layers.Conv2D(filters=32, kernel_size=5, use_bias=False)(x)`, "첫 층은 일반 합성곱. 180 - 5 + 1 = 176"],
        [String.raw`for size in [32, 64, 128, 256, 512]:`, "블록 5개. `size` 가 그 블록의 필터 수"],
        [String.raw`    residual = x`, "지름길용 원본"],
        [String.raw`    x = layers.BatchNormalization()(x)
    x = layers.Activation("relu")(x)
    x = layers.SeparableConv2D(size, 3, padding="same", use_bias=False)(x)`, "BN → relu → 분리 합성곱. 채널이 `size` 로, 크기는 그대로"],
        [String.raw`    x = layers.BatchNormalization()(x)
    x = layers.Activation("relu")(x)
    x = layers.SeparableConv2D(size, 3, padding="same", use_bias=False)(x)`, "한 번 더"],
        [String.raw`    x = layers.MaxPooling2D(3, strides=2, padding="same")(x)`, "크기 절반: 176 → 88"],
        [String.raw`    residual = layers.Conv2D(
        size, 1, strides=2, padding="same", use_bias=False)(residual)`, "지름길도 채널 `size`, 크기 절반으로 맞춘다"],
        [String.raw`    x = layers.add([x, residual])`, "잔차 연결"],
        [String.raw`x = layers.GlobalAveragePooling2D()(x)`, "루프 밖(들여쓰기 없음). (6, 6, 512) → (512,)"],
      ],
      trap: "만들어진 모델에는 루프가 없다. 층 수십 개가 펼쳐져 있을 뿐이다.",
    },
  ],
});
