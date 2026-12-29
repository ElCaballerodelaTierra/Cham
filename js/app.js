// =========================================================================
// CHAM - PERSONAS CONFIABLES · LÓGICA PRINCIPAL, REGISTRO Y MAPA
// =========================================================================

const persisted = loadAppData();

const state = {
  view: 'explore', // 'explore' | 'profile' | 'requests' | 'updates' | 'saved'
  previousView: 'explore',
  selectedCategory: null,
  tradesRailScrollLeft: 0,
  searchQuery: '',
  sortBy: 'default', // 'default' | 'rating' | 'reviews'
  selectedWorkerId: null,
  hireUrgency: 'Hoy',
  newReviewStars: 5,
  isLoadingCloud: isSupabaseConfigured(),
  currentUser: null,
  savedWorkerIds: persisted.savedWorkerIds,
  workers: persisted.workers,
  requests: persisted.requests,
  updates: persisted.updates,
  // Estado del formulario Registrarme
  regTradeId: 'carpinteria',
  regTradeLabel: 'Carpintería',
  regShowExtraTrades: false,
  regLat: null,
  regLng: null,
  regZoneLabel: ''
};

const BASE_TITLE = 'Cham - Personas confiables';
const THEME_STORAGE_KEY = 'oficios_theme';

// Referencias de mapas Leaflet
let registerMap = null;
let registerMarker = null;
let profileMap = null;

// =========================================================================
// TEMA CLARO / OSCURO
// =========================================================================

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);

  const meta = document.getElementById('meta-theme-color');
  if (meta) {
    meta.setAttribute('content', isDark ? '#14121B' : '#65558F');
  }

  try {
    localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
  } catch {
    // Ignorar si almacenamiento local no está disponible
  }
}

function toggleTheme() {
  const nextIsDark = !document.documentElement.classList.contains('dark');
  applyTheme(nextIsDark ? 'dark' : 'light');
  showToast(nextIsDark ? 'Tema oscuro activado' : 'Tema claro activado');
}

// =========================================================================
// UTILIDADES DE SEGURIDAD, WHATSAPP Y URLS PÚBLICAS
// =========================================================================

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeImageUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '';
}

function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36) || 'perfil';
}

function normalizeWhatsAppDigits(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `52${digits}`;
  return digits;
}

function getWhatsAppContactUrl(worker, customText) {
  const digits = normalizeWhatsAppDigits(worker.whatsapp);
  if (!digits) return '';
  const displayName = worker.nickname ? `${worker.name} (${worker.nickname})` : worker.name;
  const message = customText || `Hola ${displayName}, vi tu perfil en Cham (${worker.trade}) y me gustaría contactarte para un trabajo.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function getPublicProfileUrl(workerId) {
  const base = window.location.href.split('#')[0];
  return `${base}#perfil/${encodeURIComponent(workerId)}`;
}

function renderWorkerVisual(worker) {
  const imgUrl = safeImageUrl(worker.photoUrl);
  if (imgUrl) {
    return `<img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(worker.name)}" loading="lazy" class="w-full h-full object-cover" />`;
  }
  return getAvatarSVG(worker.avatar);
}

// =========================================================================
// RUTEO POR HASH (PERFILES PÚBLICOS COMPARTIBLES)
// =========================================================================

let internalHistoryDepth = 0;

function syncUrlHash(replace = false) {
  let targetHash = '#explora';
  if (state.view === 'profile' && state.selectedWorkerId) {
    targetHash = `#perfil/${encodeURIComponent(state.selectedWorkerId)}`;
  } else if (state.view === 'requests') {
    targetHash = '#solicitudes';
  } else if (state.view === 'updates') {
    targetHash = '#updates';
  } else if (state.view === 'saved') {
    targetHash = '#guardados';
  }

  if (window.location.hash !== targetHash) {
    const historyState = {
      cham: true,
      view: state.view,
      workerId: state.selectedWorkerId
    };
    if (replace) {
      history.replaceState(historyState, '', targetHash);
    } else {
      history.pushState(historyState, '', targetHash);
      internalHistoryDepth += 1;
    }
  }
}

