# 나를 소개하는 웹페이지 처음부터 만들기 (Codyssey 1-1)

외부 라이브러리나 프레임워크 없이 **순수 HTML5 · CSS3 · JavaScript(ES6+)**만으로 구축한 반응형 개인 포트폴리오 웹사이트입니다.

- **배포 URL (GitHub Pages):** https://jeonghyeonjong.github.io/codyssey-basic-01-portfolio/
- **GitHub 저장소:** https://github.com/jeonghyeonjong/codyssey-basic-01-portfolio

---

## 1. 프로젝트 구조 및 파일별 책임

    .
    ├── index.html          # 시맨틱 마크업 기반 문서 뼈대(5개 <section> + <footer>, 총 6개 영역) 및 접근성 속성 정의
    ├── css/
    │   └── style.css       # CSS 변수(:root/다크모드), 모바일 퍼스트 스타일, Flexbox·Grid 레이아웃 담당
    ├── js/
    │   └── main.js         # 중앙 상태(state) 관리, 이벤트 위임·핸들링, 폼 검증, GitHub API 비동기 연동 담당
    ├── images/
    │   ├── profile.svg     # About 섹션 경량 벡터 프로필 아바타
    │   ├── screenshot-desktop.png
    │   ├── screenshot-mobile.png
    │   └── screenshot-dark.png
    └── README.md           # 설계 의도, 기술 근거, 실행 스크린샷 문서화

---

## 2. 사용 기술 및 제약 사항 준수

- **순수 웹 표준 기술:** HTML5, CSS3, Vanilla JavaScript (ES6+)
- **외부 프레임워크 미사용:** React, Vue, jQuery, Bootstrap, Tailwind CSS 일체 미사용
- **코드 스타일 준수:**
  - `var` 대신 블록 스코프의 `const`, `let`만 사용
  - HTML 인라인 이벤트(`onclick="..."`) 대신 `addEventListener`와 **이벤트 위임(Event Delegation)** 적용
  - HTML 인라인 스타일(`style="..."`) 전면 배제
  - `<script src="js/main.js" defer></script>`로 HTML 파싱 완료 후 스크립트가 실행되도록 보장

---

## 3. 핵심 설계 근거 및 구현 기능

### 1) 시맨틱 마크업 & 접근성 선택 기준
- `<header>` / `<nav>`: 상단 고정 헤더와 메인 네비게이션 영역을 명확히 구분
- `<main>` / `<section>`: 문서의 핵심 본문을 감싸고 Hero·About·Skills·Projects·Contact **5개 `<section>`**으로 주제별 분리
- `<article>`: 기술 스택 카드와 GitHub 프로젝트 카드처럼 독립적으로 재사용 가능한 콘텐츠 단위 표현
- `<footer>`: 저작권 및 외부 소셜 링크 영역 구분 (위 5개 `<section>`과 합쳐 필수 6개 구성 영역 완성)
- 모든 이미지에 대체 텍스트(`alt`)를 부여하고, 모든 폼 입력 요소에 `<label for>`–`id`를 1:1 매칭

### 2) CSS 변수(`:root`) 활용 및 테마 결정 우선순위
- **변수 중앙화 전/후 비교:** 색상 값을 각 선택자에 직접 하드코딩하면 다크 모드 전환 시 수십 곳을 중복 재정의해야 하지만, `:root`에 `--bg-body`, `--bg-surface`, `--text-main`, `--accent`, `--space-*` 변수를 중앙화하여 `[data-theme="dark"]`에서 변수 값만 교체하면 전체 화면 테마가 즉시 일괄 전환됩니다.
- **초기 테마 결정 우선순위:** `localStorage.getItem('theme')` 저장값을 최우선으로 적용하고, 저장값이 없는 최초 방문 시에는 OS 설정(`prefers-color-scheme: dark` / `window.matchMedia`)을 자동 반영합니다.

### 3) 모바일 퍼스트 & Flexbox / Grid 레이아웃 분리 근거
- **모바일 퍼스트(Progressive Enhancement):** 기본 CSS를 좁은 모바일 화면(단일 열, 햄버거 메뉴) 기준으로 가볍게 작성해 모바일 렌더링 부담을 줄이고, 화면 폭이 넓어질수록 `min-width` 미디어 쿼리로 레이아웃을 점진 확장합니다.
- **브레이크포인트 선택 의도:**
  - `< 768px` (모바일 기본): 햄버거 메뉴 토글, About 1열 세로 배치
  - `min-width: 768px` (태블릿): 햄버거 버튼 숨김 및 가로 네비게이션 전환, About 2열(`200px 1fr`) 배치
  - `min-width: 1024px` (데스크톱): 섹션 상하 여백(`4.5rem`) 및 Hero 타이틀(`2.85rem`) 확장으로 가독성 확보
