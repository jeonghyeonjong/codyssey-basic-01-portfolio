// =========================================
// 0. 설정 상수
// =========================================
const GITHUB_USERNAME = 'jeonghyeonjong';
const SCROLL_HEADER_THRESHOLD = 60;
const SCROLL_TOP_THRESHOLD = 300;
const REVEAL_THRESHOLD = 0.2;
const TYPING_PHRASES = [
  '연구행정과 AI를 잇는 실무자입니다.',
  '문제를 자동화로 푸는 학습자입니다.',
  '기초 원리부터 탄탄히 쌓아가고 있습니다.',
];

// 시스템 다크 모드 감지 (localStorage 저장값 우선, 없으면 OS 설정 반영)
const systemDarkMedia = window.matchMedia('(prefers-color-scheme: dark)');

const getInitialTheme = () => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark' || savedTheme === 'light') {
    return savedTheme;
  }
  return systemDarkMedia.matches ? 'dark' : 'light';
};

// =========================================
// 1. 상태(State) 저장소
// =========================================
const state = {
  theme: getInitialTheme(),
  menuOpen: false,
  projectsStatus: 'loading', // 'loading' | 'success' | 'error' | 'empty'
  projects: [],
  selectedLanguage: 'All',
  projectsErrorMessage: '',
  formErrors: {
    name: '',
    email: '',
    message: '',
  },
  formSubmitted: false,
};

// =========================================
// 2. DOM 요소 선택
// =========================================
const headerEl = document.querySelector('#siteHeader');
const navMenuEl = document.querySelector('#navMenu');
const themeToggleBtn = document.querySelector('#themeToggleBtn');
const hamburgerBtn = document.querySelector('#hamburgerBtn');
const scrollTopBtn = document.querySelector('#scrollTopBtn');
const revealEls = document.querySelectorAll('.reveal');
const typingTextEl = document.querySelector('#typingText');

const projectFiltersEl = document.querySelector('#projectFilters');
const projectsStatusEl = document.querySelector('#projectsStatus');
const projectsGridEl = document.querySelector('#projectsGrid');

const contactFormEl = document.querySelector('#contactForm');
const nameInput = document.querySelector('#nameInput');
const emailInput = document.querySelector('#emailInput');
const messageInput = document.querySelector('#messageInput');
const nameErrorEl = document.querySelector('#nameError');
const emailErrorEl = document.querySelector('#emailError');
const messageErrorEl = document.querySelector('#messageError');
const formSuccessEl = document.querySelector('#formSuccess');

// HTML 특수문자 이스케이프
const escapeHtml = (text) =>
  String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// =========================================
// 3. 렌더링 함수 (상태 -> 화면 업데이트)
// =========================================

// [흐름 1] 테마 상태 -> 전체 화면 테마 변경
const renderTheme = () => {
  document.documentElement.setAttribute('data-theme', state.theme);
  themeToggleBtn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
};

// 모바일 햄버거 메뉴 상태 -> 메뉴 열기/닫기
const renderMenu = () => {
  navMenuEl.classList.toggle('active', state.menuOpen);
  hamburgerBtn.setAttribute('aria-expanded', String(state.menuOpen));
};

// [흐름 2] 언어별 필터 버튼 렌더링 (클릭 처리는 부모 #projectFilters 이벤트 위임으로 일괄 처리)
const renderProjectFilters = () => {
  if (state.projectsStatus !== 'success' || state.projects.length === 0) {
    projectFiltersEl.innerHTML = '';
    return;
  }

  const languageSet = new Set(state.projects.map((repo) => repo.language || 'ETC'));
  const languages = ['All', ...languageSet];

  projectFiltersEl.innerHTML = languages
    .map((lang) => {
      const isActive = state.selectedLanguage === lang;
      const activeClass = isActive ? ' active' : '';
      return `<button type="button" class="filter-btn${activeClass}" data-lang="${escapeHtml(lang)}" aria-pressed="${isActive}">${escapeHtml(lang)}</button>`;
    })
    .join('');
};