function applyRouteFromHash() {
  const hash = decodeURIComponent(window.location.hash || '').replace(/^#/, '');
  if (!hash || hash === 'explora') {
    state.view = 'explore';
  } else if (hash.startsWith('perfil/')) {
    const workerId = hash.slice('perfil/'.length);
    const exists = state.workers.some(w => w.id === workerId);
    if (exists) {
      state.view = 'profile';
      state.selectedWorkerId = workerId;
    } else {
      state.view = 'explore';
    }
  } else if (hash === 'solicitudes' || hash === 'mensajes') {
    state.view = 'requests';
  } else if (hash === 'updates') {
    state.view = 'updates';
    state.updates.forEach(u => { u.unread = false; });
  } else if (hash === 'guardados') {
    state.view = 'saved';
  }
  render();
}

// =========================================================================
// NAVEGACIÓN Y RENDERIZADO PRINCIPAL
// =========================================================================

function navigateTo(view, params = {}) {
  if (state.view !== view) {
    state.previousView = state.view;
  }
  state.view = view;

  if (view === 'profile' && params.workerId) {
    state.selectedWorkerId = params.workerId;
  }
  if (view === 'updates') {
    state.updates.forEach(u => { u.unread = false; });
  }

  saveAppData(state);
  syncUrlHash(false);
  render();
}

function goBack() {
  if (internalHistoryDepth > 0) {
    internalHistoryDepth = Math.max(0, internalHistoryDepth - 1);
    history.back();
  } else {
    navigateTo('explore');
  }
}

function destroyProfileMap() {
  if (profileMap) {
    try {
      profileMap.remove();
    } catch {
      // Ignorar si ya fue removido
    }
    profileMap = null;
  }
}

function render() {
  destroyProfileMap();

  const main = document.getElementById('main-content');
  const btnBack = document.getElementById('btn-back');

  const showBack = ['profile', 'saved', 'requests', 'updates'].includes(state.view);
  btnBack.classList.toggle('hidden', !showBack);

  updateBadgesAndNav();

  if (state.view === 'explore') {
    document.title = BASE_TITLE;
    main.innerHTML = renderExploreView();
    if (state.tradesRailScrollLeft > 0) {
      const rail = document.getElementById('trades-rail');
      if (rail) {
        rail.scrollLeft = state.tradesRailScrollLeft;
        syncTradesRailDots(rail);
      }
    }
  } else if (state.view === 'profile') {
    const worker = state.workers.find(w => w.id === state.selectedWorkerId) || state.workers[0];
    document.title = worker ? `${worker.name} — ${worker.trade} | Cham` : BASE_TITLE;
    main.innerHTML = renderProfileView();
    if (worker && typeof worker.lat === 'number' && typeof worker.lng === 'number') {
      requestAnimationFrame(() => initProfileMap(worker.lat, worker.lng));
    }
  } else if (state.view === 'requests') {
    document.title = `Solicitudes | ${BASE_TITLE}`;
    main.innerHTML = renderRequestsView();
  } else if (state.view === 'updates') {
    document.title = `Updates | ${BASE_TITLE}`;
    main.innerHTML = renderUpdatesView();
  } else if (state.view === 'saved') {
    document.title = `Mis guardados | ${BASE_TITLE}`;
    main.innerHTML = renderSavedView();
  }

  window.scrollTo(0, 0);
}

function updateBadgesAndNav() {
  document.querySelectorAll('.nav-item').forEach(btn => {
    const tab = btn.dataset.tab;
    const isActive = state.view === tab;
    const pill = btn.querySelector('.nav-pill');
    const icon = btn.querySelector('svg');
    const label = btn.querySelector('.nav-label');
    if (isActive) {
      pill.classList.add('bg-brand-accent', 'dark:bg-brand-d-accent');
      if (icon) {
        icon.classList.remove('text-brand-dark/80', 'dark:text-brand-d-muted');
        icon.classList.add('text-brand-dark', 'dark:text-brand-d-primary');
      }
      label.classList.remove('font-medium', 'text-brand-dark/80', 'dark:text-brand-d-muted');
      label.classList.add('font-semibold', 'text-brand-dark', 'dark:text-brand-d-text');
    } else {
      pill.classList.remove('bg-brand-accent', 'dark:bg-brand-d-accent');
      if (icon) {
        icon.classList.remove('text-brand-dark', 'dark:text-brand-d-primary');
        icon.classList.add('text-brand-dark/80', 'dark:text-brand-d-muted');
      }
      label.classList.remove('font-semibold', 'text-brand-dark', 'dark:text-brand-d-text');
      label.classList.add('font-medium', 'text-brand-dark/80', 'dark:text-brand-d-muted');
    }
  });

  // Mostrar navegación de escritorio únicamente con sesión iniciada
  const desktopNav = document.getElementById('desktop-nav');
  if (desktopNav) {
    desktopNav.classList.toggle('lg:flex', Boolean(state.currentUser));
  }

  // Sincronizar navegación de escritorio
  document.querySelectorAll('.desktop-nav-item').forEach(btn => {
    const tab = btn.dataset.desktopTab;
    const isActive = state.view === tab;
    if (isActive) {
      btn.classList.add('bg-brand-accent', 'dark:bg-brand-d-accent', 'text-brand-dark', 'dark:text-brand-d-primary', 'font-semibold');
      btn.classList.remove('font-medium', 'text-brand-dark/75', 'dark:text-brand-d-muted');
    } else {
      btn.classList.remove('bg-brand-accent', 'dark:bg-brand-d-accent', 'text-brand-dark', 'dark:text-brand-d-primary', 'font-semibold');
      btn.classList.add('font-medium', 'text-brand-dark/75', 'dark:text-brand-d-muted');
    }
  });

  const drawerReqBadge = document.getElementById('drawer-req-badge');
  const desktopReqBadge = document.getElementById('desktop-req-badge');
  [drawerReqBadge, desktopReqBadge].forEach(el => {
    if (!el) return;
    if (state.requests.length > 0) {
      el.textContent = state.requests.length;
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  });

  const hasUnreadUpdates = state.updates.some(u => u.unread);
  document.getElementById('drawer-updates-badge')?.classList.toggle('hidden', !hasUnreadUpdates);
  document.getElementById('desktop-updates-badge')?.classList.toggle('hidden', !hasUnreadUpdates);
  document.getElementById('saved-count-badge').textContent = state.savedWorkerIds.length;
  const desktopSaved = document.getElementById('desktop-saved-badge');
  if (desktopSaved) desktopSaved.textContent = state.savedWorkerIds.length;
}

// =========================================================================
// PANTALLA 1: EXPLORA
// =========================================================================

function renderActiveCategoryBarHTML() {
  const exploreCategories = getExploreCategories();
  const activeCatObj = exploreCategories.find(c => c.id === state.selectedCategory);
  if (!activeCatObj) return '<div class="mb-2"></div>';
  return `
    <div class="mb-5 text-center">
      <button onclick="toggleCategory('${escapeHtml(activeCatObj.id)}')" class="text-xs font-bold text-brand-primary dark:text-brand-d-primary hover:underline">
        Quitar filtro: ${escapeHtml(activeCatObj.label)} ×
      </button>
    </div>
  `;
}

function toggleCategory(catId) {
  state.selectedCategory = state.selectedCategory === catId ? null : catId;

  // Actualización directa sin reconstruir el carrusel (conserva la posición exacta en móvil y anima el aro)
  const rail = document.getElementById('trades-rail');
  const grid = document.getElementById('workers-grid-container');
  const activeBar = document.getElementById('active-category-bar');

  if (state.view === 'explore' && rail && grid && activeBar) {
    rail.querySelectorAll('button[data-cat-id]').forEach(btn => {
      const isSelected = btn.dataset.catId === state.selectedCategory;
      const circle = btn.querySelector('.trade-circle');
      const label = btn.querySelector('.trade-label');
      if (circle) {
        circle.classList.toggle('category-active', isSelected);
        circle.classList.toggle('shadow-sm', !isSelected);
      }
      if (label) {
        label.classList.toggle('text-brand-primary', isSelected);
        label.classList.toggle('dark:text-brand-d-primary', isSelected);
        label.classList.toggle('text-brand-dark/80', !isSelected);
        label.classList.toggle('dark:text-brand-d-muted', !isSelected);
      }
    });
    activeBar.innerHTML = renderActiveCategoryBarHTML();
    grid.innerHTML = renderWorkersGridHTML();
    return;
  }

  render();
}

function setSortBy(sortMode) {
  state.sortBy = sortMode;
  render();
}

function handleSearchInput(value) {
  state.searchQuery = value;
  const container = document.getElementById('workers-grid-container');
  const clearBtn = document.getElementById('search-clear-btn');
  if (clearBtn) clearBtn.classList.toggle('hidden', !value.trim());
  if (container) {
    container.innerHTML = renderWorkersGridHTML();
  }
}

function clearSearch() {
  state.searchQuery = '';
  const input = document.getElementById('explore-search-input');
  if (input) {
    input.value = '';
    input.focus();
  }
  handleSearchInput('');
}

function getFilteredWorkers() {
  const q = state.searchQuery.trim().toLowerCase();
  let list = [...state.workers];

  if (state.selectedCategory) {
    list = list.filter(w => w.category === state.selectedCategory);
  }

  if (q) {
    list = list.filter(w =>
      (w.name || '').toLowerCase().includes(q) ||
      (w.nickname || '').toLowerCase().includes(q) ||
      (w.trade || '').toLowerCase().includes(q) ||
      (w.zone || '').toLowerCase().includes(q) ||
      (w.bio || '').toLowerCase().includes(q)
    );
  } else if (!state.selectedCategory && state.sortBy === 'default') {
    list.sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  if (state.sortBy === 'rating') {
    list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  } else if (state.sortBy === 'reviews') {
    list.sort((a, b) => b.reviewCount - a.reviewCount || b.rating - a.rating);
  }

  return list;
}

function renderSkeletonGrid() {
  return `
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-8 md:gap-x-8 md:gap-y-10">
      ${[1, 2, 3, 4, 5, 6, 7, 8].map(() => `
        <div class="flex flex-col items-center skeleton-box">
          <div class="w-full aspect-square max-w-[164px] md:max-w-[184px] rounded-full bg-purple-200/70 dark:bg-brand-d-surface"></div>
          <div class="h-4 w-20 rounded-full bg-purple-200/70 dark:bg-brand-d-surface mt-3"></div>
          <div class="h-3.5 w-28 rounded-full bg-purple-100 dark:bg-brand-d-elevated mt-2"></div>
          <div class="h-3 w-24 rounded-full bg-purple-100 dark:bg-brand-d-elevated mt-1.5"></div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderWorkersGridHTML() {
  if (state.isLoadingCloud) {
    return renderSkeletonGrid();
  }

  const visibleWorkers = getFilteredWorkers();

  if (visibleWorkers.length === 0) {
    return `
      <div class="text-center py-12 px-4 rounded-3xl bg-brand-surface/50 dark:bg-brand-d-surface border border-purple-100 dark:border-brand-d-border">
        <p class="text-sm font-semibold text-brand-dark dark:text-brand-d-text mb-1">No encontramos personas con esa búsqueda</p>
        <p class="text-xs text-brand-dark/65 dark:text-brand-d-muted mb-4">Prueba con otro término o regístrate en Cham.</p>
        <button onclick="openRegisterModal()" class="px-5 py-2.5 rounded-full bg-brand-primary dark:bg-brand-d-cta text-white text-xs font-bold hover:opacity-95 transition">
          Registrarme
        </button>
      </div>
    `;
  }

  return `
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-8 md:gap-x-8 md:gap-y-10">
      ${visibleWorkers.map(worker => `
        <button onclick="navigateTo('profile', { workerId: '${escapeHtml(worker.id)}' })"
          class="flex flex-col items-center group focus:outline-none text-center">
          <div class="relative w-full aspect-square max-w-[164px] md:max-w-[184px] rounded-full overflow-hidden shadow-md dark:ring-2 dark:ring-white/10 group-hover:scale-[1.04] group-active:scale-95 transition-transform duration-200">
            ${renderWorkerVisual(worker)}
          </div>
          ${worker.reviewCount > 0 ? `
            <div class="mt-3 flex items-center justify-center gap-1.5 text-[18px] md:text-[19px] font-semibold text-brand-dark dark:text-brand-d-text">
              <span>${worker.rating.toFixed(1)}</span>
              <svg class="w-4 h-4 md:w-5 md:h-5 text-brand-primary dark:text-brand-d-primary -mt-0.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
              <span>(${worker.reviewCount})</span>
            </div>
          ` : `
            <span class="mt-3 inline-block px-3 py-0.5 rounded-full bg-brand-accent dark:bg-brand-d-accent text-xs font-bold text-brand-primary dark:text-brand-d-primary">
              Nuevo en Cham
            </span>
          `}
          ${worker.nickname ? `
            <p class="text-[17px] md:text-[18px] font-extrabold text-brand-dark dark:text-brand-d-text leading-snug mt-1 truncate w-full max-w-[210px]">
              ${escapeHtml(worker.nickname)}
            </p>
            <p class="text-[14px] md:text-[15px] font-semibold text-brand-dark/75 dark:text-brand-d-text/80 leading-snug mt-0.5 truncate w-full max-w-[210px]">
              ${escapeHtml(worker.name)}
            </p>
          ` : `
            <p class="text-[16px] md:text-[17px] font-extrabold text-brand-dark dark:text-brand-d-text leading-snug mt-1 truncate w-full max-w-[210px]">
              ${escapeHtml(worker.name)}
            </p>
          `}
          <p class="text-[13px] md:text-[14px] font-medium text-brand-primary dark:text-brand-d-primary leading-snug mt-0.5 truncate w-full max-w-[210px]">
            ${escapeHtml(worker.trade)}
          </p>
        </button>
      `).join('')}
    </div>
  `;
}

function getExploreCategories() {
  const list = [...CATEGORIES];
  const seen = new Set(list.map(c => c.id));

  state.workers.forEach(w => {
    const catId = (w.category || '').trim();
    if (!catId || seen.has(catId)) return;
    seen.add(catId);
    const knownExtra = EXTRA_TRADES.find(t => t.id === catId);
    const fallbackLabel = knownExtra
      ? knownExtra.label
      : (w.trade ? w.trade.split(' ')[0] : catId.charAt(0).toUpperCase() + catId.slice(1));
    list.push({
      id: catId,
      label: fallbackLabel,
      icon: (knownExtra && knownExtra.icon) ? knownExtra.icon : DEFAULT_EXTRA_TRADE_ICON
    });
  });

  return list;
}

function renderExploreView() {
  const exploreCategories = getExploreCategories();
  const activeCatObj = exploreCategories.find(c => c.id === state.selectedCategory);

  return `
    <div class="w-full max-w-[1440px] mx-auto px-4 md:px-8 lg:px-10 pt-5 lg:pt-7 pb-10 flex flex-col min-h-full justify-between view-enter">
      <div>
        <!-- Título + Buscador centrado -->
        <div class="max-w-2xl mx-auto mb-5 lg:mb-6">
          <h1 class="hidden lg:block text-center text-2xl xl:text-3xl font-extrabold text-brand-dark dark:text-brand-d-text tracking-tight mb-4">
            Personas confiables en sus oficios
          </h1>
          <div class="relative">
            <svg class="w-4 h-4 text-brand-primary/70 dark:text-brand-d-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input id="explore-search-input" type="search" value="${escapeHtml(state.searchQuery)}"
              oninput="handleSearchInput(this.value)"
              placeholder="Buscar persona, apodo, oficio o zona..."
              class="w-full rounded-full bg-brand-surface/80 dark:bg-brand-d-surface border border-purple-200/70 dark:border-brand-d-border pl-11 pr-10 py-3 text-sm text-brand-dark dark:text-brand-d-text placeholder-brand-dark/45 dark:placeholder-brand-d-muted/70 focus:outline-none focus:ring-2 focus:ring-brand-primary dark:focus:ring-brand-d-primary transition" />
            <button id="search-clear-btn" type="button" onclick="clearSearch()" aria-label="Limpiar búsqueda"
              class="${state.searchQuery ? '' : 'hidden'} absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-brand-dark/50 dark:text-brand-d-muted hover:bg-purple-200/50 dark:hover:bg-brand-d-elevated">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
        </div>

        <!-- Botones principales de oficios: exactamente 4 visibles y simétricos en móvil (deslizables), todos centrados en escritorio -->
        <div class="mb-3 lg:mb-5">
          <div id="trades-rail" onscroll="syncTradesRailDots(this)"
            class="flex flex-nowrap items-start md:justify-center md:gap-7 overflow-x-auto no-scrollbar snap-x snap-mandatory py-3">
            ${exploreCategories.map(cat => {
    const isSelected = state.selectedCategory === cat.id;
    return `
                <button data-cat-id="${escapeHtml(cat.id)}" onclick="toggleCategory('${escapeHtml(cat.id)}')" aria-label="${escapeHtml(cat.label)}"
                  class="flex flex-col items-center gap-2 w-1/4 sm:w-1/6 md:w-auto shrink-0 snap-start px-1 md:px-0 group focus:outline-none">
                  <div class="trade-circle w-[62px] h-[62px] sm:w-[66px] sm:h-[66px] md:w-[68px] md:h-[68px] rounded-full bg-brand-primary dark:bg-brand-d-cta dark:ring-1 dark:ring-white/10 flex items-center justify-center group-hover:opacity-95 group-active:scale-95 transition-all duration-200 ${isSelected ? 'category-active' : 'shadow-sm'}">
                    ${cat.icon}
                  </div>
                  <span class="trade-label text-[11px] md:text-xs font-semibold ${isSelected ? 'text-brand-primary dark:text-brand-d-primary' : 'text-brand-dark/80 dark:text-brand-d-muted'} leading-tight text-center truncate w-full">${escapeHtml(cat.label)}</span>
                </button>
              `;
  }).join('')}
          </div>

          <!-- Indicador discreto en móvil para deslizar a más oficios -->
          ${exploreCategories.length > 4 ? `
            <div class="flex md:hidden items-center justify-center gap-1.5 mt-1.5">
              <button type="button" onclick="scrollTradesRail(0)" aria-label="Ver primeros oficios"
                class="trades-rail-dot h-1.5 w-4 rounded-full bg-brand-primary dark:bg-brand-d-primary transition-all duration-200"></button>
              <button type="button" onclick="scrollTradesRail(1)" aria-label="Ver más oficios"
                class="trades-rail-dot h-1.5 w-1.5 rounded-full bg-purple-200 dark:bg-brand-d-border transition-all duration-200"></button>
            </div>
          ` : ''}
        </div>

        <!-- Botón discreto solo cuando hay un oficio filtrado -->
        <div id="active-category-bar">
          ${renderActiveCategoryBarHTML()}
        </div>

        <!-- Cuadrícula de personas -->
        <div id="workers-grid-container">
          ${renderWorkersGridHTML()}
        </div>
      </div>

      <!-- CTA visible para registrarse o visibilizar a alguien -->
      <div class="mt-9 space-y-4">
        <div class="p-5 md:px-7 rounded-3xl bg-brand-surface/80 dark:bg-brand-d-surface border border-purple-200/60 dark:border-brand-d-border flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div class="space-y-1">
            <p class="text-sm md:text-base font-bold text-brand-dark dark:text-brand-d-text">
              ¿Trabajas en un oficio? ¿Conoces a alguien que trabaje en un oficio y te gustaría visibilizarlo?
            </p>
            <p class="text-xs md:text-sm text-brand-dark/70 dark:text-brand-d-muted">
              Crea un perfil público gratis en Cham y compártelo con vecinos y clientes.
            </p>
          </div>
          <button onclick="openRegisterModal()"
            class="px-6 py-3 rounded-full bg-brand-primary dark:bg-brand-d-cta text-white text-sm font-bold shadow-sm hover:bg-brand-dark dark:hover:bg-brand-d-cta-hover active:scale-95 transition shrink-0">
            Registrarme
          </button>
        </div>

        <p class="text-center text-xs md:text-sm font-semibold text-brand-dark/65 dark:text-brand-d-muted">
          Cham — Personas confiables recomendadas por ti
        </p>
      </div>
    </div>
  `;
}

// =========================================================================
// PANTALLA 2: PERFIL PÚBLICO COMPLETO
// =========================================================================

function renderStarsRow(rating, sizeClass = 'w-6 h-6') {
  const fullStars = Math.round(rating);
  let html = '';
  for (let i = 1; i <= 5; i++) {
    if (i <= fullStars) {
      html += `
        <svg class="${sizeClass} text-brand-primary dark:text-brand-d-primary" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>`;
    } else {
      html += `
        <svg class="${sizeClass} text-brand-primary/50 dark:text-brand-d-primary/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>`;
    }
  }
  return html;
}

function toggleSaveWorker(workerId) {
  const idx = state.savedWorkerIds.indexOf(workerId);
  if (idx > -1) {
    state.savedWorkerIds.splice(idx, 1);
    showToast('Eliminado de Mis guardados');
  } else {
    state.savedWorkerIds.push(workerId);
    showToast('Guardado en tu lista');
  }
  saveAppData(state);
  render();
}

async function shareProfile(workerId) {
  const worker = state.workers.find(w => w.id === workerId);
  if (!worker) return;
  const url = getPublicProfileUrl(worker.id);
  const shareText = `Te recomiendo a ${worker.name} (${worker.trade}) en Cham - Personas confiables:`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: `${worker.name} — ${worker.trade} | Cham`,
        text: shareText,
        url
      });
      return;
    } catch {
      // Copiar enlace como respaldo
    }
  }

  try {
    await navigator.clipboard.writeText(url);
    showToast('Enlace del perfil público copiado');
  } catch {
    showToast('Enlace listo en la barra de direcciones');
  }
}

