// =========================================================================
// CHAM - PERSONAS CONFIABLES · LÓGICA PRINCIPAL, REGISTRO Y MAPA
// =========================================================================

const persisted = loadAppData();
const EXPLORE_PREFS_KEY = 'cham_explore_prefs_v1';

function loadExplorePrefs() {
  try {
    const raw = localStorage.getItem(EXPLORE_PREFS_KEY);
    if (!raw) return { exploreMode: 'list', mapListLayout: 'list' };
    const parsed = JSON.parse(raw);
    return {
      exploreMode: parsed.exploreMode === 'map' ? 'map' : 'list',
      mapListLayout: parsed.mapListLayout === 'grid' ? 'grid' : 'list'
    };
  } catch {
    return { exploreMode: 'list', mapListLayout: 'list' };
  }
}

function saveExplorePrefs() {
  try {
    localStorage.setItem(
      EXPLORE_PREFS_KEY,
      JSON.stringify({
        exploreMode: state.exploreMode,
        mapListLayout: state.mapListLayout
      })
    );
  } catch {
    // Ignorar si almacenamiento local no está disponible
  }
}

const initialExplorePrefs = loadExplorePrefs();

const state = {
  view: 'explore', // 'explore' | 'profile' | 'requests' | 'saved'
  previousView: 'explore',
  exploreMode: initialExplorePrefs.exploreMode, // 'list' | 'map'
  mapListLayout: initialExplorePrefs.mapListLayout, // 'list' | 'grid'
  mapSelectedWorkerId: null,
  exploreMapView: null, // { lat, lng, zoom } para conservar zoom y posición al navegar o filtrar
  exploreListScrollY: 0, // posición vertical en Lista para conservarla al volver del Mapa o de un perfil
  exploreMapSideScrollTop: 0, // posición vertical de la lista lateral en Mapa
  userLat: null,
  userLng: null,
  selectedCategory: null,
  tradesRailScrollLeft: 0,
  searchQuery: '',
  sortBy: 'default', // 'default' | 'rating' | 'nearest' | 'reviews'
  filters: {
    availableNow: false,
    only24_7: false,
    weekends: false,
    homeService: false,
    coversMyZone: false,
    tags: []
  },
  isLocatingForFilter: false,
  filtersPanelOpen: false,
  headerFiltersOpen: false,
  mobileHeaderSearchOpen: false,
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
  regScheduleBlocks: [], // bloques guardados [{ days, start, end }] (máx 3 en total)
  regDays: [], // índices 0 (Lun) .. 6 (Dom) del bloque activo
  regHoursActive: false,
  regStartTime: '09:00',
  regEndTime: '18:30',
  regLat: null,
  regLng: null,
  regZoneLabel: '',
  regRadiusKm: 5,
  regNoTravel: false,
  regPhoneCountry: 'MX',
  regPhoneCountryManual: false,
  regExtraPhones: [] // [{ type: 'negocio'|'casa'|'movil', country: 'MX', digits: '' }]
};

const MAX_EXTRA_PHONES = 3;

const EXTRA_PHONE_TYPES = [
  {
    id: 'negocio',
    label: 'Negocio',
    icon: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9"/><path d="M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0"/><path d="M5 12v8a1 1 0 001 1h12a1 1 0 001-1v-8"/></svg>`
  },
  {
    id: 'casa',
    label: 'Casa',
    icon: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 001 1h12a1 1 0 001-1V9.5"/><path d="M9.5 21v-6.5h5V21"/></svg>`
  },
  {
    id: 'movil',
    label: 'Móvil',
    icon: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`
  }
];

function getExtraPhoneTypeMeta(typeId) {
  return EXTRA_PHONE_TYPES.find(t => t.id === typeId) || EXTRA_PHONE_TYPES[0];
}

function formatInternationalPhoneDisplay(fullDigits) {
  const digits = String(fullDigits || '').replace(/\D/g, '');
  if (!digits) return '';
  const sortedByDialLen = [...PHONE_COUNTRIES].sort((a, b) => b.dial.length - a.dial.length);
  const matched = sortedByDialLen.find(c =>
    digits.startsWith(c.dial)
    && (digits.length - c.dial.length) >= c.minDigits
    && (digits.length - c.dial.length) <= c.maxDigits
  );
  if (matched) {
    const national = formatNationalPhone(digits.slice(matched.dial.length), matched);
    return `+${matched.dial} ${national}`;
  }
  return `+${digits}`;
}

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
let registerTileLayer = null;
let registerMarker = null;
let registerCircle = null;
let profileMap = null;
let profileTileLayer = null;
let profileCircle = null;
let exploreMap = null;
let exploreTileLayer = null;
let exploreMarkersLayer = null;
let exploreCoverageCircle = null;
let exploreUserMarker = null;
let exploreMarkerById = new Map();

function isDarkThemeActive() {
  return document.documentElement.classList.contains('dark');
}

function createThemeTileGroup() {
  if (typeof window.L === 'undefined') return null;
  return L.layerGroup([
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: '&copy; Esri',
      maxNativeZoom: 18,
      maxZoom: 18
    })
  ]);
}

function getMapCircleStyle(isDark = isDarkThemeActive()) {
  return isDark
    ? { color: '#C4B5FD', fillColor: '#A78BFA', fillOpacity: 0.24, weight: 2 }
    : { color: '#65558F', fillColor: '#7C69B3', fillOpacity: 0.22, weight: 2 };
}

function createBrandMapPinIcon() {
  if (typeof window.L === 'undefined') return undefined;
  return L.divIcon({
    className: 'cham-map-pin-icon',
    html: `<svg width="34" height="42" viewBox="0 0 34 42" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 4px 8px rgba(20,18,27,0.38))">
      <path d="M17 2C9.27 2 3 8.27 3 16C3 26.25 17 40 17 40C17 40 31 26.25 31 16C31 8.27 24.73 2 17 2Z" fill="#7C69B3" stroke="#FFFFFF" stroke-width="2.5"/>
      <circle cx="17" cy="15.5" r="5.2" fill="#FFFFFF"/>
    </svg>`,
    iconSize: [34, 42],
    iconAnchor: [17, 40]
  });
}

function applyTileGroupToMap(map, currentGroup) {
  if (!map || typeof window.L === 'undefined') return null;
  if (currentGroup) return currentGroup;
  const nextGroup = createThemeTileGroup();
  if (nextGroup) nextGroup.addTo(map);
  return nextGroup;
}

function refreshActiveMapsTheme() {
  const isDark = isDarkThemeActive();
  const circleStyle = getMapCircleStyle(isDark);

  if (registerCircle) registerCircle.setStyle(circleStyle);
  if (profileCircle) profileCircle.setStyle(circleStyle);
  if (exploreCoverageCircle) exploreCoverageCircle.setStyle(circleStyle);
}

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

  refreshActiveMapsTheme();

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
let isRestoringExploreScroll = false;

function syncUrlHash(replace = false) {
  let targetHash = state.exploreMode === 'map' ? '#mapa' : '#explora';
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
      exploreMode: state.exploreMode,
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
  saveCurrentExploreScroll();
  const hash = decodeURIComponent(window.location.hash || '').replace(/^#/, '');
  if (!hash) {
    state.view = 'explore';
  } else if (hash === 'mapa') {
    state.view = 'explore';
    state.exploreMode = 'map';
    saveExplorePrefs();
  } else if (hash === 'explora') {
    state.view = 'explore';
    state.exploreMode = 'list';
    saveExplorePrefs();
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

function saveCurrentExploreScroll() {
  if (state.view !== 'explore') return;
  if (state.exploreMode === 'list') {
    state.exploreListScrollY = window.scrollY || document.documentElement.scrollTop || 0;
  } else if (state.exploreMode === 'map') {
    const sideScroll = document.querySelector('.cham-map-side-scroll');
    const sidebar = document.querySelector('.cham-map-sidebar');
    if (sideScroll && sideScroll.scrollHeight > sideScroll.clientHeight) {
      state.exploreMapSideScrollTop = sideScroll.scrollTop;
    } else if (sidebar && sidebar.scrollHeight > sidebar.clientHeight) {
      state.exploreMapSideScrollTop = sidebar.scrollTop;
    }
  }
}

function restoreExploreMapSideScroll() {
  if (state.exploreMapSideScrollTop <= 0) return;
  const sideScroll = document.querySelector('.cham-map-side-scroll');
  const sidebar = document.querySelector('.cham-map-sidebar');
  if (sideScroll && sideScroll.scrollHeight > sideScroll.clientHeight) {
    sideScroll.scrollTop = state.exploreMapSideScrollTop;
  } else if (sidebar && sidebar.scrollHeight > sidebar.clientHeight) {
    sidebar.scrollTop = state.exploreMapSideScrollTop;
  }
}

function navigateTo(view, params = {}) {
  saveCurrentExploreScroll();

  if (state.view === 'explore' && view === 'explore' && state.exploreMode === 'list') {
    state.exploreListScrollY = 0;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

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
  profileTileLayer = null;
  profileCircle = null;
}

function destroyExploreMap() {
  if (exploreMap) {
    try {
      exploreMap.remove();
    } catch {
      // Ignorar si ya fue removido
    }
    exploreMap = null;
  }
  exploreTileLayer = null;
  exploreMarkersLayer = null;
  exploreCoverageCircle = null;
  exploreUserMarker = null;
  exploreMarkerById.clear();
}

function render() {
  destroyProfileMap();
  destroyExploreMap();
  if (state.mobileHeaderSearchOpen) {
    closeMobileHeaderSearch(false);
  }
  if (state.headerFiltersOpen) {
    state.headerFiltersOpen = false;
  }

  const main = document.getElementById('main-content');
  const btnBack = document.getElementById('btn-back');

  const showBack = ['profile', 'saved', 'requests'].includes(state.view);
  btnBack.classList.toggle('hidden', !showBack);
  const lockMapViewport = state.view === 'explore' && state.exploreMode === 'map';
  document.documentElement.classList.toggle('cham-map-locked', lockMapViewport);
  syncHeaderExploreCapsule();

  updateBadgesAndNav();

  if (state.view === 'explore') {
    document.title = BASE_TITLE;
    main.innerHTML = renderExploreView();
    const rail = document.getElementById('trades-rail');
    if (rail) {
      if (state.tradesRailScrollLeft > 0) {
        rail.scrollLeft = state.tradesRailScrollLeft;
      }
      syncTradesRailOverflow(rail);
    }
    if (state.exploreMode === 'map') {
      requestAnimationFrame(() => {
        initExploreMap();
        restoreExploreMapSideScroll();
      });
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

  if (state.view === 'explore' && state.exploreMode === 'list') {
    const targetY = Math.max(0, state.exploreListScrollY || 0);
    isRestoringExploreScroll = true;
    window.scrollTo(0, targetY);
    requestAnimationFrame(() => {
      if (state.view === 'explore' && state.exploreMode === 'list') {
        window.scrollTo(0, targetY);
      }
      isRestoringExploreScroll = false;
      updateHeaderScrollState();
    });
  } else {
    isRestoringExploreScroll = false;
    window.scrollTo(0, 0);
  }
  updateHeaderScrollState();
  syncFilterButtonBadges();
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

  // Mostrar navegación de escritorio y secciones privadas del menú lateral únicamente con sesión iniciada
  const desktopNav = document.getElementById('desktop-nav');
  if (desktopNav) {
    desktopNav.classList.toggle('lg:flex', Boolean(state.currentUser));
  }
  const drawerAuthSection = document.getElementById('drawer-auth-section');
  if (drawerAuthSection) {
    drawerAuthSection.classList.toggle('hidden', !state.currentUser);
    drawerAuthSection.classList.toggle('flex', Boolean(state.currentUser));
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

function toggleCategory(catId) {
  state.selectedCategory = state.selectedCategory === catId ? null : catId;

  // Actualización directa sin reconstruir el carrusel (conserva la posición exacta en móvil y anima el aro)
  const rail = document.getElementById('trades-rail');
  const grid = document.getElementById('workers-grid-container');
  const mapActive = state.exploreMode === 'map' && Boolean(document.getElementById('explore-map'));

  if (state.view === 'explore' && rail && (grid || mapActive)) {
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
    if (mapActive) {
      state.exploreListScrollY = 0;
      state.exploreMapSideScrollTop = 0;
      syncExploreMapMarkers(false);
    } else if (grid) {
      grid.innerHTML = renderWorkersGridHTML(true);
    }
    return;
  }

  render();
}

function setSortBy(sortMode) {
  state.sortBy = sortMode;
  render();
}

function handleSearchInput(value, animate = false, source = 'main') {
  state.searchQuery = value;
  const container = document.getElementById('workers-grid-container');
  const mainInput = document.getElementById('explore-search-input');
  const headerInput = document.getElementById('header-desktop-search-input');
  const mobileHeaderInput = document.getElementById('header-mobile-search-input');
  const clearBtn = document.getElementById('search-clear-btn');
  const headerClearBtn = document.getElementById('header-search-clear-btn');
  const mobileClearBtn = document.getElementById('header-mobile-search-clear-btn');

  if (source !== 'main' && mainInput && mainInput.value !== value) {
    mainInput.value = value;
  }
  if (source !== 'header' && headerInput && headerInput.value !== value) {
    headerInput.value = value;
  }
  if (source !== 'mobileHeader' && mobileHeaderInput && mobileHeaderInput.value !== value) {
    mobileHeaderInput.value = value;
  }

  const isEmpty = !value.trim();
  if (clearBtn) clearBtn.classList.toggle('hidden', isEmpty);
  if (headerClearBtn) headerClearBtn.classList.toggle('hidden', isEmpty);
  if (mobileClearBtn) mobileClearBtn.classList.toggle('hidden', isEmpty);

  if (state.exploreMode === 'map' && document.getElementById('explore-map')) {
    state.exploreListScrollY = 0;
    state.exploreMapSideScrollTop = 0;
    syncExploreMapMarkers(false);
    return;
  }
  if (container) {
    container.innerHTML = renderWorkersGridHTML(animate);
  }
  syncHeaderDesktopSearch();
}

function clearSearch(source = 'main') {
  state.searchQuery = '';
  const mainInput = document.getElementById('explore-search-input');
  const headerInput = document.getElementById('header-desktop-search-input');
  const mobileHeaderInput = document.getElementById('header-mobile-search-input');
  if (mainInput) mainInput.value = '';
  if (headerInput) headerInput.value = '';
  if (mobileHeaderInput) mobileHeaderInput.value = '';

  const targetInput = source === 'header'
    ? headerInput
    : (source === 'mobileHeader' ? mobileHeaderInput : mainInput);
  if (targetInput) targetInput.focus();

  handleSearchInput('', true, source);
}

function openMobileHeaderSearch() {
  state.mobileHeaderSearchOpen = true;
  syncHeaderDesktopSearch();
  const input = document.getElementById('header-mobile-search-input');
  if (input) {
    input.value = state.searchQuery;
    input.focus();
    const len = input.value.length;
    try {
      input.setSelectionRange(len, len);
    } catch {
      // Ignorar si no soporta selección
    }
  }
}

function closeMobileHeaderSearch(blurInput = true) {
  state.mobileHeaderSearchOpen = false;
  state.headerFiltersOpen = false;
  const input = document.getElementById('header-mobile-search-input');
  if (blurInput && input && document.activeElement === input) {
    input.blur();
  }
  syncHeaderDesktopSearch();
  syncHeaderInlineFilters();
}

function handleMobileHeaderSearchKeydown(e) {
  if (e.key === 'Escape') {
    if (state.searchQuery) {
      clearSearch('mobileHeader');
    } else {
      closeMobileHeaderSearch();
    }
  } else if (e.key === 'Enter') {
    e.preventDefault();
    e.target.blur();
    const grid = document.getElementById('workers-grid-container');
    const header = document.getElementById('app-header');
    if (grid && header) {
      const top = grid.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 16;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }
}

function handleHeaderSearchKeydown(e) {
  if (e.key === 'Escape') {
    if (state.searchQuery) {
      clearSearch('header');
    } else {
      e.target.blur();
    }
  } else if (e.key === 'Enter') {
    e.preventDefault();
    const grid = document.getElementById('workers-grid-container');
    const header = document.getElementById('app-header');
    if (grid && header) {
      const top = grid.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 16;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }
}

function syncHeaderDesktopSearch() {
  const wrap = document.getElementById('header-desktop-search');
  const headerInput = document.getElementById('header-desktop-search-input');
  const headerClear = document.getElementById('header-search-clear-btn');
  const headerFilterBtn = document.getElementById('header-desktop-filter-btn');

  const mobileTrigger = document.getElementById('header-mobile-search-trigger');
  const mobileDot = document.getElementById('header-mobile-search-dot');
  const mobileBar = document.getElementById('header-mobile-search-bar');
  const mobileInput = document.getElementById('header-mobile-search-input');
  const mobileClear = document.getElementById('header-mobile-search-clear-btn');
  const mobileFilterBtn = document.getElementById('header-mobile-filter-btn');
  const mobileCloseBtn = document.getElementById('header-mobile-search-close');
  const mainRow = document.getElementById('header-main-row');

  const hasQuery = Boolean(state.searchQuery.trim());
  if (headerInput && headerInput.value !== state.searchQuery) {
    headerInput.value = state.searchQuery;
  }
  if (headerClear) headerClear.classList.toggle('hidden', !hasQuery);
  if (mobileInput && mobileInput.value !== state.searchQuery) {
    mobileInput.value = state.searchQuery;
  }
  if (mobileClear) mobileClear.classList.toggle('hidden', !hasQuery);
  if (mobileDot) mobileDot.classList.toggle('hidden', !hasQuery);

  const isExploreList = state.view === 'explore' && state.exploreMode === 'list';
  const isDesktop = window.innerWidth >= 1024;
  const header = document.getElementById('app-header');
  const mainSearch = document.getElementById('explore-search-input');

  let scrolledPastMain = false;
  if (isExploreList && header && mainSearch) {
    const headerBottom = header.getBoundingClientRect().bottom;
    const mainSearchBottom = mainSearch.getBoundingClientRect().bottom;
    scrolledPastMain = mainSearchBottom <= headerBottom + 6;
  }

  // Escritorio (>= 1024px)
  if (wrap) {
    if (!isExploreList || !isDesktop) {
      wrap.classList.remove('is-visible');
      wrap.setAttribute('aria-hidden', 'true');
      if (headerInput) headerInput.tabIndex = -1;
      if (headerFilterBtn) headerFilterBtn.tabIndex = -1;
    } else {
      const isFocused = Boolean(headerInput && document.activeElement === headerInput);
      const shouldShow = scrolledPastMain || isFocused;
      wrap.classList.toggle('is-visible', shouldShow);
      wrap.setAttribute('aria-hidden', shouldShow ? 'false' : 'true');
      if (headerInput) headerInput.tabIndex = shouldShow ? 0 : -1;
      if (headerFilterBtn) headerFilterBtn.tabIndex = shouldShow ? 0 : -1;
    }
  }

  // Móvil / Tablet (< 1024px): lupa izquierda al bajar -> barra desplegable en encabezado
  if (mobileTrigger) {
    // Ocultar del flujo fuera de Explora para no desplazar el botón Volver en perfiles
    mobileTrigger.classList.toggle('hidden', !isExploreList);
    mobileTrigger.classList.toggle('flex', isExploreList);
  }

  const isMobileFocused = Boolean(mobileInput && document.activeElement === mobileInput);
  if ((!isExploreList || isDesktop) && state.mobileHeaderSearchOpen) {
    state.mobileHeaderSearchOpen = false;
  } else if (state.mobileHeaderSearchOpen && !scrolledPastMain && !isMobileFocused && !hasQuery) {
    state.mobileHeaderSearchOpen = false;
  }

  const showMobileBar = isExploreList && !isDesktop && state.mobileHeaderSearchOpen;
  const showMobileTrigger = isExploreList && !isDesktop && scrolledPastMain && !showMobileBar;

  if (mobileTrigger) {
    mobileTrigger.classList.toggle('is-visible', showMobileTrigger);
    mobileTrigger.tabIndex = showMobileTrigger ? 0 : -1;
  }
  if (mobileBar) {
    mobileBar.classList.toggle('is-open', showMobileBar);
    mobileBar.setAttribute('aria-hidden', showMobileBar ? 'false' : 'true');
  }
  if (mobileInput) mobileInput.tabIndex = showMobileBar ? 0 : -1;
  if (mobileFilterBtn) mobileFilterBtn.tabIndex = showMobileBar ? 0 : -1;
  if (mobileCloseBtn) mobileCloseBtn.tabIndex = showMobileBar ? 0 : -1;
  if (mainRow) {
    mainRow.classList.toggle('opacity-0', showMobileBar);
    mainRow.classList.toggle('pointer-events-none', showMobileBar);
  }

  // Cerrar bandeja de filtros del header si ya no está visible el buscador superior
  const headerSearchVisible = isExploreList && (
    (isDesktop && Boolean(wrap && wrap.classList.contains('is-visible')))
    || (!isDesktop && showMobileBar)
  );
  if (state.headerFiltersOpen && !headerSearchVisible) {
    state.headerFiltersOpen = false;
  }
  syncHeaderInlineFilters();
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

function parseTimeToMinutes(timeStr) {
  if (typeof timeStr !== 'string') return null;
  const m = timeStr.trim().match(/^(\d{1,2}):(\d{2})/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (!Number.isInteger(h) || !Number.isInteger(min) || h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

function isTimeInBlock(nowMins, startStr, endStr) {
  const start = parseTimeToMinutes(startStr);
  const end = parseTimeToMinutes(endStr);
  if (start === null && end === null) return true;
  if (start !== null && end !== null) {
    if (start === end) return true;
    if (end > start) return nowMins >= start && nowMins < end;
    return nowMins >= start || nowMins < end;
  }
  if (start !== null) return nowMins >= start;
  return nowMins < end;
}

function isWorkerAvailableNow(worker, now = new Date()) {
  if (!worker) return false;
  if (worker.scheduleMode === '24_7') return true;
  if (worker.scheduleMode === 'appointment') return false;

  const chamDay = (now.getDay() + 6) % 7; // 0 = Lun .. 5 = Sáb, 6 = Dom
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const blocks = normalizeScheduleBlocks(worker.scheduleBlocks);

  if (blocks.length > 0) {
    return blocks.some(block => {
      const dayMatch = block.days.length === 0 || block.days.includes(chamDay);
      return dayMatch && isTimeInBlock(nowMins, block.start, block.end);
    });
  }

  const days = Array.isArray(worker.availableDays) ? worker.availableDays : [];
  if (days.length === 0 && !worker.workStartTime && !worker.workEndTime) return false;
  const dayMatch = days.length === 0 || days.includes(chamDay);
  return dayMatch && isTimeInBlock(nowMins, worker.workStartTime, worker.workEndTime);
}

function isWorkerAvailableWeekends(worker) {
  if (!worker) return false;
  if (worker.scheduleMode === '24_7') return true;
  const blocks = normalizeScheduleBlocks(worker.scheduleBlocks);
  if (blocks.length > 0) {
    return blocks.some(b => b.days.includes(5) || b.days.includes(6));
  }
  const days = Array.isArray(worker.availableDays) ? worker.availableDays : [];
  return days.includes(5) || days.includes(6);
}

function workerHasReviewTag(worker, tag) {
  return Array.isArray(worker?.reviews)
    && worker.reviews.some(r => Array.isArray(r.tags) && r.tags.includes(tag));
}

function getActiveFilterCount() {
  let count = 0;
  if (state.sortBy && state.sortBy !== 'default') count += 1;
  if (state.filters.availableNow) count += 1;
  if (state.filters.only24_7) count += 1;
  if (state.filters.weekends) count += 1;
  if (state.filters.homeService) count += 1;
  if (state.filters.coversMyZone) count += 1;
  count += (state.filters.tags || []).length;
  return count;
}

function getFilteredWorkers() {
  const q = state.searchQuery.trim().toLowerCase();
  const now = new Date();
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
  }

  // Filtros rápidos combinables
  if (state.filters.availableNow) {
    list = list.filter(w => isWorkerAvailableNow(w, now));
  }
  if (state.filters.only24_7) {
    list = list.filter(w => w.scheduleMode === '24_7');
  }
  if (state.filters.weekends) {
    list = list.filter(w => isWorkerAvailableWeekends(w));
  }
  if (state.filters.homeService) {
    list = list.filter(w => w.serviceRadiusKm !== 0);
  }
  if (state.filters.coversMyZone && typeof state.userLat === 'number' && typeof state.userLng === 'number') {
    list = list.filter(w => {
      const distKm = getWorkerDistanceKm(w);
      return typeof distKm === 'number'
        && typeof w.serviceRadiusKm === 'number'
        && w.serviceRadiusKm > 0
        && distKm <= w.serviceRadiusKm;
    });
  }
  if (Array.isArray(state.filters.tags) && state.filters.tags.length > 0) {
    list = list.filter(w => state.filters.tags.every(tag => workerHasReviewTag(w, tag)));
  }

  // Ordenamiento
  if (state.sortBy === 'rating') {
    list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  } else if (state.sortBy === 'reviews') {
    list.sort((a, b) => b.reviewCount - a.reviewCount || b.rating - a.rating);
  } else if (state.sortBy === 'nearest' && typeof state.userLat === 'number' && typeof state.userLng === 'number') {
    list.sort((a, b) => {
      const da = getWorkerDistanceKm(a) ?? Infinity;
      const db = getWorkerDistanceKm(b) ?? Infinity;
      return da - db || b.rating - a.rating;
    });
  } else if (!q && !state.selectedCategory) {
    list.sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  return list;
}

const SORT_OPTIONS = [
  {
    id: 'reviews',
    label: 'Más recomendados',
    icon: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.3a2 2 0 0 0 2-1.7l1.4-9a2 2 0 0 0-2-2.3H14z"/><path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>`
  },
  {
    id: 'nearest',
    label: 'Más cercanos',
    icon: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.2"/></svg>`
  }
];

