// =========================================================================
// OFICIOS, DATOS INICIALES, STORAGE Y SERVICIO DE SUPABASE (CHAM)
// =========================================================================

const STORAGE_KEY = 'cham_personas_confiables_state_v3';
const WORKER_MEDIA_BUCKET = 'worker-media';

const WEEK_DAYS = [
  { idx: 0, pill: 'L', short: 'Lun', full: 'Lunes' },
  { idx: 1, pill: 'M', short: 'Mar', full: 'Martes' },
  { idx: 2, pill: 'Mi', short: 'Mié', full: 'Miércoles' },
  { idx: 3, pill: 'J', short: 'Jue', full: 'Jueves' },
  { idx: 4, pill: 'V', short: 'Vie', full: 'Viernes' },
  { idx: 5, pill: 'S', short: 'Sáb', full: 'Sábado' },
  { idx: 6, pill: 'D', short: 'Dom', full: 'Domingo' }
];

function formatSelectedDaysLabel(days, fullNames = false) {
  if (!Array.isArray(days) || days.length === 0) return '';
  const sorted = [...new Set(days.map(Number).filter(n => n >= 0 && n <= 6))].sort((a, b) => a - b);
  if (sorted.length === 0) return '';
  if (sorted.length === 7) return 'Todos los días';

  const key = fullNames ? 'full' : 'short';
  const rangeSep = fullNames ? ' a ' : ' – ';
  const groups = [];
  let start = sorted[0];
  let prev = sorted[0];

  for (let i = 1; i <= sorted.length; i++) {
    const curr = sorted[i];
    if (curr === prev + 1) {
      prev = curr;
    } else {
      if (prev - start >= 2) {
        groups.push(`${WEEK_DAYS[start][key]}${rangeSep}${WEEK_DAYS[prev][key]}`);
      } else if (prev - start === 1) {
        groups.push(WEEK_DAYS[start][key], WEEK_DAYS[prev][key]);
      } else {
        groups.push(WEEK_DAYS[start][key]);
      }
      start = curr;
      prev = curr;
    }
  }
  if (fullNames && groups.length > 1) {
    return `${groups.slice(0, -1).join(', ')} y ${groups[groups.length - 1]}`;
  }
  return groups.join(', ');
}

const ALLOWED_EXTRA_PHONE_TYPES = new Set(['negocio', 'casa', 'movil']);

function normalizeAdditionalPhones(phones) {
  if (!Array.isArray(phones)) return [];
  const clean = [];
  const seen = new Set();
  for (const item of phones) {
    if (!item || typeof item !== 'object') continue;
    const type = ALLOWED_EXTRA_PHONE_TYPES.has(item.type) ? item.type : 'negocio';
    const number = String(item.number || '').replace(/\D/g, '');
    if (number.length < 7 || number.length > 15) continue;
    if (seen.has(number)) continue;
    seen.add(number);
    clean.push({ type, number });
    if (clean.length >= 3) break;
  }
  return clean;
}

function normalizeScheduleBlocks(blocks) {
  if (!Array.isArray(blocks)) return [];
  const clean = [];
  for (const b of blocks) {
    if (!b || typeof b !== 'object') continue;
    const days = Array.isArray(b.days)
      ? [...new Set(b.days.map(Number).filter(n => Number.isInteger(n) && n >= 0 && n <= 6))].sort((a, c) => a - c)
      : [];
    const start = typeof b.start === 'string' ? b.start.trim().slice(0, 5) : '';
    const end = typeof b.end === 'string' ? b.end.trim().slice(0, 5) : '';
    if (days.length === 0 && !start && !end) continue;
    clean.push({ days, start, end });
    if (clean.length >= 3) break;
  }
  return clean.sort((a, b) => {
    const da = a.days.length ? a.days[0] : 99;
    const db = b.days.length ? b.days[0] : 99;
    return da - db;
  });
}

function formatScheduleBlockLine(block, fullDays = false) {
  if (!block) return '';
  const daysText = formatSelectedDaysLabel(block.days, fullDays);
  const start = typeof block.start === 'string' ? block.start.slice(0, 5) : '';
  const end = typeof block.end === 'string' ? block.end.slice(0, 5) : '';

  let hoursText = '';
  if (start && end) hoursText = `${start} a ${end}`;
  else if (start) hoursText = `Desde ${start}`;
  else if (end) hoursText = `Hasta ${end}`;

  if (daysText && hoursText) return `${daysText} · ${hoursText}`;
  return daysText || hoursText || '';
}

function formatWorkerAvailabilityLines(scheduleMode, availableDays, workStartTime, workEndTime, scheduleBlocks, options = {}) {
  const fullDays = Boolean(options?.fullDays);

  if (scheduleMode === '24_7') {
    return ['Disponible 24/7'];
  }

  if (scheduleMode === 'appointment') {
    const daysText = formatSelectedDaysLabel(availableDays, fullDays);
    return [daysText ? `${daysText} · Solo por cita` : 'Solo por cita'];
  }

  const blocks = normalizeScheduleBlocks(scheduleBlocks);
  if (blocks.length > 0) {
    return blocks.map(b => formatScheduleBlockLine(b, fullDays)).filter(Boolean);
  }

  const line = formatScheduleBlockLine({
    days: availableDays,
    start: workStartTime,
    end: workEndTime
  }, fullDays);
  return line ? [line] : [];
}

function formatWorkerAvailability(scheduleMode, availableDays, workStartTime, workEndTime, scheduleBlocks) {
  return formatWorkerAvailabilityLines(
    scheduleMode,
    availableDays,
    workStartTime,
    workEndTime,
    scheduleBlocks
  ).join(' / ');
}