function initProfileMap(lat, lng) {
  const el = document.getElementById('profile-map');
  if (!el || typeof window.L === 'undefined') return;

  destroyProfileMap();
  profileMap = L.map(el, {
    center: [lat, lng],
    zoom: 13,
    zoomControl: false,
    dragging: false,
    scrollWheelZoom: false
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap',
    maxZoom: 18
  }).addTo(profileMap);

  L.circle([lat, lng], {
    radius: 750,
    color: '#65558F',
    fillColor: '#7C69B3',
    fillOpacity: 0.22,
    weight: 2
  }).addTo(profileMap);

  L.circleMarker([lat, lng], {
    radius: 6,
    color: '#FFFFFF',
    fillColor: '#65558F',
    fillOpacity: 1,
    weight: 2
  }).addTo(profileMap);
}

function renderProfileView() {
  const worker = state.workers.find(w => w.id === state.selectedWorkerId) || state.workers[0];
  if (!worker) return '';

  const isSaved = state.savedWorkerIds.includes(worker.id);
  const whatsappUrl = getWhatsAppContactUrl(worker);
  const gallery = (worker.galleryUrls || []).map(safeImageUrl).filter(Boolean);
  const hasCoords = typeof worker.lat === 'number' && typeof worker.lng === 'number';

  return `
    <div class="w-full max-w-[1200px] mx-auto px-5 md:px-8 lg:px-10 pt-5 lg:pt-8 pb-12 view-enter">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">

        <!-- Columna izquierda (fija en escritorio): Identidad, calificación y contacto -->
        <aside class="lg:col-span-5 lg:sticky lg:top-24 lg:p-7 lg:rounded-3xl lg:bg-brand-surface/55 lg:dark:bg-brand-d-surface/80 lg:border lg:border-purple-100 lg:dark:border-brand-d-border flex flex-col items-center text-center">
          <div class="relative mb-4">
            <div class="w-[184px] h-[184px] md:w-[208px] md:h-[208px] rounded-full overflow-hidden shadow-md dark:ring-2 dark:ring-white/10">
              ${renderWorkerVisual(worker)}
            </div>
            <button onclick="shareProfile('${escapeHtml(worker.id)}')" aria-label="Compartir perfil público" title="Compartir perfil público"
              class="absolute bottom-2 left-2 w-10 h-10 rounded-full bg-white dark:bg-brand-d-surface dark:border dark:border-brand-d-border shadow-md flex items-center justify-center text-brand-primary dark:text-brand-d-primary hover:bg-brand-surface dark:hover:bg-brand-d-elevated active:scale-95 transition">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="18" cy="5" r="3"/>
                <circle cx="6" cy="12" r="3"/>
                <circle cx="18" cy="19" r="3"/>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
              </svg>
            </button>
            <button onclick="toggleSaveWorker('${escapeHtml(worker.id)}')" aria-label="Guardar perfil" title="Guardar perfil"
              class="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-white dark:bg-brand-d-surface dark:border dark:border-brand-d-border shadow-md flex items-center justify-center text-brand-primary dark:text-brand-d-primary hover:bg-brand-surface dark:hover:bg-brand-d-elevated active:scale-95 transition">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
              </svg>
            </button>
          </div>

          ${worker.nickname ? `
            <h1 class="text-[32px] md:text-[36px] font-extrabold text-brand-dark dark:text-brand-d-text leading-tight tracking-tight">
              ${escapeHtml(worker.nickname)}
            </h1>
            <p class="text-[19px] md:text-[21px] font-semibold text-brand-dark/80 dark:text-brand-d-text/85 mt-0.5">
              ${escapeHtml(worker.name)}
            </p>
          ` : `
            <h1 class="text-[30px] md:text-[34px] font-extrabold text-brand-dark dark:text-brand-d-text leading-tight tracking-tight">
              ${escapeHtml(worker.name)}
            </h1>
          `}

          <p class="text-[18px] md:text-[20px] font-semibold text-brand-primary dark:text-brand-d-primary mt-1">
            ${escapeHtml(worker.trade)}
          </p>

          ${(worker.zone || worker.availability) ? `
            <div class="flex flex-wrap items-center justify-center gap-2 mt-3">
              ${worker.zone ? `
                <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-surface dark:bg-brand-d-elevated border border-purple-200/60 dark:border-brand-d-border text-xs font-semibold text-brand-dark dark:text-brand-d-text">
                  <svg class="w-3.5 h-3.5 text-brand-primary dark:text-brand-d-primary" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
                  ${escapeHtml(worker.zone)}
                </span>
              ` : ''}
              ${worker.availability ? `
                <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-surface dark:bg-brand-d-elevated border border-purple-200/60 dark:border-brand-d-border text-xs font-semibold text-brand-dark dark:text-brand-d-text">
                  <svg class="w-3.5 h-3.5 text-brand-primary dark:text-brand-d-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
                  ${escapeHtml(worker.availability)}
                </span>
              ` : ''}
            </div>
          ` : ''}

          <div class="flex items-center justify-center gap-2 mt-4">
            ${worker.reviewCount > 0 ? `
              <span class="text-2xl font-bold text-brand-dark dark:text-brand-d-text">${worker.rating.toFixed(1)}</span>
              <div class="flex items-center gap-0.5">${renderStarsRow(worker.rating)}</div>
              <span class="text-sm font-semibold text-brand-dark/70 dark:text-brand-d-muted">(${worker.reviewCount})</span>
            ` : `
              <span class="px-3.5 py-1 rounded-full bg-brand-accent dark:bg-brand-d-accent text-xs font-bold text-brand-primary dark:text-brand-d-primary">
                Nuevo en Cham · Aún sin recomendaciones
              </span>
            `}
          </div>

          <!-- Botones principales de contacto -->
          <div class="w-full mt-6 flex flex-col gap-2.5">
            ${whatsappUrl ? `
              <a href="${escapeHtml(whatsappUrl)}" target="_blank" rel="noopener noreferrer"
                class="w-full py-3.5 px-5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-base font-bold shadow-md flex items-center justify-center gap-2 active:scale-[0.99] transition">
                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.77 14.01c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.26-.29.58-.36.77-.36h.55c.18 0 .42-.07.65.5.24.58.82 2 .89 2.14.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.7-.17 1.38z"/></svg>
                Contactar por WhatsApp
              </a>
              <button onclick="openHireSheet('${escapeHtml(worker.id)}')"
                class="w-full py-3 px-6 rounded-full bg-white dark:bg-brand-d-elevated border border-purple-200 dark:border-brand-d-border text-brand-dark dark:text-brand-d-text text-sm font-bold hover:bg-brand-accent dark:hover:bg-brand-d-accent active:scale-[0.99] transition">
                Enviar solicitud
              </button>
            ` : `
              <button onclick="openHireSheet('${escapeHtml(worker.id)}')"
                class="w-full py-4 rounded-full bg-brand-primary dark:bg-brand-d-cta text-white text-lg font-bold shadow-md hover:bg-brand-dark dark:hover:bg-brand-d-cta-hover active:scale-[0.99] transition">
                Enviar solicitud de trabajo
              </button>
            `}
          </div>
        </aside>

        <!-- Columna derecha: Acerca de, mapa, galería y recomendaciones -->
        <div class="lg:col-span-7 space-y-7">
          ${worker.bio ? `
            <section class="p-5 rounded-3xl bg-brand-surface/50 dark:bg-brand-d-surface border border-purple-100/80 dark:border-brand-d-border">
              <h2 class="text-sm font-bold text-brand-dark dark:text-brand-d-text mb-2">Acerca de su trabajo</h2>
              <p class="text-sm text-brand-dark/80 dark:text-brand-d-muted leading-relaxed">
                ${escapeHtml(worker.bio)}
              </p>
            </section>
          ` : ''}

          ${hasCoords ? `
            <section>
              <div class="flex items-center justify-between mb-2.5">
                <h2 class="text-sm font-bold text-brand-dark dark:text-brand-d-text">Zona aproximada de trabajo</h2>
                <a href="https://www.google.com/maps?q=${worker.lat},${worker.lng}" target="_blank" rel="noopener noreferrer"
                  class="text-xs font-semibold text-brand-primary dark:text-brand-d-primary hover:underline">
                  Abrir en Google Maps
                </a>
              </div>
              <div class="rounded-2xl border border-purple-100 dark:border-brand-d-border overflow-hidden">
                <div id="profile-map" class="cham-profile-map"></div>
              </div>
            </section>
          ` : ''}

          ${gallery.length > 0 ? `
            <section>
              <h2 class="text-sm font-bold text-brand-dark dark:text-brand-d-text mb-3">Trabajos realizados</h2>
              <div class="grid grid-cols-3 gap-3">
                ${gallery.map(url => `
                  <button onclick="openLightbox('${escapeHtml(url)}')" class="aspect-square rounded-2xl overflow-hidden bg-brand-surface dark:bg-brand-d-surface border border-purple-100 dark:border-brand-d-border hover:opacity-90 transition focus:outline-none">
                    <img src="${escapeHtml(url)}" alt="Trabajo de ${escapeHtml(worker.name)}" loading="lazy" class="w-full h-full object-cover" />
                  </button>
                `).join('')}
              </div>
            </section>
          ` : ''}

          <section>
            <div class="flex items-center justify-between mb-3">
              <h2 class="text-base font-bold text-brand-dark dark:text-brand-d-text">
                Recomendaciones (${worker.reviews.length})
              </h2>
              <button onclick="openReviewModal()"
                class="text-xs font-bold text-brand-primary dark:text-brand-d-primary hover:underline py-1.5 px-3 rounded-full bg-brand-surface dark:bg-brand-d-surface transition">
                + Dejar recomendación
              </button>
            </div>

            ${worker.reviews.length === 0 ? `
              <div class="p-6 rounded-3xl bg-brand-surface/60 dark:bg-brand-d-surface border border-purple-100 dark:border-brand-d-border text-center">
                <p class="text-sm font-semibold text-brand-dark dark:text-brand-d-text mb-1">Sé la primera persona en recomendar</p>
                <p class="text-xs text-brand-dark/65 dark:text-brand-d-muted mb-3">Si conoces el trabajo de ${escapeHtml(worker.name)}, cuéntale a la comunidad por qué es confiable.</p>
                <button onclick="openReviewModal()" class="px-5 py-2.5 rounded-full bg-brand-primary dark:bg-brand-d-cta text-white text-xs font-bold hover:opacity-95 transition">
                  + Recomendar a ${escapeHtml(worker.name.split(' ')[0])}
                </button>
              </div>
            ` : `
              <div class="space-y-3">
                ${worker.reviews.map(review => `
                  <article class="p-4 rounded-2xl bg-brand-surface/65 dark:bg-brand-d-surface border border-purple-100/80 dark:border-brand-d-border flex items-start gap-3.5">
                    <div class="w-11 h-11 rounded-full overflow-hidden shrink-0 shadow-sm dark:ring-1 dark:ring-white/10">
                      ${getAvatarSVG(review.clientAvatar || 'client_alt')}
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-xs font-bold text-brand-dark dark:text-brand-d-text truncate">${escapeHtml(review.author || 'Vecino')}</span>
                        <span class="text-[11px] text-brand-dark/55 dark:text-brand-d-muted shrink-0">${escapeHtml(review.dateLabel || 'Reciente')}</span>
                      </div>
                      <div class="flex items-center gap-0.5 my-1">
                        ${renderStarsRow(review.rating || 5, 'w-3.5 h-3.5')}
                      </div>
                      <p class="text-sm text-brand-dark/90 dark:text-brand-d-text/95 leading-snug">
                        “${escapeHtml(review.text)}”
                      </p>
                    </div>
                  </article>
                `).join('')}
              </div>
            `}
          </section>
        </div>

      </div>
    </div>
  `;
}

