/* 그룹: 이미지(뒤쪽) · 이미지 생성 — ViT · 컨브넷 해석 · 분할 · 탐지 · VAE · 디퓨전 */

LAB.add({
  id: "vit", g: "vision", name: "비전 트랜스포머 (ViT)", en: "Vision Transformer",
  one: "이미지를 패치로 잘라 한 줄로 세우고, 문장처럼 트랜스포머에 넣는다.",
  needs: ["dense", "embedding", "attention", "transformer", "convnet"],
  mods: [
    {
      id: "patch", t: "패치 = 이미지를 타일로 자른다",
      key: "4×4 이미지를 2×2 타일로 자르면 ==패치 4개==다. 패치 하나가 문장의 단어 하나 노릇을 한다.",
      fig: ROW(
        M([[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15]], { cap: "이미지 (4, 4)", hi: [[0, 0], [0, 1], [1, 0], [1, 1]] }),
        "→",
        M([[0, 1], [4, 5]], { cap: "패치 0", cls: "a" }), M([[2, 3], [6, 7]], { cap: "패치 1", cls: "b" }),
        M([[8, 9], [12, 13]], { cap: "패치 2", cls: "c" }), M([[10, 11], [14, 15]], { cap: "패치 3", cls: "d" })),
      code: [
        [String.raw`img = np.arange(16).reshape(4, 4)`, "0~15 를 4×4 로"],
        [String.raw`x = img.reshape(2, 2, 2, 2)`, "(패치 행, 패치 안 행, 패치 열, 패치 안 열) 로 끊는다"],
        [String.raw`x = x.transpose(0, 2, 1, 3)`, "축 순서를 (패치 행, 패치 열, 안 행, 안 열) 로 바꾼다"],
        [String.raw`patches = x.reshape(4, 4)`, "패치 4개 × 숫자 4개 → `[[0 1 4 5] [2 3 6 7] [8 9 12 13] [10 11 14 15]]`"],
      ],
      trap: "`img.reshape(4, 4)` 만 하면 타일이 아니라 가로줄로 잘린다. `transpose` 가 타일을 만든다.",
    },
    {
      id: "count", t: "224 ÷ 16 = 14 → 토큰 196개",
      key: "패치 개수 = ==(이미지 한 변 ÷ 패치 한 변)²==. 이 숫자가 시퀀스 길이다.",
      ex: `
이미지 224 × 224, 패치 16 × 16

한 줄에   224 ÷ 16  →  14개
전체      14 × 14   →  196개      # 196 단어짜리 문장

이미지 4 × 4, 패치 2 × 2   →  (4 ÷ 2)² = 4개`,
      code: [
        [String.raw`image_size, patch_size = 224, 16`, "튜플 풀기로 두 변수에 한 번에 넣는다"],
        [String.raw`n = image_size // patch_size`, "`//` 는 몫만 → `14`"],
        [String.raw`num_patches = n * n`, "→ `196`"],
      ],
      trap: "패치를 8로 줄이면 28 × 28 = 784개다. 패치가 절반이면 토큰은 4배다.",
    },
    {
      id: "flatten", t: "패치 하나를 편다: 16 × 16 × 3 = 768",
      key: "패치는 작은 컬러 이미지 `(16, 16, 3)` 이다. 한 줄로 펴면 ==숫자 768개짜리 벡터==가 된다.",
      ex: `
패치 하나   (16, 16, 3)   →  펴면 (768,)       # 16 × 16 × 3 = 768
이미지 전체 (224, 224, 3) →  (196, 768)        # 패치 196개 × 숫자 768개

칸 수 확인: 224 × 224 × 3 = 150,528 = 196 × 768     # 숫자는 그대로다`,
      code: [
        [String.raw`x = img.reshape(14, 16, 14, 16, 3)`, "(224, 224, 3) → 세로 14토막 × 16, 가로 14토막 × 16"],
        [String.raw`x = x.transpose(0, 2, 1, 3, 4)`, "(14, 14, 16, 16, 3)  패치 14×14개, 패치마다 16×16×3"],
        [String.raw`patches = x.reshape(196, 768)`, "패치마다 한 줄로 편다 → `(196, 768)`"],
      ],
    },
    {
      id: "embed", t: "Dense 로 임베딩: (196, 768) → (196, 256)",
      key: "편 패치를 `Dense` 하나에 통과시킨 것이 ==패치 임베딩==이다. 단어 번호를 벡터로 바꾸는 것과 같은 자리다.",
      ex: `
텍스트   단어 번호 → Embedding → 벡터
이미지   편 패치   → Dense     → 벡터

(196, 768)  →  Dense(256)  →  (196, 256)
가중치 = 768 × 256 + 256 = 196,864개     # 패치 196개가 같은 Dense 를 쓴다`,
      code: [
        [String.raw`embed_dim = 256`, "토큰 하나를 숫자 몇 개로 나타낼지"],
        [String.raw`x = layers.Dense(embed_dim)(patches)`, "마지막 축만 바뀐다: `(196, 768) → (196, 256)`"],
      ],
      trap: "`Dense` 는 마지막 축에만 작용한다. 196개 패치가 각자 따로, 같은 가중치로 변환된다.",
    },
    {
      id: "position", t: "위치 임베딩을 더한다",
      key: "한 줄로 세우면 ==어디서 잘랐는지가 사라진다.== 자리 번호마다 벡터를 하나씩 배워서 더해 준다.",
      fig: ROW(
        M([[1, 2], [0, 1], [3, 0], [1, 2]], { cap: "패치 임베딩 (4, 2)", hi: [[0, 0], [0, 1], [3, 0], [3, 1]] }), "+",
        M([[0.1, 0], [0.2, 0], [0.3, 0], [0.4, 0]], { cap: "위치 임베딩 (4, 2)", cls: "b" }), "=",
        M([[1.1, 2], [0.2, 1], [3.3, 0], [1.4, 2]], { cap: "입력 (4, 2)", cls: "c", hi: [[0, 0], [0, 1], [3, 0], [3, 1]] })),
      ex: `
패치 0 과 패치 3 은 내용이 같다  [1, 2]
더한 뒤에는 다르다              [1.1, 2] · [1.4, 2]     # 자리가 구분된다`,
      code: [
        [String.raw`positions = ops.arange(196)`, "자리 번호 `[0, 1, …, 195]`"],
        [String.raw`pos = layers.Embedding(196, embed_dim)(positions)`, "번호마다 벡터 하나 → `(196, 256)`. 가중치 196 × 256 = 50,176개"],
        [String.raw`x = x + pos`, "같은 자리끼리 더한다. shape 는 그대로 `(196, 256)`"],
      ],
      trap: "어텐션은 순서를 모른다. 위치 임베딩이 없으면 패치를 뒤섞어 넣어도 결과가 같다.",
    },
    {
      id: "encoder", t: "그 뒤는 트랜스포머 인코더 그대로",
      key: "`(토큰 수, 임베딩 차원)` 모양만 되면 ==문장과 똑같이== 인코더에 들어간다. 인코더는 shape 를 바꾸지 않는다.",
      ex: `
(224, 224, 3)    이미지
→ (196, 768)     패치로 잘라 편다
→ (196, 256)     Dense + 위치 임베딩
→ (196, 256)     TransformerEncoder × 여러 번     # shape 그대로
→ (256,)         토큰 196개를 평균
→ (클래스 수,)    Dense + softmax`,
      code: [
        [String.raw`x = TransformerEncoder(hidden_dim, intermediate_dim, num_heads)(x)`, "셀프 어텐션 + Dense 블록. `(196, 256) → (196, 256)`"],
        [String.raw`x = layers.GlobalAveragePooling1D()(x)`, "토큰 축을 평균으로 없앤다 → `(256,)`"],
        [String.raw`outputs = layers.Dense(num_classes, activation="softmax")(x)`, "클래스 확률"],
      ],
      trap: "실제 shape 에는 배치 축이 앞에 붙는다: `(None, 196, 256)`.",
    },
    {
      id: "cost", t: "어텐션은 모든 패치 쌍을 본다",
      key: "멀리 떨어진 패치도 ==한 번에 직접== 비교한다. 대신 쌍의 수가 토큰 수의 제곱이다.",
      ex: `
224 × 224  →  196 토큰  →  196² =  38,416 쌍
384 × 384  →  576 토큰  →  576² = 331,776 쌍

토큰 2.9배  →  계산 8.6배`,
      code: [
        [String.raw`(224 // 16) ** 2`, "→ `196`"],
        [String.raw`(384 // 16) ** 2`, "→ `576`"],
        [String.raw`576 ** 2 / 196 ** 2`, "→ `8.6…`  해상도를 올리면 비싸다"],
      ],
    },
    {
      id: "vs-convnet", t: "데이터가 아주 많아야 컨브넷을 이긴다",
      key: "컨브넷은 '가까운 픽셀끼리 관련 있다'를 ==구조로 갖고== 시작한다. ViT 는 그것까지 데이터에서 배워야 한다.",
      ex: `
            컨브넷                 ViT
한 번에 보는 범위   3 × 3 이웃            모든 패치
이웃 가정          구조에 들어 있다       없다 (배워야 한다)
데이터 작음·중간    유리                  불리
데이터 아주 큼      -                    앞선다`,
      code: [
        [String.raw`layers.Conv2D(64, 3)`, "3×3 창 안의 이웃만 본다. 가정이 층 모양에 박혀 있다"],
        [String.raw`layers.MultiHeadAttention(num_heads, key_dim)`, "모든 토큰 쌍을 본다. 어디를 볼지도 배운다"],
      ],
      trap: "'최신이라 ViT' 가 아니다. 데이터가 작으면 컨브넷이 여전히 좋은 선택이다.",
    },
  ],
});