const QUICK_FILTER_OPTIONS = [
  {
    id: 'availableNow',
    label: 'Disponible ahora',
    icon: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/></svg>`
  },
  {
    id: 'only24_7',
    label: 'Disponible 24/7',
    icon: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="7.5" r="2.3"/><path d="M7.5 2.5v1.3M2.5 7.5h1.3M4 4l.9.9M11 4l-.9.9"/><path d="M4.5 19.5L19.5 4.5"/><path d="M19.8 17.3a4.2 4.2 0 0 1-5.6-5.6 4.6 4.6 0 1 0 5.6 5.6z"/></svg>`
  },
  {
    id: 'weekends',
    label: 'Fines de semana',
    icon: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`
  },
  {
    id: 'homeService',
    label: 'A domicilio',
    icon: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6h5v6"/></svg>`
  },
  {
    id: 'coversMyZone',
    label: 'Cubre mi zona',
    icon: `<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22"/></svg>`
  }
];

function renderFilterTriggerButton(variant = 'list') {
  const count = getActiveFilterCount();
  const hasActive = count > 0;
  const isOpen = state.filtersPanelOpen;
  const isMap = variant === 'map';

  const baseSize = isMap
    ? 'cham-map-filter-btn w-[42px] h-[42px]'
    : 'w-[42px] h-[42px] lg:w-auto lg:h-[46px] lg:px-4';
  const toneCls = (hasActive || isOpen)
    ? 'bg-brand-primary dark:bg-brand-d-cta text-white border-transparent shadow-sm'
    : 'bg-brand-surface/80 dark:bg-brand-d-surface text-brand-primary dark:text-brand-d-primary border-purple-200/70 dark:border-brand-d-border hover:bg-brand-accent/60 dark:hover:bg-brand-d-elevated';

  return `
    <button type="button" data-filter-trigger="true" onclick="toggleExploreFiltersPanel()" aria-label="Ordenar y filtrar" title="Ordenar y filtrar" aria-expanded="${isOpen ? 'true' : 'false'}"
      class="relative shrink-0 ${baseSize} rounded-full border ${toneCls} active:scale-95 transition flex items-center justify-center gap-2">
      <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2" fill="currentColor"/>
        <line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2" fill="currentColor"/>
        <line x1="4" y1="18" x2="20" y2="18"/><circle cx="11" cy="18" r="2" fill="currentColor"/>
      </svg>
      ${isMap ? '' : '<span class="hidden lg:inline text-xs font-bold">Filtrar</span>'}
      <span data-filter-badge class="${hasActive ? 'flex' : 'hidden'} absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full ${hasActive ? 'bg-brand-dark dark:bg-brand-d-primary text-white dark:text-brand-d-bg ring-2 ring-white dark:ring-brand-d-bg' : 'bg-brand-primary text-white'} text-[10px] font-extrabold items-center justify-center shadow">${count}</span>
    </button>
  `;
}

function syncFilterButtonBadges() {
  const count = getActiveFilterCount();
  const hasActive = count > 0;
  const highlightMain = hasActive || state.filtersPanelOpen;
  const highlightHeader = hasActive || state.headerFiltersOpen;

  document.querySelectorAll('[data-filter-badge]').forEach(badge => {
    badge.textContent = String(count);
    badge.classList.toggle('hidden', !hasActive);
    badge.classList.toggle('flex', hasActive);
  });

  document.querySelectorAll('[data-filter-trigger]').forEach(btn => {
    btn.setAttribute('aria-expanded', state.filtersPanelOpen ? 'true' : 'false');
    btn.classList.toggle('bg-brand-primary', highlightMain);
    btn.classList.toggle('dark:bg-brand-d-cta', highlightMain);
    btn.classList.toggle('text-white', highlightMain);
    btn.classList.toggle('border-transparent', highlightMain);
    btn.classList.toggle('shadow-sm', highlightMain);

    btn.classList.toggle('bg-brand-surface/80', !highlightMain);
    btn.classList.toggle('dark:bg-brand-d-surface', !highlightMain);
    btn.classList.toggle('text-brand-primary', !highlightMain);
    btn.classList.toggle('dark:text-brand-d-primary', !highlightMain);
    btn.classList.toggle('border-purple-200/70', !highlightMain);
    btn.classList.toggle('dark:border-brand-d-border', !highlightMain);
  });

  ['header-desktop-filter-btn', 'header-mobile-filter-btn'].forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.setAttribute('aria-expanded', state.headerFiltersOpen ? 'true' : 'false');
    btn.classList.toggle('cham-explore-tab-active', highlightHeader);
    btn.classList.toggle('text-brand-primary', !highlightHeader);
    btn.classList.toggle('dark:text-brand-d-primary', !highlightHeader);
  });
}

