// 1. 애플리케이션 상태 (State)
const state = {
  theme: localStorage.getItem('theme') || 'light',
  menuOpen: false,
  projectsStatus: 'idle', // 'idle' | 'loading' | 'success' | 'error' | 'empty'
  projects: [],
};

// 2. DOM 요소 선택 (querySelector)
const headerEl = document.querySelector('#siteHeader');
const navMenuEl = document.querySelector('#navMenu');
const navLinks = document.querySelectorAll('.nav-link');
const themeToggleBtn = document.querySelector('#themeToggleBtn');
const hamburgerBtn = document.querySelector('#hamburgerBtn');
const scrollTopBtn = document.querySelector('#scrollTopBtn');
const projectsStatusEl = document.querySelector('#projectsStatus');
const projectsGridEl = document.querySelector('#projectsGrid');
const contactFormEl = document.querySelector('#contactForm');

// 3. 상태 → 화면 렌더링 함수 (Render)
const renderTheme = () => {
  document.documentElement.setAttribute('data-theme', state.theme);
  themeToggleBtn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
};

const renderMenu = () => {
  navMenuEl.classList.toggle('active', state.menuOpen);
  hamburgerBtn.setAttribute('aria-expanded', String(state.menuOpen));
};

// 4. 이벤트 연결 (Event Listeners)
themeToggleBtn.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', state.theme);
  renderTheme();
});

hamburgerBtn.addEventListener('click', () => {
  state.menuOpen = !state.menuOpen;
  renderMenu();
});

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    state.menuOpen = false;
    renderMenu();
  });
});

// TODO (다음 단계 1): scroll 이벤트 -> 60px 헤더 배경 전환 + 300px 스크롤 탑 버튼 표시
// TODO (다음 단계 2): IntersectionObserver (threshold >= 0.2) -> .reveal 스크롤 애니메이션
// TODO (다음 단계 3): contactForm submit/input 이벤트 -> 필수값·이메일 검증 및 에러/성공 표시
// TODO (다음 단계 4): fetch + async/await -> GitHub API (jeonghyeonjong) 4상태 렌더링

// 5. 초기 실행
const init = () => {
  renderTheme();
  renderMenu();
};

init();