// =========================================================================
// CHAM - PERSONAS CONFIABLES · LÓGICA PRINCIPAL, REGISTRO Y MAPA
// =========================================================================

const persisted = loadAppData();

const state = {
  view: 'explore', // 'explore' | 'profile' | 'requests' | 'saved'
  previousView: 'explore',
  selectedCategory: null,
  tradesRailScrollLeft: 0,
  searchQuery: '',
  sortBy: 'default', // 'default' | 'rating' | 'reviews'
  selectedWorkerId: null,
  hireUrgency: 'Hoy',
  newReviewStars: 5,
  newReviewTags: [],
  isLoadingCloud: isSupabaseConfigured(),
  currentUser: null,
  savedWorkerIds: persisted.savedWorkerIds,
  workers: persisted.workers,
  requests: persisted.requests,
  // Estado del formulario Registrarme
  regSelectedTrades: [], // array de { id, label } (hasta 5 oficios)
  regCustomTradeEnabled: false,
  regCustomTradeText: '',
  regShowExtraTrades: false,
  regScheduleMode: 'custom', // 'custom' | '24_7' | 'appointment'
  regDays: [], // índices 0 (Lun) .. 6 (Dom)
  regHoursActive: false,
  regStartTime: '09:00',
  regEndTime: '18:30',
  regLat: null,
  regLng: null,
  regZoneLabel: '',
  regRadiusKm: 5,
  regNoTravel: false,
  regPhoneCountry: 'MX',
  regPhoneCountryManual: false
};

const PHONE_COUNTRIES = [
  { iso: 'MX', flag: '🇲🇽', name: 'México', dial: '52', groups: [2, 4, 4], minDigits: 10, maxDigits: 10, placeholder: '55 1234 5678', maskHint: 'XX XXXX XXXX' },
  { iso: 'US', flag: '🇺🇸', name: 'Estados Unidos', dial: '1', groups: [3, 3, 4], minDigits: 10, maxDigits: 10, placeholder: '555 234 5678', maskHint: 'XXX XXX XXXX' },
  { iso: 'CA', flag: '🇨🇦', name: 'Canadá', dial: '1', groups: [3, 3, 4], minDigits: 10, maxDigits: 10, placeholder: '416 234 5678', maskHint: 'XXX XXX XXXX' },
  { iso: 'CO', flag: '🇨🇴', name: 'Colombia', dial: '57', groups: [3, 3, 4], minDigits: 10, maxDigits: 10, placeholder: '310 234 5678', maskHint: 'XXX XXX XXXX' },
  { iso: 'ES', flag: '🇪🇸', name: 'España', dial: '34', groups: [3, 3, 3], minDigits: 9, maxDigits: 9, placeholder: '612 345 678', maskHint: 'XXX XXX XXX' },
  { iso: 'AR', flag: '🇦🇷', name: 'Argentina', dial: '54', groups: [2, 4, 4], minDigits: 10, maxDigits: 10, placeholder: '11 2345 6789', maskHint: 'XX XXXX XXXX' },
  { iso: 'PE', flag: '🇵🇪', name: 'Perú', dial: '51', groups: [3, 3, 3], minDigits: 9, maxDigits: 9, placeholder: '912 345 678', maskHint: 'XXX XXX XXX' },
  { iso: 'CL', flag: '🇨🇱', name: 'Chile', dial: '56', groups: [1, 4, 4], minDigits: 9, maxDigits: 9, placeholder: '9 1234 5678', maskHint: 'X XXXX XXXX' },
  { iso: 'GT', flag: '🇬🇹', name: 'Guatemala', dial: '502', groups: [4, 4], minDigits: 8, maxDigits: 8, placeholder: '5123 4567', maskHint: 'XXXX XXXX' },
  { iso: 'EC', flag: '🇪🇨', name: 'Ecuador', dial: '593', groups: [2, 3, 4], minDigits: 9, maxDigits: 9, placeholder: '99 123 4567', maskHint: 'XX XXX XXXX' },
  { iso: 'VE', flag: '🇻🇪', name: 'Venezuela', dial: '58', groups: [3, 3, 4], minDigits: 10, maxDigits: 10, placeholder: '412 234 5678', maskHint: 'XXX XXX XXXX' },
  { iso: 'CR', flag: '🇨🇷', name: 'Costa Rica', dial: '506', groups: [4, 4], minDigits: 8, maxDigits: 8, placeholder: '8123 4567', maskHint: 'XXXX XXXX' },
  { iso: 'SV', flag: '🇸🇻', name: 'El Salvador', dial: '503', groups: [4, 4], minDigits: 8, maxDigits: 8, placeholder: '7123 4567', maskHint: 'XXXX XXXX' },
  { iso: 'HN', flag: '🇭🇳', name: 'Honduras', dial: '504', groups: [4, 4], minDigits: 8, maxDigits: 8, placeholder: '9123 4567', maskHint: 'XXXX XXXX' },
  { iso: 'PA', flag: '🇵🇦', name: 'Panamá', dial: '507', groups: [4, 4], minDigits: 8, maxDigits: 8, placeholder: '6123 4567', maskHint: 'XXXX XXXX' },
  { iso: 'DO', flag: '🇩🇴', name: 'Rep. Dominicana', dial: '1', groups: [3, 3, 4], minDigits: 10, maxDigits: 10, placeholder: '809 234 5678', maskHint: 'XXX XXX XXXX' },
  { iso: 'BO', flag: '🇧🇴', name: 'Bolivia', dial: '591', groups: [1, 3, 4], minDigits: 8, maxDigits: 8, placeholder: '7 123 4567', maskHint: 'X XXX XXXX' },
  { iso: 'PY', flag: '🇵🇾', name: 'Paraguay', dial: '595', groups: [3, 3, 3], minDigits: 9, maxDigits: 9, placeholder: '981 234 567', maskHint: 'XXX XXX XXX' },
  { iso: 'UY', flag: '🇺🇾', name: 'Uruguay', dial: '598', groups: [2, 3, 3], minDigits: 8, maxDigits: 8, placeholder: '94 123 456', maskHint: 'XX XXX XXX' },
  { iso: 'BR', flag: '🇧🇷', name: 'Brasil', dial: '55', groups: [2, 5, 4], minDigits: 10, maxDigits: 11, placeholder: '11 91234 5678', maskHint: 'XX XXXXX XXXX' },
  { iso: 'GB', flag: '🇬🇧', name: 'Reino Unido', dial: '44', groups: [4, 6], minDigits: 10, maxDigits: 10, placeholder: '7700 900123', maskHint: 'XXXX XXXXXX' }
];

function getPhoneCountry(iso) {
  return PHONE_COUNTRIES.find(c => c.iso === iso) || PHONE_COUNTRIES[0];
}

function detectUserCountryIso() {
  const tzToCountry = [
    [/Mexico|Monterrey|Guadalajara|Tijuana|Cancun|Merida|Mazatlan|Chihuahua|Hermosillo|Bahia_Banderas|Matamoros|Ojinaga|Ciudad_Juarez/i, 'MX'],
    [/New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Indianapolis|Anchorage|Honolulu|Boise|Kentucky|Indiana/i, 'US'],
    [/Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Montreal|Regina|St_Johns/i, 'CA'],
    [/Bogota/i, 'CO'],
    [/Madrid|Canary|Ceuta/i, 'ES'],
    [/Argentina|Buenos_Aires|Cordoba|Mendoza/i, 'AR'],
    [/Lima/i, 'PE'],
    [/Santiago/i, 'CL'],
    [/Guatemala/i, 'GT'],
    [/Guayaquil/i, 'EC'],
    [/Caracas/i, 'VE'],
    [/Costa_Rica/i, 'CR'],
    [/El_Salvador/i, 'SV'],
    [/Tegucigalpa/i, 'HN'],
    [/Panama/i, 'PA'],
    [/Santo_Domingo/i, 'DO'],
    [/La_Paz/i, 'BO'],
    [/Asuncion/i, 'PY'],
    [/Montevideo/i, 'UY'],
    [/Sao_Paulo|Fortaleza|Recife|Manaus|Belem|Bahia/i, 'BR'],
    [/London/i, 'GB']
  ];

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    for (const [pattern, iso] of tzToCountry) {
      if (pattern.test(tz)) return iso;
    }
  } catch {
    // Ignorar si Intl no está disponible
  }

  const langs = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || ''];
  for (const lang of langs) {
    const parts = String(lang).split(/[-_]/);
    if (parts.length >= 2) {
      const region = parts[1].toUpperCase();
      if (PHONE_COUNTRIES.some(c => c.iso === region)) return region;
    }
  }

  return 'MX';
}

function formatNationalPhone(rawDigits, country) {
  const digits = String(rawDigits || '').replace(/\D/g, '').slice(0, country.maxDigits);
  const chunks = [];
  let cursor = 0;
  for (const size of country.groups) {
    if (cursor >= digits.length) break;
    chunks.push(digits.slice(cursor, cursor + size));
    cursor += size;
  }
  if (cursor < digits.length) {
    chunks.push(digits.slice(cursor));
  }
  return chunks.join(' ');
}

function getFormattedMaxLength(country) {
  return country.maxDigits + Math.max(0, country.groups.length - 1);
}

