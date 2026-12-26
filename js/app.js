// =========================================================================
// LÓGICA PRINCIPAL DE LA APLICACIÓN Y PERFILES PÚBLICOS
// =========================================================================

const persisted = loadAppData();

const state = {
  view: 'explore', // 'explore' | 'profile' | 'messages' | 'chat' | 'updates' | 'saved'
  previousView: 'explore',
  selectedCategory: null,
  selectedWorkerId: null,
  selectedChatId: null,
  activeReviewIndex: 0,
  hireUrgency: 'Hoy',
  newReviewStars: 5,
  savedWorkerIds: persisted.savedWorkerIds,
  workers: persisted.workers,
  chats: persisted.chats,
  updates: persisted.updates
};

const BASE_TITLE = 'Oficios Confiables — Personas recomendadas por ti';
const THEME_STORAGE_KEY = 'oficios_theme';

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
// UTILIDADES DE SEGURIDAD Y URLS PÚBLICAS
// =========================================================================

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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

function getPublicProfileUrl(workerId) {
  const base = window.location.href.split('#')[0];
  return `${base}#perfil/${encodeURIComponent(workerId)}`;
}

function syncUrlHash() {
  let targetHash = '#explora';
  if (state.view === 'profile' && state.selectedWorkerId) {
    targetHash = `#perfil/${encodeURIComponent(state.selectedWorkerId)}`;
  } else if (state.view === 'messages') {
    targetHash = '#mensajes';
  } else if (state.view === 'chat' && state.selectedChatId) {
    targetHash = `#chat/${encodeURIComponent(state.selectedChatId)}`;
  } else if (state.view === 'updates') {
    targetHash = '#updates';
  } else if (state.view === 'saved') {
    targetHash = '#guardados';
  }

  if (window.location.hash !== targetHash) {
    history.replaceState(null, '', targetHash);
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
      state.activeReviewIndex = 0;
    } else {
      state.view = 'explore';
    }
  } else if (hash === 'mensajes') {
    state.view = 'messages';
  } else if (hash.startsWith('chat/')) {
    const chatId = hash.slice('chat/'.length);
    const chat = state.chats.find(c => c.id === chatId);
    if (chat) {
      state.view = 'chat';
      state.selectedChatId = chatId;
      chat.unread = 0;
    } else {
      state.view = 'messages';
    }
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
    state.activeReviewIndex = 0;
  }
  if (view === 'chat' && params.chatId) {
    state.selectedChatId = params.chatId;
    const chat = state.chats.find(c => c.id === params.chatId);
    if (chat) chat.unread = 0;
  }
  if (view === 'updates') {
    state.updates.forEach(u => { u.unread = false; });
  }

  saveAppData(state);
  syncUrlHash();
  render();
}

function goBack() {
  if (state.view === 'chat') {
    navigateTo('messages');
  } else {
    navigateTo('explore');
  }
}

function render() {
  const main = document.getElementById('main-content');
  const btnBack = document.getElementById('btn-back');
  const bottomNav = document.getElementById('bottom-nav');

  const showBack = ['profile', 'chat', 'saved'].includes(state.view);
  btnBack.classList.toggle('hidden', !showBack);

  const hideBottomNav = ['profile', 'chat'].includes(state.view);
  bottomNav.classList.toggle('hidden', hideBottomNav);

  updateBadgesAndNav();

  if (state.view === 'explore') {
    document.title = BASE_TITLE;
    main.innerHTML = renderExploreView();
  } else if (state.view === 'profile') {
    const worker = state.workers.find(w => w.id === state.selectedWorkerId) || state.workers[0];
    document.title = worker ? `${worker.name} — ${worker.trade} | Oficios Confiables` : BASE_TITLE;
    main.innerHTML = renderProfileView();
  } else if (state.view === 'messages') {
    document.title = `Mensajes | ${BASE_TITLE}`;
    main.innerHTML = renderMessagesView();
  } else if (state.view === 'chat') {
    document.title = `Chat | ${BASE_TITLE}`;
    main.innerHTML = renderChatView();
    scrollChatToBottom();
  } else if (state.view === 'updates') {
    document.title = `Updates | ${BASE_TITLE}`;
    main.innerHTML = renderUpdatesView();
  } else if (state.view === 'saved') {
    document.title = `Mis guardados | ${BASE_TITLE}`;
    main.innerHTML = renderSavedView();
  }

  main.scrollTop = 0;
}

