-- =========================================================================
-- ESQUEMA DE BASE DE DATOS PARA OFICIOS CONFIABLES (SUPABASE / POSTGRESQL)
-- Ejecuta este archivo completo en: Supabase Dashboard -> SQL Editor -> Run
-- =========================================================================

-- 1. Tabla de personas trabajadoras (perfiles públicos)
create table if not exists public.workers (
  id text primary key,
  name text not null check (char_length(trim(name)) >= 2),
  nickname text,
  trade text not null check (char_length(trim(trade)) >= 2),
  zone text not null default 'Tu comunidad',
  category text not null check (char_length(trim(category)) >= 2),
  avatar text not null default 'lucia',
  whatsapp text,
  bio text,
  availability text,
  free_quote boolean not null default false,
  photo_url text,
  gallery_urls text[] not null default '{}',
  lat double precision,
  lng double precision,
  service_radius_km smallint check (service_radius_km is null or (service_radius_km between 1 and 100)),
  featured boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Tabla de recomendaciones / reseñas
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  worker_id text not null references public.workers(id) on delete cascade,
  author text not null default 'Recomendación comunitaria',
  client_avatar text not null default 'client_alt',
  rating integer not null check (rating between 1 and 5),
  text text not null check (char_length(trim(text)) >= 3),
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
create index if not exists idx_reviews_worker_id on public.reviews(worker_id);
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

-- Perfiles públicos: cualquiera puede ver y registrar un oficio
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
-- DATOS INICIALES (SEED)
-- =========================================================================

insert into public.workers (id, name, trade, zone, category, avatar, featured)
values
  ('elena', 'Elena Vargas', 'Carpintera y Maestra de taller', 'Zona Centro', 'carpinteria', 'elena', true),
  ('maria', 'María Martínez', 'Plomera', 'Zona Sur', 'plomeria', 'maria', true),
  ('rosa', 'Rosa Morales', 'Albañilería y mantenimiento', 'Zona Norte', 'albanileria', 'rosa', true),
  ('sofia', 'Sofía Herrera', 'Electricista e Instalaciones', 'Zona Poniente', 'electricidad', 'sofia', true),
  ('mateo', 'Mateo Cruz', 'Carpintero de puertas', 'Zona Oriente', 'carpinteria', 'mateo', false),
  ('lucia', 'Lucía Paredes', 'Técnica Electricista', 'Zona Centro', 'electricidad', 'lucia', false)
on conflict (id) do nothing;

-- Insertar reseñas iniciales solo si la tabla reviews está vacía
insert into public.reviews (worker_id, author, client_avatar, rating, text)
select v.worker_id, v.author, v.client_avatar, v.rating, v.text
from (
  values
    ('elena', 'Ana L.', 'client_alt', 5, 'Hizo los libreros de mi sala a la medida exacta, excelente acabado.'),
    ('elena', 'Jorge R.', 'client_blue', 4, 'Muy clara con los costos y entregó antes de lo acordado.'),
    ('maria', 'Valeria G.', 'client_blue', 5, 'Arregló mi baño en menos de 1 hora, la recomiendo'),
    ('maria', 'Luis M.', 'client_alt', 4, 'Detectó una fuga oculta sin romper de más. Súper honesta y rápida.'),
    ('maria', 'Carmen P.', 'client_blue', 4, 'Instaló nuestro calentador solar y nos explicó cómo cuidarlo.'),
    ('rosa', 'Patricia S.', 'client_alt', 5, 'Resanó la humedad del patio y dejó todo limpio y ordenado.'),
    ('rosa', 'Diego T.', 'client_blue', 5, 'Gran experiencia y trato muy amable. Totalmente confiable.'),
    ('sofia', 'Fernanda C.', 'client_blue', 5, 'Cambió todo el cableado de la cocina con mucha seguridad y orden.'),
    ('sofia', 'Raúl V.', 'client_alt', 4, 'Puntual, resolutiva y con precios muy justos.'),
    ('mateo', 'Héctor D.', 'client_alt', 5, 'Restauró la puerta principal de madera y quedó como nueva.'),
    ('lucia', 'Sofía B.', 'client_blue', 5, 'Instaló lámparas LED y revisó el centro de carga en una tarde.')
) as v(worker_id, author, client_avatar, rating, text)
where not exists (select 1 from public.reviews limit 1);
