# 근태앱, 어떻게 할까요? — 팀 토론용 웹 슬라이드

HTML/CSS/JS 웹 슬라이드 (29장). 내용은 `build.py`의 데이터로 관리합니다.

## 내용 수정

```bash
python3 build.py   # index.html 재생성
```

- `AGENDA` / `TOPICS`: 안건과 안건별 질문·도식·예시
- `js/diagrams.js`: GSAP 애니메이션 도식
- `js/backgrounds.js`: 슬라이드별 배경
- `css/style.css`: 스타일

## 조작

→ / Space 다음 · ← 이전 · F 전체화면 · B 배경 정지 · URL `#번호`로 이동 · 스와이프

## GitHub Pages 배포

1. 이 폴더의 파일을 저장소 루트에 올린다 (`index.html`이 루트에 있어야 함)
2. 저장소 Settings → Pages → Source: `Deploy from a branch`, Branch: `main` / `(root)`
3. 잠시 후 `https://<계정>.github.io/<저장소>/` 에서 확인

`.nojekyll` 파일은 Jekyll 처리를 끄기 위한 것이므로 함께 올린다.

## 원본

디자인과 구조는 [creepereye1204/PPT](https://github.com/creepereye1204/PPT)를 따랐습니다.