// =========================================================================
// PESTAÑA SOLICITUDES, UPDATES Y GUARDADOS (CON GRID EN PANTALLAS ANCHAS)
// =========================================================================

function renderRequestsView() {
  return `
    <div class="w-full max-w-[1200px] mx-auto px-5 md:px-8 lg:px-10 pt-5 lg:pt-8 pb-10 view-enter">
      <div class="flex items-center justify-between mb-5">
        <h2 class="text-xl lg:text-2xl font-bold text-brand-dark dark:text-brand-d-text">Mis solicitudes</h2>
        <span class="text-xs font-semibold text-brand-dark/60 dark:text-brand-d-muted">${state.requests.length} enviadas</span>
      </div>

      ${state.requests.length === 0 ? `
        <div class="text-center py-16 px-5 rounded-3xl bg-brand-surface/50 dark:bg-brand-d-surface border border-purple-100 dark:border-brand-d-border max-w-xl mx-auto">
          <p class="text-sm font-semibold text-brand-dark dark:text-brand-d-text mb-1">Aún no has enviado solicitudes</p>
          <p class="text-xs text-brand-dark/65 dark:text-brand-d-muted mb-4">Cuando solicites un trabajo desde el perfil de una persona, aparecerá aquí tu historial.</p>
          <button onclick="navigateTo('explore')" class="px-5 py-2.5 rounded-full bg-brand-primary dark:bg-brand-d-cta text-white text-xs font-bold hover:opacity-95 transition">
            Explorar personas
          </button>
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${state.requests.map(req => {
    const worker = state.workers.find(w => w.id === req.workerId);
    const waUrl = worker ? getWhatsAppContactUrl(worker, `Hola ${worker.name}, te envié una solicitud en Cham (${req.urgency}): ${req.description}`) : '';
    return `
              <div class="p-4 rounded-2xl bg-brand-surface/65 dark:bg-brand-d-surface border border-purple-100 dark:border-brand-d-border space-y-2.5">
                <div class="flex items-center gap-3">
                  ${worker ? `<div class="w-12 h-12 rounded-full overflow-hidden shrink-0 dark:ring-1 dark:ring-white/10">${renderWorkerVisual(worker)}</div>` : ''}
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between gap-2">
                      <h4 class="font-bold text-sm text-brand-dark dark:text-brand-d-text truncate">${escapeHtml(req.workerName)}</h4>
                      <span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 shrink-0">Enviada</span>
                    </div>
                    <p class="text-xs text-brand-primary dark:text-brand-d-primary font-medium">${escapeHtml(req.workerTrade)} · ${escapeHtml(req.urgency)}</p>
                  </div>
                </div>
                <p class="text-sm text-brand-dark/85 dark:text-brand-d-text/90 leading-snug bg-white/80 dark:bg-brand-d-elevated/70 rounded-xl px-3.5 py-2.5">
                  ${escapeHtml(req.description)}
                </p>
                <div class="flex items-center justify-between pt-1">
                  <span class="text-[11px] text-brand-dark/55 dark:text-brand-d-muted">${escapeHtml(req.time)}</span>
                  <div class="flex items-center gap-2">
                    ${worker ? `
                      <button onclick="navigateTo('profile', { workerId: '${escapeHtml(worker.id)}' })"
                        class="text-xs font-semibold text-brand-primary dark:text-brand-d-primary hover:underline">
                        Ver perfil
                      </button>
                    ` : ''}
                    ${waUrl ? `
                      <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer"
                        class="px-3 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition">
                        WhatsApp
                      </a>
                    ` : ''}
                  </div>
                </div>
              </div>
            `;
  }).join('')}
        </div>
      `}
    </div>
  `;
}