function updateBadgesAndNav() {
  document.querySelectorAll('.nav-item').forEach(btn => {
    const tab = btn.dataset.tab;
    const isActive = (state.view === tab) || (state.view === 'chat' && tab === 'messages');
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

  const totalUnreadMsg = state.chats.reduce((acc, c) => acc + c.unread, 0);
  const msgBadge = document.getElementById('msg-badge');
  if (totalUnreadMsg > 0) {
    msgBadge.textContent = totalUnreadMsg;
    msgBadge.classList.remove('hidden');
  } else {
    msgBadge.classList.add('hidden');
  }

  const hasUnreadUpdates = state.updates.some(u => u.unread);
  document.getElementById('updates-badge').classList.toggle('hidden', !hasUnreadUpdates);
  document.getElementById('saved-count-badge').textContent = state.savedWorkerIds.length;
}

// =========================================================================
// PANTALLA 1: EXPLORA
// =========================================================================

function toggleCategory(catId) {
  state.selectedCategory = state.selectedCategory === catId ? null : catId;
  render();
}

function renderExploreView() {
  const visibleWorkers = state.selectedCategory
    ? state.workers.filter(w => w.category === state.selectedCategory)
    : state.workers.filter(w => w.featured);

  const activeCatObj = CATEGORIES.find(c => c.id === state.selectedCategory);

  return `
    <div class="px-5 pt-2 pb-6 flex flex-col min-h-full justify-between view-enter">
      <div>
        <div class="flex items-center justify-between gap-2 mb-5">
          ${CATEGORIES.map(cat => {
            const isSelected = state.selectedCategory === cat.id;
            return `
              <button onclick="toggleCategory('${cat.id}')" aria-label="${cat.label}" title="${cat.label}"
                class="w-[68px] h-[68px] rounded-full bg-brand-primary dark:bg-brand-d-cta dark:ring-1 dark:ring-white/10 flex items-center justify-center shadow-sm hover:opacity-95 active:scale-95 transition-all duration-200 ${isSelected ? 'category-active' : ''}">
                ${cat.icon}
              </button>
            `;
          }).join('')}
        </div>

        ${activeCatObj ? `
          <div class="flex items-center justify-between bg-brand-surface dark:bg-brand-d-surface dark:border dark:border-brand-d-border px-3.5 py-2 rounded-2xl mb-4">
            <span class="text-xs font-semibold text-brand-dark dark:text-brand-d-text">Mostrando: <span class="text-brand-primary dark:text-brand-d-primary">${escapeHtml(activeCatObj.label)}</span></span>
            <button onclick="toggleCategory('${activeCatObj.id}')" class="text-xs font-bold text-brand-primary dark:text-brand-d-primary hover:underline">Ver todos</button>
          </div>
        ` : ''}

        <div class="grid grid-cols-2 gap-x-5 gap-y-5">
          ${visibleWorkers.map(worker => `
            <button onclick="navigateTo('profile', { workerId: '${escapeHtml(worker.id)}' })"
              class="flex flex-col items-center group focus:outline-none text-center">
              <div class="w-full aspect-square max-w-[154px] rounded-full overflow-hidden shadow-sm dark:ring-2 dark:ring-white/10 group-hover:scale-[1.03] group-active:scale-95 transition-transform duration-200">
                ${getAvatarSVG(worker.avatar)}
              </div>
              <div class="mt-2.5 flex items-center justify-center gap-1 text-[17px] font-medium text-brand-dark dark:text-brand-d-text">
                <span>${worker.rating.toFixed(1)}</span>
                <svg class="w-4 h-4 text-brand-primary dark:text-brand-d-primary -mt-0.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                <span>(${worker.reviewCount})</span>
              </div>
              <p class="text-[11px] font-semibold text-brand-dark/70 dark:text-brand-d-text/90 leading-tight mt-0.5 truncate w-full">${escapeHtml(worker.name)}</p>
              <p class="text-[10px] text-brand-primary/80 dark:text-brand-d-muted leading-tight truncate w-full">${escapeHtml(worker.trade)}</p>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="mt-6 pt-2 text-center">
        <h2 class="text-[22px] leading-[1.2] font-semibold text-brand-dark dark:text-brand-d-text tracking-tight">
          Personas confiables<br />recomendadas por ti
        </h2>
      </div>
    </div>
  `;
}

// =========================================================================
// PANTALLA 2: PERFIL PÚBLICO DETALLADO
// =========================================================================

function renderStarsRow(rating) {
  const fullStars = Math.floor(rating);
  let html = '';
  for (let i = 1; i <= 5; i++) {
    if (i <= fullStars) {
      html += `
        <svg class="w-7 h-7 text-brand-primary dark:text-brand-d-primary" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>`;
    } else {
      html += `
        <svg class="w-7 h-7 text-brand-primary dark:text-brand-d-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>`;
    }
  }
  return html;
}

