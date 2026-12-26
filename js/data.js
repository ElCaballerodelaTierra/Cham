// =========================================================================
// CATEGORÍAS Y DATOS INICIALES + PERSISTENCIA LOCAL
// =========================================================================

const STORAGE_KEY = 'oficios_confiables_state_v1';

const CATEGORIES = [
  {
    id: 'carpinteria',
    label: 'Carpintería',
    icon: `<svg class="w-9 h-9 text-purple-100" viewBox="0 0 36 36" fill="currentColor">
      <path d="M25.8 7.4L28.6 10.2C29.4 11 29.4 12.2 28.6 13L25.4 16.2L19.8 10.6L23 7.4C23.8 6.6 25 6.6 25.8 7.4ZM24.2 10.2L22.6 11.8L24.2 13.4L25.8 11.8L24.2 10.2ZM18.4 12L24 17.6L11.8 29.8L8.2 26.2L9.4 25L8 23.6L9.4 22.2L8 20.8L9.4 19.4L8 18L18.4 12Z"/>
    </svg>`
  },
  {
    id: 'plomeria',
    label: 'Plomería',
    icon: `<svg class="w-9 h-9 text-purple-100" viewBox="0 0 36 36" fill="currentColor">
      <path d="M16 9H24V11.5H21.5V15H23V27H19.5V18.5H15C13.6 18.5 12.5 19.6 12.5 21V22H9.5V21C9.5 18 12 15.5 15 15.5H18.5V11.5H16V9ZM11 24C11 24 8.5 26.6 8.5 28.2C8.5 29.6 9.6 30.7 11 30.7C12.4 30.7 13.5 29.6 13.5 28.2C13.5 26.6 11 24 11 24Z"/>
    </svg>`
  },
  {
    id: 'electricidad',
    label: 'Electricidad',
    icon: `<svg class="w-9 h-9 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M13 24.5H23M14.5 28H21.5M18 6C13.3 6 9.5 9.8 9.5 14.5C9.5 17.5 11.1 20.1 13.5 21.5V23.5H22.5V21.5C24.9 20.1 26.5 17.5 26.5 14.5C26.5 9.8 22.7 6 18 6Z"/>
      <path d="M18.8 10.5L15.5 15.5H18.5L17.2 20L20.8 14.5H17.8L18.8 10.5Z" fill="currentColor" stroke="none"/>
    </svg>`
  },
  {
    id: 'albanileria',
    label: 'Albañilería',
    icon: `<svg class="w-9 h-9 text-white" viewBox="0 0 36 36" fill="currentColor">
      <rect x="6" y="23" width="11" height="4.5" rx="1"/>
      <rect x="19" y="23" width="11" height="4.5" rx="1"/>
      <rect x="12" y="17" width="11" height="4.5" rx="1"/>
      <rect x="25" y="17" width="5" height="4.5" rx="1"/>
      <rect x="18" y="11" width="11" height="4.5" rx="1"/>
      <path d="M10.5 7.5L14.5 13.5L10.5 16.5L6.5 13.5L10.5 7.5Z"/>
    </svg>`
  }
];

const INITIAL_DATA = {
  savedWorkerIds: ['maria'],
  workers: [
    {
      id: 'elena',
      name: 'Elena Vargas',
      trade: 'Carpintera y Maestra de taller',
      zone: 'Zona Centro',
      category: 'carpinteria',
      rating: 4.3,
      reviewCount: 27,
      avatar: 'elena',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_alt',
          author: 'Ana L.',
          text: 'Hizo los libreros de mi sala a la medida exacta, excelente acabado.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Jorge R.',
          text: 'Muy clara con los costos y entregó antes de lo acordado.'
        }
      ]
    },
    {
      id: 'maria',
      name: 'María Martínez',
      trade: 'Plomera',
      zone: 'Zona Sur',
      category: 'plomeria',
      rating: 4.1,
      reviewCount: 56,
      avatar: 'maria',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Valeria G.',
          text: 'Arregló mi baño en menos de 1 hora, la recomiendo'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Luis M.',
          text: 'Detectó una fuga oculta sin romper de más. Súper honesta y rápida.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Carmen P.',
          text: 'Instaló nuestro calentador solar y nos explicó cómo cuidarlo.'
        }
      ]
    },
    {
      id: 'rosa',
      name: 'Rosa Morales',
      trade: 'Albañilería y mantenimiento',
      zone: 'Zona Norte',
      category: 'albanileria',
      rating: 4.8,
      reviewCount: 34,
      avatar: 'rosa',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_alt',
          author: 'Patricia S.',
          text: 'Resanó la humedad del patio y dejó todo limpio y ordenado.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Diego T.',
          text: 'Gran experiencia y trato muy amable. Totalmente confiable.'
        }
      ]
    },
    {
      id: 'sofia',
      name: 'Sofía Herrera',
      trade: 'Electricista e Instalaciones',
      zone: 'Zona Poniente',
      category: 'electricidad',
      rating: 4.6,
      reviewCount: 19,
      avatar: 'sofia',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Fernanda C.',
          text: 'Cambió todo el cableado de la cocina con mucha seguridad y orden.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Raúl V.',
          text: 'Puntual, resolutiva y con precios muy justos.'
        }
      ]
    },
    {
      id: 'mateo',
      name: 'Mateo Cruz',
      trade: 'Carpintero de puertas',
      zone: 'Zona Oriente',
      category: 'carpinteria',
      rating: 4.7,
      reviewCount: 15,
      avatar: 'mateo',
      featured: false,
      reviews: [
        {
          clientAvatar: 'client_alt',
          author: 'Héctor D.',
          text: 'Restauró la puerta principal de madera y quedó como nueva.'
        }
      ]
    },
    {
      id: 'lucia',
      name: 'Lucía Paredes',
      trade: 'Técnica Electricista',
      zone: 'Zona Centro',
      category: 'electricidad',
      rating: 4.9,
      reviewCount: 22,
      avatar: 'lucia',
      featured: false,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Sofía B.',
          text: 'Instaló lámparas LED y revisó el centro de carga en una tarde.'
        }
      ]
    }
  ],
  chats: [
    {
      id: 'chat-maria',
      workerId: 'maria',
      unread: 1,
      messages: [
        {
          sender: 'worker',
          text: '¡Hola! Soy María. Si tienes alguna fuga o instalación de plomería, con gusto te ayudo.',
          time: 'Ayer'
        }
      ]
    }
  ],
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
      title: 'Oficios cerca de ti',
      body: '4 personas confiables están disponibles esta semana en tu zona.',
      time: 'Ayer',
      unread: false
    }
  ]
};