function renderUpdatesView() {
  return `
    <div class="w-full max-w-[1200px] mx-auto px-5 md:px-8 lg:px-10 pt-5 lg:pt-8 pb-10 view-enter">
      <h2 class="text-xl lg:text-2xl font-bold text-brand-dark dark:text-brand-d-text mb-5">Updates</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${state.updates.map(u => `
          <div class="p-4 rounded-2xl bg-brand-surface/70 dark:bg-brand-d-surface border border-purple-100 dark:border-brand-d-border flex items-start gap-3">
            <div class="w-9 h-9 rounded-full bg-brand-accent dark:bg-brand-d-accent text-brand-primary dark:text-brand-d-primary flex items-center justify-center shrink-0 mt-0.5">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
            </div>
            <div class="flex-1">
              <div class="flex items-center justify-between gap-2">
                <h4 class="font-bold text-sm text-brand-dark dark:text-brand-d-text">${escapeHtml(u.title)}</h4>
                <span class="text-[11px] text-brand-dark/55 dark:text-brand-d-muted shrink-0">${escapeHtml(u.time)}</span>
              </div>
              <p class="text-xs text-brand-dark/75 dark:text-brand-d-muted mt-1 leading-relaxed">${escapeHtml(u.body)}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderSavedView() {
  const saved = state.workers.filter(w => state.savedWorkerIds.includes(w.id));
  return `
    <div class="w-full max-w-[1200px] mx-auto px-5 md:px-8 lg:px-10 pt-5 lg:pt-8 pb-10 view-enter">
      <h2 class="text-xl lg:text-2xl font-bold text-brand-dark dark:text-brand-d-text mb-5">Mis guardados</h2>
      ${saved.length === 0 ? `
        <p class="text-sm text-brand-dark/60 dark:text-brand-d-muted text-center py-12">Aún no has guardado ningún perfil.</p>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${saved.map(w => `
            <button onclick="navigateTo('profile', { workerId: '${escapeHtml(w.id)}' })"
              class="w-full flex items-center gap-3.5 p-3.5 rounded-2xl bg-brand-surface/60 dark:bg-brand-d-surface dark:border dark:border-brand-d-border hover:bg-brand-surface dark:hover:bg-brand-d-elevated transition text-left">
              <div class="w-14 h-14 rounded-full overflow-hidden shrink-0 dark:ring-1 dark:ring-white/10">${renderWorkerVisual(w)}</div>
              <div class="flex-1 min-w-0">
                ${w.nickname ? `
                  <h4 class="font-extrabold text-base text-brand-dark dark:text-brand-d-text truncate">${escapeHtml(w.nickname)}</h4>
                  <p class="text-sm font-semibold text-brand-dark/75 dark:text-brand-d-text/80 truncate">${escapeHtml(w.name)}</p>
                ` : `
                  <h4 class="font-extrabold text-base text-brand-dark dark:text-brand-d-text truncate">${escapeHtml(w.name)}</h4>
                `}
                <p class="text-sm text-brand-primary dark:text-brand-d-primary font-medium truncate">${escapeHtml(w.trade)}</p>
                <p class="text-xs text-brand-dark/70 dark:text-brand-d-muted mt-0.5 truncate">
                  ${w.reviewCount > 0 ? `${w.rating.toFixed(1)} ★ (${w.reviewCount})` : 'Nuevo en Cham'}${w.zone ? ` · ${escapeHtml(w.zone)}` : ''}
                </p>
              </div>
            </button>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

// =========================================================================
// FLUJOS INTERACTIVOS: DRAWER, SOLICITAR, RESEÑAR
// =========================================================================

function openDrawer() {
  const overlay = document.getElementById('drawer-overlay');
  const panel = document.getElementById('drawer-panel');
  overlay.classList.remove('hidden');
  requestAnimationFrame(() => panel.classList.remove('translate-x-full'));
}

function closeDrawer() {
  const overlay = document.getElementById('drawer-overlay');
  const panel = document.getElementById('drawer-panel');
  if (overlay.classList.contains('hidden')) return;
  panel.classList.add('translate-x-full');
  setTimeout(() => overlay.classList.add('hidden'), 260);
}

function openHireSheet(workerId) {
  const worker = state.workers.find(w => w.id === workerId);
  if (!worker) return;
  state.selectedWorkerId = workerId;
  document.getElementById('hire-worker-name').textContent = worker.name;
  document.getElementById('hire-worker-trade').textContent = worker.trade;
  document.getElementById('hire-description').value = '';
  selectUrgency('Hoy');

  const overlay = document.getElementById('hire-overlay');
  const sheet = document.getElementById('hire-sheet');
  overlay.classList.remove('hidden');
  requestAnimationFrame(() => sheet.classList.remove('translate-y-full'));
}

function closeHireSheet() {
  const overlay = document.getElementById('hire-overlay');
  const sheet = document.getElementById('hire-sheet');
  if (overlay.classList.contains('hidden')) return;
  sheet.classList.add('translate-y-full');
  setTimeout(() => overlay.classList.add('hidden'), 280);
}

function selectUrgency(value) {
  state.hireUrgency = value;
  document.querySelectorAll('.urgency-btn').forEach(btn => {
    const active = btn.dataset.urgency === value;
    btn.className = `urgency-btn py-2.5 px-2 rounded-xl text-xs font-semibold border transition ${active
      ? 'bg-brand-accent dark:bg-brand-d-accent border-brand-primary dark:border-brand-d-primary text-brand-dark dark:text-brand-d-text'
      : 'bg-white dark:bg-brand-d-elevated border-purple-200 dark:border-brand-d-border text-brand-dark/80 dark:text-brand-d-muted hover:bg-brand-surface dark:hover:bg-brand-d-accent/50'
      }`;
  });
}

async function submitHireForm(e) {
  e.preventDefault();
  const desc = document.getElementById('hire-description').value.trim();
  const worker = state.workers.find(w => w.id === state.selectedWorkerId);
  if (!worker || !desc) return;

  const urgency = state.hireUrgency;
  const submitBtn = e.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';
  }

  let cloudFailed = false;
  try {
    await createHireRequestInSupabase(worker.id, desc, urgency);
  } catch {
    cloudFailed = true;
  }

  state.requests.unshift({
    id: 'req-' + Date.now(),
    workerId: worker.id,
    workerName: worker.name,
    workerTrade: worker.trade,
    urgency,
    description: desc,
    time: 'Ahora'
  });

  state.updates.unshift({
    id: 'upd-' + Date.now(),
    type: 'hire',
    title: `Solicitud enviada a ${worker.name}`,
    body: `Urgencia: ${urgency}. "${desc}"`,
    time: 'Ahora',
    unread: true
  });

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Guardar y enviar solicitud';
  }

  saveAppData(state);
  closeHireSheet();
  showToast(cloudFailed ? 'Guardada localmente (error en nube)' : '¡Solicitud registrada en Mis solicitudes!');
  setTimeout(() => navigateTo('requests'), 260);
}

// Modal: Dejar recomendación
function openReviewModal() {
  state.newReviewStars = 5;
  document.getElementById('new-review-text').value = '';
  if (document.getElementById('new-review-author')) {
    document.getElementById('new-review-author').value = '';
  }
  renderStarPicker();
  document.getElementById('review-modal').classList.remove('hidden');
}

function closeReviewModal() {
  document.getElementById('review-modal').classList.add('hidden');
}

function renderStarPicker() {
  const container = document.getElementById('star-picker');
  let html = '';
  for (let i = 1; i <= 5; i++) {
    const filled = i <= state.newReviewStars;
    html += `
      <button type="button" onclick="state.newReviewStars = ${i}; renderStarPicker();" class="p-1 focus:outline-none">
        <svg class="w-7 h-7 text-brand-primary dark:text-brand-d-primary" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      </button>`;
  }
  container.innerHTML = html;
}

async function submitNewReview(e) {
  e.preventDefault();
  const text = document.getElementById('new-review-text').value.trim();
  const author = (document.getElementById('new-review-author')?.value || '').trim() || 'Vecino de la comunidad';
  const worker = state.workers.find(w => w.id === state.selectedWorkerId);
  if (!worker || !text) return;

  const submitBtn = e.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Guardando...';
  }

  const newReview = {
    clientAvatar: 'client_alt',
    author,
    rating: state.newReviewStars,
    dateLabel: 'Ahora',
    text
  };

  let cloudFailed = false;
  try {
    await createReviewInSupabase(worker.id, newReview);
  } catch {
    cloudFailed = true;
  }

  worker.reviews.unshift(newReview);
  worker.reviewCount = worker.reviews.length;
  worker.rating = Number(
    (worker.reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0) / worker.reviewCount).toFixed(1)
  );

  state.updates.unshift({
    id: 'upd-' + Date.now(),
    type: 'recommendation',
    title: '¡Gracias por recomendar!',
    body: `Publicaste una reseña de ${state.newReviewStars} estrellas para ${worker.name}.`,
    time: 'Ahora',
    unread: true
  });

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Guardar recomendación';
  }

  saveAppData(state);
  closeReviewModal();
  showToast(cloudFailed ? 'Guardada localmente (error en nube)' : 'Recomendación publicada');
  render();
}

// =========================================================================
// MODAL REGISTRARME: FOTO CIRCULAR, OFICIOS VISUALES (+ AGREGAR) Y MAPA
// =========================================================================

function openRegisterModal() {
  document.getElementById('register-modal').classList.remove('hidden');
  renderRegisterTradePicker();
  setTimeout(() => initRegisterMap(), 120);
}

function closeRegisterModal() {
  document.getElementById('register-modal').classList.add('hidden');
}

function renderRegisterTradePicker() {
  const picker = document.getElementById('reg-trade-picker');
  const labelEl = document.getElementById('reg-selected-trade-label');
  const extraPanel = document.getElementById('reg-extra-trades');
  const extraChips = document.getElementById('reg-extra-trade-chips');
  if (!picker) return;

  const isPrimarySelected = CATEGORIES.some(c => c.id === state.regTradeId);

  picker.innerHTML = `
    ${CATEGORIES.map(cat => {
    const active = state.regTradeId === cat.id && !state.regShowExtraTrades;
    return `
        <button type="button" onclick="selectPrimaryTrade('${cat.id}', '${escapeHtml(cat.label)}')"
          class="flex flex-col items-center gap-1 focus:outline-none group">
          <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-brand-primary dark:bg-brand-d-cta flex items-center justify-center shadow-sm transition-all duration-150 ${active ? 'trade-choice-active' : 'opacity-80 group-hover:opacity-100'}">
            ${cat.icon}
          </div>
          <span class="text-[10px] font-semibold text-center leading-tight ${active ? 'text-brand-primary dark:text-brand-d-primary' : 'text-brand-dark/70 dark:text-brand-d-muted'}">
            ${cat.label}
          </span>
        </button>
      `;
  }).join('')}

    <!-- 5to círculo: + Agregar -->
    <button type="button" onclick="toggleExtraTradesPanel()"
      class="flex flex-col items-center gap-1 focus:outline-none group">
      <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-dashed border-brand-primary dark:border-brand-d-primary bg-brand-surface/80 dark:bg-brand-d-elevated text-brand-primary dark:text-brand-d-primary flex items-center justify-center transition-all duration-150 ${(!isPrimarySelected || state.regShowExtraTrades) ? 'trade-choice-active' : 'hover:bg-brand-accent/60 dark:hover:bg-brand-d-accent/60'}">
        <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
          <path d="M12 5v14M5 12h14"/>
        </svg>
      </div>
      <span class="text-[10px] font-semibold text-center leading-tight ${(!isPrimarySelected || state.regShowExtraTrades) ? 'text-brand-primary dark:text-brand-d-primary' : 'text-brand-dark/70 dark:text-brand-d-muted'}">
        Agregar
      </span>
    </button>
  `;

  if (labelEl) {
    labelEl.textContent = state.regTradeLabel || 'Elige tu oficio';
  }

  if (extraPanel) {
    extraPanel.classList.toggle('hidden', !state.regShowExtraTrades);
  }

  if (extraChips && state.regShowExtraTrades) {
    extraChips.innerHTML = EXTRA_TRADES.map(item => {
      const selected = state.regTradeId === item.id;
      return `
        <button type="button" onclick="selectExtraTrade('${item.id}', '${escapeHtml(item.label)}')"
          class="px-3 py-1.5 rounded-full text-xs font-semibold border transition ${selected
          ? 'bg-brand-primary dark:bg-brand-d-cta text-white border-transparent'
          : 'bg-white dark:bg-brand-d-surface text-brand-dark dark:text-brand-d-text border-purple-200 dark:border-brand-d-border hover:bg-brand-accent/50 dark:hover:bg-brand-d-accent/50'
        }">
          ${escapeHtml(item.label)}
        </button>
      `;
    }).join('');
  }
}

function selectPrimaryTrade(catId, label) {
  state.regTradeId = catId;
  state.regTradeLabel = label;
  state.regShowExtraTrades = false;
  document.getElementById('reg-custom-trade-wrap')?.classList.add('hidden');
  renderRegisterTradePicker();
}

function toggleExtraTradesPanel() {
  state.regShowExtraTrades = !state.regShowExtraTrades;
  renderRegisterTradePicker();
}

function selectExtraTrade(tradeId, label) {
  state.regTradeId = tradeId;
  const customWrap = document.getElementById('reg-custom-trade-wrap');
  const customInput = document.getElementById('reg-custom-trade');

  if (tradeId === 'otro') {
    customWrap?.classList.remove('hidden');
    state.regTradeLabel = (customInput?.value || '').trim() || 'Otro oficio';
    setTimeout(() => customInput?.focus(), 50);
  } else {
    customWrap?.classList.add('hidden');
    state.regTradeLabel = label;
  }
  renderRegisterTradePicker();
}

function updateCustomTradeLabel(val) {
  state.regTradeLabel = val.trim() || 'Otro oficio';
  const labelEl = document.getElementById('reg-selected-trade-label');
  if (labelEl) labelEl.textContent = state.regTradeLabel;
}

function previewProfilePhoto(e) {
  const file = e.target.files?.[0];
  const img = document.getElementById('reg-photo-preview');
  const placeholder = document.getElementById('reg-photo-placeholder');
  const badge = document.getElementById('reg-photo-badge');
  if (!img) return;
  if (!file) {
    img.classList.add('hidden');
    img.src = '';
    placeholder?.classList.remove('hidden');
    badge?.classList.add('hidden');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    img.src = reader.result;
    img.classList.remove('hidden');
    placeholder?.classList.add('hidden');
    badge?.classList.remove('hidden');
  };
  reader.readAsDataURL(file);
}

// Mapa interactivo Leaflet en el modal Registrarme
function initRegisterMap() {
  const mapEl = document.getElementById('reg-map');
  if (!mapEl || typeof window.L === 'undefined') return;

  if (!registerMap) {
    registerMap = L.map(mapEl, {
      center: [19.4326, -99.1332],
      zoom: 11,
      zoomControl: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18
    }).addTo(registerMap);

    registerMap.on('click', ev => {
      setRegisterLocation(ev.latlng.lat, ev.latlng.lng);
    });
  }

  registerMap.invalidateSize();
}

async function setRegisterLocation(lat, lng) {
  state.regLat = Number(lat.toFixed(6));
  state.regLng = Number(lng.toFixed(6));

  if (registerMap && typeof window.L !== 'undefined') {
    if (!registerMarker) {
      registerMarker = L.marker([state.regLat, state.regLng], { draggable: true }).addTo(registerMap);
      registerMarker.on('dragend', ev => {
        const pos = ev.target.getLatLng();
        setRegisterLocation(pos.lat, pos.lng);
      });
    } else {
      registerMarker.setLatLng([state.regLat, state.regLng]);
    }
    registerMap.setView([state.regLat, state.regLng], Math.max(registerMap.getZoom(), 14));
  }

  const labelEl = document.getElementById('reg-location-label');
  const clearBtn = document.getElementById('reg-location-clear');
  if (clearBtn) clearBtn.classList.remove('hidden');
  if (labelEl) labelEl.textContent = 'Ubicación marcada en el mapa...';

  // Geocodificación inversa opcional (OpenStreetMap Nominatim) para obtener nombre de colonia/ciudad
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${state.regLat}&lon=${state.regLng}&accept-language=es`
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};
      const parts = [
        addr.neighbourhood || addr.suburb || addr.quarter || addr.village,
        addr.city || addr.town || addr.municipality || addr.state
      ].filter(Boolean);
      state.regZoneLabel = parts.slice(0, 2).join(', ') || 'Ubicación en mapa';
      if (labelEl) labelEl.textContent = `Zona: ${state.regZoneLabel}`;
      return;
    }
  } catch {
    // Si Nominatim no responde, guardamos coordenadas igualmente
  }

  state.regZoneLabel = 'Ubicación marcada en mapa';
  if (labelEl) labelEl.textContent = state.regZoneLabel;
}