function renderInlineFiltersHTML(context = 'list') {
  const activeCount = getActiveFilterCount();
  const isMap = context === 'map';

  const pillCls = active => active
    ? 'bg-brand-primary dark:bg-brand-d-cta text-white border-transparent shadow-sm'
    : 'bg-brand-surface/90 dark:bg-brand-d-surface text-brand-dark dark:text-brand-d-text border-purple-200/75 dark:border-brand-d-border hover:bg-brand-accent/60 dark:hover:bg-brand-d-elevated';

  const qualityOrder = ['De palabra', 'Puntual', 'Rápido', 'Profesional', 'Da garantía'];
  const orderedQualities = qualityOrder
    .map(label => REVIEW_TAGS.find(t => t.label === label))
    .filter(Boolean);

  const wheelAttr = 'onwheel="handleTradesRailWheel(event, this)" onscroll="syncScrollFadeEdges(this)"';
  const titleCls = isMap
    ? 'text-[10px] font-extrabold uppercase tracking-wider text-brand-dark/55 dark:text-brand-d-muted mb-1.5 px-0.5'
    : 'text-[10px] font-extrabold uppercase tracking-wider text-brand-dark/55 dark:text-brand-d-muted mb-2 lg:text-center';

  const clearBtnHtml = activeCount > 0 ? `
    <button type="button" onclick="resetExploreFilters()"
      class="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-brand-primary/35 dark:border-brand-d-primary/40 text-xs font-bold text-brand-primary dark:text-brand-d-primary hover:bg-brand-primary/10 dark:hover:bg-white/10 active:scale-95 transition whitespace-nowrap">
      <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
      <span>Limpiar</span>
    </button>
  ` : '';

  if (isMap) {
    return `
      <div class="space-y-2">
        ${state.isLocatingForFilter ? `
          <p class="text-[11px] font-semibold text-brand-primary dark:text-brand-d-primary px-0.5">
            Obteniendo tu ubicación...
          </p>
        ` : ''}

        <!-- 1. Ordenar por -->
        <div>
          <div class="flex items-center justify-between gap-2 mb-1.5 px-0.5">
            <p class="text-[10px] font-extrabold uppercase tracking-wider text-brand-dark/55 dark:text-brand-d-muted">Ordenar por</p>
            ${activeCount > 0 ? `
              <button type="button" onclick="resetExploreFilters()"
                class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-brand-primary/30 dark:border-brand-d-primary/35 bg-brand-surface/80 dark:bg-brand-d-surface text-[11px] font-bold text-brand-primary dark:text-brand-d-primary hover:bg-brand-accent/60 dark:hover:bg-brand-d-elevated active:scale-95 transition">
                Limpiar
              </button>
            ` : ''}
          </div>
          <div class="grid grid-cols-2 gap-1.5">
            ${SORT_OPTIONS.map(opt => {
      const active = state.sortBy === opt.id;
      return `
                <button type="button" onclick="selectFilterSort('${opt.id}')"
                  class="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-full border text-xs font-bold transition active:scale-95 whitespace-nowrap ${pillCls(active)}">
                  ${opt.icon}
                  <span class="truncate">${escapeHtml(opt.label)}</span>
                </button>
              `;
    }).join('')}
          </div>
        </div>

        <!-- 2. Disponibilidad y cobertura -->
        <div>
          <p class="${titleCls}">Disponibilidad y cobertura</p>
          <div class="cham-scroll-fade fade-right flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 pr-4" ${wheelAttr}>
            ${QUICK_FILTER_OPTIONS.map(opt => {
      const active = Boolean(state.filters[opt.id]);
      return `
                <button type="button" onclick="toggleQuickFilter('${opt.id}')"
                  class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition active:scale-95 whitespace-nowrap ${pillCls(active)}">
                  ${opt.icon}
                  <span>${escapeHtml(opt.label)}</span>
                </button>
              `;
    }).join('')}
          </div>
        </div>

        <!-- 3. Cualidades -->
        <div>
          <p class="${titleCls}">Cualidades</p>
          <div class="cham-scroll-fade fade-right flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 pr-4" ${wheelAttr}>
            ${orderedQualities.map(tag => {
      const active = state.filters.tags.includes(tag.label);
      return `
                <button type="button" onclick="toggleFilterTag('${escapeHtml(tag.label)}')"
                  class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition active:scale-95 whitespace-nowrap ${pillCls(active)}">
                  ${tag.icon}
                  <span>${escapeHtml(tag.label)}</span>
                </button>
              `;
    }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // Vista Lista y barra superior: 3 columnas ordenadas con separadores en escritorio, apiladas y limpias en móvil
  return `
    <div class="space-y-2">
      ${state.isLocatingForFilter ? `
        <p class="text-[11px] font-semibold text-brand-primary dark:text-brand-d-primary text-center">
          Obteniendo tu ubicación...
        </p>
      ` : ''}

      <div class="flex flex-col lg:flex-row lg:items-stretch lg:justify-center gap-3 lg:gap-0">
        <!-- Columna 1: Ordenar por -->
        <div class="lg:px-5 lg:border-r lg:border-purple-200/80 dark:lg:border-brand-d-border lg:shrink-0 flex flex-col">
          <div class="flex items-center justify-between lg:justify-center gap-2 mb-1.5 lg:mb-2">
            <p class="text-[10px] font-extrabold uppercase tracking-wider text-brand-dark/55 dark:text-brand-d-muted">Ordenar por</p>
            ${activeCount > 0 ? `
              <button type="button" onclick="resetExploreFilters()"
                class="lg:hidden inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-brand-primary/30 dark:border-brand-d-primary/35 bg-brand-surface/80 dark:bg-brand-d-surface text-[11px] font-bold text-brand-primary dark:text-brand-d-primary hover:bg-brand-accent/60 dark:hover:bg-brand-d-elevated active:scale-95 transition">
                Limpiar
              </button>
            ` : ''}
          </div>
          <div class="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
            ${SORT_OPTIONS.map(opt => {
    const active = state.sortBy === opt.id;
    return `
                <button type="button" onclick="selectFilterSort('${opt.id}')"
                  class="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold transition active:scale-95 whitespace-nowrap ${pillCls(active)}">
                  ${opt.icon}
                  <span>${escapeHtml(opt.label)}</span>
                </button>
              `;
  }).join('')}
          </div>
        </div>

        <!-- Columna 2: Disponibilidad y cobertura -->
        <div class="lg:px-5 lg:border-r lg:border-purple-200/80 dark:lg:border-brand-d-border flex flex-col lg:max-w-[440px]">
          <p class="${titleCls}">Disponibilidad y cobertura</p>
          <div class="cham-scroll-fade cham-scroll-fade-lg-none fade-right flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 pr-4 lg:pr-0 lg:py-0 lg:flex-wrap lg:justify-center" ${wheelAttr}>
            ${QUICK_FILTER_OPTIONS.map(opt => {
    const active = Boolean(state.filters[opt.id]);
    return `
                <button type="button" onclick="toggleQuickFilter('${opt.id}')"
                  class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition active:scale-95 whitespace-nowrap ${pillCls(active)}">
                  ${opt.icon}
                  <span>${escapeHtml(opt.label)}</span>
                </button>
              `;
  }).join('')}
          </div>
        </div>

        <!-- Columna 3: Cualidades (estrictamente 2 filas en escritorio) -->
        <div class="lg:px-5 flex flex-col">
          <p class="${titleCls}">Cualidades</p>
          <!-- Móvil: fila deslizable -->
          <div class="cham-scroll-fade fade-right flex lg:hidden items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 pr-4" ${wheelAttr}>
            ${orderedQualities.map(tag => {
    const active = state.filters.tags.includes(tag.label);
    return `
                <button type="button" onclick="toggleFilterTag('${escapeHtml(tag.label)}')"
                  class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition active:scale-95 whitespace-nowrap ${pillCls(active)}">
                  ${tag.icon}
                  <span>${escapeHtml(tag.label)}</span>
                </button>
              `;
  }).join('')}
          </div>
          <!-- Escritorio: exactamente 2 filas equilibradas -->
          <div class="hidden lg:flex flex-col items-center gap-1.5">
            <div class="flex items-center justify-center gap-1.5">
              ${orderedQualities.slice(0, 3).map(tag => {
    const active = state.filters.tags.includes(tag.label);
    return `
                  <button type="button" onclick="toggleFilterTag('${escapeHtml(tag.label)}')"
                    class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition active:scale-95 whitespace-nowrap ${pillCls(active)}">
                    ${tag.icon}
                    <span>${escapeHtml(tag.label)}</span>
                  </button>
                `;
  }).join('')}
            </div>
            <div class="flex items-center justify-center gap-1.5">
              ${orderedQualities.slice(3).map(tag => {
    const active = state.filters.tags.includes(tag.label);
    return `
                  <button type="button" onclick="toggleFilterTag('${escapeHtml(tag.label)}')"
                    class="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition active:scale-95 whitespace-nowrap ${pillCls(active)}">
                    ${tag.icon}
                    <span>${escapeHtml(tag.label)}</span>
                  </button>
                `;
  }).join('')}
              ${clearBtnHtml}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function syncScrollFadeEdges(el) {
  if (!el) return;
  const maxScroll = el.scrollWidth - el.clientWidth;
  if (maxScroll <= 3) {
    el.classList.remove('fade-left', 'fade-right');
    return;
  }
  el.classList.toggle('fade-left', el.scrollLeft > 4);
  el.classList.toggle('fade-right', el.scrollLeft < maxScroll - 4);
}

function syncAllScrollFadeEdges() {
  document.querySelectorAll('.cham-scroll-fade').forEach(syncScrollFadeEdges);
}

function syncInlineFilterPanels() {
  const explorePanel = document.getElementById('explore-filter-panel');
  const exploreContent = document.getElementById('explore-filter-panel-content');
  if (explorePanel) {
    explorePanel.classList.toggle('is-open', state.filtersPanelOpen);
    explorePanel.setAttribute('aria-hidden', state.filtersPanelOpen ? 'false' : 'true');
  }
  if (exploreContent) {
    exploreContent.innerHTML = renderInlineFiltersHTML(state.exploreMode === 'map' ? 'map' : 'list');
  }
  syncHeaderInlineFilters();
  requestAnimationFrame(syncAllScrollFadeEdges);
}

function syncHeaderInlineFilters() {
  const panel = document.getElementById('header-inline-filters');
  const content = document.getElementById('header-inline-filters-content');
  if (!panel) return;
  panel.classList.toggle('is-open', state.headerFiltersOpen);
  panel.setAttribute('aria-hidden', state.headerFiltersOpen ? 'false' : 'true');
  if (content && state.headerFiltersOpen) {
    content.innerHTML = renderInlineFiltersHTML('header');
    requestAnimationFrame(syncAllScrollFadeEdges);
  }
}

function toggleExploreFiltersPanel() {
  state.filtersPanelOpen = !state.filtersPanelOpen;
  syncInlineFilterPanels();
  syncFilterButtonBadges();
  if (state.exploreMode === 'map' && exploreMap) {
    setTimeout(() => exploreMap?.invalidateSize(), 260);
  }
}

function toggleHeaderFilterPanel() {
  state.headerFiltersOpen = !state.headerFiltersOpen;
  syncHeaderInlineFilters();
  syncFilterButtonBadges();
}

function closeAllFilterPanels() {
  let changed = false;
  if (state.filtersPanelOpen) {
    state.filtersPanelOpen = false;
    changed = true;
  }
  if (state.headerFiltersOpen) {
    state.headerFiltersOpen = false;
    changed = true;
  }
  if (changed) {
    syncInlineFilterPanels();
    syncFilterButtonBadges();
    if (state.exploreMode === 'map' && exploreMap) {
      setTimeout(() => exploreMap?.invalidateSize(), 260);
    }
  }
}

function applyExploreFiltersLive(animate = true) {
  syncFilterButtonBadges();
  syncInlineFilterPanels();

  if (state.view !== 'explore') return;

  if (state.exploreMode === 'map' && document.getElementById('explore-map')) {
    state.exploreListScrollY = 0;
    state.exploreMapSideScrollTop = 0;
    renderExploreUserMarker();
    syncExploreMapMarkers(false);
    return;
  }

  const grid = document.getElementById('workers-grid-container');
  if (grid) {
    grid.innerHTML = renderWorkersGridHTML(animate);
  }
}

function requestLocationForFilter(onGranted, onDenied) {
  if (typeof state.userLat === 'number' && typeof state.userLng === 'number') {
    onGranted();
    return;
  }
  if (!navigator.geolocation) {
    showToast('Tu navegador no soporta geolocalización');
    if (onDenied) onDenied();
    return;
  }

  state.isLocatingForFilter = true;
  syncInlineFilterPanels();

  navigator.geolocation.getCurrentPosition(
    pos => {
      state.isLocatingForFilter = false;
      state.userLat = Number(pos.coords.latitude.toFixed(6));
      state.userLng = Number(pos.coords.longitude.toFixed(6));
      onGranted();
      showToast('Ubicación activada');
    },
    () => {
      state.isLocatingForFilter = false;
      showToast('Activa tu ubicación para ordenar o filtrar por cercanía');
      if (onDenied) onDenied();
      syncInlineFilterPanels();
    },
    { enableHighAccuracy: false, timeout: 9000 }
  );
}

function selectFilterSort(sortId) {
  if (state.sortBy === sortId) {
    state.sortBy = 'default';
    applyExploreFiltersLive(true);
    return;
  }

  if (sortId === 'nearest') {
    requestLocationForFilter(
      () => {
        state.sortBy = 'nearest';
        applyExploreFiltersLive(true);
      },
      () => {
        if (state.sortBy === 'nearest') state.sortBy = 'default';
        applyExploreFiltersLive(false);
      }
    );
    return;
  }

  state.sortBy = sortId;
  applyExploreFiltersLive(true);
}

function toggleQuickFilter(filterId) {
  if (filterId === 'coversMyZone' && !state.filters.coversMyZone) {
    requestLocationForFilter(
      () => {
        state.filters.coversMyZone = true;
        applyExploreFiltersLive(true);
      },
      () => {
        state.filters.coversMyZone = false;
        applyExploreFiltersLive(false);
      }
    );
    return;
  }

  state.filters[filterId] = !state.filters[filterId];
  applyExploreFiltersLive(true);
}

function toggleFilterTag(tagLabel) {
  const idx = state.filters.tags.indexOf(tagLabel);
  if (idx > -1) {
    state.filters.tags.splice(idx, 1);
  } else {
    state.filters.tags.push(tagLabel);
  }
  applyExploreFiltersLive(true);
}

function resetExploreFilters(clearCategoryAndSearch = false) {
  state.sortBy = 'default';
  state.filters = {
    availableNow: false,
    only24_7: false,
    weekends: false,
    homeService: false,
    coversMyZone: false,
    tags: []
  };
  if (clearCategoryAndSearch) {
    state.selectedCategory = null;
    state.searchQuery = '';
    const mainInput = document.getElementById('explore-search-input');
    const headerInput = document.getElementById('header-desktop-search-input');
    const mobileInput = document.getElementById('header-mobile-search-input');
    if (mainInput) mainInput.value = '';
    if (headerInput) headerInput.value = '';
    if (mobileInput) mobileInput.value = '';
    render();
    syncFilterButtonBadges();
    return;
  }
  applyExploreFiltersLive(true);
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
  const isCompact = variant === 'compact';
  const maxVisible = isProfile ? cats.length : (isCompact ? 3 : 4);
  const hasOverflow = !isProfile && cats.length > maxVisible;
  const shownCats = hasOverflow ? cats.slice(0, maxVisible - 1) : cats.slice(0, maxVisible);
  const overflowCount = hasOverflow ? cats.length - shownCats.length : 0;

  const wrapClass = isProfile
    ? 'flex flex-wrap items-center justify-center gap-2 mb-3.5'
    : (isCompact
      ? 'flex items-center justify-center gap-1 mt-1.5'
      : 'flex items-center justify-center gap-1.5 mt-2.5');
  const circleClass = isProfile
    ? 'w-9 h-9 md:w-10 md:h-10 rounded-full bg-brand-surface dark:bg-brand-d-elevated flex items-center justify-center'
    : (isCompact
      ? 'w-[18px] h-[18px] rounded-full bg-brand-surface dark:bg-brand-d-elevated flex items-center justify-center'
      : 'w-7 h-7 md:w-8 md:h-8 rounded-full bg-brand-surface dark:bg-brand-d-elevated flex items-center justify-center');
  const svgSizeClass = isProfile
    ? 'w-5 h-5 md:w-[22px] md:h-[22px]'
    : (isCompact ? 'w-[11px] h-[11px]' : 'w-4 h-4 md:w-[18px] md:h-[18px]');
  const overflowSizeClass = isCompact ? 'text-[8.5px]' : 'text-[11px]';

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
    ? `<span title="${overflowCount} oficios más" class="${circleClass} ${overflowSizeClass} font-extrabold text-brand-primary dark:text-white">+${overflowCount}</span>`
    : '';

  return `<div class="${wrapClass}">${badgesHtml}${overflowHtml}</div>`;
}

function renderWorkersGridHTML(animate = false) {
  if (state.isLoadingCloud) {
    return renderSkeletonGrid();
  }

  const visibleWorkers = getFilteredWorkers();

  if (visibleWorkers.length === 0) {
    const hasFilters = getActiveFilterCount() > 0 || Boolean(state.selectedCategory) || Boolean(state.searchQuery.trim());
    return `
      <div class="text-center py-12 px-4 rounded-3xl bg-brand-surface/50 dark:bg-brand-d-surface border border-purple-100 dark:border-brand-d-border ${animate ? 'worker-card-enter' : ''}">
        <p class="text-sm font-semibold text-brand-dark dark:text-brand-d-text mb-1">No encontramos personas con estos criterios</p>
        <p class="text-xs text-brand-dark/65 dark:text-brand-d-muted mb-4">Prueba ajustando tus filtros o cambiando de búsqueda.</p>
        <div class="flex flex-wrap items-center justify-center gap-2">
          ${hasFilters ? `
            <button onclick="resetExploreFilters(true)" class="px-5 py-2.5 rounded-full bg-brand-primary dark:bg-brand-d-cta text-white text-xs font-bold hover:opacity-95 transition">
              Limpiar filtros
            </button>
          ` : `
            <button onclick="openRegisterModal()" class="px-5 py-2.5 rounded-full bg-brand-primary dark:bg-brand-d-cta text-white text-xs font-bold hover:opacity-95 transition">
              Registrarme
            </button>
          `}
        </div>
      </div>
    `;
  }

  const showDistance = typeof state.userLat === 'number' && typeof state.userLng === 'number'
    && (state.sortBy === 'nearest' || state.filters.coversMyZone);

  return `
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-8 md:gap-x-8 md:gap-y-10">
      ${visibleWorkers.map((worker, idx) => {
    const distKm = showDistance ? getWorkerDistanceKm(worker) : null;
    const distLabel = typeof distKm === 'number' ? formatDistanceLabel(distKm) : '';
    return `
        <button onclick="navigateTo('profile', { workerId: '${escapeHtml(worker.id)}' })"
          ${animate ? `style="--stagger:${Math.min(idx * 28, 168)}ms"` : ''}
          class="flex flex-col items-center group focus:outline-none text-center ${animate ? 'worker-card-enter' : ''}">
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
          ${distLabel ? `
            <p class="text-[11px] font-semibold text-brand-dark/60 dark:text-brand-d-muted mt-0.5">
              ${escapeHtml(distLabel)}
            </p>
          ` : ''}
        </button>
      `;
  }).join('')}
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

// =========================================================================
// MAPA INTERACTIVO EN EXPLORA (DISTANCIA, COBERTURA Y VISTA DIVIDIDA)
// =========================================================================

function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  const toRad = deg => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistanceLabel(km) {
  if (typeof km !== 'number' || !Number.isFinite(km)) return '';
  if (km < 1) {
    const meters = Math.max(50, Math.round((km * 1000) / 50) * 50);
    return `a ${meters} m`;
  }
  if (km < 10) return `a ${km.toFixed(1)} km`;
  return `a ${Math.round(km)} km`;
}

function getWorkerDistanceKm(worker) {
  if (typeof state.userLat !== 'number' || typeof state.userLng !== 'number') return null;
  if (typeof worker?.lat !== 'number' || typeof worker?.lng !== 'number') return null;
  return calculateDistanceKm(state.userLat, state.userLng, worker.lat, worker.lng);
}

function getWorkerCoverageBadge(worker, distKm) {
  if (worker.serviceRadiusKm === 0) {
    return { label: 'Solo en su ubicación', tone: 'neutral' };
  }
  if (typeof worker.serviceRadiusKm === 'number' && worker.serviceRadiusKm > 0) {
    if (typeof distKm === 'number' && distKm <= worker.serviceRadiusKm) {
      return { label: 'Cubre tu zona', tone: 'emerald' };
    }
    return { label: `Radio ${worker.serviceRadiusKm} km`, tone: 'neutral' };
  }
  return null;
}

function getExploreMapWorkers() {
  const list = getFilteredWorkers().filter(w => typeof w.lat === 'number' && typeof w.lng === 'number');
  if (state.sortBy === 'default' && typeof state.userLat === 'number' && typeof state.userLng === 'number') {
    return [...list].sort((a, b) => {
      const da = getWorkerDistanceKm(a) ?? Infinity;
      const db = getWorkerDistanceKm(b) ?? Infinity;
      return da - db;
    });
  }
  return list;
}

function setExploreMode(mode) {
  const nextMode = mode === 'map' ? 'map' : 'list';
  if (state.exploreMode === nextMode) return;
  saveCurrentExploreScroll();
  state.exploreMode = nextMode;
  saveExplorePrefs();
  syncUrlHash(false);
  render();
}

function setExploreModeFromHeader(mode) {
  const nextMode = mode === 'map' ? 'map' : 'list';
  if (state.view !== 'explore') {
    state.exploreMode = nextMode;
    saveExplorePrefs();
    navigateTo('explore');
  } else if (state.exploreMode !== nextMode) {
    saveCurrentExploreScroll();
    state.exploreMode = nextMode;
    saveExplorePrefs();
    syncUrlHash(false);
    render();
  } else if (nextMode === 'list') {
    state.exploreListScrollY = 0;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function toggleExploreModeFromHeader() {
  setExploreModeFromHeader(state.exploreMode === 'map' ? 'list' : 'map');
}

function syncHeaderExploreCapsule() {
  const isExplore = state.view === 'explore';
  const mobileCapsule = document.getElementById('header-mobile-explore-capsule');
  const mobileBrandOnly = document.getElementById('header-mobile-brand-only');
  const desktopCapsule = document.getElementById('header-desktop-explore-capsule');

  if (mobileCapsule) {
    mobileCapsule.classList.toggle('hidden', !isExplore);
    mobileCapsule.classList.toggle('inline-flex', isExplore);
  }
  if (mobileBrandOnly) {
    mobileBrandOnly.classList.toggle('hidden', isExplore);
    mobileBrandOnly.classList.toggle('flex', !isExplore);
  }
  if (desktopCapsule) {
    desktopCapsule.classList.toggle('hidden', !isExplore);
    desktopCapsule.classList.toggle('inline-flex', isExplore);
  }

  document.querySelectorAll('[data-explore-tab]').forEach(btn => {
    const tab = btn.dataset.exploreTab;
    const isActive = tab === state.exploreMode;
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    btn.classList.toggle('cham-explore-tab-active', isActive);
    btn.classList.toggle('text-brand-dark/70', !isActive);
    btn.classList.toggle('dark:text-brand-d-muted', !isActive);
    btn.classList.toggle('hover:text-brand-dark', !isActive);
    btn.classList.toggle('dark:hover:text-brand-d-text', !isActive);
  });
}

function createWorkerMapPinIcon(worker, isSelected, coversUser) {
  const imgUrl = safeImageUrl(worker.photoUrl);
  const visual = imgUrl
    ? `<img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(worker.name)}" />`
    : getAvatarSVG(worker.avatar, 'w-full h-full');
  const ratingHtml = worker.reviewCount > 0
    ? `<span class="cham-worker-pin-rating">★ ${worker.rating.toFixed(1)}</span>`
    : '';
  const height = worker.reviewCount > 0 ? 54 : 46;
  return L.divIcon({
    className: 'cham-worker-pin-wrapper',
    html: `
      <div class="cham-worker-pin ${isSelected ? 'is-selected' : ''} ${coversUser ? 'covers-user' : ''}">
        <div class="cham-worker-pin-avatar">${visual}</div>
        ${ratingHtml}
      </div>
    `,
    iconSize: [48, height],
    iconAnchor: [24, 24]
  });
}

function setMapListLayout(layout) {
  const next = layout === 'grid' ? 'grid' : 'list';
  if (state.mapListLayout === next) return;
  state.mapListLayout = next;
  saveExplorePrefs();
  const sideList = document.getElementById('explore-map-side-list');
  if (sideList) {
    sideList.innerHTML = renderExploreMapSideListHTML(true);
  }
}

function renderExploreMapSideListHTML(animate = false) {
  const workers = getExploreMapWorkers();
  const hasUserLoc = typeof state.userLat === 'number' && typeof state.userLng === 'number';
  const isGrid = state.mapListLayout === 'grid';

  if (workers.length === 0) {
    const hasFilters = getActiveFilterCount() > 0 || Boolean(state.selectedCategory) || Boolean(state.searchQuery.trim());
    return `
      <div class="p-6 rounded-3xl bg-brand-surface/50 dark:bg-brand-d-surface border border-purple-100 dark:border-brand-d-border text-center">
        <p class="text-sm font-semibold text-brand-dark dark:text-brand-d-text mb-1">Sin ubicaciones para este filtro</p>
        <p class="text-xs text-brand-dark/65 dark:text-brand-d-muted ${hasFilters ? 'mb-3' : ''}">Prueba ajustando tus filtros o limpiando la búsqueda.</p>
        ${hasFilters ? `
          <button type="button" onclick="resetExploreFilters(true)" class="px-4 py-2 rounded-full bg-brand-primary dark:bg-brand-d-cta text-white text-xs font-bold hover:opacity-95 transition">
            Limpiar filtros
          </button>
        ` : ''}
      </div>
    `;
  }

  const headerHtml = `
    <div class="flex items-center justify-between gap-2 px-1 mb-2 shrink-0">
      <div class="flex items-center gap-2 min-w-0">
        <p class="text-xs font-bold text-brand-dark/75 dark:text-brand-d-muted truncate">
          ${workers.length} ${workers.length === 1 ? 'persona en el mapa' : 'personas en el mapa'}
        </p>
        ${hasUserLoc ? `
          <span class="inline-flex items-center gap-1 text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Cerca
          </span>
        ` : ''}
      </div>
      <div class="inline-flex items-center p-0.5 rounded-full bg-brand-surface/90 dark:bg-brand-d-surface border border-purple-200/70 dark:border-brand-d-border shrink-0" role="group" aria-label="Formato de perfiles">
        <button type="button" onclick="setMapListLayout('list')" aria-label="Vista en lista" aria-pressed="${!isGrid}" title="Vista en lista"
          class="p-1.5 rounded-full transition ${!isGrid
            ? 'bg-brand-primary dark:bg-brand-d-cta text-white shadow-sm'
            : 'text-brand-dark/60 dark:text-brand-d-muted hover:text-brand-dark dark:hover:text-brand-d-text'
          }">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round">
            <line x1="8" y1="6" x2="21" y2="6"/>
            <line x1="8" y1="12" x2="21" y2="12"/>
            <line x1="8" y1="18" x2="21" y2="18"/>
            <circle cx="4" cy="6" r="1" fill="currentColor"/>
            <circle cx="4" cy="12" r="1" fill="currentColor"/>
            <circle cx="4" cy="18" r="1" fill="currentColor"/>
          </svg>
        </button>
        <button type="button" onclick="setMapListLayout('grid')" aria-label="Vista en retratos" aria-pressed="${isGrid}" title="Vista como inicio"
          class="p-1.5 rounded-full transition ${isGrid
            ? 'bg-brand-primary dark:bg-brand-d-cta text-white shadow-sm'
            : 'text-brand-dark/60 dark:text-brand-d-muted hover:text-brand-dark dark:hover:text-brand-d-text'
          }">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1.5"/>
            <rect x="14" y="3" width="7" height="7" rx="1.5"/>
            <rect x="3" y="14" width="7" height="7" rx="1.5"/>
            <rect x="14" y="14" width="7" height="7" rx="1.5"/>
          </svg>
        </button>
      </div>
    </div>
  `;

  if (isGrid) {
    return `
      ${headerHtml}
      <div class="cham-map-side-scroll flex-1 min-h-0 overflow-y-auto pr-1 no-scrollbar">
        <div class="cham-map-side-grid grid grid-cols-3 gap-x-3 gap-y-5 pt-2 pb-3 px-1">
          ${workers.map((worker, idx) => {
            const isSelected = state.mapSelectedWorkerId === worker.id;
            const distKm = getWorkerDistanceKm(worker);
            const distText = formatDistanceLabel(distKm);
            const onCardClick = isSelected
              ? `navigateTo('profile', { workerId: '${escapeHtml(worker.id)}' })`
              : `selectExploreMapWorker('${escapeHtml(worker.id)}', true)`;
            return `
              <button type="button" onclick="${onCardClick}"
                ${animate ? `style="--stagger:${Math.min(idx * 24, 150)}ms"` : ''}
                title="${isSelected ? 'Abrir perfil completo' : 'Ver en el mapa (toca de nuevo para abrir perfil)'}"
                class="flex flex-col items-center group focus:outline-none text-center ${animate ? 'worker-card-enter' : ''}">
                <div class="cham-map-side-grid-avatar relative w-[84px] h-[84px] xl:w-[94px] xl:h-[94px] rounded-full overflow-hidden shadow-md dark:ring-2 dark:ring-white/10 group-hover:scale-[1.04] group-active:scale-95 transition-all duration-200 ${isSelected ? 'category-active' : ''}">
                  ${renderWorkerVisual(worker)}
                </div>
                ${renderWorkerTradeBadges(worker, 'compact')}
                ${worker.reviewCount > 0 ? `
                  <div class="mt-1.5 flex items-center justify-center gap-0.5 text-xs font-bold text-brand-dark dark:text-brand-d-text">
                    <span>${worker.rating.toFixed(1)}</span>
                    <svg class="w-3 h-3 text-brand-primary dark:text-brand-d-primary -mt-0.5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                    <span class="text-[11px] font-semibold text-brand-dark/65 dark:text-brand-d-muted">(${worker.reviewCount})</span>
                  </div>
                ` : `
                  <span class="mt-1.5 inline-block px-2 py-0.5 rounded-full bg-brand-accent dark:bg-brand-d-accent text-[10px] font-bold text-brand-primary dark:text-brand-d-primary">
                    Nuevo
                  </span>
                `}
                ${worker.nickname ? `
                  <p class="text-[13px] font-extrabold text-brand-dark dark:text-brand-d-text leading-snug mt-0.5 truncate w-full">
                    ${escapeHtml(worker.nickname)}
                  </p>
                  <p class="text-[11px] font-semibold text-brand-dark/70 dark:text-brand-d-text/75 leading-tight truncate w-full">
                    ${escapeHtml(worker.name)}
                  </p>
                ` : `
                  <p class="text-[12.5px] font-extrabold text-brand-dark dark:text-brand-d-text leading-snug mt-0.5 truncate w-full">
                    ${escapeHtml(worker.name)}
                  </p>
                `}
                <p class="text-[10.5px] font-medium text-brand-primary dark:text-brand-d-primary leading-tight mt-0.5 truncate w-full">
                  ${escapeHtml(worker.trade)}
                </p>
                ${distText ? `
                  <p class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 truncate w-full">
                    ${escapeHtml(distText)}
                  </p>
                ` : ''}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  return `
    ${headerHtml}
    <div class="cham-map-side-scroll flex-1 min-h-0 overflow-y-auto pr-1 no-scrollbar space-y-2.5 pb-1">
      ${workers.map(worker => {
        const isSelected = state.mapSelectedWorkerId === worker.id;
        const distKm = getWorkerDistanceKm(worker);
        const distText = formatDistanceLabel(distKm);
        const cov = getWorkerCoverageBadge(worker, distKm);
        const displayTitle = worker.nickname || worker.name;
        return `
          <div onclick="selectExploreMapWorker('${escapeHtml(worker.id)}', true)" role="button" tabindex="0"
            class="cham-map-side-card group p-3 rounded-2xl border transition cursor-pointer flex items-center gap-3 ${isSelected
              ? 'bg-brand-accent/70 dark:bg-brand-d-accent/80 border-brand-primary/50 dark:border-brand-d-primary/50 shadow-sm'
              : 'bg-brand-surface/55 dark:bg-brand-d-surface border-purple-100/80 dark:border-brand-d-border hover:bg-brand-surface dark:hover:bg-brand-d-elevated'
            }">
            <div class="cham-map-side-avatar-col flex flex-col items-center shrink-0 w-[64px]">
              <div class="cham-map-side-avatar w-14 h-14 rounded-full overflow-hidden shadow-sm dark:ring-1 dark:ring-white/10">
                ${renderWorkerVisual(worker)}
              </div>
              ${renderWorkerTradeBadges(worker, 'compact')}
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-2">
                <p class="text-sm font-extrabold text-brand-dark dark:text-brand-d-text truncate">${escapeHtml(displayTitle)}</p>
                ${worker.reviewCount > 0 ? `
                  <span class="inline-flex items-center gap-0.5 text-xs font-bold text-brand-dark dark:text-brand-d-text shrink-0">
                    <span>${worker.rating.toFixed(1)}</span>
                    <svg class="w-3.5 h-3.5 text-brand-primary dark:text-brand-d-primary" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                  </span>
                ` : ''}
              </div>
              <p class="text-xs font-semibold text-brand-primary dark:text-brand-d-primary truncate">${escapeHtml(worker.trade)}</p>
              ${(distText || worker.zone) ? `
                <p class="text-[11px] text-brand-dark/65 dark:text-brand-d-muted truncate mt-0.5">
                  ${distText ? `<span class="font-bold text-brand-dark/85 dark:text-brand-d-text">${escapeHtml(distText)}</span>${worker.zone ? ` · ${escapeHtml(worker.zone)}` : ''}` : escapeHtml(worker.zone)}
                </p>
              ` : ''}
              <div class="flex items-center justify-between gap-2 mt-1.5 min-h-[26px]">
                <div class="min-w-0">
                  ${cov ? `
                    <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${cov.tone === 'emerald'
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-white/80 dark:bg-brand-d-elevated text-brand-dark/70 dark:text-brand-d-muted border border-purple-200/60 dark:border-brand-d-border'
                    }">${escapeHtml(cov.label)}</span>
                  ` : ''}
                </div>
                <button type="button" onclick="event.stopPropagation(); navigateTo('profile', { workerId: '${escapeHtml(worker.id)}' })"
                  class="px-3 py-1 rounded-full bg-brand-primary dark:bg-brand-d-cta text-white text-[11px] font-bold hover:bg-brand-dark dark:hover:bg-brand-d-cta-hover active:scale-95 transition shrink-0">
                  Ver perfil
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderExploreMapCard() {
  const cardEl = document.getElementById('explore-map-card');
  if (!cardEl) return;

  const workers = getExploreMapWorkers();
  const idx = workers.findIndex(w => w.id === state.mapSelectedWorkerId);
  if (idx === -1) {
    cardEl.classList.add('hidden');
    cardEl.innerHTML = '';
    return;
  }

  const worker = workers[idx];
  const distKm = getWorkerDistanceKm(worker);
  const distText = formatDistanceLabel(distKm);
  const cov = getWorkerCoverageBadge(worker, distKm);
  const displayTitle = worker.nickname || worker.name;
  const subName = worker.nickname ? worker.name : '';

  cardEl.classList.remove('hidden');
  cardEl.innerHTML = `
    <div class="p-3 rounded-2xl bg-white/95 dark:bg-brand-d-surface/95 backdrop-blur-md border border-purple-200/80 dark:border-brand-d-border shadow-2xl view-enter">
      <div class="flex items-center gap-3">
        <div class="flex flex-col items-center shrink-0">
          <button type="button" onclick="navigateTo('profile', { workerId: '${escapeHtml(worker.id)}' })"
            class="w-14 h-14 rounded-full overflow-hidden shadow-sm dark:ring-1 dark:ring-white/15 focus:outline-none">
            ${renderWorkerVisual(worker)}
          </button>
          ${renderWorkerTradeBadges(worker, 'compact')}
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 min-w-0">
              <p class="text-sm font-extrabold text-brand-dark dark:text-brand-d-text truncate">${escapeHtml(displayTitle)}</p>
              ${worker.reviewCount > 0 ? `
                <span class="inline-flex items-center gap-0.5 text-xs font-bold text-brand-dark dark:text-brand-d-text shrink-0">
                  <span>${worker.rating.toFixed(1)}</span>
                  <svg class="w-3.5 h-3.5 text-brand-primary dark:text-brand-d-primary" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                </span>
              ` : ''}
            </div>
            <button type="button" onclick="clearExploreMapSelection()" aria-label="Cerrar tarjeta"
              class="p-1 -mr-1 rounded-full text-brand-dark/50 dark:text-brand-d-muted hover:bg-brand-surface dark:hover:bg-brand-d-elevated transition shrink-0">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
          ${subName ? `<p class="text-[11px] font-semibold text-brand-dark/65 dark:text-brand-d-muted truncate">${escapeHtml(subName)}</p>` : ''}
          <p class="text-xs font-semibold text-brand-primary dark:text-brand-d-primary truncate">${escapeHtml(worker.trade)}</p>
          <div class="flex flex-wrap items-center gap-1.5 mt-1">
            ${distText ? `<span class="text-[11px] font-bold text-brand-dark dark:text-brand-d-text">${escapeHtml(distText)}</span>` : (worker.zone ? `<span class="text-[11px] text-brand-dark/70 dark:text-brand-d-muted truncate max-w-[180px]">${escapeHtml(worker.zone)}</span>` : '')}
            ${cov ? `
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${cov.tone === 'emerald'
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-brand-surface dark:bg-brand-d-elevated text-brand-dark/75 dark:text-brand-d-muted border border-purple-200/60 dark:border-brand-d-border'
              }">${escapeHtml(cov.label)}</span>
            ` : ''}
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between gap-2 mt-2.5 pt-2.5 border-t border-purple-100/80 dark:border-brand-d-border">
        <div class="flex items-center gap-1">
          ${workers.length > 1 ? `
            <button type="button" onclick="stepExploreMapWorker(-1)" aria-label="Persona anterior"
              class="w-8 h-8 rounded-full bg-brand-surface dark:bg-brand-d-elevated border border-purple-200/70 dark:border-brand-d-border text-brand-primary dark:text-brand-d-primary flex items-center justify-center hover:bg-brand-accent/70 dark:hover:bg-brand-d-accent active:scale-95 transition">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <span class="text-[11px] font-bold text-brand-dark/65 dark:text-brand-d-muted px-1 tabular-nums">${idx + 1} / ${workers.length}</span>
            <button type="button" onclick="stepExploreMapWorker(1)" aria-label="Siguiente persona"
              class="w-8 h-8 rounded-full bg-brand-surface dark:bg-brand-d-elevated border border-purple-200/70 dark:border-brand-d-border text-brand-primary dark:text-brand-d-primary flex items-center justify-center hover:bg-brand-accent/70 dark:hover:bg-brand-d-accent active:scale-95 transition">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          ` : `
            <span class="text-[11px] font-semibold text-brand-dark/60 dark:text-brand-d-muted">1 persona encontrada</span>
          `}
        </div>
        <button type="button" onclick="navigateTo('profile', { workerId: '${escapeHtml(worker.id)}' })"
          class="px-4 py-2 rounded-full bg-brand-primary dark:bg-brand-d-cta text-white text-xs font-bold shadow-sm hover:bg-brand-dark dark:hover:bg-brand-d-cta-hover active:scale-95 transition">
          Ver perfil
        </button>
      </div>
    </div>
  `;
}

function updateExploreCoverageCircle(worker, shouldFit = false) {
  if (!exploreMap || typeof window.L === 'undefined') return;
  if (exploreCoverageCircle) {
    exploreMap.removeLayer(exploreCoverageCircle);
    exploreCoverageCircle = null;
  }
  if (!worker || typeof worker.lat !== 'number' || typeof worker.lng !== 'number') return;

  if (typeof worker.serviceRadiusKm === 'number' && worker.serviceRadiusKm > 0) {
    exploreCoverageCircle = L.circle([worker.lat, worker.lng], {
      radius: worker.serviceRadiusKm * 1000,
      ...getMapCircleStyle()
    }).addTo(exploreMap);
    if (shouldFit) {
      exploreMap.fitBounds(exploreCoverageCircle.getBounds(), {
        paddingTopLeft: [36, 56],
        paddingBottomRight: [36, 156],
        maxZoom: 14,
        animate: true
      });
    }
  } else if (shouldFit) {
    exploreMap.setView([worker.lat, worker.lng], 14, { animate: true });
  }
}

function renderExploreUserMarker() {
  if (!exploreMap || typeof window.L === 'undefined') return;
  if (exploreUserMarker) {
    exploreMap.removeLayer(exploreUserMarker);
    exploreUserMarker = null;
  }
  if (typeof state.userLat !== 'number' || typeof state.userLng !== 'number') return;

  const userIcon = L.divIcon({
    className: 'cham-user-dot-wrapper',
    html: `<div class="cham-user-dot"><span class="cham-user-dot-pulse"></span><span class="cham-user-dot-core"></span></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  });

  exploreUserMarker = L.marker([state.userLat, state.userLng], {
    icon: userIcon,
    zIndexOffset: 900,
    interactive: false
  }).addTo(exploreMap);
}

function syncExploreMapMarkers(fitBounds = false) {
  if (!exploreMap || typeof window.L === 'undefined') return;

  const workers = getExploreMapWorkers();

  if (state.mapSelectedWorkerId && !workers.some(w => w.id === state.mapSelectedWorkerId)) {
    state.mapSelectedWorkerId = null;
  }

  if (exploreMarkersLayer) {
    exploreMarkersLayer.clearLayers();
  } else {
    exploreMarkersLayer = L.layerGroup().addTo(exploreMap);
  }
  exploreMarkerById.clear();

  workers.forEach(worker => {
    const isSelected = state.mapSelectedWorkerId === worker.id;
    const distKm = getWorkerDistanceKm(worker);
    const coversUser = typeof distKm === 'number'
      && typeof worker.serviceRadiusKm === 'number'
      && worker.serviceRadiusKm > 0
      && distKm <= worker.serviceRadiusKm;

    const marker = L.marker([worker.lat, worker.lng], {
      icon: createWorkerMapPinIcon(worker, isSelected, coversUser),
      zIndexOffset: isSelected ? 1000 : (coversUser ? 400 : 100)
    });

    marker.on('click', ev => {
      L.DomEvent.stopPropagation(ev);
      selectExploreMapWorker(worker.id, true);
    });

    marker.addTo(exploreMarkersLayer);
    exploreMarkerById.set(worker.id, marker);
  });

  const selectedWorker = workers.find(w => w.id === state.mapSelectedWorkerId) || null;
  updateExploreCoverageCircle(selectedWorker, false);
  renderExploreMapCard();

  const sideList = document.getElementById('explore-map-side-list');
  if (sideList) sideList.innerHTML = renderExploreMapSideListHTML();

  const countBadge = document.getElementById('explore-map-count');
  if (countBadge) {
    countBadge.textContent = `${workers.length} ${workers.length === 1 ? 'persona' : 'personas'}`;
  }

  if (fitBounds) {
    fitAllExploreMarkers(false);
  }
}

function fitAllExploreMarkers(clearSelection = false) {
  if (!exploreMap || typeof window.L === 'undefined') return;
  if (clearSelection && state.mapSelectedWorkerId) {
    clearExploreMapSelection();
  }
  const workers = getExploreMapWorkers();
  const points = workers.map(w => [w.lat, w.lng]);
  if (typeof state.userLat === 'number' && typeof state.userLng === 'number') {
    points.push([state.userLat, state.userLng]);
  }
  if (points.length === 0) {
    exploreMap.setView([20.6, -100.4], 6, { animate: true });
    return;
  }
  if (points.length === 1) {
    exploreMap.setView(points[0], 13, { animate: true });
    return;
  }
  const bounds = L.latLngBounds(points);
  exploreMap.fitBounds(bounds, {
    paddingTopLeft: [44, 62],
    paddingBottomRight: [44, 48],
    maxZoom: 13,
    animate: true
  });
}

function selectExploreMapWorker(workerId, panToWorker = true) {
  state.mapSelectedWorkerId = workerId;
  const workers = getExploreMapWorkers();
  const selectedWorker = workers.find(w => w.id === workerId) || null;

  // Actualizar iconos para resaltar el pin seleccionado
  workers.forEach(w => {
    const marker = exploreMarkerById.get(w.id);
    if (!marker) return;
    const isSel = w.id === workerId;
    const distKm = getWorkerDistanceKm(w);
    const coversUser = typeof distKm === 'number'
      && typeof w.serviceRadiusKm === 'number'
      && w.serviceRadiusKm > 0
      && distKm <= w.serviceRadiusKm;
    marker.setIcon(createWorkerMapPinIcon(w, isSel, coversUser));
    marker.setZIndexOffset(isSel ? 1000 : (coversUser ? 400 : 100));
  });

  updateExploreCoverageCircle(selectedWorker, panToWorker);
  renderExploreMapCard();

  const sideList = document.getElementById('explore-map-side-list');
  if (sideList) sideList.innerHTML = renderExploreMapSideListHTML();
}

function clearExploreMapSelection() {
  if (!state.mapSelectedWorkerId) return;
  state.mapSelectedWorkerId = null;
  syncExploreMapMarkers(false);
}

function stepExploreMapWorker(delta) {
  const workers = getExploreMapWorkers();
  if (workers.length === 0) return;
  const currentIdx = workers.findIndex(w => w.id === state.mapSelectedWorkerId);
  const nextIdx = currentIdx === -1
    ? 0
    : (currentIdx + delta + workers.length) % workers.length;
  selectExploreMapWorker(workers[nextIdx].id, true);
}

function locateUserOnExploreMap() {
  if (!navigator.geolocation) {
    showToast('Tu navegador no soporta geolocalización');
    return;
  }
  const btn = document.getElementById('explore-map-locate-btn');
  if (btn) btn.classList.add('opacity-70');
  showToast('Buscando personas cerca de ti...');

  navigator.geolocation.getCurrentPosition(
    pos => {
      if (btn) btn.classList.remove('opacity-70');
      state.userLat = Number(pos.coords.latitude.toFixed(6));
      state.userLng = Number(pos.coords.longitude.toFixed(6));

      renderExploreUserMarker();
      syncExploreMapMarkers(false);

      const workers = getExploreMapWorkers();
      const nearby = workers.filter(w => {
        const d = getWorkerDistanceKm(w);
        return typeof d === 'number' && (d <= 25 || (typeof w.serviceRadiusKm === 'number' && d <= w.serviceRadiusKm));
      });

      if (nearby.length > 0) {
        const pts = [[state.userLat, state.userLng], ...nearby.slice(0, 6).map(w => [w.lat, w.lng])];
        exploreMap.fitBounds(L.latLngBounds(pts), {
          paddingTopLeft: [44, 62],
          paddingBottomRight: [44, 156],
          maxZoom: 13,
          animate: true
        });
        selectExploreMapWorker(nearby[0].id, false);
        showToast(`${nearby.length} ${nearby.length === 1 ? 'persona cerca de ti' : 'personas cerca de ti'}`);
      } else if (workers.length > 0) {
        exploreMap.setView([state.userLat, state.userLng], 12, { animate: true });
        selectExploreMapWorker(workers[0].id, false);
        showToast('Ubicación marcada · Mostrando la persona más cercana');
      } else {
        exploreMap.setView([state.userLat, state.userLng], 13, { animate: true });
      }
    },
    () => {
      if (btn) btn.classList.remove('opacity-70');
      showToast('No se pudo obtener tu ubicación; puedes mover el mapa manualmente');
    },
    { enableHighAccuracy: false, timeout: 9000 }
  );
}

function initExploreMap() {
  const el = document.getElementById('explore-map');
  if (!el || typeof window.L === 'undefined') return;

  destroyExploreMap();

  const hasSavedView = Boolean(state.exploreMapView);

  exploreMap = L.map(el, {
    center: hasSavedView ? [state.exploreMapView.lat, state.exploreMapView.lng] : [19.4326, -99.1332],
    zoom: hasSavedView ? state.exploreMapView.zoom : 11,
    zoomControl: true,
    attributionControl: false
  });

  L.control.attribution({ prefix: false, position: 'bottomleft' }).addTo(exploreMap);
  exploreTileLayer = applyTileGroupToMap(exploreMap, null, isDarkThemeActive());

  exploreMap.on('click', () => {
    clearExploreMapSelection();
  });

  exploreMap.on('moveend zoomend', () => {
    if (!exploreMap) return;
    const c = exploreMap.getCenter();
    state.exploreMapView = {
      lat: Number(c.lat.toFixed(6)),
      lng: Number(c.lng.toFixed(6)),
      zoom: exploreMap.getZoom()
    };
  });

  renderExploreUserMarker();
  syncExploreMapMarkers(!hasSavedView);

  if (state.mapSelectedWorkerId) {
    const workers = getExploreMapWorkers();
    const sel = workers.find(w => w.id === state.mapSelectedWorkerId);
    if (sel) updateExploreCoverageCircle(sel, !hasSavedView);
  }

  setTimeout(() => exploreMap?.invalidateSize(), 120);
}

function renderExploreView() {
  const exploreCategories = getExploreCategories();
  const isMapMode = state.exploreMode === 'map';
  const mapWorkersCount = isMapMode ? getExploreMapWorkers().length : 0;

  if (isMapMode) {
    return `
      <div class="cham-map-shell w-full max-w-[1600px] mx-auto px-4 md:px-6 lg:px-6 pt-3 lg:pt-3.5 pb-3 lg:pb-3.5 view-enter">
        <div class="cham-map-workspace flex flex-col lg:flex-row gap-2.5 lg:gap-5 flex-1 min-h-0">

          <!-- Barra lateral izquierda en escritorio y móvil apaisado (arriba del mapa en móvil vertical) -->
          <aside class="cham-map-sidebar w-full lg:w-[400px] xl:w-[430px] shrink-0 flex flex-col min-h-0">
            <!-- Buscador compacto + botón Ordenar y filtrar -->
            <div class="cham-map-search-wrap flex items-center gap-2 mb-2 lg:mb-2.5 shrink-0">
              <div class="relative flex-1 min-w-0">
                <svg class="w-4 h-4 text-brand-primary/70 dark:text-brand-d-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input id="explore-search-input" type="search" value="${escapeHtml(state.searchQuery)}"
                  oninput="handleSearchInput(this.value)"
                  placeholder="Buscar persona, oficio o zona..."
                  class="w-full rounded-full bg-brand-surface/80 dark:bg-brand-d-surface border border-purple-200/70 dark:border-brand-d-border pl-10 pr-9 py-2.5 text-sm text-brand-dark dark:text-brand-d-text placeholder-brand-dark/45 dark:placeholder-brand-d-muted/70 focus:outline-none focus:ring-2 focus:ring-brand-primary dark:focus:ring-brand-d-primary transition" />
                <button id="search-clear-btn" type="button" onclick="clearSearch()" aria-label="Limpiar búsqueda"
                  class="${state.searchQuery ? '' : 'hidden'} absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-brand-dark/50 dark:text-brand-d-muted hover:bg-purple-200/50 dark:hover:bg-brand-d-elevated">
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>
              ${renderFilterTriggerButton('map')}
            </div>

            <!-- Panel desplegable inline de filtros debajo del buscador -->
            <div id="explore-filter-panel" aria-hidden="${state.filtersPanelOpen ? 'false' : 'true'}"
              class="cham-filter-collapse shrink-0 ${state.filtersPanelOpen ? 'is-open' : ''}">
              <div class="cham-filter-collapse-inner">
                <div id="explore-filter-panel-content" class="pb-2">
                  ${renderInlineFiltersHTML('map')}
                </div>
              </div>
            </div>

            <!-- Filtros de oficios compactos (4 en móvil/apaisado, 5 en escritorio) -->
            <div class="cham-map-trades-wrap mb-1.5 lg:mb-3 shrink-0">
              <div id="trades-rail" onscroll="syncTradesRailDots(this)" onwheel="handleTradesRailWheel(event, this)"
                class="cham-map-trades-rail flex flex-nowrap items-start overflow-x-auto no-scrollbar snap-x snap-mandatory py-2.5">
                ${exploreCategories.map(cat => {
      const isSelected = state.selectedCategory === cat.id;
      return `
                    <button data-cat-id="${escapeHtml(cat.id)}" title="${escapeHtml(cat.label)}" onclick="toggleCategory('${escapeHtml(cat.id)}')" aria-label="${escapeHtml(cat.label)}"
                      class="flex flex-col items-center gap-2.5 w-1/4 lg:w-1/5 shrink-0 snap-start px-0.5 group focus:outline-none">
                      <div class="trade-circle w-[62px] h-[62px] sm:w-[66px] sm:h-[66px] md:w-[68px] md:h-[68px] lg:w-[52px] lg:h-[52px] rounded-full bg-brand-primary dark:bg-brand-d-cta dark:ring-1 dark:ring-white/10 flex items-center justify-center group-hover:opacity-95 group-active:scale-95 transition-all duration-200 ${isSelected ? 'category-active' : 'shadow-sm'}">
                        ${cat.icon}
                      </div>
                      <span class="trade-label text-[11px] font-semibold ${isSelected ? 'text-brand-primary dark:text-brand-d-primary' : 'text-brand-dark/80 dark:text-brand-d-muted'} leading-tight text-center truncate w-full">${escapeHtml(cat.label)}</span>
                    </button>
                  `;
    }).join('')}
              </div>

              ${exploreCategories.length > 4 ? `
                <div id="trades-rail-dots" class="flex items-center justify-center gap-1.5 mt-1">
                  ${renderTradesRailDotsHTML(exploreCategories.length, 4)}
                </div>
              ` : ''}
            </div>

            <!-- Lista lateral desplazable (escritorio y móvil apaisado) -->
            <div id="explore-map-side-list" class="cham-map-side-list hidden lg:flex lg:flex-col flex-1 min-h-0">
              ${renderExploreMapSideListHTML()}
            </div>
          </aside>

          <!-- Mapa interactivo a toda la altura disponible -->
          <div class="cham-map-panel flex-1 min-w-0 min-h-0">
            <div class="cham-map-frame relative w-full h-full rounded-3xl border border-purple-200/80 dark:border-brand-d-border overflow-hidden shadow-md bg-brand-surface/50 dark:bg-brand-d-surface">
              <div id="explore-map" class="cham-explore-map"></div>

              <!-- Botón compacto Ver todos debajo del zoom (+ / -) -->
              <button type="button" onclick="fitAllExploreMarkers(true)" aria-label="Ver todas las personas en el mapa" title="Ver todos en el mapa"
                class="absolute top-[80px] left-[10px] z-20 w-[32px] h-[32px] rounded-xl cham-map-glass text-brand-primary dark:text-brand-d-primary hover:brightness-105 active:scale-95 transition shadow-sm flex items-center justify-center">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="15 3 21 3 21 9"/>
                  <polyline points="9 21 3 21 3 15"/>
                  <line x1="21" y1="3" x2="14" y2="10"/>
                  <line x1="3" y1="21" x2="10" y2="14"/>
                </svg>
              </button>

              <!-- Barra superior derecha flotante: contador + Cerca de mí -->
              <div class="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
                <span id="explore-map-count" class="hidden sm:inline-flex items-center px-2.5 py-1.5 rounded-full cham-map-glass text-[11px] font-bold text-brand-dark dark:text-brand-d-text shadow-sm">
                  ${mapWorkersCount} ${mapWorkersCount === 1 ? 'persona' : 'personas'}
                </span>
                <button id="explore-map-locate-btn" type="button" onclick="locateUserOnExploreMap()"
                  class="px-3 py-1.5 rounded-full cham-map-glass text-[11px] font-bold text-brand-primary dark:text-brand-d-primary hover:brightness-105 active:scale-95 transition shadow-md flex items-center gap-1.5">
                  <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
                  </svg>
                  <span>Cerca de mí</span>
                </button>
              </div>

              <!-- Tarjeta flotante de la persona seleccionada -->
              <div id="explore-map-card" class="hidden absolute bottom-3 left-3 right-3 z-20 max-w-md mx-auto"></div>
            </div>
          </div>

        </div>
      </div>
    `;
  }

  return `
    <div class="w-full max-w-[1440px] mx-auto px-4 md:px-8 lg:px-10 pt-3 lg:pt-7 pb-10 flex flex-col min-h-full justify-between view-enter">
      <div>
        <!-- Título + Buscador centrado a todo lo ancho -->
        <div class="max-w-2xl mx-auto mb-2 lg:mb-3">
          <h1 class="hidden lg:block text-center text-2xl xl:text-3xl font-extrabold text-brand-dark dark:text-brand-d-text tracking-tight mb-4">
            Personas confiables en sus oficios
          </h1>
          <div class="flex items-center gap-2">
            <div class="relative flex-1 min-w-0">
              <svg class="w-4 h-4 text-brand-primary/70 dark:text-brand-d-muted absolute left-3.5 lg:left-4 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input id="explore-search-input" type="search" value="${escapeHtml(state.searchQuery)}"
                oninput="handleSearchInput(this.value)"
                placeholder="Buscar persona, oficio o zona..."
                class="w-full rounded-full bg-brand-surface/80 dark:bg-brand-d-surface border border-purple-200/70 dark:border-brand-d-border pl-10 lg:pl-11 pr-9 lg:pr-10 py-2.5 lg:py-3 text-sm text-brand-dark dark:text-brand-d-text placeholder-brand-dark/45 dark:placeholder-brand-d-muted/70 focus:outline-none focus:ring-2 focus:ring-brand-primary dark:focus:ring-brand-d-primary transition" />
              <button id="search-clear-btn" type="button" onclick="clearSearch()" aria-label="Limpiar búsqueda"
                class="${state.searchQuery ? '' : 'hidden'} absolute right-2.5 lg:right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-brand-dark/50 dark:text-brand-d-muted hover:bg-purple-200/50 dark:hover:bg-brand-d-elevated">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
            ${renderFilterTriggerButton('list')}
          </div>
        </div>

        <!-- Panel desplegable inline de filtros debajo de la barra de búsqueda -->
        <div id="explore-filter-panel" aria-hidden="${state.filtersPanelOpen ? 'false' : 'true'}"
          class="cham-filter-collapse max-w-6xl mx-auto ${state.filtersPanelOpen ? 'is-open' : ''}">
          <div class="cham-filter-collapse-inner">
            <div id="explore-filter-panel-content" class="pt-1.5 pb-3 lg:pb-4">
              ${renderInlineFiltersHTML('list')}
            </div>
          </div>
        </div>

        <!-- Botones principales de oficios: 4 visibles en móvil vertical, 6 en apaisado, todos centrados cuando caben en escritorio -->
        <div class="mb-4 lg:mb-5">
          <div id="trades-rail" onscroll="syncTradesRailDots(this)" onwheel="handleTradesRailWheel(event, this)"
            class="flex flex-nowrap items-start md:gap-3 lg:gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory py-2.5 lg:py-3">
            ${exploreCategories.map(cat => {
    const isSelected = state.selectedCategory === cat.id;
    return `
                <button data-cat-id="${escapeHtml(cat.id)}" title="${escapeHtml(cat.label)}" onclick="toggleCategory('${escapeHtml(cat.id)}')" aria-label="${escapeHtml(cat.label)}"
                  class="flex flex-col items-center gap-2.5 lg:gap-3 w-1/4 sm:w-1/6 md:w-[88px] lg:w-[92px] shrink-0 snap-start px-0.5 md:px-0 group focus:outline-none">
                  <div class="trade-circle w-[62px] h-[62px] sm:w-[66px] sm:h-[66px] md:w-[68px] md:h-[68px] rounded-full bg-brand-primary dark:bg-brand-d-cta dark:ring-1 dark:ring-white/10 flex items-center justify-center group-hover:opacity-95 group-active:scale-95 transition-all duration-200 ${isSelected ? 'category-active' : 'shadow-sm'}">
                    ${cat.icon}
                  </div>
                  <span class="trade-label text-[11px] md:text-xs font-semibold ${isSelected ? 'text-brand-primary dark:text-brand-d-primary' : 'text-brand-dark/80 dark:text-brand-d-muted'} leading-tight text-center truncate w-full">${escapeHtml(cat.label)}</span>
                </button>
              `;
  }).join('')}
          </div>

          <!-- Indicador discreto cuando la fila de oficios excede el ancho visible -->
          ${exploreCategories.length > 4 ? `
            <div id="trades-rail-dots" class="flex items-center justify-center gap-1.5 mt-1">
              ${renderTradesRailDotsHTML(exploreCategories.length, 4)}
            </div>
          ` : ''}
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
    attributionControl: false,
    dragging: false,
    scrollWheelZoom: false
  });

  L.control.attribution({ prefix: false, position: 'bottomleft' }).addTo(profileMap);

  profileTileLayer = applyTileGroupToMap(profileMap, null, isDarkThemeActive());

  if (isFixedLocation) {
    L.marker([lat, lng], { icon: createBrandMapPinIcon() }).addTo(profileMap);
    return;
  }

  const radiusMeters = (typeof serviceRadiusKm === 'number' && serviceRadiusKm > 0)
    ? serviceRadiusKm * 1000
    : 1000;

  profileCircle = L.circle([lat, lng], {
    radius: radiusMeters,
    ...getMapCircleStyle()
  }).addTo(profileMap);

  L.circleMarker([lat, lng], {
    radius: 6,
    color: '#FFFFFF',
    fillColor: '#7C69B3',
    fillOpacity: 1,
    weight: 2.5
  }).addTo(profileMap);

  profileMap.fitBounds(profileCircle.getBounds(), { padding: [22, 22], maxZoom: 14 });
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

function renderAlignedScheduleGrid(lines) {
  return `
    <div class="inline-grid grid-cols-[auto_auto_auto] gap-x-1.5 gap-y-0.5 items-baseline leading-snug">
      ${lines.map(line => {
        const sepIdx = line.indexOf(' · ');
        if (sepIdx === -1) {
          return `<span class="col-span-3 text-center">${escapeHtml(line)}</span>`;
        }
        const daysPart = line.slice(0, sepIdx);
        const hoursPart = line.slice(sepIdx + 3);
        return `
          <span class="text-right whitespace-nowrap">${escapeHtml(daysPart)}</span>
          <span class="opacity-60 select-none">·</span>
          <span class="text-left tabular-nums whitespace-nowrap">${escapeHtml(hoursPart)}</span>
        `;
      }).join('')}
    </div>
  `;
}

function renderAdditionalPhonesSection(worker) {
  const phones = Array.isArray(worker.additionalPhones) ? worker.additionalPhones : [];
  if (phones.length === 0) return '';

  const intro = encodeURIComponent(
    `Hola ${worker.name}, vi tu perfil en Cham - Personas confiables y me gustaría cotizar un trabajo de ${worker.trade}.`
  );

  return `
    <div class="w-full space-y-2 pt-1">
      <p class="text-[11px] font-semibold text-brand-dark/60 dark:text-brand-d-muted text-left px-1">
        Otros teléfonos de contacto
      </p>
      ${phones.map(item => {
        const meta = getExtraPhoneTypeMeta(item.type);
        const cleanDigits = String(item.number || '').replace(/\D/g, '');
        if (cleanDigits.length < 7) return '';
        const formatted = formatInternationalPhoneDisplay(cleanDigits);
        const isWa = item.type === 'whatsapp';
        const href = isWa ? `https://wa.me/${cleanDigits}?text=${intro}` : `tel:+${cleanDigits}`;
        const linkAttrs = isWa ? 'target="_blank" rel="noopener noreferrer"' : '';
        return `
          <a href="${escapeHtml(href)}" ${linkAttrs}
            class="w-full px-3.5 py-2.5 rounded-2xl bg-brand-surface/80 dark:bg-brand-d-elevated border border-purple-200/70 dark:border-brand-d-border hover:bg-brand-accent/60 dark:hover:bg-brand-d-accent/70 active:scale-[0.99] transition flex items-center justify-between gap-2.5 text-left">
            <span class="flex items-center gap-2.5 min-w-0">
              <span class="w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isWa
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'bg-brand-accent/80 dark:bg-brand-d-accent text-brand-primary dark:text-brand-d-primary'
              }">
                ${meta.icon}
              </span>
              <span class="min-w-0">
                <span class="block text-[11px] font-bold text-brand-dark/70 dark:text-brand-d-muted leading-tight">${escapeHtml(meta.label)}</span>
                <span class="block text-xs sm:text-sm font-bold text-brand-dark dark:text-brand-d-text tabular-nums truncate">${escapeHtml(formatted)}</span>
              </span>
            </span>
            <span class="px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${isWa
              ? 'bg-emerald-600 text-white'
              : 'bg-white dark:bg-brand-d-surface border border-purple-200/80 dark:border-brand-d-border text-brand-primary dark:text-brand-d-primary'
            }">
              ${isWa ? 'WhatsApp' : 'Llamar'}
            </span>
          </a>
        `;
      }).join('')}
    </div>
  `;
}

function renderProfileView() {
  const worker = state.workers.find(w => w.id === state.selectedWorkerId) || state.workers[0];
  if (!worker) return '';

  const isSaved = state.savedWorkerIds.includes(worker.id);
  const whatsappUrl = getWhatsAppContactUrl(worker);
  const gallery = (worker.galleryUrls || []).map(safeImageUrl).filter(Boolean);
  const hasCoords = typeof worker.lat === 'number' && typeof worker.lng === 'number';
  const scheduleLines = formatWorkerAvailabilityLines(
    worker.scheduleMode,
    worker.availableDays,
    worker.workStartTime,
    worker.workEndTime,
    worker.scheduleBlocks,
    { fullDays: true }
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

          ${(worker.zone || scheduleLines.length > 0 || typeof worker.serviceRadiusKm === 'number') ? `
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
              ${scheduleLines.length === 1 ? `
                <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-surface dark:bg-brand-d-elevated border border-purple-200/60 dark:border-brand-d-border text-xs font-semibold text-brand-dark dark:text-brand-d-text">
                  <svg class="w-3.5 h-3.5 text-brand-primary dark:text-brand-d-primary shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
                  ${escapeHtml(scheduleLines[0])}
                </span>
              ` : (scheduleLines.length > 1 ? `
                <div class="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-brand-surface dark:bg-brand-d-elevated border border-purple-200/60 dark:border-brand-d-border text-xs font-semibold text-brand-dark dark:text-brand-d-text">
                  <svg class="w-3.5 h-3.5 text-brand-primary dark:text-brand-d-primary shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
                  ${renderAlignedScheduleGrid(scheduleLines)}
                </div>
              ` : '')}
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

            ${renderAdditionalPhonesSection(worker)}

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
  renderRegisterExtraPhones();
}