const CATEGORIES = [
  {
    id: 'carpinteria',
    label: 'Carpintería',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <g transform="translate(0 1) rotate(-28 18 18)">
        <g class="trade-anim-saw">
          <path d="M5 15.8L22.5 13V21.2L20.5 23.2L19 21.2L17 23.2L15.5 21.2L13.5 23.2L12 21.2L10 23.2L8.5 21.2L6.5 23.2L5 21.2Z"/>
          <path d="M22 12H28C29.6 12 30.8 13.2 30.8 14.8V20.8C30.8 22.4 29.6 23.6 28 23.6H23.8C22.8 23.6 22 22.8 22 21.8V12Z" fill="currentColor" stroke="none"/>
          <rect x="24.5" y="15" width="3.6" height="5.6" rx="1.4" class="fill-brand-primary dark:fill-brand-d-cta" stroke="none"/>
        </g>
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
      <path class="trade-anim-drop" d="M11 23.2C11 23.2 8 26.2 8 28C8 29.7 9.3 31 11 31C12.7 31 14 29.7 14 28C14 26.2 11 23.2 11 23.2Z" fill="currentColor" stroke="none"/>
    </svg>`
  },
  {
    id: 'electricidad',
    label: 'Electricidad',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <g class="trade-anim-hidden-rest trade-anim-bulb-rays" stroke-width="2">
        <path d="M18 2.2V4.1"/>
        <path d="M8.5 6.8L9.9 8.1"/>
        <path d="M27.5 6.8L26.1 8.1"/>
        <path d="M4.3 15.2H6.2"/>
        <path d="M29.8 15.2H31.7"/>
      </g>
      <path class="trade-anim-hidden-rest trade-anim-bulb-glow" d="M18 6.5C13 6.5 9 10.4 9 15.2C9 18.4 10.8 21.1 13.4 22.5H22.6C25.2 21.1 27 18.4 27 15.2C27 10.4 23 6.5 18 6.5Z" fill="currentColor" stroke="none"/>
      <path d="M18 6.5C13 6.5 9 10.4 9 15.2C9 18.4 10.8 21.1 13.4 22.5V24.8C13.4 25.5 14 26 14.7 26H21.3C22 26 22.6 25.5 22.6 24.8V22.5C25.2 21.1 27 18.4 27 15.2C27 10.4 23 6.5 18 6.5Z"/>
      <path d="M14.5 29.5H21.5"/>
      <path class="trade-anim-bolt" d="M19.2 10.8L14.6 16.8H18.2L16.8 21.5L21.6 15.2H18L19.2 10.8Z" fill="currentColor" stroke="none"/>
    </svg>`
  },
  {
    id: 'albanileria',
    label: 'Albañilería',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <path d="M6.5 15V24.5C6.5 25.9 7.6 27 9 27H27C28.4 27 29.5 25.9 29.5 24.5V15H6.5Z"/>
      <path d="M6.5 21H29.5M12.5 15V21M23.5 15V21M18 21V27"/>
      <path class="trade-anim-brick-a" d="M6.5 15V11.5C6.5 10.1 7.6 9 9 9H18V15H6.5Z"/>
      <path class="trade-anim-brick-b" d="M18 9H27C28.4 9 29.5 10.1 29.5 11.5V15H18V9Z"/>
    </svg>`
  },
  {
    id: 'pintura',
    label: 'Pintura',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <rect class="trade-anim-hidden-rest trade-anim-paint-trail" x="7" y="4.5" width="18" height="10" rx="2.5" fill="currentColor" stroke="none"/>
      <g class="trade-anim-roller">
        <rect x="7" y="8" width="18" height="7" rx="2.5" fill="currentColor" stroke="none"/>
        <path d="M25 11.5H28V16.5L18 19.5V22.5"/>
        <rect x="15.5" y="22.5" width="5" height="7.5" rx="2" fill="currentColor" stroke="none"/>
      </g>
    </svg>`
  },
  {
    id: 'jardineria',
    label: 'Jardinería',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 29V15"/>
      <path class="trade-anim-leaf-r" d="M18 21C18 14 23 9 29 9C29 15 24.5 21 18 21Z" fill="currentColor" stroke="none"/>
      <path class="trade-anim-leaf-l" d="M18 18C18 12.5 13.5 8.5 8 8.5C8 14 12 18 18 18Z" fill="currentColor" stroke="none" opacity="0.88"/>
      <path d="M12 29H24"/>
    </svg>`
  },
  {
    id: 'herreria',
    label: 'Herrería',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle class="trade-anim-hidden-rest trade-anim-spark-1" cx="16" cy="9.5" r="1.2" fill="currentColor" stroke="none"/>
      <circle class="trade-anim-hidden-rest trade-anim-spark-2" cx="21" cy="9.5" r="1.1" fill="currentColor" stroke="none"/>
      <circle class="trade-anim-hidden-rest trade-anim-spark-3" cx="24" cy="9.5" r="1" fill="currentColor" stroke="none"/>
      <path class="trade-anim-anvil" d="M5.2 12.9C7.5 11.1 10.4 10.5 13.2 10.5H28.8C29.9 10.5 30.8 11.4 30.8 12.5V14.5C30.8 16.2 29.5 17.5 27.8 17.5H25.5C23.2 18.8 23.2 21 25.4 22.4H27.4C28.4 22.4 29.2 23.2 29.2 24.2V25.3C29.2 26 28.6 26.6 27.9 26.6H10.6C9.9 26.6 9.3 26 9.3 25.3V24.2C9.3 23.2 10.1 22.4 11.1 22.4H13.1C15.3 21 15.3 18.8 13.2 17.5C9.5 17.3 6.8 15.5 5.2 13.8C4.8 13.4 4.8 13.2 5.2 12.9Z" fill="currentColor" stroke="none"/>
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
      <path class="trade-anim-shackle" d="M13 16.5V12.5C13 9.7 15.2 7.5 18 7.5C20.8 7.5 23 9.7 23 12.5V22.5"/>
      <g class="trade-anim-lock-body">
        <rect x="9.5" y="16.5" width="17" height="12.5" rx="3.2" fill="currentColor" stroke="none"/>
        <circle cx="18" cy="22.5" r="1.8" class="fill-brand-primary dark:fill-brand-d-cta" stroke="none"/>
      </g>
    </svg>`
  },
  {
    id: 'limpieza',
    label: 'Limpieza',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path class="trade-anim-sparkle-1" d="M16 7L18 14L25 16L18 18L16 25L14 18L7 16L14 14L16 7Z" fill="currentColor" stroke="none"/>
      <path class="trade-anim-sparkle-2" d="M25.5 20L26.7 23.3L30 24.5L26.7 25.7L25.5 29L24.3 25.7L21 24.5L24.3 23.3L25.5 20Z" fill="currentColor" stroke="none" opacity="0.88"/>
    </svg>`
  },
  {
    id: 'mecanica',
    label: 'Mecánica',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path class="trade-anim-wrench" d="M26.5 9.5C24.8 8.7 22.7 9 21.3 10.4C20 11.7 19.7 13.5 20.3 15.1L10.3 25.1C9.4 26 9.4 27.4 10.3 28.3C11.2 29.2 12.6 29.2 13.5 28.3L23.5 18.3C25.1 18.9 26.9 18.6 28.2 17.3C29.6 15.9 29.9 13.8 29.1 12.1L26.4 14.8L23.8 12.2L26.5 9.5Z" fill="currentColor" stroke="none"/>
    </svg>`
  },
  {
    id: 'clima',
    label: 'Aire acondicionado',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <g class="trade-anim-snow-wrap">
        <path class="trade-anim-snow-arm" pathLength="100" d="M18 18L18 6.5"/>
        <path class="trade-anim-snow-arm" pathLength="100" d="M18 18L28 12.2"/>
        <path class="trade-anim-snow-arm" pathLength="100" d="M18 18L28 23.8"/>
        <path class="trade-anim-snow-arm" pathLength="100" d="M18 18L18 29.5"/>
        <path class="trade-anim-snow-arm" pathLength="100" d="M18 18L8 23.8"/>
        <path class="trade-anim-snow-arm" pathLength="100" d="M18 18L8 12.2"/>
        <path class="trade-anim-snow-tip" pathLength="100" d="M15.4 8.3L18 10.8L20.6 8.3"/>
        <path class="trade-anim-snow-tip" pathLength="100" d="M25.1 10.9L24.2 14.4L27.7 15.4"/>
        <path class="trade-anim-snow-tip" pathLength="100" d="M27.7 20.6L24.2 21.6L25.1 25.1"/>
        <path class="trade-anim-snow-tip" pathLength="100" d="M20.6 27.7L18 25.2L15.4 27.7"/>
        <path class="trade-anim-snow-tip" pathLength="100" d="M10.9 25.1L11.8 21.6L8.3 20.6"/>
        <path class="trade-anim-snow-tip" pathLength="100" d="M8.3 15.4L11.8 14.4L10.9 10.9"/>
      </g>
    </svg>`
  },
  {
    id: 'tapiceria',
    label: 'Tapicería',
    icon: `<svg class="w-7 h-7 md:w-8 md:h-8 text-purple-100" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <path class="trade-anim-hidden-rest trade-anim-sofa-cover-back" d="M8.5 20V12.5C8.5 10.8 9.8 9.5 11.5 9.5H24.5C26.2 9.5 27.5 10.8 27.5 12.5V20Z" fill="currentColor" stroke="none"/>
      <path class="trade-anim-hidden-rest trade-anim-sofa-cover-seat" d="M7 15.5C5.6 15.5 4.5 16.6 4.5 18V23C4.5 24.1 5.4 25 6.5 25H29.5C30.6 25 31.5 24.1 31.5 23V18C31.5 16.6 30.4 15.5 29 15.5C27.6 15.5 26.5 16.6 26.5 18V20H9.5V18C9.5 16.6 8.4 15.5 7 15.5Z" fill="currentColor" stroke="none"/>
      <g class="trade-anim-sofa-outline">
        <path d="M8.5 15.5V12.5C8.5 10.8 9.8 9.5 11.5 9.5H24.5C26.2 9.5 27.5 10.8 27.5 12.5V15.5"/>
        <path d="M7 15.5C5.6 15.5 4.5 16.6 4.5 18V23C4.5 24.1 5.4 25 6.5 25H29.5C30.6 25 31.5 24.1 31.5 23V18C31.5 16.6 30.4 15.5 29 15.5C27.6 15.5 26.5 16.6 26.5 18V20H9.5V18C9.5 16.6 8.4 15.5 7 15.5Z"/>
        <path d="M8 25V27.5M28 25V27.5"/>
      </g>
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
      nickname: 'Maestra Elena',
      trade: 'Carpintera y Maestra de taller',
      zone: 'Roma Norte, Ciudad de México',
      category: 'carpinteria',
      bio: 'Me dedico a la carpintería y a hacer muebles a la medida, libreros, restauración de madera y acabados finos para el hogar. Cuido cada detalle para que quede justo como lo imaginas.',
      scheduleMode: 'appointment',
      availableDays: [0, 1, 2, 3, 4, 5],
      workStartTime: '',
      workEndTime: '',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.4194,
      lng: -99.1620,
      serviceRadiusKm: 8,
      rating: 4.5,
      reviewCount: 2,
      avatar: 'elena',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Ana L.',
          rating: 5,
          dateLabel: 'Reciente',
          text: 'Hizo los libreros de mi sala a la medida exacta, excelente acabado.'
        },
        {
          clientAvatar: 'client_alt',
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
      nickname: 'Doña Mary',
      trade: 'Plomera',
      zone: 'Tlalpan Centro, Ciudad de México',
      category: 'plomeria',
      bio: 'Me dedico a la plomería residencial: detecto y reparo fugas, instalo calentadores solares, baños y hago mantenimiento hidráulico. También atiendo urgencias con trato directo y honesto.',
      scheduleMode: '24_7',
      availableDays: [],
      workStartTime: '',
      workEndTime: '',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.2886,
      lng: -99.1674,
      serviceRadiusKm: 12,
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
      nickname: 'Rosita',
      trade: 'Albañilería y mantenimiento',
      zone: 'Azcapotzalco, Ciudad de México',
      category: 'albanileria',
      bio: 'Me dedico a la albañilería y mantenimiento del hogar: hago resanes de muros, impermeabilización, reparación de humedad y acabados limpios. Siempre dejo el espacio ordenado al terminar.',
      scheduleMode: 'custom',
      availableDays: [0, 1, 2, 3, 4, 5],
      workStartTime: '08:00',
      workEndTime: '17:00',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.4869,
      lng: -99.1856,
      serviceRadiusKm: 10,
      rating: 5.0,
      reviewCount: 2,
      avatar: 'rosa',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Patricia S.',
          rating: 5,
          dateLabel: 'Reciente',
          text: 'Resanó la humedad del patio y dejó todo limpio y ordenado.'
        },
        {
          clientAvatar: 'client_alt',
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
      nickname: 'Sofi',
      trade: 'Electricista e Instalaciones',
      zone: 'Santa María la Ribera, Ciudad de México',
      category: 'electricidad',
      bio: 'Me dedico a las instalaciones eléctricas seguras en casa: reviso centros de carga, cambio cableado e instalo iluminación LED. Trabajo con orden, claridad y cuidando la seguridad de tu familia.',
      scheduleMode: 'custom',
      availableDays: [0, 1, 2, 3, 4, 5],
      workStartTime: '09:00',
      workEndTime: '19:00',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.4494,
      lng: -99.1566,
      serviceRadiusKm: 8,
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
      nickname: 'Don Mateo',
      trade: 'Carpintero de puertas',
      zone: 'Iztacalco, Ciudad de México',
      category: 'carpinteria',
      bio: 'Me dedico a fabricar, ajustar y restaurar puertas de madera, marcos y cerraduras. Busco que cada trabajo quede firme, bien nivelado y duradero.',
      scheduleMode: 'appointment',
      availableDays: [],
      workStartTime: '',
      workEndTime: '',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.3955,
      lng: -99.0977,
      serviceRadiusKm: 10,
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
      zone: 'Juárez, Ciudad de México',
      category: 'electricidad',
      bio: 'Me dedico al mantenimiento eléctrico preventivo y reparaciones en casa: cambio contactos, instalo lámparas y resuelvo cortocircuitos de forma rápida y segura.',
      scheduleMode: 'custom',
      availableDays: [0, 1, 2, 3, 4, 5],
      workStartTime: '10:00',
      workEndTime: '19:00',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.4270,
      lng: -99.1610,
      serviceRadiusKm: 6,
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
      zone: 'Narvarte, Ciudad de México',
      category: 'pintura',
      bio: 'Me dedico a la pintura interior y exterior, acabados en pasta, resanes finos e impermeabilización garantizada. Siempre protejo tus muebles y pisos para dejar todo limpio.',
      scheduleMode: 'custom',
      availableDays: [0, 1, 2, 3, 4, 5],
      workStartTime: '08:30',
      workEndTime: '18:00',
      scheduleBlocks: [
        { days: [0, 1, 2, 3, 4], start: '08:30', end: '18:00' },
        { days: [5], start: '09:00', end: '14:00' }
      ],
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.3948,
      lng: -99.1528,
      serviceRadiusKm: 10,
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
      zone: 'Coyoacán, Ciudad de México',
      category: 'jardineria',
      bio: 'Me dedico al diseño y cuidado de jardines, poda profesional, huertos en casa, riego por goteo y recuperación de plantas. Me encanta ayudar a que tus espacios verdes vuelvan a tomar vida.',
      scheduleMode: 'custom',
      availableDays: [1, 2, 3, 4, 5, 6],
      workStartTime: '08:00',
      workEndTime: '16:00',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.3467,
      lng: -99.1617,
      serviceRadiusKm: 5,
      rating: 5.0,
      reviewCount: 2,
      avatar: 'carmen',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Beatriz H.',
          rating: 5,
          dateLabel: 'Hace 4 días',
          text: 'Revivió las plantas de mi terraza y nos armó un huerto de hierbas precioso.'
        },
        {
          clientAvatar: 'client_alt',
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
      zone: 'Lindavista, Ciudad de México',
      category: 'herreria',
      categories: ['herreria', 'cerrajeria'],
      bio: 'Me dedico a la herrería y cerrajería: fabrico y reparo portones, protecciones, soldadura eléctrica y cambio chapas de alta seguridad. Trabajo con materiales sólidos para tu tranquilidad.',
      scheduleMode: 'custom',
      availableDays: [0, 1, 2, 3, 4, 5],
      workStartTime: '09:00',
      workEndTime: '19:00',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.4892,
      lng: -99.1317,
      serviceRadiusKm: 15,
      rating: 4.5,
      reviewCount: 2,
      avatar: 'hector',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_alt',
          author: 'Óscar M.',
          rating: 5,
          dateLabel: 'Hace 5 días',
          text: 'Arregló las bisagras del zaguán y reforzó la chapa en menos de dos horas.'
        },
        {
          clientAvatar: 'client_blue',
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
      zone: 'Del Valle, Ciudad de México',
      category: 'plomeria',
      bio: 'Me dedico a la plomería y líneas de gas: instalo estufas, boilers de paso, llaves mezcladoras y hago mantenimiento preventivo. Te explico siempre con calma qué necesita tu instalación.',
      scheduleMode: 'custom',
      availableDays: [0, 1, 2, 3, 4, 5],
      workStartTime: '09:00',
      workEndTime: '18:30',
      scheduleBlocks: [
        { days: [0, 1, 2, 3, 4], start: '09:00', end: '18:30' },
        { days: [5], start: '09:00', end: '14:00' }
      ],
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.3834,
      lng: -99.1672,
      serviceRadiusKm: 8,
      rating: 4.7,
      reviewCount: 3,
      avatar: 'diana',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Gaby R.',
          rating: 5,
          dateLabel: 'Hace 2 días',
          text: 'Instaló nuestro boiler de paso y revisó todas las conexiones de gas con mucha calma y seguridad.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Eduardo F.',
          rating: 5,
          dateLabel: 'Hace 1 semana',
          text: 'Súper clara para explicar el problema y cobró exactamente lo cotizado.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Paola T.',
          rating: 4,
          dateLabel: 'Hace 2 semanas',
          text: 'Excelente atención y puntualidad.'
        }
      ]
    },
    {
      id: 'roberto',
      name: 'Roberto Sánchez',
      nickname: 'Don Beto',
      trade: 'Plomería, Electricidad y Albañilería',
      zone: 'Benito Juárez, Ciudad de México',
      category: 'plomeria',
      categories: ['plomeria', 'electricidad', 'albanileria'],
      bio: 'Me dedico al mantenimiento integral de casas y departamentos: resuelvo fugas de agua, fallas eléctricas, cortos y resanes de albañilería en una sola visita. Atiendo emergencias con honestidad y garantía.',
      scheduleMode: '24_7',
      availableDays: [],
      workStartTime: '',
      workEndTime: '',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.3720,
      lng: -99.1583,
      serviceRadiusKm: 12,
      rating: 4.7,
      reviewCount: 3,
      avatar: 'roberto',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_alt',
          author: 'Alejandro R.',
          rating: 5,
          dateLabel: 'Hace 2 días',
          text: 'Nos salvó de una fuga en la cocina y de paso arregló un apagador que llevaba meses fallando. Súper práctico y confiable.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Mónica D.',
          rating: 5,
          dateLabel: 'Hace 1 semana',
          text: 'Excelente que resane la pared después de cambiar el tubo; quedó todo listo en el mismo día.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Iván P.',
          rating: 4,
          dateLabel: 'Hace 2 semanas',
          text: 'Muy honesto con el presupuesto y llegó rápido en una urgencia nocturna.'
        }
      ]
    },
    {
      id: 'gabriela',
      name: 'Gabriela Torres',
      nickname: 'Gaby',
      trade: 'Pintura y Albañilería',
      zone: 'Zapopan Centro, Jalisco',
      category: 'pintura',
      categories: ['pintura', 'albanileria'],
      bio: 'Me dedico a transformar muros y fachadas: hago aplanados, resane de grietas, impermeabilización y pintura decorativa interior y exterior. Cuido cada esquina y dejo todo impecable.',
      scheduleMode: 'custom',
      availableDays: [0, 1, 2, 3, 4, 5],
      workStartTime: '08:30',
      workEndTime: '18:00',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 20.7214,
      lng: -103.3918,
      serviceRadiusKm: 10,
      rating: 5.0,
      reviewCount: 2,
      avatar: 'gabriela',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Renata S.',
          rating: 5,
          dateLabel: 'Hace 3 días',
          text: 'Quitó la humedad de dos recámaras, aplanó parejito y pintó con un acabado hermoso.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Carlos L.',
          rating: 5,
          dateLabel: 'Hace 1 semana',
          text: 'Muy limpia para trabajar y puntual en la entrega de toda la fachada.'
        }
      ]
    },
    {
      id: 'miguel',
      name: 'Miguel Ángel Reyes',
      nickname: 'El Profe Mike',
      trade: 'Carpintería, Herrería y Pintura',
      zone: 'San Pedro Garza García, Nuevo León',
      category: 'carpinteria',
      categories: ['carpinteria', 'herreria', 'pintura'],
      bio: 'Me dedico a diseñar y fabricar muebles estilo industrial combinando madera fina, estructuras de herrería y acabados en barniz o pintura electrostática. Trabajo directo en mi taller bajo cita para mostrarte muestras y diseños.',
      scheduleMode: 'appointment',
      availableDays: [0, 1, 2, 3, 4, 5],
      workStartTime: '',
      workEndTime: '',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 25.6573,
      lng: -100.4024,
      serviceRadiusKm: 0,
      rating: 5.0,
      reviewCount: 3,
      avatar: 'miguel',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Sofía G.',
          rating: 5,
          dateLabel: 'Hace 4 días',
          text: 'Nos hizo una mesa de comedor de parota con base de herrería que parece de galería. Vale muchísimo la pena visitar su taller.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Esteban M.',
          rating: 5,
          dateLabel: 'Hace 2 semanas',
          text: 'Cuidó cada soldadura y el barniz quedó perfecto. Trato muy profesional.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Karla V.',
          rating: 5,
          dateLabel: 'Hace 3 semanas',
          text: 'Nos mostró muestras de madera y pintura en la cita y entregó exactamente lo prometido.'
        }
      ]
    },
    {
      id: 'patricia',
      name: 'Patricia Mendoza',
      nickname: 'Paty',
      trade: 'Jardinería y Plomería',
      zone: 'Tlajomulco de Zúñiga, Jalisco',
      category: 'jardineria',
      categories: ['jardineria', 'plomeria'],
      bio: 'Me dedico al diseño de jardines y sistemas de riego automático: instalo tuberías de goteo, llaves de jardín, poda estética y mantenimiento de áreas verdes para casa o condominio.',
      scheduleMode: 'custom',
      availableDays: [1, 2, 3, 4, 5, 6],
      workStartTime: '08:00',
      workEndTime: '16:30',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 20.4737,
      lng: -103.4436,
      serviceRadiusKm: 15,
      rating: 4.5,
      reviewCount: 2,
      avatar: 'patricia',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Lorena T.',
          rating: 5,
          dateLabel: 'Hace 3 días',
          text: 'Nos instaló el riego por goteo del jardín trasero y podó los árboles. Ahorramos agua y el pasto revivió.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Ricardo N.',
          rating: 4,
          dateLabel: 'Hace 2 semanas',
          text: 'Sabe combinar muy bien la parte de plomería con el cuidado de plantas, muy recomendada.'
        }
      ]
    },
    {
      id: 'fernando',
      name: 'Fernando Castillo',
      nickname: 'Fer',
      trade: 'Electricidad y Herrería',
      zone: 'Condesa, Ciudad de México',
      category: 'electricidad',
      categories: ['electricidad', 'herreria'],
      bio: 'Me dedico a la instalación de portones automáticos, motores eléctricos, cerraduras inteligentes, estructuras metálicas e iluminación exterior. Te entrego todo funcionando, seguro y probado.',
      scheduleMode: 'custom',
      availableDays: [0, 1, 2, 3, 4],
      workStartTime: '09:00',
      workEndTime: '19:00',
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.4111,
      lng: -99.1745,
      serviceRadiusKm: 10,
      rating: 4.7,
      reviewCount: 3,
      avatar: 'fernando',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_alt',
          author: 'Andrés H.',
          rating: 5,
          dateLabel: 'Hace 2 días',
          text: 'Automatizó nuestro portón y puso sensores de luz en la cochera; quedó súper silencioso y seguro.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Paola E.',
          rating: 5,
          dateLabel: 'Hace 1 semana',
          text: 'Soldó una protección nueva e instaló reflectores LED en el patio sin dejar cables visibles.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Jorge C.',
          rating: 4,
          dateLabel: 'Hace 2 semanas',
          text: 'Muy claro al explicar el funcionamiento del motor y excelente seguimiento.'
        }
      ]
    },
    {
      id: 'arturo',
      name: 'Arturo Navarro',
      nickname: 'Maestro Arturo',
      trade: 'Plomería, Electricidad, Albañilería, Carpintería, Pintura y Herrería',
      zone: 'Guadalajara Centro, Jalisco',
      category: 'plomeria',
      categories: ['plomeria', 'electricidad', 'albanileria', 'carpinteria', 'pintura', 'herreria'],
      bio: 'Me dedico al mantenimiento completo y remodelaciones para el hogar: hago plomería, electricidad, albañilería, carpintería, pintura y herrería. Así puedes resolver varios pendientes de tu casa con una sola persona de confianza.',
      scheduleMode: 'custom',
      availableDays: [0, 1, 2, 3, 4, 5],
      workStartTime: '08:00',
      workEndTime: '19:00',
      scheduleBlocks: [
        { days: [0, 1, 2, 3, 4], start: '08:00', end: '19:00' },
        { days: [5], start: '08:30', end: '14:00' }
      ],
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 20.6767,
      lng: -103.3475,
      serviceRadiusKm: 15,
      rating: 5.0,
      reviewCount: 3,
      avatar: 'arturo',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Verónica M.',
          rating: 5,
          dateLabel: 'Hace 1 día',
          text: 'Nos remodeló el baño y la cocina sin tener que coordinar a cinco personas distintas. Súper organizado, limpio y cumplido.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Sergio L.',
          rating: 5,
          dateLabel: 'Hace 5 días',
          text: 'Arregló una fuga, ajustó dos puertas de madera y soldó una bisagra del portón en una sola mañana. Gran maestro.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Daniela C.',
          rating: 5,
          dateLabel: 'Hace 2 semanas',
          text: 'Siempre te habla con la verdad sobre lo que se necesita y entrega cada detalle de primera.'
        }
      ]
    },
    {
      id: 'ernesto',
      name: 'Ernesto Morales',
      nickname: 'Don Neto',
      trade: 'Cerrajería y Chapas de Seguridad',
      zone: 'Polanco, Ciudad de México',
      category: 'cerrajeria',
      categories: ['cerrajeria'],
      bio: 'Me dedico a la cerrajería residencial y automotriz: abro puertas sin dañarlas, hago duplicados con chip, cambio combinaciones e instalo chapas de alta seguridad. Atiendo emergencias a cualquier hora con trato honesto.',
      scheduleMode: '24_7',
      availableDays: [],
      workStartTime: '',
      workEndTime: '',
      scheduleBlocks: [],
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.4335,
      lng: -99.1945,
      serviceRadiusKm: 12,
      rating: 5.0,
      reviewCount: 3,
      avatar: 'ernesto',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Andrea V.',
          rating: 5,
          dateLabel: 'Hace 2 días',
          tags: ['Rápido', 'De palabra'],
          text: 'Se me quedaron las llaves adentro a las 10 de la noche y llegó en 20 minutos sin maltratar la puerta.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Tomás G.',
          rating: 5,
          dateLabel: 'Hace 1 semana',
          tags: ['Profesional', 'Da garantía'],
          text: 'Cambió las tres chapas de mi casa por unas de alta seguridad y todo quedó súper firme.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Mariela S.',
          rating: 5,
          dateLabel: 'Hace 2 semanas',
          tags: ['Puntual', 'Profesional'],
          text: 'Muy honesto con el precio desde el inicio y nos hizo copias de llave de coche al momento.'
        }
      ]
    },
    {
      id: 'marisol',
      name: 'Marisol Domínguez',
      nickname: 'Mari',
      trade: 'Limpieza Profunda de Hogar y Oficinas',
      zone: 'Providencia, Guadalajara, Jalisco',
      category: 'limpieza',
      categories: ['limpieza'],
      bio: 'Me dedico a la limpieza profunda de casas, departamentos y oficinas, incluyendo cocinas, baños, ventanas y entregas después de mudanza o remodelación. Trabajo con mucho cuidado, orden y total confianza.',
      scheduleMode: 'custom',
      availableDays: [0, 1, 2, 3, 4, 5],
      workStartTime: '08:00',
      workEndTime: '16:00',
      scheduleBlocks: [
        { days: [0, 1, 2, 3, 4], start: '08:00', end: '16:00' },
        { days: [5], start: '08:30', end: '13:30' }
      ],
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 20.7010,
      lng: -103.3820,
      serviceRadiusKm: 10,
      rating: 5.0,
      reviewCount: 3,
      avatar: 'marisol',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Camila R.',
          rating: 5,
          dateLabel: 'Ayer',
          tags: ['De palabra', 'Puntual'],
          text: 'Dejó el departamento impecable antes de nuestra mudanza, hasta los rieles de las ventanas brillaban.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Rodrigo M.',
          rating: 5,
          dateLabel: 'Hace 6 días',
          tags: ['Profesional', 'Puntual'],
          text: 'Súper confiable y detallista, lleva meses viniendo cada semana y nunca falla.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Silvia P.',
          rating: 5,
          dateLabel: 'Hace 12 días',
          tags: ['Rápido', 'De palabra'],
          text: 'Organizó y limpió la cocina y los baños en tiempo récord, 100% recomendada.'
        }
      ]
    },
    {
      id: 'oscar',
      name: 'Óscar Benítez',
      nickname: 'El Inge Óscar',
      trade: 'Mecánica Automotriz y Diagnóstico',
      zone: 'Monterrey Centro, Nuevo León',
      category: 'mecanica',
      categories: ['mecanica'],
      bio: 'Me dedico a la mecánica automotriz preventiva y correctiva: afinaciones, frenos, suspensión, cambio de batería, escaneo por computadora y auxilio vial a domicilio. Te explico cada falla con claridad y sin cobros sorpresa.',
      scheduleMode: 'custom',
      availableDays: [0, 1, 2, 3, 4, 5],
      workStartTime: '08:30',
      workEndTime: '18:30',
      scheduleBlocks: [
        { days: [0, 1, 2, 3, 4], start: '08:30', end: '18:30' },
        { days: [5], start: '09:00', end: '14:00' }
      ],
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 25.6760,
      lng: -100.3100,
      serviceRadiusKm: 15,
      rating: 4.7,
      reviewCount: 3,
      avatar: 'oscar',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_alt',
          author: 'Mauricio L.',
          rating: 5,
          dateLabel: 'Hace 3 días',
          tags: ['Profesional', 'Da garantía'],
          text: 'Vino a mi casa con escáner, detectó el sensor dañado en minutos y me ahorró una grúa.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Paulina F.',
          rating: 5,
          dateLabel: 'Hace 1 semana',
          tags: ['De palabra', 'Puntual'],
          text: 'Me cambió balatas y afinación completa explicándome cada pieza vieja que quitó. Gran confianza.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Enrique C.',
          rating: 4,
          dateLabel: 'Hace 2 semanas',
          tags: ['Rápido', 'Da garantía'],
          text: 'Excelente trato, precio justo y el coche quedó serenito.'
        }
      ]
    },
    {
      id: 'raul',
      name: 'Raúl Aguirre',
      nickname: 'Rulo Climas',
      trade: 'Aire Acondicionado y Electricidad',
      zone: 'Angelópolis, Puebla',
      category: 'clima',
      categories: ['clima', 'electricidad'],
      bio: 'Me dedico a la instalación, mantenimiento preventivo, limpieza profunda y recarga de gas para minisplits y aires acondicionados inverter. Trabajo limpio, cuidando tus muros y garantizando que enfríe como nuevo.',
      scheduleMode: 'custom',
      availableDays: [0, 1, 2, 3, 4, 5],
      workStartTime: '09:00',
      workEndTime: '19:00',
      scheduleBlocks: [
        { days: [0, 1, 2, 3, 4], start: '09:00', end: '19:00' },
        { days: [5], start: '09:00', end: '14:00' }
      ],
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 19.0315,
      lng: -98.2345,
      serviceRadiusKm: 15,
      rating: 5.0,
      reviewCount: 3,
      avatar: 'raul',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Ximena T.',
          rating: 5,
          dateLabel: 'Hace 2 días',
          tags: ['Puntual', 'Profesional'],
          text: 'Instaló dos minisplits sin dejar nada de polvo y la tubería quedó súper discreta.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Gabriel H.',
          rating: 5,
          dateLabel: 'Hace 1 semana',
          tags: ['Rápido', 'Da garantía'],
          text: 'Le dio mantenimiento al aire de la recámara y volvió a enfriar increíble desde el primer día.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Natalia B.',
          rating: 5,
          dateLabel: 'Hace 2 semanas',
          tags: ['De palabra', 'Puntual'],
          text: 'Quedó de venir el martes a las 9 y llegó exacto. Súper recomendable.'
        }
      ]
    },
    {
      id: 'teresa',
      name: 'Teresa Sandoval',
      nickname: 'Tere',
      trade: 'Tapicería de Muebles y Restauración',
      zone: 'Centro Histórico, Querétaro',
      category: 'tapiceria',
      categories: ['tapiceria'],
      bio: 'Me dedico a la tapicería y restauración de salas, sillones, sillas de comedor y cabeceras: cambio espumas, resortes y telas con costuras finas y muestrario a domicilio para que tus muebles queden como nuevos.',
      scheduleMode: 'appointment',
      availableDays: [0, 1, 2, 3, 4, 5],
      workStartTime: '',
      workEndTime: '',
      scheduleBlocks: [],
      whatsapp: '',
      photoUrl: '',
      galleryUrls: [],
      lat: 20.5920,
      lng: -100.3910,
      serviceRadiusKm: 10,
      rating: 5.0,
      reviewCount: 3,
      avatar: 'teresa',
      featured: true,
      reviews: [
        {
          clientAvatar: 'client_blue',
          author: 'Liliana G.',
          rating: 5,
          dateLabel: 'Hace 4 días',
          tags: ['Profesional', 'De palabra'],
          text: 'Retapizó la sala de mi mamá que tenía 20 años y quedó mejor que de tienda. Las costuras son perfectas.'
        },
        {
          clientAvatar: 'client_alt',
          author: 'Alberto N.',
          rating: 5,
          dateLabel: 'Hace 11 días',
          tags: ['Puntual', 'Da garantía'],
          text: 'Trajo catálogo de telas a casa, recogió las 6 sillas del comedor y las entregó antes de la fecha.'
        },
        {
          clientAvatar: 'client_blue',
          author: 'Jimena O.',
          rating: 5,
          dateLabel: 'Hace 19 días',
          tags: ['Profesional'],
          text: 'Cuidó cada detalle del capitonado de nuestra cabecera, trabajo artesanal de primera.'
        }
      ]
    }
  ],
  requests: []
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
      requests: Array.isArray(parsed.requests) ? parsed.requests : []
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
        requests: currentState.requests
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

  const scheduleMode = row.schedule_mode || null;
  const availableDays = Array.isArray(row.available_days) ? row.available_days.map(Number) : [];
  const workStartTime = typeof row.work_start_time === 'string' ? row.work_start_time.slice(0, 5) : '';
  const workEndTime = typeof row.work_end_time === 'string' ? row.work_end_time.slice(0, 5) : '';
  const scheduleBlocks = normalizeScheduleBlocks(row.schedule_blocks);
  const additionalPhones = normalizeAdditionalPhones(row.additional_phones);

  const categories = Array.isArray(row.categories) && row.categories.length > 0
    ? row.categories.filter(Boolean)
    : (row.category ? [row.category] : []);

  return {
    id: row.id,
    name: row.name,
    nickname: row.nickname || '',
    trade: row.trade,
    zone: row.zone || '',
    category: row.category || categories[0] || '',
    categories,
    bio: row.bio || '',
    scheduleMode,
    availableDays,
    workStartTime,
    workEndTime,
    scheduleBlocks,
    whatsapp: row.whatsapp || '',
    additionalPhones,
    photoUrl: row.photo_url || '',
    galleryUrls: Array.isArray(row.gallery_urls) ? row.gallery_urls.filter(Boolean) : [],
    lat: typeof row.lat === 'number' ? row.lat : null,
    lng: typeof row.lng === 'number' ? row.lng : null,
    serviceRadiusKm: typeof row.service_radius_km === 'number' ? row.service_radius_km : null,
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
      text: r.text,
      tags: Array.isArray(r.tags) ? r.tags.filter(Boolean) : []
    }))
  };
}