LAB.add({
  id: "interpret", g: "vision", name: "컨브넷 해석", en: "Interpreting ConvNets",
  one: "컨브넷이 무엇을 보고 답했는지 그림으로 꺼내 본다.",
  needs: ["convnet", "model", "gradient", "pretrained"],
  mods: [
    {
      id: "activation-model", t: "중간 출력을 내는 모델을 따로 만든다",
      key: "`Model(입력, [층 출력들])` 로 ==같은 모델에 창문을 여러 개== 낸다. 가중치는 원래 모델과 공유한다.",
      ex: `
원래 모델    이미지 → … → 예측 1개
창문 모델    이미지 → [층 0 출력, 층 1 출력, …, 층 8 출력]     # 리스트로 나온다

activations[0].shape  →  (1, 178, 178, 32)     # 첫 합성곱 층: 이미지 1장, 채널 32개`,
      code: [
        [String.raw`layer_outputs = []`, "빈 리스트"],
        [String.raw`for layer in model.layers:`, "모델의 층을 앞에서부터 하나씩"],
        [String.raw`    if isinstance(layer, (layers.Conv2D, layers.MaxPooling2D)):`, "`isinstance(x, (A, B))`: x 가 A 나 B 인가"],
        [String.raw`        layer_outputs.append(layer.output)`, "그 층의 출력을 모은다"],
        [String.raw`activation_model = keras.Model(
    inputs=model.input, outputs=layer_outputs
)`, "입력은 같고, 출력만 중간 출력들의 리스트"],
        [String.raw`activations = activation_model.predict(img_tensor)`, "넘파이 배열의 리스트. 층마다 하나"],
      ],
      trap: "새로 훈련하는 것이 아니다. 이미 훈련된 층을 그대로 다시 묶은 것이다.",
    },
    {
      id: "channel", t: "채널 하나 = 흑백 그림 한 장",
      key: "특성 맵 `(1, 178, 178, 32)` 는 ==178×178 그림 32장==이다. 한 장을 그리면 그 필터가 어디에 반응했는지 보인다.",
      ex: `
축 순서  (배치, 높이, 너비, 채널)

x[0, :, :, 5]
  0   →  0번 이미지
  :   →  높이 전부
  :   →  너비 전부
  5   →  여섯 번째 채널
결과 shape  →  (178, 178)     # 숫자로 고른 축은 사라진다`,
      code: [
        [String.raw`first_layer_activation = activations[0]`, "첫 층의 출력 `(1, 178, 178, 32)`"],
        [String.raw`import matplotlib.pyplot as plt`, "그림 그리는 도구"],
        [String.raw`plt.matshow(first_layer_activation[0, :, :, 5], cmap="viridis")`, "2D 숫자판을 색으로 그린다. 큰 값일수록 밝다"],
      ],
      trap: "`[..., 5]` 는 `(1, 178, 178)` 이다. 배치 축까지 없애려면 맨 앞에 `0` 을 적는다.",
    },
    {
      id: "depth", t: "얕은 층은 가장자리, 깊은 층은 개념",
      key: "깊어질수록 '어떻게 생겼나'는 줄고 ==무엇이 들어 있나==만 남는다. 깊은 층에는 전부 0인 빈 채널이 늘어난다.",
      ex: `
첫 층      (178, 178, 32)     # 가장자리 · 원본 사진이 거의 보인다
…
마지막 층  (  7,   7, 256)    # 고양이 귀 · 눈 같은 개념 · 눈으로 읽기 어렵다

크기는 줄고 (178 → 7), 채널은 는다 (32 → 256)`,
      fig: ROW(M([[0, 0, 0], [0, 7, 9], [0, 8, 0]], { cap: "켜진 채널: 그 무늬가 여기 있다" }), " ", M([[0, 0, 0], [0, 0, 0], [0, 0, 0]], { cap: "빈 채널: 이 그림엔 그 무늬가 없다", cls: "b" })),
      code: [
        [String.raw`for a in activations:`, "층마다 하나씩 꺼낸다"],
        [String.raw`    print(a.shape)`, "→ `(1, 178, 178, 32)` … `(1, 7, 7, 256)`"],
      ],
      trap: "빈 채널은 고장이 아니다. 그 필터가 찾는 무늬가 이 이미지에 없다는 뜻이다.",
    },
    {
      id: "input-ascent", t: "필터 시각화 = 가중치가 아니라 입력을 고친다",
      key: "가중치는 그대로 두고 ==이미지의 픽셀==을 고친다. 값을 키우는 쪽이라 빼지 않고 `+=` 로 더한다.",
      ex: `
훈련          w     -= lr × 기울기     # 가중치를 고쳐 손실을 줄인다
필터 시각화    image += lr × 기울기     # 이미지를 고쳐 필터 반응을 키운다

image = [0.5, 0.5]   기울기 = [0.6, -0.8]   lr = 0.1
→  [0.5 + 0.06, 0.5 - 0.08]  =  [0.56, 0.42]`,
      code: [
        [String.raw`@tf.function`, "아래 함수를 빠른 그래프로 바꿔 준다(장식자)"],
        [String.raw`def gradient_ascent_step(image, filter_index, learning_rate):`, ""],
        [String.raw`    with tf.GradientTape() as tape:`, "`with` 블록 안의 계산을 기록한다"],
        [String.raw`        tape.watch(image)`, "image 는 가중치가 아니므로 '이것도 지켜보라'고 알린다"],
        [String.raw`        loss = compute_loss(image, filter_index)`, "이 필터가 얼마나 켜졌나(숫자 하나)"],
        [String.raw`    grads = tape.gradient(loss, image)`, "픽셀마다의 기울기. image 와 같은 shape"],
        [String.raw`    grads = ops.normalize(grads)`, "기울기의 크기를 1로 맞춘다. 보폭이 고르게"],
        [String.raw`    image += learning_rate * grads`, "==더한다== = 상승"],
        [String.raw`    return image`, ""],
      ],
      trap: "이름은 `loss` 지만 여기서는 줄이는 값이 아니라 키우는 값이다.",
    },
    {
      id: "filter-loss", t: "키울 값 = 그 필터 채널의 평균",
      key: "층 출력에서 ==채널 하나==만 골라 평균을 낸다. 빈 회색 그림에서 시작해 30번 올리면 그 필터가 좋아하는 무늬가 나온다.",
      fig: ROW(M([[0, 0, 0, 0], [0, 1, 3, 0], [0, 0, 4, 0], [0, 0, 0, 0]], { cap: "채널 하나 (4, 4)", hi: [[1, 1], [1, 2], [2, 1], [2, 2]] }), "[1:-1, 1:-1] →", M([[1, 3], [0, 4]], { cap: "테두리를 버린다", cls: "b" }), "mean →", M([2], { cap: "(1+3+0+4) ÷ 4", cls: "c" })),
      code: [
        [String.raw`feature_extractor = keras.Model(
    inputs=model.input, outputs=layer.output
)`, "입력 → 고른 층 하나의 출력"],
        [String.raw`def compute_loss(image, filter_index):`, ""],
        [String.raw`    activation = feature_extractor(image)`, "`(1, 높이, 너비, 채널)`"],
        [String.raw`    filter_activation = activation[:, 2:-2, 2:-2, filter_index]`, "채널 하나만. `2:-2` 는 테두리 2칸씩 버린다"],
        [String.raw`    return ops.mean(filter_activation)`, "평균 → 숫자 하나"],
        [String.raw`image = keras.random.uniform(
    minval=0.4, maxval=0.6, shape=(1, 200, 200, 3)
)`, "0.4~0.6 의 회색 잡음 한 장"],
        [String.raw`for i in range(30):`, "30번 반복"],
        [String.raw`    image = gradient_ascent_step(image, filter_index, 10.0)`, "학습률 10 으로 한 걸음씩 올린다"],
      ],
      trap: "필터의 가중치를 그리는 것이 아니다. 그 필터를 가장 세게 켜는 **입력**을 그린다.",
    },
    {
      id: "gradcam-weights", t: "Grad-CAM ① 채널 중요도 = 기울기의 평균",
      key: "클래스 점수를 마지막 합성곱 지도로 미분하고 ==채널마다 평균==한다. 그 숫자가 '이 채널이 이 클래스에 얼마나 중요한가'다.",
      fig: ROW(M([[1.0, 0.6], [0.8, 0.8]], { cap: "채널 0 의 기울기" }), "평균 →", M([0.8], { cls: "c" }), " ", M([[0.1, 0.3], [0.2, 0.2]], { cap: "채널 1 의 기울기", cls: "b" }), "평균 →", M([0.2], { cls: "c" })),
      ex: `
(1.0 + 0.6 + 0.8 + 0.8) ÷ 4  →  0.8
(0.1 + 0.3 + 0.2 + 0.2) ÷ 4  →  0.2
pooled_grads  →  [0.8, 0.2]          # 채널 수만큼의 숫자`,
      code: [
        [String.raw`last_conv_layer_output = last_conv_layer_model(img_array)`, "입력 → 마지막 합성곱 지도 `(1, h, w, 채널)`"],
        [String.raw`with tf.GradientTape() as tape:`, ""],
        [String.raw`    tape.watch(last_conv_layer_output)`, "이 지도에 대한 기울기를 구할 것이다"],
        [String.raw`    preds = classifier_model(last_conv_layer_output)`, "지도 → 최종 예측 `(1, 클래스 수)`"],
        [String.raw`    top_pred_index = ops.argmax(preds[0])`, "가장 점수 높은 클래스의 번호"],
        [String.raw`    top_class_channel = preds[:, top_pred_index]`, "그 클래스의 점수만"],
        [String.raw`grads = tape.gradient(top_class_channel, last_conv_layer_output)`, "지도와 같은 shape `(1, h, w, 채널)`"],
        [String.raw`pooled_grads = np.mean(grads, axis=(0, 1, 2))`, "배치·높이·너비 축을 없앤다 → `(채널,)`"],
      ],
      trap: "모델을 둘로 자른 이유: 중간 지도를 `watch` 하려면 그 지도가 손에 있어야 한다.",
    },
    {
      id: "gradcam-heatmap", t: "Grad-CAM ② 지도 × 중요도 → 히트맵",
      key: "지도는 '무엇이 어디에', 중요도는 '무엇이 중요한가'다. 곱해서 채널 축으로 평균하면 ==중요한 것이 어디에==가 된다.",
      fig: ROW(M([[4, 2], [0, 0]], { cap: "채널 0 × 0.8" }), "·", M([[0, 0], [0, 6]], { cap: "채널 1 × 0.2", cls: "b" }), "평균 →", M([[1.6, 0.8], [0, 0.6]], { cap: "히트맵", cls: "c", hi: [[0, 0]] }), "÷ 최댓값 →", M([[1, 0.5], [0, 0.375]], { cap: "0 ~ 1", cls: "d", hi: [[0, 0]] })),
      ex: `
왼쪽 위   (4 × 0.8 + 0 × 0.2) ÷ 2  →  1.6
오른쪽 아래 (0 × 0.8 + 6 × 0.2) ÷ 2  →  0.6     # 값은 6으로 컸지만 덜 중요한 채널`,
      code: [
        [String.raw`last_conv_layer_output = last_conv_layer_output[0].copy()`, "배치 축을 뗀다 → `(h, w, 채널)`"],
        [String.raw`for i in range(pooled_grads.shape[-1]):`, "채널마다"],
        [String.raw`    last_conv_layer_output[:, :, i] *= pooled_grads[i]`, "i번 지도 전체에 i번 중요도를 곱한다"],
        [String.raw`heatmap = np.mean(last_conv_layer_output, axis=-1)`, "채널 축을 없앤다 → `(h, w)`"],
        [String.raw`heatmap = np.maximum(heatmap, 0)`, "음수는 0으로"],
        [String.raw`heatmap /= np.max(heatmap)`, "최댓값으로 나눠 0~1 로"],
      ],
      trap: "지도만 그리면 모든 클래스에 공통인 그림이다. 기울기를 곱해야 **그 클래스**의 근거가 된다.",
    },
    {
      id: "overlay", t: "히트맵을 원본에 겹친다",
      key: "0~1 숫자판을 ==색으로 바꾸고, 원본 크기로 늘리고, 흐리게 더한다.==",
      ex: `
히트맵          [[1.0, 0.5], [0.0, 0.375]]     # 지도 크기 그대로라 작다
× 255 → uint8   [[255, 127], [0, 95]]          # 색 번호로 쓴다
색 표에서 찾기   (2, 2)  →  (2, 2, 3)           # 번호마다 RGB 3개
원본 크기로 늘림  →  (원본 높이, 원본 너비, 3)
겹치기          색 × 0.4 + 원본`,
      code: [
        [String.raw`heatmap = np.uint8(255 * heatmap)`, "0~1 → 0~255 정수"],
        [String.raw`jet = cm.get_cmap("jet")`, "파랑→빨강 색 표. `cm` 은 `matplotlib.cm`"],
        [String.raw`jet_colors = jet(np.arange(256))[:, :3]`, "번호 0~255 의 색. 4번째 칸(투명도)은 버린다 → `(256, 3)`"],
        [String.raw`jet_heatmap = jet_colors[heatmap]`, "칸마다 번호를 색으로 바꾼다 → `(h, w, 3)`"],
        [String.raw`jet_heatmap = keras.utils.array_to_img(jet_heatmap)`, "배열 → 이미지 객체"],
        [String.raw`jet_heatmap = jet_heatmap.resize((img.shape[1], img.shape[0]))`, "원본 크기로. `resize` 는 (너비, 높이) 순서"],
        [String.raw`jet_heatmap = keras.utils.img_to_array(jet_heatmap)`, "다시 배열로"],
        [String.raw`superimposed_img = jet_heatmap * 0.4 + img`, "40% 세기로 원본에 더한다"],
      ],
      trap: "Grad-CAM 은 **어디**를 봤는지만 알려 준다. **왜** 그렇게 판단했는지는 말하지 않는다.",
    },
    {
      id: "latent", t: "잠재 공간 = 이미지마다 점 하나",
      key: "분류 층 바로 앞의 출력 벡터를 ==2차원으로 줄여 점으로== 찍는다. 같은 클래스는 모이고, 섞인 곳이 모델이 헷갈리는 곳이다.",
      fig: `
<svg viewBox="0 0 560 190" width="560" role="img" aria-label="잠재 공간에서 같은 클래스의 점이 모여 있다">
  <rect x="20" y="10" width="300" height="170" fill="none" stroke="currentColor" stroke-width="1.5"/>
  <g fill="#3b7dd8"><circle cx="70" cy="50" r="6"/><circle cx="90" cy="62" r="6"/><circle cx="64" cy="76" r="6"/><circle cx="98" cy="42" r="6"/><circle cx="176" cy="112" r="6"/></g>
  <g fill="#d8452f"><circle cx="250" cy="130" r="6"/><circle cx="270" cy="146" r="6"/><circle cx="240" cy="152" r="6"/><circle cx="276" cy="122" r="6"/><circle cx="190" cy="100" r="6"/></g>
  <ellipse cx="183" cy="106" rx="26" ry="20" fill="none" stroke="currentColor" stroke-dasharray="4 3"/>
  <g font-size="14" fill="currentColor">
    <text x="60" y="30">고양이</text><text x="236" y="108">강아지</text><text x="150" y="146" font-size="12">섞인 곳 = 헷갈린다</text>
    <text x="345" y="46" font-family="monospace">이미지 1장  →  (2048,)</text>
    <text x="345" y="74" font-family="monospace">1000장     →  (1000, 2048)</text>
    <text x="345" y="102" font-family="monospace">2차원으로  →  (1000, 2)</text>
    <text x="345" y="140" font-weight="700">가까운 점 = 비슷한 이미지</text>
  </g>
</svg>`,
      code: [
        [String.raw`feature_extractor = keras.Model(
    inputs=model.input, outputs=layer.output
)`, "입력 → 분류 층 바로 앞 층의 출력. 필터 시각화와 같은 수법"],
        [String.raw`features = feature_extractor.predict(images)`, "이미지마다 벡터 하나 → `(이미지 수, 벡터 길이)`"],
      ],
      trap: "2048 은 예시 숫자다. 층마다 수백~수천이다.",
    },
  ],
});

