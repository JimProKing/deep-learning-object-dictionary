<div align="center">

<a href="https://jimproking.github.io/deep-learning-object-dictionary/">
  <img src="docs/img/hero.png" alt="딥러닝 객체 사전" width="100%">
</a>

# 딥러닝 객체 사전

**딥러닝과 케라스를, 장(章)이 아니라 객체로 다시 나눴다.**<br>
객체 40개 · 개념 모듈 320개 · 해설이 붙은 코드 2,000줄 · 손필기 61장

### [▶ 지금 열어 보기](https://jimproking.github.io/deep-learning-object-dictionary/)

[노트](https://jimproking.github.io/deep-learning-object-dictionary/showcase.html) ·
[마인드맵](https://jimproking.github.io/deep-learning-object-dictionary/mindmap.html) ·
[실습설명서](https://jimproking.github.io/deep-learning-object-dictionary/lab.html)

</div>

---

## 설명하지 않는다. 보여 준다.

브로드캐스팅을 문단으로 설명하는 대신 이렇게 쓴다.

```
[[1, 2, 3], [4, 5, 6]] + [10, 20, 30]
[[1, 2, 3], [4, 5, 6]] + [[10, 20, 30], [10, 20, 30]]     ← 이렇게 된다
  →  [[11, 22, 33], [14, 25, 36]]
```

어텐션도 수식 대신 손으로 따라 계산할 수 있는 숫자 세 줄이다.

```
station · the = 0    station · train = 1    station · station = 2      ① 점수 = 점곱
softmax([0, 1, 2])  →  [0.09, 0.24, 0.67]                              ② 합이 1 인 비율로
0.09×[1,-1] + 0.24×[1,0] + 0.67×[1,1]  →  [1.00, 0.58]                 ③ 그 비율로 섞는다
```

320개 모듈이 전부 이 방식이다. **암산이 되는 숫자 예시가 먼저 나오고, 코드는 그다음이다.**

<table>
<tr>
<td width="50%"><img src="docs/img/f4.png" alt="(256, 256, 3) = 256×256 판 3장"></td>
<td width="50%"><img src="docs/img/f2.png" alt="창을 한 칸씩 밀면 특성 맵이 나온다"></td>
</tr>
<tr>
<td align="center"><sub><b>shape (256, 256, 3)</b> 은 256×256 판 3장</sub></td>
<td align="center"><sub><b>합성곱</b>은 창을 밀며 곱해서 더하는 것</sub></td>
</tr>
<tr>
<td><img src="docs/img/f1.png" alt="브로드캐스팅 = 작은 쪽을 복사해 맞춘다"></td>
<td><img src="docs/img/f3.png" alt="어텐션: 그 비율대로 벡터를 섞는다"></td>
</tr>
<tr>
<td align="center"><sub><b>브로드캐스팅</b>은 작은 쪽을 복사해 맞추는 것</sub></td>
<td align="center"><sub><b>어텐션</b>은 비율대로 섞는 가중 평균</sub></td>
</tr>
</table>

## 왜 '객체'인가

책은 장 순서로 읽지만, 머릿속에 남는 것과 소스코드에서 만나는 것은 **객체**다.
`Conv2D`, `loss`, `Embedding`, `MultiHeadAttention`. 그래서 책 20개 장을 통째로 풀어 객체 40개로 다시 묶었다.

객체 하나는 다시 **개념 하나짜리 모듈**로 쪼갰다. 모듈 하나는 화면 한 장에 들어오고, 구성이 언제나 같다.

| | 모듈 한 장의 구성 | 예 |
|---|---|---|
| 1 | **제목이 곧 결론** | `axis = 그 축을 없애는 방향으로 합친다` |
| 2 | **핵심 한 줄** | `axis=0` 이면 0번 축이 사라진다. (2, 3) 에서 2가 사라져 (3,) 이 남는다. |
| 3 | **숫자 예시** | `[[1,2,3],[4,5,6]].sum(axis=0) → [5, 7, 9]` |
| 4 | **코드 + 줄마다 해설** | `probs.argmax(axis=-1)` ← 줄마다 가장 큰 값의 **위치** → `[1 0]` |
| 5 | **착각 주의** | '0번 축 방향으로 계산'이 아니라 '0번 축을 없앤다'로 외운다. |

코드 해설은 **파이썬을 잊어가는 사람**을 기준으로 썼다. `with`, `*args`, 컴프리헨션, `lambda`, 튜플 풀기, `super().__init__()` 처럼
막히기 쉬운 문법은 그 줄에서 바로 풀어 준다. shape 가 바뀌는 줄에는 `(60000, 28, 28) → (60000, 784)` 처럼 변화를 적었다.

목표는 하나다. **이 사전을 읽고 나면 처음 보는 모델의 소스코드를 읽을 수 있다.**

## 세 가지 화면

### 01 · 노트 — 손으로 쓴 딥러닝

공책에 손으로 옮겨 그린 필기 61장을 객체별로 배치하고, 옆에 그 객체의 개념 목록을 붙였다. 사진을 누르면 크게 보인다.

<table>
<tr>
<td width="50%"><img src="docs/img/notes.png" alt="노트 첫 화면"></td>
<td width="50%"><img src="docs/img/spread.png" alt="합성곱 필기와 개념 목록"></td>
</tr>
</table>

### 02 · 마인드맵 — 전체가 한 장에

객체 40개가 어떻게 이어지는지 본다. 객체를 누르면 모듈이 펼쳐지고, **먼저 알아야 하는 것**과 **이걸 알면 열리는 것**이 선으로 이어진다.
'흐름' 보기는 텐서에서 시작해 LLM 까지, 무엇 위에 무엇이 쌓이는지를 위에서 아래로 보여 준다.

<table>
<tr>
<td width="50%"><img src="docs/img/map.png" alt="마인드맵 나무 보기"></td>
<td width="50%"><img src="docs/img/flow.png" alt="마인드맵 흐름 보기"></td>
</tr>
<tr>
<td align="center"><sub>나무 · 전체 구조</sub></td>
<td align="center"><sub>흐름 · 위에서 아래로 쌓인다</sub></td>
</tr>
</table>

### 03 · 실습설명서 — 개념 한 줄, 숫자, 코드, 줄별 해설

왼쪽에서 객체를 고르면 모듈이 차례로 나온다. `F` 를 누르면 **촬영 모드**: 모듈이 한 장씩 화면에 꽉 차고 `←` `→` 로 넘긴다. `/` 는 찾기.

<img src="docs/img/lab.png" alt="실습설명서" width="100%">

## 담긴 것

| 그룹 | 객체 | 모듈 | 무엇을 다루나 |
|---|:-:|:-:|---|
| **데이터** | 3 | 23 | 텐서 · 텐서 연산 · 데이터 준비 |
| **학습 엔진** | 6 | 45 | Dense 층 · 활성화 함수 · 손실 함수 · 그레이디언트 · 옵티마이저 · 훈련 루프 |
| **케라스 도구** | 6 | 45 | 케라스와 백엔드 · 층과 모델 · compile → fit → evaluate → predict · 문제 유형별 조립법 · 콜백 · 사용자 정의 훈련 |
| **일반화** | 4 | 30 | 과소적합 · 과대적합 · 검증 방법 · 규제 · 워크플로 |
| **이미지** | 9 | 74 | 합성곱 층 · 풀링 · 컨브넷 조립 · 사전 훈련 모델 · 아키텍처 패턴 · ViT · 컨브넷 해석 · 이미지 분할 · 객체 탐지 |
| **시퀀스 · 텍스트** | 8 | 70 | 시계열 데이터 · RNN · LSTM · GRU · 토큰화 · 임베딩 · 어텐션 · 트랜스포머 · 언어 모델과 생성 · 사전 훈련 LLM 쓰기 |
| **이미지 생성** | 2 | 18 | 오토인코더 · VAE · 디퓨전 |
| **실전** | 2 | 15 | 튜닝과 앙상블 · 속도와 규모 |
| | **40** | **320** | |

텐서의 대괄호 세는 법에서 시작해 LoRA 와 디퓨전까지 간다. 교재는 『케라스 창시자에게 배우는 딥러닝 개정 3판』(프랑소와 숄레 · 매튜 왓슨) 전 20장이다.

## 이렇게 쓰면 좋다

- **처음 배운다** → 마인드맵의 '흐름' 보기에서 맨 위(텐서)부터 내려온다.
- **특정 개념이 헷갈린다** → 실습설명서에서 `/` 로 찾는다. `shape`, `드롭아웃`, `softmax` 처럼.
- **남의 코드를 읽다 막혔다** → 그 클래스 이름(`Conv2D`, `MultiHeadAttention`, `TextVectorization` …)으로 찾으면 인자 하나하나의 뜻이 나온다.
- **강의 · 발표 · 촬영** → 촬영 모드(`F`)로 한 장씩 넘긴다.

## 구조

```
index.html · showcase.html · mindmap.html · lab.html   화면 넷
assets/          공통 엔진(core.js) · 스타일 · 데이터 목록(load.js)
data/            객체 데이터 8개 파일. 형식과 글 규칙은 data/FORMAT.md
notes/           손필기 사진 61장
tools/check.js   데이터 형식 검사
```

빌드 단계도, 외부 라이브러리도 없다. 내려받아 `index.html` 을 열면 인터넷 없이 그대로 돈다.
`main` 에 푸시하면 GitHub Actions 가 형식 검사를 거쳐 Pages 에 올린다.

```bash
node tools/check.js      # 데이터 형식 검사
```

## 참고

- **코드.** 예제 코드는 저자가 공개한 노트북([fchollet/deep-learning-with-python-notebooks](https://github.com/fchollet/deep-learning-with-python-notebooks), MIT)을 모듈 크기로 자른 것이고, 책에 코드가 없는 대목 일부는 직접 채웠다. **읽기 위한 코드이며 이 레포에서 실행해 검증하지는 않았다.** "숫자는 예시"라고 적힌 훈련 로그는 설명용 숫자다.
- **도구.** 정리와 화면 구현에 Claude Code 를 함께 썼다. 필기는 손으로 했다.
- 틀린 곳을 발견하면 이슈로 알려 주면 고친다.
