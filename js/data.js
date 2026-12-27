// =========================================================================
// OFICIOS, DATOS INICIALES, STORAGE Y SERVICIO DE SUPABASE (CHAM)
// =========================================================================

const STORAGE_KEY = 'cham_personas_confiables_state_v3';
const WORKER_MEDIA_BUCKET = 'worker-media';

const CATEGORIES = [
  {
    id: 'carpinteria',
    label: 'Carpintería',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <g transform="translate(0 1) rotate(-28 18 18)">
        <path d="M5 15.8L22.5 13V21.2L20.5 23.2L19 21.2L17 23.2L15.5 21.2L13.5 23.2L12 21.2L10 23.2L8.5 21.2L6.5 23.2L5 21.2Z"/>
        <path d="M22 12H28C29.6 12 30.8 13.2 30.8 14.8V20.8C30.8 22.4 29.6 23.6 28 23.6H23.8C22.8 23.6 22 22.8 22 21.8V12Z" fill="currentColor" stroke="none"/>
        <rect x="24.5" y="15" width="3.6" height="5.6" rx="1.4" class="fill-brand-primary dark:fill-brand-d-cta" stroke="none"/>
      </g>
    </svg>`
  },
  {
    id: 'plomeria',
    label: 'Plomería',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 8H24"/>
      <path d="M19 8V13.5"/>
      <path d="M27.5 14H17C13.7 14 11 16.7 11 20V20.5"/>
      <path d="M27.5 11.5V16.5"/>
      <path d="M11 23.2C11 23.2 8 26.2 8 28C8 29.7 9.3 31 11 31C12.7 31 14 29.7 14 28C14 26.2 11 23.2 11 23.2Z" fill="currentColor" stroke="none"/>
    </svg>`
  },
  {
    id: 'electricidad',
    label: 'Electricidad',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 6.5C13 6.5 9 10.4 9 15.2C9 18.4 10.8 21.1 13.4 22.5V24.8C13.4 25.5 14 26 14.7 26H21.3C22 26 22.6 25.5 22.6 24.8V22.5C25.2 21.1 27 18.4 27 15.2C27 10.4 23 6.5 18 6.5Z"/>
      <path d="M14.5 29.5H21.5"/>
      <path d="M19.2 10.8L14.6 16.8H18.2L16.8 21.5L21.6 15.2H18L19.2 10.8Z" fill="currentColor" stroke="none"/>
    </svg>`
  },
  {
    id: 'albanileria',
    label: 'Albañilería',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <rect x="6.5" y="9" width="23" height="18" rx="2.5"/>
      <path d="M6.5 15H29.5M6.5 21H29.5"/>
      <path d="M18 9V15M12.5 15V21M23.5 15V21M18 21V27"/>
    </svg>`
  },
  {
    id: 'pintura',
    label: 'Pintura',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="7" y="8" width="18" height="7" rx="2.5" fill="currentColor" stroke="none"/>
      <path d="M25 11.5H28V16.5L18 19.5V22.5"/>
      <rect x="15.5" y="22.5" width="5" height="7.5" rx="2" fill="currentColor" stroke="none"/>
    </svg>`
  },
  {
    id: 'jardineria',
    label: 'Jardinería',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 29V15"/>
      <path d="M18 21C18 14 23 9 29 9C29 15 24.5 21 18 21Z" fill="currentColor" stroke="none"/>
      <path d="M18 18C18 12.5 13.5 8.5 8 8.5C8 14 12 18 18 18Z" fill="currentColor" stroke="none" opacity="0.88"/>
      <path d="M12 29H24"/>
    </svg>`
  },
  {
    id: 'herreria',
    label: 'Herrería',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="13" cy="14" r="5.5"/>
      <path d="M17.2 18.2L27.5 28.5"/>
      <path d="M23.5 24.5L26.5 21.5"/>
      <path d="M26 27L29 24"/>
    </svg>`
  }
];

const DEFAULT_EXTRA_TRADE_ICON = `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M18 7L20.8 13.5L28 14.3L22.6 19L24.2 26L18 22.3L11.8 26L13.4 19L8 14.3L15.2 13.5L18 7Z" fill="currentColor" stroke="none"/>
</svg>`;

const EXTRA_TRADES = [
  {
    id: 'cerrajeria',
    label: 'Cerrajería',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="9.5" y="16.5" width="17" height="12.5" rx="3.2" fill="currentColor" stroke="none"/>
      <path d="M13 16.5V12.5C13 9.7 15.2 7.5 18 7.5C20.8 7.5 23 9.7 23 12.5V16.5"/>
      <circle cx="18" cy="22.5" r="1.8" class="fill-brand-primary dark:fill-brand-d-cta" stroke="none"/>
    </svg>`
  },
  {
    id: 'limpieza',
    label: 'Limpieza',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 7L18 14L25 16L18 18L16 25L14 18L7 16L14 14L16 7Z" fill="currentColor" stroke="none"/>
      <path d="M25.5 20L26.7 23.3L30 24.5L26.7 25.7L25.5 29L24.3 25.7L21 24.5L24.3 23.3L25.5 20Z" fill="currentColor" stroke="none" opacity="0.88"/>
    </svg>`
  },
  {
    id: 'mecanica',
    label: 'Mecánica',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M26.5 9.5C24.8 8.7 22.7 9 21.3 10.4C20 11.7 19.7 13.5 20.3 15.1L10.3 25.1C9.4 26 9.4 27.4 10.3 28.3C11.2 29.2 12.6 29.2 13.5 28.3L23.5 18.3C25.1 18.9 26.9 18.6 28.2 17.3C29.6 15.9 29.9 13.8 29.1 12.1L26.4 14.8L23.8 12.2L26.5 9.5Z" fill="currentColor" stroke="none"/>
    </svg>`
  },
  {
    id: 'clima',
    label: 'Aire acondicionado',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 7V29M7 18H29M10.5 10.5L25.5 25.5M25.5 10.5L10.5 25.5"/>
      <circle cx="18" cy="18" r="2.5" fill="currentColor" stroke="none"/>
    </svg>`
  },
  {
    id: 'tapiceria',
    label: 'Tapicería',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10 17V12.5C10 10.8 11.3 9.5 13 9.5H23C24.7 9.5 26 10.8 26 12.5V17"/>
      <rect x="7" y="16.5" width="22" height="8.5" rx="3" fill="currentColor" stroke="none"/>
      <path d="M10.5 25V28M25.5 25V28"/>
    </svg>`
  },
  { id: 'otro', label: 'Otro...' }
];

