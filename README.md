# Oficios Confiables

Aplicación web *mobile-first* para conectar personas que trabajan en oficios locales (carpintería, plomería, electricidad, albañilería) y crearles un **perfil público compartible** con recomendaciones de la comunidad.

## Estructura del proyecto

```text
Cham/
├── index.html          # Punto de entrada principal (listo para hosting estático)
├── manifest.json       # Configuración PWA para instalar en móviles
├── robots.txt          # Reglas para buscadores
├── .gitignore          # Archivos ignorados en Git
├── assets/
│   └── favicon.svg     # Ícono de marca
├── css/
│   └── styles.css      # Estilos base, marco móvil y animaciones
├── js/
│   ├── supabase-config.js # Credenciales e inicialización de Supabase
│   ├── avatars.js      # Ilustraciones SVG de perfiles y clientes
│   ├── data.js         # Categorías, lectura/escritura en Supabase y respaldo local
│   └── app.js          # Navegación, rutas de perfiles públicos (#perfil/<id>) y flujos interactivos
└── supabase/
    └── schema.sql      # Tablas (workers, reviews, hire_requests), políticas RLS y datos iniciales
```

## Funcionalidades principales

- **Explora por categorías**: Filtra por Carpintería, Plomería, Electricidad y Albañilería.
- **Perfiles públicos con enlace directo**: Cada persona registrada tiene su propia URL (`#perfil/<id>`, por ejemplo `#perfil/maria`) y un botón para compartirla o copiar el enlace.
- **Registrar un oficio**: Crea un nuevo perfil público con nombre, especialidad, zona/colonia y primera recomendación.
- **Recomendaciones y guardados**: Califica con estrellas, deja reseñas y guarda tus perfiles favoritos (se conservan en `localStorage`).
- **Solicitud de contratación y chat**: Envía solicitudes con nivel de urgencia y conversa desde la pestaña de Mensajes.

## Cómo publicarlo en internet (gratis)

Este proyecto es 100% estático (HTML, CSS y JS) y no requiere compilación. Puedes publicarlo en cualquiera de estas plataformas:

### Opción 1: GitHub Pages
1. Crea un repositorio en GitHub y sube los archivos de esta carpeta.
2. Ve a **Settings → Pages**.
3. En **Source**, selecciona la rama `main` y la carpeta `/ (root)`.
4. Guarda los cambios; en ~1 minuto tu app estará publicada en `https://<tu-usuario>.github.io/<tu-repo>/`.

### Opción 2: Netlify Drop (sin Git)
1. Entra a [app.netlify.com/drop](https://app.netlify.com/drop).
2. Arrastra la carpeta del proyecto directamente al navegador.
3. Obtendrás un enlace público HTTPS al instante.

### Opción 3: Vercel
1. Sube el proyecto a GitHub o usa `npx vercel` desde la carpeta del proyecto.
2. Acepta la configuración por defecto (sitio estático) y obtendrás tu URL pública.

## Conectar con Supabase (base de datos en la nube)

1. Crea una cuenta y un proyecto gratuito en [supabase.com](https://supabase.com).
2. En el panel de Supabase, abre **SQL Editor**, pega el contenido completo de `supabase/schema.sql` y haz clic en **Run**. Esto creará las tablas `workers`, `reviews` y `hire_requests`, activará Row Level Security (RLS) y cargará los 6 perfiles iniciales.
3. Ve a **Project Settings → API** y copia:
   - **Project URL** (ej. `https://xxxx.supabase.co`)
   - **anon / public key**
4. Abre `js/supabase-config.js` y reemplaza `TU_SUPABASE_URL` y `TU_SUPABASE_ANON_KEY`.
5. Recarga la app: en el menú lateral verás el indicador verde **Conectado a Supabase**, y cualquier perfil o recomendación que publiques se guardará en la nube para todos los visitantes.

> **Seguridad**: La clave `anon` está diseñada para usarse en el frontend junto con las políticas RLS definidas en `supabase/schema.sql`. Nunca coloques tu clave `service_role` en el código cliente.
