# 나를 소개하는 웹페이지 처음부터 만들기 (Codyssey 1-1)

외부 라이브러리나 프레임워크 없이 **순수 HTML5 · CSS3 · JavaScript(ES6+)**만으로 구축한 반응형 개인 포트폴리오 웹사이트입니다.

- **배포 URL (GitHub Pages):** https://jeonghyeonjong.github.io/codyssey-basic-01-portfolio/
- **GitHub 저장소:** https://github.com/jeonghyeonjong/codyssey-basic-01-portfolio

---

## 1. 프로젝트 구조

    .
    ├── index.html          # 시맨틱 마크업 기반 메인 페이지 (6개 섹션)
    ├── css/
    │   └── style.css       # CSS 변수, 모바일 퍼스트 반응형, 다크 모드 스타일
    ├── js/
    │   └── main.js         # 상태 관리, DOM 인터랙션, 폼 검증, GitHub API 연동
    ├── images/
    │   ├── profile.svg     # About 섹션 프로필 아바타 이미지
    │   ├── screenshot-desktop.png
    │   ├── screenshot-mobile.png
    │   └── screenshot-dark.png
    └── README.md           # 프로젝트 문서

---

## 2. 사용 기술 및 제약 사항 준수

- **순수 웹 표준 기술:** HTML5, CSS3, Vanilla JavaScript (ES6+)
- **외부 프레임워크 미사용:** React, Vue, jQuery, Bootstrap, Tailwind CSS 일체 미사용
- **코드 스타일 준수:**
  - `var` 대신 `const`, `let`만 사용
  - HTML 인라인 이벤트(`onclick="..."`) 대신 `addEventListener`로 이벤트 분리
  - HTML 인라인 스타일(`style="..."`) 전면 배제
  - `<script src="js/main.js" defer></script>`로 안전한 스크립트 로딩 보장

---

## 3. 구현 기능 요약

### 필수 요구사항
1. **시맨틱 마크업 & 접근성:** `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`로 Hero · About · Skills · Projects · Contact · Footer 6개 섹션 구성, 모든 이미지 `alt` 및 폼 `<label for>`-`id` 매칭
2. **반응형 레이아웃 (모바일 퍼스트):**
   - 네비게이션: Flexbox (`justify-content: space-between`)
   - Skills / Projects 카드: CSS Grid (`repeat(auto-fit, minmax(260px, 1fr))`)
   - 브레이크포인트: `768px`(태블릿), `1024px`(데스크톱)
3. **6대 인터랙션 및 기준값:**
   - 햄버거 메뉴 토글 (`classList.toggle('active')`)
   - 네비게이션 클릭 시 부드러운 스크롤 이동
   - 네비게이션 스타일 전환 기준값: **스크롤 60px 이상** (`SCROLL_HEADER_THRESHOLD = 60`)
   - 스크롤 탑 버튼 표시 기준값: **스크롤 300px 이상** (`SCROLL_TOP_THRESHOLD = 300`)
   - 다크 모드 토글 및 `localStorage` 상태 유지
   - `IntersectionObserver` 스크롤 등장 애니메이션 기준값: **`threshold: 0.2`** (`REVEAL_THRESHOLD = 0.2`)
4. **문의 폼 UX:** 이름·이메일·메시지 필수값 검증, 정규식 이메일 형식 검증, `input` 실시간 에러 해제, `submit` 시 `event.preventDefault()` 후 성공 메시지 표시
5. **GitHub API 비동기 연동 (`fetch` + `async/await` + `try/catch`):**
   - 엔드포인트: `https://api.github.com/users/jeonghyeonjong/repos`
   - 4가지 UI 상태 구현: 로딩(스피너), 성공(카드 렌더링), 에러(403 레이트 리밋 포함 안내 + 재시도 버튼), 빈 상태

### 보너스 구현 기능 (3종)
1. **언어별 프로젝트 필터링:** `array.filter()`로 GitHub 저장소를 주 언어별로 필터링하는 버튼 UI 구현
2. **Hero 타이핑 효과:** Hero 섹션 소개 문구가 타자기처럼 순차 출력·전환되는 효과 구현 (`prefers-reduced-motion` 접근성 대응 포함)
3. **시스템 다크 모드 자동 감지:** CSS `@media (prefers-color-scheme: dark)` 및 JS `window.matchMedia('(prefers-color-scheme: dark)')`를 연동해 초기 접속 시 OS 테마를 자동 반영 (사용자 수동 토글 시 `localStorage` 우선 적용)

---

## 4. 핵심 설계 원리 (상태 관리 흐름)

모든 주요 기능을 **`사용자 이벤트 → 상태(state) 변경 → DOM 렌더링`** 단방향 흐름으로 분리해 구현했습니다.

1. **테마 흐름:** 다크 모드 버튼 클릭 / OS 테마 변경 → `state.theme` 갱신 및 `localStorage` 저장 → `renderTheme()`로 `data-theme` 속성 전환
2. **API 흐름:** `fetchProjects()` 호출 → `state.projectsStatus` (`loading` → `success` / `error` / `empty`) 변경 → `renderProjects()`로 상태별 UI 렌더링
3. **필터 흐름:** 언어 필터 버튼 클릭 → `state.selectedLanguage` 변경 → `renderProjectFilters()` & `renderProjects()`로 `array.filter()` 결과 재렌더링
4. **폼 흐름:** `input` / `submit` 이벤트 → `state.formErrors` & `state.formSubmitted` 갱신 → `renderForm()`으로 필드별 에러/성공 문구 갱신

---

## 5. 실행 화면 스크린샷

### 데스크톱 화면
![데스크톱 화면](images/screenshot-desktop.png)

### 모바일 화면
![모바일 화면](images/screenshot-mobile.png)

### 다크 모드 화면
![다크 모드 화면](images/screenshot-dark.png)