function locateUserOnRegisterMap() {
  if (!navigator.geolocation) {
    showToast('Tu navegador no soporta geolocalización');
    return;
  }
  showToast('Buscando tu ubicación...');
  navigator.geolocation.getCurrentPosition(
    pos => {
      setRegisterLocation(pos.coords.latitude, pos.coords.longitude);
    },
    () => {
      showToast('No se pudo obtener tu ubicación; toca el mapa manualmente');
    },
    { enableHighAccuracy: false, timeout: 8000 }
  );
}

function clearRegisterLocation() {
  state.regLat = null;
  state.regLng = null;
  state.regZoneLabel = '';
  if (registerMarker && registerMap) {
    registerMap.removeLayer(registerMarker);
    registerMarker = null;
  }
  const labelEl = document.getElementById('reg-location-label');
  const clearBtn = document.getElementById('reg-location-clear');
  if (labelEl) labelEl.textContent = 'Toca el mapa para marcar tu zona de trabajo';
  if (clearBtn) clearBtn.classList.add('hidden');
}

async function submitRegisterWorker(e) {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const nickname = (document.getElementById('reg-nickname')?.value || '').trim();
  const whatsapp = normalizeWhatsAppDigits(document.getElementById('reg-whatsapp')?.value || '');
  const photoFile = document.getElementById('reg-photo')?.files?.[0] || null;

  let finalTrade = state.regTradeLabel;
  let finalCategory = state.regTradeId;

  if (state.regTradeId === 'otro') {
    const custom = (document.getElementById('reg-custom-trade')?.value || '').trim();
    if (!custom) {
      showToast('Escribe el nombre de tu oficio');
      document.getElementById('reg-custom-trade')?.focus();
      return;
    }
    finalTrade = custom;
    finalCategory = slugify(custom);
  }

  if (!name || !finalTrade) return;

  const submitBtn = e.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = photoFile ? 'Subiendo foto y registrando...' : 'Creando tu perfil...';
  }

  let baseSlug = slugify(name);
  let uniqueId = baseSlug;
  let counter = 2;
  while (state.workers.some(w => w.id === uniqueId)) {
    uniqueId = `${baseSlug}-${counter++}`;
  }

  const avatarByCategory = {
    carpinteria: 'mateo',
    plomeria: 'diana',
    electricidad: 'lucia',
    albanileria: 'rosa',
    pintura: 'javier',
    jardineria: 'carmen',
    herreria: 'hector',
    cerrajeria: 'hector'
  };

  let photoUrl = '';
  if (photoFile && isSupabaseConfigured()) {
    try {
      photoUrl = (await uploadWorkerImageToSupabase(photoFile, `profiles/${uniqueId}`)) || '';
    } catch (uploadErr) {
      showToast(uploadErr?.message || 'No se pudo subir la foto de perfil');
    }
  }

  const newWorker = {
    id: uniqueId,
    name,
    nickname,
    trade: finalTrade,
    zone: state.regZoneLabel || '',
    whatsapp,
    availability: '',
    bio: '',
    photoUrl,
    galleryUrls: [],
    lat: state.regLat,
    lng: state.regLng,
    category: finalCategory,
    rating: 0,
    reviewCount: 0,
    avatar: avatarByCategory[finalCategory] || 'lucia',
    featured: true,
    reviews: []
  };

  let cloudFailed = false;
  try {
    await createWorkerInSupabase(newWorker);
  } catch {
    cloudFailed = true;
  }

  state.workers.unshift(newWorker);
  state.updates.unshift({
    id: 'upd-' + Date.now(),
    type: 'community',
    title: 'Nuevo perfil en Cham',
    body: `${name} (${finalTrade}) se registró en Cham.`,
    time: 'Ahora',
    unread: true
  });

  // Limpiar formulario y estado temporal
  document.getElementById('register-form')?.reset();
  const previewImg = document.getElementById('reg-photo-preview');
  if (previewImg) {
    previewImg.classList.add('hidden');
    previewImg.src = '';
  }
  document.getElementById('reg-photo-placeholder')?.classList.remove('hidden');
  document.getElementById('reg-photo-badge')?.classList.add('hidden');
  state.regTradeId = 'carpinteria';
  state.regTradeLabel = 'Carpintería';
  state.regShowExtraTrades = false;
  document.getElementById('reg-custom-trade-wrap')?.classList.add('hidden');
  clearRegisterLocation();

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Registrarme';
  }

  saveAppData(state);
  closeRegisterModal();
  state.selectedCategory = null;
  navigateTo('profile', { workerId: newWorker.id });

  if (cloudFailed) {
    showToast('Perfil guardado localmente (revisa conexión)');
  } else {
    openProfileCreatedModal(newWorker);
  }
}