LAB.add({
  id: "segmentation", g: "vision", name: "이미지 분할", en: "Image segmentation",
  one: "이미지 전체가 아니라 픽셀 하나하나에 레이블을 붙인다.",
  needs: ["conv2d", "pooling", "convnet", "loss"],
  mods: [
    {
      id: "tasks", t: "분류 · 분할 · 탐지 = 출력의 모양이 다르다",
      key: "분류는 ==이미지에 답 하나==, 분할은 ==픽셀마다 답 하나==, 탐지는 ==물체마다 상자 하나==다.",
      ex: `
입력은 전부 (200, 200, 3) 이미지 한 장

분류   "고양이"                  →  (클래스 수,)
분할   픽셀마다 "고양이 / 배경"   →  (200, 200, 클래스 수)
탐지   상자 + "고양이"           →  물체마다 숫자 4개 + 레이블`,
      code: [
        [String.raw`model.output_shape   # (None, 3)`, "분류: 이미지마다 확률 3개"],
        [String.raw`model.output_shape   # (None, 200, 200, 3)`, "분할: 픽셀마다 확률 3개. 높이·너비가 입력과 같다"],
        [String.raw`outputs["box"].shape  # (None, 6, 6, 5)`, "탐지: 격자 칸마다 상자 4개 값 + 신뢰도 1개"],
      ],
      trap: "고양이 2마리를 '고양이' 하나로 칠하면 시맨틱 분할, 1번·2번으로 가르면 인스턴스 분할이다.",
    },
    {
      id: "mask", t: "마스크 = 픽셀마다 클래스 번호가 적힌 판",
      key: "정답은 이미지와 ==같은 크기의 숫자판==이다. 칸의 값은 색이 아니라 클래스 번호다.",
      fig: ROW(M([[1, 1, 1, 1], [1, 2, 2, 2], [1, 2, 0, 0], [1, 2, 0, 0]], { cap: "마스크 (4, 4) · 0 동물 · 1 배경 · 2 윤곽선", hi: [[2, 2], [2, 3], [3, 2], [3, 3]] })),
      ex: `
파일에 든 값   1 전경 · 2 배경 · 3 윤곽선
1 을 뺀다  →  0 전경 · 1 배경 · 2 윤곽선     # 클래스 번호는 0부터`,
      code: [
        [String.raw`def path_to_target(path):`, ""],
        [String.raw`    img = img_to_array(
        load_img(path, target_size=img_size, color_mode="grayscale")
    )`, "마스크 파일을 흑백 한 장으로 읽는다 → `(200, 200, 1)`"],
        [String.raw`    img = img.astype("uint8") - 1`, "정수로 바꾸고 1을 뺀다 → 값이 0, 1, 2"],
        [String.raw`    return img`, ""],
        [String.raw`input_imgs = np.zeros((num_imgs,) + img_size + (3,), dtype="float32")`, "튜플 잇기: `(7390,) + (200, 200) + (3,)` → `(7390, 200, 200, 3)`"],
        [String.raw`targets = np.zeros((num_imgs,) + img_size + (1,), dtype="uint8")`, "정답 판 → `(7390, 200, 200, 1)`"],
      ],
      trap: "마스크를 255로 나누면 안 된다. 번호 0·1·2 가 전부 0 근처로 뭉개진다.",
    },
    {
      id: "down", t: "앞 절반: strides=2 로 줄인다",
      key: "`padding=\"same\"` 이면 크기는 ==입력 ÷ 스트라이드==다. 세 번 줄여 200 → 25.",
      ex: `
(200, 200,   3)
(100, 100,  64)     # strides=2
( 50,  50, 128)     # strides=2
( 25,  25, 256)     # strides=2

판은 작아지고 (200 → 25), 채널은 늘어난다 (3 → 256)`,
      code: [
        [String.raw`inputs = keras.Input(shape=img_size + (3,))`, "`(200, 200) + (3,)` → `(200, 200, 3)`"],
        [String.raw`x = Rescaling(1.0 / 255)(inputs)`, "0~255 → 0~1"],
        [String.raw`x = Conv2D(64, 3, strides=2, activation="relu", padding="same")(x)`, "→ `(100, 100, 64)`"],
        [String.raw`x = Conv2D(64, 3, activation="relu", padding="same")(x)`, "크기 그대로"],
        [String.raw`x = Conv2D(128, 3, strides=2, activation="relu", padding="same")(x)`, "→ `(50, 50, 128)`"],
        [String.raw`x = Conv2D(128, 3, activation="relu", padding="same")(x)`, ""],
        [String.raw`x = Conv2D(256, 3, strides=2, padding="same", activation="relu")(x)`, "→ `(25, 25, 256)`"],
        [String.raw`x = Conv2D(256, 3, activation="relu", padding="same")(x)`, ""],
      ],
      trap: "`padding=\"same\"` 이 없으면 층마다 2칸씩 깎여서 마지막에 200 으로 돌아오지 못한다.",
    },
    {
      id: "no-pooling", t: "풀링을 안 쓰는 이유: 위치가 사라진다",
      key: "최대 풀링은 창에서 가장 큰 값만 남기고 ==그 값이 어디 있었는지를 버린다.== 분할은 위치가 곧 정답이다.",
      fig: ROW(M([[0, 9], [0, 0]], { cap: "오른쪽 위에 9", hi: [[0, 1]] }), "→", M([9], { cls: "c" }), " ", M([[0, 0], [9, 0]], { cap: "왼쪽 아래에 9", cls: "b", hi: [[1, 0]] }), "→", M([9], { cls: "c" })),
      ex: `
서로 다른 두 판이 풀링을 지나면 똑같이 9     # 어디였는지 구별할 수 없다`,
      code: [
        [String.raw`x = layers.MaxPooling2D(2)(x)`, "분류에서 쓰던 줄이기. 창 안의 최댓값만 남긴다"],
        [String.raw`x = Conv2D(64, 3, strides=2, activation="relu", padding="same")(x)`, "분할에서 쓰는 줄이기. 줄이는 방법 자체를 가중치로 배운다"],
      ],
      trap: "분류에서는 위치가 필요 없어서 풀링으로 충분했다.",
    },
    {
      id: "up", t: "뒤 절반: Conv2DTranspose 로 다시 키운다",
      key: "크기는 ==입력 × 스트라이드==다. 입력 한 칸이 출력에 필터 모양대로 찍힌다.",
      fig: ROW(M([[1, 0], [0, 2]], { cap: "입력 (2, 2)" }), "필터", M([[1, 2], [3, 4]], { cap: "(2, 2)", cls: "b" }), "strides=2 →", M([[1, 2, 0, 0], [3, 4, 0, 0], [0, 0, 2, 4], [0, 0, 6, 8]], { cap: "출력 (4, 4)", cls: "c", hi: [[2, 2], [2, 3], [3, 2], [3, 3]] })),
      ex: `
입력의 2  →  필터 × 2 = [[2, 4], [6, 8]] 가 그 자리에 찍힌다

(25, 25, 256) → (50, 50, 256) → (100, 100, 128) → (200, 200, 64)`,
      code: [
        [String.raw`x = Conv2DTranspose(256, 3, activation="relu", padding="same")(x)`, "크기 그대로 `(25, 25, 256)`"],
        [String.raw`x = Conv2DTranspose(
    256, 3, strides=2, activation="relu", padding="same")(x)`, "→ `(50, 50, 256)`"],
        [String.raw`x = Conv2DTranspose(128, 3, activation="relu", padding="same")(x)`, ""],
        [String.raw`x = Conv2DTranspose(
    128, 3, strides=2, activation="relu", padding="same")(x)`, "→ `(100, 100, 128)`"],
        [String.raw`x = Conv2DTranspose(64, 3, activation="relu", padding="same")(x)`, ""],
        [String.raw`x = Conv2DTranspose(
    64, 3, strides=2, activation="relu", padding="same")(x)`, "→ `(200, 200, 64)`  입력 크기로 돌아왔다"],
      ],
      trap: "그림은 필터 2×2 로 단순화했다. 필터가 3×3 이면 찍힌 자리가 겹치고, 겹친 칸은 더한다.",
    },
    {
      id: "output", t: "마지막 층: 픽셀마다 소프트맥스",
      key: "출력 `(200, 200, 3)` 은 ==픽셀 40,000개가 각자 3지선다==를 푼 것이다. 손실도 분류와 같은 것을 픽셀마다 계산한다.",
      ex: `
픽셀 하나의 출력  [0.7, 0.2, 0.1]     # 합 = 1
argmax          →  0  (동물)
정답이 0 이면 손실  -ln(0.7)  →  0.36
정답이 2 이면 손실  -ln(0.1)  →  2.30

전체 손실 = 픽셀 40,000개 손실의 평균`,
      code: [
        [String.raw`outputs = Conv2D(
    num_classes, 3, activation="softmax", padding="same")(x)`, "필터 수 = 클래스 수. `(200, 200, 64) → (200, 200, 3)`"],
        [String.raw`model = keras.Model(inputs, outputs)`, ""],
        [String.raw`model.compile(
    optimizer="adam",
    loss="sparse_categorical_crossentropy",
    metrics=[foreground_iou],
)`, "정답이 정수 번호(0·1·2)라서 `sparse_` 가 붙은 손실"],
        [String.raw`mask = np.argmax(pred, axis=-1)`, "픽셀마다 가장 큰 확률의 번호 → `(200, 200)`"],
      ],
      trap: "소프트맥스는 마지막 축(채널)에 대해 계산된다. 픽셀끼리는 서로 섞이지 않는다.",
    },
    {
      id: "iou", t: "IoU = 겹친 칸 ÷ 합친 칸",
      key: "예측과 정답이 ==둘 다 칠한 칸==을 ==둘 중 하나라도 칠한 칸==으로 나눈다. 0은 안 겹침, 1은 완전 일치.",
      fig: ROW(M([[0, 0, 0, 0], [0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]], { cap: "정답: 4칸", hi: [[1, 2], [2, 2]] }), " ", M([[0, 0, 0, 0], [0, 0, 1, 1], [0, 0, 1, 1], [0, 0, 0, 0]], { cap: "예측: 4칸", cls: "b", hi: [[1, 2], [2, 2]] })),
      ex: `
겹친 칸    2
합친 칸    4 + 4 - 2 = 6
IoU       2 ÷ 6  →  0.33

정확도     맞은 칸 12 ÷ 16  →  0.75     # 배경이 많아서 높게 나온다`,
      code: [
        [String.raw`inter = np.sum((y_true == 1) & (y_pred == 1))`, "둘 다 1인 칸 수. `&` 는 칸마다 '그리고' → `2`"],
        [String.raw`union = np.sum((y_true == 1) | (y_pred == 1))`, "하나라도 1인 칸 수. `|` 는 칸마다 '또는' → `6`"],
        [String.raw`inter / union`, "→ `0.33`"],
        [String.raw`foreground_iou = keras.metrics.IoU(
    num_classes=3,
    target_class_ids=(0,),
    name="foreground_iou",
    sparse_y_true=True,
    sparse_y_pred=False,
)`, "케라스 지표. 클래스 0(동물)만 잰다. 예측은 확률이라 `sparse_y_pred=False`"],
      ],
      trap: "전부 배경이라고 답해도 정확도는 12 ÷ 16 = 0.75 다. IoU 는 0 이다.",
    },
    {
      id: "sam-prompt", t: "SAM: 프롬프트를 주면 그 물체의 마스크",
      key: "클래스 목록이 없다. ==점 하나나 상자 하나==로 '이 물체'를 가리키면 그 물체의 마스크를 낸다.",
      ex: `
점 프롬프트    좌표 [[580, 450]]  +  레이블 [1]     # 1 = 전경
상자 프롬프트  [[520, 180],      # 왼쪽 위 (x, y)
               [770, 420]]      # 오른쪽 아래 (x, y)
              →  너비 250, 높이 240

이미지 인코더 + 프롬프트 인코더  →  마스크 디코더  →  마스크`,
      code: [
        [String.raw`input_point = np.array([[580, 450]])`, "점 1개 → shape `(1, 2)`"],
        [String.raw`input_label = np.array([1])`, "그 점이 전경이라는 표시 → `(1,)`"],
        [String.raw`input_box = np.array(
    [
        [520, 180],
        [770, 420],
    ]
)`, "상자 = 모서리 두 점 → `(2, 2)`"],
      ],
      trap: "훈련 때 본 적 없는 종류의 물체에도 통한다. 이름이 아니라 위치로 묻기 때문이다.",
    },
    {
      id: "sam-predict", t: "SAM 출력: 후보 여러 개 중에서 고른다",
      key: "점 하나는 모호해서(복숭아 하나? 그릇 전체?) ==마스크 후보를 여러 개== 낸다. 0보다 큰 칸이 그 물체다.",
      ex: `
마스크 원본   [[-2.1, 0.5],          > 0.0   [[False, True ],
              [ 3.0, -0.3]]         →        [True,  False]]

np.array([[580, 450]])  (1, 2)  →  expand_dims(axis=0)  →  (1, 1, 2)   # 배치 축`,
      code: [
        [String.raw`outputs = model.predict(
    {
        "images": ops.expand_dims(image, axis=0),
        "points": ops.expand_dims(input_point, axis=0),
        "labels": ops.expand_dims(input_label, axis=0),
    }
)`, "입력이 딕셔너리다. 셋 다 맨 앞에 배치 축을 붙인다"],
        [String.raw`mask = outputs["masks"][0][index]`, "0번 이미지의 `index` 번 후보"],
        [String.raw`mask = np.expand_dims(mask, axis=-1)`, "맨 뒤에 채널 축 → `(h, w, 1)`"],
        [String.raw`mask = resize_and_pad(mask)`, "원본 이미지 크기에 맞춘다(책의 도우미 함수)"],
        [String.raw`mask = ops.convert_to_numpy(mask) > 0.0`, "0보다 크면 True → 참/거짓 판"],
      ],
      trap: "이미지 인코딩이 가장 무겁다. 한 번 해 두면 프롬프트만 바꿔 빠르게 다시 묻는다.",
    },
  ],
});