function setReviewIndex(idx) {
  state.activeReviewIndex = idx;
  render();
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
  const shareText = `Te recomiendo a ${worker.name} (${worker.trade}) en Oficios Confiables:`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: `${worker.name} — ${worker.trade}`,
        text: shareText,
        url
      });
      return;
    } catch {
      // Si el usuario cancela o falla, intentamos copiar el enlace
    }
  }

  try {
    await navigator.clipboard.writeText(url);
    showToast('Enlace del perfil público copiado');
  } catch {
    showToast('Perfil público listo en la barra de direcciones');
  }
}

function renderProfileView() {
  const worker = state.workers.find(w => w.id === state.selectedWorkerId) || state.workers[1] || state.workers[0];
  const review = worker.reviews[state.activeReviewIndex] || worker.reviews[0];
  const isSaved = state.savedWorkerIds.includes(worker.id);

  return `
    <div class="px-6 pt-2 pb-8 flex flex-col items-center min-h-full justify-between view-enter">
      <div class="w-full flex flex-col items-center">
        <div class="relative mb-4">
          <div class="w-[216px] h-[216px] rounded-full overflow-hidden shadow-md dark:ring-2 dark:ring-white/10">
            ${getAvatarSVG(worker.avatar)}
          </div>
          <!-- Botón compartir perfil público -->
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
          <!-- Botón discreto de guardar -->
          <button onclick="toggleSaveWorker('${escapeHtml(worker.id)}')" aria-label="Guardar perfil" title="Guardar perfil"
            class="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-white dark:bg-brand-d-surface dark:border dark:border-brand-d-border shadow-md flex items-center justify-center text-brand-primary dark:text-brand-d-primary hover:bg-brand-surface dark:hover:bg-brand-d-elevated active:scale-95 transition">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
            </svg>
          </button>
        </div>

        <h1 class="text-[32px] font-bold text-brand-dark dark:text-brand-d-text leading-tight text-center tracking-tight">
          ${escapeHtml(worker.name)}
        </h1>

        <p class="text-[20px] font-medium text-brand-dark dark:text-brand-d-muted mt-0.5 text-center">
          ${escapeHtml(worker.trade)}
        </p>

        ${worker.zone ? `
          <span class="mt-1.5 inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-brand-surface dark:bg-brand-d-surface dark:border dark:border-brand-d-border text-xs font-semibold text-brand-primary dark:text-brand-d-primary">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
            ${escapeHtml(worker.zone)}
          </span>
        ` : ''}

        <div class="flex items-center justify-center gap-2 mt-3 mb-6">
          <span class="text-[24px] font-medium text-brand-dark dark:text-brand-d-text mr-1">${worker.rating.toFixed(1)}</span>
          <div class="flex items-center gap-0.5">
            ${renderStarsRow(worker.rating)}
          </div>
          <span class="text-[24px] font-medium text-brand-dark dark:text-brand-d-text ml-1">(${worker.reviewCount})</span>
        </div>

        <div class="w-full flex items-center gap-4 px-1">
          <div class="w-[76px] h-[76px] rounded-full overflow-hidden shrink-0 shadow-sm dark:ring-2 dark:ring-white/10">
            ${getAvatarSVG(review.clientAvatar)}
          </div>
          <div class="flex-1 text-center">
            <p class="text-[15px] font-semibold text-brand-dark dark:text-brand-d-text leading-snug">
              “${escapeHtml(review.text)}”
            </p>
            <p class="text-[11px] text-brand-primary/80 dark:text-brand-d-muted mt-1 font-medium">— ${escapeHtml(review.author)}</p>
          </div>
        </div>

        <div class="w-full flex items-center justify-between mt-4 px-2">
          <div class="flex items-center gap-1.5">
            ${worker.reviews.map((_, idx) => `
              <button onclick="setReviewIndex(${idx})" aria-label="Reseña ${idx + 1}"
                class="h-2 rounded-full transition-all ${idx === state.activeReviewIndex ? 'w-5 bg-brand-primary dark:bg-brand-d-primary' : 'w-2 bg-purple-200 dark:bg-brand-d-border hover:bg-purple-300 dark:hover:bg-brand-d-accent'}"></button>
            `).join('')}
          </div>
          <button onclick="openReviewModal()"
            class="text-xs font-semibold text-brand-primary dark:text-brand-d-primary hover:underline py-1 px-2 rounded-lg hover:bg-brand-surface dark:hover:bg-brand-d-surface transition">
            + Dejar recomendación
          </button>
        </div>
      </div>

      <div class="w-full mt-7">
        <button onclick="openHireSheet('${escapeHtml(worker.id)}')"
          class="w-full py-4 rounded-full bg-brand-primary dark:bg-brand-d-cta text-white text-[24px] font-bold shadow-md hover:bg-brand-dark dark:hover:bg-brand-d-cta-hover active:scale-[0.98] transition">
          Contratar
        </button>
      </div>
    </div>
  `;
}