function isPrimaryRegisterPhoneComplete() {
  const input = document.getElementById('reg-whatsapp');
  const country = getPhoneCountry(state.regPhoneCountry);
  const digits = String(input?.value || '').replace(/\D/g, '');
  return digits.length >= country.minDigits && digits.length <= country.maxDigits;
}

function updateAddExtraPhoneButtonVisibility() {
  const addBtn = document.getElementById('reg-add-phone-btn');
  if (!addBtn) return;
  const canAdd = isPrimaryRegisterPhoneComplete() && state.regExtraPhones.length < MAX_EXTRA_PHONES;
  addBtn.classList.toggle('hidden', !canAdd);
  addBtn.classList.toggle('flex', canAdd);
}

function renderRegisterExtraPhones() {
  const listEl = document.getElementById('reg-extra-phones-list');
  const hasItems = state.regExtraPhones.length > 0;

  if (listEl) {
    if (!hasItems) {
      listEl.innerHTML = '';
      listEl.classList.add('hidden');
    } else {
      const countryOptionsHtml = PHONE_COUNTRIES.map(c =>
        `<option value="${c.iso}">${c.flag} ${c.name} (+${c.dial})</option>`
      ).join('');

      listEl.innerHTML = state.regExtraPhones.map((item, idx) => {
        const country = getPhoneCountry(item.country || state.regPhoneCountry);
        const formatted = formatNationalPhone(item.digits || '', country);
        const maxLen = getFormattedMaxLength(country);
        return `
          <div class="p-2.5 rounded-2xl bg-brand-surface/55 dark:bg-brand-d-elevated/80 border border-purple-200/70 dark:border-brand-d-border space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-1">
                ${EXTRA_PHONE_TYPES.map(t => {
                  const active = item.type === t.id;
                  return `
                    <button type="button" onclick="setRegisterExtraPhoneType(${idx}, '${t.id}')" aria-pressed="${active}"
                      class="px-2.5 py-1 rounded-full text-[11px] font-bold border transition active:scale-95 ${active
                        ? 'bg-brand-primary dark:bg-brand-d-cta text-white border-transparent shadow-sm'
                        : 'bg-white dark:bg-brand-d-surface text-brand-dark/75 dark:text-brand-d-muted border-purple-200/80 dark:border-brand-d-border hover:bg-brand-accent/50 dark:hover:bg-brand-d-accent/50'
                      }">
                      ${t.label}
                    </button>
                  `;
                }).join('')}
              </div>
              <button type="button" onclick="removeRegisterExtraPhone(${idx})" aria-label="Quitar teléfono adicional"
                class="p-1 rounded-lg text-brand-dark/55 dark:text-brand-d-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition shrink-0">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
            <div class="flex items-center rounded-xl bg-white dark:bg-brand-d-surface border border-purple-200/80 dark:border-brand-d-border focus-within:ring-2 focus-within:ring-brand-primary dark:focus-within:ring-brand-d-primary overflow-hidden transition">
              <div class="relative flex items-center border-r border-purple-200/80 dark:border-brand-d-border bg-brand-surface/55 dark:bg-brand-d-elevated/60 hover:bg-brand-surface dark:hover:bg-brand-d-elevated transition shrink-0">
                <span id="reg-extra-phone-badge-${idx}" class="inline-flex items-center gap-1.5 pl-2.5 pr-2 py-2 text-xs font-bold text-brand-dark dark:text-brand-d-text whitespace-nowrap pointer-events-none select-none">
                  <span class="text-sm leading-none">${country.flag}</span>
                  <span>+${country.dial}</span>
                  <svg class="w-3 h-3 text-brand-primary/80 dark:text-brand-d-primary/80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
                </span>
                <select id="reg-extra-phone-country-${idx}" aria-label="País del teléfono adicional"
                  onchange="onRegisterExtraPhoneCountryChange(${idx}, this.value)"
                  class="absolute inset-0 w-full h-full opacity-0 cursor-pointer">
                  ${countryOptionsHtml}
                </select>
              </div>
              <input id="reg-extra-phone-input-${idx}" type="tel" inputmode="numeric" autocomplete="tel-national"
                maxlength="${maxLen}" placeholder="${country.placeholder}" value="${escapeHtml(formatted)}"
                oninput="onRegisterExtraPhoneInput(${idx}, this)"
                class="flex-1 min-w-0 bg-transparent px-3 py-2 text-xs sm:text-sm font-medium tracking-wide text-brand-dark dark:text-brand-d-text placeholder-brand-dark/40 dark:placeholder-brand-d-muted/60 focus:outline-none" />
            </div>
          </div>
        `;
      }).join('');

      state.regExtraPhones.forEach((item, idx) => {
        const sel = document.getElementById(`reg-extra-phone-country-${idx}`);
        if (sel) sel.value = getPhoneCountry(item.country || state.regPhoneCountry).iso;
      });
      listEl.classList.remove('hidden');
    }
  }

  updateAddExtraPhoneButtonVisibility();
}