LAB.add({
  id: "detection", g: "vision", name: "객체 탐지", en: "Object detection",
  one: "물체마다 상자 하나와 레이블 하나. 상자는 숫자 4개다.",
  needs: ["convnet", "pretrained", "segmentation"],
  mods: [
    {
      id: "box-format", t: "상자 = 숫자 4개. 적는 방식이 여러 가지다",
      key: "같은 상자를 ==모서리 둘==로도, ==모서리 + 크기==로도, ==중심 + 크기==로도 적는다. 코드가 어느 형식인지부터 확인한다.",
      ex: `
이미지 10 × 10 안의 같은 상자 하나

xyxy      (2, 3, 6, 5)            # 왼쪽 위 x, y · 오른쪽 아래 x, y
xywh      (2, 3, 4, 2)            # 왼쪽 위 x, y · 너비, 높이
중심      (4, 4, 4, 2)            # 중심 x, y · 너비, 높이
rel_xywh  (0.2, 0.3, 0.4, 0.2)    # xywh ÷ 이미지 크기 → 0 ~ 1`,
      code: [
        [String.raw`x1, y1, x2, y2 = 2, 3, 6, 5`, "xyxy. 튜플 풀기"],
        [String.raw`w, h = x2 - x1, y2 - y1`, "너비 `4`, 높이 `2` → xywh 는 `(2, 3, 4, 2)`"],
        [String.raw`cx, cy = x1 + w / 2, y1 + h / 2`, "중심 `(4.0, 4.0)`"],
        [String.raw`scale = 1.0 / max(width, height)`, "이미지의 긴 변으로 나눌 준비 → `0.1`"],
        [String.raw`x, y, w, h = [v * scale for v in box]`, "컴프리헨션: 4개 값에 전부 곱한다 → `[0.2, 0.3, 0.4, 0.2]`"],
      ],
      trap: "`(2, 3, 6, 5)` 를 xywh 로 읽으면 너비 6짜리 전혀 다른 상자가 된다.",
    },
    {
      id: "iou", t: "IoU = 겹친 넓이 ÷ 합친 넓이",
      key: "겹친 부분의 ==왼쪽은 둘 중 큰 값, 오른쪽은 둘 중 작은 값==이다. 합친 넓이 = 넓이1 + 넓이2 − 겹친 넓이.",
      fig: `
<svg viewBox="0 0 600 200" width="600" role="img" aria-label="4×4 상자 두 개가 한 칸씩 어긋나 3×3 만큼 겹친다">
  <g stroke="currentColor" stroke-width="2">
    <rect x="40" y="20" width="120" height="120" fill="#bcd6f5" fill-opacity=".6"/>
    <rect x="70" y="50" width="120" height="120" fill="#f6c1b7" fill-opacity=".6"/>
    <rect x="70" y="50" width="90" height="90" fill="#b9a0e6"/>
  </g>
  <g font-size="13" fill="currentColor">
    <text x="46" y="38">정답 3~7</text><text x="118" y="164">예측 4~8</text><text x="115" y="100" text-anchor="middle" font-weight="700">3 × 3</text>
  </g>
  <g font-size="15" fill="currentColor" font-family="monospace">
    <text x="230" y="34">정답 (5, 5, 4, 4)   예측 (6, 6, 4, 4)</text>
    <text x="230" y="66">왼쪽   max(3, 4) = 4</text>
    <text x="230" y="90">오른쪽 min(7, 8) = 7   → 너비 3</text>
    <text x="230" y="114">겹친 넓이  3 × 3 = 9</text>
    <text x="230" y="138">합친 넓이  16 + 16 - 9 = 23</text>
    <text x="230" y="170" font-weight="700" font-size="18">IoU = 9 ÷ 23 = 0.39</text>
  </g>
</svg>`,
      code: [
        [String.raw`def intersection(box1, box2):
    cx1, cy1, w1, h1 = unpack(box1)
    cx2, cy2, w2, h2 = unpack(box2)`, "상자는 (중심 x, 중심 y, 너비, 높이). `unpack` 은 마지막 축을 4개로 푼다"],
        [String.raw`    left = ops.maximum(cx1 - w1 / 2, cx2 - w2 / 2)`, "두 왼쪽 변 중 큰 쪽 → `max(3, 4) = 4`"],
        [String.raw`    bottom = ops.maximum(cy1 - h1 / 2, cy2 - h2 / 2)`, "y 도 똑같이. 두 아래 변 중 큰 쪽 → `max(3, 4) = 4`"],
        [String.raw`    right = ops.minimum(cx1 + w1 / 2, cx2 + w2 / 2)`, "두 오른쪽 변 중 작은 쪽 → `min(7, 8) = 7`"],
        [String.raw`    top = ops.minimum(cy1 + h1 / 2, cy2 + h2 / 2)`, "두 위 변 중 작은 쪽 → `min(7, 8) = 7`"],
        [String.raw`    return ops.maximum(0.0, right - left) * ops.maximum(0.0, top - bottom)`, "`3 × 3 = 9`. 안 겹치면 음수가 되므로 0으로 막는다"],
        [String.raw`intersection_area = intersection(box1, box2)`, "→ `9`"],
        [String.raw`a1 = ops.maximum(w1, 0.0) * ops.maximum(h1, 0.0)`, "상자 1의 넓이 → `16`"],
        [String.raw`a2 = ops.maximum(w2, 0.0) * ops.maximum(h2, 0.0)`, "→ `16`"],
        [String.raw`union_area = a1 + a2 - intersection_area`, "겹친 곳을 두 번 셌으니 한 번 뺀다 → `23`"],
        [String.raw`iou = ops.divide_no_nan(intersection_area, union_area)`, "0으로 나누면 0을 낸다 → `0.39`"],
      ],
      trap: "한 칸씩만 어긋나도 0.39 다. 보통 0.5 이상이면 맞힌 것으로 친다.",
    },
    {
      id: "stages", t: "2단계는 정확, 1단계는 빠르다",
      key: "2단계는 ==후보 영역을 추린 뒤== 하나씩 분류한다. 1단계는 ==한 번 통과로== 상자와 클래스를 전부 낸다.",
      ex: `
             2단계 (R-CNN 계열)           1단계 (YOLO · RetinaNet)
순서         ① 영역 제안 ② 영역마다 분류    격자의 모든 칸이 동시에 답
모델 통과    영역 수만큼                   1번
장점         정확도                       속도 (실시간)

6 × 6 격자  →  36칸이 한 번에 답한다`,
      code: [
        [String.raw`outputs = model(images)`, "1단계: 정방향 한 번"],
        [String.raw`outputs["box"].shape     # (batch, 6, 6, 5)`, "36칸의 상자가 한꺼번에 나온다"],
        [String.raw`outputs["class"].shape   # (batch, 6, 6, 91)`, "36칸의 클래스 확률도 같이"],
      ],
      trap: "물체 개수는 이미지마다 다르지만 출력 텐서 크기는 고정이다. 그래서 격자라는 틀에 담는다.",
    },
    {
      id: "yolo-output", t: "YOLO 출력 (6, 6, 96) 읽기",
      key: "이미지를 6×6 칸으로 나누고 ==칸마다 숫자 96개==를 낸다. 앞 5개가 상자, 뒤 91개가 클래스다.",
      ex: `
마지막 축 96칸 = 5 + 91

[0] [1]     상자 중심 x, y
[2] [3]     상자 너비, 높이
[4]         신뢰도  (이 칸에 물체가 있나)
[5] ~ [95]  클래스 91개의 확률

6 × 6 × 96  →  숫자 3,456개`,
      code: [
        [String.raw`x = backbone(inputs)`, "사전 훈련된 ResNet. `(448, 448, 3) → (14, 14, 2048)`"],
        [String.raw`x = layers.Conv2D(512, (3, 3), strides=(2, 2))(x)`, "→ `(6, 6, 512)`"],
        [String.raw`x = keras.layers.Flatten()(x)`, "→ `(18432,)`  이미지 전체를 한 줄로"],
        [String.raw`x = layers.Dense(
    2048, activation="relu", kernel_initializer="glorot_normal"
)(x)`, "→ `(2048,)`"],
        [String.raw`x = layers.Dropout(0.5)(x)`, ""],
        [String.raw`x = layers.Dense(grid_size * grid_size * (num_labels + 5))(x)`, "6 × 6 × (91 + 5) → `(3456,)`"],
        [String.raw`x = layers.Reshape((grid_size, grid_size, num_labels + 5))(x)`, "격자 모양으로 접는다 → `(6, 6, 96)`"],
        [String.raw`box_predictions = x[..., :5]`, "`...` 는 앞 축 전부. 마지막 축의 앞 5칸 → `(6, 6, 5)`"],
        [String.raw`class_predictions = layers.Activation("softmax")(x[..., 5:])`, "뒤 91칸 → `(6, 6, 91)`"],
        [String.raw`outputs = {"box": box_predictions, "class": class_predictions}`, "출력이 딕셔너리다. 손실도 이름별로 준다"],
      ],
      trap: "펴서 `Dense` 를 거치므로 칸 하나의 예측도 이미지 전체를 참고한다.",
    },
    {
      id: "target", t: "물체는 중심이 놓인 칸이 책임진다",
      key: "정답도 격자 모양으로 바꾼다. 상자의 ==중심이 속한 칸 하나==에만 상자와 신뢰도 1을 적는다.",
      fig: ROW(M([[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]], { cap: "신뢰도 정답 (6, 6) · 행 3, 열 3 만 1", hi: [[3, 3]] })),
      ex: `
상자 (x 0.30, y 0.50, w 0.40, h 0.30)     # 0 ~ 1 좌표, 모서리 + 크기
중심  (0.30 + 0.20, 0.50 + 0.15)  →  (0.50, 0.65)
칸    (floor(0.50 × 6), floor(0.65 × 6))  →  열 3, 행 3`,
      code: [
        [String.raw`box_array = np.zeros((len(metadata), grid_size, grid_size, 5))`, "전부 0 = '물체 없음' → `(이미지 수, 6, 6, 5)`"],
        [String.raw`for index, sample in enumerate(metadata):`, "`enumerate` 는 (순번, 값) 을 같이 준다"],
        [String.raw`    boxes, labels = sample["boxes"], sample["labels"]`, "이미지 한 장의 상자들과 레이블들"],
        [String.raw`    for box, label in zip(boxes, labels):`, "`zip` 은 두 리스트를 짝지어 준다"],
        [String.raw`        (xi, yi), (grid_box) = to_grid(box)`, "중심이 속한 칸 번호와, 칸 기준으로 바꾼 상자"],
        [String.raw`        box_array[index, yi, xi] = [*grid_box, 1.0]`, "`*` 는 리스트를 풀어 놓는다 → 상자 4개 + 신뢰도 1"],
        [String.raw`        class_array[index, yi, xi] = label`, "그 칸의 클래스 번호"],
      ],
      trap: "인덱스는 `[yi, xi]` 로 행(y)이 먼저다. 좌표는 (x, y), 배열은 [행, 열]이라 자주 뒤집힌다.",
    },
    {
      id: "anchor", t: "앵커 = 칸마다 미리 놓아 둔 기준 상자",
      key: "칸마다 상자를 하나만 내면 한 칸에 중심이 둘일 때 하나를 놓친다. ==모양이 다른 기준 상자 여러 개==마다 예측하게 한다.",
      ex: `
책의 단순 버전   칸마다 상자 1개    6 × 6 × 1  →   36개
앵커 3개라면     칸마다 상자 3개    6 × 6 × 3  →  108개

앵커 모양 예   세로로 긴 것(사람) · 가로로 긴 것(자동차) · 정사각형
모델이 내는 것  상자 자체가 아니라 '앵커를 얼마나 옮기고 늘릴지'`,
      trap: "소스코드의 `num_anchors` 는 칸 하나가 내는 상자 수다. 출력 마지막 축이 그만큼 곱해진다.",
    },
    {
      id: "nms", t: "NMS = 겹치는 상자 중 점수 높은 것만 남긴다",
      key: "점수 1등을 채택하고, ==그것과 IoU 가 큰 상자를 지운다.== 남은 것으로 반복한다.",
      ex: `
상자  점수   A와 IoU   C와 IoU        문턱 0.5
A     0.9      -       0.05
B     0.8     0.7      0.02     # A 와 겹친다 → 삭제
C     0.6     0.05      -
D     0.5     0.1      0.6      # C 와 겹친다 → 삭제

① A 채택, B 삭제   ② 남은 최고 C 채택, D 삭제   →  A, C     # 물체 2개`,
      code: [
        [String.raw`predictions = detector.predict(image)`, "KerasHub 탐지기는 NMS 까지 끝낸 결과를 준다"],
        [String.raw`num_detections = predictions["num_detections"][0]`, "0번 이미지에서 NMS 뒤에 남은 상자 수"],
      ],
      trap: "B 는 점수가 0.8 로 C 보다 높아도 지워진다. 점수가 아니라 **겹침**으로 지운다.",
    },
    {
      id: "fpn", t: "RetinaNet: 여러 해상도에서 동시에 예측",
      key: "깊은 층의 지도는 작아서 ==작은 물체가 한 칸보다 작아져 사라진다.== 깊은 층 특성을 키워 얕은 층과 합치고, 배율마다 예측한다.",
      ex: `
입력 512 × 512 일 때 특성 맵 (예)

64 × 64   해상도 높음 · 칸이 촘촘   →  작은 물체
32 × 32
16 × 16   해상도 낮음 · 의미 풍부   →  큰 물체

초점 손실  쉬운 샘플(p = 0.9)의 손실을 (1 - 0.9)² = 0.01 배로 줄인다`,
      code: [
        [String.raw`detector = keras_hub.models.ObjectDetector.from_preset(
    "retinanet_resnet50_fpn_v2_coco",
    bounding_box_format="rel_xywh",
)`, "이름 읽기: RetinaNet · 백본 ResNet50 · 특성 피라미드(fpn) · COCO 로 훈련"],
      ],
      trap: "배경 칸이 압도적으로 많다. YOLO 는 그 칸의 가중치를 0.5 로 낮추고, RetinaNet 은 초점 손실을 쓴다.",
    },
    {
      id: "use", t: "사전 훈련 탐지기: 결과 딕셔너리 읽기",
      key: "결과는 ==상자 · 레이블 · 개수==가 든 딕셔너리다. 개수만큼만 돌면서 꺼낸다.",
      ex: `
predictions["boxes"][0][i]     →  i번 상자  [0.2, 0.3, 0.4, 0.2]     # rel_xywh
predictions["labels"][0][i]    →  i번 클래스 번호
predictions["num_detections"]  →  [2]                               # 이미지마다 개수

640 × 480 이미지라면  x = 0.2 × 640 = 128,  w = 0.4 × 640 = 256`,
      code: [
        [String.raw`predictions = detector.predict(image)`, ""],
        [String.raw`num_detections = predictions["num_detections"][0]`, "`[0]` 은 배치의 0번 이미지"],
        [String.raw`for i in range(num_detections):`, "찾은 개수만큼"],
        [String.raw`    box = predictions["boxes"][0][i]`, "숫자 4개. 형식은 불러올 때 정한 `rel_xywh`"],
        [String.raw`    label = predictions["labels"][0][i]`, "클래스 번호"],
        [String.raw`    label_name = keras_hub.utils.coco_id_to_name(label)`, "번호 → 이름"],
        [String.raw`    draw_box(ax, box, label_name, label_to_color(label))`, "상자를 그린다(책의 도우미 함수)"],
      ],
      trap: "`boxes` 배열은 최대 개수만큼 길다. `num_detections` 뒤쪽은 빈 자리라 읽지 않는다.",
    },
  ],
});