// Modal de éxito al crear perfil público
function openProfileCreatedModal(worker) {
  const url = getPublicProfileUrl(worker.id);
  document.getElementById('created-worker-name').textContent = worker.name;
  document.getElementById('created-profile-url').value = url;

  const waText = `¡Hola! Ya tengo mi perfil público en Cham - Personas confiables (${worker.trade}). Puedes verlo y recomendarme aquí: ${url}`;
  document.getElementById('created-whatsapp-share').href = `https://wa.me/?text=${encodeURIComponent(waText)}`;
  document.getElementById('profile-created-modal').classList.remove('hidden');
}

function closeProfileCreatedModal() {
  document.getElementById('profile-created-modal').classList.add('hidden');
}

async function copyCreatedProfileUrl() {
  const input = document.getElementById('created-profile-url');
  if (!input) return;
  try {
    await navigator.clipboard.writeText(input.value);
    showToast('¡Enlace público copiado!');
  } catch {
    input.select();
    showToast('Enlace seleccionado');
  }
}

// Lightbox de galería
function openLightbox(url) {
  const safe = safeImageUrl(url);
  if (!safe) return;
  document.getElementById('lightbox-img').src = safe;
  document.getElementById('gallery-lightbox').classList.remove('hidden');
}

function closeLightbox() {
  document.getElementById('gallery-lightbox').classList.add('hidden');
  document.getElementById('lightbox-img').src = '';
}

