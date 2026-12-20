/* 그룹: 이미지(뒤쪽) · 이미지 생성 — ViT · 컨브넷 해석 · 분할 · 탐지 · VAE · 디퓨전 */

/* ---------- 이 파일에서만 쓰는 그림 도우미 (순수 함수 · 인라인 SVG 문자열) ---------- */
const f_mono = "style='font-family:var(--mono)'";
const f_gc = "style='fill:var(--gc);fill-opacity:.26;stroke:var(--gc)'";
/* 글자 한 줄.  o: {a: 정렬(start|middle|end), z: 크기, b: 굵게, m: 등폭, o: 투명도} */
function f_t(x, y, s, o) {
  o = o || {};
  return "<text x='" + r1(x) + "' y='" + r1(y) + "' text-anchor='" + (o.a || "middle") + "' font-size='" + (o.z || 12.5) + "'" +
    (o.b ? " font-weight='700'" : "") + (o.o ? " opacity='" + o.o + "'" : "") + (o.m ? " " + f_mono : "") + ">" + esc(s) + "</text>";
}
/* n × n 격자. 칸 한 변 c */
function f_grid(x, y, n, c, rows) {
  const m = rows || n;
  let s = "<rect x='" + x + "' y='" + y + "' width='" + n * c + "' height='" + m * c + "' fill='none' stroke='currentColor' stroke-width='1.5'/>";
  for (let i = 1; i < n; i++) s += "<line x1='" + (x + i * c) + "' y1='" + y + "' x2='" + (x + i * c) + "' y2='" + (y + m * c) + "' stroke='currentColor' opacity='.3'/>";
  for (let i = 1; i < m; i++) s += "<line x1='" + x + "' y1='" + (y + i * c) + "' x2='" + (x + n * c) + "' y2='" + (y + i * c) + "' stroke='currentColor' opacity='.3'/>";
  return s;
}
/* 크기가 변하는 판. 정사각형의 한 변이 높이 · 너비다.
   f_sizes([{n: 한 변(px), t: "(200, 200, 3)", s: 작은 글, hi: 강조}, ...])  n 이 0 이면 글자만 */
function f_sizes(items, alt) {
  const mx = Math.max(...items.map(b => b.n)), top = 6, hasS = items.some(b => b.s && b.n);
  let x = 4, s = "";
  items.forEach((b, i) => {
    const w = Math.max(b.n, tw(b.t, 12.5), b.s ? tw(b.s, 11.5) : 0) + 10;
    if (i) { s += ARW(x + 3, top + mx / 2, x + 37, top + mx / 2); x += 40; }
    const cx = x + w / 2;
    if (b.n) s += "<rect x='" + r1(cx - b.n / 2) + "' y='" + r1(top + (mx - b.n) / 2) + "' width='" + b.n + "' height='" + b.n + "' " +
      (b.hi ? f_gc + " stroke-width='2.6'" : "fill='none' stroke='currentColor' stroke-width='1.5'") + "/>" +
      f_t(cx, top + mx + 19, b.t, { b: 1, m: 1 }) + (b.s ? f_t(cx, top + mx + 35, b.s, { z: 11.5, o: .8 }) : "");
    else s += f_t(cx, top + mx / 2 + (b.s ? -2 : 5), b.t, { b: 1, m: 1 }) + (b.s ? f_t(cx, top + mx / 2 + 15, b.s, { z: 11.5, o: .8 }) : "");
    x += w;
  });
  return SVG(Math.ceil(x + 4), top + mx + (hasS ? 42 : 26), s, alt || items.map(b => b.t).join(" → "));
}

LAB.add({
  id: "vit", g: "vision", name: "비전 트랜스포머 (ViT)", en: "Vision Transformer",
  one: "이미지를 패치로 잘라 한 줄로 세우고, 문장처럼 트랜스포머에 넣는다.",
  needs: ["dense", "embedding", "attention", "transformer", "convnet"],
  ctx: {
    key: "ViT 가 새로 하는 일은 ==이미지를 토큰 줄로 바꾸는 앞단==뿐이다. 그 뒤는 문장을 읽는 트랜스포머 인코더와 같다.",
    fig: FLOW([{ t: "이미지", plain: true },
      { t: "패치로 잘라 편다", hi: true, a: "(batch, 224, 224, 3)" },
      { t: "Dense + 위치 임베딩", hi: true, a: "(batch, 196, 768)" },
      { t: "TransformerEncoder × N", a: "(batch, 196, 256)" },
      { t: "토큰 평균", a: "(batch, 196, 256)" },
      { t: "Dense + softmax", a: "(batch, 256)" },
      { t: "클래스 확률", plain: true, a: "(batch, 클래스 수)" }], { dir: "v", alt: "ViT 의 shape 흐름: 이미지 → 패치 → 임베딩 → 인코더 → 평균 → 분류" }),
  },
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
      use: [
        ["keras-io ViT 예제", "`ops.image.extract_patches` 한 줄로 자른다. 결과는 같은 (패치 수, 패치 칸 수)", "https://github.com/keras-team/keras-io/blob/master/examples/vision/image_classification_with_vision_transformer.py"],
        ["KerasHub ViT", "`Conv2D(kernel_size=16, strides=16)` 하나로 자르기와 임베딩을 한 번에 한다"],
      ],
      trap: "`transpose` 없이 `reshape(4, 4)` 만 하면 타일이 아니라 가로줄로 잘린다. 축을 바꿔야 타일이 된다.",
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
      use: [
        ["프리셋 이름", "KerasHub 의 `vit_base_patch16_224_imagenet` 에서 16 이 패치, 224 가 이미지 한 변이다"],
        ["클래스 토큰", "KerasHub ViT 는 맨 앞에 배우는 토큰 하나를 더 붙여 197개를 넣는다"],
        ["해상도 올리기", "`..._patch16_384_...` 는 같은 패치로 576개다. 토큰 수가 메모리를 정한다"],
      ],
      trap: "패치를 8로 줄이면 28 × 28 = 784개다. 패치가 절반이면 토큰은 4배다.",
    },
    {
      id: "flatten", t: "패치 하나를 편다: 16 × 16 × 3 = 768",
      key: "패치는 작은 컬러 이미지 `(16, 16, 3)` 이다. 한 줄로 펴면 ==숫자 768개짜리 벡터==가 된다.",
      fig: ROW(M([[0, 1], [4, 5]], { cap: "패치 0 (2, 2)", cls: "a" }), "펴면 →", M([0, 1, 4, 5], { cap: "(4,)", cls: "a" }), " ",
        M([[10, 11], [14, 15]], { cap: "패치 3 (2, 2)", cls: "d" }), "펴면 →", M([10, 11, 14, 15], { cap: "(4,)", cls: "d" })) +
        "<p>4×4 이미지의 패치는 숫자 4개짜리 벡터가 된다. 실제 패치는 16 × 16 × 3 = 768개다.</p>",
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
      use: [
        ["keras-io ViT 예제", "같은 블록을 `for` 로 8번 쌓는다. 블록 안은 LayerNormalization → 어텐션 → 더하기", "https://github.com/keras-team/keras-io/blob/master/examples/vision/image_classification_with_vision_transformer.py"],
        ["토큰을 하나로", "이 예제는 평균 대신 `Flatten` 으로 편다. 클래스 토큰 하나만 꺼내 쓰는 구현도 있다"],
      ],
      trap: "실제 shape 에는 배치 축이 앞에 붙는다: `(None, 196, 256)`.",
    },
    {
      id: "cost", t: "어텐션은 모든 패치 쌍을 본다",
      key: "멀리 떨어진 패치도 ==한 번에 직접== 비교한다. 대신 쌍의 수가 토큰 수의 제곱이다.",
      fig: BARS({ v: [38.4, 331.8], labels: ["224 × 224", "384 × 384"], hi: [1], cap: "토큰 쌍의 수 (천 쌍)", dec: 1, bw: 92 }),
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
      fig: (() => {
        const c = 30, y = 8, xa = 40, xb = 330, mid = k => k + 2.5 * c;
        let s = "<rect x='" + (xa + c) + "' y='" + (y + c) + "' width='" + 3 * c + "' height='" + 3 * c + "' " + f_gc + " stroke-width='2'/>" +
          "<rect x='" + (xa + 2 * c) + "' y='" + (y + 2 * c) + "' width='" + c + "' height='" + c + "' style='fill:var(--gc)'/>" + f_grid(xa, y, 5, c);
        for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (i !== 2 || j !== 2)
          s += "<line x1='" + mid(xb) + "' y1='" + mid(y) + "' x2='" + (xb + (j + .5) * c) + "' y2='" + (y + (i + .5) * c) + "' style='stroke:var(--gc)' stroke-width='1.6'/>" +
            "<circle cx='" + (xb + (j + .5) * c) + "' cy='" + (y + (i + .5) * c) + "' r='3' style='fill:var(--gc)'/>";
        s += "<rect x='" + (xb + 2 * c) + "' y='" + (y + 2 * c) + "' width='" + c + "' height='" + c + "' style='fill:var(--gc)'/>" + f_grid(xb, y, 5, c) +
          f_t(mid(xa), y + 5 * c + 20, "컨브넷: 3 × 3 이웃만 본다", { b: 1, z: 13.5 }) + f_t(mid(xb), y + 5 * c + 20, "ViT: 모든 패치를 한 번에 본다", { b: 1, z: 13.5 });
        return SVG(520, y + 5 * c + 30, s, "컨브넷은 가운데 칸의 3×3 이웃만, ViT 는 모든 패치를 본다");
      })(),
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
      use: [
        ["작은 데이터용 ViT", "keras-io 예제는 이웃 가정을 되살리는 장치(패치 겹치기 · 지역 어텐션)를 따로 넣는다", "https://github.com/keras-team/keras-io/blob/master/examples/vision/vit_small_ds.py"],
        ["사전 훈련 후 미세 조정", "KerasHub 프리셋은 ImageNet 으로 미리 훈련돼 있다. 작은 데이터에서는 이것을 받아 쓴다"],
      ],
      trap: "'최신이라 ViT' 가 아니다. 데이터가 작으면 컨브넷이 여전히 좋은 선택이다.",
    },
  ],
});