function addRegisterExtraPhone() {
  if (!isPrimaryRegisterPhoneComplete()) {
    showToast('Primero completa tu número principal');
    document.getElementById('reg-whatsapp')?.focus();
    return;
  }
  if (state.regExtraPhones.length >= MAX_EXTRA_PHONES) {
    showToast(`Puedes agregar hasta ${MAX_EXTRA_PHONES} teléfonos adicionales`);
    return;
  }
  const usedTypes = new Set(state.regExtraPhones.map(p => p.type));
  const defaultType = !usedTypes.has('negocio') ? 'negocio' : (!usedTypes.has('casa') ? 'casa' : 'movil');
  const nextIdx = state.regExtraPhones.length;
  state.regExtraPhones.push({
    type: defaultType,
    country: state.regPhoneCountry,
    digits: ''
  });
  renderRegisterExtraPhones();
  setTimeout(() => document.getElementById(`reg-extra-phone-input-${nextIdx}`)?.focus(), 40);
}

function removeRegisterExtraPhone(idx) {
  if (idx < 0 || idx >= state.regExtraPhones.length) return;
  state.regExtraPhones.splice(idx, 1);
  renderRegisterExtraPhones();
}

function setRegisterExtraPhoneType(idx, typeId) {
  if (!state.regExtraPhones[idx]) return;
  state.regExtraPhones[idx].type = typeId;
  renderRegisterExtraPhones();
}