// Modal: Acerca de
function openAboutModal() {
  document.getElementById('about-modal').classList.remove('hidden');
}

function closeAboutModal() {
  document.getElementById('about-modal').classList.add('hidden');
}

// Accesibilidad: cerrar modales/drawer/lightbox con Escape
window.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  closeLightbox();
  closeProfileCreatedModal();
  closeRegisterModal();
  closeReviewModal();
  closeAboutModal();
  closeHireSheet();
  closeDrawer();
});

// Toast reutilizable
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.remove('opacity-0', 'translate-y-2');
  toast.classList.add('opacity-100', 'translate-y-0');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('opacity-100', 'translate-y-0');
    toast.classList.add('opacity-0', 'translate-y-2');
  }, 2600);
}

// Indicador discreto de páginas en la fila deslizable de oficios (móvil)
function syncTradesRailDots(el) {
  if (!el) return;
  state.tradesRailScrollLeft = el.scrollLeft;
  const dots = document.querySelectorAll('.trades-rail-dot');
  if (!dots.length) return;
  const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
  const page = el.scrollLeft > maxScroll * 0.4 ? 1 : 0;
  dots.forEach((dot, idx) => {
    const active = idx === page;
    dot.className = `trades-rail-dot h-1.5 rounded-full transition-all duration-200 ${
      active
        ? 'w-4 bg-brand-primary dark:bg-brand-d-primary'
        : 'w-1.5 bg-purple-200 dark:bg-brand-d-border'
    }`;
  });
}

function scrollTradesRail(page) {
  const rail = document.getElementById('trades-rail');
  if (!rail) return;
  const targetLeft = page === 0 ? 0 : rail.clientWidth;
  rail.scrollTo({ left: targetLeft, behavior: 'smooth' });
}

// Estado de conexión con Supabase en el menú lateral
function updateCloudStatusBadge(mode) {
  const el = document.getElementById('cloud-status');
  if (!el) return;
  if (mode === 'connected') {
    el.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500"></span> Conectado a Supabase`;
  } else if (mode === 'error') {
    el.innerHTML = `<span class="w-2 h-2 rounded-full bg-amber-500"></span> Sin conexión (modo local)`;
  } else {
    el.innerHTML = `<span class="w-2 h-2 rounded-full bg-brand-primary/60 dark:bg-brand-d-primary/60"></span> Modo local (sin Supabase)`;
  }
}

async function syncFromSupabase() {
  if (!isSupabaseConfigured()) {
    state.isLoadingCloud = false;
    updateCloudStatusBadge('local');
    render();
    return;
  }

  try {
    const cloudWorkers = await fetchWorkersFromSupabase();
    if (Array.isArray(cloudWorkers) && cloudWorkers.length > 0) {
      state.workers = cloudWorkers;
      saveAppData(state);
    }
    state.isLoadingCloud = false;
    updateCloudStatusBadge('connected');
    applyRouteFromHash();
  } catch {
    state.isLoadingCloud = false;
    updateCloudStatusBadge('error');
    render();
  }
}

// Sombra y borde sutil en el encabezado translúcido al hacer scroll
function updateHeaderScrollState() {
  const header = document.getElementById('app-header');
  if (!header) return;
  header.classList.toggle('is-scrolled', window.scrollY > 8);
}

window.addEventListener('scroll', updateHeaderScrollState, { passive: true });

// Inicialización y soporte para botón Atrás/Adelante del navegador y enlaces directos
window.addEventListener('popstate', applyRouteFromHash);
window.addEventListener('hashchange', applyRouteFromHash);
window.addEventListener('DOMContentLoaded', () => {
  if (!window.location.hash) {
    history.replaceState({ cham: true, view: 'explore' }, '', '#explora');
  }
  applyRouteFromHash();
  updateHeaderScrollState();
  syncFromSupabase();
});