// [흐름 3] API 상태 & 선택된 언어 -> Projects 섹션 렌더링
// (에러 상태의 동적 #retryBtn 클릭은 부모 #projectsStatus 이벤트 위임으로 처리)
const renderProjects = () => {
  if (state.projectsStatus === 'loading') {
    projectsGridEl.innerHTML = '';
    projectsStatusEl.innerHTML = `
      <div class="status-box">
        <div class="spinner" aria-hidden="true"></div>
        <p>프로젝트를 불러오는 중...</p>
      </div>
    `;
    return;
  }

  if (state.projectsStatus === 'error') {
    projectsGridEl.innerHTML = '';
    projectsStatusEl.innerHTML = `
      <div class="status-box">
        <p>${escapeHtml(state.projectsErrorMessage || '프로젝트를 불러올 수 없습니다.')}</p>
        <button type="button" id="retryBtn" class="btn btn-primary">다시 시도</button>
      </div>
    `;
    return;
  }

  // filter -> map -> join('') -> DOM 삽입 순으로 카드 목록 렌더링
  const visibleProjects =
    state.selectedLanguage === 'All'
      ? state.projects
      : state.projects.filter((repo) => (repo.language || 'ETC') === state.selectedLanguage);

  if (state.projectsStatus === 'empty' || visibleProjects.length === 0) {
    projectsGridEl.innerHTML = '';
    projectsStatusEl.innerHTML = `
      <div class="status-box">
        <p>표시할 프로젝트가 없습니다.</p>
      </div>
    `;
    return;
  }

  projectsStatusEl.innerHTML = '';
  const cardsHtml = visibleProjects
    .map((repo) => {
      const { name, description, html_url, stargazers_count, language } = repo;
      return `
        <article class="card project-card">
          <div>
            <h3>${escapeHtml(name)}</h3>
            <p class="project-desc">${escapeHtml(description || '설명이 등록되지 않은 저장소입니다.')}</p>
          </div>
          <div class="project-meta">
            <span>${escapeHtml(language || 'ETC')} · ★ ${stargazers_count}</span>
            <a href="${escapeHtml(html_url)}" class="project-link" target="_blank" rel="noopener noreferrer">
              GitHub 보기 →
            </a>
          </div>
        </article>
      `;
    })
    .join('');

  projectsGridEl.innerHTML = cardsHtml;
};

// [흐름 4] 폼 유효성 상태 -> 에러 및 성공 메시지 표시/숨김
const renderForm = () => {
  const { name, email, message } = state.formErrors;

  nameErrorEl.textContent = name;
  emailErrorEl.textContent = email;
  messageErrorEl.textContent = message;

  nameInput.classList.toggle('input-error', Boolean(name));
  emailInput.classList.toggle('input-error', Boolean(email));
  messageInput.classList.toggle('input-error', Boolean(message));

  if (state.formSubmitted) {
    formSuccessEl.textContent = '입력 검증에 성공했습니다! (정적 페이지 데모 폼이므로 실제 전송·저장은 수행되지 않습니다.)';
    formSuccessEl.classList.remove('hidden');
  } else {
    formSuccessEl.textContent = '';
    formSuccessEl.classList.add('hidden');
  }
};