function syncSingleExtraPhoneCountryUI(idx, reformat = true) {
  const item = state.regExtraPhones[idx];
  if (!item) return;
  const country = getPhoneCountry(item.country || state.regPhoneCountry);
  const sel = document.getElementById(`reg-extra-phone-country-${idx}`);
  const badge = document.getElementById(`reg-extra-phone-badge-${idx}`);
  const input = document.getElementById(`reg-extra-phone-input-${idx}`);

  if (sel && sel.value !== country.iso) sel.value = country.iso;
  if (badge) {
    badge.innerHTML = `
      <span class="text-sm leading-none">${country.flag}</span>
      <span>+${country.dial}</span>
      <svg class="w-3 h-3 text-brand-primary/80 dark:text-brand-d-primary/80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
    `;
  }
  if (input) {
    input.placeholder = country.placeholder;
    input.maxLength = getFormattedMaxLength(country);
    if (reformat) {
      item.digits = String(item.digits || '').slice(0, country.maxDigits);
      input.value = formatNationalPhone(item.digits, country);
    }
  }
}

function onRegisterExtraPhoneCountryChange(idx, iso) {
  if (!state.regExtraPhones[idx]) return;
  state.regExtraPhones[idx].country = getPhoneCountry(iso).iso;
  syncSingleExtraPhoneCountryUI(idx, true);
  document.getElementById(`reg-extra-phone-input-${idx}`)?.focus();
}