function loadAppData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(INITIAL_DATA);
    const parsed = JSON.parse(raw);
    return {
      savedWorkerIds: Array.isArray(parsed.savedWorkerIds) ? parsed.savedWorkerIds : INITIAL_DATA.savedWorkerIds,
      workers: Array.isArray(parsed.workers) && parsed.workers.length ? parsed.workers : INITIAL_DATA.workers,
      chats: Array.isArray(parsed.chats) ? parsed.chats : INITIAL_DATA.chats,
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
        chats: currentState.chats,
        updates: currentState.updates
      })
    );
  } catch {
    // Ignorar si el navegador bloquea almacenamiento local
  }
}

// =========================================================================
// SERVICIO DE DATOS EN SUPABASE (CON RESPALDO LOCAL AUTOMÁTICO)
// =========================================================================

function normalizeSupabaseWorker(row) {
  const rawReviews = Array.isArray(row.reviews) ? row.reviews : [];
  const sortedReviews = [...rawReviews].sort(
    (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
  );

  const reviewCount = sortedReviews.length;
  const avgRating = reviewCount > 0
    ? Number((sortedReviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0) / reviewCount).toFixed(1))
    : 5.0;

  return {
    id: row.id,
    name: row.name,
    trade: row.trade,
    zone: row.zone || 'Tu comunidad',
    category: row.category,
    rating: avgRating,
    reviewCount,
    avatar: row.avatar || 'lucia',
    featured: row.featured !== false,
    reviews: sortedReviews.length > 0
      ? sortedReviews.map(r => ({
          id: r.id,
          clientAvatar: r.client_avatar || 'client_alt',
          author: r.author || 'Recomendación comunitaria',
          rating: Number(r.rating) || 5,
          text: r.text
        }))
      : [
          {
            clientAvatar: 'client_alt',
            author: 'Comunidad',
            rating: 5,
            text: 'Perfil recién publicado en Oficios Confiables.'
          }
        ]
  };
}

async function fetchWorkersFromSupabase() {
  const client = getSupabaseClient();
  if (!client) return null;

  const { data, error } = await client
    .from('workers')
    .select('id, name, trade, zone, category, avatar, featured, created_at, reviews(id, author, client_avatar, rating, text, created_at)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[Supabase] Error al cargar perfiles:', error);
    throw error;
  }

  return (data || []).map(normalizeSupabaseWorker);
}

async function createWorkerInSupabase(worker, firstReview) {
  const client = getSupabaseClient();
  if (!client) return { savedToCloud: false };

  const { error: workerError } = await client.from('workers').insert({
    id: worker.id,
    name: worker.name,
    trade: worker.trade,
    zone: worker.zone || 'Tu comunidad',
    category: worker.category,
    avatar: worker.avatar,
    featured: true
  });

  if (workerError) {
    console.error('[Supabase] Error al crear perfil:', workerError);
    throw workerError;
  }

  const { error: reviewError } = await client.from('reviews').insert({
    worker_id: worker.id,
    author: firstReview.author || 'Recomendación comunitaria',
    client_avatar: firstReview.clientAvatar || 'client_alt',
    rating: firstReview.rating || 5,
    text: firstReview.text
  });

  if (reviewError) {
    console.error('[Supabase] Error al guardar primera recomendación:', reviewError);
    throw reviewError;
  }

  return { savedToCloud: true };
}

async function createReviewInSupabase(workerId, review) {
  const client = getSupabaseClient();
  if (!client) return { savedToCloud: false };

  const { error } = await client.from('reviews').insert({
    worker_id: workerId,
    author: review.author || 'Tú',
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
