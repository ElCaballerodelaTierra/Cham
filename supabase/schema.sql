-- =========================================================================
-- ESQUEMA DE BASE DE DATOS PARA CHAM - PERSONAS CONFIABLES (SUPABASE / POSTGRES)
-- Refleja todos los campos del formulario "Registrarme", reseñas y solicitudes
-- =========================================================================

-- 1. Tabla de personas trabajadoras (perfiles públicos)
create table if not exists public.workers (
  id text primary key,
  name text not null check (char_length(trim(name)) between 2 and 120),
  nickname text check (nickname is null or char_length(trim(nickname)) <= 40),
  trade text not null check (char_length(trim(trade)) between 2 and 260),
  category text not null check (char_length(trim(category)) >= 2),
  categories text[] not null default '{}' check (cardinality(categories) between 1 and 10),
  avatar text not null default 'lucia',
  whatsapp text check (whatsapp is null or whatsapp ~ '^[0-9]{7,15}$'),
  additional_phones jsonb check (
    additional_phones is null
    or (
      jsonb_typeof(additional_phones) = 'array'
      and jsonb_array_length(additional_phones) between 1 and 3
    )
  ),
  bio text,
  photo_url text,
  gallery_urls text[] not null default '{}',
  -- Horario y días disponibles (opcionales)
  schedule_mode text check (schedule_mode is null or schedule_mode in ('custom', '24_7', 'appointment')),
  available_days smallint[] check (
    available_days is null
    or (
      cardinality(available_days) between 1 and 7
      and available_days <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]
    )
  ),
  work_start_time time,
  work_end_time time,
  schedule_blocks jsonb check (
    schedule_blocks is null
    or (
      jsonb_typeof(schedule_blocks) = 'array'
      and jsonb_array_length(schedule_blocks) between 1 and 3
    )
  ),
  -- Ubicación de trabajo y radio de desplazamiento (opcionales)
  zone text check (zone is null or char_length(trim(zone)) <= 240),
  lat double precision check (lat is null or (lat between -90 and 90)),
  lng double precision check (lng is null or (lng between -180 and 180)),
  service_radius_km smallint check (service_radius_km is null or (service_radius_km between 0 and 100)),
  -- Destacado y auditoría
  featured boolean not null default true,
  created_at timestamptz not null default now(),
  constraint workers_coords_pair_check check ((lat is null) = (lng is null)),
  constraint workers_radius_requires_coords_check check (service_radius_km is null or service_radius_km = 0 or (lat is not null and lng is not null))
);

-- 2. Tabla de recomendaciones / reseñas
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  worker_id text not null references public.workers(id) on delete cascade,
  author text not null default 'Recomendación comunitaria',
  client_avatar text not null default 'client_alt',
  rating integer not null check (rating between 1 and 5),
  text text not null check (char_length(trim(text)) >= 3),
  tags text[] not null default '{}' check (
    cardinality(tags) <= 5
    and tags <@ array['Puntual', 'Profesional', 'Da garantía', 'Rápido', 'De palabra']::text[]
  ),
  created_at timestamptz not null default now()
);

-- 3. Tabla de solicitudes de contratación
create table if not exists public.hire_requests (
  id uuid primary key default gen_random_uuid(),
  worker_id text not null references public.workers(id) on delete cascade,
  description text not null check (char_length(trim(description)) >= 3),
  urgency text not null default 'Hoy',
  created_at timestamptz not null default now()
);

-- Índices para consultas rápidas
create index if not exists idx_workers_category on public.workers(category);
create index if not exists idx_workers_categories on public.workers using gin(categories);
create index if not exists idx_workers_created_at_desc on public.workers(created_at desc);
create index if not exists idx_workers_schedule_mode on public.workers(schedule_mode) where schedule_mode is not null;
create index if not exists idx_workers_available_days on public.workers using gin(available_days) where available_days is not null;
create index if not exists idx_workers_geo on public.workers(lat, lng) where lat is not null and lng is not null;
create index if not exists idx_reviews_worker_id on public.reviews(worker_id);
create index if not exists idx_reviews_tags on public.reviews using gin(tags) where cardinality(tags) > 0;
create index if not exists idx_hire_requests_worker_id on public.hire_requests(worker_id);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS)
-- =========================================================================

alter table public.workers enable row level security;
alter table public.reviews enable row level security;
alter table public.hire_requests enable row level security;

grant select, insert on public.workers to anon, authenticated;
grant select, insert on public.reviews to anon, authenticated;
grant insert on public.hire_requests to anon, authenticated;

-- Perfiles públicos: cualquiera puede ver y registrarse
drop policy if exists "workers_public_read" on public.workers;
create policy "workers_public_read"
  on public.workers for select
  to anon, authenticated
  using (true);