function onRegisterExtraPhoneInput(idx, input) {
  const item = state.regExtraPhones[idx];
  if (!item || !input) return;

  const raw = input.value;
  let digits = raw.replace(/\D/g, '');

  if (raw.trim().startsWith('+') && digits.length > 6) {
    const sortedByDialLen = [...PHONE_COUNTRIES].sort((a, b) => b.dial.length - a.dial.length);
    const matched = sortedByDialLen.find(c => digits.startsWith(c.dial) && (digits.length - c.dial.length) >= c.minDigits - 1);
    if (matched) {
      item.country = matched.iso;
      digits = digits.slice(matched.dial.length);
      syncSingleExtraPhoneCountryUI(idx, false);
    }
  }

  const country = getPhoneCountry(item.country || state.regPhoneCountry);
  item.digits = digits.slice(0, country.maxDigits);
  const formatted = formatNationalPhone(item.digits, country);
  if (input.value !== formatted) {
    input.value = formatted;
  }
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
  updateAddExtraPhoneButtonVisibility();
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
  updateAddExtraPhoneButtonVisibility();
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
const MAX_SCHEDULE_BLOCKS = 3;
const DEFAULT_START_TIME = '09:00';
const DEFAULT_END_TIME = '18:30';
const HALF_DAY_START_TIME = '09:00';
const HALF_DAY_END_TIME = '14:00';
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

function getOccupiedScheduleDays() {
  const used = new Set();
  for (const b of state.regScheduleBlocks) {
    if (Array.isArray(b.days)) {
      for (const d of b.days) used.add(Number(d));
    }
  }
  return used;
}

function getFreeScheduleDays() {
  const used = getOccupiedScheduleDays();
  const active = new Set(state.regDays);
  return WEEK_DAYS.map(d => d.idx).filter(idx => !used.has(idx) && !active.has(idx));
}

function collectRegisterScheduleBlocks() {
  if (state.regScheduleMode !== 'custom') return [];
  const blocks = state.regScheduleBlocks.map(b => ({
    days: [...b.days],
    start: b.start,
    end: b.end
  }));
  if (state.regDays.length > 0) {
    blocks.push({
      days: [...state.regDays],
      start: state.regHoursActive ? state.regStartTime : '',
      end: state.regHoursActive ? state.regEndTime : ''
    });
  }
  return normalizeScheduleBlocks(blocks);
}

function buildAvailabilityLines() {
  if (state.regScheduleMode === '24_7') {
    return ['Disponible 24/7'];
  }
  if (state.regScheduleMode === 'appointment') {
    return formatWorkerAvailabilityLines('appointment', state.regDays, '', '', []);
  }
  const blocks = collectRegisterScheduleBlocks();
  if (blocks.length > 0) {
    return formatWorkerAvailabilityLines('custom', [], '', '', blocks);
  }
  const start = state.regHoursActive ? state.regStartTime : '';
  const end = state.regHoursActive ? state.regEndTime : '';
  return formatWorkerAvailabilityLines('custom', state.regDays, start, end, []);
}

function buildAvailabilityLabel() {
  return buildAvailabilityLines().join(' / ');
}

function updateRegisterScheduleSummaryOnly() {
  const summaryEl = document.getElementById('reg-schedule-summary');
  const clearBtn = document.getElementById('reg-schedule-clear');
  const cardStart = document.getElementById('reg-wheel-card-start');
  const cardEnd = document.getElementById('reg-wheel-card-end');

  if (cardStart) cardStart.classList.toggle('is-idle', !state.regHoursActive);
  if (cardEnd) cardEnd.classList.toggle('is-idle', !state.regHoursActive);

  const lines = buildAvailabilityLines();
  if (summaryEl) {
    if (lines.length === 1) {
      summaryEl.innerHTML = `<span>Horario seleccionado: ${escapeHtml(lines[0])}</span>`;
      summaryEl.classList.remove('hidden');
    } else if (lines.length > 1) {
      summaryEl.innerHTML = `
        <span class="block text-[10px] font-semibold text-brand-dark/60 dark:text-brand-d-muted mb-1">Horarios seleccionados</span>
        ${renderAlignedScheduleGrid(lines)}
      `;
      summaryEl.classList.remove('hidden');
    } else {
      summaryEl.innerHTML = '';
      summaryEl.classList.add('hidden');
    }
  }
  if (clearBtn) {
    const showClear = lines.length > 0 || state.regScheduleBlocks.length > 0;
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
  const blocksListEl = document.getElementById('reg-schedule-blocks-list');
  const daysWrap = document.getElementById('reg-days-wrap');
  const daysTitle = document.getElementById('reg-days-title');
  const daysPresets = document.getElementById('reg-days-presets');
  const daysPicker = document.getElementById('reg-days-picker');
  const hoursWrap = document.getElementById('reg-hours-wrap');
  const addBlockBtn = document.getElementById('reg-add-schedule-block');
  const addBlockLabel = document.getElementById('reg-add-schedule-block-label');

  const is247 = state.regScheduleMode === '24_7';
  const isAppt = state.regScheduleMode === 'appointment';
  const isCustom = !is247 && !isAppt;
  const occupiedDays = isCustom ? getOccupiedScheduleDays() : new Set();
  const hasSavedBlocks = isCustom && state.regScheduleBlocks.length > 0;

  const activePillClass = 'py-2.5 px-2.5 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap border transition flex items-center justify-center gap-1.5 bg-brand-primary dark:bg-brand-d-cta border-transparent text-white shadow-sm';
  const inactivePillClass = 'py-2.5 px-2.5 rounded-xl text-[11px] sm:text-xs font-semibold whitespace-nowrap border transition flex items-center justify-center gap-1.5 bg-white dark:bg-brand-d-surface border-purple-200/80 dark:border-brand-d-border text-brand-dark dark:text-brand-d-text hover:bg-brand-accent/40 dark:hover:bg-brand-d-accent/50';

  if (btn247) btn247.className = is247 ? activePillClass : inactivePillClass;
  if (btnAppt) btnAppt.className = isAppt ? activePillClass : inactivePillClass;

  if (blocksListEl) {
    if (hasSavedBlocks) {
      blocksListEl.innerHTML = state.regScheduleBlocks.map((block, idx) => `
        <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-brand-d-surface border border-purple-200/80 dark:border-brand-d-border">
          <button type="button" onclick="editRegisterScheduleBlock(${idx})"
            class="flex-1 min-w-0 flex items-center gap-2 text-left group">
            <svg class="w-3.5 h-3.5 text-brand-primary dark:text-brand-d-primary shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
            <span class="text-xs font-bold text-brand-dark dark:text-brand-d-text truncate group-hover:text-brand-primary dark:group-hover:text-brand-d-primary transition">
              ${escapeHtml(formatScheduleBlockLine(block))}
            </span>
          </button>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" onclick="editRegisterScheduleBlock(${idx})" aria-label="Editar horario"
              class="p-1 rounded-lg text-brand-dark/55 dark:text-brand-d-muted hover:text-brand-primary dark:hover:text-brand-d-primary hover:bg-brand-surface dark:hover:bg-brand-d-elevated transition">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            </button>
            <button type="button" onclick="removeRegisterScheduleBlock(${idx})" aria-label="Quitar horario"
              class="p-1 rounded-lg text-brand-dark/55 dark:text-brand-d-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
        </div>
      `).join('');
      blocksListEl.classList.remove('hidden');
    } else {
      blocksListEl.innerHTML = '';
      blocksListEl.classList.add('hidden');
    }
  }

  if (daysWrap) daysWrap.classList.toggle('hidden', is247);
  if (hoursWrap) hoursWrap.classList.toggle('hidden', is247 || isAppt);

  if (daysTitle) {
    if (isAppt) daysTitle.textContent = 'Días para citas (opcional)';
    else if (hasSavedBlocks) daysTitle.textContent = `Horario ${state.regScheduleBlocks.length + 1}`;
    else daysTitle.textContent = 'Días disponibles';
  }

  if (daysPresets) {
    const presetBtnClass = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/90 dark:bg-brand-d-surface border border-purple-200/70 dark:border-brand-d-border text-brand-primary dark:text-brand-d-primary hover:bg-brand-accent/60 dark:hover:bg-brand-d-accent/60 transition';
    if (!hasSavedBlocks) {
      daysPresets.innerHTML = `
        <button type="button" onclick="applyRegisterDaysPreset('lv')" class="${presetBtnClass}">L–V</button>
        <button type="button" onclick="applyRegisterDaysPreset('ls')" class="${presetBtnClass}">L–S</button>
        <button type="button" onclick="applyRegisterDaysPreset('all')" class="${presetBtnClass}">Todos</button>
      `;
    } else {
      const availablePool = WEEK_DAYS.map(d => d.idx).filter(idx => !occupiedDays.has(idx));
      const presetsHtml = [];
      const lvFree = [0, 1, 2, 3, 4].every(idx => !occupiedDays.has(idx));
      const sdFree = !occupiedDays.has(5) && !occupiedDays.has(6);
      if (lvFree) {
        presetsHtml.push(`<button type="button" onclick="applyRegisterDaysPreset('lv')" class="${presetBtnClass}">L–V</button>`);
      }
      if (sdFree) {
        presetsHtml.push(`<button type="button" onclick="applyRegisterDaysPreset('sd')" class="${presetBtnClass}">S–D</button>`);
      }
      if (availablePool.length >= 2 && !(sdFree && availablePool.length === 2) && !(lvFree && availablePool.length === 5)) {
        presetsHtml.push(`<button type="button" onclick="applyRegisterDaysPreset('rest')" class="${presetBtnClass}">Restantes</button>`);
      }
      daysPresets.innerHTML = presetsHtml.join('');
    }
  }

  if (daysPicker) {
    daysPicker.innerHTML = WEEK_DAYS.map(d => {
      const occupied = occupiedDays.has(d.idx);
      const selected = !occupied && state.regDays.includes(d.idx);
      if (occupied) {
        return `
          <button type="button" onclick="onOccupiedRegisterDayClick(${d.idx})" aria-label="${d.short} (ya asignado en otro horario)"
            class="h-9 rounded-full text-xs font-bold border border-dashed border-purple-200/70 dark:border-brand-d-border/70 bg-brand-surface/50 dark:bg-brand-d-elevated/60 text-brand-dark/30 dark:text-brand-d-muted/35 transition">
            ${d.pill}
          </button>
        `;
      }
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

  if (addBlockBtn) {
    const freeAfterCurrent = getFreeScheduleDays();
    const canAddMore = isCustom
      && state.regDays.length > 0
      && freeAfterCurrent.length > 0
      && (state.regScheduleBlocks.length + 1) < MAX_SCHEDULE_BLOCKS;

    addBlockBtn.classList.toggle('hidden', !canAddMore);
    addBlockBtn.classList.toggle('flex', canAddMore);

    if (canAddMore && addBlockLabel) {
      if (freeAfterCurrent.includes(5) && !freeAfterCurrent.some(d => d < 5)) {
        addBlockLabel.textContent = 'Agregar otro horario (ej. sábado)';
      } else if (freeAfterCurrent.length === 1 && freeAfterCurrent[0] === 6) {
        addBlockLabel.textContent = 'Agregar horario de domingo';
      } else {
        addBlockLabel.textContent = 'Agregar otro horario';
      }
    }
  }

  renderTimeWheelVisual('start', animateWheels);
  renderTimeWheelVisual('end', animateWheels);
  updateRegisterScheduleSummaryOnly();
}

function toggleRegisterScheduleMode(mode) {
  const nextMode = state.regScheduleMode === mode ? 'custom' : mode;
  if (nextMode === 'appointment' && state.regScheduleBlocks.length > 0) {
    const mergedDays = [...new Set([
      ...state.regScheduleBlocks.flatMap(b => b.days || []),
      ...state.regDays
    ])].sort((a, b) => a - b);
    state.regScheduleBlocks = [];
    state.regDays = mergedDays;
  }
  state.regScheduleMode = nextMode;
  renderRegisterScheduleUI();
}

function onOccupiedRegisterDayClick(dayIdx) {
  const label = WEEK_DAYS[dayIdx]?.short || 'Ese día';
  showToast(`${label} ya está en otro horario; tócalo arriba para editarlo`);
}

function toggleRegisterDay(dayIdx) {
  if (state.regScheduleMode === '24_7') {
    state.regScheduleMode = 'custom';
  }
  if (state.regScheduleMode === 'custom' && getOccupiedScheduleDays().has(dayIdx)) {
    onOccupiedRegisterDayClick(dayIdx);
    return;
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
  const occupied = state.regScheduleMode === 'custom' ? getOccupiedScheduleDays() : new Set();
  let target = [];
  if (preset === 'lv') target = [0, 1, 2, 3, 4];
  else if (preset === 'ls') target = [0, 1, 2, 3, 4, 5];
  else if (preset === 'all') target = [0, 1, 2, 3, 4, 5, 6];
  else if (preset === 'sd') target = [5, 6];
  else if (preset === 'rest') target = [0, 1, 2, 3, 4, 5, 6];

  state.regDays = target.filter(idx => !occupied.has(idx));
  if (state.regScheduleMode === 'custom' && state.regDays.length > 0) {
    state.regHoursActive = true;
  }
  renderRegisterScheduleUI();
}

function addRegisterScheduleBlock() {
  if (state.regScheduleMode !== 'custom') return;
  if (state.regDays.length === 0) {
    showToast('Primero selecciona al menos un día');
    return;
  }
  if (state.regScheduleBlocks.length + 1 >= MAX_SCHEDULE_BLOCKS) {
    showToast(`Puedes agregar hasta ${MAX_SCHEDULE_BLOCKS} horarios`);
    return;
  }

  state.regScheduleBlocks.push({
    days: [...state.regDays].sort((a, b) => a - b),
    start: state.regHoursActive ? state.regStartTime : DEFAULT_START_TIME,
    end: state.regHoursActive ? state.regEndTime : DEFAULT_END_TIME
  });
  state.regScheduleBlocks = normalizeScheduleBlocks(state.regScheduleBlocks);

  const occupied = getOccupiedScheduleDays();
  const remaining = WEEK_DAYS.map(d => d.idx).filter(idx => !occupied.has(idx));
  const weekdaysUsed = [0, 1, 2, 3, 4].some(d => occupied.has(d));

  // Sugerencia inteligente: si ya eligió días entre semana y Sábado está libre, precarga Sábado medio día
  if (weekdaysUsed && remaining.includes(5)) {
    state.regDays = [5];
    state.regStartTime = HALF_DAY_START_TIME;
    state.regEndTime = HALF_DAY_END_TIME;
    state.regHoursActive = true;
  } else if (remaining.length === 1) {
    state.regDays = [remaining[0]];
    state.regStartTime = HALF_DAY_START_TIME;
    state.regEndTime = HALF_DAY_END_TIME;
    state.regHoursActive = true;
  } else {
    state.regDays = [];
    state.regStartTime = DEFAULT_START_TIME;
    state.regEndTime = DEFAULT_END_TIME;
    state.regHoursActive = false;
  }

  renderRegisterScheduleUI(true);
}

function editRegisterScheduleBlock(idx) {
  if (idx < 0 || idx >= state.regScheduleBlocks.length) return;
  const target = state.regScheduleBlocks[idx];
  const nextSaved = state.regScheduleBlocks.filter((_, i) => i !== idx);

  // Guardar el bloque activo antes de cambiar si tenía días seleccionados
  if (state.regDays.length > 0) {
    nextSaved.push({
      days: [...state.regDays].sort((a, b) => a - b),
      start: state.regHoursActive ? state.regStartTime : DEFAULT_START_TIME,
      end: state.regHoursActive ? state.regEndTime : DEFAULT_END_TIME
    });
  }

  state.regScheduleBlocks = normalizeScheduleBlocks(nextSaved);
  state.regScheduleMode = 'custom';
  state.regDays = [...(target.days || [])];
  state.regStartTime = target.start || DEFAULT_START_TIME;
  state.regEndTime = target.end || DEFAULT_END_TIME;
  state.regHoursActive = Boolean(target.start || target.end);
  renderRegisterScheduleUI(true);
}

function removeRegisterScheduleBlock(idx) {
  if (idx < 0 || idx >= state.regScheduleBlocks.length) return;
  state.regScheduleBlocks.splice(idx, 1);
  renderRegisterScheduleUI();
}

function clearRegisterSchedule() {
  state.regScheduleMode = 'custom';
  state.regScheduleBlocks = [];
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
      ...getMapCircleStyle()
    }).addTo(registerMap);
  } else {
    registerCircle.setLatLng([state.regLat, state.regLng]);
    registerCircle.setRadius(radiusMeters);
    registerCircle.setStyle(getMapCircleStyle());
  }

  if (fitView) {
    registerMap.fitBounds(registerCircle.getBounds(), { padding: [20, 20], maxZoom: 15 });
  }
}

function updateRegisterLocationReadout() {
  const labelEl = document.getElementById('reg-location-label');
  const summaryRow = document.getElementById('reg-location-summary-row');
  const hintEl = document.getElementById('reg-map-hint');
  const hasCoords = typeof state.regLat === 'number' && typeof state.regLng === 'number';

  if (hintEl) {
    hintEl.classList.toggle('hidden', hasCoords);
  }

  if (!hasCoords) {
    if (summaryRow) {
      summaryRow.classList.add('hidden');
      summaryRow.classList.remove('flex');
    }
    if (labelEl) labelEl.textContent = '';
    return;
  }

  if (summaryRow) {
    summaryRow.classList.remove('hidden');
    summaryRow.classList.add('flex');
  }
  if (labelEl) {
    const base = state.regZoneLabel || 'Ubicación marcada en el mapa';
    labelEl.textContent = state.regNoTravel
      ? `${base} · Sin desplazamiento`
      : `${base} · Radio ${state.regRadiusKm} km`;
  }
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
      zoomControl: true,
      attributionControl: false
    });

    L.control.attribution({ prefix: false, position: 'bottomleft' }).addTo(registerMap);

    registerTileLayer = applyTileGroupToMap(registerMap, null, isDarkThemeActive());

    registerMap.on('click', ev => {
      setRegisterLocation(ev.latlng.lat, ev.latlng.lng);
    });
  } else {
    refreshActiveMapsTheme();
  }

  registerMap.invalidateSize();
}

