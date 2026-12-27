// =========================================================================
// OFICIOS, DATOS INICIALES, STORAGE Y SERVICIO DE SUPABASE (CHAM)
// =========================================================================

const STORAGE_KEY = 'cham_personas_confiables_state_v3';
const WORKER_MEDIA_BUCKET = 'worker-media';

const CATEGORIES = [
  {
    id: 'carpinteria',
    label: 'Carpintería',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="currentColor">
      <path d="M25.8 7.4L28.6 10.2C29.4 11 29.4 12.2 28.6 13L25.4 16.2L19.8 10.6L23 7.4C23.8 6.6 25 6.6 25.8 7.4ZM24.2 10.2L22.6 11.8L24.2 13.4L25.8 11.8L24.2 10.2ZM18.4 12L24 17.6L11.8 29.8L8.2 26.2L9.4 25L8 23.6L9.4 22.2L8 20.8L9.4 19.4L8 18L18.4 12Z"/>
    </svg>`
  },
  {
    id: 'plomeria',
    label: 'Plomería',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="currentColor">
      <path d="M16 9H24V11.5H21.5V15H23V27H19.5V18.5H15C13.6 18.5 12.5 19.6 12.5 21V22H9.5V21C9.5 18 12 15.5 15 15.5H18.5V11.5H16V9ZM11 24C11 24 8.5 26.6 8.5 28.2C8.5 29.6 9.6 30.7 11 30.7C12.4 30.7 13.5 29.6 13.5 28.2C13.5 26.6 11 24 11 24Z"/>
    </svg>`
  },
  {
    id: 'electricidad',
    label: 'Electricidad',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M13 24.5H23M14.5 28H21.5M18 6C13.3 6 9.5 9.8 9.5 14.5C9.5 17.5 11.1 20.1 13.5 21.5V23.5H22.5V21.5C24.9 20.1 26.5 17.5 26.5 14.5C26.5 9.8 22.7 6 18 6Z"/>
      <path d="M18.8 10.5L15.5 15.5H18.5L17.2 20L20.8 14.5H17.8L18.8 10.5Z" fill="currentColor" stroke="none"/>
    </svg>`
  },
  {
    id: 'albanileria',
    label: 'Albañilería',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-white" viewBox="0 0 36 36" fill="currentColor">
      <rect x="6" y="23" width="11" height="4.5" rx="1"/>
      <rect x="19" y="23" width="11" height="4.5" rx="1"/>
      <rect x="12" y="17" width="11" height="4.5" rx="1"/>
      <rect x="25" y="17" width="5" height="4.5" rx="1"/>
      <rect x="18" y="11" width="11" height="4.5" rx="1"/>
      <path d="M10.5 7.5L14.5 13.5L10.5 16.5L6.5 13.5L10.5 7.5Z"/>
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
  { id: 'cerrajeria', label: 'Cerrajería' },
  { id: 'limpieza', label: 'Limpieza' },
  { id: 'mecanica', label: 'Mecánica' },
  { id: 'clima', label: 'Aire acondicionado' },
  { id: 'tapiceria', label: 'Tapicería' },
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
