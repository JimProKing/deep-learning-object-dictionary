/* 그룹: 시퀀스 — 시계열 데이터 · 순환 신경망 · 토큰화 · 임베딩 */

LAB.add({
  id: "timeseries", g: "seq", name: "시계열 데이터", en: "Timeseries",
  one: "시간 순서로 잰 값의 줄. '과거 N개 → 미래 1개' 쌍으로 잘라서 먹인다.",
  needs: ["tensor", "dataset"],
  mods: [
    {
      id: "table", t: "시계열 = (timesteps, features) 표",
      key: "한 줄이 ==한 시각==, 한 열이 ==잰 값 하나==다. 줄의 순서가 곧 정보다.",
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
        [String.raw`    print(inputs.shape, targets.shape)`, "→ `(2, 3) (2,)`  윈도우 2개 × 길이 3"],
      ],
      trap: "윈도우끼리 겹친다. 미리 다 만들면 메모리 낭비라서 필요할 때 잘라 주는 Dataset 을 쓴다.",
    },
    {
      id: "rate-length-delay", t: "sampling_rate · sequence_length · delay 를 숫자로",
      key: "`sampling_rate` = 몇 칸마다 하나 집나, `sequence_length` = 몇 개 집나, `delay` = 윈도우 첫 칸에서 타깃까지 몇 칸인가.",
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
        [String.raw`delay = sampling_rate * (sequence_length + 24 - 1)`, "→ `858`  윈도우 첫 칸 기준, 마지막 입력의 24시간 뒤"],
        [String.raw`batch_size = 256`, "윈도우 256개가 배치 하나"],
      ],
      trap: "`sequence_length` 는 원본 칸 수가 아니라 ==집은 개수==다. 원본으로는 6 × 120 = 720칸을 덮는다.",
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
      trap: "정답 줄 `temperature` 는 정규화하지 않았다. 그래서 MAE 가 그대로 °C 단위다.",
    },
    {
      id: "baseline", t: "상식 기준점 = '24시간 뒤 기온은 지금과 같다'",
      key: "모델 없이 찍은 답의 오차를 먼저 잰다. 이 숫자를 못 넘는 모델은 쓸모없다.",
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
  mods: [
    {
      id: "loop", t: "RNN = for 루프 + 상태",
      key: "스텝마다 ==지금 입력과 이전 상태==를 합쳐 출력을 내고, 그 출력이 다음 스텝의 상태가 된다.",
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
      trap: "첫 숫자 `16` 은 `units`, 곧 상태(출력)의 칸 수다. timesteps 와 상관없다.",
    },
    {
      id: "lstm", t: "LSTM = 오래 기억하는 통로 c 를 따로 둔다",
      key: "`SimpleRNN` 은 긴 시퀀스에서 앞쪽을 잊는다. LSTM 은 ==별도 통로 `c`== 에 정보를 실어 두고, 게이트가 0~1 을 곱해 통과량을 정한다.",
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
    dot(input_t, Wo) + dot(state_t, Uo) + bo)`, "출력 게이트: 통로의 값을 얼마나 꺼낼까"],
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
GRU         LSTM 보다 적다 (게이트가 적다)

기준점 2.44  →  LSTM(16) 하나로 검증 MAE 2.36°C     # 책 기준`,
      code: [
        [String.raw`inputs = keras.Input(shape=(sequence_length, raw_data.shape[-1]))`, "`raw_data.shape[-1]` 은 마지막 축의 칸 수 = 14 → `(None, 120, 14)`"],
        [String.raw`x = layers.LSTM(16)(inputs)`, "마지막 스텝의 출력 → `(None, 16)`. `layers.GRU(16)` 으로 바꿔도 shape 는 같다"],
        [String.raw`outputs = layers.Dense(1)(x)`, "숫자 하나(기온). 회귀라서 활성화 없음 → `(None, 1)`"],
        [String.raw`model = keras.Model(inputs, outputs)`, ""],
        [String.raw`model.compile(optimizer="adam", loss="mse", metrics=["mae"])`, "손실은 제곱 오차, 눈으로 볼 지표는 절대 오차(°C)"],
      ],
      trap: "게이트 이름(잊기·입력·출력)은 설계 의도일 뿐이다. 실제로 무엇을 하는지는 학습된 가중치가 정한다.",
    },
    {
      id: "recurrent-dropout", t: "recurrent_dropout = 모든 스텝에 같은 마스크",
      key: "스텝마다 다른 칸을 끄면 스텝을 건너 전달되는 신호가 망가진다. ==같은 칸을 끝까지== 끈다.",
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
      trap: "기온에서는 도움이 안 된다(최근 값이 가장 중요한데 거꾸로 읽으면 그게 가장 먼저 잊힌다). 텍스트에서는 잘 통한다.",
    },
  ],
});