async function setRegisterLocation(lat, lng, presetZoneLabel = '') {
  state.regLat = Number(lat.toFixed(6));
  state.regLng = Number(lng.toFixed(6));

  if (registerMap && typeof window.L !== 'undefined') {
    if (!registerMarker) {
      registerMarker = L.marker([state.regLat, state.regLng], {
        draggable: true,
        icon: createBrandMapPinIcon()
      }).addTo(registerMap);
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

  state.regZoneLabel = 'Ubicación marcada en el mapa';
  updateRegisterLocationReadout();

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
  const actionsWrap = document.getElementById('reg-address-actions');
  if (input) input.value = value || '';
  const hasVal = Boolean(String(value || '').trim());
  if (actionsWrap) {
    actionsWrap.classList.toggle('hidden', !hasVal);
    actionsWrap.classList.toggle('flex', hasVal);
  }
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
  const actionsWrap = document.getElementById('reg-address-actions');
  const hasVal = Boolean(trimmed);
  if (actionsWrap) {
    actionsWrap.classList.toggle('hidden', !hasVal);
    actionsWrap.classList.toggle('flex', hasVal);
  }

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
    searchBtn.classList.add('opacity-60');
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
      searchBtn.classList.remove('opacity-60');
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

  // Validar teléfonos adicionales opcionales
  const additionalPhones = [];
  const seenPhoneNumbers = new Set([whatsapp]);
  for (let i = 0; i < state.regExtraPhones.length; i++) {
    const extra = state.regExtraPhones[i];
    const extraInput = document.getElementById(`reg-extra-phone-input-${i}`);
    const extraDigits = String(extraInput ? extraInput.value : (extra.digits || '')).replace(/\D/g, '');
    if (extraDigits.length === 0) continue;

    const extraCountry = getPhoneCountry(extra.country || state.regPhoneCountry);
    const typeMeta = getExtraPhoneTypeMeta(extra.type);
    if (extraDigits.length < extraCountry.minDigits || extraDigits.length > extraCountry.maxDigits) {
      const reqLabel = extraCountry.minDigits === extraCountry.maxDigits
        ? `${extraCountry.maxDigits} dígitos`
        : `${extraCountry.minDigits} a ${extraCountry.maxDigits} dígitos`;
      showToast(`En el teléfono de ${typeMeta.label} ingresa ${reqLabel} para ${extraCountry.name} (+${extraCountry.dial})`);
      extraInput?.focus();
      return;
    }

    const fullExtra = `${extraCountry.dial}${extraDigits}`;
    if (seenPhoneNumbers.has(fullExtra)) {
      showToast(`El teléfono de ${typeMeta.label} está repetido`);
      extraInput?.focus();
      return;
    }
    seenPhoneNumbers.add(fullExtra);
    additionalPhones.push({ type: typeMeta.id, number: fullExtra });
  }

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
    cerrajeria: 'ernesto',
    limpieza: 'marisol',
    mecanica: 'oscar',
    clima: 'raul',
    tapiceria: 'teresa'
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
  const scheduleBlocks = scheduleMode === 'custom' ? collectRegisterScheduleBlocks() : [];
  const availableDays = scheduleBlocks.length > 0
    ? [...new Set(scheduleBlocks.flatMap(b => b.days))].sort((a, b) => a - b)
    : ((state.regScheduleMode !== '24_7' && state.regDays.length > 0) ? [...state.regDays] : []);
  const workStartTime = scheduleBlocks.length > 0
    ? (scheduleBlocks[0].start || '')
    : ((state.regScheduleMode === 'custom' && state.regHoursActive) ? state.regStartTime : '');
  const workEndTime = scheduleBlocks.length > 0
    ? (scheduleBlocks[0].end || '')
    : ((state.regScheduleMode === 'custom' && state.regHoursActive) ? state.regEndTime : '');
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
    additionalPhones,
    scheduleMode,
    availableDays,
    workStartTime,
    workEndTime,
    scheduleBlocks,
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
  state.regExtraPhones = [];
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
  closeAllFilterPanels();
  closeAboutModal();
  closeHireSheet();
  closeDrawer();
  if (state.mobileHeaderSearchOpen) closeMobileHeaderSearch();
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

// Indicador discreto de páginas en la fila deslizable de oficios
function renderTradesRailDotsHTML(totalCount, perPage = 4) {
  const pages = Math.max(1, Math.ceil(totalCount / perPage));
  if (pages <= 1) return '';
  return Array.from({ length: pages }, (_, idx) => `
    <button type="button" onclick="scrollTradesRail(${idx})" aria-label="Ver página ${idx + 1} de oficios"
      class="trades-rail-dot h-1.5 ${idx === 0 ? 'w-4 bg-brand-primary dark:bg-brand-d-primary' : 'w-1.5 bg-purple-200 dark:bg-brand-d-border'} rounded-full transition-all duration-200"></button>
  `).join('');
}

function syncTradesRailOverflow(el) {
  if (!el) return;
  const isMapRail = el.classList.contains('cham-map-trades-rail');
  if (!isMapRail) el.classList.remove('justify-center');
  const overflows = el.scrollWidth > el.clientWidth + 4;
  if (!isMapRail && !overflows) {
    el.classList.add('justify-center');
  }
  const dotsWrap = document.getElementById('trades-rail-dots');
  if (dotsWrap) {
    dotsWrap.classList.toggle('hidden', !overflows);
    dotsWrap.classList.toggle('flex', overflows);
  }
  syncTradesRailDots(el);
}

function syncTradesRailDots(el) {
  if (!el) return;
  state.tradesRailScrollLeft = el.scrollLeft;
  const dots = document.querySelectorAll('.trades-rail-dot');
  if (!dots.length) return;
  const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
  const ratio = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
  const page = dots.length > 1 ? Math.round(ratio * (dots.length - 1)) : 0;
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
  const dots = document.querySelectorAll('.trades-rail-dot');
  const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
  const targetLeft = dots.length > 1
    ? (maxScroll * page) / (dots.length - 1)
    : 0;
  rail.scrollTo({ left: targetLeft, behavior: 'smooth' });
}

function handleTradesRailWheel(e, el) {
  if (!el || el.scrollWidth <= el.clientWidth) return;
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    e.preventDefault();
    el.scrollLeft += e.deltaY;
  }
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

// Sombra y borde sutil en el encabezado translúcido al hacer scroll + buscador en escritorio + memoria de posición
function updateHeaderScrollState() {
  const header = document.getElementById('app-header');
  if (header) {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  if (
    !isRestoringExploreScroll
    && state.view === 'explore'
    && state.exploreMode === 'list'
    && !document.documentElement.classList.contains('cham-map-locked')
  ) {
    state.exploreListScrollY = window.scrollY || document.documentElement.scrollTop || 0;
  }
  syncHeaderDesktopSearch();
}

window.addEventListener('scroll', updateHeaderScrollState, { passive: true });
window.addEventListener('resize', () => {
  if (exploreMap) exploreMap.invalidateSize();
  syncTradesRailOverflow(document.getElementById('trades-rail'));
  syncHeaderDesktopSearch();
  syncAllScrollFadeEdges();
});
window.addEventListener('orientationchange', () => {
  setTimeout(() => {
    if (exploreMap) exploreMap.invalidateSize();
    syncTradesRailOverflow(document.getElementById('trades-rail'));
    syncAllScrollFadeEdges();
  }, 180);
});

// Inicialización y soporte para botón Atrás/Adelante del navegador y enlaces directos
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
window.addEventListener('popstate', applyRouteFromHash);
window.addEventListener('hashchange', applyRouteFromHash);
window.addEventListener('DOMContentLoaded', () => {
  if (!window.location.hash) {
    syncUrlHash(true);
  }
  applyRouteFromHash();
  updateHeaderScrollState();
  bindTimeWheels();
  syncFromSupabase();
});