drop policy if exists "workers_public_insert" on public.workers;
create policy "workers_public_insert"
  on public.workers for insert
  to anon, authenticated
  with check (char_length(trim(name)) >= 2 and char_length(trim(trade)) >= 2);

-- Reseñas públicas: cualquiera puede ver y publicar recomendaciones
drop policy if exists "reviews_public_read" on public.reviews;
create policy "reviews_public_read"
  on public.reviews for select
  to anon, authenticated
  using (true);

drop policy if exists "reviews_public_insert" on public.reviews;
create policy "reviews_public_insert"
  on public.reviews for insert
  to anon, authenticated
  with check (char_length(trim(text)) >= 3 and rating between 1 and 5);

-- Solicitudes de contratación: cualquiera puede enviar, pero no son públicas al leer
drop policy if exists "hire_requests_public_insert" on public.hire_requests;
create policy "hire_requests_public_insert"
  on public.hire_requests for insert
  to anon, authenticated
  with check (char_length(trim(description)) >= 3);

-- =========================================================================
-- STORAGE: BUCKET PÚBLICO PARA FOTOS DE PERFIL (worker-media)
-- =========================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'worker-media',
  'worker-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif', 'image/gif']
)
on conflict (id) do nothing;

drop policy if exists "worker_media_public_read" on storage.objects;
create policy "worker_media_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'worker-media');

drop policy if exists "worker_media_public_upload" on storage.objects;
create policy "worker_media_public_upload"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'worker-media');

-- =========================================================================
-- DATOS INICIALES (SEED)
-- =========================================================================