LAB.add({
  id: "tokenizer", g: "seq", name: "토큰화", en: "Tokenization / TextVectorization",
  one: "글을 조각(토큰)으로 자르고 조각마다 번호를 붙인다. 모델은 번호만 받는다.",
  needs: ["dataset"],
  mods: [
    {
      id: "three-steps", t: "텍스트 → 토큰 → 번호. 세 단계",
      key: "==표준화==(소문자로) → ==분할==(조각내기) → ==인덱싱==(사전에서 번호 찾기). 사전에 없는 조각은 `[UNK]` 번호가 된다.",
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
      ex: `
"the cats sat"

문자       →  t h e _ c a t s _ s a t         # 토큰 12개, 사전 수십 개, 모르는 단어 없음
단어       →  the / cats / sat                # 토큰 3개, 사전이 끝없이 커짐, 없으면 [UNK]
부분 단어  →  the / cat / s / sat             # 토큰 4개, 사전 크기를 내가 정함

부분 단어가 어디서 잘리는지는 사전에 따라 다르다`,
      code: [
        [String.raw`re.findall(r".", "the cats sat")`, "`.` 은 아무 글자 하나. 공백도 토큰이 된다 → 12개"],
        [String.raw`re.findall(r"[\w]+|[.,!?;]", "the cats sat")`, "→ `['the', 'cats', 'sat']`"],
      ],
      trap: "오늘날의 LLM 은 모두 부분 단어 토큰화를 쓴다.",
    },
    {
      id: "bpe", t: "BPE = 가장 자주 붙어 나오는 쌍을 하나로 합친다",
      key: "글자 단위에서 시작해 ==제일 흔한 이웃 쌍==을 합치는 일을, 사전이 원하는 크기가 될 때까지 반복한다.",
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
        [String.raw`counts = merge_pair(counts, first, second)`, "모든 단어에서 `l o` 를 `lo` 로 바꾼다"],
      ],
      trap: "처음 보는 단어도 `[UNK]` 가 되지 않는다. 사전에 있는 조각으로 쪼개지고, 최악이면 글자 단위까지 내려간다.",
    },
    {
      id: "adapt", t: "adapt() = 데이터를 훑어 사전을 만든다",
      key: "`TextVectorization` 층은 `adapt()` 때 단어를 세어 ==자주 나온 순으로== 번호를 붙인다. 0번은 패딩, 1번은 `[UNK]` 로 비워 둔다.",
      ex: `
adapt 에 넣은 글:  "the cat sat" / "the cat" / "the"
횟수:  the 3,  cat 2,  sat 1

사전  →  0: ""(패딩)   1: [UNK]   2: the   3: cat   4: sat

"The dog sat!"  →  [2, 1, 4]        # 소문자로, 구두점 제거, dog 는 [UNK]`,
      code: [
        [String.raw`max_length = 600`, ""],
        [String.raw`max_tokens = 30_000`, "`_` 는 자릿수 구분용. 30000 과 같다"],
        [String.raw`text_vectorization = layers.TextVectorization(`, "표준화·분할·인덱싱을 한 층이 다 한다"],
        [String.raw`    max_tokens=max_tokens,`, "사전 크기 상한. 자주 나온 30000개만 남기고 나머지는 `[UNK]`"],
        [String.raw`    split="whitespace",`, "공백으로 자른다(단어 토큰화)"],
        [String.raw`    output_mode="int",`, "출력은 번호의 줄"],
        [String.raw`    output_sequence_length=max_length,`, "길이를 600 으로 맞춘다"],
        [String.raw`)`, ""],
        [String.raw`train_ds_no_labels = train_ds.map(lambda x, y: x)`, "`lambda x, y: x` 는 (글, 레이블) 에서 글만 남기는 이름 없는 함수"],
        [String.raw`text_vectorization.adapt(train_ds_no_labels)`, "훈련 글을 훑어 사전을 만든다. 가중치 학습이 아니라 단어 세기다"],
      ],
      trap: "`adapt()` 는 훈련 데이터로만 한다. 직접 만든 `WordTokenizer` 예시와 달리 여기서는 `[UNK]` 가 1번이다.",
    },
    {
      id: "padding", t: "패딩 = 짧으면 0 으로 채우고, 길면 자른다",
      key: "배치는 네모난 텐서라서 ==문장 길이가 같아야== 한다. `output_sequence_length` 에 맞춘다.",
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
      trap: "multi_hot 은 `Dense` 로, int 는 `Embedding` 으로 간다. 책 기준 이 `Dense` 하나짜리 모델이 테스트 정확도 약 88%다.",
    },
    {
      id: "bigram", t: "바이그램 = 이웃한 두 단어도 토큰으로",
      key: "집합 모델은 순서를 버려서 'not bad' 와 'bad' 를 구분 못 한다. ==두 단어 쌍==을 토큰에 넣어 순서를 조금 되살린다.",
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
      trap: "`input_dim` 은 입력의 shape 가 아니다. ==사전 크기==다. 사전보다 큰 번호가 들어오면 꺼낼 줄이 없다.",
    },
    {
      id: "mask", t: "mask_zero=True = 패딩 0 은 없는 셈 친다",
      key: "길이를 맞추려 채운 0 은 단어가 아니다. 마스크가 ==어느 칸이 진짜인지== 뒤 층에 알려 주고, 순환 층은 가짜 칸을 건너뛴다.",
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
      key: "표의 숫자는 처음엔 무작위이고, 다른 가중치처럼 ==역전파로 배운다==.",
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
        [String.raw`cbow_model.summary()`, "→ `embedding_1 (Embedding)  (None, 8, 64)  1,920,000`"],
        [String.raw`cbow_embedding.embeddings`, "표 그 자체. shape `(30000, 64)` 의 가중치"],
      ],
      trap: "한 배치에서 고쳐지는 건 그 배치에 ==나온 번호의 줄==뿐이다. 드문 단어의 줄은 거의 안 배운다.",
    },
    {
      id: "pretrain", t: "사전 훈련 = 레이블 없는 과제로 표를 먼저 배운다",
      key: "긍정/부정 레이블만으로는 좋은 표를 못 배운다. ==가운데 단어를 가리고 주변 단어로 맞히는 과제==(CBOW)로 먼저 훈련한 표를 가져다 쓴다.",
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
      trap: "표를 처음부터 배우면 책 기준 테스트 약 84%, 훈련 99%로 과대적합한다. 바이그램(90%)보다 못하다.",
    },
    {
      id: "after", t: "임베딩 뒤에 붙이는 것: 평균(집합) 또는 LSTM(시퀀스)",
      key: "임베딩 출력은 3겹 `(batch, 길이, 차원)` 이다. ==시간 축을 없애 2겹으로== 만들어야 `Dense` 에 넣을 수 있다.",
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
        [String.raw`x = keras.layers.Bidirectional(keras.layers.LSTM(hidden_dim))(x)`, "(다른 모델) 평균 대신 순환 층: `(None, 600, 64)` → `(None, 128)`"],
      ],
      trap: "평균은 '어떤 단어가 있었나'만 남긴다. 순서가 필요하면 순환 층이나 트랜스포머를 붙인다.",
    },
  ],
});