// =========================================
// 4. 비동기 GitHub API 호출 (fetch + async/await + try/catch)
// =========================================
const fetchProjects = async () => {
  state.projectsStatus = 'loading';
  state.projectsErrorMessage = '';
  state.selectedLanguage = 'All';
  renderProjectFilters();
  renderProjects();

  try {
    const endpoint = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=30`;
    const response = await fetch(endpoint);

    if (response.status === 403) {
      throw new Error('GitHub API 호출 한도(시간당 60회)를 초과했습니다. 잠시 후 다시 시도해 주세요.');
    }
    if (!response.ok) {
      throw new Error(`프로젝트를 불러올 수 없습니다. (오류 코드: ${response.status})`);
    }

    const repos = await response.json();
    const activeRepos = repos.filter((repo) => !repo.archived);

    if (activeRepos.length === 0) {
      state.projects = [];
      state.projectsStatus = 'empty';
    } else {
      state.projects = activeRepos;
      state.projectsStatus = 'success';
    }
  } catch (error) {
    state.projectsStatus = 'error';
    state.projectsErrorMessage = error.message || '프로젝트를 불러올 수 없습니다.';
  }

  renderProjectFilters();
  renderProjects();
};

// =========================================
// 5. Hero 타이핑 효과
// =========================================
const startTypingEffect = () => {
  if (!typingTextEl) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    typingTextEl.textContent = TYPING_PHRASES[0];
    return;
  }

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  const tick = () => {
    const currentPhrase = TYPING_PHRASES[phraseIndex];

    if (isDeleting) {
      charIndex -= 1;
      typingTextEl.textContent = currentPhrase.slice(0, charIndex);
    } else {
      charIndex += 1;
      typingTextEl.textContent = currentPhrase.slice(0, charIndex);
    }

    let delay = isDeleting ? 45 : 85;

    if (!isDeleting && charIndex === currentPhrase.length) {
      delay = 1600;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % TYPING_PHRASES.length;
      delay = 400;
    }

    window.setTimeout(tick, delay);
  };

  tick();
};

// =========================================
// 6. 폼 유효성 검사 로직
// =========================================
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateField = (fieldName, value) => {
  const trimmed = value.trim();

  if (fieldName === 'name') {
    return trimmed ? '' : '이름을 입력해 주세요.';
  }
  if (fieldName === 'email') {
    if (!trimmed) return '이메일을 입력해 주세요.';
    return EMAIL_REGEX.test(trimmed) ? '' : '올바른 이메일 형식(예: user@example.com)을 입력해 주세요.';
  }
  if (fieldName === 'message') {
    return trimmed ? '' : '문의 메시지를 입력해 주세요.';
  }
  return '';
};

// =========================================
// 7. 이벤트 리스너 연결 (이벤트 분리 & 이벤트 위임 적용)
// =========================================

// 다크 모드 토글 + localStorage 저장
themeToggleBtn.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', state.theme);
  renderTheme();
});

// 수동 설정이 없을 때 OS 다크 모드 변경 실시간 반영
systemDarkMedia.addEventListener('change', (event) => {
  if (!localStorage.getItem('theme')) {
    state.theme = event.matches ? 'dark' : 'light';
    renderTheme();
  }
});

// 햄버거 메뉴 토글
hamburgerBtn.addEventListener('click', () => {
  state.menuOpen = !state.menuOpen;
  renderMenu();
});

// [이벤트 위임 1] 네비게이션 메뉴(#navMenu) 부모 1곳에 공통 리스너 등록
navMenuEl.addEventListener('click', (event) => {
  const link = event.target.closest('.nav-link');
  if (!link) return;

  event.preventDefault();
  const targetId = link.getAttribute('href');
  const targetSection = document.querySelector(targetId);

  if (targetSection) {
    targetSection.scrollIntoView({ behavior: 'smooth' });
  }

  state.menuOpen = false;
  renderMenu();
});

// [이벤트 위임 2] 동적 생성되는 언어별 필터 버튼(#projectFilters) 공통 리스너 등록
projectFiltersEl.addEventListener('click', (event) => {
  const filterBtn = event.target.closest('.filter-btn');
  if (!filterBtn) return;

  state.selectedLanguage = filterBtn.dataset.lang || 'All';
  renderProjectFilters();
  renderProjects();
});

// [이벤트 위임 3] API 에러 시 동적 생성되는 재시도 버튼(#projectsStatus) 공통 리스너 등록
projectsStatusEl.addEventListener('click', (event) => {
  const retryBtn = event.target.closest('#retryBtn');
  if (!retryBtn) return;

  fetchProjects();
});

// 스크롤 60px 헤더 배경 전환 + 300px 스크롤 탑 버튼 표시
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  headerEl.classList.toggle('scrolled', scrollY >= SCROLL_HEADER_THRESHOLD);
  scrollTopBtn.classList.toggle('hidden', scrollY < SCROLL_TOP_THRESHOLD);
});

// 스크롤 탑 버튼 클릭
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// 스크롤 애니메이션 (Intersection Observer, threshold: 0.2)
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: REVEAL_THRESHOLD }
);

revealEls.forEach((el) => revealObserver.observe(el));

// 폼 실시간 입력 검증 (input)
const formFields = [
  { key: 'name', el: nameInput },
  { key: 'email', el: emailInput },
  { key: 'message', el: messageInput },
];

formFields.forEach(({ key, el }) => {
  el.addEventListener('input', () => {
    state.formSubmitted = false;
    state.formErrors[key] = validateField(key, el.value);
    renderForm();
  });
});

// 폼 제출 검증 (submit + preventDefault)
contactFormEl.addEventListener('submit', (event) => {
  event.preventDefault();

  state.formErrors.name = validateField('name', nameInput.value);
  state.formErrors.email = validateField('email', emailInput.value);
  state.formErrors.message = validateField('message', messageInput.value);

  const hasError = Object.values(state.formErrors).some((msg) => msg !== '');

  if (hasError) {
    state.formSubmitted = false;
    renderForm();
    return;
  }

  state.formSubmitted = true;
  contactFormEl.reset();
  renderForm();
});

// =========================================
// 8. 초기 실행
// =========================================
const init = () => {
  renderTheme();
  renderMenu();
  renderForm();
  startTypingEffect();
  fetchProjects();
};

init();