const INITIAL_DATA = {
  savedWorkerIds: ['maria'],
  workers: [
    {
      id: 'elena',
      name: 'Elena Vargas',
      nickname: '',
      trade: 'Carpintera y Maestra de taller',
      zone: 'Zona Centro',
      category: 'carpinteria',
      bio: 'Especialista en muebles a la medida, libreros, restauración de madera y acabados finos para el hogar.',
      availability: 'Lun – Sáb · 9:00 a 18:00',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: null,
      lng: null,
      rating: 4.5,
      reviewCount: 2,
      avatar: 'elena',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_alt',
          author: 'Ana L.',
          rating: 5,
          dateLabel: 'Reciente',
          text: 'Hizo los libreros de mi sala a la medida exacta, excelente acabado.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Jorge R.',
          rating: 4,
          dateLabel: 'Reciente',
          text: 'Muy clara con los costos y entregó antes de lo acordado.'
        }
      ]
    },
    {
      id: 'maria',
      name: 'María Martínez',
      nickname: '',
      trade: 'Plomera',
      zone: 'Zona Sur',
      category: 'plomeria',
      bio: 'Detección y reparación de fugas, instalación de calentadores solares, baños y mantenimiento hidráulico residencial.',
      availability: 'Lun – Dom · Urgencias disponibles',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: null,
      lng: null,
      rating: 4.3,
      reviewCount: 3,
      avatar: 'maria',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Valeria G.',
          rating: 5,
          dateLabel: 'Hace 2 días',
          text: 'Arregló mi baño en menos de 1 hora, la recomiendo'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Luis M.',
          rating: 4,
          dateLabel: 'Hace 1 semana',
          text: 'Detectó una fuga oculta sin romper de más. Súper honesta y rápida.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Carmen P.',
          rating: 4,
          dateLabel: 'Hace 2 semanas',
          text: 'Instaló nuestro calentador solar y nos explicó cómo cuidarlo.'
        }
      ]
    },
    {
      id: 'rosa',
      name: 'Rosa Morales',
      nickname: '',
      trade: 'Albañilería y mantenimiento',
      zone: 'Zona Norte',
      category: 'albanileria',
      bio: 'Resane de muros, impermeabilización, reparación de humedad y acabados de albañilería limpia y ordenada.',
      availability: 'Lun – Sáb · 8:00 a 17:00',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: null,
      lng: null,
      rating: 5.0,
      reviewCount: 2,
      avatar: 'rosa',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_alt',
          author: 'Patricia S.',
          rating: 5,
          dateLabel: 'Reciente',
          text: 'Resanó la humedad del patio y dejó todo limpio y ordenado.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Diego T.',
          rating: 5,
          dateLabel: 'Reciente',
          text: 'Gran experiencia y trato muy amable. Totalmente confiable.'
        }
      ]
    },
    {
      id: 'sofia',
      name: 'Sofía Herrera',
      nickname: '',
      trade: 'Electricista e Instalaciones',
      zone: 'Zona Poniente',
      category: 'electricidad',
      bio: 'Instalaciones eléctricas seguras, revisión de centros de carga, cableado residencial e iluminación LED.',
      availability: 'Lun – Sáb · 9:00 a 19:00',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: null,
      lng: null,
      rating: 4.5,
      reviewCount: 2,
      avatar: 'sofia',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Fernanda C.',
          rating: 5,
          dateLabel: 'Reciente',
          text: 'Cambió todo el cableado de la cocina con mucha seguridad y orden.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Raúl V.',
          rating: 4,
          dateLabel: 'Reciente',
          text: 'Puntual, resolutiva y con precios muy justos.'
        }
      ]
    },
    {
      id: 'mateo',
      name: 'Mateo Cruz',
      nickname: '',
      trade: 'Carpintero de puertas',
      zone: 'Zona Oriente',
      category: 'carpinteria',
      bio: 'Fabricación, ajuste y restauración de puertas de madera, marcos y cerraduras.',
      availability: 'Lun – Vie · 9:00 a 18:00',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: null,
      lng: null,
      rating: 5.0,
      reviewCount: 1,
      avatar: 'mateo',
      featured: false,
      reviews: [
        {
          clientAvatar: 'client_alt',
          author: 'Héctor D.',
          rating: 5,
          dateLabel: 'Reciente',
          text: 'Restauró la puerta principal de madera y quedó como nueva.'
        }
      ]
    },
    {
      id: 'lucia',
      name: 'Lucía Paredes',
      nickname: '',
      trade: 'Técnica Electricista',
      zone: 'Zona Centro',
      category: 'electricidad',
      bio: 'Mantenimiento eléctrico preventivo, cambio de contactos, lámparas y solución de cortocircuitos.',
      availability: 'Lun – Sáb · 10:00 a 19:00',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: null,
      lng: null,
      rating: 5.0,
      reviewCount: 1,
      avatar: 'lucia',
      featured: false,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Sofía B.',
          rating: 5,
          dateLabel: 'Reciente',
          text: 'Instaló lámparas LED y revisó el centro de carga en una tarde.'
        }
      ]
    },
    {
      id: 'javier',
      name: 'Javier Ramírez',
      nickname: 'Don Javi',
      trade: 'Pintor e Impermeabilizante',
      zone: 'Colonia Narvarte',
      category: 'pintura',
      bio: 'Pintura interior y exterior, acabados en pasta, resanes finos e impermeabilización garantizada sin manchar muebles.',
      availability: 'Lun – Sáb · 8:30 a 18:00',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.3948,
      lng: -99.1528,
      rating: 4.7,
      reviewCount: 3,
      avatar: 'javier',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Mariana V.',
          rating: 5,
          dateLabel: 'Hace 3 días',
          text: 'Pintó toda la sala y comedor en un fin de semana, cubrió cada mueble y dejó impecable.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Arturo S.',
          rating: 5,
          dateLabel: 'Hace 1 semana',
          text: 'Impermeabilizó la azotea antes de lluvias y cero goteras desde entonces.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Laura G.',
          rating: 4,
          dateLabel: 'Hace 2 semanas',
          text: 'Muy puntual y cumplidor con el presupuesto acordado.'
        }
      ]
    },
    {
      id: 'carmen',
      name: 'Carmen Delgado',
      nickname: 'Carmi',
      trade: 'Jardinera y Paisajismo',
      zone: 'Coyoacán',
      category: 'jardineria',
      bio: 'Diseño y cuidado de jardines, poda profesional, huertos en casa, riego por goteo y recuperación de plantas.',
      availability: 'Mar – Dom · 8:00 a 16:00',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.3467,
      lng: -99.1617,
      rating: 5.0,
      reviewCount: 2,
      avatar: 'carmen',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_alt',
          author: 'Beatriz H.',
          rating: 5,
          dateLabel: 'Hace 4 días',
          text: 'Revivió las plantas de mi terraza y nos armó un huerto de hierbas precioso.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Daniel P.',
          rating: 5,
          dateLabel: 'Hace 2 semanas',
          text: 'Sabe muchísimo de plantas y siempre deja todo barrido y ordenado.'
        }
      ]
    },
    {
      id: 'hector',
      name: 'Héctor Soto',
      nickname: 'El Maestro Soto',
      trade: 'Herrero y Cerrajero',
      zone: 'Zona Norte',
      category: 'herreria',
      bio: 'Fabricación y reparación de portones, protecciones, soldadura eléctrica y cambio de chapas de alta seguridad.',
      availability: 'Lun – Sáb · 9:00 a 19:00',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.482,
      lng: -99.126,
      rating: 4.5,
      reviewCount: 2,
      avatar: 'hector',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Óscar M.',
          rating: 5,
          dateLabel: 'Hace 5 días',
          text: 'Arregló las bisagras del zaguán y reforzó la chapa en menos de dos horas.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Claudia N.',
          rating: 4,
          dateLabel: 'Hace 3 semanas',
          text: 'Trabajo muy sólido y duradero, totalmente de confianza.'
        }
      ]
    },
    {
      id: 'diana',
      name: 'Diana Ortiz',
      nickname: 'Didi',
      trade: 'Plomera y Gas',
      zone: 'Colonia Del Valle',
      category: 'plomeria',
      bio: 'Instalación de estufas, boilers de paso, líneas de gas certificadas, llaves mezcladoras y mantenimiento preventivo.',
      availability: 'Lun – Sáb · 9:00 a 18:30',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.3834,
      lng: -99.1672,
      rating: 4.7,
      reviewCount: 3,
      avatar: 'diana',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_alt',
          author: 'Gaby R.',
          rating: 5,
          dateLabel: 'Hace 2 días',
          text: 'Instaló nuestro boiler de paso y revisó todas las conexiones de gas con mucha calma y seguridad.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Eduardo F.',
          rating: 5,
          dateLabel: 'Hace 1 semana',
          text: 'Súper clara para explicar el problema y cobró exactamente lo cotizado.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Paola T.',
          rating: 4,
          dateLabel: 'Hace 2 semanas',
          text: 'Excelente atención y puntualidad.'
        }
      ]
    }
  ],
  requests: [],
  updates: [
    {
      id: 'upd-1',
      type: 'recommendation',
      title: 'Nueva recomendación verificada',
      body: 'Valeria recomendó a María Martínez (Plomera) con 5 estrellas.',
      time: 'Hace 2 h',
      unread: false
    },
    {
      id: 'upd-2',
      type: 'community',
      title: 'Personas confiables cerca de ti',
      body: 'Encuentra y destaca a personas en las que puedes confiar para realizar oficios en tu comunidad.',
      time: 'Ayer',
      unread: false
    }
  ]
};

