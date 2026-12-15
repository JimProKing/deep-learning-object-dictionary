# 딥러닝 객체 사전

**바로 보기 → https://jimproking.github.io/deep-learning-object-dictionary/**

『케라스 창시자에게 배우는 딥러닝 개정 3판』을 장(章)이 아니라 **객체** 단위로 다시 나눴다.
객체 하나를 개념 하나짜리 모듈로 쪼개고, 설명 대신 숫자를 보여 준다.

```
[[1,2,3],[4,5,6]] + [10,20,30]  →  [[11,22,33],[14,25,36]]
```

| | 화면 | 무엇 |
|---|---|---|
| 01 | [노트](https://jimproking.github.io/deep-learning-object-dictionary/showcase.html) | 공책에 손으로 쓴 필기 61장을 객체별로 엮은 것 |
| 02 | [마인드맵](https://jimproking.github.io/deep-learning-object-dictionary/mindmap.html) | 전체 구조와, 무엇 위에 무엇이 쌓이는지 |
| 03 | [실습설명서](https://jimproking.github.io/deep-learning-object-dictionary/lab.html) | 개념 한 줄 + 숫자 예시 + 코드 + 줄별 해설. `F` 로 한 장씩 넘기는 촬영 모드 |

객체 40개 · 모듈 320개. 8개 그룹: 데이터 · 학습 엔진 · 케라스 도구 · 일반화 · 이미지 · 시퀀스·텍스트 · 이미지 생성 · 실전.

## 구조

```
index.html · showcase.html · mindmap.html · lab.html   화면 넷
assets/     공통 엔진(core.js) · 스타일 · 데이터 목록(load.js)
data/       객체 데이터. 형식은 data/FORMAT.md
notes/      손필기 사진
tools/check.js   데이터 형식 검사 (node tools/check.js)
```

빌드 단계가 없다. `index.html` 을 브라우저로 열면 된다. `main` 에 푸시하면 GitHub Actions 가 Pages 에 올린다.

## 참고

- 예제 코드는 저자가 공개한 노트북([fchollet/deep-learning-with-python-notebooks](https://github.com/fchollet/deep-learning-with-python-notebooks), MIT)을 모듈 크기로 자른 것이다. 읽기용이며 이 레포에서 실행해 검증하지는 않았다.
- 정리와 화면 구현에 Claude Code 를 함께 썼다. 필기는 손으로 했다.