LAB.add({
  id: "vae", g: "gen", name: "오토인코더 · VAE", en: "Variational Autoencoder",
  one: "그림을 숫자 몇 개로 누르고, 그 숫자에서 다시 그림을 만든다.",
  needs: ["conv2d", "dense", "segmentation", "loss", "custom-train"],
  mods: [
    {
      id: "latent", t: "잠재 공간 = 그림을 좌표 몇 개로",
      key: "28×28 그림은 숫자 784개다. 이것을 ==숫자 2개(좌표)==로 누른 공간이 잠재 공간이고, 디코더가 좌표를 다시 그림으로 바꾼다.",
      ex: `
그림 (28, 28, 1)  →  인코더  →  [0.3, -1.2]  →  디코더  →  그림 (28, 28, 1)
   숫자 784개                    숫자 2개                    숫자 784개

타깃 = 입력 자신     # 레이블이 필요 없다
새 그림 만들기 = 좌표를 아무거나 골라 디코더에 넣기`,
      code: [
        [String.raw`latent_dim = 2`, "좌표 개수"],
        [String.raw`z_sample = np.array([[0.3, -1.2]])`, "점 하나. 배치 축 포함 `(1, 2)`"],
        [String.raw`x_decoded = vae.decoder.predict(z_sample)`, "좌표 → 그림 `(1, 28, 28, 1)`"],
        [String.raw`digit = x_decoded[0].reshape(28, 28)`, "배치·채널 축을 떼고 `(28, 28)`"],
      ],
      trap: "잠재 벡터 `z` 의 숫자 하나하나에 정해진 뜻은 없다. 모델이 알아서 정한 좌표다.",
    },
    {
      id: "ae-vs-vae", t: "오토인코더는 점, VAE 는 구름",
      key: "보통 오토인코더는 그림을 ==점 하나==로 보내서 점 사이가 비어 있다. VAE 는 ==평균과 분산(구름)==으로 보내서 빈 곳을 메운다.",
      fig: `
<svg viewBox="0 0 600 180" width="600" role="img" aria-label="오토인코더는 점 사이가 비고, VAE는 구름이 겹쳐 빈 곳이 없다">
  <g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="20" y="30" width="250" height="130"/><rect x="330" y="30" width="250" height="130"/></g>
  <g fill="#3b7dd8"><circle cx="80" cy="80" r="5"/><circle cx="210" cy="120" r="5"/><circle cx="190" cy="60" r="5"/></g>
  <text x="140" y="104" font-size="22" fill="#d8452f" font-weight="700">?</text>
  <g fill="#3b7dd8" fill-opacity=".3" stroke="#3b7dd8"><circle cx="410" cy="88" r="42"/><circle cx="490" cy="112" r="42"/><circle cx="478" cy="68" r="38"/></g>
  <g fill="#3b7dd8"><circle cx="410" cy="88" r="4"/><circle cx="490" cy="112" r="4"/><circle cx="478" cy="68" r="4"/></g>
  <g font-size="14" fill="currentColor">
    <text x="20" y="20" font-weight="700">오토인코더: 점 하나</text><text x="330" y="20" font-weight="700">VAE: 평균(점) + 분산(퍼진 정도)</text>
    <text x="100" y="148" font-size="12">사이를 고르면 엉망인 그림</text><text x="372" y="152" font-size="12">어디를 골라도 그럴듯한 그림</text>
  </g>
</svg>`,
      code: [
        [String.raw`z_mean = layers.Dense(latent_dim, name="z_mean")(x)`, "구름의 중심 → `(2,)`"],
        [String.raw`z_log_var = layers.Dense(latent_dim, name="z_log_var")(x)`, "구름이 퍼진 정도(로그 분산) → `(2,)`"],
        [String.raw`encoder = keras.Model(
    image_inputs, [z_mean, z_log_var], name="encoder"
)`, "출력이 2개인 모델"],
      ],
      trap: "VAE 인코더의 출력은 `z` 하나가 아니라 `[z_mean, z_log_var]` 두 개다.",
    },
    {
      id: "encoder", t: "인코더: (28, 28, 1) → 숫자 2개 두 벌",
      key: "strides=2 합성곱 두 번으로 ==28 → 14 → 7== 로 줄이고, 펴서 `Dense` 로 좌표를 낸다.",
      ex: `
(28, 28, 1)
(14, 14, 32)      # Conv2D strides=2
( 7,  7, 64)      # Conv2D strides=2
(3136,)           # Flatten  7 × 7 × 64
(16,)             # Dense
(2,) 와 (2,)      # z_mean, z_log_var`,
      code: [
        [String.raw`image_inputs = keras.Input(shape=(28, 28, 1))`, ""],
        [String.raw`x = layers.Conv2D(32, 3, activation="relu", strides=2, padding="same")(
    image_inputs
)`, "→ `(14, 14, 32)`"],
        [String.raw`x = layers.Conv2D(64, 3, activation="relu", strides=2, padding="same")(x)`, "→ `(7, 7, 64)`"],
        [String.raw`x = layers.Flatten()(x)`, "→ `(3136,)`"],
        [String.raw`x = layers.Dense(16, activation="relu")(x)`, "→ `(16,)`"],
      ],
      trap: "여기서도 풀링 대신 strides 다. 그림을 다시 만들려면 위치 정보가 필요하다.",
    },
    {
      id: "sampler", t: "샘플링: z = 평균 + 표준편차 × ε",
      key: "`exp(0.5 · log_var)` 가 표준편차다. ==같은 그림을 넣어도 z 는 매번 조금 다르다.==",
      ex: `
z_mean = 1.0,  z_log_var = -2.0

표준편차   exp(0.5 × -2.0) = exp(-1)  →  0.37
ε =  0.5   →  z = 1.0 + 0.37 ×  0.5   →  1.18
ε = -1.2   →  z = 1.0 + 0.37 × -1.2   →  0.56

z_log_var = 0  →  표준편차 exp(0) = 1`,
      code: [
        [String.raw`class Sampler(keras.Layer):`, "층을 직접 만든다. `keras.Layer` 를 물려받는다"],
        [String.raw`    def __init__(self, **kwargs):
        super().__init__(**kwargs)`, "`**kwargs`: 받은 이름 붙은 인자를 그대로 부모에게 넘긴다"],
        [String.raw`        self.seed_generator = keras.random.SeedGenerator()`, "난수 상태를 들고 있는 객체"],
        [String.raw`        self.built = True`, "만들 가중치가 없다는 표시"],
        [String.raw`    def call(self, z_mean, z_log_var):`, "층을 호출하면 실행되는 부분"],
        [String.raw`        batch_size = ops.shape(z_mean)[0]`, "배치 크기"],
        [String.raw`        z_size = ops.shape(z_mean)[1]`, "잠재 차원 `2`"],
        [String.raw`        epsilon = keras.random.normal(
            (batch_size, z_size), seed=self.seed_generator
        )`, "평균 0, 표준편차 1 인 난수 → `(batch, 2)`"],
        [String.raw`        return z_mean + ops.exp(0.5 * z_log_var) * epsilon`, "중심 + 퍼진 정도 × 난수"],
      ],
      trap: "분산이 아니라 **로그** 분산을 내는 이유: `Dense` 출력은 음수도 되지만 분산은 양수여야 한다.",
    },
    {
      id: "decoder", t: "디코더: 숫자 2개 → (28, 28, 1)",
      key: "인코더를 거꾸로 한다. `Conv2DTranspose` 로 ==7 → 14 → 28== 로 키우고 sigmoid 로 0~1 픽셀을 낸다.",
      ex: `
(2,)
(3136,)           # Dense  7 × 7 × 64
( 7,  7, 64)      # Reshape
(14, 14, 64)      # Conv2DTranspose strides=2
(28, 28, 32)      # Conv2DTranspose strides=2
(28, 28,  1)      # Conv2D + sigmoid`,
      code: [
        [String.raw`latent_inputs = keras.Input(shape=(latent_dim,))`, "좌표 `(2,)`"],
        [String.raw`x = layers.Dense(7 * 7 * 64, activation="relu")(latent_inputs)`, "→ `(3136,)`"],
        [String.raw`x = layers.Reshape((7, 7, 64))(x)`, "판 모양으로 접는다 → `(7, 7, 64)`"],
        [String.raw`x = layers.Conv2DTranspose(
    64, 3, activation="relu", strides=2, padding="same")(x)`, "→ `(14, 14, 64)`"],
        [String.raw`x = layers.Conv2DTranspose(
    32, 3, activation="relu", strides=2, padding="same")(x)`, "→ `(28, 28, 32)`"],
        [String.raw`decoder_outputs = layers.Conv2D(
    1, 3, activation="sigmoid", padding="same")(x)`, "채널 1장, 값 0~1 → `(28, 28, 1)`"],
        [String.raw`decoder = keras.Model(latent_inputs, decoder_outputs, name="decoder")`, ""],
      ],
      trap: "그림을 만들 때는 디코더만 쓴다. 인코더는 훈련할 때만 필요하다.",
    },
    {
      id: "model", t: "VAE 모델: 손실 계산을 직접 쓴다",
      key: "입력·타깃·손실 하나라는 `fit()` 의 틀에 안 맞는다. ==`compute_loss()` 를 덮어써서== 손실 두 개를 직접 더한다.",
      ex: `
x (28, 28, 1)
→ encoder   →  z_mean (2,),  z_log_var (2,)     # call() 이 내는 y_pred
→ sampler   →  z (2,)
→ decoder   →  복원한 그림 (28, 28, 1)

손실 = 재구성 손실 + KL 손실`,
      code: [
        [String.raw`class VAE(keras.Model):`, "모델을 물려받아 일부만 고친다"],
        [String.raw`    def __init__(self, encoder, decoder, **kwargs):
        super().__init__(**kwargs)`, ""],
        [String.raw`        self.encoder = encoder
        self.decoder = decoder
        self.sampler = Sampler()`, "부품 3개를 들고 있는다"],
        [String.raw`        self.kl_loss_tracker = keras.metrics.Mean(name="kl_loss")`, "배치마다의 값을 평균해 보여 주는 지표"],
        [String.raw`    def call(self, inputs):
        return self.encoder(inputs)`, "정방향은 인코더까지만. 결과가 `y_pred` 로 넘어간다"],
        [String.raw`    def compute_loss(self, x, y, y_pred, sample_weight=None, training=True):
        z_mean, z_log_var = y_pred`, "`fit()` 이 배치마다 부른다. 리스트를 두 변수로 푼다"],
        [String.raw`        reconstruction = self.decoder(self.sampler(z_mean, z_log_var))`, "뽑고 → 그린다. `(batch, 28, 28, 1)`"],
      ],
      trap: "`y` 는 쓰지 않는다. 정답이 입력 `x` 자신이기 때문이다.",
    },
    {
      id: "recon-loss", t: "재구성 손실 = 복원한 그림이 원본과 같은가",
      key: "픽셀마다 이진 크로스엔트로피를 구해 ==그림 한 장 안에서 더하고==, 배치로 평균한다.",
      ex: `
원본 픽셀   복원 픽셀    손실
   1          0.9      -ln(0.9)      →  0.105
   0          0.1      -ln(1 - 0.1)  →  0.105
   1          0.5      -ln(0.5)      →  0.693
                        합           →  0.90

(batch, 28, 28)  →  sum axis=(1, 2)  →  (batch,)  →  mean  →  숫자 하나`,
      code: [
        [String.raw`reconstruction_loss = ops.mean(
    ops.sum(
        keras.losses.binary_crossentropy(x, reconstruction), axis=(1, 2)
    )
)`, "안에서부터: 픽셀별 손실 → 높이·너비로 더함 → 배치 평균"],
        [String.raw`self.reconstruction_loss_tracker.update_state(reconstruction_loss)`, "진행 막대에 보여 줄 값으로 기록"],
      ],
      trap: "평균이 아니라 **합**이라 값이 크다. 픽셀 784개의 손실을 더한 것이다.",
    },
    {
      id: "kl-loss", t: "KL 손실 = 구름을 원점 근처에 고르게",
      key: "구름이 ==평균 0, 분산 1== 에서 벗어난 만큼 벌점이다. 이게 없으면 분산을 0으로 줄여 다시 점이 된다.",
      ex: `
KL = -0.5 × (1 + log_var - mean² - exp(log_var))

mean  log_var
 0      0      -0.5 × (1 + 0 - 0 - 1)          →  0       # 딱 맞다
 1      0      -0.5 × (1 + 0 - 1 - 1)          →  0.5     # 중심이 멀다
 1     -2      -0.5 × (1 - 2 - 1 - 0.135)      →  1.07    # 좁기까지 하다
 0    -10      -0.5 × (1 - 10 - 0 - 0)         →  4.5     # 거의 점`,
      code: [
        [String.raw`kl_loss = -0.5 * (
    1 + z_log_var - ops.square(z_mean) - ops.exp(z_log_var)
)`, "잠재 차원마다 하나 → `(batch, 2)`"],
        [String.raw`total_loss = reconstruction_loss + ops.mean(kl_loss)`, "두 손실을 더한다"],
        [String.raw`self.kl_loss_tracker.update_state(kl_loss)`, ""],
        [String.raw`return total_loss`, "`fit()` 이 이 값을 줄인다"],
      ],
      trap: "두 손실은 서로 당긴다. 재구성은 구름을 좁히려 하고, KL 은 넓혀서 겹치게 하려 한다.",
    },
    {
      id: "walk", t: "잠재 공간을 걸으면 그림이 부드럽게 변한다",
      key: "좌표를 ==격자로 훑으며== 디코딩해 한 장에 붙인다. 숫자가 다른 숫자로 매끄럽게 넘어간다.",
      ex: `
np.linspace(-1, 1, 5)  →  [-1, -0.5, 0, 0.5, 1]     # 같은 간격으로 5개

n = 30  →  좌표 30 × 30 = 900개  →  그림 900장
큰 판 한 변 = 28 × 30 = 840 칸     # figure (840, 840)`,
      code: [
        [String.raw`n = 30
digit_size = 28`, "한 변에 30장, 한 장은 28칸"],
        [String.raw`figure = np.zeros((digit_size * n, digit_size * n))`, "붙여 넣을 큰 판 `(840, 840)`"],
        [String.raw`grid_x = np.linspace(-1, 1, n)`, "-1 부터 1 까지 30개"],
        [String.raw`grid_y = np.linspace(-1, 1, n)[::-1]`, "`[::-1]` 은 뒤집기. 위쪽이 +1 이 되게"],
        [String.raw`for i, yi in enumerate(grid_y):
    for j, xi in enumerate(grid_x):`, "이중 반복: i 는 행, j 는 열"],
        [String.raw`        z_sample = np.array([[xi, yi]])`, "좌표 하나 `(1, 2)`"],
        [String.raw`        x_decoded = vae.decoder.predict(z_sample)`, "그림 한 장"],
        [String.raw`        digit = x_decoded[0].reshape(digit_size, digit_size)`, "`(28, 28)`"],
        [String.raw`        figure[
            i * digit_size : (i + 1) * digit_size,
            j * digit_size : (j + 1) * digit_size,
        ] = digit`, "i행 j열 자리에 28×28 을 붙인다"],
      ],
      trap: "VAE 가 만든 그림은 흐릿하다. 선명한 그림은 디퓨전이 만든다.",
    },
  ],
});