function formatRelativeDate(isoDate) {
  if (!isoDate) return 'Reciente';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Reciente';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 2) return 'Ahora';
  if (diffMins < 60) return `Hace ${diffMins} min`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `Hace ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Ayer';
  if (diffDays < 30) return `Hace ${diffDays} días`;
  return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
}

function loadAppData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(INITIAL_DATA);
    const parsed = JSON.parse(raw);
    return {
      savedWorkerIds: Array.isArray(parsed.savedWorkerIds) ? parsed.savedWorkerIds : INITIAL_DATA.savedWorkerIds,
      workers: Array.isArray(parsed.workers) && parsed.workers.length ? parsed.workers : INITIAL_DATA.workers,
      requests: Array.isArray(parsed.requests) ? parsed.requests : [],
      updates: Array.isArray(parsed.updates) ? parsed.updates : INITIAL_DATA.updates
    };
  } catch {
    return structuredClone(INITIAL_DATA);
  }
}

function saveAppData(currentState) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        savedWorkerIds: currentState.savedWorkerIds,
        workers: currentState.workers,
        requests: currentState.requests,
        updates: currentState.updates
      })
    );
  } catch {
    // Ignorar si el navegador bloquea almacenamiento local
  }
}

// =========================================================================
// SERVICIO DE DATOS Y STORAGE EN SUPABASE
// =========================================================================

function normalizeSupabaseWorker(row) {
  const rawReviews = Array.isArray(row.reviews) ? row.reviews : [];
  const sortedReviews = [...rawReviews].sort(
    (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
  );

  const reviewCount = sortedReviews.length;
  const avgRating = reviewCount > 0
    ? Number((sortedReviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0) / reviewCount).toFixed(1))
    : 0;

  return {
    id: row.id,
    name: row.name,
    nickname: row.nickname || '',
    trade: row.trade,
    zone: row.zone || '',
    category: row.category,
    bio: row.bio || '',
    availability: row.availability || '',
    whatsapp: row.whatsapp || '',
    photoUrl: row.photo_url || '',
    galleryUrls: Array.isArray(row.gallery_urls) ? row.gallery_urls.filter(Boolean) : [],
    lat: typeof row.lat === 'number' ? row.lat : null,
    lng: typeof row.lng === 'number' ? row.lng : null,
    rating: avgRating,
    reviewCount,
    avatar: row.avatar || 'lucia',
    featured: row.featured !== false,
    reviews: sortedReviews.map(r => ({
      id: r.id,
      clientAvatar: r.client_avatar || 'client_alt',
      author: r.author || 'Recomendación comunitaria',
      rating: Number(r.rating) || 5,
      dateLabel: formatRelativeDate(r.created_at),
      text: r.text
    }))
  };
}

async function fetchWorkersFromSupabase() {
  const client = getSupabaseClient();
  if (!client) return null;

  const { data, error } = await client
    .from('workers')
    .select('id, name, nickname, trade, zone, category, avatar, whatsapp, bio, availability, photo_url, gallery_urls, lat, lng, featured, created_at, reviews(id, author, client_avatar, rating, text, created_at)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[Supabase] Error al cargar perfiles:', error);
    throw error;
  }

  return (data || []).map(normalizeSupabaseWorker);
}

async function uploadWorkerImageToSupabase(file, folder = 'profiles') {
  const client = getSupabaseClient();
  if (!client || !file) return null;

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('La imagen supera el límite de 5 MB');
  }

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'jpg';
  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  const { error: uploadError } = await client.storage
    .from(WORKER_MEDIA_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || 'image/jpeg'
    });

  if (uploadError) {
    console.error('[Supabase Storage] Error al subir imagen:', uploadError);
    throw uploadError;
  }

  const { data } = client.storage.from(WORKER_MEDIA_BUCKET).getPublicUrl(filePath);
  return data?.publicUrl || null;
}

async function createWorkerInSupabase(worker) {
  const client = getSupabaseClient();
  if (!client) return { savedToCloud: false };

  const { error: workerError } = await client.from('workers').insert({
    id: worker.id,
    name: worker.name,
    nickname: worker.nickname || null,
    trade: worker.trade,
    zone: worker.zone || 'Tu comunidad',
    category: worker.category,
    avatar: worker.avatar,
    whatsapp: worker.whatsapp || null,
    bio: worker.bio || null,
    availability: worker.availability || 'Lun – Sáb',
    free_quote: false,
    photo_url: worker.photoUrl || null,
    gallery_urls: [],
    lat: typeof worker.lat === 'number' ? worker.lat : null,
    lng: typeof worker.lng === 'number' ? worker.lng : null,
    featured: true
  });

  if (workerError) {
    console.error('[Supabase] Error al crear perfil:', workerError);
    throw workerError;
  }

  return { savedToCloud: true };
}

async function createReviewInSupabase(workerId, review) {
  const client = getSupabaseClient();
  if (!client) return { savedToCloud: false };

  const { error } = await client.from('reviews').insert({
    worker_id: workerId,
    author: review.author || 'Vecino de la comunidad',
    client_avatar: review.clientAvatar || 'client_alt',
    rating: review.rating || 5,
    text: review.text
  });

  if (error) {
    console.error('[Supabase] Error al guardar recomendación:', error);
    throw error;
  }

  return { savedToCloud: true };
}

async function createHireRequestInSupabase(workerId, description, urgency) {
  const client = getSupabaseClient();
  if (!client) return { savedToCloud: false };

  const { error } = await client.from('hire_requests').insert({
    worker_id: workerId,
    description,
    urgency
  });

  if (error) {
    console.error('[Supabase] Error al guardar solicitud:', error);
    throw error;
  }

  return { savedToCloud: true };
}