- **Flexbox vs Grid 분리 근거:** 네비게이션(`.navbar`)과 푸터는 가로 한 줄 정렬(1차원 단일 축)이므로 **Flexbox**(`justify-content: space-between`)를 사용하고, Skills·Projects 카드 목록은 화면 너비에 따라 행·열 개수가 자동 조절되는 2차원 격자 배치이므로 **CSS Grid**(`repeat(auto-fit, minmax(260px, 1fr))`)를 적용했습니다.

### 4) `addEventListener` 및 이벤트 위임(Event Delegation) 설계 의도
- **인라인 이벤트(`onclick`) 배제 및 `addEventListener` 사용 이유:** HTML 구조와 JS 동작 로직의 관심사를 분리해 유지보수성을 높이고, 동일 요소에 여러 이벤트 리스너를 충돌 없이 등록·제어할 수 있습니다.
- **이벤트 위임(Event Delegation) 구현 및 의도:** 이벤트 버블링(Bubbling) 원리를 활용해 자식 요소마다 리스너를 중복 등록하지 않고, **상위 부모 컨테이너 1곳에만 공통 리스너를 등록**한 뒤 `event.target.closest(...)`로 실제 클릭 대상을 판별합니다.
  - `#navMenu` → `.nav-link` 클릭 위임: 메뉴 항목 수와 무관하게 리스너 1개로 부드러운 스크롤 및 모바일 메뉴 닫기 처리 (메모리 절약)
  - `#projectFilters` → `.filter-btn` 클릭 위임: GitHub API 응답 후 동적으로 생성·재렌더링되는 언어 필터 버튼에 매번 리스너를 다시 바인딩할 필요 없이 일괄 처리
  - `#projectsStatus` → `#retryBtn` 클릭 위임: API 오류 시 동적으로 삽입되는 재시도 버튼을 별도 재바인딩 없이 즉시 처리

### 5) 6대 인터랙션 및 기준값
1. **햄버거 메뉴 토글:** `#hamburgerBtn` 클릭 시 `#navMenu`에 `classList.toggle('active')` 적용 및 `aria-expanded` 갱신
2. **부드러운 스크롤:** `#navMenu` 이벤트 위임으로 앵커 클릭 시 `scrollIntoView({ behavior: 'smooth' })` 이동 (`.section`에 `scroll-margin-top: 72px`을 적용해 64px sticky 헤더 아래로 섹션 제목 가림 방지)
3. **네비게이션 스타일 전환:** 스크롤 **60px 이상**(`SCROLL_HEADER_THRESHOLD = 60`)에서 `.scrolled` 클래스 토글로 배경·블러 전환
4. **스크롤 탑 버튼:** 스크롤 **300px 이상**(`SCROLL_TOP_THRESHOLD = 300`)에서 `#scrollTopBtn` 노출, 클릭 시 최상단 부드러운 이동
5. **다크 모드 유지:** 토글 클릭 시 `state.theme` 변경 + `localStorage` 저장 + `data-theme` 갱신
6. **스크롤 등장 애니메이션:** `IntersectionObserver` (`REVEAL_THRESHOLD = 0.2`)로 `.reveal` 섹션이 20% 이상 보이면 `.visible` 부여 후 `unobserve`로 불필요한 감시 해제

### 6) GitHub API 비동기 상태 전환 & ES6+ 배열 파이프라인
- **비동기 호출 (`fetch` + `async/await` + `try/catch`):** `https://api.github.com/users/jeonghyeonjong/repos` 호출
- **상태 전환 흐름:**
  - 요청 시작 → `loading` (스피너 표시)
  - 응답 성공(`200 OK`) & 활성 저장소 존재 → `success` (필터 버튼 + 카드 렌더링)
  - 응답 성공 & 활성 저장소 0건 → `empty` ("표시할 프로젝트가 없습니다.")
  - `403`(시간당 60회 제한) / `!response.ok` / 네트워크 오류(`catch`) → `error` (안내 문구 + `#retryBtn` 재시도 버튼 → 클릭 시 다시 `loading`)
- **ES6+ 배열 처리 파이프라인 (`filter` → `map` → `join` → DOM 렌더):** 선택된 언어 상태(`state.selectedLanguage`)로 `array.filter()` 필터링 → 구조분해 할당과 템플릿 리터럴 기반 `array.map()`으로 카드 HTML 문자열 생성 → `join('')` 병합 후 `#projectsGrid`에 렌더링