LAB.add({
  id: "interpret", g: "vision", name: "컨브넷 해석", en: "Interpreting ConvNets",
  one: "컨브넷이 무엇을 보고 답했는지 그림으로 꺼내 본다.",
  needs: ["convnet", "model", "gradient", "pretrained"],
  ctx: {
    key: "훈련이 끝난 모델을 ==고치지 않고 들여다본다.== 중간 출력을 꺼내거나, 기울기를 가중치가 아니라 입력이나 마지막 합성곱 지도 쪽으로 구한다.",
    fig: FLOW([{ t: "이미지", s: "② 필터 시각화: 픽셀을 고친다", hi: true },
      { t: "합성곱 층들", s: "① 중간 출력을 꺼내 그린다", hi: true, a: "(batch, 180, 180, 3)" },
      { t: "마지막 합성곱 지도", s: "③ Grad-CAM: 여기서 기울기를 잰다", hi: true, a: "(batch, 7, 7, 512)" },
      { t: "분류기", s: "풀링 → Dense" },
      { t: "예측", plain: true, a: "(batch, 클래스 수)" }], { dir: "v", alt: "컨브넷의 shape 흐름과 해석 기법 세 가지가 들여다보는 자리" }),
  },
  mods: [
    {
      id: "activation-model", t: "중간 출력을 내는 모델을 따로 만든다",
      key: "`Model(입력, [층 출력들])` 로 ==같은 모델에 창문을 여러 개== 낸다. 가중치는 원래 모델과 공유한다.",
      fig: (() => {
        const L = [["Conv2D", "(1, 178, 178, 32)"], ["MaxPooling2D", "(1, 89, 89, 32)"], ["Conv2D", "(1, 87, 87, 64)"]];
        let s = f_t(30, 35, "이미지", { b: 1, z: 14 }) + ARW(56, 30, 76, 30);
        L.forEach(([t, sh], i) => {
          const x = 78 + i * 150;
          s += figBox(x, 10, 120, 40, t) + ARW(x + 122, 30, x + 148, 30) + ARW(x + 60, 52, x + 60, 92, "var(--gc)") +
            f_t(x + 60, 110, "activations[" + i + "]", { b: 1, m: 1 }) + f_t(x + 60, 128, sh, { m: 1, z: 12, o: .85 });
        });
        s += f_t(545, 35, "…", { b: 1, z: 16 }) + ARW(560, 30, 580, 30) + f_t(602, 35, "예측", { b: 1, z: 14 });
        return SVG(630, 138, s, "모델의 층마다 가지를 내어 중간 출력을 리스트로 받는다");
      })() + "<p>원래 모델은 맨 끝의 예측만 낸다. 창문 모델은 층마다 가지를 내어 전부 돌려준다.</p>",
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
      use: [
        ["책의 예제", "고양이 · 강아지 컨브넷의 `Conv2D` 5개와 `MaxPooling2D` 4개, 출력 9개를 꺼낸다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter10_interpreting-what-convnets-learn.ipynb"],
        ["Grad-CAM", "keras-io 예제는 같은 수법으로 출력이 `[마지막 지도, 예측]` 둘인 모델을 만든다", "https://github.com/keras-team/keras-io/blob/master/examples/vision/grad_cam.py"],
        ["특성 추출", "사전 훈련 모델의 중간 층을 출력으로 삼아 다른 모델의 입력으로 쓴다"],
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
마지막 층  (  7,   7, 512)    # 고양이 귀 · 눈 같은 개념 · 눈으로 읽기 어렵다

크기는 줄고 (178 → 7), 채널은 는다 (32 → 512)`,
      fig: ROW(M([[0, 6, 9, 6, 0], [0, 6, 9, 6, 0], [0, 6, 9, 6, 0], [0, 6, 9, 6, 0]], { cap: "얕은 층의 채널: 크고 촘촘 · 세로선이 보인다" }), " ",
        M([[0, 0], [0, 8]], { cap: "깊은 층: 작다 · 있다/없다", cls: "c", hi: [[1, 1]] }), M([[0, 0], [0, 0]], { cap: "빈 채널: 전부 0", cls: "b" })),
      code: [
        [String.raw`for a in activations:`, "층마다 하나씩 꺼낸다"],
        [String.raw`    print(a.shape)`, "→ `(1, 178, 178, 32)` … `(1, 7, 7, 512)`"],
      ],
      trap: "빈 채널은 고장이 아니다. 그 필터가 찾는 무늬가 이 이미지에 없다는 뜻이다.",
    },
    {
      id: "input-ascent", t: "필터 시각화 = 가중치가 아니라 입력을 고친다",
      key: "가중치는 그대로 두고 ==이미지의 픽셀==을 고친다. 값을 키우는 쪽이라 빼지 않고 `+=` 로 더한다.",
      fig: PLOT({ x: [0, 4], y: [0, 5], w: 460, h: 240, xt: [], yt: [], xl: "이미지의 픽셀 값", yl: "필터 반응",
        fns: [{ f: x => 4.5 - 0.5 * (x - 3.4) * (x - 3.4) }, { f: [[0.6, 0.58], [1.3, 2.3], [2, 3.52], [2.7, 4.26]], arrow: true, dots: true, c: "currentColor" }],
        pts: [{ x: 0.6, y: 0.58, label: "회색 잡음에서 시작", dx: 12, dy: 6 }, { x: 2.7, y: 4.26, label: "image += lr × 기울기", dx: -12, dy: -8, anchor: "end" }],
        alt: "필터 반응이 커지는 쪽으로 이미지를 한 걸음씩 올린다" }),
      ex: `
훈련          w     -= lr × 기울기     # 가중치를 고쳐 손실을 줄인다
필터 시각화    image += lr × 기울기     # 이미지를 고쳐 필터 반응을 키운다

image = [0.5, 0.5]   기울기 = [0.6, -0.8]   lr = 0.1
→  [0.5 + 0.06, 0.5 - 0.08]  =  [0.56, 0.42]`,
      code: [
        [String.raw`@tf.function`, "텐서플로 백엔드용. 아래 함수를 빠른 그래프로 바꿔 준다(장식자)"],
        [String.raw`def gradient_ascent_step(image, filter_index, learning_rate):`, ""],
        [String.raw`    with tf.GradientTape() as tape:`, "`with` 블록 안의 계산을 기록한다"],
        [String.raw`        tape.watch(image)`, "image 는 가중치가 아니므로 '이것도 지켜보라'고 알린다"],
        [String.raw`        loss = compute_loss(image, filter_index)`, "이 필터가 얼마나 켜졌나(숫자 하나)"],
        [String.raw`    grads = tape.gradient(loss, image)`, "픽셀마다의 기울기. image 와 같은 shape"],
        [String.raw`    grads = ops.normalize(grads)`, "기본 `axis=-1`: 픽셀마다 RGB 기울기 벡터의 길이를 1로 맞춘다. 보폭이 고르게"],
        [String.raw`    image += learning_rate * grads`, "==더한다== = 상승"],
        [String.raw`    return image`, ""],
      ],
      use: [
        ["keras-io 필터 시각화", "같은 경사 상승을 ResNet50V2 에 한다. 정규화는 `tf.math.l2_normalize` 로 텐서 전체에", "https://github.com/keras-team/keras-io/blob/master/examples/vision/visualizing_what_convnets_learn.py"],
        ["딥드림", "잡음이 아니라 실제 사진에서 시작해, 여러 층의 반응을 함께 키운다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/deep_dream.py"],
        ["훈련과 다른 점", "옵티마이저가 없다. 기울기를 구해 `+=` 로 직접 더하고, 고치는 대상도 가중치가 아니다"],
      ],
      trap: "이름은 `loss` 지만 여기서는 줄이는 값이 아니라 키우는 값이다.",
    },
    {
      id: "filter-loss", t: "키울 값 = 그 필터 채널의 평균",
      key: "층 출력에서 ==채널 하나==만 골라 평균을 낸다. 빈 회색 그림에서 시작해 30번 올리면 그 필터가 좋아하는 무늬가 나온다.",
      fig: ROW(M([[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 1, 3, 0, 0], [0, 0, 0, 4, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]], { cap: "채널 하나 (6, 6)", hi: [[2, 2], [2, 3], [3, 2], [3, 3]] }), "[2:-2, 2:-2] →", M([[1, 3], [0, 4]], { cap: "테두리 2칸씩 버린다", cls: "b" }), "mean →", M([2], { cap: "(1+3+0+4) ÷ 4", cls: "c" })),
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
        [String.raw`grads = ops.convert_to_numpy(grads)`, "텐서 → 넘파이 배열"],
        [String.raw`pooled_grads = np.mean(grads, axis=(0, 1, 2))`, "배치·높이·너비 축을 없앤다 → `(채널,)`"],
      ],
      trap: "모델을 둘로 자른 이유: 중간 지도를 `watch` 하려면 그 지도가 손에 있어야 한다.",
    },
    {
      id: "gradcam-heatmap", t: "Grad-CAM ② 지도 × 중요도 → 히트맵",
      key: "지도는 '무엇이 어디에', 중요도는 '무엇이 중요한가'다. 곱해서 채널 축으로 평균하면 ==중요한 것이 어디에==가 된다.",
      fig: ROW(M([[4, 2], [0, 0]], { cap: "채널 0" }), "× 0.8  ,", M([[0, 0], [0, 6]], { cap: "채널 1", cls: "b" }), "× 0.2  평균 →", M([[1.6, 0.8], [0, 0.6]], { cap: "히트맵", cls: "c", hi: [[0, 0]] }), "÷ 최댓값 →", M([[1, 0.5], [0, 0.375]], { cap: "0 ~ 1", cls: "d", hi: [[0, 0]] })),
      ex: `
왼쪽 위   (4 × 0.8 + 0 × 0.2) ÷ 2  →  1.6
오른쪽 아래 (0 × 0.8 + 6 × 0.2) ÷ 2  →  0.6     # 값은 6으로 컸지만 덜 중요한 채널`,
      code: [
        [String.raw`last_conv_layer_output = ops.convert_to_numpy(last_conv_layer_output)`, "텐서 → 넘파이 배열. 그래야 아래의 `.copy()` 와 제자리 `*=` 가 된다"],
        [String.raw`last_conv_layer_output = last_conv_layer_output[0].copy()`, "배치 축을 뗀다 → `(h, w, 채널)`"],
        [String.raw`for i in range(pooled_grads.shape[-1]):`, "채널마다"],
        [String.raw`    last_conv_layer_output[:, :, i] *= pooled_grads[i]`, "i번 지도 전체에 i번 중요도를 곱한다"],
        [String.raw`heatmap = np.mean(last_conv_layer_output, axis=-1)`, "채널 축을 없앤다 → `(h, w)`"],
        [String.raw`heatmap = np.maximum(heatmap, 0)`, "음수는 0으로"],
        [String.raw`heatmap /= np.max(heatmap)`, "최댓값으로 나눠 0~1 로"],
      ],
      use: [
        ["책의 예제", "Xception 의 마지막 지도 `block14_sepconv2_act` 로 코끼리 사진의 근거를 그린다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter10_interpreting-what-convnets-learn.ipynb"],
        ["keras-io Grad-CAM", "채널별 반복문 대신 행렬 곱 한 줄로 가중합을 낸다. 0~1 로 맞추면 같은 히트맵", "https://github.com/keras-team/keras-io/blob/master/examples/vision/grad_cam.py"],
        ["모델 점검", "배경이나 글자처럼 엉뚱한 곳을 보고 맞힌 것은 아닌지 확인한다"],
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
        [String.raw`jet = mpl.colormaps["jet"]`, "파랑→빨강 색 표. `mpl` 은 `import matplotlib as mpl`"],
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
  <g style="fill:var(--gc)"><circle cx="70" cy="50" r="6"/><circle cx="90" cy="62" r="6"/><circle cx="64" cy="76" r="6"/><circle cx="98" cy="42" r="6"/><circle cx="176" cy="112" r="6"/></g>
  <g fill="#fff" stroke="currentColor" stroke-width="2"><circle cx="250" cy="130" r="6"/><circle cx="270" cy="146" r="6"/><circle cx="240" cy="152" r="6"/><circle cx="276" cy="122" r="6"/><circle cx="190" cy="100" r="6"/></g>
  <ellipse cx="183" cy="106" rx="26" ry="20" fill="none" stroke="currentColor" stroke-dasharray="4 3"/>
  <g font-size="14" fill="currentColor">
    <text x="60" y="30">고양이</text><text x="236" y="108">강아지</text><text x="128" y="78" font-size="12">섞인 곳 = 헷갈린다</text>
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
  ctx: {
    key: "분류 컨브넷처럼 줄이는 절반 뒤에 ==다시 키우는 절반==을 붙여, 입력과 높이 · 너비가 같은 판을 낸다. 판의 칸마다 클래스 확률이 나온다.",
    fig: FLOW([{ t: "이미지", plain: true },
      { t: "Conv2D strides=2 × 3", s: "줄이며 무엇인지 읽는다", a: "(batch, 200, 200, 3)" },
      { t: "Conv2DTranspose strides=2 × 3", s: "입력 크기로 다시 키운다", hi: true, a: "(batch, 25, 25, 256)" },
      { t: "Conv2D + softmax", s: "픽셀마다 클래스 확률", hi: true, a: "(batch, 200, 200, 64)" },
      { t: "argmax → 마스크", plain: true, a: "(batch, 200, 200, 3)" }], { dir: "v", alt: "분할 모델의 shape 흐름: 200 → 25 로 줄였다가 다시 200 으로 키운다" }),
  },
  mods: [
    {
      id: "tasks", t: "분류 · 분할 · 탐지 = 출력의 모양이 다르다",
      key: "분류는 ==이미지에 답 하나==, 분할은 ==픽셀마다 답 하나==, 탐지는 ==물체마다 상자 하나==다.",
      fig: (() => {
        const T = [["분류: 이미지에 답 하나", "(클래스 수,)"], ["분할: 픽셀마다 답 하나", "(200, 200, 클래스 수)"], ["탐지: 물체마다 상자 하나", "숫자 4개 + 레이블"]];
        let s = "";
        T.forEach(([a, b], i) => {
          const x = 14 + i * 205, cx = x + 80;
          s += "<rect x='" + x + "' y='8' width='160' height='104' fill='none' stroke='currentColor' stroke-width='1.5'/>" +
            "<ellipse cx='" + cx + "' cy='64' rx='42' ry='27' " + (i === 1 ? "style='fill:var(--gc);stroke:var(--gc)'" : "fill='none' stroke='currentColor'") + " stroke-width='1.8'/>" +
            "<path d='M" + (cx - 30) + " 46l6 -20l14 13M" + (cx + 30) + " 46l-6 -20l-14 13' " + (i === 1 ? "style='fill:var(--gc);stroke:var(--gc)'" : "fill='none' stroke='currentColor'") + " stroke-width='1.8'/>" +
            (i === 0 ? f_t(cx, 69, "고양이", { b: 1, z: 14 }) : "") +
            (i === 2 ? "<rect x='" + (cx - 48) + "' y='20' width='96' height='78' style='fill:none;stroke:var(--gc)' stroke-width='3'/>" : "") +
            f_t(cx, 132, a, { b: 1, z: 13.5 }) + f_t(cx, 150, b, { m: 1, z: 12, o: .85 });
        });
        return SVG(600, 158, s, "같은 그림에 대해 분류는 레이블 하나, 분할은 칠한 마스크, 탐지는 상자를 낸다");
      })(),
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
      use: [
        ["책의 예제", "Oxford-IIIT Pets 의 trimap 파일을 넘파이 배열에 통째로 올린다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter11_image-segmentation.ipynb"],
        ["keras-io 예제", "같은 데이터를 `tf.data` 로 읽는다. 크기를 바꿀 때 `method=\"nearest\"` 로 번호가 섞이지 않게", "https://github.com/keras-team/keras-io/blob/master/examples/vision/oxford_pets_image_segmentation.py"],
        ["손실과 짝", "정수 번호 판이라 `sparse_categorical_crossentropy` 와 바로 맞는다. 원-핫이 필요 없다"],
      ],
      trap: "마스크를 255로 나누면 안 된다. 번호 0·1·2 가 전부 0 근처로 뭉개진다.",
    },
    {
      id: "down", t: "앞 절반: strides=2 로 줄인다",
      key: "`padding=\"same\"` 이면 크기는 ==입력 ÷ 스트라이드==다. 세 번 줄여 200 → 25.",
      fig: f_sizes([{ n: 120, t: "(200, 200, 3)" }, { n: 60, t: "(100, 100, 64)" }, { n: 30, t: "(50, 50, 128)" }, { n: 15, t: "(25, 25, 256)", hi: true }]) +
        "<p>화살표 하나가 strides=2 합성곱이다. 한 변이 절반이 될 때마다 채널은 64 → 128 → 256 으로 는다.</p>",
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
      fig: ROW(M([[0.7, 0.1], [0.2, 0.1]], { cap: "0번 확률", hi: [[0, 0]] }), M([[0.2, 0.8], [0.7, 0.1]], { cap: "1번 확률", cls: "b", hi: [[0, 0]] }), M([[0.1, 0.1], [0.1, 0.8]], { cap: "2번 확률", cls: "d", hi: [[0, 0]] }),
        "argmax →", M([[0, 1], [1, 2]], { cap: "마스크 (2, 2)", cls: "c", hi: [[0, 0]] })) +
        "<p>같은 자리의 세 숫자가 그 픽셀의 확률이다. 왼쪽 위는 [0.7, 0.2, 0.1] 이라 0번이다.</p>",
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
      use: [
        ["손실: 크로스엔트로피", "픽셀별 분류라 분류와 같은 손실을 쓴다. 책과 keras-io 분할 예제의 기본이다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter11_image-segmentation.ipynb"],
        ["손실: Dice", "배경이 대부분이면 겹침을 직접 재는 `keras.losses.Dice` 를 함께 쓴다"],
        ["keras-io DeepLabV3+", "마지막 층에 softmax 를 빼고 손실에 `from_logits=True` 를 준다", "https://github.com/keras-team/keras-io/blob/master/examples/vision/deeplabv3_plus.py"],
        ["argmax 의 자리", "기울기가 흐르지 않아 훈련에는 못 쓴다. 예측을 그리거나 지표를 잴 때만 쓴다"],
      ],
      trap: "소프트맥스는 마지막 축(채널)에 대해 계산된다. 픽셀끼리는 서로 섞이지 않는다.",
    },
    {
      id: "iou", t: "IoU = 겹친 칸 ÷ 합친 칸",
      key: "예측과 정답이 ==둘 다 칠한 칸==을 ==둘 중 하나라도 칠한 칸==으로 나눈다. 0은 안 겹침, 1은 완전 일치.",
      fig: ROW(M([[1, 1, 1, 1], [1, 0, 0, 1], [1, 0, 0, 1], [1, 1, 1, 1]], { cap: "정답: 동물(0) 4칸", hi: [[1, 1], [1, 2], [2, 1], [2, 2]] }), " ",
        M([[1, 1, 1, 1], [1, 1, 0, 0], [1, 1, 0, 0], [1, 1, 1, 1]], { cap: "예측: 동물(0) 4칸", cls: "b", hi: [[1, 2], [1, 3], [2, 2], [2, 3]] }), "겹치면 →",
        M([["", "", "", ""], ["", "○", "●", "○"], ["", "○", "●", "○"], ["", "", "", ""]], { cap: "● 겹친 2칸 · ●○ 합친 6칸", cls: "c", hi: [[1, 2], [2, 2]] })),
      ex: `
칸의 값    0 동물 · 1 배경     # 마스크 모듈과 같은 번호

겹친 칸    2
합친 칸    4 + 4 - 2 = 6
IoU       2 ÷ 6  →  0.33

정확도     맞은 칸 12 ÷ 16  →  0.75     # 배경이 많아서 높게 나온다`,
      code: [
        [String.raw`inter = np.sum((y_true == 0) & (y_pred == 0))`, "둘 다 동물(0)인 칸 수. `&` 는 칸마다 '그리고' → `2`"],
        [String.raw`union = np.sum((y_true == 0) | (y_pred == 0))`, "하나라도 동물(0)인 칸 수. `|` 는 칸마다 '또는' → `6`"],
        [String.raw`inter / union`, "→ `0.33`"],
        [String.raw`foreground_iou = keras.metrics.IoU(
    num_classes=3,
    target_class_ids=(0,),
    name="foreground_iou",
    sparse_y_true=True,
    sparse_y_pred=False,
)`, "케라스 지표. 클래스 0(동물)만 잰다. 예측은 확률이라 `sparse_y_pred=False`"],
      ],
      use: [
        ["책의 예제", "`target_class_ids=(0,)` 으로 동물 클래스만 잰다. 배경이 점수를 부풀리지 못한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter11_image-segmentation.ipynb"],
        ["클래스 전체 평균", "`keras.metrics.MeanIoU(num_classes=3)` 는 클래스마다 IoU 를 구해 평균한다"],
        ["탐지에서도", "상자 두 개의 겹침을 같은 식으로 잰다. NMS 와 앵커 매칭의 기준이다"],
      ],
      trap: "전부 배경이라고 답해도 정확도는 12 ÷ 16 = 0.75 다. IoU 는 0 이다.",
    },
    {
      id: "sam-prompt", t: "SAM: 프롬프트를 주면 그 물체의 마스크",
      key: "클래스 목록이 없다. ==점 하나나 상자 하나==로 '이 물체'를 가리키면 그 물체의 마스크를 낸다.",
      fig: (() => {
        const k = 180 / 1024, xa = 40, xb = 330, fr = x => "<rect x='" + x + "' y='8' width='180' height='180' fill='none' stroke='currentColor' stroke-width='1.5'/>";
        const s = fr(xa) + "<circle cx='" + r1(xa + 580 * k) + "' cy='" + r1(8 + 450 * k) + "' r='6' style='fill:var(--gc);stroke:currentColor' stroke-width='1.5'/>" +
          f_t(xa + 580 * k - 11, 8 + 450 * k + 4, "(580, 450)", { a: "end", m: 1, z: 12 }) +
          f_t(xa + 90, 208, "점 프롬프트", { b: 1, z: 13.5 }) + f_t(xa + 90, 226, "points [[580, 450]] · labels [1]", { m: 1, z: 12, o: .85 }) +
          fr(xb) + "<rect x='" + r1(xb + 520 * k) + "' y='" + r1(8 + 180 * k) + "' width='" + r1(250 * k) + "' height='" + r1(240 * k) + "' " + f_gc + " stroke-width='2.6'/>" +
          f_t(xb + 520 * k - 5, 8 + 180 * k + 5, "(520, 180)", { a: "end", m: 1, z: 12 }) + f_t(xb + 770 * k, 8 + 420 * k + 15, "(770, 420)", { a: "end", m: 1, z: 12 }) +
          f_t(xb + 90, 208, "상자 프롬프트", { b: 1, z: 13.5 }) + f_t(xb + 90, 226, "boxes [[520, 180], [770, 420]]", { m: 1, z: 12, o: .85 });
        return SVG(560, 234, s, "1024×1024 이미지 위의 점 프롬프트 하나와 상자 프롬프트 하나");
      })() + "<p>두 판 모두 1024 × 1024 이미지다. 좌표는 (x, y) 픽셀 위치다.</p>",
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
      use: [
        ["책의 예제", "KerasHub 의 `sam_huge_sa1b` 프리셋에 점 하나, 상자 하나로 과일 사진을 가른다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter11_image-segmentation.ipynb"],
        ["처음부터 훈련과 비교", "앞의 모델은 3개 클래스만 가른다. SAM 은 훈련 없이 가리킨 물체를 가른다"],
      ],
      trap: "훈련 때 본 적 없는 종류의 물체에도 통한다. 이름이 아니라 위치로 묻기 때문이다.",
    },
    {
      id: "sam-predict", t: "SAM 출력: 후보 여러 개 중에서 고른다",
      key: "점 하나는 모호해서(복숭아 하나? 그릇 전체?) ==마스크 후보를 여러 개== 낸다. 0보다 큰 칸이 그 물체다.",
      fig: ROW(M([[-2.1, 0.5], [3.0, -0.3]], { cap: "마스크 원본 (점수)" }), "> 0.0 →", M([["False", "True"], ["True", "False"]], { cap: "True = 그 물체", cls: "c", hi: [[0, 1], [1, 0]] })),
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
  ctx: {
    key: "사전 훈련된 분류 백본은 그대로 두고 ==머리만 바꾼다.== 격자 칸마다 상자 숫자와 클래스 확률을 내고, 겹친 상자는 뒤에서 NMS 로 지운다.",
    fig: FLOW([{ t: "이미지", plain: true },
      { t: "백본 (ResNet50)", s: "사전 훈련된 특성 추출기", a: "(batch, 448, 448, 3)" },
      { t: "탐지 머리", s: "Conv2D → Flatten → Dense → Reshape", hi: true, a: "(batch, 14, 14, 2048)" },
      { t: "격자 출력", s: "칸마다 상자 5칸 + 클래스 91칸", hi: true, a: "(batch, 6, 6, 96)" },
      { t: "NMS", s: "겹친 상자를 지운다 (후처리)", dash: true },
      { t: "상자 · 레이블", plain: true }], { dir: "v", alt: "탐지 모델의 shape 흐름: 이미지 → 백본 → 탐지 머리 → 6×6 격자 출력 → NMS" }),
  },
  mods: [
    {
      id: "box-format", t: "상자 = 숫자 4개. 적는 방식이 여러 가지다",
      key: "같은 상자를 ==모서리 둘==로도, ==모서리 + 크기==로도, ==중심 + 크기==로도 적는다. 코드가 어느 형식인지부터 확인한다.",
      fig: (() => {
        const c = 18, x0 = 40, y0 = 28, X = v => x0 + v * c, Y = v => y0 + v * c;
        const dot = (x, y, f) => "<circle cx='" + X(x) + "' cy='" + Y(y) + "' r='5' style='fill:" + (f ? "var(--gc)" : "#fff") + ";stroke:currentColor' stroke-width='1.5'/>";
        let s = f_grid(x0, y0, 10, c);
        for (let v = 0; v <= 10; v += 2) s += f_t(X(v), y0 - 8, v, { z: 12 }) + f_t(x0 - 8, Y(v) + 4, v, { a: "end", z: 12 });
        s += f_t(X(5), y0 - 8 - 0, "", {}) + "<rect x='" + X(2) + "' y='" + Y(3) + "' width='" + 4 * c + "' height='" + 2 * c + "' " + f_gc + " stroke-width='2.6'/>" +
          dot(2, 3, 1) + dot(6, 5, 1) + dot(4, 4, 0) +
          f_t(X(4), Y(3) - 7, "너비 4", { b: 1, z: 12 }) + f_t(X(6) + 8, Y(4) + 4, "높이 2", { a: "start", b: 1, z: 12 }) +
          f_t(X(10) + 2, Y(10) + 16, "x →", { a: "end", z: 12, o: .8 }) + f_t(x0 - 8, Y(10) + 16, "y ↓", { a: "end", z: 12, o: .8 });
        [["xyxy", "(2, 3, 6, 5)", "● 왼쪽 위 (2, 3) · ● 오른쪽 아래 (6, 5)"], ["xywh", "(2, 3, 4, 2)", "● 왼쪽 위 (2, 3) + 너비 4, 높이 2"], ["중심", "(4, 4, 4, 2)", "○ 중심 (4, 4) + 너비 4, 높이 2"]].forEach(([a, b, d], i) => {
          const y = 62 + i * 54;
          s += f_t(262, y, a, { a: "start", b: 1, z: 14 }) + f_t(312, y, b, { a: "start", b: 1, m: 1, z: 14 }) + f_t(262, y + 19, d, { a: "start", z: 12, o: .85 });
        });
        return SVG(560, 238, s, "10×10 이미지 위의 상자 하나를 xyxy, xywh, 중심 형식으로 읽는다");
      })(),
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
        [String.raw`scale = 1.0 / max(width, height)`, "이미지의 긴 변으로 나눌 준비. 10 × 10 이미지면 → `0.1`"],
        [String.raw`x, y, w, h = [v * scale for v in box]`, "컴프리헨션: xywh 상자의 4개 값에 전부 곱한다 → `[0.2, 0.3, 0.4, 0.2]`"],
      ],
      use: [
        ["COCO 주석", "`bbox` 가 픽셀 단위 xywh 다. 책은 긴 변으로 나눠 `rel_xywh` 로 바꾼다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter12_object-detection.ipynb"],
        ["KerasHub 탐지기", "`bounding_box_format=\"rel_xywh\"` 처럼 불러올 때 문자열로 정한다"],
        ["keras-io RetinaNet", "IoU 는 모서리 형식, 앵커는 중심 형식이라 `convert_to_corners` 로 오간다", "https://github.com/keras-team/keras-io/blob/master/examples/vision/retinanet.py"],
      ],
      trap: "`(2, 3, 6, 5)` 를 xywh 로 읽으면 너비 6짜리 전혀 다른 상자가 된다.",
    },
    {
      id: "iou", t: "IoU = 겹친 넓이 ÷ 합친 넓이",
      key: "겹친 부분의 ==왼쪽은 둘 중 큰 값, 오른쪽은 둘 중 작은 값==이다. 합친 넓이 = 넓이1 + 넓이2 − 겹친 넓이.",
      fig: `
<svg viewBox="0 0 600 200" width="600" role="img" aria-label="4×4 상자 두 개가 한 칸씩 어긋나 3×3 만큼 겹친다">
  <g stroke="currentColor" stroke-width="2">
    <rect x="70" y="50" width="90" height="90" style="fill:var(--gc);fill-opacity:.4;stroke:none"/>
    <rect x="40" y="20" width="120" height="120" fill="none"/>
    <rect x="70" y="50" width="120" height="120" fill="none" stroke-dasharray="6 4"/>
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
        [String.raw`def intersection_over_union(box1, box2):
    cx1, cy1, w1, h1 = unpack(box1)
    cx2, cy2, w2, h2 = unpack(box2)`, "함수가 다르니 너비 · 높이를 여기서 다시 푼다"],
        [String.raw`    intersection_area = intersection(box1, box2)`, "→ `9`"],
        [String.raw`    a1 = ops.maximum(w1, 0.0) * ops.maximum(h1, 0.0)
    a2 = ops.maximum(w2, 0.0) * ops.maximum(h2, 0.0)`, "두 상자의 넓이 → `16`, `16`"],
        [String.raw`    union_area = a1 + a2 - intersection_area`, "겹친 곳을 두 번 셌으니 한 번 뺀다 → `23`"],
        [String.raw`    return ops.divide_no_nan(intersection_area, union_area)`, "0으로 나누면 0을 낸다 → `0.39`"],
      ],
      use: [
        ["책의 YOLO 손실", "신뢰도의 정답이 1 이 아니라 예측 상자와 정답 상자의 IoU 다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter12_object-detection.ipynb"],
        ["앵커 매칭", "keras-io RetinaNet 은 IoU 0.5 이상인 앵커에 물체를, 0.4 미만에 배경을 맡긴다", "https://github.com/keras-team/keras-io/blob/master/examples/vision/retinanet.py"],
        ["NMS", "점수 1등 상자와의 IoU 가 문턱을 넘는 상자를 지운다"],
      ],
      trap: "한 칸씩만 어긋나도 0.39 다. 보통 0.5 이상이면 맞힌 것으로 친다.",
    },
    {
      id: "stages", t: "2단계는 정확, 1단계는 빠르다",
      key: "2단계는 ==후보 영역을 추린 뒤== 하나씩 분류한다. 1단계는 ==한 번 통과로== 상자와 클래스를 전부 낸다.",
      fig: FLOW([{ t: "이미지", plain: true }, { t: "① 영역 제안", s: "물체가 있을 만한 상자" }, { t: "② 영역마다 분류", s: "클래스 + 상자 다듬기" }, { t: "상자 · 레이블", plain: true }], { alt: "2단계 탐지기: 영역 제안 뒤 영역마다 분류" }) +
        "<p>2단계 (R-CNN 계열): 추린 영역을 하나씩 본다.</p>" +
        FLOW([{ t: "이미지", plain: true }, { t: "모델 한 번 통과", s: "격자의 모든 칸이 동시에 답", hi: true }, { t: "상자 · 레이블", plain: true }], { alt: "1단계 탐지기: 한 번 통과로 격자 전체가 답한다" }) +
        "<p>1단계 (YOLO · RetinaNet): 고르는 단계가 없다.</p>",
      ex: `
             2단계 (R-CNN 계열)           1단계 (YOLO · RetinaNet)
순서         ① 영역 제안 ② 영역마다 분류    격자의 모든 칸이 동시에 답
분류         추린 영역마다 따로            모든 칸 한꺼번에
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
      fig: (() => {
        const c = 22, x0 = 10, y0 = 14, sx = 196, sy = 58, sh = 36, seg = [["x", 36], ["y", 36], ["w", 36], ["h", 36], ["신뢰도", 62], ["클래스 91개의 확률", 216]];
        let s = "<rect x='" + (x0 + 3 * c) + "' y='" + (y0 + 3 * c) + "' width='" + c + "' height='" + c + "' style='fill:var(--gc)'/>" + f_grid(x0, y0, 6, c) +
          f_t(x0 + 3 * c, y0 + 6 * c + 18, "6 × 6 칸", { b: 1 }) + ARW(x0 + 4 * c + 2, y0 + 3.5 * c, sx - 6, sy + sh / 2, "var(--gc)"), x = sx;
        seg.forEach(([t, w], i) => {
          s += "<rect x='" + x + "' y='" + sy + "' width='" + w + "' height='" + sh + "' " + (i < 5 ? f_gc : "fill='none' stroke='currentColor'") + " stroke-width='1.6'/>" + f_t(x + w / 2, sy + 23, t, { b: 1, z: 13 });
          x += w;
        });
        s += f_t(sx, sy - 12, "칸 하나 = 숫자 96개", { a: "start", b: 1, z: 13.5 }) +
          f_t(sx + 72, sy + sh + 18, "[0] ~ [3] 상자", { m: 1, z: 12 }) + f_t(sx + 175, sy + sh + 18, "[4]", { m: 1, z: 12 }) + f_t(sx + 314, sy + sh + 18, "[5] ~ [95]", { m: 1, z: 12 });
        return SVG(630, y0 + 6 * c + 28, s, "6×6 격자의 칸 하나가 숫자 96개를 낸다: 상자 4개, 신뢰도 1개, 클래스 91개");
      })(),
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
      use: [
        ["손실이 둘", "`loss={\"box\": box_loss, \"class\": \"sparse_categorical_crossentropy\"}`", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter12_object-detection.ipynb"],
        ["상자 손실", "분류가 아니라 회귀다. 좌표 · 크기 · 신뢰도의 제곱 오차를 직접 쓴 함수로 더한다"],
        ["옵티마이저", "책은 `Adam(2e-4)`. 사전 훈련 백본을 함께 훈련하므로 기본값 1e-3 보다 낮춘다"],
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
      fig: (() => {
        const cx = 130, cy = 92, A = [[50, 140, "", "세로로 긴 것 (비율 0.5)"], [100, 100, "7 4", "정사각형 (비율 1.0)"], [140, 70, "2 4", "가로로 긴 것 (비율 2.0)"]];
        let s = "<rect x='" + (cx - 30) + "' y='" + (cy - 30) + "' width='60' height='60' fill='none' stroke='currentColor' stroke-width='1.5'/>" + f_t(cx, cy + 46, "격자 칸 하나", { z: 12, o: .8 });
        A.forEach(([w, h, d, t], i) => {
          s += "<rect x='" + (cx - w / 2) + "' y='" + (cy - h / 2) + "' width='" + w + "' height='" + h + "' style='fill:none;stroke:var(--gc)' stroke-width='2.6'" + (d ? " stroke-dasharray='" + d + "'" : "") + "/>" +
            "<line x1='290' y1='" + (56 + i * 34) + "' x2='330' y2='" + (56 + i * 34) + "' style='stroke:var(--gc)' stroke-width='2.6'" + (d ? " stroke-dasharray='" + d + "'" : "") + "/>" +
            f_t(342, 61 + i * 34, t, { a: "start", b: 1, z: 13.5 });
        });
        s += "<circle cx='" + cx + "' cy='" + cy + "' r='4'/>";
        return SVG(560, 176, s, "격자 칸 하나의 중심에 모양이 다른 앵커 상자 세 개가 놓여 있다");
      })() + "<p>세 앵커의 중심은 같은 칸이다. 비율 = 너비 ÷ 높이.</p>",
      ex: `
책의 단순 버전   칸마다 상자 1개    6 × 6 × 1  →   36개
앵커 3개라면     칸마다 상자 3개    6 × 6 × 3  →  108개

앵커 모양 예   세로로 긴 것(사람) · 가로로 긴 것(자동차) · 정사각형
모델이 내는 것  상자 자체가 아니라 '앵커를 얼마나 옮기고 늘릴지'`,
      code: [
        [String.raw`aspect_ratios = [0.5, 1.0, 2.0]`, "너비 ÷ 높이 3가지: 세로로 긴 것 · 정사각형 · 가로로 긴 것"],
        [String.raw`scales = [2**x for x in [0, 1 / 3, 2 / 3]]`, "컴프리헨션: 크기 배율 3가지 → `[1.0, 1.26, 1.59]`"],
        [String.raw`num_anchors = len(aspect_ratios) * len(scales)`, "비율 3 × 크기 3 → `9`. 칸마다 기준 상자 9개"],
      ],
      use: [
        ["keras-io RetinaNet", "위 코드의 출처. 비율 3 × 크기 3 = 칸마다 앵커 9개", "https://github.com/keras-team/keras-io/blob/master/examples/vision/retinanet.py"],
        ["KerasHub RetinaNet", "`AnchorGenerator(num_scales=3, aspect_ratios=[0.5, 1.0, 2.0])` 이 기본이다"],
        ["앵커가 없는 책의 YOLO", "칸마다 상자 하나라, 상자가 4개 이하인 이미지만 골라 훈련한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter12_object-detection.ipynb"],
      ],
      trap: "소스코드의 `num_anchors` 는 칸 하나가 내는 상자 수다. 출력 마지막 축이 그만큼 곱해진다.",
    },
    {
      id: "nms", t: "NMS = 겹치는 상자 중 점수 높은 것만 남긴다",
      key: "점수 1등을 채택하고, ==그것과 IoU 가 큰 상자를 지운다.== 남은 것으로 반복한다.",
      fig: (() => {
        const keep = (x, y, w, h, t) => "<rect x='" + x + "' y='" + y + "' width='" + w + "' height='" + h + "' " + f_gc + " stroke-width='2.6'/>" + f_t(x + 6, y + 17, t, { a: "start", b: 1 });
        const drop = (x, y, w, h, t) => "<rect x='" + x + "' y='" + y + "' width='" + w + "' height='" + h + "' fill='none' stroke='currentColor' stroke-width='1.5' stroke-dasharray='5 4'/>" + f_t(x + w - 6, y + h - 8, t, { a: "end", b: 1 });
        const s = drop(40, 44, 100, 80, "B 0.8") + keep(20, 28, 100, 80, "A 0.9") + drop(182, 54, 84, 76, "D 0.5") + keep(166, 36, 84, 80, "C 0.6") + f_t(145, 152, "NMS 전: 상자 4개", { b: 1, z: 13.5 }) +
          ARW(284, 80, 322, 80) + keep(340, 28, 100, 80, "A 0.9") + keep(486, 36, 84, 80, "C 0.6") + f_t(455, 152, "NMS 후: A, C 만 남는다", { b: 1, z: 13.5 });
        return SVG(590, 160, s, "겹치는 상자 A·B 와 C·D 중 점수 높은 A 와 C 만 남는다");
      })(),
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
      use: [
        ["KerasHub RetinaNet", "`keras_hub.layers.NonMaxSuppression` 이 기본 후처리다. `iou_threshold=0.5`"],
        ["keras-io RetinaNet", "`nms_iou_threshold=0.5` 로 클래스마다 따로 NMS 를 한다", "https://github.com/keras-team/keras-io/blob/master/examples/vision/retinanet.py"],
        ["책의 YOLO", "NMS 없이 신뢰도 문턱(`cutoff`)만으로 걸러 그린다. 칸마다 상자가 하나뿐이다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter12_object-detection.ipynb"],
      ],
      trap: "B 는 점수가 0.8 로 C 보다 높아도 지워진다. 점수가 아니라 **겹침**으로 지운다.",
    },
    {
      id: "fpn", t: "RetinaNet: 여러 해상도에서 동시에 예측",
      key: "깊은 층의 지도는 작아서 ==작은 물체가 한 칸보다 작아져 사라진다.== 깊은 층 특성을 키워 얕은 층과 합치고, 배율마다 예측한다.",
      fig: (() => {
        const L = [[30, 8, 12, "64 × 64", "작은 물체"], [262, 4, 15, "32 × 32", ""], [472, 2, 18, "16 × 16", "큰 물체"]], yb = 112;
        let s = "";
        L.forEach(([x, n, c, t, u], i) => {
          const w = n * c;
          s += f_grid(x, yb - w, n, c) + f_t(x + w / 2, yb + 20, t, { b: 1, m: 1, z: 13 }) + (u ? f_t(x + w / 2, yb + 37, u, { z: 12, o: .85 }) : "") + ARW(x + w / 2, yb + 44, x + w / 2, yb + 66) + f_t(x + w / 2, yb + 82, "예측", { b: 1 });
          if (i) { const px = L[i - 1][0] + L[i - 1][1] * L[i - 1][2]; s += ARW(x - 8, yb - 24, px + 8, yb - 24, "var(--gc)") + f_t((x + px) / 2, yb - 33, "2배 키워 더한다", { b: 1, z: 12 }); }
        });
        return SVG(560, yb + 90, s, "특성 피라미드: 깊고 작은 지도를 2배씩 키워 얕고 큰 지도에 더하고, 세 배율 모두에서 예측한다");
      })() + "<p>백본은 왼쪽에서 오른쪽으로 깊어진다. 특성 피라미드는 거꾸로, 깊은 쪽의 의미를 얕은 쪽에 보탠다.</p>",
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
      use: [
        ["keras-io RetinaNet", "`p4 = p4 + upsample_2x(p5)`. 깊은 지도를 2배 키워 얕은 지도에 더한다", "https://github.com/keras-team/keras-io/blob/master/examples/vision/retinanet.py"],
        ["초점 손실", "같은 예제의 분류 손실. `alpha=0.25, gamma=2.0` 이고 지수 2 가 `gamma` 다", "https://github.com/keras-team/keras-io/blob/master/examples/vision/retinanet.py"],
        ["케라스 내장 손실", "`keras.losses.BinaryFocalCrossentropy` 의 기본값도 `alpha=0.25, gamma=2.0` 이다"],
        ["크로스엔트로피와 차이", "쉬운 배경 칸 수만 개의 손실이 합쳐 물체 칸을 덮는 것을 막는다"],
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
  ctx: {
    key: "인코더가 그림을 ==평균 · 로그 분산== 두 벡터로 누르고, 샘플러가 좌표를 뽑으면 디코더가 그림으로 복원한다. 재구성 손실과 KL 손실을 함께 줄인다.",
    fig: FLOW([{ t: "그림", plain: true },
      { t: "인코더", s: "Conv2D strides=2 × 2", a: "(batch, 28, 28, 1)" },
      { t: "z_mean · z_log_var", s: "← 여기서 KL 손실", hi: true, a: "(batch, 2) × 2" },
      { t: "Sampler", s: "z = 평균 + 표준편차 × ε", hi: true, a: "난수 뽑기" },
      { t: "디코더", s: "Conv2DTranspose × 2", a: "(batch, 2)" },
      { t: "복원 그림", s: "↔ 입력과 재구성 손실", plain: true, a: "(batch, 28, 28, 1)" }], { dir: "v", alt: "VAE 의 shape 흐름: 그림 → 인코더 → 평균·분산(KL 손실) → 샘플러 → 디코더 → 복원 그림(재구성 손실)" }),
  },
  mods: [
    {
      id: "latent", t: "잠재 공간 = 그림을 좌표 몇 개로",
      key: "28×28 그림은 숫자 784개다. 이것을 ==숫자 2개(좌표)==로 누른 공간이 잠재 공간이고, 디코더가 좌표를 다시 그림으로 바꾼다.",
      fig: FLOW([{ t: "그림 (28, 28, 1)", s: "숫자 784개" }, { t: "인코더" }, { t: "잠재 좌표 (2,)", s: "[0.3, -1.2]", hi: true }, { t: "디코더" }, { t: "그림 (28, 28, 1)", s: "숫자 784개" }],
        { alt: "숫자 784개 그림을 인코더가 좌표 2개로 누르고 디코더가 다시 784개로 편다" }),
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
      use: [
        ["책의 MNIST 예제", "`latent_dim=2` 로 손글씨 숫자를 2차원 평면에 압축해 격자로 생성한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter17_image-generation.ipynb"],
        ["keras-io VAE", "같은 MNIST 구조를 `Sampling` 층과 `VAE` 모델로 구현한다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/vae.py"],
        ["Stable Diffusion", "픽셀 대신 VAE 가 압축한 잠재 공간에서 디퓨전을 돌려 계산량을 줄인다"],
      ],
      trap: "잠재 벡터 `z` 의 숫자 하나하나에 정해진 뜻은 없다. 모델이 알아서 정한 좌표다.",
    },
    {
      id: "ae-vs-vae", t: "오토인코더는 점, VAE 는 구름",
      key: "보통 오토인코더는 그림을 ==점 하나==로 보내서 점 사이가 비어 있다. VAE 는 ==평균과 분산(구름)==으로 보내서 빈 곳을 메운다.",
      fig: `
<svg viewBox="0 0 600 180" width="600" role="img" aria-label="오토인코더는 점 사이가 비고, VAE는 구름이 겹쳐 빈 곳이 없다">
  <g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="20" y="30" width="250" height="130"/><rect x="330" y="30" width="250" height="130"/></g>
  <g style="fill:var(--gc)"><circle cx="80" cy="80" r="5"/><circle cx="210" cy="120" r="5"/><circle cx="190" cy="60" r="5"/></g>
  <text x="140" y="104" font-size="22" fill="currentColor" font-weight="700">?</text>
  <g style="fill:var(--gc);fill-opacity:.26;stroke:var(--gc)" stroke-width="1.5"><circle cx="410" cy="88" r="42"/><circle cx="490" cy="112" r="42"/><circle cx="478" cy="68" r="38"/></g>
  <g style="fill:var(--gc)"><circle cx="410" cy="88" r="4"/><circle cx="490" cy="112" r="4"/><circle cx="478" cy="68" r="4"/></g>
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
      fig: f_sizes([{ n: 84, t: "(28, 28, 1)" }, { n: 48, t: "(14, 14, 32)", s: "strides=2" }, { n: 26, t: "(7, 7, 64)", s: "strides=2" },
        { n: 0, t: "(3136,) → (16,)", s: "Flatten · Dense" }, { n: 0, t: "(2,) × 2", s: "z_mean · z_log_var", hi: true }],
        "VAE 인코더의 shape 축소: 28 → 14 → 7 → 3136 → 16 → (2,) 두 벌"),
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
      fig: PLOT({ x: [-1.5, 3.5], y: [0, 1.2], w: 520, h: 240, xl: "뽑힌 좌표 z", yl: "밀도", xt: [-1, 0, 1, 2, 3], yt: [[0, "0"], [0.5, "0.5"], [1, "1.0"]],
        vl: [{ v: 1.0, label: "평균 1.0" }],
        fns: [
          { f: x => Math.exp(-0.5 * ((x - 1) / 0.37) ** 2) / (0.37 * Math.sqrt(2 * Math.PI)), label: "log_var = −2 (표준편차 0.37)", at: 1.45, anchor: "start", dx: 8, dy: 0 },
          { f: x => Math.exp(-0.5 * (x - 1) ** 2) / Math.sqrt(2 * Math.PI), label: "log_var = 0 (표준편차 1)", at: 2.3, anchor: "start", dx: 6, dy: -6 },
        ],
        pts: [
          { x: 1.18, y: Math.exp(-0.5 * ((1.18 - 1) / 0.37) ** 2) / (0.37 * Math.sqrt(2 * Math.PI)), label: "1.18 (ε = 0.5)", dx: 8, dy: 6 },
          { x: 0.56, y: Math.exp(-0.5 * ((0.56 - 1) / 0.37) ** 2) / (0.37 * Math.sqrt(2 * Math.PI)), label: "0.56 (ε = −1.2)", anchor: "end", dx: -8, dy: 4 },
        ],
        alt: "평균 1.0 에서 표준편차 0.37 과 1.0 정규분포 비교, 뽑힌 점 1.18 과 0.56" }),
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
      use: [
        ["재매개변수화 트릭", "난수 `epsilon` 을 바깥에서 넣어 줘야 `z_mean` · `z_log_var` 로 기울기가 흐른다"],
        ["책의 예제", "`Sampler(keras.Layer)` 로 위 코드를 그대로 구현한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter17_image-generation.ipynb"],
        ["keras-io VAE", "같은 층을 `Sampling` 이름으로 두고 `keras.random.normal` 을 부른다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/vae.py"],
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
      fig: (() => {
        const s =
          figBox(10, 26, 62, 42, "입력 x", "(28,28,1)") + ARW(74, 47, 100, 47) +
          figBox(102, 26, 76, 42, "encoder", "call()") + ARW(180, 47, 206, 47) +
          figBox(208, 26, 118, 42, "z_mean · log_var", "(2,) × 2") + ARW(328, 47, 354, 47) +
          figBox(356, 26, 84, 42, "Sampler", "z (2,)") + ARW(442, 47, 468, 47) +
          figBox(470, 26, 86, 42, "decoder", "복원 그림") +
          ARW(267, 70, 267, 116, "var(--gc)") +
          figBox(200, 118, 134, 42, "KL 손실", "구름을 원점으로", true) +
          "<path d='M41 70v108H513V162' fill='none' stroke='currentColor' stroke-width='1.5' stroke-dasharray='5 4'/>" +
          ARW(513, 70, 513, 116, "var(--gc)") +
          figBox(446, 118, 134, 42, "재구성 손실", "복원 ↔ 입력 x", true) +
          ARW(336, 139, 368, 139, "var(--gc)") + ARW(444, 139, 412, 139, "var(--gc)") +
          f_t(390, 144, "합산", { b: 1, z: 13 });
        return SVG(592, 186, s, "VAE 계산 흐름: encoder 출력에서 KL 손실이, decoder 출력과 입력 x 에서 재구성 손실이 나와 합쳐진다");
      })(),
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
      use: [
        ["책의 방식", "`compute_loss()` 만 덮어써 백엔드(TF · PyTorch · JAX)에 상관없이 돈다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter17_image-generation.ipynb"],
        ["keras-io VAE", "`train_step()` 을 덮어써 `tf.GradientTape` 로 두 손실의 기울기를 직접 낸다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/vae.py"],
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
      fig: PLOT({ x: [-6, 2.5], y: [0, 5.2], w: 520, h: 240, xl: "log_var (0 이면 분산 1)", yl: "KL 손실", xt: [-6, -4, -2, 0, 2], yt: [0, 1, 2, 3, 4, 5],
        vl: [{ v: 0, label: "분산 1" }],
        fns: [
          { f: lv => -0.5 * (1 + lv - Math.exp(lv)), label: "mean = 0", at: -4.2, anchor: "start", dx: 6, dy: 14 },
          { f: lv => -0.5 * (1 + lv - 1 - Math.exp(lv)), label: "mean = 1", at: -4.2, anchor: "start", dx: 6, dy: -10 },
        ],
        pts: [
          { x: 0, y: 0, label: "(0, 0) 최소", dx: 8, dy: -8 },
          { x: 0, y: 0.5, label: "(0, 0.5)", dx: 8, dy: 4, hi: false },
          { x: -2, y: 1.068, label: "(−2, 1.07)", anchor: "end", dx: -8, dy: -6, hi: false },
        ],
        alt: "log_var 에 따른 KL 손실 곡선: log_var = 0, mean = 0 에서 최소 0 이고 양쪽으로 커진다" }),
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
      use: [
        ["책의 예제", "`ops.mean(kl_loss)` 를 픽셀 합 재구성 손실에 더해 균형을 맞춘다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter17_image-generation.ipynb"],
        ["keras-io VAE", "잠재 축을 `ops.sum(..., axis=1)` 로 더한 뒤 배치 평균을 낸다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/vae.py"],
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
  ctx: {
    key: "훈련할 때는 ==그림에 잡음을 섞어 U-Net 이 잡음을 맞히게== 하고, 생성할 때는 ==순수 잡음에서 같은 U-Net 을 여러 번 돌려== 그림을 꺼낸다.",
    fig: FLOW([{ t: "그림 + 잡음" }, { t: "비율대로 섞기" }, { t: "U-Net", s: "잡음 예측", hi: true }, { t: "손실", s: "예측 ↔ 실제 잡음" }], { alt: "디퓨전 훈련 흐름" }) +
      "<p>위: 훈련 (한 스텝) · 아래: 생성 (t = 1 → 0 을 여러 걸음 반복)</p>" +
      FLOW([{ t: "순수 잡음", s: "t = 1" }, { t: "U-Net → 원본 추정 → 덜 섞기", s: "스텝마다 반복", hi: true }, { t: "생성 그림", s: "t = 0" }], { alt: "디퓨전 생성 흐름" }),
  },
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
      use: [
        ["책의 꽃 이미지 예제", "`Oxford Flowers` 에 잡음을 섞어 U-Net 을 훈련한다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter17_image-generation.ipynb"],
        ["keras-io DDIM", "같은 코사인 스케줄과 `signal_rates * images + noise_rates * noises` 식을 쓴다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/ddim.py"],
      ],
      trap: "잡음을 '더한다'가 아니라 '섞는다'다. 잡음이 늘면 그림은 그만큼 옅어진다.",
    },
    {
      id: "schedule", t: "스케줄: 신호율² + 잡음율² = 1",
      key: "디퓨전 시간 `t`(0~1) 하나가 ==각도 하나==를 정하고, 그 `cos` 이 신호율, `sin` 이 잡음율이다.",
      fig: (() => {
        const a0 = Math.acos(0.95), a1 = Math.acos(0.02);
        const sig = t => Math.cos(a0 + t * (a1 - a0)), noi = t => Math.sin(a0 + t * (a1 - a0));
        return PLOT({ x: [0, 1], y: [0, 1.08], w: 520, h: 240, xl: "디퓨전 시간 t", yl: "비율", xt: [[0, "0.0"], [0.25, "0.25"], [0.5, "0.5"], [0.75, "0.75"], [1, "1.0"]], yt: [[0, "0"], [0.5, "0.5"], [1, "1.0"]],
          vl: [{ v: 0.5 }],
          fns: [
            { f: sig, label: "신호율 (cos)", at: 0.16, anchor: "start", dx: 6, dy: -8 },
            { f: noi, label: "잡음율 (sin)", at: 0.82, anchor: "end", dx: -6, dy: -10 },
          ],
          pts: [
            { x: 0.5, y: sig(0.5), label: "(0.5, 0.59)", dx: 8, dy: 14 },
            { x: 0.5, y: noi(0.5), label: "(0.5, 0.80)", anchor: "end", dx: -8, dy: -8, hi: false },
          ],
          alt: "t 가 0 에서 1 로 갈 때 신호율 cos 은 줄고 잡음율 sin 은 커진다" });
      })(),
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
      use: [
        ["코사인 스케줄", "선형 스케줄보다 끝에서 너무 빨리 잡음만 남지 않아 책과 DDIM 예제가 이 방식을 쓴다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/ddim.py"],
        ["책의 예제", "`min_signal_rate=0.02, max_signal_rate=0.95` 기본값을 그대로 쓴다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter17_image-generation.ipynb"],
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
      use: [
        ["손실 선택", "책과 keras-io DDIM 은 픽셀별 잡음 오차에 `mean_absolute_error` (L1) 를 쓴다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/ddim.py"],
        ["책의 예제", "`compute_loss` 에서 실제 잡음과 예측 잡음의 차이만 돌려준다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter17_image-generation.ipynb"],
      ],
      trap: "정답 레이블이 필요 없다. 방금 직접 섞은 잡음이 정답이다.",
    },
    {
      id: "recover", t: "잡음을 알면 원본이 나온다",
      key: "섞는 식을 그림에 대해 풀면 된다: ==(섞인 그림 − 잡음율 × 잡음) ÷ 신호율.==",
      fig: ROW(M([0.2, 0.4], { cap: "섞인 그림" }), "− 0.8 ×", M([-0.5, 0.5], { cap: "예측 잡음", cls: "b" }), "÷ 0.6 =", M([1.0, 0.0], { cap: "추정 원본", cls: "c", hi: [[0, 0]] })),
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
      fig: FLOW([{ t: "t = 1.00", s: "순수 잡음" }, { t: "t = 0.75", s: "윤곽" }, { t: "t = 0.50", s: "형태" }, { t: "t = 0.25", s: "세부" }, { t: "t = 0.00", s: "완성 그림", hi: true }],
        { alt: "t 가 1.00 에서 0.75, 0.50, 0.25 를 거쳐 0.00 완성 그림으로 간다" }),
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
      use: [
        ["DDIM 스텝 수", "20~50 스텝이면 충분하다. keras-io DDIM 은 20 스텝으로 꽃 그림을 뽑는다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/ddim.py"],
        ["EMA 가중치", "실무에서는 훈련 가중치의 이동 평균(`ema_network`)으로 생성해 흔들림을 줄인다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/ddim.py"],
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
  <g stroke="currentColor" stroke-width="1.8" style="fill:var(--gc);fill-opacity:.26">
    <rect x="30" y="20" width="26" height="130"/><rect x="120" y="45" width="26" height="80"/><rect x="210" y="65" width="26" height="40"/>
    <rect x="300" y="65" width="26" height="40"/><rect x="390" y="45" width="26" height="80"/><rect x="480" y="20" width="26" height="130"/>
  </g>
  <g stroke="currentColor" stroke-width="1.5" fill="none">
    <path d="M56 85H120M146 85H210M236 85H300M326 85H390M416 85H480"/>
    <path d="M43 20V8H493V20" style="stroke:var(--gc)" stroke-width="2" stroke-dasharray="5 3"/><path d="M133 45V30H403V45" style="stroke:var(--gc)" stroke-width="2" stroke-dasharray="5 3"/>
  </g>
  <g font-size="13" fill="currentColor" text-anchor="middle" font-family="monospace">
    <text x="43" y="170">64</text><text x="133" y="170">32</text><text x="223" y="170">16</text><text x="313" y="170">16</text><text x="403" y="170">32</text><text x="493" y="170">64</text>
    <text x="268" y="192" font-family="inherit">한 변의 크기(예시): 줄였다가 → 다시 키운다. 입력과 출력의 크기가 같다</text>
  </g>
  <text x="518" y="14" font-size="13" font-weight="700" style="fill:var(--gc)">지름길(이어 붙임)</text>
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
      use: [
        ["책과 keras-io DDIM", "잡음 분산(`noise_rates**2`)을 사인·코사인 임베딩으로 바꿔 U-Net 에 이어 붙인다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/ddim.py"],
        ["분할에서도", "의료 영상 분할에서 나온 구조라, 세부가 중요한 분할 모델에도 그대로 쓴다"],
      ],
      trap: "분할 모델과 다른 점은 지름길이다. 줄이면서 잃은 세부를 지름길로 되살린다.",
    },
    {
      id: "text-to-image", t: "텍스트-투-이미지 = 부품 3개",
      key: "잡음 제거 모델에 ==글의 임베딩==을 조건으로 더 넣는다. 무거워서 픽셀이 아니라 ==VAE 의 잠재 공간==에서 디퓨전을 한다.",
      fig: FLOW([{ t: "프롬프트", s: "문자열" }, { t: "텍스트 인코더", s: "글 임베딩" }, { t: "디퓨전 모델", s: "잠재 공간에서 잡음 제거", hi: true }, { t: "VAE 디코더", s: "잠재 → 픽셀" }, { t: "그림", s: "(512, 512, 3)", plain: true }],
        { alt: "프롬프트 → 텍스트 인코더 → 잠재 공간 디퓨전 → VAE 디코더 → 512×512 그림" }),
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
        [String.raw`prompt = "A NASA astronaut riding an origami elephant in New York City"`, ""],
        [String.raw`task.generate(prompt)`, "글 → 임베딩 → 잡음 걷어 내기 반복 → 디코딩 → 그림"],
      ],
      use: [
        ["책의 예제", "`stable_diffusion_3_medium` 프리셋으로 부품 3개를 한 번에 불러온다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter17_image-generation.ipynb"],
        ["잠재 공간 탐색", "같은 프롬프트에 초기 잡음이나 임베딩만 바꿔 변주 이미지를 만든다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/random_walks_with_stable_diffusion.py"],
      ],
      trap: "훈련은 (그림, 캡션) 쌍으로 한다. 캡션에 맞는 쪽으로 잡음을 걷는 법을 배운다.",
    },
    {
      id: "slerp", t: "프롬프트 사이를 걷는다: 구면 보간",
      key: "텍스트 임베딩 공간도 연속이다. 두 임베딩 사이를 ==각도를 따라== 조금씩 옮기면 그림이 매끄럽게 바뀐다.",
      fig: (() => {
        const ox = 74, oy = 186, R = 140;
        const p1x = ox + R, p1y = oy, p2x = ox, p2y = oy - R;
        const linX = ox + R * 0.5, linY = oy - R * 0.5;
        const arcX = ox + R * Math.SQRT1_2, arcY = oy - R * Math.SQRT1_2;
        const s =
          "<line x1='" + (ox - 12) + "' y1='" + oy + "' x2='" + (ox + R + 24) + "' y2='" + oy + "' stroke='currentColor' opacity='.4'/>" +
          "<line x1='" + ox + "' y1='" + (oy + 12) + "' x2='" + ox + "' y2='" + (oy - R - 20) + "' stroke='currentColor' opacity='.4'/>" +
          "<path d='M" + p1x + " " + p1y + " A" + R + " " + R + " 0 0 0 " + p2x + " " + p2y + "' fill='none' style='stroke:var(--gc)' stroke-width='2.6'/>" +
          "<line x1='" + p1x + "' y1='" + p1y + "' x2='" + p2x + "' y2='" + p2y + "' stroke='currentColor' stroke-width='1.5' stroke-dasharray='5 4'/>" +
          ARW(ox, oy, p1x, p1y) + ARW(ox, oy, p2x, p2y) +
          ARW(ox, oy, linX, linY, "currentColor") + ARW(ox, oy, arcX, arcY, "var(--gc)") +
          "<circle cx='" + r1(linX) + "' cy='" + r1(linY) + "' r='5' fill='#fff' stroke='currentColor' stroke-width='1.8'/>" +
          "<circle cx='" + r1(arcX) + "' cy='" + r1(arcY) + "' r='6' style='fill:var(--gc);stroke:currentColor' stroke-width='1.5'/>" +
          f_t(p1x + 8, p1y + 4, "v1 [1, 0]", { a: "start", b: 1, m: 1 }) +
          f_t(p2x - 8, p2y - 6, "v2 [0, 1]", { a: "end", b: 1, m: 1 }) +
          f_t(linX + 10, linY + 18, "직선 평균 [0.5, 0.5] · 길이 0.71", { a: "start", z: 12 }) +
          f_t(arcX + 12, arcY - 6, "구면 보간 [0.71, 0.71] · 길이 1.0", { a: "start", b: 1, z: 12.5 });
        return SVG(480, 210, s, "단위원 위 v1 과 v2 사이: 직선 평균은 원 안쪽으로 짧아지고, 구면 보간은 원 위에서 길이를 유지한다");
      })(),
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
      use: [
        ["책의 예제", "Stable Diffusion 프롬프트 임베딩 사이를 `slerp` 로 훑어 보간 영상을 만든다", "https://github.com/fchollet/deep-learning-with-python-notebooks/blob/master/chapter17_image-generation.ipynb"],
        ["keras-io 랜덤 워크", "초기 잡음이나 텍스트 임베딩 사이를 원호 보간해 연속 장면을 생성한다", "https://github.com/keras-team/keras-io/blob/master/examples/generative/random_walks_with_stable_diffusion.py"],
      ],
      trap: "VAE 의 잠재 공간을 걷는 것과 같은 성질이다. 걷는 곳이 그림 좌표가 아니라 글 임베딩일 뿐이다.",
    },
  ],
});