function sanitizePersonNameInput(input, maxLen = 60) {
  if (!input) return;
  const cleaned = input.value
    .replace(/[^\p{L}\s'.-]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .slice(0, maxLen);
  if (input.value !== cleaned) {
    input.value = cleaned;
  }
}

function sanitizeCustomTradeInput(input) {
  if (!input) return;
  const cleaned = input.value
    .replace(/[^\p{L}\s&/-]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .slice(0, 40);
  if (input.value !== cleaned) {
    input.value = cleaned;
  }
  updateCustomTradeLabel(cleaned);
}

const BASE_TITLE = 'Cham - Personas confiables';
const THEME_STORAGE_KEY = 'oficios_theme';

// Referencias de mapas Leaflet
let registerMap = null;
let registerMarker = null;
let registerCircle = null;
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

function normalizeWhatsAppDigits(raw, countryIso = state.regPhoneCountry) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  const country = getPhoneCountry(countryIso);
  if (digits.length === country.maxDigits || (digits.length >= country.minDigits && digits.length <= country.maxDigits)) {
    return `${country.dial}${digits}`;
  }
  return digits.slice(0, 15);
}

function getWhatsAppContactUrl(worker, customText) {
  const digits = String(worker.whatsapp || '').replace(/\D/g, '');
  if (!digits) return '';
  const fullDigits = digits.length === 10 ? `52${digits}` : digits;
  const displayName = worker.nickname ? `${worker.name} (${worker.nickname})` : worker.name;
  const message = customText || `Hola ${displayName}, vi tu perfil en Cham (${worker.trade}) y me gustaría contactarte para un trabajo.`;
  return `https://wa.me/${fullDigits}?text=${encodeURIComponent(message)}`;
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
  } else if (hash === 'guardados') {
    state.view = 'saved';
  } else {
    state.view = 'explore';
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

  const showBack = ['profile', 'saved', 'requests'].includes(state.view);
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
      requestAnimationFrame(() => initProfileMap(worker.lat, worker.lng, worker.serviceRadiusKm));
    }
  } else if (state.view === 'requests') {
    document.title = `Solicitudes | ${BASE_TITLE}`;
    main.innerHTML = renderRequestsView();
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

function getWorkerCategories(worker) {
  if (Array.isArray(worker?.categories) && worker.categories.length > 0) {
    return worker.categories.filter(Boolean);
  }
  return worker?.category ? [worker.category] : [];
}

function formatTradesList(labels) {
  const clean = (labels || []).map(l => String(l || '').trim()).filter(Boolean);
  if (clean.length === 0) return '';
  if (clean.length === 1) return clean[0];
  const last = clean[clean.length - 1];
  const conj = /^h?i/i.test(last) ? ' e ' : ' y ';
  return `${clean.slice(0, -1).join(', ')}${conj}${last}`;
}

function getFilteredWorkers() {
  const q = state.searchQuery.trim().toLowerCase();
  let list = [...state.workers];

  if (state.selectedCategory) {
    list = list.filter(w => getWorkerCategories(w).includes(state.selectedCategory));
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

function getTradeBadgeMeta(catId) {
  const id = String(catId || '').trim();
  const primary = CATEGORIES.find(c => c.id === id);
  if (primary) return { id, label: primary.label, icon: primary.icon };
  const extra = EXTRA_TRADES.find(t => t.id === id);
  if (extra) {
    return { id, label: extra.label, icon: extra.icon || DEFAULT_EXTRA_TRADE_ICON };
  }
  const fallbackLabel = id ? (id.charAt(0).toUpperCase() + id.slice(1).replace(/-/g, ' ')) : 'Oficio';
  return { id, label: fallbackLabel, icon: DEFAULT_EXTRA_TRADE_ICON };
}

function renderWorkerTradeBadges(worker, variant = 'card') {
  const cats = getWorkerCategories(worker);
  if (cats.length === 0) return '';

  const isProfile = variant === 'profile';
  const maxVisible = isProfile ? cats.length : 4;
  const hasOverflow = !isProfile && cats.length > maxVisible;
  const shownCats = hasOverflow ? cats.slice(0, maxVisible - 1) : cats.slice(0, maxVisible);
  const overflowCount = hasOverflow ? cats.length - shownCats.length : 0;

  const wrapClass = isProfile
    ? 'flex flex-wrap items-center justify-center gap-2 mb-3.5'
    : 'flex items-center justify-center gap-1.5 mt-2.5';
  const circleClass = isProfile
    ? 'w-9 h-9 md:w-10 md:h-10 rounded-full bg-brand-surface dark:bg-brand-d-elevated flex items-center justify-center'
    : 'w-7 h-7 md:w-8 md:h-8 rounded-full bg-brand-surface dark:bg-brand-d-elevated flex items-center justify-center';
  const svgSizeClass = isProfile
    ? 'w-5 h-5 md:w-[22px] md:h-[22px]'
    : 'w-4 h-4 md:w-[18px] md:h-[18px]';

  const badgesHtml = shownCats.map(catId => {
    const meta = getTradeBadgeMeta(catId);
    const sizedIcon = meta.icon
      .replace('w-7 h-7 md:w-8 md:h-8', svgSizeClass)
      .replace('text-purple-100', 'text-brand-primary dark:text-white')
      .replace('fill-brand-primary dark:fill-brand-d-cta', 'fill-brand-surface dark:fill-brand-d-elevated');
    return `
      <span title="${escapeHtml(meta.label)}" aria-label="${escapeHtml(meta.label)}" class="${circleClass}">
        ${sizedIcon}
      </span>
    `;
  }).join('');

  const overflowHtml = overflowCount > 0
    ? `<span title="${overflowCount} oficios más" class="${circleClass} text-[11px] font-extrabold text-brand-primary dark:text-white">+${overflowCount}</span>`
    : '';

  return `<div class="${wrapClass}">${badgesHtml}${overflowHtml}</div>`;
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
          ${renderWorkerTradeBadges(worker, 'card')}
          ${worker.reviewCount > 0 ? `
            <div class="mt-2 flex items-center justify-center gap-1.5 text-[18px] md:text-[19px] font-semibold text-brand-dark dark:text-brand-d-text">
              <span>${worker.rating.toFixed(1)}</span>
              <svg class="w-4 h-4 md:w-5 md:h-5 text-brand-primary dark:text-brand-d-primary -mt-0.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
              <span>(${worker.reviewCount})</span>
            </div>
          ` : `
            <span class="mt-2 inline-block px-3 py-0.5 rounded-full bg-brand-accent dark:bg-brand-d-accent text-xs font-bold text-brand-primary dark:text-brand-d-primary">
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
    const cats = getWorkerCategories(w);
    cats.forEach(rawCat => {
      const catId = String(rawCat || '').trim();
      if (!catId || seen.has(catId)) return;
      seen.add(catId);
      const knownExtra = EXTRA_TRADES.find(t => t.id === catId);
      const fallbackLabel = knownExtra
        ? knownExtra.label
        : (catId.charAt(0).toUpperCase() + catId.slice(1).replace(/-/g, ' '));
      list.push({
        id: catId,
        label: fallbackLabel,
        icon: (knownExtra && knownExtra.icon) ? knownExtra.icon : DEFAULT_EXTRA_TRADE_ICON
      });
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
                  class="flex flex-col items-center gap-3 w-1/4 sm:w-1/6 md:w-auto shrink-0 snap-start px-1 md:px-0 group focus:outline-none">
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

function initProfileMap(lat, lng, serviceRadiusKm = null) {
  const el = document.getElementById('profile-map');
  if (!el || typeof window.L === 'undefined') return;

  destroyProfileMap();
  const isFixedLocation = serviceRadiusKm === 0;

  profileMap = L.map(el, {
    center: [lat, lng],
    zoom: isFixedLocation ? 15 : 13,
    zoomControl: false,
    dragging: false,
    scrollWheelZoom: false
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap',
    maxZoom: 18
  }).addTo(profileMap);

  if (isFixedLocation) {
    L.marker([lat, lng]).addTo(profileMap);
    return;
  }

  const radiusMeters = (typeof serviceRadiusKm === 'number' && serviceRadiusKm > 0)
    ? serviceRadiusKm * 1000
    : 1000;

  const circle = L.circle([lat, lng], {
    radius: radiusMeters,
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

  profileMap.fitBounds(circle.getBounds(), { padding: [22, 22], maxZoom: 14 });
}

const REVIEW_TAGS = [
  {
    label: 'De palabra',
    icon: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><path d="M9 14l2 2 4-4"/></svg>`
  },
  {
    label: 'Puntual',
    icon: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>`
  },
  {
    label: 'Profesional',
    icon: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"/></svg>`
  },
  {
    label: 'Da garantía',
    icon: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`
  },
  {
    label: 'Rápido',
    icon: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
  }
];

function getReviewTagIcon(tagLabel) {
  const found = REVIEW_TAGS.find(t => t.label === tagLabel);
  return found ? found.icon : '';
}

function getWorkerTagSummary(reviews) {
  const counts = {};
  (reviews || []).forEach(r => {
    (r.tags || []).forEach(tag => {
      counts[tag] = (counts[tag] || 0) + 1;
    });
  });
  return REVIEW_TAGS
    .map(t => ({ ...t, count: counts[t.label] || 0 }))
    .filter(t => t.count > 0)
    .sort((a, b) => b.count - a.count);
}

function renderProfileView() {
  const worker = state.workers.find(w => w.id === state.selectedWorkerId) || state.workers[0];
  if (!worker) return '';

  const isSaved = state.savedWorkerIds.includes(worker.id);
  const whatsappUrl = getWhatsAppContactUrl(worker);
  const gallery = (worker.galleryUrls || []).map(safeImageUrl).filter(Boolean);
  const hasCoords = typeof worker.lat === 'number' && typeof worker.lng === 'number';
  const scheduleLabel = formatWorkerAvailability(
    worker.scheduleMode,
    worker.availableDays,
    worker.workStartTime,
    worker.workEndTime
  );

  return `
    <div class="w-full max-w-[1200px] mx-auto px-5 md:px-8 lg:px-10 pt-5 lg:pt-8 pb-12 view-enter">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">

        <!-- Columna izquierda (fija en escritorio): Identidad, calificación y contacto -->
        <aside class="lg:col-span-5 lg:sticky lg:top-24 lg:p-7 lg:rounded-3xl lg:bg-brand-surface/55 lg:dark:bg-brand-d-surface/80 lg:border lg:border-purple-100 lg:dark:border-brand-d-border flex flex-col items-center text-center">
          <div class="mb-3.5">
            <div class="w-[184px] h-[184px] md:w-[208px] md:h-[208px] rounded-full overflow-hidden shadow-md dark:ring-2 dark:ring-white/10">
              ${renderWorkerVisual(worker)}
            </div>
          </div>

          ${renderWorkerTradeBadges(worker, 'profile')}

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

          ${(worker.zone || scheduleLabel || typeof worker.serviceRadiusKm === 'number') ? `
            <div class="flex flex-wrap items-center justify-center gap-2 mt-3">
              ${worker.zone ? `
                <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-surface dark:bg-brand-d-elevated border border-purple-200/60 dark:border-brand-d-border text-xs font-semibold text-brand-dark dark:text-brand-d-text">
                  <svg class="w-3.5 h-3.5 text-brand-primary dark:text-brand-d-primary shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
                  ${escapeHtml(worker.zone)}${worker.serviceRadiusKm === 0 ? ' · Solo en su ubicación' : (worker.serviceRadiusKm > 0 ? ` · hasta ${worker.serviceRadiusKm} km` : '')}
                </span>
              ` : (typeof worker.serviceRadiusKm === 'number' ? `
                <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-surface dark:bg-brand-d-elevated border border-purple-200/60 dark:border-brand-d-border text-xs font-semibold text-brand-dark dark:text-brand-d-text">
                  <svg class="w-3.5 h-3.5 text-brand-primary dark:text-brand-d-primary shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
                  ${worker.serviceRadiusKm === 0 ? 'Atiende solo en su ubicación' : `Cobertura de ${worker.serviceRadiusKm} km`}
                </span>
              ` : '')}
              ${scheduleLabel ? `
                <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-surface dark:bg-brand-d-elevated border border-purple-200/60 dark:border-brand-d-border text-xs font-semibold text-brand-dark dark:text-brand-d-text">
                  <svg class="w-3.5 h-3.5 text-brand-primary dark:text-brand-d-primary shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
                  ${escapeHtml(scheduleLabel)}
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

            <!-- Acciones secundarias: Compartir y Guardar (ocultas temporalmente para reactivar más adelante) -->
            <div class="hidden grid-cols-2 gap-2.5 pt-0.5">
              <button onclick="shareProfile('${escapeHtml(worker.id)}')"
                class="py-2.5 px-4 rounded-full bg-brand-surface dark:bg-brand-d-elevated border border-purple-200/70 dark:border-brand-d-border text-brand-primary dark:text-brand-d-primary text-xs font-bold hover:bg-brand-accent dark:hover:bg-brand-d-accent active:scale-[0.98] transition flex items-center justify-center gap-1.5">
                <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="18" cy="5" r="3"/>
                  <circle cx="6" cy="12" r="3"/>
                  <circle cx="18" cy="19" r="3"/>
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                </svg>
                <span>Compartir</span>
              </button>
              <button onclick="toggleSaveWorker('${escapeHtml(worker.id)}')" aria-pressed="${isSaved}"
                class="py-2.5 px-4 rounded-full text-xs font-bold border active:scale-[0.98] transition flex items-center justify-center gap-1.5 ${isSaved
                  ? 'bg-brand-accent dark:bg-brand-d-accent border-brand-primary/30 dark:border-brand-d-primary/40 text-brand-dark dark:text-brand-d-primary'
                  : 'bg-brand-surface dark:bg-brand-d-elevated border-purple-200/70 dark:border-brand-d-border text-brand-primary dark:text-brand-d-primary hover:bg-brand-accent dark:hover:bg-brand-d-accent'
                }">
                <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
                </svg>
                <span>${isSaved ? 'Guardado' : 'Guardar'}</span>
              </button>
            </div>
          </div>
        </aside>

        <!-- Columna derecha: Acerca de, mapa, galería y recomendaciones -->
        <div class="lg:col-span-7 space-y-7">
          ${worker.bio ? `
            <section class="p-5 rounded-3xl bg-brand-surface/50 dark:bg-brand-d-surface border border-purple-100/80 dark:border-brand-d-border">
              <h2 class="text-sm font-bold text-brand-dark dark:text-brand-d-text mb-2">Acerca de mi trabajo</h2>
              <p class="text-sm text-brand-dark/80 dark:text-brand-d-muted leading-relaxed">
                ${escapeHtml(worker.bio)}
              </p>
            </section>
          ` : ''}

          ${hasCoords ? `
            <section>
              <div class="flex items-center justify-between gap-2 mb-2.5">
                <h2 class="text-sm font-bold text-brand-dark dark:text-brand-d-text whitespace-nowrap">Ubicación de trabajo</h2>
                ${typeof worker.serviceRadiusKm === 'number' ? `
                  <span class="px-3 py-1 rounded-full bg-brand-accent dark:bg-brand-d-accent text-xs font-bold text-brand-primary dark:text-brand-d-primary whitespace-nowrap shrink-0">
                    ${worker.serviceRadiusKm === 0 ? 'Solo en su ubicación' : `Radio ${worker.serviceRadiusKm} km`}
                  </span>
                ` : ''}
              </div>
              <div class="rounded-2xl border border-purple-100 dark:border-brand-d-border overflow-hidden">
                <div id="profile-map" class="cham-profile-map"></div>
              </div>
              <a href="https://www.google.com/maps?q=${worker.lat},${worker.lng}" target="_blank" rel="noopener noreferrer"
                class="mt-2.5 w-full py-2.5 px-4 rounded-full bg-brand-surface dark:bg-brand-d-elevated border border-purple-200/80 dark:border-brand-d-border text-xs font-bold text-brand-primary dark:text-brand-d-primary hover:bg-brand-accent dark:hover:bg-brand-d-accent active:scale-[0.98] transition shadow-sm flex items-center justify-center gap-1.5">
                <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                  <polyline points="15 3 21 3 21 9"/>
                  <line x1="10" y1="14" x2="21" y2="3"/>
                </svg>
                Abrir en Google Maps
              </a>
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

            ${(() => {
    const tagSummary = getWorkerTagSummary(worker.reviews);
    if (tagSummary.length === 0) return '';
    return `
                <div class="flex flex-wrap items-center gap-2 mb-4">
                  ${tagSummary.map(t => `
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-surface dark:bg-brand-d-elevated text-xs font-bold text-brand-primary dark:text-brand-d-primary">
                      ${t.icon}
                      <span>${escapeHtml(t.label)}</span>
                      <span class="text-[11px] font-semibold opacity-70">· ${t.count}</span>
                    </span>
                  `).join('')}
                </div>
              `;
  })()}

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
                      ${Array.isArray(review.tags) && review.tags.length > 0 ? `
                        <div class="flex flex-wrap gap-1.5 mt-2.5">
                          ${review.tags.map(tag => `
                            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/85 dark:bg-brand-d-elevated text-[11px] font-semibold text-brand-primary dark:text-brand-d-primary">
                              ${getReviewTagIcon(tag)}
                              <span>${escapeHtml(tag)}</span>
                            </span>
                          `).join('')}
                        </div>
                      ` : ''}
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
// PESTAÑAS SOLICITUDES Y GUARDADOS (CON GRID EN PANTALLAS ANCHAS)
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
  state.newReviewTags = [];
  document.getElementById('new-review-text').value = '';
  if (document.getElementById('new-review-author')) {
    document.getElementById('new-review-author').value = '';
  }
  renderStarPicker();
  renderReviewTagsPicker();
  document.getElementById('review-modal').classList.remove('hidden');
}

function toggleReviewTag(tagLabel) {
  const idx = state.newReviewTags.indexOf(tagLabel);
  if (idx > -1) {
    state.newReviewTags.splice(idx, 1);
  } else {
    state.newReviewTags.push(tagLabel);
  }
  renderReviewTagsPicker();
}

function renderReviewTagsPicker() {
  const container = document.getElementById('review-tags-picker');
  if (!container) return;
  container.innerHTML = REVIEW_TAGS.map(t => {
    const active = state.newReviewTags.includes(t.label);
    return `
      <button type="button" onclick="toggleReviewTag('${escapeHtml(t.label)}')" aria-pressed="${active}"
        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition active:scale-95 ${active
          ? 'bg-brand-primary dark:bg-brand-d-cta text-white border-transparent shadow-sm'
          : 'bg-brand-surface/80 dark:bg-brand-d-elevated text-brand-dark dark:text-brand-d-text border-purple-200/80 dark:border-brand-d-border hover:bg-brand-accent/60 dark:hover:bg-brand-d-accent/60'
        }">
        ${t.icon}
        <span>${escapeHtml(t.label)}</span>
      </button>
    `;
  }).join('');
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

const FEMALE_TITLES_SET = new Set([
  'sra', 'senora', 'srta', 'senorita', 'dona', 'dra', 'doctora', 'maestra', 'mtra', 'profa', 'vecina'
]);

const MALE_TITLES_SET = new Set([
  'sr', 'senor', 'don', 'dr', 'doctor', 'maestro', 'mtro', 'profe', 'vecino'
]);

const NEUTRAL_TITLES_SET = new Set(['lic', 'ing', 'arq', 'prof', 'cp']);

const FEMALE_NAMES_NON_A_SET = new Set([
  'carmen', 'carmi', 'beatriz', 'gaby', 'gabi', 'paty', 'pati', 'raquel', 'isabel', 'rocio',
  'lourdes', 'marisol', 'maribel', 'abigail', 'belen', 'pilar', 'luz', 'flor', 'guadalupe', 'lupe',
  'ines', 'irene', 'esther', 'ester', 'noemi', 'miriam', 'myriam', 'abril', 'mayte', 'maite',
  'itzel', 'xochitl', 'citlali', 'citlalli', 'araceli', 'aracely', 'nayeli', 'nayely', 'nancy',
  'wendy', 'cindy', 'karen', 'evelyn', 'evelin', 'edith', 'judith', 'ruth', 'jazmin', 'yasmin',
  'ingrid', 'heidi', 'leslie', 'lesly', 'michelle', 'nicole', 'denisse', 'denise', 'stephanie',
  'stefany', 'estefany', 'stephany', 'liz', 'lizbeth', 'lizeth', 'liseth', 'elizabeth', 'elisabeth',
  'vicky', 'vicki', 'pau', 'caro', 'clau', 'vero', 'mari', 'mary', 'sofi', 'sofie', 'sophie',
  'monse', 'montserrat', 'marlene', 'marlen', 'celeste', 'dulce', 'mercedes', 'dolores', 'nieves',
  'consuelo', 'socorro', 'rosario', 'amparo', 'milagros', 'sol', 'iris', 'isis', 'doris', 'gladys',
  'gladis', 'anahi', 'sarai', 'sarahi', 'magali', 'magaly', 'yamilet', 'yamileth', 'yaretzi',
  'yatziri', 'scarlett', 'astrid', 'jennifer', 'jenifer', 'chloe', 'zoe', 'claire', 'alice',
  'grace', 'emily', 'ashley', 'kimberly', 'kelly', 'megan', 'lauren', 'rachel', 'hannah', 'sarah',
  'naomi', 'didi', 'lili', 'lily', 'nati', 'tati', 'ceci', 'maggie', 'betty', 'bety', 'kathy',
  'katy', 'susy', 'susi', 'rosy', 'rosi', 'lulu', 'fanny', 'fany', 'jenny', 'yeny', 'cony',
  'angie', 'valerie', 'valery', 'natalie', 'nataly', 'nathalie', 'melanie', 'melany', 'ivonne',
  'ivon', 'yvonne', 'yvette', 'ivette', 'janet', 'janeth', 'marifer', 'marilu', 'maricruz',
  'anabel', 'claribel', 'mabel'
]);

const MALE_NAMES_ENDING_A_SET = new Set([
  'joshua', 'josua', 'luca', 'borja', 'noa', 'garcia', 'nicola', 'nikola', 'bautista', 'ezra', 'mustafa'
]);

// Elige avatar femenino (client_blue) o masculino (client_alt) según el nombre de quien recomienda
function pickClientAvatarForName(authorName) {
  const normalized = String(authorName || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return 'client_alt';

  const tokens = normalized.split(' ');
  const first = tokens[0];

  if (FEMALE_TITLES_SET.has(first)) return 'client_blue';
  if (MALE_TITLES_SET.has(first)) return 'client_alt';

  const givenName = (NEUTRAL_TITLES_SET.has(first) && tokens[1]) ? tokens[1] : first;

  if (FEMALE_NAMES_NON_A_SET.has(givenName)) return 'client_blue';
  if (MALE_NAMES_ENDING_A_SET.has(givenName)) return 'client_alt';
  if (givenName.length >= 3 && givenName.endsWith('a')) return 'client_blue';

  return 'client_alt';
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
    clientAvatar: pickClientAvatarForName(author),
    author,
    rating: state.newReviewStars,
    dateLabel: 'Ahora',
    text,
    tags: [...state.newReviewTags]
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
  initRegisterPhoneControls();
  initRegisterScheduleControls();
  renderRegisterRadiusControls();
  setTimeout(() => initRegisterMap(), 120);
}

function initRegisterPhoneControls() {
  const select = document.getElementById('reg-whatsapp-country');
  if (!select) return;

  if (!state.regPhoneCountryManual) {
    state.regPhoneCountry = detectUserCountryIso();
  }

  if (select.options.length === 0) {
    select.innerHTML = PHONE_COUNTRIES.map(c =>
      `<option value="${c.iso}">${c.flag} ${c.name} (+${c.dial})</option>`
    ).join('');
  }

  select.value = state.regPhoneCountry;
  syncRegisterPhoneCountryUI(false);
}

function syncRegisterPhoneCountryUI(reformatExisting = true) {
  const country = getPhoneCountry(state.regPhoneCountry);
  const select = document.getElementById('reg-whatsapp-country');
  const badge = document.getElementById('reg-whatsapp-country-badge');
  const input = document.getElementById('reg-whatsapp');

  if (select && select.value !== country.iso) {
    select.value = country.iso;
  }
  if (badge) {
    badge.innerHTML = `
      <span class="text-base leading-none">${country.flag}</span>
      <span>+${country.dial}</span>
      <svg class="w-3.5 h-3.5 text-brand-primary/80 dark:text-brand-d-primary/80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
    `;
  }
  if (input) {
    input.placeholder = country.placeholder;
    input.maxLength = getFormattedMaxLength(country);
    if (reformatExisting && input.value) {
      input.value = formatNationalPhone(input.value, country);
    }
  }
}

function onRegisterCountryChange(iso) {
  state.regPhoneCountry = getPhoneCountry(iso).iso;
  state.regPhoneCountryManual = true;
  syncRegisterPhoneCountryUI(true);
  document.getElementById('reg-whatsapp')?.focus();
}

function onRegisterWhatsAppInput(input) {
  if (!input) return;
  const raw = input.value;
  let digits = raw.replace(/\D/g, '');

  // Si la persona pegó un número con prefijo internacional (+52, +1, +34, etc.), detectar el país automáticamente
  if (raw.trim().startsWith('+') && digits.length > 6) {
    const sortedByDialLen = [...PHONE_COUNTRIES].sort((a, b) => b.dial.length - a.dial.length);
    const matched = sortedByDialLen.find(c => digits.startsWith(c.dial) && (digits.length - c.dial.length) >= c.minDigits - 1);
    if (matched) {
      state.regPhoneCountry = matched.iso;
      state.regPhoneCountryManual = true;
      digits = digits.slice(matched.dial.length);
      syncRegisterPhoneCountryUI(false);
    }
  }

  const country = getPhoneCountry(state.regPhoneCountry);
  // Si pegó el código del país actual delante de un número completo (ej. 525512345678), quitar el prefijo duplicado
  if (digits.length === country.dial.length + country.maxDigits && digits.startsWith(country.dial)) {
    digits = digits.slice(country.dial.length);
  }

  input.value = formatNationalPhone(digits, country);
}

function maybeSyncPhoneCountryFromMap(countryCode) {
  if (state.regPhoneCountryManual || !countryCode) return;
  const iso = String(countryCode).toUpperCase();
  if (!PHONE_COUNTRIES.some(c => c.iso === iso)) return;
  const input = document.getElementById('reg-whatsapp');
  if (input && input.value.replace(/\D/g, '').length > 0) return;
  state.regPhoneCountry = iso;
  syncRegisterPhoneCountryUI(false);
}

const RADIUS_PRESETS_KM = [2, 5, 10, 15, 25];
const DEFAULT_START_TIME = '09:00';
const DEFAULT_END_TIME = '18:30';
const WHEEL_SLOT_PX = 40;
const WHEEL_OFFSETS = [-2, -1, 0, 1, 2];
const TIME_SLOTS = [];
for (let h = 0; h < 24; h++) {
  const hh = String(h).padStart(2, '0');
  TIME_SLOTS.push(`${hh}:00`, `${hh}:30`);
}

function getTimeSlotIndex(val, fallback) {
  const idx = TIME_SLOTS.indexOf(val);
  return idx >= 0 ? idx : TIME_SLOTS.indexOf(fallback);
}

function wrapTimeSlotIndex(idx) {
  const len = TIME_SLOTS.length;
  return ((idx % len) + len) % len;
}

const wheelMotion = {
  start: { pos: getTimeSlotIndex(DEFAULT_START_TIME, DEFAULT_START_TIME), target: getTimeSlotIndex(DEFAULT_START_TIME, DEFAULT_START_TIME), raf: null, lastTs: 0, dragging: false },
  end: { pos: getTimeSlotIndex(DEFAULT_END_TIME, DEFAULT_END_TIME), target: getTimeSlotIndex(DEFAULT_END_TIME, DEFAULT_END_TIME), raf: null, lastTs: 0, dragging: false }
};

function ensureTimeWheelSlots(which) {
  const track = document.getElementById(`reg-wheel-track-${which}`);
  if (!track) return null;
  if (track.children.length !== WHEEL_OFFSETS.length || track.dataset.slotsReady !== '1') {
    track.dataset.slotsReady = '1';
    track.innerHTML = WHEEL_OFFSETS.map(offset => `<div class="cham-wheel-slot" data-offset="${offset}"></div>`).join('');
  }
  return track;
}

function paintTimeWheelAt(which, pos) {
  const track = ensureTimeWheelSlots(which);
  const card = document.getElementById(`reg-wheel-card-${which}`);
  if (!track) return;

  const baseIdx = Math.round(pos);
  const frac = pos - baseIdx;
  const slots = track.children;

  for (let i = 0; i < WHEEL_OFFSETS.length; i++) {
    const offset = WHEEL_OFFSETS[i];
    const el = slots[i];
    if (!el) continue;

    const rel = offset - frac;
    const yPx = rel * WHEEL_SLOT_PX;
    const dist = Math.abs(rel);
    const focus = Math.max(0, 1 - dist);
    const scale = 0.78 + 0.22 * focus;
    const opacity = Math.max(0, Math.min(1, 0.36 + 0.64 * focus - Math.max(0, dist - 1.05) * 0.48));
    const slotText = TIME_SLOTS[wrapTimeSlotIndex(baseIdx + offset)];

    if (el.textContent !== slotText) el.textContent = slotText;
    el.style.transform = `translate3d(0, ${yPx.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
    el.style.opacity = opacity.toFixed(3);
  }

  if (card) {
    card.setAttribute('aria-valuetext', TIME_SLOTS[wrapTimeSlotIndex(baseIdx)]);
  }
}

function commitWheelValue(which, targetIdx, activate = true) {
  const nextVal = TIME_SLOTS[wrapTimeSlotIndex(targetIdx)];
  if (which === 'start') state.regStartTime = nextVal;
  else state.regEndTime = nextVal;

  if (activate) {
    state.regHoursActive = true;
    if (state.regScheduleMode !== 'custom') state.regScheduleMode = 'custom';
    updateRegisterScheduleSummaryOnly();
  }
}

function startWheelAnimation(which) {
  const m = wheelMotion[which];
  if (m.raf) return;
  m.lastTs = performance.now();

  const tick = ts => {
    const dt = Math.min(48, Math.max(4, ts - m.lastTs));
    m.lastTs = ts;

    if (m.dragging) {
      m.raf = null;
      return;
    }

    const diff = m.target - m.pos;
    if (Math.abs(diff) < 0.004) {
      m.pos = m.target;
      paintTimeWheelAt(which, m.pos);
      m.raf = null;
      return;
    }

    // Constante de tiempo adaptativa: ágil en pasos cortos y deslizamiento suave con inercia en gestos rápidos
    const tau = Math.min(125, 62 + Math.abs(diff) * 14);
    const step = diff * (1 - Math.exp(-dt / tau));
    m.pos += step;
    paintTimeWheelAt(which, m.pos);
    m.raf = requestAnimationFrame(tick);
  };

  m.raf = requestAnimationFrame(tick);
}

function renderTimeWheelVisual(which, animate = false) {
  const m = wheelMotion[which];
  const val = which === 'start' ? state.regStartTime : state.regEndTime;
  const fallback = which === 'start' ? DEFAULT_START_TIME : DEFAULT_END_TIME;
  const desiredIdx = getTimeSlotIndex(val, fallback);

  // Encontrar el destino equivalente más cercano a la posición actual (evita saltos en vuelta 24h)
  const currentWrapped = wrapTimeSlotIndex(Math.round(m.pos));
  let delta = desiredIdx - currentWrapped;
  const half = TIME_SLOTS.length / 2;
  if (delta > half) delta -= TIME_SLOTS.length;
  if (delta < -half) delta += TIME_SLOTS.length;

  const nearestTarget = Math.round(m.pos) + delta;
  m.target = nearestTarget;

  if (animate) {
    startWheelAnimation(which);
  } else {
    if (m.raf) {
      cancelAnimationFrame(m.raf);
      m.raf = null;
    }
    m.pos = nearestTarget;
    paintTimeWheelAt(which, m.pos);
  }
}

function stepTimeWheel(which, delta) {
  const m = wheelMotion[which];
  m.target = Math.round(m.target) + delta;
  commitWheelValue(which, m.target, true);
  startWheelAnimation(which);
}

function bindTimeWheels() {
  ['start', 'end'].forEach(which => {
    const card = document.getElementById(`reg-wheel-card-${which}`);
    const track = ensureTimeWheelSlots(which);
    if (!card || !track || card.dataset.bound === '1') return;
    card.dataset.bound = '1';

    const m = wheelMotion[which];
    paintTimeWheelAt(which, m.pos);

    let pointerId = null;
    let startY = 0;
    let lastY = 0;
    let lastMoveTs = 0;
    let velocity = 0; // ranuras por milisegundo
    let didMove = false;
    let wheelAccum = 0;

    card.addEventListener('pointerdown', e => {
      if (e.button !== undefined && e.button !== 0) return;
      if (m.raf) {
        cancelAnimationFrame(m.raf);
        m.raf = null;
      }
      m.dragging = true;
      pointerId = e.pointerId;
      startY = e.clientY;
      lastY = e.clientY;
      lastMoveTs = performance.now();
      velocity = 0;
      didMove = false;
      try {
        card.setPointerCapture(pointerId);
      } catch {
        // Ignorar si no soporta captura
      }
    });

    card.addEventListener('pointermove', e => {
      if (!m.dragging || e.pointerId !== pointerId) return;
      const now = performance.now();
      const dy = e.clientY - lastY;
      const dt = Math.max(4, now - lastMoveTs);
      lastY = e.clientY;
      lastMoveTs = now;

      if (Math.abs(e.clientY - startY) > 5) {
        didMove = true;
      }

      const dSlots = -dy / WHEEL_SLOT_PX;
      m.pos += dSlots;
      m.target = m.pos;

      // Suavizado exponencial de velocidad para una inercia natural al soltar
      const instVel = dSlots / dt;
      velocity = velocity * 0.65 + instVel * 0.35;

      paintTimeWheelAt(which, m.pos);
      commitWheelValue(which, Math.round(m.pos), true);
    });

    const finishDrag = (e, allowTap) => {
      if (!m.dragging) return;
      m.dragging = false;
      try {
        if (pointerId !== null) card.releasePointerCapture(pointerId);
      } catch {
        // Ignorar
      }
      pointerId = null;

      if (allowTap && !didMove && e && typeof e.clientY === 'number') {
        const rect = card.getBoundingClientRect();
        const relY = e.clientY - rect.top;
        if (relY < rect.height / 3) {
          stepTimeWheel(which, -1);
        } else if (relY > (rect.height * 2) / 3) {
          stepTimeWheel(which, 1);
        } else {
          m.target = Math.round(m.pos);
          commitWheelValue(which, m.target, true);
          startWheelAnimation(which);
        }
        return;
      }

      // Inercia suave al soltar un arrastre rápido (si el dedo se detuvo antes de soltar, frena a la ranura actual)
      const sinceLastMove = performance.now() - lastMoveTs;
      const effectiveVel = sinceLastMove > 75 ? 0 : velocity;
      const momentumSlots = Math.max(-10, Math.min(10, effectiveVel * 155));
      m.target = Math.round(m.pos + momentumSlots);
      commitWheelValue(which, m.target, true);
      startWheelAnimation(which);
    };

    card.addEventListener('pointerup', e => finishDrag(e, true));
    card.addEventListener('pointercancel', e => finishDrag(e, false));

    // Rueda del ratón / trackpad con acumulación fluida
    card.addEventListener('wheel', e => {
      e.preventDefault();
      if (Math.abs(e.deltaY) < 2) return;
      const normalized = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY;
      wheelAccum += normalized;
      const threshold = 42;
      if (Math.abs(wheelAccum) >= threshold) {
        const steps = Math.trunc(wheelAccum / threshold);
        wheelAccum -= steps * threshold;
        const clampedSteps = Math.max(-3, Math.min(3, steps));
        if (clampedSteps !== 0) {
          stepTimeWheel(which, clampedSteps);
        }
      }
    }, { passive: false });

    // Accesibilidad con teclado (flechas arriba/abajo)
    card.addEventListener('keydown', e => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        stepTimeWheel(which, -1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        stepTimeWheel(which, 1);
      }
    });
  });
}

function buildAvailabilityLabel() {
  const start = state.regHoursActive ? state.regStartTime : '';
  const end = state.regHoursActive ? state.regEndTime : '';
  return formatWorkerAvailability(state.regScheduleMode, state.regDays, start, end);
}

function updateRegisterScheduleSummaryOnly() {
  const summaryEl = document.getElementById('reg-schedule-summary');
  const clearBtn = document.getElementById('reg-schedule-clear');
  const cardStart = document.getElementById('reg-wheel-card-start');
  const cardEnd = document.getElementById('reg-wheel-card-end');

  if (cardStart) cardStart.classList.toggle('is-idle', !state.regHoursActive);
  if (cardEnd) cardEnd.classList.toggle('is-idle', !state.regHoursActive);

  const summary = buildAvailabilityLabel();
  if (summaryEl) {
    if (summary) {
      summaryEl.textContent = `Horario seleccionado: ${summary}`;
      summaryEl.classList.remove('hidden');
    } else {
      summaryEl.textContent = '';
      summaryEl.classList.add('hidden');
    }
  }
  if (clearBtn) {
    const showClear = Boolean(summary);
    clearBtn.classList.toggle('hidden', !showClear);
    clearBtn.classList.toggle('inline-flex', showClear);
  }
}

function initRegisterScheduleControls() {
  bindTimeWheels();
  renderRegisterScheduleUI();
}

function renderRegisterScheduleUI(animateWheels = false) {
  const btn247 = document.getElementById('reg-mode-24-7');
  const btnAppt = document.getElementById('reg-mode-appointment');
  const daysWrap = document.getElementById('reg-days-wrap');
  const daysTitle = document.getElementById('reg-days-title');
  const daysPicker = document.getElementById('reg-days-picker');
  const hoursWrap = document.getElementById('reg-hours-wrap');

  const is247 = state.regScheduleMode === '24_7';
  const isAppt = state.regScheduleMode === 'appointment';

  const activePillClass = 'py-2.5 px-2.5 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap border transition flex items-center justify-center gap-1.5 bg-brand-primary dark:bg-brand-d-cta border-transparent text-white shadow-sm';
  const inactivePillClass = 'py-2.5 px-2.5 rounded-xl text-[11px] sm:text-xs font-semibold whitespace-nowrap border transition flex items-center justify-center gap-1.5 bg-white dark:bg-brand-d-surface border-purple-200/80 dark:border-brand-d-border text-brand-dark dark:text-brand-d-text hover:bg-brand-accent/40 dark:hover:bg-brand-d-accent/50';

  if (btn247) btn247.className = is247 ? activePillClass : inactivePillClass;
  if (btnAppt) btnAppt.className = isAppt ? activePillClass : inactivePillClass;

  if (daysWrap) daysWrap.classList.toggle('hidden', is247);
  if (hoursWrap) hoursWrap.classList.toggle('hidden', is247 || isAppt);
  if (daysTitle) {
    daysTitle.textContent = isAppt ? 'Días para citas (opcional)' : 'Días disponibles';
  }

  if (daysPicker) {
    daysPicker.innerHTML = WEEK_DAYS.map(d => {
      const selected = state.regDays.includes(d.idx);
      return `
        <button type="button" onclick="toggleRegisterDay(${d.idx})" aria-label="${d.short}" aria-pressed="${selected}"
          class="h-9 rounded-full text-xs font-bold border transition active:scale-95 ${selected
            ? 'bg-brand-primary dark:bg-brand-d-cta text-white border-transparent shadow-sm'
            : 'bg-white dark:bg-brand-d-surface text-brand-dark/80 dark:text-brand-d-muted border-purple-200/80 dark:border-brand-d-border hover:bg-brand-accent/50 dark:hover:bg-brand-d-accent/50'
          }">
          ${d.pill}
        </button>
      `;
    }).join('');
  }

  renderTimeWheelVisual('start', animateWheels);
  renderTimeWheelVisual('end', animateWheels);
  updateRegisterScheduleSummaryOnly();
}

function toggleRegisterScheduleMode(mode) {
  state.regScheduleMode = state.regScheduleMode === mode ? 'custom' : mode;
  renderRegisterScheduleUI();
}

function toggleRegisterDay(dayIdx) {
  if (state.regScheduleMode === '24_7') {
    state.regScheduleMode = 'custom';
  }
  const pos = state.regDays.indexOf(dayIdx);
  if (pos > -1) {
    state.regDays.splice(pos, 1);
  } else {
    state.regDays.push(dayIdx);
    state.regDays.sort((a, b) => a - b);
  }
  if (state.regScheduleMode === 'custom' && state.regDays.length > 0) {
    state.regHoursActive = true;
  }
  renderRegisterScheduleUI();
}

function applyRegisterDaysPreset(preset) {
  if (state.regScheduleMode === '24_7') {
    state.regScheduleMode = 'custom';
  }
  if (preset === 'lv') state.regDays = [0, 1, 2, 3, 4];
  else if (preset === 'ls') state.regDays = [0, 1, 2, 3, 4, 5];
  else if (preset === 'all') state.regDays = [0, 1, 2, 3, 4, 5, 6];
  if (state.regScheduleMode === 'custom') {
    state.regHoursActive = true;
  }
  renderRegisterScheduleUI();
}

function clearRegisterSchedule() {
  state.regScheduleMode = 'custom';
  state.regDays = [];
  state.regHoursActive = false;
  state.regStartTime = DEFAULT_START_TIME;
  state.regEndTime = DEFAULT_END_TIME;
  renderRegisterScheduleUI(true);
}

function renderRegisterRadiusControls() {
  const slider = document.getElementById('reg-radius-slider');
  const valueEl = document.getElementById('reg-radius-value');
  const presetsEl = document.getElementById('reg-radius-presets');
  const controlsWrap = document.getElementById('reg-radius-controls-wrap');
  const noTravelBtn = document.getElementById('reg-no-travel-btn');

  if (slider) slider.value = String(state.regRadiusKm);
  if (valueEl) {
    valueEl.textContent = state.regNoTravel ? 'Sin desplazamiento' : `${state.regRadiusKm} km`;
  }
  if (controlsWrap) {
    controlsWrap.classList.toggle('hidden', state.regNoTravel);
  }
  if (noTravelBtn) {
    const activeCls = 'w-full py-2.5 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 bg-brand-primary dark:bg-brand-d-cta border-transparent text-white shadow-sm active:scale-[0.99]';
    const inactiveCls = 'w-full py-2.5 px-3 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 bg-white dark:bg-brand-d-surface border-purple-200/80 dark:border-brand-d-border text-brand-dark dark:text-brand-d-text hover:bg-brand-accent/40 dark:hover:bg-brand-d-accent/50 active:scale-[0.99]';
    noTravelBtn.className = state.regNoTravel ? activeCls : inactiveCls;
    noTravelBtn.setAttribute('aria-pressed', String(state.regNoTravel));
  }

  if (presetsEl) {
    presetsEl.innerHTML = RADIUS_PRESETS_KM.map(km => {
      const active = !state.regNoTravel && state.regRadiusKm === km;
      return `
        <button type="button" onclick="setRegisterRadius(${km})"
          class="flex-1 py-1 rounded-full text-[11px] font-bold border transition ${active
            ? 'bg-brand-primary dark:bg-brand-d-cta text-white border-transparent shadow-sm'
            : 'bg-white dark:bg-brand-d-surface text-brand-dark/75 dark:text-brand-d-muted border-purple-200/80 dark:border-brand-d-border hover:bg-brand-accent/50 dark:hover:bg-brand-d-accent/50'
          }">
          ${km} km
        </button>
      `;
    }).join('');
  }
}

function toggleRegisterNoTravel() {
  state.regNoTravel = !state.regNoTravel;
  renderRegisterRadiusControls();
  updateRegisterMapCircle(true);
  updateRegisterLocationReadout();
}

function setRegisterRadius(val) {
  const km = Math.max(1, Math.min(30, parseInt(val, 10) || 5));
  state.regNoTravel = false;
  state.regRadiusKm = km;
  renderRegisterRadiusControls();
  updateRegisterMapCircle(true);
  updateRegisterLocationReadout();
}

function updateRegisterMapCircle(fitView = false) {
  if (!registerMap || typeof window.L === 'undefined') return;
  if (typeof state.regLat !== 'number' || typeof state.regLng !== 'number') return;

  if (state.regNoTravel) {
    if (registerCircle) {
      registerMap.removeLayer(registerCircle);
      registerCircle = null;
    }
    if (fitView) {
      registerMap.setView([state.regLat, state.regLng], 15);
    }
    return;
  }

  const radiusMeters = state.regRadiusKm * 1000;
  if (!registerCircle) {
    registerCircle = L.circle([state.regLat, state.regLng], {
      radius: radiusMeters,
      color: '#65558F',
      fillColor: '#7C69B3',
      fillOpacity: 0.22,
      weight: 2
    }).addTo(registerMap);
  } else {
    registerCircle.setLatLng([state.regLat, state.regLng]);
    registerCircle.setRadius(radiusMeters);
  }

  if (fitView) {
    registerMap.fitBounds(registerCircle.getBounds(), { padding: [18, 18], maxZoom: 15 });
  }
}

function updateRegisterLocationReadout() {
  const labelEl = document.getElementById('reg-location-label');
  if (!labelEl) return;
  if (typeof state.regLat !== 'number' || typeof state.regLng !== 'number') {
    labelEl.textContent = state.regNoTravel
      ? 'Atiendes solo en tu ubicación (puedes marcarla en el mapa)'
      : 'Toca el mapa para marcar tu ubicación de trabajo';
    return;
  }
  const base = state.regZoneLabel ? `Zona: ${state.regZoneLabel}` : 'Ubicación marcada en el mapa';
  labelEl.textContent = state.regNoTravel
    ? `${base} · Sin desplazamiento`
    : `${base} · Radio ${state.regRadiusKm} km`;
}

function closeRegisterModal() {
  document.getElementById('register-modal').classList.add('hidden');
}

const MAX_TRADES_PER_WORKER = 10;

function getSelectedRegisterTrades() {
  const list = [...state.regSelectedTrades];
  const customClean = state.regCustomTradeText.trim().replace(/\s{2,}/g, ' ');
  if (state.regCustomTradeEnabled && customClean.length >= 2) {
    const customId = slugify(customClean);
    if (!list.some(t => t.id === customId) && list.length < MAX_TRADES_PER_WORKER) {
      list.push({ id: customId, label: customClean, isCustom: true });
    }
  }
  return list;
}

function getExtraSelectedCount() {
  const primaryIds = new Set(CATEGORIES.map(c => c.id));
  const extraCount = state.regSelectedTrades.filter(t => !primaryIds.has(t.id)).length;
  const hasCustom = state.regCustomTradeEnabled && state.regCustomTradeText.trim().length >= 2 ? 1 : 0;
  return extraCount + hasCustom;
}

function renderRegisterTradePicker() {
  const picker = document.getElementById('reg-trade-picker');
  const labelEl = document.getElementById('reg-selected-trade-label');
  const extraPanel = document.getElementById('reg-extra-trades');
  const extraChips = document.getElementById('reg-extra-trade-chips');
  const customWrap = document.getElementById('reg-custom-trade-wrap');
  const selectedChipsWrap = document.getElementById('reg-selected-trades-chips');
  if (!picker) return;

  const selectedIds = new Set(state.regSelectedTrades.map(t => t.id));
  const extraSelectedCount = getExtraSelectedCount();
  const addActive = state.regShowExtraTrades || extraSelectedCount > 0;

  picker.innerHTML = `
    ${CATEGORIES.map(cat => {
    const active = selectedIds.has(cat.id);
    return `
        <button type="button" onclick="toggleRegisterTrade('${cat.id}', '${escapeHtml(cat.label)}')" aria-pressed="${active}"
          class="flex flex-col items-center gap-2.5 focus:outline-none group">
          <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-brand-primary dark:bg-brand-d-cta flex items-center justify-center shadow-sm transition-all duration-150 ${active ? 'trade-choice-active' : 'opacity-80 group-hover:opacity-100'}">
            ${cat.icon}
          </div>
          <span class="text-[10px] font-semibold text-center leading-tight ${active ? 'text-brand-primary dark:text-brand-d-primary' : 'text-brand-dark/70 dark:text-brand-d-muted'}">
            ${cat.label}
          </span>
        </button>
      `;
  }).join('')}

    <!-- Círculo: + Agregar más oficios -->
    <button type="button" onclick="toggleExtraTradesPanel()" aria-expanded="${state.regShowExtraTrades}"
      class="flex flex-col items-center gap-2.5 focus:outline-none group">
      <div class="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-dashed border-brand-primary dark:border-brand-d-primary bg-brand-surface/80 dark:bg-brand-d-elevated text-brand-primary dark:text-brand-d-primary flex items-center justify-center transition-all duration-150 ${addActive ? 'trade-choice-active' : 'hover:bg-brand-accent/60 dark:hover:bg-brand-d-accent/60'}">
        <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
          <path d="M12 5v14M5 12h14"/>
        </svg>
        ${extraSelectedCount > 0 ? `
          <span class="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-primary dark:bg-brand-d-primary text-white dark:text-brand-d-bg text-[10px] font-extrabold flex items-center justify-center shadow">
            +${extraSelectedCount}
          </span>
        ` : ''}
      </div>
      <span class="text-[10px] font-semibold text-center leading-tight ${addActive ? 'text-brand-primary dark:text-brand-d-primary' : 'text-brand-dark/70 dark:text-brand-d-muted'}">
        Agregar
      </span>
    </button>
  `;

  if (extraPanel) {
    extraPanel.classList.toggle('hidden', !state.regShowExtraTrades);
  }
  if (customWrap) {
    customWrap.classList.toggle('hidden', !state.regCustomTradeEnabled);
  }

  if (extraChips && state.regShowExtraTrades) {
    extraChips.innerHTML = EXTRA_TRADES.map(item => {
      const selected = item.id === 'otro' ? state.regCustomTradeEnabled : selectedIds.has(item.id);
      return `
        <button type="button" onclick="toggleExtraTrade('${item.id}', '${escapeHtml(item.label)}')"
          class="px-3 py-1.5 rounded-full text-xs font-semibold border transition ${selected
          ? 'bg-brand-primary dark:bg-brand-d-cta text-white border-transparent shadow-sm'
          : 'bg-white dark:bg-brand-d-surface text-brand-dark dark:text-brand-d-text border-purple-200 dark:border-brand-d-border hover:bg-brand-accent/50 dark:hover:bg-brand-d-accent/50'
        }">
          ${escapeHtml(item.label)}
        </button>
      `;
    }).join('');
  }

  const allSelected = getSelectedRegisterTrades();
  if (labelEl) {
    if (allSelected.length === 0) {
      labelEl.textContent = '';
    } else if (allSelected.length === 1) {
      labelEl.textContent = allSelected[0].label;
    } else {
      labelEl.textContent = `${allSelected.length} seleccionados`;
    }
  }

  if (selectedChipsWrap) {
    const showChips = allSelected.length > 1 || extraSelectedCount > 0;
    selectedChipsWrap.classList.toggle('hidden', !showChips);
    selectedChipsWrap.classList.toggle('flex', showChips);
    if (showChips) {
      selectedChipsWrap.innerHTML = allSelected.map(item => `
        <button type="button" onclick="removeRegisterTrade('${escapeHtml(item.id)}', ${Boolean(item.isCustom)})"
          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-accent/80 dark:bg-brand-d-accent border border-purple-200/80 dark:border-brand-d-primary/25 text-[11px] font-bold text-brand-primary dark:text-brand-d-primary hover:opacity-85 active:scale-95 transition">
          <span>${escapeHtml(item.label)}</span>
          <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      `).join('');
    } else {
      selectedChipsWrap.innerHTML = '';
    }
  }
}

function toggleRegisterTrade(catId, label) {
  const idx = state.regSelectedTrades.findIndex(t => t.id === catId);
  if (idx > -1) {
    state.regSelectedTrades.splice(idx, 1);
  } else {
    const currentTotal = state.regSelectedTrades.length + (state.regCustomTradeEnabled && state.regCustomTradeText.trim().length >= 2 ? 1 : 0);
    if (currentTotal >= MAX_TRADES_PER_WORKER) {
      showToast(`Puedes elegir hasta ${MAX_TRADES_PER_WORKER} oficios`);
      return;
    }
    state.regSelectedTrades.push({ id: catId, label });
  }
  renderRegisterTradePicker();
}

function toggleExtraTradesPanel() {
  state.regShowExtraTrades = !state.regShowExtraTrades;
  renderRegisterTradePicker();
}

function toggleExtraTrade(tradeId, label) {
  if (tradeId === 'otro') {
    if (!state.regCustomTradeEnabled && state.regSelectedTrades.length >= MAX_TRADES_PER_WORKER) {
      showToast(`Puedes elegir hasta ${MAX_TRADES_PER_WORKER} oficios`);
      return;
    }
    state.regCustomTradeEnabled = !state.regCustomTradeEnabled;
    if (!state.regCustomTradeEnabled) {
      state.regCustomTradeText = '';
      const customInput = document.getElementById('reg-custom-trade');
      if (customInput) customInput.value = '';
    } else {
      setTimeout(() => document.getElementById('reg-custom-trade')?.focus(), 50);
    }
    renderRegisterTradePicker();
    return;
  }

  toggleRegisterTrade(tradeId, label);
}

function removeRegisterTrade(tradeId, isCustom = false) {
  if (isCustom) {
    state.regCustomTradeEnabled = false;
    state.regCustomTradeText = '';
    const customInput = document.getElementById('reg-custom-trade');
    if (customInput) customInput.value = '';
  } else {
    state.regSelectedTrades = state.regSelectedTrades.filter(t => t.id !== tradeId);
  }
  renderRegisterTradePicker();
}

function updateCustomTradeLabel(val) {
  state.regCustomTradeText = String(val || '');
  renderRegisterTradePicker();
}

function previewProfilePhoto(e) {
  const input = e.target;
  const file = input?.files?.[0];
  const img = document.getElementById('reg-photo-preview');
  const placeholder = document.getElementById('reg-photo-placeholder');
  const placeholderText = document.getElementById('reg-photo-placeholder-text');
  const badge = document.getElementById('reg-photo-badge');
  if (!img) return;
  if (!file) {
    img.classList.add('hidden');
    img.src = '';
    placeholder?.classList.remove('hidden');
    if (placeholderText) placeholderText.textContent = 'Foto de perfil';
    badge?.classList.add('hidden');
    return;
  }

  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif', 'avif', 'gif'];
  const isImageMime = file.type && file.type.startsWith('image/');
  if (!isImageMime && !allowedExts.includes(ext)) {
    showToast('Selecciona una imagen válida (JPG, PNG, WebP, HEIC, AVIF)');
    input.value = '';
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    showToast('La foto debe pesar máximo 10 MB');
    input.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    img.onerror = () => {
      // Algunos navegadores de escritorio no previsualizan HEIC nativamente, pero sí se sube correctamente
      img.classList.add('hidden');
      placeholder?.classList.remove('hidden');
      if (placeholderText) placeholderText.textContent = 'Foto lista';
      badge?.classList.remove('hidden');
    };
    img.onload = () => {
      img.classList.remove('hidden');
      placeholder?.classList.add('hidden');
      badge?.classList.remove('hidden');
    };
    img.src = reader.result;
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

async function setRegisterLocation(lat, lng, presetZoneLabel = '') {
  state.regLat = Number(lat.toFixed(6));
  state.regLng = Number(lng.toFixed(6));

  if (registerMap && typeof window.L !== 'undefined') {
    if (!registerMarker) {
      registerMarker = L.marker([state.regLat, state.regLng], { draggable: true }).addTo(registerMap);
      registerMarker.on('drag', ev => {
        const pos = ev.target.getLatLng();
        if (registerCircle) registerCircle.setLatLng([pos.lat, pos.lng]);
      });
      registerMarker.on('dragend', ev => {
        const pos = ev.target.getLatLng();
        setRegisterLocation(pos.lat, pos.lng);
      });
    } else {
      registerMarker.setLatLng([state.regLat, state.regLng]);
    }
    updateRegisterMapCircle(true);
  }

  const labelEl = document.getElementById('reg-location-label');
  const clearBtn = document.getElementById('reg-location-clear');
  if (clearBtn) {
    clearBtn.classList.remove('hidden');
    clearBtn.classList.add('inline-flex');
  }

  if (presetZoneLabel) {
    state.regZoneLabel = presetZoneLabel;
    syncRegisterAddressInput(presetZoneLabel);
    updateRegisterLocationReadout();
    return;
  }

  if (labelEl) labelEl.textContent = `Ubicación marcada · Radio ${state.regRadiusKm} km...`;

  // Geocodificación inversa opcional (OpenStreetMap Nominatim) para obtener nombre de colonia/ciudad
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${state.regLat}&lon=${state.regLng}&accept-language=es`
    );
    if (res.ok) {
      const data = await res.json();
      const addr = data.address || {};
      maybeSyncPhoneCountryFromMap(addr.country_code);
      const parts = [
        addr.neighbourhood || addr.suburb || addr.quarter || addr.village || addr.road,
        addr.city || addr.town || addr.municipality || addr.state
      ].filter(Boolean);
      state.regZoneLabel = parts.slice(0, 2).join(', ') || 'Ubicación en mapa';
      syncRegisterAddressInput(state.regZoneLabel);
      updateRegisterLocationReadout();
      return;
    }
  } catch {
    // Si Nominatim no responde, guardamos coordenadas igualmente
  }

  state.regZoneLabel = 'Ubicación marcada en mapa';
  updateRegisterLocationReadout();
}

let addressSearchTimer = null;
let addressSearchSeq = 0;
let lastAddressSuggestions = [];

function syncRegisterAddressInput(value) {
  const input = document.getElementById('reg-address-input');
  const clearInputBtn = document.getElementById('reg-address-clear-input');
  if (input) input.value = value || '';
  if (clearInputBtn) clearInputBtn.classList.toggle('hidden', !String(value || '').trim());
}

function hideRegisterAddressResults() {
  const box = document.getElementById('reg-address-results');
  if (box) {
    box.classList.add('hidden');
    box.innerHTML = '';
  }
}

function clearRegisterAddressInput() {
  syncRegisterAddressInput('');
  hideRegisterAddressResults();
  document.getElementById('reg-address-input')?.focus();
}

function onRegisterAddressInput(val) {
  const trimmed = String(val || '').trim();
  const clearInputBtn = document.getElementById('reg-address-clear-input');
  if (clearInputBtn) clearInputBtn.classList.toggle('hidden', !trimmed);

  clearTimeout(addressSearchTimer);
  if (trimmed.length < 3) {
    hideRegisterAddressResults();
    return;
  }

  addressSearchTimer = setTimeout(() => {
    searchRegisterAddress(true);
  }, 450);
}

function formatNominatimSuggestion(item) {
  const addr = item.address || {};
  const primary = [
    addr.road ? `${addr.road}${addr.house_number ? ' ' + addr.house_number : ''}` : '',
    addr.neighbourhood || addr.suburb || addr.quarter || addr.village || addr.hamlet
  ].filter(Boolean);
  const locality = addr.city || addr.town || addr.municipality || addr.state || '';
  const shortParts = [];
  if (primary.length > 0) shortParts.push(primary[0]);
  if (locality && (!primary[0] || !primary[0].toLowerCase().includes(locality.toLowerCase()))) {
    shortParts.push(locality);
  }
  const shortLabel = shortParts.join(', ') || (item.display_name || '').split(',').slice(0, 2).join(', ').trim();
  return {
    shortLabel,
    fullLabel: item.display_name || shortLabel,
    countryCode: addr.country_code || '',
    lat: Number(item.lat),
    lng: Number(item.lon)
  };
}

async function queryNominatimAddress(query) {
  const baseUrl = 'https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&accept-language=es';
  const resMx = await fetch(`${baseUrl}&countrycodes=mx&q=${encodeURIComponent(query)}`);
  let data = resMx.ok ? await resMx.json() : [];
  if (!Array.isArray(data) || data.length === 0) {
    const resGlobal = await fetch(`${baseUrl}&q=${encodeURIComponent(query)}`);
    data = resGlobal.ok ? await resGlobal.json() : [];
  }
  return Array.isArray(data) ? data.map(formatNominatimSuggestion).filter(s => Number.isFinite(s.lat) && Number.isFinite(s.lng)) : [];
}

async function searchRegisterAddress(isAuto = false) {
  const input = document.getElementById('reg-address-input');
  const box = document.getElementById('reg-address-results');
  const searchBtn = document.getElementById('reg-address-search-btn');
  const query = (input?.value || '').trim();

  if (query.length < 3) {
    if (!isAuto) showToast('Escribe al menos 3 letras para buscar');
    hideRegisterAddressResults();
    return;
  }

  clearTimeout(addressSearchTimer);
  const seq = ++addressSearchSeq;

  if (searchBtn && !isAuto) {
    searchBtn.disabled = true;
    searchBtn.textContent = '...';
  }
  if (box) {
    box.classList.remove('hidden');
    box.innerHTML = `<div class="px-3.5 py-2.5 text-xs text-brand-dark/65 dark:text-brand-d-muted">Buscando dirección...</div>`;
  }

  try {
    const suggestions = await queryNominatimAddress(query);
    if (seq !== addressSearchSeq) return;

    lastAddressSuggestions = suggestions;

    if (suggestions.length === 0) {
      if (box) {
        box.classList.remove('hidden');
        box.innerHTML = `<div class="px-3.5 py-2.5 text-xs text-brand-dark/65 dark:text-brand-d-muted">No encontramos esa dirección. Intenta agregando tu ciudad o toca el mapa.</div>`;
      }
      return;
    }

    // Si el usuario presionó Buscar / Enter y hay un único resultado, ubicarlo directo
    if (!isAuto && suggestions.length === 1) {
      selectRegisterAddressSuggestion(0);
      return;
    }

    if (box) {
      box.classList.remove('hidden');
      box.innerHTML = suggestions.map((s, idx) => `
        <button type="button" onclick="selectRegisterAddressSuggestion(${idx})"
          class="w-full px-3.5 py-2.5 text-left hover:bg-brand-surface dark:hover:bg-brand-d-elevated active:bg-brand-accent/50 transition flex items-start gap-2.5">
          <svg class="w-4 h-4 text-brand-primary dark:text-brand-d-primary shrink-0 mt-0.5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/>
          </svg>
          <span class="min-w-0 flex-1">
            <span class="block text-xs font-bold text-brand-dark dark:text-brand-d-text truncate">${escapeHtml(s.shortLabel)}</span>
            <span class="block text-[11px] text-brand-dark/60 dark:text-brand-d-muted truncate">${escapeHtml(s.fullLabel)}</span>
          </span>
        </button>
      `).join('');
    }
  } catch {
    if (seq !== addressSearchSeq) return;
    if (box) {
      box.classList.remove('hidden');
      box.innerHTML = `<div class="px-3.5 py-2.5 text-xs text-brand-dark/65 dark:text-brand-d-muted">No se pudo conectar al buscador. Puedes marcar tu ubicación tocando el mapa.</div>`;
    }
  } finally {
    if (searchBtn && !isAuto) {
      searchBtn.disabled = false;
      searchBtn.textContent = 'Buscar';
    }
  }
}

function selectRegisterAddressSuggestion(idx) {
  const chosen = lastAddressSuggestions[idx];
  if (!chosen) return;
  hideRegisterAddressResults();
  maybeSyncPhoneCountryFromMap(chosen.countryCode);
  if (!registerMap) initRegisterMap();
  setRegisterLocation(chosen.lat, chosen.lng, chosen.shortLabel);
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
  if (registerCircle && registerMap) {
    registerMap.removeLayer(registerCircle);
    registerCircle = null;
  }
  syncRegisterAddressInput('');
  hideRegisterAddressResults();
  const clearBtn = document.getElementById('reg-location-clear');
  updateRegisterLocationReadout();
  if (clearBtn) {
    clearBtn.classList.add('hidden');
    clearBtn.classList.remove('inline-flex');
  }
}

async function submitRegisterWorker(e) {
  e.preventDefault();
  const nameInput = document.getElementById('reg-name');
  const nicknameInput = document.getElementById('reg-nickname');
  const whatsappInput = document.getElementById('reg-whatsapp');

  const name = (nameInput?.value || '').trim().replace(/\s{2,}/g, ' ');
  const nickname = (nicknameInput?.value || '').trim().replace(/\s{2,}/g, ' ');
  const phoneCountry = getPhoneCountry(state.regPhoneCountry);
  const localWhatsAppDigits = (whatsappInput?.value || '').replace(/\D/g, '');
  const photoFile = document.getElementById('reg-photo')?.files?.[0] || null;

  if (name.length < 2) {
    showToast('Escribe tu nombre completo (mínimo 2 letras)');
    nameInput?.focus();
    return;
  }

  if (localWhatsAppDigits.length === 0) {
    showToast('Ingresa tu número de WhatsApp');
    whatsappInput?.focus();
    return;
  }
  if (localWhatsAppDigits.length < phoneCountry.minDigits || localWhatsAppDigits.length > phoneCountry.maxDigits) {
    const reqLabel = phoneCountry.minDigits === phoneCountry.maxDigits
      ? `${phoneCountry.maxDigits} dígitos`
      : `${phoneCountry.minDigits} a ${phoneCountry.maxDigits} dígitos`;
    showToast(`Ingresa ${reqLabel} para ${phoneCountry.name} (+${phoneCountry.dial})`);
    whatsappInput?.focus();
    return;
  }
  const whatsapp = `${phoneCountry.dial}${localWhatsAppDigits}`;

  if (state.regCustomTradeEnabled && state.regCustomTradeText.trim().length < 2) {
    showToast('Escribe el nombre de tu oficio (mínimo 2 letras)');
    document.getElementById('reg-custom-trade')?.focus();
    return;
  }

  const chosenTrades = getSelectedRegisterTrades();
  if (chosenTrades.length === 0) {
    showToast('Elige al menos un oficio');
    return;
  }

  const finalCategories = chosenTrades.map(t => t.id);
  const finalCategory = finalCategories[0];
  const finalTrade = formatTradesList(chosenTrades.map(t => t.label));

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

  const availability = buildAvailabilityLabel();
  const hasSchedule = Boolean(availability);
  const scheduleMode = hasSchedule ? state.regScheduleMode : null;
  const availableDays = (state.regScheduleMode !== '24_7' && state.regDays.length > 0)
    ? [...state.regDays]
    : [];
  const workStartTime = (state.regScheduleMode === 'custom' && state.regHoursActive)
    ? state.regStartTime
    : '';
  const workEndTime = (state.regScheduleMode === 'custom' && state.regHoursActive)
    ? state.regEndTime
    : '';
  const hasLocation = typeof state.regLat === 'number' && typeof state.regLng === 'number';
  const typedZone = (document.getElementById('reg-address-input')?.value || '').trim();
  const finalZone = state.regZoneLabel || typedZone || '';

  const newWorker = {
    id: uniqueId,
    name,
    nickname,
    trade: finalTrade,
    zone: finalZone,
    whatsapp,
    scheduleMode,
    availableDays,
    workStartTime,
    workEndTime,
    bio: '',
    photoUrl,
    galleryUrls: [],
    lat: state.regLat,
    lng: state.regLng,
    serviceRadiusKm: state.regNoTravel ? 0 : (hasLocation ? state.regRadiusKm : null),
    category: finalCategory,
    categories: finalCategories,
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

  // Limpiar formulario y estado temporal
  document.getElementById('register-form')?.reset();
  const previewImg = document.getElementById('reg-photo-preview');
  if (previewImg) {
    previewImg.classList.add('hidden');
    previewImg.src = '';
  }
  document.getElementById('reg-photo-placeholder')?.classList.remove('hidden');
  const placeholderText = document.getElementById('reg-photo-placeholder-text');
  if (placeholderText) placeholderText.textContent = 'Foto de perfil';
  document.getElementById('reg-photo-badge')?.classList.add('hidden');
  state.regSelectedTrades = [];
  state.regCustomTradeEnabled = false;
  state.regCustomTradeText = '';
  state.regShowExtraTrades = false;
  state.regRadiusKm = 5;
  state.regNoTravel = false;
  state.regPhoneCountryManual = false;
  document.getElementById('reg-custom-trade-wrap')?.classList.add('hidden');
  renderRegisterTradePicker();
  initRegisterPhoneControls();
  clearRegisterSchedule();
  clearRegisterLocation();
  renderRegisterRadiusControls();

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

async function syncFromSupabase() {
  if (!isSupabaseConfigured()) {
    state.isLoadingCloud = false;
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
    applyRouteFromHash();
  } catch {
    state.isLoadingCloud = false;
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
  bindTimeWheels();
  syncFromSupabase();
});