LAB.add({
  id: "diffusion", g: "gen", name: "디퓨전", en: "Diffusion model",
  one: "그림에 섞인 잡음을 맞히게 가르친 뒤, 잡음에서 시작해 조금씩 걷어 낸다.",
  needs: ["vae", "segmentation", "custom-train", "embedding"],
  mods: [
    {
      id: "mix", t: "정방향: 그림 × 신호율 + 잡음 × 잡음율",
      key: "깨끗한 그림과 무작위 잡음을 ==정해진 비율로 섞는다.== 훈련 데이터는 이렇게 스스로 만든다.",
      fig: ROW(M([1.0, 0.0], { cap: "그림" }), "× 0.6 +", M([-0.5, 0.5], { cap: "잡음", cls: "b" }), "× 0.8 =", M([0.2, 0.4], { cap: "섞인 그림", cls: "c" })),
      ex: `
1.0 × 0.6 + (-0.5) × 0.8  =  0.6 - 0.4  →  0.2
0.0 × 0.6 +   0.5  × 0.8  =  0.0 + 0.4  →  0.4`,
      code: [
        [String.raw`noise_masks = keras.random.normal(
    (batch_size, self.image_size, self.image_size, 3),
    seed=self.seed_generator,
)`, "그림과 같은 shape 의 잡음"],
        [String.raw`diffusion_times = keras.random.uniform(
    (batch_size, 1, 1, 1),
    minval=0.0,
    maxval=1.0,
    seed=self.seed_generator,
)`, "그림마다 0~1 숫자 하나. `(batch, 1, 1, 1)` 이라 그림 전체에 브로드캐스팅된다"],
        [String.raw`noise_rates, signal_rates = diffusion_schedule(diffusion_times)`, "시간 → 두 비율"],
        [String.raw`noisy_images = signal_rates * images + noise_rates * noise_masks`, "섞는다"],
      ],
      trap: "잡음을 '더한다'가 아니라 '섞는다'다. 잡음이 늘면 그림은 그만큼 옅어진다.",
    },
    {
      id: "schedule", t: "스케줄: 신호율² + 잡음율² = 1",
      key: "디퓨전 시간 `t`(0~1) 하나가 ==각도 하나==를 정하고, 그 `cos` 이 신호율, `sin` 이 잡음율이다.",
      ex: `
  t     신호율   잡음율
 0.0    0.95    0.31     # 거의 원본
 0.5    0.59    0.80     # 반쯤 묻힘
 1.0    0.02    1.00     # 거의 순수한 잡음

0.6² + 0.8²  =  0.36 + 0.64  →  1`,
      code: [
        [String.raw`def diffusion_schedule(
    diffusion_times,
    min_signal_rate=0.02,
    max_signal_rate=0.95,
):`, "기본값이 있는 인자. 안 주면 0.02 와 0.95"],
        [String.raw`    start_angle = ops.cast(ops.arccos(max_signal_rate), "float32")`, "`cos` 이 0.95 인 각도 (t = 0)"],
        [String.raw`    end_angle = ops.cast(ops.arccos(min_signal_rate), "float32")`, "`cos` 이 0.02 인 각도 (t = 1)"],
        [String.raw`    diffusion_angles = start_angle + diffusion_times * (
        end_angle - start_angle
    )`, "t 에 비례해 두 각도 사이를 간다"],
        [String.raw`    signal_rates = ops.cos(diffusion_angles)`, ""],
        [String.raw`    noise_rates = ops.sin(diffusion_angles)`, "`cos² + sin² = 1` 이라 제곱의 합이 늘 1"],
        [String.raw`    return noise_rates, signal_rates`, "두 값을 튜플로 돌려준다. 순서 주의"],
      ],
      trap: "두 비율의 합이 1이 아니다. **제곱의 합**이 1이다 (0.6 + 0.8 = 1.4).",
    },
    {
      id: "target", t: "모델이 맞히는 것 = 그림이 아니라 잡음",
      key: "섞인 그림을 주고 ==섞여 있는 잡음==을 맞히게 한다. 손실은 예측 잡음과 실제 잡음의 차이다.",
      ex: `
실제 잡음   [-0.5, 0.5]
예측 잡음   [-0.4, 0.3]
차이        [ 0.1, 0.2]   →  평균 0.15     # 이 값을 줄인다`,
      code: [
        [String.raw`pred_images, pred_noise_masks = self.denoise(
    noisy_images, noise_rates, signal_rates
)`, "모델이 잡음을 예측하고, 거기서 원본도 계산한다"],
        [String.raw`return pred_images, pred_noise_masks, noise_masks`, "`call()` 의 출력 3개가 `y_pred` 가 된다"],
        [String.raw`def compute_loss(self, x, y, y_pred, sample_weight=None, training=True):`, "`fit()` 이 배치마다 부른다"],
        [String.raw`    _, pred_noise_masks, noise_masks = y_pred`, "3개로 푼다. `_` 는 '안 쓴다'"],
        [String.raw`    return self.loss(noise_masks, pred_noise_masks)`, "정답 = 실제로 섞은 잡음"],
      ],
      trap: "정답 레이블이 필요 없다. 방금 직접 섞은 잡음이 정답이다.",
    },
    {
      id: "recover", t: "잡음을 알면 원본이 나온다",
      key: "섞는 식을 그림에 대해 풀면 된다: ==(섞인 그림 − 잡음율 × 잡음) ÷ 신호율.==",
      ex: `
섞인 값 0.2,  신호율 0.6,  잡음율 0.8

잡음을 정확히 -0.5 로 맞히면   (0.2 - 0.8 × -0.5) ÷ 0.6  =  0.6 ÷ 0.6   →  1.0
-0.4 로 조금 틀리면           (0.2 - 0.8 × -0.4) ÷ 0.6  =  0.52 ÷ 0.6  →  0.87

잡음 0.1 틀림  →  원본 0.13 틀림     # 0.8 ÷ 0.6 = 1.33배로 커진다`,
      code: [
        [String.raw`pred_images, pred_noises = self.denoise(
    noisy_images, noise_rates, signal_rates
)`, "잡음 예측 → 위 식으로 원본 추정. 둘을 같이 돌려준다"],
      ],
      trap: "잡음이 많을수록(신호율이 작을수록) 나누는 수가 작아져 추정이 거칠다.",
    },
    {
      id: "generate-loop", t: "역방향: 순수 잡음에서 시작해 t 를 1 → 0 으로",
      key: "한 번에 깨끗하게는 못 만든다. ==조금 덜 시끄럽게==를 여러 번 반복한다.",
      ex: `
diffusion_steps = 4  →  step_size = 1 ÷ 4 = 0.25

step   지금 t     다음 t
 0     1.00   →   0.75
 1     0.75   →   0.50
 2     0.50   →   0.25
 3     0.25   →   0.00`,
      code: [
        [String.raw`def generate(self, num_images, diffusion_steps):`, ""],
        [String.raw`    noisy_images = keras.random.normal(
        (num_images, self.image_size, self.image_size, 3),
        seed=self.seed_generator,
    )`, "시작은 그림이 아니라 순수한 잡음"],
        [String.raw`    step_size = 1.0 / diffusion_steps`, "한 걸음의 크기"],
        [String.raw`    for step in range(diffusion_steps):`, "step = 0, 1, 2, …"],
        [String.raw`        diffusion_times = ops.ones((num_images, 1, 1, 1)) - step * step_size`, "지금 t. 1 에서 시작해 줄어든다"],
        [String.raw`        noise_rates, signal_rates = diffusion_schedule(diffusion_times)`, "지금의 두 비율"],
        [String.raw`        pred_images, pred_noises = self.denoise(
            noisy_images, noise_rates, signal_rates
        )`, "잡음을 예측하고 원본을 추정한다"],
      ],
      trap: "스텝이 많을수록 좋아지지만 스텝마다 모델을 한 번씩 돌린다. 느리다.",
    },
    {
      id: "generate-step", t: "한 걸음 = 추정한 원본에 잡음을 조금 덜 섞는다",
      key: "추정한 원본과 예측한 잡음을 ==다음 t 의 비율로 다시 섞는다.== 잡음 몫이 걸음마다 줄어든다.",
      ex: `
추정 원본 1.0,  예측 잡음 -0.5

지금  (신호 0.02, 잡음 1.00)   0.02 × 1.0 + 1.00 × -0.5  →  -0.48
다음  (신호 0.60, 잡음 0.80)   0.60 × 1.0 + 0.80 × -0.5  →   0.20     # 원본 쪽으로

끝난 뒤 되돌리기   평균 120 + 0.5 × 표준편차 60  →  150     # 0 ~ 255 로`,
      code: [
        [String.raw`next_diffusion_times = diffusion_times - step_size`, "한 걸음 뒤의 t"],
        [String.raw`next_noise_rates, next_signal_rates = diffusion_schedule(
    next_diffusion_times
)`, "한 걸음 뒤의 비율"],
        [String.raw`noisy_images = (
    next_signal_rates * pred_images + next_noise_rates * pred_noises
)`, "다시 섞는다. 다음 반복의 입력이 된다"],
        [String.raw`images = (
    self.normalizer.mean + pred_images * self.normalizer.variance**0.5
)`, "반복이 끝난 뒤: 정규화를 되돌린다. `**0.5` 는 제곱근"],
        [String.raw`return ops.clip(images, 0.0, 255.0)`, "0 미만은 0, 255 초과는 255 로 자른다"],
      ],
      trap: "예측 잡음을 통째로 빼는 것이 아니다. 매번 원본을 새로 추정하고 조금 덜 시끄럽게 다시 섞는다.",
    },
    {
      id: "unet", t: "잡음 제거 모델 = U-Net + 잡음 세기 입력",
      key: "분할 모델처럼 줄였다 키우되, ==줄이는 쪽의 지도를 키우는 쪽에 직접 이어 준다.== 입력은 섞인 그림과 '지금 잡음이 얼마나'다.",
      fig: `
<svg viewBox="0 0 620 200" width="620" role="img" aria-label="U-Net: 줄였다 키우며 같은 크기끼리 지름길로 잇는다">
  <g stroke="currentColor" stroke-width="2" fill="#bfe6f0">
    <rect x="30" y="20" width="26" height="130"/><rect x="120" y="45" width="26" height="80"/><rect x="210" y="65" width="26" height="40"/>
    <rect x="300" y="65" width="26" height="40"/><rect x="390" y="45" width="26" height="80"/><rect x="480" y="20" width="26" height="130"/>
  </g>
  <g stroke="currentColor" stroke-width="1.5" fill="none">
    <path d="M56 85H120M146 85H210M236 85H300M326 85H390M416 85H480"/>
    <path d="M43 20V8H493V20" stroke="#d8452f" stroke-dasharray="5 3"/><path d="M133 45V30H403V45" stroke="#d8452f" stroke-dasharray="5 3"/>
  </g>
  <g font-size="13" fill="currentColor" text-anchor="middle" font-family="monospace">
    <text x="43" y="170">64</text><text x="133" y="170">32</text><text x="223" y="170">16</text><text x="313" y="170">16</text><text x="403" y="170">32</text><text x="493" y="170">64</text>
    <text x="268" y="192" font-family="inherit">한 변의 크기(예시): 줄였다가 → 다시 키운다. 입력과 출력의 크기가 같다</text>
  </g>
  <text x="520" y="14" font-size="13" fill="#d8452f">지름길(이어 붙임)</text>
</svg>`,
      ex: `
지름길에서 이어 붙이면 채널이 더해진다
(32, 32, 64) 와 (32, 32, 64)  →  (32, 32, 128)

입력 ①  섞인 그림      (64, 64, 3)
입력 ②  잡음 세기      숫자 하나          # 많이 섞였을 때와 적을 때 할 일이 다르다
출력    예측한 잡음    (64, 64, 3)        # 잡음도 그림과 같은 크기다`,
      code: [
        [String.raw`pred_images, pred_noises = self.denoise(
    noisy_images, noise_rates, signal_rates
)`, "U-Net 을 부르는 자리. 그림과 함께 비율도 넘긴다"],
      ],
      trap: "분할 모델과 다른 점은 지름길이다. 줄이면서 잃은 세부를 지름길로 되살린다.",
    },
    {
      id: "text-to-image", t: "텍스트-투-이미지 = 부품 3개",
      key: "잡음 제거 모델에 ==글의 임베딩==을 조건으로 더 넣는다. 무거워서 픽셀이 아니라 ==VAE 의 잠재 공간==에서 디퓨전을 한다.",
      ex: `
① 텍스트 인코더   프롬프트 → 임베딩
② 디퓨전 모델     잠재 공간의 잡음 → 프롬프트에 맞게 걷어 낸다
③ VAE 디코더      잠재 표현 → 그림 (512, 512, 3)

픽셀      512 × 512 × 3   →  786,432 개
잠재(예)   64 ×  64 × 16  →   65,536 개     # 12배 작다`,
      code: [
        [String.raw`import keras_hub`, ""],
        [String.raw`height, width = 512, 512`, ""],
        [String.raw`task = keras_hub.models.TextToImage.from_preset(
    "stable_diffusion_3_medium",
    image_shape=(height, width, 3),
    dtype="float16",
)`, "부품 3개가 든 모델을 통째로 불러온다. `float16` 은 메모리를 절반만 쓴다"],
        [String.raw`prompt = "A NASA astraunaut riding an origami elephant in New York City"`, ""],
        [String.raw`task.generate(prompt)`, "글 → 임베딩 → 잡음 걷어 내기 반복 → 디코딩 → 그림"],
      ],
      trap: "훈련은 (그림, 캡션) 쌍으로 한다. 캡션에 맞는 쪽으로 잡음을 걷는 법을 배운다.",
    },
    {
      id: "slerp", t: "프롬프트 사이를 걷는다: 구면 보간",
      key: "텍스트 임베딩 공간도 연속이다. 두 임베딩 사이를 ==각도를 따라== 조금씩 옮기면 그림이 매끄럽게 바뀐다.",
      ex: `
v1 = [1, 0],  v2 = [0, 1],  t = 0.5     # 두 벡터 사이 각도 90°

직선 평균   [0.5, 0.5]        길이 0.71     # 짧아진다
구면 보간   [0.71, 0.71]      길이 1        # 길이가 유지된다

s0 = sin(45°) ÷ sin(90°)  →  0.71,   s1  →  0.71`,
      code: [
        [String.raw`def slerp(t, v1, v2):`, "t = 0 이면 v1, t = 1 이면 v2"],
        [String.raw`    v1_norm = ops.linalg.norm(ops.ravel(v1))
    v2_norm = ops.linalg.norm(ops.ravel(v2))`, "`ravel` 로 한 줄로 펴서 길이를 잰다"],
        [String.raw`    dot = ops.sum(v1 * v2 / (v1_norm * v2_norm))`, "길이로 나눈 점곱 = 두 벡터 사이 각도의 cos"],
        [String.raw`    theta_0 = ops.arccos(dot)`, "두 벡터 사이 각도"],
        [String.raw`    sin_theta_0 = ops.sin(theta_0)`, ""],
        [String.raw`    theta_t = theta_0 * t`, "그중 t 만큼 간 각도"],
        [String.raw`    sin_theta_t = ops.sin(theta_t)`, ""],
        [String.raw`    s0 = ops.sin(theta_0 - theta_t) / sin_theta_0`, "v1 의 몫"],
        [String.raw`    s1 = sin_theta_t / sin_theta_0`, "v2 의 몫"],
        [String.raw`    return s0 * v1 + s1 * v2`, "두 벡터를 그 몫으로 섞는다"],
      ],
      trap: "VAE 의 잠재 공간을 걷는 것과 같은 성질이다. 걷는 곳이 그림 좌표가 아니라 글 임베딩일 뿐이다.",
    },
  ],
});