insert into public.workers (
  id, name, nickname, trade, zone, category, categories, avatar, bio,
  schedule_mode, available_days, work_start_time, work_end_time, schedule_blocks,
  lat, lng, service_radius_km, featured
)
values
  ('elena', 'Elena Vargas', 'Maestra Elena', 'Carpintera y Maestra de taller', 'Roma Norte, Ciudad de México', 'carpinteria', array['carpinteria'], 'elena', 'Me dedico a la carpintería y a hacer muebles a la medida, libreros, restauración de madera y acabados finos para el hogar. Cuido cada detalle para que quede justo como lo imaginas.', 'appointment', array[0,1,2,3,4,5]::smallint[], null, null, null, 19.4194, -99.1620, 8, true),
  ('maria', 'María Martínez', 'Doña Mary', 'Plomera', 'Tlalpan Centro, Ciudad de México', 'plomeria', array['plomeria'], 'maria', 'Me dedico a la plomería residencial: detecto y reparo fugas, instalo calentadores solares, baños y hago mantenimiento hidráulico. También atiendo urgencias con trato directo y honesto.', '24_7', null, null, null, null, 19.2886, -99.1674, 12, true),
  ('rosa', 'Rosa Morales', 'Rosita', 'Albañilería y mantenimiento', 'Azcapotzalco, Ciudad de México', 'albanileria', array['albanileria'], 'rosa', 'Me dedico a la albañilería y mantenimiento del hogar: hago resanes de muros, impermeabilización, reparación de humedad y acabados limpios. Siempre dejo el espacio ordenado al terminar.', 'custom', array[0,1,2,3,4,5]::smallint[], '08:00', '17:00', null, 19.4869, -99.1856, 10, true),
  ('sofia', 'Sofía Herrera', 'Sofi', 'Electricista e Instalaciones', 'Santa María la Ribera, Ciudad de México', 'electricidad', array['electricidad'], 'sofia', 'Me dedico a las instalaciones eléctricas seguras en casa: reviso centros de carga, cambio cableado e instalo iluminación LED. Trabajo con orden, claridad y cuidando la seguridad de tu familia.', 'custom', array[0,1,2,3,4,5]::smallint[], '09:00', '19:00', null, 19.4494, -99.1566, 8, true),
  ('mateo', 'Mateo Cruz', 'Don Mateo', 'Carpintero de puertas', 'Iztacalco, Ciudad de México', 'carpinteria', array['carpinteria'], 'mateo', 'Me dedico a fabricar, ajustar y restaurar puertas de madera, marcos y cerraduras. Busco que cada trabajo quede firme, bien nivelado y duradero.', 'appointment', null, null, null, null, 19.3955, -99.0977, 10, false),
  ('lucia', 'Lucía Paredes', null, 'Técnica Electricista', 'Juárez, Ciudad de México', 'electricidad', array['electricidad'], 'lucia', 'Me dedico al mantenimiento eléctrico preventivo y reparaciones en casa: cambio contactos, instalo lámparas y resuelvo cortocircuitos de forma rápida y segura.', 'custom', array[0,1,2,3,4,5]::smallint[], '10:00', '19:00', null, 19.4270, -99.1610, 6, false),
  ('javier', 'Javier Ramírez', 'Don Javi', 'Pintor e Impermeabilizante', 'Narvarte, Ciudad de México', 'pintura', array['pintura'], 'javier', 'Me dedico a la pintura interior y exterior, acabados en pasta, resanes finos e impermeabilización garantizada. Siempre protejo tus muebles y pisos para dejar todo limpio.', 'custom', array[0,1,2,3,4,5]::smallint[], '08:30', '18:00', '[{"days":[0,1,2,3,4],"start":"08:30","end":"18:00"},{"days":[5],"start":"09:00","end":"14:00"}]'::jsonb, 19.3948, -99.1528, 10, true),
  ('carmen', 'Carmen Delgado', 'Carmi', 'Jardinera y Paisajismo', 'Coyoacán, Ciudad de México', 'jardineria', array['jardineria'], 'carmen', 'Me dedico al diseño y cuidado de jardines, poda profesional, huertos en casa, riego por goteo y recuperación de plantas. Me encanta ayudar a que tus espacios verdes vuelvan a tomar vida.', 'custom', array[1,2,3,4,5,6]::smallint[], '08:00', '16:00', null, 19.3467, -99.1617, 5, true),
  ('hector', 'Héctor Soto', 'El Maestro Soto', 'Herrero y Cerrajero', 'Lindavista, Ciudad de México', 'herreria', array['herreria', 'cerrajeria'], 'hector', 'Me dedico a la herrería y cerrajería: fabrico y reparo portones, protecciones, soldadura eléctrica y cambio chapas de alta seguridad. Trabajo con materiales sólidos para tu tranquilidad.', 'custom', array[0,1,2,3,4,5]::smallint[], '09:00', '19:00', null, 19.4892, -99.1317, 15, true),
  ('diana', 'Diana Ortiz', 'Didi', 'Plomera y Gas', 'Del Valle, Ciudad de México', 'plomeria', array['plomeria'], 'diana', 'Me dedico a la plomería y líneas de gas: instalo estufas, boilers de paso, llaves mezcladoras y hago mantenimiento preventivo. Te explico siempre con calma qué necesita tu instalación.', 'custom', array[0,1,2,3,4,5]::smallint[], '09:00', '18:30', '[{"days":[0,1,2,3,4],"start":"09:00","end":"18:30"},{"days":[5],"start":"09:00","end":"14:00"}]'::jsonb, 19.3834, -99.1672, 8, true),
  ('roberto', 'Roberto Sánchez', 'Don Beto', 'Plomería, Electricidad y Albañilería', 'Benito Juárez, Ciudad de México', 'plomeria', array['plomeria', 'electricidad', 'albanileria'], 'roberto', 'Me dedico al mantenimiento integral de casas y departamentos: resuelvo fugas de agua, fallas eléctricas, cortos y resanes de albañilería en una sola visita. Atiendo emergencias con honestidad y garantía.', '24_7', null, null, null, null, 19.3720, -99.1583, 12, true),
  ('gabriela', 'Gabriela Torres', 'Gaby', 'Pintura y Albañilería', 'Zapopan Centro, Jalisco', 'pintura', array['pintura', 'albanileria'], 'gabriela', 'Me dedico a transformar muros y fachadas: hago aplanados, resane de grietas, impermeabilización y pintura decorativa interior y exterior. Cuido cada esquina y dejo todo impecable.', 'custom', array[0,1,2,3,4,5]::smallint[], '08:30', '18:00', null, 20.7214, -103.3918, 10, true),
  ('miguel', 'Miguel Ángel Reyes', 'El Profe Mike', 'Carpintería, Herrería y Pintura', 'San Pedro Garza García, Nuevo León', 'carpinteria', array['carpinteria', 'herreria', 'pintura'], 'miguel', 'Me dedico a diseñar y fabricar muebles estilo industrial combinando madera fina, estructuras de herrería y acabados en barniz o pintura electrostática. Trabajo directo en mi taller bajo cita para mostrarte muestras y diseños.', 'appointment', array[0,1,2,3,4,5]::smallint[], null, null, null, 25.6573, -100.4024, 0, true),
  ('patricia', 'Patricia Mendoza', 'Paty', 'Jardinería y Plomería', 'Tlajomulco de Zúñiga, Jalisco', 'jardineria', array['jardineria', 'plomeria'], 'patricia', 'Me dedico al diseño de jardines y sistemas de riego automático: instalo tuberías de goteo, llaves de jardín, poda estética y mantenimiento de áreas verdes para casa o condominio.', 'custom', array[1,2,3,4,5,6]::smallint[], '08:00', '16:30', null, 20.4737, -103.4436, 15, true),
  ('fernando', 'Fernando Castillo', 'Fer', 'Electricidad y Herrería', 'Condesa, Ciudad de México', 'electricidad', array['electricidad', 'herreria'], 'fernando', 'Me dedico a la instalación de portones automáticos, motores eléctricos, cerraduras inteligentes, estructuras metálicas e iluminación exterior. Te entrego todo funcionando, seguro y probado.', 'custom', array[0,1,2,3,4]::smallint[], '09:00', '19:00', null, 19.4111, -99.1745, 10, true),
  ('arturo', 'Arturo Navarro', 'Maestro Arturo', 'Plomería, Electricidad, Albañilería, Carpintería, Pintura y Herrería', 'Guadalajara Centro, Jalisco', 'plomeria', array['plomeria', 'electricidad', 'albanileria', 'carpinteria', 'pintura', 'herreria'], 'arturo', 'Me dedico al mantenimiento completo y remodelaciones para el hogar: hago plomería, electricidad, albañilería, carpintería, pintura y herrería. Así puedes resolver varios pendientes de tu casa con una sola persona de confianza.', 'custom', array[0,1,2,3,4,5]::smallint[], '08:00', '19:00', '[{"days":[0,1,2,3,4],"start":"08:00","end":"19:00"},{"days":[5],"start":"08:30","end":"14:00"}]'::jsonb, 20.6767, -103.3475, 15, true),
  ('ernesto', 'Ernesto Morales', 'Don Neto', 'Cerrajería y Chapas de Seguridad', 'Polanco, Ciudad de México', 'cerrajeria', array['cerrajeria'], 'ernesto', 'Me dedico a la cerrajería residencial y automotriz: abro puertas sin dañarlas, hago duplicados con chip, cambio combinaciones e instalo chapas de alta seguridad. Atiendo emergencias a cualquier hora con trato honesto.', '24_7', null, null, null, null, 19.4335, -99.1945, 12, true),
  ('marisol', 'Marisol Domínguez', 'Mari', 'Limpieza Profunda de Hogar y Oficinas', 'Providencia, Guadalajara, Jalisco', 'limpieza', array['limpieza'], 'marisol', 'Me dedico a la limpieza profunda de casas, departamentos y oficinas, incluyendo cocinas, baños, ventanas y entregas después de mudanza o remodelación. Trabajo con mucho cuidado, orden y total confianza.', 'custom', array[0,1,2,3,4,5]::smallint[], '08:00', '16:00', '[{"days":[0,1,2,3,4],"start":"08:00","end":"16:00"},{"days":[5],"start":"08:30","end":"13:30"}]'::jsonb, 20.7010, -103.3820, 10, true),
  ('oscar', 'Óscar Benítez', 'El Inge Óscar', 'Mecánica Automotriz y Diagnóstico', 'Monterrey Centro, Nuevo León', 'mecanica', array['mecanica'], 'oscar', 'Me dedico a la mecánica automotriz preventiva y correctiva: afinaciones, frenos, suspensión, cambio de batería, escaneo por computadora y auxilio vial a domicilio. Te explico cada falla con claridad y sin cobros sorpresa.', 'custom', array[0,1,2,3,4,5]::smallint[], '08:30', '18:30', '[{"days":[0,1,2,3,4],"start":"08:30","end":"18:30"},{"days":[5],"start":"09:00","end":"14:00"}]'::jsonb, 25.6760, -100.3100, 15, true),
  ('raul', 'Raúl Aguirre', 'Rulo Climas', 'Aire Acondicionado y Electricidad', 'Angelópolis, Puebla', 'clima', array['clima', 'electricidad'], 'raul', 'Me dedico a la instalación, mantenimiento preventivo, limpieza profunda y recarga de gas para minisplits y aires acondicionados inverter. Trabajo limpio, cuidando tus muros y garantizando que enfríe como nuevo.', 'custom', array[0,1,2,3,4,5]::smallint[], '09:00', '19:00', '[{"days":[0,1,2,3,4],"start":"09:00","end":"19:00"},{"days":[5],"start":"09:00","end":"14:00"}]'::jsonb, 19.0315, -98.2345, 15, true),
  ('teresa', 'Teresa Sandoval', 'Tere', 'Tapicería de Muebles y Restauración', 'Centro Histórico, Querétaro', 'tapiceria', array['tapiceria'], 'teresa', 'Me dedico a la tapicería y restauración de salas, sillones, sillas de comedor y cabeceras: cambio espumas, resortes y telas con costuras finas y muestrario a domicilio para que tus muebles queden como nuevos.', 'appointment', array[0,1,2,3,4,5]::smallint[], null, null, null, 20.5920, -100.3910, 10, true)
on conflict (id) do nothing;