async function fetchWorkersFromSupabase() {
  const client = getSupabaseClient();
  if (!client) return null;

  const { data, error } = await client
    .from('workers')
    .select('id, name, nickname, trade, zone, category, categories, avatar, whatsapp, additional_phones, bio, schedule_mode, available_days, work_start_time, work_end_time, schedule_blocks, photo_url, gallery_urls, lat, lng, service_radius_km, featured, created_at, reviews(id, author, client_avatar, rating, text, tags, created_at)')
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

  if (file.size > 10 * 1024 * 1024) {
    throw new Error('La imagen supera el límite de 10 MB');
  }

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const mimeByExt = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    heic: 'image/heic',
    heif: 'image/heif',
    avif: 'image/avif',
    gif: 'image/gif'
  };
  const safeExt = Object.prototype.hasOwnProperty.call(mimeByExt, ext) ? ext : 'jpg';
  const contentType = file.type && file.type.startsWith('image/') ? file.type : mimeByExt[safeExt];
  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  const { error: uploadError } = await client.storage
    .from(WORKER_MEDIA_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType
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

  const hasCoords = typeof worker.lat === 'number' && typeof worker.lng === 'number';
  const cleanBlocks = worker.scheduleMode === 'custom'
    ? normalizeScheduleBlocks(worker.scheduleBlocks)
    : [];
  const mergedDaysFromBlocks = cleanBlocks.length > 0
    ? [...new Set(cleanBlocks.flatMap(b => b.days))].sort((a, b) => a - b)
    : [];
  const cleanDays = mergedDaysFromBlocks.length > 0
    ? mergedDaysFromBlocks
    : (Array.isArray(worker.availableDays) && worker.availableDays.length > 0 ? worker.availableDays : null);
  const startTimeToSave = (cleanBlocks[0]?.start) || worker.workStartTime || null;
  const endTimeToSave = (cleanBlocks[0]?.end) || worker.workEndTime || null;

  const radiusToSave = worker.serviceRadiusKm === 0
    ? 0
    : ((hasCoords && typeof worker.serviceRadiusKm === 'number' && worker.serviceRadiusKm > 0) ? worker.serviceRadiusKm : null);

  const cleanCategories = Array.isArray(worker.categories) && worker.categories.length > 0
    ? [...new Set(worker.categories.filter(Boolean))].slice(0, 10)
    : (worker.category ? [worker.category] : []);
  const cleanExtraPhones = normalizeAdditionalPhones(worker.additionalPhones);

  const { error: workerError } = await client.from('workers').insert({
    id: worker.id,
    name: worker.name,
    nickname: worker.nickname || null,
    trade: worker.trade,
    zone: worker.zone || null,
    category: cleanCategories[0] || worker.category,
    categories: cleanCategories,
    avatar: worker.avatar,
    whatsapp: worker.whatsapp || null,
    additional_phones: cleanExtraPhones.length > 0 ? cleanExtraPhones : null,
    bio: worker.bio || null,
    schedule_mode: worker.scheduleMode || null,
    available_days: cleanDays,
    work_start_time: startTimeToSave,
    work_end_time: endTimeToSave,
    schedule_blocks: cleanBlocks.length > 0 ? cleanBlocks : null,
    photo_url: worker.photoUrl || null,
    gallery_urls: [],
    lat: hasCoords ? worker.lat : null,
    lng: hasCoords ? worker.lng : null,
    service_radius_km: radiusToSave,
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

  const cleanTags = Array.isArray(review.tags) ? review.tags.filter(Boolean).slice(0, 5) : [];

  const { error } = await client.from('reviews').insert({
    worker_id: workerId,
    author: review.author || 'Vecino de la comunidad',
    client_avatar: review.clientAvatar || 'client_alt',
    rating: review.rating || 5,
    text: review.text,
    tags: cleanTags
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