// =========================================================================
// PESTAÑA MENSAJES Y VISTA DE CHAT INTERACTIVO
// =========================================================================

function renderMessagesView() {
  return `
    <div class="px-5 pt-2 pb-6 view-enter">
      <h2 class="text-xl font-bold text-brand-dark dark:text-brand-d-text mb-4">Mensajes</h2>
      ${state.chats.length === 0 ? `
        <div class="text-center py-14">
          <p class="text-sm text-brand-dark/60 dark:text-brand-d-muted">Aún no tienes conversaciones.<br/>Contrata a una persona desde Explora para iniciar.</p>
        </div>
      ` : `
        <div class="space-y-3">
          ${state.chats.map(chat => {
            const worker = state.workers.find(w => w.id === chat.workerId);
            if (!worker) return '';
            const lastMsg = chat.messages[chat.messages.length - 1];
            return `
              <button onclick="navigateTo('chat', { chatId: '${escapeHtml(chat.id)}' })"
                class="w-full flex items-center gap-3.5 p-3 rounded-2xl bg-brand-surface/60 dark:bg-brand-d-surface dark:border dark:border-brand-d-border hover:bg-brand-surface dark:hover:bg-brand-d-elevated active:scale-[0.99] transition text-left">
                <div class="w-14 h-14 rounded-full overflow-hidden shrink-0 shadow-sm dark:ring-1 dark:ring-white/10">
                  ${getAvatarSVG(worker.avatar)}
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between">
                    <span class="font-bold text-sm text-brand-dark dark:text-brand-d-text truncate">${escapeHtml(worker.name)}</span>
                    <span class="text-[11px] text-brand-dark/50 dark:text-brand-d-muted/80">${escapeHtml(lastMsg.time)}</span>
                  </div>
                  <p class="text-xs text-brand-primary dark:text-brand-d-primary font-medium">${escapeHtml(worker.trade)}</p>
                  <p class="text-xs text-brand-dark/75 dark:text-brand-d-muted truncate mt-0.5">${escapeHtml(lastMsg.text)}</p>
                </div>
                ${chat.unread > 0 ? `<span class="w-5 h-5 rounded-full bg-brand-primary dark:bg-brand-d-cta text-white text-[10px] font-bold flex items-center justify-center shrink-0">${chat.unread}</span>` : ''}
              </button>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;
}

function renderChatView() {
  const chat = state.chats.find(c => c.id === state.selectedChatId);
  if (!chat) return '';
  const worker = state.workers.find(w => w.id === chat.workerId);
  if (!worker) return '';

  return `
    <div class="flex flex-col h-full view-enter">
      <div class="px-5 py-2.5 border-b border-purple-100 dark:border-brand-d-border flex items-center gap-3 bg-white dark:bg-brand-d-bg shrink-0">
        <div class="w-10 h-10 rounded-full overflow-hidden shrink-0 dark:ring-1 dark:ring-white/10">
          ${getAvatarSVG(worker.avatar)}
        </div>
        <div>
          <h3 class="font-bold text-sm text-brand-dark dark:text-brand-d-text leading-tight">${escapeHtml(worker.name)}</h3>
          <p class="text-[11px] text-brand-primary dark:text-brand-d-primary font-medium">${escapeHtml(worker.trade)} • En línea</p>
        </div>
      </div>

      <div id="chat-messages-box" class="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-brand-bg/40 dark:bg-brand-d-bg">
        ${chat.messages.map(m => `
          <div class="flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}">
            <div class="max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-snug ${
              m.sender === 'user'
                ? 'bg-brand-primary dark:bg-brand-d-cta text-white rounded-br-sm'
                : 'bg-white dark:bg-brand-d-surface text-brand-dark dark:text-brand-d-text border border-purple-100 dark:border-brand-d-border rounded-bl-sm shadow-sm'
            }">
              <p>${escapeHtml(m.text)}</p>
              <span class="block text-[10px] mt-1 ${m.sender === 'user' ? 'text-purple-200 text-right' : 'text-brand-dark/45 dark:text-brand-d-muted/70'}">${escapeHtml(m.time)}</span>
            </div>
          </div>
        `).join('')}
      </div>

      <form onsubmit="sendChatMessage(event)" class="p-3 bg-white dark:bg-brand-d-surface border-t border-purple-100 dark:border-brand-d-border flex items-center gap-2 shrink-0">
        <input id="chat-input" type="text" required placeholder="Escribe un mensaje..."
          class="flex-1 rounded-full bg-brand-surface dark:bg-brand-d-elevated px-4 py-2.5 text-sm text-brand-dark dark:text-brand-d-text placeholder-brand-dark/45 dark:placeholder-brand-d-muted/60 focus:outline-none focus:ring-2 focus:ring-brand-primary dark:focus:ring-brand-d-primary" />
        <button type="submit" aria-label="Enviar"
          class="w-10 h-10 rounded-full bg-brand-primary dark:bg-brand-d-cta text-white flex items-center justify-center hover:bg-brand-dark dark:hover:bg-brand-d-cta-hover active:scale-95 transition shrink-0">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
        </button>
      </form>
    </div>
  `;
}

function scrollChatToBottom() {
  setTimeout(() => {
    const box = document.getElementById('chat-messages-box');
    if (box) box.scrollTop = box.scrollHeight;
  }, 50);
}

function sendChatMessage(e) {
  e.preventDefault();
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;

  const chat = state.chats.find(c => c.id === state.selectedChatId);
  if (!chat) return;

  chat.messages.push({ sender: 'user', text, time: 'Ahora' });
  input.value = '';
  saveAppData(state);
  render();

  const replies = [
    '¡Perfecto! Me queda muy bien ese horario. ¿Me compartes tu colonia aproximada?',
    'Claro que sí, llevo toda la herramienta necesaria para revisarlo sin costo extra.',
    '¡Muchas gracias por escribir! Te confirmo en unos minutos mi hora exacta de llegada.'
  ];
  const randomReply = replies[Math.floor(Math.random() * replies.length)];

  setTimeout(() => {
    chat.messages.push({ sender: 'worker', text: randomReply, time: 'Ahora' });
    if (state.view === 'chat' && state.selectedChatId === chat.id) {
      saveAppData(state);
      render();
    } else {
      chat.unread += 1;
      saveAppData(state);
      updateBadgesAndNav();
    }
  }, 950);
}

// =========================================================================
// PESTAÑA UPDATES Y GUARDADOS
// =========================================================================

function renderUpdatesView() {
  return `
    <div class="px-5 pt-2 pb-6 view-enter">
      <h2 class="text-xl font-bold text-brand-dark dark:text-brand-d-text mb-4">Updates</h2>
      <div class="space-y-3">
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
                <span class="text-[11px] text-brand-dark/50 dark:text-brand-d-muted/80 shrink-0">${escapeHtml(u.time)}</span>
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
    <div class="px-5 pt-2 pb-6 view-enter">
      <h2 class="text-xl font-bold text-brand-dark dark:text-brand-d-text mb-4">Mis guardados</h2>
      ${saved.length === 0 ? `
        <p class="text-sm text-brand-dark/60 dark:text-brand-d-muted text-center py-12">Aún no has guardado ningún perfil.</p>
      ` : `
        <div class="space-y-3">
          ${saved.map(w => `
            <button onclick="navigateTo('profile', { workerId: '${escapeHtml(w.id)}' })"
              class="w-full flex items-center gap-3.5 p-3 rounded-2xl bg-brand-surface/60 dark:bg-brand-d-surface dark:border dark:border-brand-d-border hover:bg-brand-surface dark:hover:bg-brand-d-elevated transition text-left">
              <div class="w-14 h-14 rounded-full overflow-hidden shrink-0 dark:ring-1 dark:ring-white/10">${getAvatarSVG(w.avatar)}</div>
              <div class="flex-1">
                <h4 class="font-bold text-sm text-brand-dark dark:text-brand-d-text">${escapeHtml(w.name)}</h4>
                <p class="text-xs text-brand-primary dark:text-brand-d-primary font-medium">${escapeHtml(w.trade)}</p>
                <p class="text-xs text-brand-dark/70 dark:text-brand-d-muted mt-0.5">${w.rating.toFixed(1)} ★ (${w.reviewCount})</p>
              </div>
            </button>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

// =========================================================================
// FLUJOS INTERACTIVOS: CONTRATAR, RESEÑAR, REGISTRAR, DRAWER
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
  sheet.classList.add('translate-y-full');
  setTimeout(() => overlay.classList.add('hidden'), 280);
}

function selectUrgency(value) {
  state.hireUrgency = value;
  document.querySelectorAll('.urgency-btn').forEach(btn => {
    const active = btn.dataset.urgency === value;
    btn.className = `urgency-btn py-2.5 px-2 rounded-xl text-xs font-semibold border transition ${
      active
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

  // Guardar solicitud en Supabase en segundo plano si está configurado
  createHireRequestInSupabase(worker.id, desc, urgency).catch(() => {
    // Continúa sin bloquear la conversación local
  });

  let chat = state.chats.find(c => c.workerId === worker.id);
  const userMsg = `Hola ${worker.name.split(' ')[0]}, necesito ayuda (${urgency}): ${desc}`;

  if (!chat) {
    chat = {
      id: 'chat-' + worker.id + '-' + Date.now(),
      workerId: worker.id,
      unread: 0,
      messages: [{ sender: 'user', text: userMsg, time: 'Ahora' }]
    };
    state.chats.unshift(chat);
  } else {
    chat.messages.push({ sender: 'user', text: userMsg, time: 'Ahora' });
  }

  state.updates.unshift({
    id: 'upd-' + Date.now(),
    type: 'hire',
    title: `Solicitud enviada a ${worker.name}`,
    body: `Urgencia: ${urgency}. "${desc}"`,
    time: 'Ahora',
    unread: true
  });

  saveAppData(state);
  closeHireSheet();
  showToast('¡Solicitud enviada! Abriendo chat...');

  setTimeout(() => {
    chat.messages.push({
      sender: 'worker',
      text: `¡Hola! Recibí tu solicitud para "${urgency}". Con mucho gusto te atiendo, ¿a qué hora te viene bien?`,
      time: 'Ahora'
    });
    if (state.view === 'chat' && state.selectedChatId === chat.id) {
      saveAppData(state);
      render();
    } else {
      chat.unread += 1;
      saveAppData(state);
      updateBadgesAndNav();
    }
  }, 1100);

  setTimeout(() => {
    navigateTo('chat', { chatId: chat.id });
  }, 320);
}

// Modal: Dejar recomendación
function openReviewModal() {
  state.newReviewStars = 5;
  document.getElementById('new-review-text').value = '';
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
  const worker = state.workers.find(w => w.id === state.selectedWorkerId);
  if (!worker || !text) return;

  const submitBtn = e.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Guardando...';
  }

  const newReview = {
    clientAvatar: 'client_alt',
    author: 'Tú',
    rating: state.newReviewStars,
    text
  };

  let cloudFailed = false;
  try {
    await createReviewInSupabase(worker.id, newReview);
  } catch {
    cloudFailed = true;
  }

  worker.reviews.unshift(newReview);
  worker.reviewCount += 1;
  worker.rating = Number((((worker.rating * (worker.reviewCount - 1)) + state.newReviewStars) / worker.reviewCount).toFixed(1));
  state.activeReviewIndex = 0;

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

// Modal: Registrar un oficio (crea un perfil público)
function openRegisterModal() {
  document.getElementById('register-modal').classList.remove('hidden');
}

function closeRegisterModal() {
  document.getElementById('register-modal').classList.add('hidden');
}

async function submitRegisterWorker(e) {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const trade = document.getElementById('reg-trade').value.trim();
  const zone = (document.getElementById('reg-zone')?.value || '').trim();
  const category = document.getElementById('reg-category').value;
  const reviewText = document.getElementById('reg-review').value.trim();

  if (!name || !trade || !reviewText) return;

  const submitBtn = e.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Publicando...';
  }

  let baseSlug = slugify(name);
  let uniqueId = baseSlug;
  let counter = 2;
  while (state.workers.some(w => w.id === uniqueId)) {
    uniqueId = `${baseSlug}-${counter++}`;
  }

  const avatarByCategory = {
    carpinteria: 'mateo',
    plomeria: 'maria',
    electricidad: 'lucia',
    albanileria: 'rosa'
  };

  const firstReview = {
    clientAvatar: 'client_alt',
    author: 'Recomendación comunitaria',
    rating: 5,
    text: reviewText
  };

  const newWorker = {
    id: uniqueId,
    name,
    trade,
    zone: zone || 'Tu comunidad',
    category,
    rating: 5.0,
    reviewCount: 1,
    avatar: avatarByCategory[category] || 'lucia',
    featured: true,
    reviews: [firstReview]
  };

  let cloudSaved = false;
  let cloudFailed = false;
  try {
    const res = await createWorkerInSupabase(newWorker, firstReview);
    cloudSaved = Boolean(res?.savedToCloud);
  } catch {
    cloudFailed = true;
  }

  state.workers.unshift(newWorker);
  state.updates.unshift({
    id: 'upd-' + Date.now(),
    type: 'community',
    title: 'Nuevo perfil público creado',
    body: `${name} (${trade}) ya tiene perfil público y es visible en Explora.`,
    time: 'Ahora',
    unread: true
  });

  document.getElementById('reg-name').value = '';
  document.getElementById('reg-trade').value = '';
  if (document.getElementById('reg-zone')) document.getElementById('reg-zone').value = '';
  document.getElementById('reg-review').value = '';

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Publicar perfil público';
  }

  saveAppData(state);
  closeRegisterModal();
  state.selectedCategory = null;
  navigateTo('profile', { workerId: newWorker.id });

  if (cloudFailed) {
    showToast('Perfil guardado localmente (revisa Supabase)');
  } else if (cloudSaved) {
    showToast(`¡Perfil público de ${name} publicado en la nube!`);
  } else {
    showToast(`¡Perfil público de ${name} creado!`);
  }
}

// Modal: Acerca de
function openAboutModal() {
  document.getElementById('about-modal').classList.remove('hidden');
}

function closeAboutModal() {
  document.getElementById('about-modal').classList.add('hidden');
}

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
  }, 2400);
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
    el.innerHTML = `<span class="w-2 h-2 rounded-full bg-brand-primary/60"></span> Modo local (sin Supabase)`;
  }
}

async function syncFromSupabase() {
  if (!isSupabaseConfigured()) {
    updateCloudStatusBadge('local');
    return;
  }

  try {
    const cloudWorkers = await fetchWorkersFromSupabase();
    if (Array.isArray(cloudWorkers) && cloudWorkers.length > 0) {
      state.workers = cloudWorkers;
      saveAppData(state);
    }
    updateCloudStatusBadge('connected');
    applyRouteFromHash();
  } catch {
    updateCloudStatusBadge('error');
  }
}

// Inicialización y soporte para enlaces directos a perfiles públicos
window.addEventListener('hashchange', applyRouteFromHash);
window.addEventListener('DOMContentLoaded', () => {
  applyRouteFromHash();
  syncFromSupabase();
});