### 7) 보너스 구현 기능 (원본 4종 중 3종 구현)
- **원본 보너스 #1 — 언어별 프로젝트 필터링:** `array.filter()`와 `#projectFilters` 이벤트 위임으로 주 언어별 카드 실시간 필터링
- **원본 보너스 #2 — Hero 타이핑 효과:** 소개 문구 순차 출력·삭제 루프 (`prefers-reduced-motion` 접근성 대응 포함)
- **원본 보너스 #4 — 시스템 다크 모드 자동 감지:** CSS `@media (prefers-color-scheme: dark)` 및 JS `matchMedia` 이벤트 실시간 연동
- *(원본 보너스 #3 'Formspree/EmailJS 실제 이메일 전송'은 외부 서비스 연동 없이 정적 페이지로 완결하기 위해 미구현)*

---

## 4. 단방향 상태 관리 흐름 및 함수 대응표

모든 주요 기능을 **`사용자 이벤트 → 상태(state) 변경 → DOM 렌더링`** 단방향 흐름으로 분리해 구현했습니다.

| 기능 영역 | 트리거 이벤트 | 변경되는 `state` 키 | 담당 렌더링 함수 |
| --- | --- | --- | --- |
| 테마 전환 | `#themeToggleBtn` click / OS 테마 change | `state.theme` (+ `localStorage`) | `renderTheme()` |
| 모바일 메뉴 | `#hamburgerBtn` click / `#navMenu` 위임 click | `state.menuOpen` | `renderMenu()` |
| GitHub API | `init()` / `#projectsStatus` 위임 `#retryBtn` click | `state.projectsStatus`, `state.projects`, `state.projectsErrorMessage` | `renderProjectFilters()`, `renderProjects()` |
| 언어별 필터 | `#projectFilters` 위임 `.filter-btn` click | `state.selectedLanguage` | `renderProjectFilters()`, `renderProjects()` |
| 문의 폼 검증 | `input` 실시간 입력 / `submit` (`preventDefault`, 데모 검증 성공 표시) | `state.formErrors`, `state.formSubmitted` | `renderForm()` |

> **문의 폼 동작 범위:** Contact 폼은 클라이언트 측 필수값·이메일 형식 검증과 `event.preventDefault()` 이후 검증 성공(데모 완료) 메시지 표시까지 구현되어 있으며, 별도 백엔드나 외부 메일 서비스 연동 없이 실제 전송·저장은 수행하지 않습니다.

---

## 5. 실행 화면 스크린샷

### 데스크톱 화면
![데스크톱 화면](images/screenshot-desktop.png)

### 모바일 화면
![모바일 화면](images/screenshot-mobile.png)

### 다크 모드 화면
![다크 모드 화면](images/screenshot-dark.png)

---

## 6. 인터랙션 실제 브라우저 동작 검증 (캡처 및 DevTools 로그)

배포된 GitHub Pages(`https://jeonghyeonjong.github.io/codyssey-basic-01-portfolio/`)를 최신 Chrome 브라우저에서 직접 실행해 햄버거 메뉴 토글, 스크롤 헤더 전환(60px), `IntersectionObserver` 등장 애니메이션(`threshold: 0.2`), 스크롤 탑 버튼(300px) 동작을 검증했습니다.

### 1) 인터랙션 동작 캡처

#### 모바일 햄버거 메뉴 토글 (`classList.toggle('active')`)
![모바일 햄버거 메뉴 펼침 화면](images/screenshot-hamburger.png)

#### 스크롤 300px 이상 동작 (헤더 `.scrolled` 전환 · `.reveal.visible` 등장 · 우측 하단 `↑` 탑 버튼 노출)
![스크롤 애니메이션 및 탑 버튼 동작 화면](images/screenshot-scroll.png)

### 2) Chrome DevTools Console DOM 상태 검증 로그

    [1. 햄버거 열기] { active: true, ariaExpanded: 'true' }
    [1. 햄버거 닫기] { active: false, ariaExpanded: 'false' }
    [2. 스크롤 500px] { scrollY: 500, headerScrolled: true, scrollTopVisible: true, revealedSections: 2 }
    [3. 탑 버튼 복귀] { scrollY: 0, headerScrolled: false, scrollTopHidden: true }

| 검증 항목 | 확인된 브라우저 동작 및 DOM 변화 | 결과 |
| --- | --- | --- |
| 햄버거 메뉴 토글 | `#hamburgerBtn` 클릭 시 `#navMenu.active` 토글 및 `aria-expanded` 값(`true`/`false`) 전환 | 정상 |
| 스크롤 헤더 전환 (60px) | `window.scrollY >= 60` 도달 시 `#siteHeader.scrolled` 적용, 최상단 복귀 시 해제 | 정상 |
| 스크롤 애니메이션 (`0.2`) | `IntersectionObserver` 감지 시 `.reveal` 요소에 `.visible` 클래스 부여 후 `unobserve` | 정상 |
| 스크롤 탑 버튼 (300px) | `window.scrollY >= 300`에서 `.hidden` 제거되어 노출, 클릭 시 `scrollY: 0`으로 부드럽게 복귀 | 정상 |
