// =========================================================================
// ILUSTRACIONES SVG PERSONALIZADAS ESTILO 3D SUAVE
// =========================================================================

function getAvatarSVG(type, sizeClass = 'w-full h-full') {
  switch (type) {
    // 1. Elena Vargas (Carpintera y Maestra de taller) — Taller de madera, suéter amarillo, mandil y serrucho
    case 'elena':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgElena" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#D9C29C"/>
            <stop offset="100%" stop-color="#B9996B"/>
          </linearGradient>
          <linearGradient id="sweaterElena" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFE047"/>
            <stop offset="100%" stop-color="#E8B923"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgElena)"/>
        <!-- Panel perforado de taller de carpintería al fondo -->
        <rect x="16" y="24" width="60" height="74" rx="8" fill="#8C6239" opacity="0.35"/>
        <circle cx="30" cy="40" r="2.2" fill="#5C3D22" opacity="0.5"/>
        <circle cx="46" cy="40" r="2.2" fill="#5C3D22" opacity="0.5"/>
        <circle cx="62" cy="40" r="2.2" fill="#5C3D22" opacity="0.5"/>
        <circle cx="30" cy="58" r="2.2" fill="#5C3D22" opacity="0.5"/>
        <circle cx="46" cy="58" r="2.2" fill="#5C3D22" opacity="0.5"/>
        <!-- Escuadra metálica colgada -->
        <path d="M150 38 H172 V80" fill="none" stroke="#64748B" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Suéter amarillo -->
        <path d="M26 144 C36 110 66 102 100 102 C134 102 164 110 174 144 L174 200 L26 200 Z" fill="url(#sweaterElena)"/>
        <!-- Mandil de carpintería verde taller con bolsillo de herramientas -->
        <path d="M62 118 L138 118 L146 200 L54 200 Z" fill="#2D7A47"/>
        <rect x="76" y="142" width="48" height="24" rx="6" fill="#215E35"/>
        <rect x="84" y="130" width="7" height="16" rx="2" fill="#F2C94C"/>
        <rect x="96" y="128" width="6" height="18" rx="2" fill="#CBD5E1"/>
        <!-- Cuello y cabeza -->
        <rect x="89" y="84" width="22" height="20" rx="9" fill="#6E3B20"/>
        <circle cx="100" cy="66" r="25" fill="#7A4426"/>
        <!-- Cabello dorado recogido en chongo -->
        <path d="M76 58 C82 36 118 36 124 58 C114 48 86 48 76 58 Z" fill="#D99B38"/>
        <circle cx="122" cy="44" r="10" fill="#C48629"/>
        <!-- Lentes de seguridad claros -->
        <rect x="82" y="59" width="15" height="10" rx="4" fill="#FFFFFF" fill-opacity="0.35" stroke="#F8FAFC" stroke-width="2"/>
        <rect x="103" y="59" width="15" height="10" rx="4" fill="#FFFFFF" fill-opacity="0.35" stroke="#F8FAFC" stroke-width="2"/>
        <circle cx="90" cy="64" r="2.3" fill="#2A160C"/>
        <circle cx="110" cy="64" r="2.3" fill="#2A160C"/>
        <path d="M91 75 Q100 81 109 75" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Banco / tablón de madera adelante -->
        <rect x="12" y="172" width="176" height="28" rx="6" fill="#A46434"/>
        <line x1="24" y1="184" x2="176" y2="184" stroke="#7E4A22" stroke-width="2" opacity="0.5"/>
        <!-- Serrucho en mano derecha trabajando la madera -->
        <path d="M138 148 L178 134 L182 146 L142 162 Z" fill="#CBD5E1"/>
        <path d="M126 144 C126 138 138 136 142 144 L144 162 C140 166 128 164 126 158 Z" fill="#C95232"/>
        <circle cx="134" cy="152" r="9" fill="#7A4426"/>
        <!-- Mano izquierda sosteniendo la tabla -->
        <circle cx="62" cy="172" r="10" fill="#7A4426"/>
      </svg>`;

    // 2. María Martínez (Plomera)
    case 'maria':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgMaria" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#B5DFC0"/>
            <stop offset="100%" stop-color="#8EC49D"/>
          </linearGradient>
          <linearGradient id="suitMaria" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#286631"/>
            <stop offset="100%" stop-color="#15401C"/>
          </linearGradient>
          <linearGradient id="gloveMaria" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#8BB8EE"/>
            <stop offset="100%" stop-color="#5B8EC9"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgMaria)"/>
        <circle cx="70" cy="78" r="18" fill="#A63A24"/>
        <circle cx="122" cy="76" r="16" fill="#A63A24"/>
        <path d="M12 135 C22 110 56 104 100 104 C144 104 178 112 188 135 L188 200 L12 200 Z" fill="url(#suitMaria)"/>
        <rect x="78" y="96" width="38" height="20" rx="8" fill="#1E5225"/>
        <circle cx="96" cy="104" r="3" fill="#E8C23B"/>
        <circle cx="96" cy="116" r="3" fill="#E8C23B"/>
        <rect x="86" y="84" width="22" height="16" rx="8" fill="#F2B9A1"/>
        <rect x="76" y="42" width="42" height="48" rx="20" fill="#F9C6B0"/>
        <path d="M74 44 C74 16 126 16 126 44 L120 50 L80 50 Z" fill="#1A2C1D"/>
        <rect x="76" y="42" width="44" height="10" rx="5" fill="#4A7FD1"/>
        <rect x="79" y="51" width="18" height="13" rx="6" fill="#E6F4FA" fill-opacity="0.7" stroke="#5A89C7" stroke-width="2.5"/>
        <rect x="99" y="51" width="18" height="13" rx="6" fill="#E6F4FA" fill-opacity="0.7" stroke="#5A89C7" stroke-width="2.5"/>
        <circle cx="88" cy="58" r="3" fill="#1D2A20"/>
        <circle cx="107" cy="58" r="3" fill="#1D2A20"/>
        <circle cx="99" cy="67" r="4" fill="#E8A990"/>
        <path d="M90 74 Q98 78 106 73" fill="none" stroke="#2D1E18" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M144 128 C134 138 136 154 152 162" fill="none" stroke="#9BA8B4" stroke-width="11" stroke-linecap="round"/>
        <path d="M120 156 L136 86 L154 88" fill="none" stroke="#EAB829" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="116" y="138" width="12" height="26" rx="4" transform="rotate(12 116 138)" fill="#1F2421"/>
        <path d="M34 198 C46 166 74 152 104 150 C118 148 128 156 124 168 C118 180 96 192 84 200 Z" fill="url(#gloveMaria)"/>
        <path d="M138 148 C154 142 174 152 178 172 L170 200 L132 200 C128 182 128 156 138 148 Z" fill="url(#gloveMaria)"/>
      </svg>`;

    // 3. Rosa Morales (Albañilería y mantenimiento) — Muro de ladrillos, cuchara de albañil con mezcla, blusa azul y cabello plateado
    case 'rosa':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgRosa" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F7DC67"/>
            <stop offset="100%" stop-color="#E9C53A"/>
          </linearGradient>
          <linearGradient id="blouseRosa" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#4A86E8"/>
            <stop offset="100%" stop-color="#295BB0"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgRosa)"/>
        <!-- Muro de ladrillos en construcción al lado derecho -->
        <rect x="136" y="150" width="32" height="14" rx="2.5" fill="#C95232" stroke="#F3E5D8" stroke-width="2"/>
        <rect x="168" y="150" width="26" height="14" rx="2.5" fill="#B54427" stroke="#F3E5D8" stroke-width="2"/>
        <rect x="148" y="135" width="32" height="14" rx="2.5" fill="#D45D3B" stroke="#F3E5D8" stroke-width="2"/>
        <rect x="136" y="165" width="26" height="15" rx="2.5" fill="#B54427" stroke="#F3E5D8" stroke-width="2"/>
        <rect x="162" y="165" width="32" height="15" rx="2.5" fill="#C95232" stroke="#F3E5D8" stroke-width="2"/>
        <!-- Blusa azul de trabajo y tirantes de overol -->
        <path d="M18 144 C28 108 60 100 96 100 C132 100 156 116 160 148 L160 200 L18 200 Z" fill="url(#blouseRosa)"/>
        <rect x="64" y="114" width="10" height="86" fill="#3B4D6B"/>
        <rect x="114" y="114" width="10" height="86" fill="#3B4D6B"/>
        <rect x="60" y="144" width="68" height="56" rx="8" fill="#3B4D6B"/>
        <!-- Cabello plateado suave -->
        <path d="M62 46 C46 58 44 92 50 116 C54 128 68 130 74 116 C80 102 82 86 82 68 Z" fill="#D9DCE2"/>
        <path d="M60 44 C74 26 112 28 118 52 C122 68 116 90 104 96 L70 94 Z" fill="#E6E8ED"/>
        <!-- Rostro piel morena cálida -->
        <circle cx="92" cy="66" r="23" fill="#A66B36"/>
        <!-- Lentes verdes -->
        <rect x="76" y="59" width="13" height="9" rx="3.5" fill="#FFFFFF" fill-opacity="0.3" stroke="#3F7A38" stroke-width="2.2"/>
        <rect x="94" y="59" width="13" height="9" rx="3.5" fill="#FFFFFF" fill-opacity="0.3" stroke="#3F7A38" stroke-width="2.2"/>
        <line x1="89" y1="63" x2="94" y2="63" stroke="#3F7A38" stroke-width="2"/>
        <circle cx="82" cy="63" r="2.1" fill="#2A180A"/>
        <circle cx="100" cy="63" r="2.1" fill="#2A180A"/>
        <path d="M85 76 Q92 81 99 76" fill="none" stroke="#4A2A10" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Casco amarillo de obra arriba -->
        <path d="M64 48 C66 24 120 24 122 48 Z" fill="#F59E0B"/>
        <rect x="60" y="45" width="66" height="6" rx="3" fill="#D97706"/>
        <!-- Cuchara de albañil con mezcla en mano -->
        <path d="M126 122 L152 108 L146 132 L126 122 Z" fill="#94A3B8"/>
        <ellipse cx="143" cy="118" rx="7" ry="4" fill="#CBD5E1"/>
        <rect x="108" y="128" width="22" height="8" rx="4" transform="rotate(-26 108 128)" fill="#B45309"/>
        <circle cx="112" cy="138" r="10" fill="#A66B36"/>
      </svg>`;

    // 4. Sofía Herrera (Electricista e Instalaciones) — Silla de ruedas, suéter verde, foco LED encendido, multímetro y destornillador aislado
    case 'sofia':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgSofia" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F6E6E6"/>
            <stop offset="100%" stop-color="#EBD4D4"/>
          </linearGradient>
          <linearGradient id="sweaterSofia" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#318A3B"/>
            <stop offset="100%" stop-color="#1E6326"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgSofia)"/>
        <!-- Foco LED encendido arriba a la derecha -->
        <circle cx="154" cy="54" r="15" fill="#FDE047" opacity="0.35"/>
        <circle cx="154" cy="54" r="10" fill="#FACC15"/>
        <rect x="149" y="64" width="10" height="6" rx="2" fill="#64748B"/>
        <path d="M154 32 V36 M174 54 H170 M168 40 L165 43 M140 40 L143 43" stroke="#EAB308" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Respaldo silla de ruedas -->
        <rect x="64" y="34" width="52" height="92" rx="16" fill="#2A2A2D"/>
        <!-- Cuerpo suéter verde -->
        <path d="M44 108 C48 82 74 74 106 74 C140 74 166 86 170 118 L170 178 L44 178 Z" fill="url(#sweaterSofia)"/>
        <!-- Pantalón azul sentado -->
        <path d="M54 172 L160 172 L160 200 L54 200 Z" fill="#2448B3"/>
        <!-- Rostro y cuello -->
        <rect x="90" y="66" width="18" height="14" rx="6" fill="#F2C9A8"/>
        <rect x="80" y="30" width="38" height="42" rx="18" fill="#F9D5B8"/>
        <!-- Cabello castaño con coleta lateral -->
        <path d="M80 44 C80 26 116 26 118 44 C108 38 92 38 80 44 Z" fill="#C47D3B"/>
        <path d="M82 50 C68 62 64 88 70 106 C78 110 88 100 90 86 Z" fill="#C47D3B"/>
        <!-- Ojos y sonrisa -->
        <circle cx="92" cy="50" r="2.2" fill="#2D2016"/>
        <circle cx="106" cy="50" r="2.2" fill="#2D2016"/>
        <path d="M94 60 Q99 64 104 60" fill="none" stroke="#8C5B3C" stroke-width="2" stroke-linecap="round"/>
        <!-- Multímetro digital amarillo en mano -->
        <rect x="92" y="114" width="34" height="50" rx="7" fill="#F59E0B"/>
        <rect x="98" y="121" width="22" height="14" rx="3" fill="#DCFCE7"/>
        <circle cx="109" cy="147" r="7" fill="#1F2937"/>
        <line x1="109" y1="147" x2="113" y2="143" stroke="#F8FAFC" stroke-width="2" stroke-linecap="round"/>
        <!-- Cables rojo y negro del multímetro -->
        <path d="M126 146 C144 146 150 132 146 118" fill="none" stroke="#EF4444" stroke-width="3" stroke-linecap="round"/>
        <path d="M126 156 C148 160 160 144 156 126" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>
        <!-- Destornillador aislado en mano derecha -->
        <rect x="142" y="100" width="8" height="22" rx="4" fill="#DC2626"/>
        <line x1="146" y1="100" x2="146" y2="82" stroke="#94A3B8" stroke-width="3.2" stroke-linecap="round"/>
        <!-- Apoyabrazos silla de ruedas -->
        <rect x="42" y="156" width="48" height="12" rx="6" fill="#2B2B2E"/>
        <circle cx="92" cy="156" r="9" fill="#F9D5B8"/>
      </svg>`;

    // 5. Mateo Cruz (Carpintero de puertas) — Puerta de madera atrás, mandil azul, martillo y flexómetro amarillo
    case 'mateo':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgMateo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#DCE9FA"/>
            <stop offset="100%" stop-color="#BBD3F2"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgMateo)"/>
        <!-- Puerta de madera recién restaurada al fondo izquierdo -->
        <rect x="16" y="42" width="46" height="114" rx="5" fill="#B6723B"/>
        <rect x="23" y="52" width="32" height="36" rx="3" fill="#9A5B2A"/>
        <rect x="23" y="96" width="32" height="44" rx="3" fill="#9A5B2A"/>
        <circle cx="54" cy="96" r="3.5" fill="#F59E0B"/>
        <!-- Camisa terracota y mandil azul de carpintero -->
        <path d="M32 144 C42 110 70 104 100 104 C130 104 158 110 168 144 L168 200 L32 200 Z" fill="#B55B34"/>
        <rect x="70" y="116" width="60" height="84" rx="10" fill="#3B4D6B"/>
        <rect x="82" y="148" width="36" height="20" rx="5" fill="#2A3852"/>
        <!-- Cuello y rostro -->
        <rect x="88" y="86" width="24" height="22" rx="10" fill="#E5B18A"/>
        <circle cx="100" cy="66" r="27" fill="#EBB994"/>
        <!-- Lápiz amarillo de carpintero detrás de la oreja -->
        <rect x="122" y="52" width="18" height="4.5" rx="2" transform="rotate(-24 122 52)" fill="#FACC15"/>
        <!-- Cabello castaño oscuro -->
        <path d="M72 60 C72 32 128 32 128 60 C116 50 84 50 72 60 Z" fill="#3D2B24"/>
        <circle cx="90" cy="66" r="2.6" fill="#2A1D18"/>
        <circle cx="110" cy="66" r="2.6" fill="#2A1D18"/>
        <path d="M92 78 Q100 84 108 78" fill="none" stroke="#5A392B" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Martillo en mano derecha -->
        <rect x="144" y="102" width="9" height="48" rx="4" transform="rotate(14 144 102)" fill="#C2814B"/>
        <path d="M136 90 H168 C172 90 174 96 170 102 H138 C134 102 134 90 136 90 Z" transform="rotate(14 152 96)" fill="#475569"/>
        <circle cx="144" cy="144" r="10" fill="#EBB994"/>
        <!-- Flexómetro amarillo en bolsillo/mano izquierda -->
        <rect x="52" y="142" width="26" height="24" rx="7" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/>
        <circle cx="65" cy="154" r="5" fill="#1F2937"/>
      </svg>`;

    // 6. Lucía Paredes (Técnica Electricista) — Casco amarillo, guantes aislantes, pinzas y foco encendido
    case 'lucia':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgLucia" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#EDE4FA"/>
            <stop offset="100%" stop-color="#D7C7F2"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgLucia)"/>
        <!-- Centro de carga / tablero eléctrico al fondo izquierdo -->
        <rect x="18" y="66" width="38" height="58" rx="6" fill="#64748B"/>
        <rect x="24" y="74" width="26" height="42" rx="3" fill="#CBD5E1"/>
        <rect x="29" y="82" width="16" height="6" rx="1.5" fill="#1E293B"/>
        <rect x="29" y="92" width="16" height="6" rx="1.5" fill="#1E293B"/>
        <rect x="29" y="102" width="16" height="6" rx="1.5" fill="#EF4444"/>
        <!-- Rayo brillante amarillo a la derecha -->
        <path d="M164 44 L148 70 H160 L152 92 L174 62 H161 L164 44 Z" fill="#FACC15"/>
        <!-- Uniforme morado técnico con cinturón de herramientas -->
        <path d="M30 144 C40 110 70 104 100 104 C130 104 160 110 170 144 L170 200 L30 200 Z" fill="#65558F"/>
        <rect x="52" y="162" width="96" height="12" rx="4" fill="#3B2E58"/>
        <rect x="92" y="160" width="16" height="16" rx="3" fill="#FACC15"/>
        <!-- Cuello y rostro -->
        <rect x="88" y="86" width="24" height="22" rx="10" fill="#D99B72"/>
        <circle cx="100" cy="68" r="26" fill="#E3A67D"/>
        <!-- Cabello oscuro bob -->
        <path d="M72 68 C72 34 128 34 128 68 C128 84 122 94 116 96 L116 60 C108 50 92 50 84 60 L84 96 C78 94 72 84 72 68 Z" fill="#2B2138"/>
        <!-- Casco amarillo de electricista -->
        <path d="M70 54 C72 26 128 26 130 54 Z" fill="#FACC15"/>
        <rect x="66" y="51" width="68" height="6" rx="3" fill="#EAB308"/>
        <!-- Ojos y sonrisa -->
        <circle cx="90" cy="69" r="2.6" fill="#241914"/>
        <circle cx="110" cy="69" r="2.6" fill="#241914"/>
        <path d="M92 81 Q100 86 108 81" fill="none" stroke="#5A392B" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Pinzas de electricista con mango rojo/amarillo -->
        <path d="M142 128 L154 104 L162 108 L152 132 Z" fill="#475569"/>
        <path d="M138 130 L132 154 M152 132 L162 154" stroke="#EF4444" stroke-width="6.5" stroke-linecap="round"/>
        <!-- Guante aislante amarillo -->
        <circle cx="146" cy="146" r="11" fill="#FDE047" stroke="#CA8A04" stroke-width="2"/>
      </svg>`;

    // 7. Javier Ramírez (Pintor e Impermeabilizante)
    case 'javier':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgJavier" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#A8D8F0"/>
            <stop offset="100%" stop-color="#76B7DC"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgJavier)"/>
        <!-- Rodillo de pintura -->
        <rect x="142" y="54" width="32" height="16" rx="7" fill="#FFD166" transform="rotate(-14 142 54)"/>
        <path d="M158 68 L148 118" stroke="#4A5568" stroke-width="5" stroke-linecap="round"/>
        <rect x="141" y="114" width="12" height="28" rx="5" fill="#E05A47" transform="rotate(10 141 114)"/>
        <!-- Camisa celeste y overol blanco de pintor -->
        <path d="M26 142 C36 110 66 104 100 104 C134 104 164 110 174 142 L174 200 L26 200 Z" fill="#3B82C4"/>
        <rect x="64" y="122" width="72" height="78" rx="12" fill="#F8FAFC"/>
        <rect x="68" y="106" width="12" height="32" rx="4" fill="#F8FAFC"/>
        <rect x="120" y="106" width="12" height="32" rx="4" fill="#F8FAFC"/>
        <circle cx="74" cy="128" r="3" fill="#CBD5E1"/>
        <circle cx="126" cy="128" r="3" fill="#CBD5E1"/>
        <!-- Salpicaduras discretas de pintura -->
        <circle cx="84" cy="156" r="4" fill="#FFD166"/>
        <circle cx="112" cy="166" r="3" fill="#65558F"/>
        <circle cx="96" cy="146" r="2.5" fill="#52B788"/>
        <!-- Cuello y rostro -->
        <rect x="88" y="84" width="24" height="22" rx="10" fill="#C98A5B"/>
        <circle cx="100" cy="68" r="27" fill="#D89A6C"/>
        <!-- Barba suave -->
        <path d="M76 72 C78 92 122 92 124 72 C116 84 84 84 76 72 Z" fill="#3E2B22"/>
        <!-- Gorra de pintor -->
        <path d="M72 56 C74 34 126 34 128 56 Z" fill="#F8FAFC"/>
        <rect x="70" y="52" width="66" height="8" rx="4" fill="#E2E8F0"/>
        <!-- Ojos y sonrisa -->
        <circle cx="90" cy="66" r="2.6" fill="#231712"/>
        <circle cx="110" cy="66" r="2.6" fill="#231712"/>
        <path d="M92 77 Q100 83 108 77" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
      </svg>`;

    // 8. Carmen Delgado (Jardinera y Paisajismo)
    case 'carmen':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgCarmen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FAD4C0"/>
            <stop offset="100%" stop-color="#F2B496"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgCarmen)"/>
        <!-- Hojas decorativas -->
        <ellipse cx="40" cy="126" rx="12" ry="22" transform="rotate(-24 40 126)" fill="#40916C"/>
        <ellipse cx="162" cy="120" rx="11" ry="20" transform="rotate(22 162 120)" fill="#52B788"/>
        <!-- Camisa crema y mandil verde oliva -->
        <path d="M28 144 C38 112 68 106 100 106 C132 106 162 112 172 144 L172 200 L28 200 Z" fill="#FFF8EE"/>
        <path d="M64 118 L136 118 L142 200 L58 200 Z" fill="#3A7D44"/>
        <rect x="78" y="148" width="44" height="24" rx="8" fill="#2D6A37"/>
        <!-- Trenzas oscuras -->
        <circle cx="70" cy="96" r="10" fill="#2C1D18"/>
        <circle cx="130" cy="96" r="10" fill="#2C1D18"/>
        <!-- Cuello y rostro -->
        <rect x="89" y="86" width="22" height="20" rx="9" fill="#BA7B4D"/>
        <circle cx="100" cy="68" r="26" fill="#C9895B"/>
        <!-- Sombrero de paja -->
        <ellipse cx="100" cy="48" rx="46" ry="11" fill="#E9C46A"/>
        <path d="M70 46 C74 22 126 22 130 46 Z" fill="#F4D58D"/>
        <rect x="72" y="42" width="56" height="5" rx="2.5" fill="#C95232"/>
        <!-- Ojos y sonrisa -->
        <circle cx="90" cy="67" r="2.5" fill="#231610"/>
        <circle cx="110" cy="67" r="2.5" fill="#231610"/>
        <path d="M91 78 Q100 84 109 78" fill="none" stroke="#5E351F" stroke-width="2.4" stroke-linecap="round"/>
      </svg>`;

    // 9. Héctor Soto (Herrero y Cerrajero)
    case 'hector':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgHector" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F2C894"/>
            <stop offset="100%" stop-color="#D99B58"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgHector)"/>
        <!-- Llave metálica grande a la derecha -->
        <circle cx="160" cy="96" r="13" fill="none" stroke="#475569" stroke-width="6"/>
        <path d="M160 109 L160 156 M160 140 L172 140 M160 150 L170 150" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
        <!-- Camisa mezclilla y mandil de cuero -->
        <path d="M24 142 C36 108 66 104 100 104 C134 104 164 108 176 142 L176 200 L24 200 Z" fill="#3B5B8A"/>
        <path d="M64 122 L136 122 L144 200 L56 200 Z" fill="#5C3A21"/>
        <!-- Cuello y rostro -->
        <rect x="88" y="84" width="24" height="22" rx="10" fill="#B5754A"/>
        <circle cx="100" cy="66" r="27" fill="#C48356"/>
        <!-- Cabello canoso en los lados -->
        <path d="M72 60 C72 34 128 34 128 60 C118 48 82 48 72 60 Z" fill="#4A4E59"/>
        <!-- Lentes -->
        <rect x="80" y="60" width="16" height="11" rx="4" fill="#FFFFFF" fill-opacity="0.35" stroke="#2D3748" stroke-width="2.4"/>
        <rect x="104" y="60" width="16" height="11" rx="4" fill="#FFFFFF" fill-opacity="0.35" stroke="#2D3748" stroke-width="2.4"/>
        <line x1="96" y1="65" x2="104" y2="65" stroke="#2D3748" stroke-width="2.4"/>
        <circle cx="88" cy="65" r="2.2" fill="#1A202C"/>
        <circle cx="112" cy="65" r="2.2" fill="#1A202C"/>
        <!-- Bigote amigable -->
        <path d="M86 78 Q100 72 114 78 Q100 84 86 78 Z" fill="#4A4E59"/>
      </svg>`;

    // 10. Diana Ortiz (Plomera y Gas) — Chaleco de trabajo, llave Stillson roja, tubería de cobre y llama azul de gas
    case 'diana':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgDiana" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#C7EAE4"/>
            <stop offset="100%" stop-color="#8FD3C7"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgDiana)"/>
        <!-- Tubería de cobre y válvula de gas a la izquierda -->
        <path d="M22 150 V106 C22 96 30 90 40 90 H54" fill="none" stroke="#D97736" stroke-width="10" stroke-linecap="round"/>
        <circle cx="38" cy="90" r="7" fill="#EAB308"/>
        <!-- Llama azul de gas limpia arriba izquierda -->
        <path d="M38 56 C38 56 48 67 48 74 C48 80 43.5 84 38 84 C32.5 84 28 80 28 74 C28 67 38 56 38 56 Z" fill="#2563EB"/>
        <path d="M38 66 C38 66 43 72 43 76 C43 79 40.8 81 38 81 C35.2 81 33 79 33 76 C33 72 38 66 38 66 Z" fill="#93C5FD"/>
        <!-- Cabello rizado oscuro atrás -->
        <circle cx="72" cy="68" r="18" fill="#2A1E2E"/>
        <circle cx="128" cy="68" r="18" fill="#2A1E2E"/>
        <circle cx="76" cy="90" r="14" fill="#2A1E2E"/>
        <circle cx="124" cy="90" r="14" fill="#2A1E2E"/>
        <!-- Polo coral y chaleco de trabajo -->
        <path d="M28 144 C38 112 68 106 100 106 C132 106 162 112 172 144 L172 200 L28 200 Z" fill="#E76F51"/>
        <path d="M58 114 L84 114 L84 200 L52 200 Z" fill="#264653"/>
        <path d="M116 114 L142 114 L148 200 L116 200 Z" fill="#264653"/>
        <!-- Cuello y rostro -->
        <rect x="89" y="86" width="22" height="20" rx="9" fill="#D99B72"/>
        <circle cx="100" cy="68" r="25" fill="#E6AB84"/>
        <!-- Cabello arriba -->
        <path d="M74 62 C76 34 124 34 126 62 C114 48 86 48 74 62 Z" fill="#2A1E2E"/>
        <!-- Ojos y sonrisa -->
        <circle cx="91" cy="68" r="2.5" fill="#1F1614"/>
        <circle cx="109" cy="68" r="2.5" fill="#1F1614"/>
        <path d="M92 78 Q100 84 108 78" fill="none" stroke="#6B3B28" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Llave Stillson roja de plomería en mano derecha -->
        <g transform="rotate(18 152 128)">
          <rect x="148" y="102" width="11" height="58" rx="5" fill="#DC2626"/>
          <path d="M142 84 H166 V98 H158 V92 H148 V102 H142 Z" fill="#475569"/>
          <rect x="145" y="100" width="16" height="7" rx="2" fill="#64748B"/>
        </g>
        <circle cx="148" cy="146" r="10" fill="#E6AB84"/>
      </svg>`;

    // 11. Roberto Sánchez (Don Beto — Plomería, Electricidad y Albañilería)
    case 'roberto':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgRoberto" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFE0B2"/>
            <stop offset="100%" stop-color="#F2B974"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgRoberto)"/>
        <!-- Foco y llave cruzados al fondo -->
        <circle cx="42" cy="58" r="14" fill="#FDE047" opacity="0.4"/>
        <circle cx="42" cy="58" r="9" fill="#FACC15"/>
        <rect x="38" y="67" width="8" height="5" rx="1.5" fill="#64748B"/>
        <!-- Camisa polo gris y chaleco azul multiusos -->
        <path d="M24 144 C34 110 66 104 100 104 C134 104 166 110 176 144 L176 200 L24 200 Z" fill="#475569"/>
        <path d="M56 114 L86 114 L86 200 L48 200 Z" fill="#1D4ED8"/>
        <path d="M114 114 L144 114 L152 200 L114 200 Z" fill="#1D4ED8"/>
        <!-- Cinturón de herramientas -->
        <rect x="52" y="164" width="96" height="14" rx="4" fill="#78350F"/>
        <rect x="90" y="162" width="20" height="18" rx="3" fill="#D97706"/>
        <!-- Cuello y rostro cálido -->
        <rect x="88" y="84" width="24" height="22" rx="10" fill="#B87A4B"/>
        <circle cx="100" cy="66" r="26" fill="#C98A5B"/>
        <!-- Gorra azul de técnico -->
        <path d="M72 56 C74 32 126 32 128 56 Z" fill="#1E40AF"/>
        <rect x="68" y="52" width="66" height="7" rx="3.5" fill="#1D4ED8"/>
        <!-- Ojos, bigote y sonrisa -->
        <circle cx="90" cy="65" r="2.5" fill="#231610"/>
        <circle cx="110" cy="65" r="2.5" fill="#231610"/>
        <path d="M88 76 Q100 71 112 76 Q100 81 88 76 Z" fill="#3E2B22"/>
        <path d="M93 82 Q100 86 107 82" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Llave inglesa en mano derecha -->
        <g transform="rotate(20 154 130)">
          <rect x="150" y="100" width="10" height="54" rx="4.5" fill="#94A3B8"/>
          <path d="M142 88 C142 80 168 80 168 88 C168 95 162 100 158 100 H152 C148 100 142 95 142 88 Z" fill="#64748B"/>
          <rect x="151" y="80" width="8" height="10" rx="2" fill="#F2B974"/>
        </g>
        <circle cx="148" cy="148" r="10" fill="#C98A5B"/>
        <!-- Destornillador aislado en mano izquierda -->
        <rect x="44" y="124" width="9" height="24" rx="4" transform="rotate(-16 44 124)" fill="#DC2626"/>
        <line x1="45" y1="124" x2="39" y2="104" stroke="#CBD5E1" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="52" cy="148" r="10" fill="#C98A5B"/>
      </svg>`;

    // 12. Gabriela Torres (Gaby — Pintura y Albañilería)
    case 'gabriela':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgGabriela" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FBCFE8"/>
            <stop offset="100%" stop-color="#E9A8CE"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgGabriela)"/>
        <!-- Muro recién resanado a la izquierda -->
        <rect x="14" y="114" width="44" height="58" rx="5" fill="#F8FAFC" opacity="0.85"/>
        <rect x="18" y="122" width="18" height="10" rx="2" fill="#D97757" opacity="0.7"/>
        <rect x="38" y="122" width="16" height="10" rx="2" fill="#C95232" opacity="0.7"/>
        <rect x="26" y="135" width="22" height="10" rx="2" fill="#D97757" opacity="0.7"/>
        <!-- Cabello oscuro recogido en coleta alta -->
        <circle cx="128" cy="48" r="14" fill="#2A1D24"/>
        <!-- Camiseta blanca y overol coral de pintora -->
        <path d="M28 144 C38 110 68 104 100 104 C132 104 162 110 172 144 L172 200 L28 200 Z" fill="#FFFDF9"/>
        <rect x="64" y="122" width="72" height="78" rx="12" fill="#E05A47"/>
        <rect x="68" y="106" width="11" height="30" rx="4" fill="#E05A47"/>
        <rect x="121" y="106" width="11" height="30" rx="4" fill="#E05A47"/>
        <rect x="80" y="148" width="40" height="22" rx="6" fill="#C2412D"/>
        <!-- Cuello y rostro -->
        <rect x="89" y="85" width="22" height="20" rx="9" fill="#D99B72"/>
        <circle cx="100" cy="67" r="25" fill="#E6AB84"/>
        <!-- Paliacate morado en el cabello -->
        <path d="M74 60 C76 34 124 34 126 60 C114 48 86 48 74 60 Z" fill="#2A1D24"/>
        <path d="M75 50 Q100 38 125 50 L123 57 Q100 46 77 57 Z" fill="#65558F"/>
        <!-- Ojos y sonrisa -->
        <circle cx="91" cy="67" r="2.5" fill="#241612"/>
        <circle cx="109" cy="67" r="2.5" fill="#241612"/>
        <path d="M92 78 Q100 84 108 78" fill="none" stroke="#6B3B28" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Brocha ancha con pintura turquesa en mano derecha -->
        <g transform="rotate(14 150 120)">
          <rect x="145" y="114" width="10" height="34" rx="4" fill="#B45309"/>
          <rect x="137" y="96" width="26" height="19" rx="3" fill="#CBD5E1"/>
          <rect x="137" y="82" width="26" height="15" rx="3" fill="#38BDF8"/>
        </g>
        <circle cx="146" cy="146" r="10" fill="#E6AB84"/>
        <!-- Espátula de resane en mano izquierda -->
        <path d="M48 134 L62 110 L74 116 L60 140 Z" fill="#94A3B8"/>
        <circle cx="54" cy="148" r="10" fill="#E6AB84"/>
      </svg>`;

    // 13. Miguel Ángel Reyes (El Profe Mike — Carpintería, Herrería y Pintura, taller fijo)
    case 'miguel':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgMiguel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#D6D3D1"/>
            <stop offset="100%" stop-color="#A8A29E"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgMiguel)"/>
        <!-- Estructura metálica + tabla de madera estilo industrial al fondo -->
        <rect x="18" y="42" width="54" height="12" rx="3" fill="#A16207"/>
        <path d="M24 54 V112 M64 54 V112 M24 84 H64" stroke="#334155" stroke-width="5" stroke-linecap="round"/>
        <!-- Chispas sutiles de herrería -->
        <circle cx="164" cy="56" r="3" fill="#FACC15"/>
        <circle cx="174" cy="68" r="2.2" fill="#FB923C"/>
        <circle cx="154" cy="46" r="2" fill="#FEF08A"/>
        <!-- Camisa negra de taller y mandil de piel café -->
        <path d="M26 144 C36 110 66 104 100 104 C134 104 164 110 174 144 L174 200 L26 200 Z" fill="#1E293B"/>
        <path d="M62 118 L138 118 L146 200 L54 200 Z" fill="#7C4A27"/>
        <rect x="78" y="148" width="44" height="24" rx="6" fill="#5C341A"/>
        <!-- Cuello y rostro -->
        <rect x="88" y="84" width="24" height="22" rx="10" fill="#C48A62"/>
        <circle cx="100" cy="66" r="26" fill="#D49A72"/>
        <!-- Barba cuidada -->
        <path d="M77 70 C79 92 121 92 123 70 C115 83 85 83 77 70 Z" fill="#292524"/>
        <!-- Cabello oscuro y goggles de soldadura arriba en la frente -->
        <path d="M74 58 C74 32 126 32 126 58 C114 48 86 48 74 58 Z" fill="#292524"/>
        <rect x="78" y="40" width="20" height="12" rx="5" fill="#0F172A" stroke="#F59E0B" stroke-width="2.2"/>
        <rect x="102" y="40" width="20" height="12" rx="5" fill="#0F172A" stroke="#F59E0B" stroke-width="2.2"/>
        <line x1="98" y1="46" x2="102" y2="46" stroke="#F59E0B" stroke-width="2.2"/>
        <!-- Ojos y sonrisa -->
        <circle cx="90" cy="66" r="2.5" fill="#1C1917"/>
        <circle cx="110" cy="66" r="2.5" fill="#1C1917"/>
        <path d="M92 78 Q100 83 108 78" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Escuadra y cepillo de madera en mano derecha -->
        <path d="M138 112 L166 112 L166 154" fill="none" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="146" cy="148" r="10" fill="#D49A72"/>
      </svg>`;

    // 14. Patricia Mendoza (Paty — Jardinería y Plomería / Riego)
    case 'patricia':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgPatricia" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#D9F99D"/>
            <stop offset="100%" stop-color="#A3E635"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgPatricia)"/>
        <!-- Planta y gotas de riego al fondo -->
        <path d="M36 146 V108" stroke="#15803D" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="28" cy="116" rx="10" ry="16" transform="rotate(-32 28 116)" fill="#22C55E"/>
        <ellipse cx="44" cy="110" rx="10" ry="16" transform="rotate(28 44 110)" fill="#16A34A"/>
        <!-- Gotitas de riego azul -->
        <path d="M162 56 C162 56 170 66 170 72 C170 76.5 166.4 80 162 80 C157.6 80 154 76.5 154 72 C154 66 162 56 162 56 Z" fill="#0EA5E9"/>
        <circle cx="148" cy="84" r="4" fill="#38BDF8"/>
        <!-- Camisa blanca y chaleco verde bosque -->
        <path d="M28 144 C38 112 68 106 100 106 C132 106 162 112 172 144 L172 200 L28 200 Z" fill="#F8FAFC"/>
        <path d="M58 114 L86 114 L86 200 L52 200 Z" fill="#166534"/>
        <path d="M114 114 L142 114 L148 200 L114 200 Z" fill="#166534"/>
        <!-- Cabello castaño a los hombros -->
        <circle cx="72" cy="82" r="16" fill="#5C3A21"/>
        <circle cx="128" cy="82" r="16" fill="#5C3A21"/>
        <!-- Cuello y rostro -->
        <rect x="89" y="85" width="22" height="20" rx="9" fill="#CFA07A"/>
        <circle cx="100" cy="67" r="25" fill="#DFB08A"/>
        <!-- Visera verde oliva -->
        <path d="M74 58 C76 34 124 34 126 58 Z" fill="#5C3A21"/>
        <rect x="70" y="48" width="60" height="8" rx="4" fill="#15803D"/>
        <!-- Ojos y sonrisa -->
        <circle cx="91" cy="68" r="2.5" fill="#231610"/>
        <circle cx="109" cy="68" r="2.5" fill="#231610"/>
        <path d="M92 79 Q100 85 108 79" fill="none" stroke="#6B3B28" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Tijeras de podar en mano derecha -->
        <path d="M144 134 L162 106 M152 136 L142 106" stroke="#475569" stroke-width="5" stroke-linecap="round"/>
        <path d="M144 134 L138 156 M152 136 L160 156" stroke="#EA580C" stroke-width="6" stroke-linecap="round"/>
        <circle cx="148" cy="148" r="10" fill="#DFB08A"/>
      </svg>`;

    // 15. Fernando Castillo (Fer — Electricidad y Herrería / Portones automáticos)
    case 'fernando':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgFernando" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#C7D2FE"/>
            <stop offset="100%" stop-color="#818CF8"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgFernando)"/>
        <!-- Reja/portón metálico atrás a la izquierda -->
        <path d="M22 68 V140 M36 68 V140 M50 68 V140 M16 84 H56 M16 122 H56" stroke="#312E81" stroke-width="4" stroke-linecap="round" opacity="0.45"/>
        <!-- Rayo eléctrico amarillo a la derecha -->
        <path d="M164 42 L150 66 H160 L153 88 L174 60 H162 L164 42 Z" fill="#FACC15"/>
        <!-- Chamarra técnica azul marino con franja reflejante -->
        <path d="M26 144 C36 110 66 104 100 104 C134 104 164 110 174 144 L174 200 L26 200 Z" fill="#1E293B"/>
        <rect x="44" y="150" width="112" height="10" rx="3" fill="#38BDF8" opacity="0.85"/>
        <rect x="96" y="106" width="8" height="94" fill="#334155"/>
        <!-- Cuello y rostro -->
        <rect x="88" y="84" width="24" height="22" rx="10" fill="#B57B52"/>
        <circle cx="100" cy="66" r="26" fill="#C78C62"/>
        <!-- Cabello corto moderno -->
        <path d="M74 60 C72 34 126 30 128 58 C118 46 86 46 74 60 Z" fill="#1F2937"/>
        <!-- Lentes de seguridad claros con marco oscuro -->
        <rect x="81" y="59" width="16" height="11" rx="4" fill="#E0F2FE" fill-opacity="0.35" stroke="#1E293B" stroke-width="2.2"/>
        <rect x="103" y="59" width="16" height="11" rx="4" fill="#E0F2FE" fill-opacity="0.35" stroke="#1E293B" stroke-width="2.2"/>
        <line x1="97" y1="64" x2="103" y2="64" stroke="#1E293B" stroke-width="2.2"/>
        <circle cx="89" cy="64" r="2.2" fill="#111827"/>
        <circle cx="111" cy="64" r="2.2" fill="#111827"/>
        <path d="M92 78 Q100 84 108 78" fill="none" stroke="#522F1C" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Taladro/atornillador inalámbrico en mano derecha -->
        <rect x="134" y="114" width="32" height="16" rx="5" fill="#F59E0B"/>
        <rect x="166" y="119" width="14" height="6" rx="2" fill="#475569"/>
        <rect x="142" y="128" width="10" height="22" rx="4" fill="#1F2937"/>
        <circle cx="146" cy="146" r="10" fill="#C78C62"/>
      </svg>`;

    // 16. Arturo Navarro (Maestro Arturo — 6 oficios: mantenimiento y remodelación integral)
    case 'arturo':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgArturo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FDE68A"/>
            <stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgArturo)"/>
        <!-- Tablero de herramientas discretas al fondo -->
        <rect x="18" y="42" width="44" height="54" rx="8" fill="#92400E" opacity="0.24"/>
        <circle cx="30" cy="56" r="2.5" fill="#78350F" opacity="0.45"/>
        <circle cx="48" cy="56" r="2.5" fill="#78350F" opacity="0.45"/>
        <circle cx="30" cy="74" r="2.5" fill="#78350F" opacity="0.45"/>
        <circle cx="48" cy="74" r="2.5" fill="#78350F" opacity="0.45"/>
        <!-- Camisa verde petróleo y chaleco de maestro multiusos -->
        <path d="M24 144 C34 110 66 104 100 104 C134 104 166 110 176 144 L176 200 L24 200 Z" fill="#0F766E"/>
        <path d="M56 114 L88 114 L88 200 L48 200 Z" fill="#78350F"/>
        <path d="M112 114 L144 114 L152 200 L112 200 Z" fill="#78350F"/>
        <!-- Herramientas asomando en los bolsillos del chaleco -->
        <rect x="64" y="138" width="7" height="22" rx="2.5" fill="#FACC15"/>
        <rect x="74" y="134" width="6" height="26" rx="2.5" fill="#CBD5E1"/>
        <rect x="120" y="136" width="8" height="24" rx="3" fill="#EF4444"/>
        <rect x="131" y="140" width="6" height="20" rx="2.5" fill="#38BDF8"/>
        <!-- Cuello y rostro -->
        <rect x="88" y="84" width="24" height="22" rx="10" fill="#BA825B"/>
        <circle cx="100" cy="66" r="26" fill="#CA926B"/>
        <!-- Cabello entrecano amigable -->
        <path d="M73 60 C73 32 127 32 127 60 C116 48 84 48 73 60 Z" fill="#475569"/>
        <path d="M76 54 C84 44 96 42 104 43" fill="none" stroke="#CBD5E1" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
        <!-- Lentes redondos cálidos -->
        <circle cx="89" cy="66" r="8" fill="#FFFFFF" fill-opacity="0.3" stroke="#1E293B" stroke-width="2.2"/>
        <circle cx="111" cy="66" r="8" fill="#FFFFFF" fill-opacity="0.3" stroke="#1E293B" stroke-width="2.2"/>
        <line x1="97" y1="66" x2="103" y2="66" stroke="#1E293B" stroke-width="2.2"/>
        <circle cx="89" cy="66" r="2.2" fill="#1E293B"/>
        <circle cx="111" cy="66" r="2.2" fill="#1E293B"/>
        <!-- Bigote canoso y sonrisa -->
        <path d="M87 77 Q100 72 113 77 Q100 82 87 77 Z" fill="#475569"/>
        <path d="M93 83 Q100 87 107 83" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Martillo en mano izquierda y llave en mano derecha -->
        <rect x="38" y="106" width="8" height="44" rx="4" transform="rotate(-14 38 106)" fill="#B45309"/>
        <rect x="26" y="96" width="28" height="11" rx="4" transform="rotate(-14 40 101)" fill="#475569"/>
        <circle cx="48" cy="148" r="10" fill="#CA926B"/>
        <g transform="rotate(18 154 128)">
          <rect x="150" y="98" width="9" height="52" rx="4" fill="#94A3B8"/>
          <circle cx="154.5" cy="94" r="10" fill="#64748B"/>
          <rect x="151" y="83" width="7" height="10" rx="2" fill="#F59E0B"/>
        </g>
        <circle cx="150" cy="148" r="10" fill="#CA926B"/>
      </svg>`;

    // 17. Ernesto Morales (Don Neto — Cerrajería y Chapas de Seguridad)
    case 'ernesto':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgErnesto" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FEF3C7"/>
            <stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgErnesto)"/>
        <!-- Candado dorado decorativo al fondo a la izquierda -->
        <rect x="22" y="72" width="32" height="26" rx="6" fill="#B45309" opacity="0.28"/>
        <path d="M29 72 V64 C29 58 47 58 47 64 V72" fill="none" stroke="#B45309" stroke-width="5" stroke-linecap="round" opacity="0.32"/>
        <!-- Polo azul marino con cuello claro -->
        <path d="M24 144 C34 110 66 104 100 104 C134 104 166 110 176 144 L176 200 L24 200 Z" fill="#1E3A5F"/>
        <path d="M84 106 L100 124 L116 106" fill="none" stroke="#93C5FD" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="118" y="132" width="24" height="16" rx="4" fill="#172554" opacity="0.65"/>
        <!-- Cuello y rostro -->
        <rect x="88" y="84" width="24" height="22" rx="10" fill="#B87E56"/>
        <circle cx="100" cy="66" r="26" fill="#CC926A"/>
        <!-- Gorra de trabajo azul oscuro -->
        <path d="M73 56 C75 30 125 30 127 56 Z" fill="#1E40AF"/>
        <path d="M68 54 H136 C136 60 124 62 100 62 C76 62 68 59 68 54 Z" fill="#1E3A8A"/>
        <!-- Ojos, bigote y sonrisa -->
        <circle cx="91" cy="67" r="2.5" fill="#1F1612"/>
        <circle cx="109" cy="67" r="2.5" fill="#1F1612"/>
        <path d="M88 76 Q100 72 112 76 Q100 80 88 76 Z" fill="#3B251A"/>
        <path d="M93 82 Q100 86 107 82" fill="none" stroke="#5A3322" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Mano izquierda sosteniendo candado de seguridad -->
        <rect x="30" y="116" width="28" height="24" rx="6" fill="#F59E0B" stroke="#92400E" stroke-width="2"/>
        <path d="M36 116 V108 C36 102 52 102 52 108 V116" fill="none" stroke="#64748B" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="44" cy="128" r="3" fill="#78350F"/>
        <circle cx="46" cy="148" r="10" fill="#CC926A"/>
        <!-- Mano derecha sosteniendo llave grande dorada -->
        <g transform="rotate(-24 156 122)">
          <circle cx="156" cy="96" r="11" fill="none" stroke="#FDE047" stroke-width="5"/>
          <rect x="153" y="106" width="6" height="40" rx="3" fill="#FDE047"/>
          <rect x="159" y="128" width="8" height="4.5" rx="1.5" fill="#FDE047"/>
          <rect x="159" y="137" width="6" height="4.5" rx="1.5" fill="#FDE047"/>
        </g>
        <circle cx="152" cy="148" r="10" fill="#CC926A"/>
      </svg>`;

    // 18. Marisol Domínguez (Mari — Limpieza Profunda de Hogar y Oficinas)
    case 'marisol':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgMarisol" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#CCFBF1"/>
            <stop offset="100%" stop-color="#2DD4BF"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgMarisol)"/>
        <!-- Destellos de limpieza al fondo -->
        <path d="M36 52 L39 62 L49 65 L39 68 L36 78 L33 68 L23 65 L33 62 Z" fill="#FFFFFF" opacity="0.9"/>
        <path d="M164 46 L166.5 54 L174.5 56.5 L166.5 59 L164 67 L161.5 59 L153.5 56.5 L161.5 54 Z" fill="#FFFFFF" opacity="0.9"/>
        <circle cx="154" cy="82" r="4" fill="#FFFFFF" opacity="0.7"/>
        <!-- Blusa blanca y mandil turquesa -->
        <path d="M28 146 C38 112 68 106 100 106 C132 106 162 112 172 146 L172 200 L28 200 Z" fill="#FFFFFF"/>
        <path d="M62 122 H138 L146 200 H54 Z" fill="#0D9488"/>
        <path d="M74 106 L74 126 M126 106 L126 126" stroke="#0D9488" stroke-width="6" stroke-linecap="round"/>
        <rect x="80" y="148" width="40" height="24" rx="6" fill="#0F766E"/>
        <!-- Cabello recogido en chongo alto -->
        <circle cx="100" cy="30" r="14" fill="#3E2723"/>
        <path d="M70 74 C70 38 130 38 130 74 C128 84 122 86 118 82 L82 82 C78 86 72 84 70 74 Z" fill="#3E2723"/>
        <!-- Bandana turquesa -->
        <path d="M74 52 Q100 40 126 52" fill="none" stroke="#14B8A6" stroke-width="6" stroke-linecap="round"/>
        <!-- Cuello y rostro -->
        <rect x="89" y="84" width="22" height="22" rx="9" fill="#D4A37D"/>
        <circle cx="100" cy="67" r="25" fill="#E3B490"/>
        <circle cx="91" cy="67" r="2.4" fill="#231610"/>
        <circle cx="109" cy="67" r="2.4" fill="#231610"/>
        <path d="M92 78 Q100 84 108 78" fill="none" stroke="#7A4430" stroke-width="2.3" stroke-linecap="round"/>
        <!-- Atomizador en mano izquierda (con guante amarillo) -->
        <rect x="34" y="114" width="22" height="32" rx="7" fill="#38BDF8"/>
        <rect x="40" y="104" width="10" height="12" rx="3" fill="#0284C7"/>
        <path d="M38 104 H56 L60 110 H48" fill="none" stroke="#0369A1" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="48" cy="144" r="10" fill="#FACC15"/>
        <!-- Paño de microfibra en mano derecha (con guante amarillo) -->
        <rect x="142" y="122" width="28" height="24" rx="6" transform="rotate(14 156 134)" fill="#FDE047"/>
        <circle cx="150" cy="144" r="10" fill="#FACC15"/>
      </svg>`;

    // 19. Óscar Benítez (El Inge Óscar — Mecánica Automotriz y Diagnóstico)
    case 'oscar':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgOscar" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E2E8F0"/>
            <stop offset="100%" stop-color="#64748B"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgOscar)"/>
        <!-- Engrane mecánico sutil al fondo -->
        <circle cx="160" cy="64" r="20" fill="none" stroke="#334155" stroke-width="6" stroke-dasharray="7 6" opacity="0.32"/>
        <circle cx="160" cy="64" r="9" fill="none" stroke="#334155" stroke-width="4" opacity="0.32"/>
        <!-- Overol de taller rojo oscuro y playera gris -->
        <path d="M24 146 C34 110 66 104 100 104 C134 104 166 110 176 146 L176 200 L24 200 Z" fill="#334155"/>
        <path d="M58 118 H142 L152 200 H48 Z" fill="#B91C1C"/>
        <rect x="66" y="104" width="12" height="24" rx="4" fill="#991B1B"/>
        <rect x="122" y="104" width="12" height="24" rx="4" fill="#991B1B"/>
        <rect x="78" y="138" width="44" height="22" rx="5" fill="#7F1D1D"/>
        <!-- Cuello y rostro -->
        <rect x="88" y="84" width="24" height="22" rx="10" fill="#B0764E"/>
        <circle cx="100" cy="66" r="26" fill="#C4885F"/>
        <!-- Cabello corto oscuro y barba recortada -->
        <path d="M74 58 C74 32 126 32 126 58 C116 46 84 46 74 58 Z" fill="#1E293B"/>
        <path d="M78 72 C80 94 120 94 122 72 C116 84 84 84 78 72 Z" fill="#1E293B" opacity="0.88"/>
        <!-- Ojos y sonrisa -->
        <circle cx="91" cy="65" r="2.5" fill="#111827"/>
        <circle cx="109" cy="65" r="2.5" fill="#111827"/>
        <path d="M93 77 Q100 82 107 77" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Llave combinada cromada en mano izquierda -->
        <g transform="rotate(-20 44 124)">
          <rect x="39" y="96" width="9" height="54" rx="4" fill="#E2E8F0" stroke="#475569" stroke-width="1.5"/>
          <circle cx="43.5" cy="92" r="10" fill="#CBD5E1" stroke="#475569" stroke-width="1.5"/>
          <rect x="40" y="81" width="7" height="10" rx="2" fill="#94A3B8"/>
        </g>
        <circle cx="48" cy="148" r="10" fill="#C4885F"/>
        <!-- Escáner automotriz OBD en mano derecha -->
        <rect x="138" y="106" width="28" height="38" rx="6" fill="#1E293B"/>
        <rect x="143" y="112" width="18" height="14" rx="2.5" fill="#38BDF8"/>
        <circle cx="148" cy="133" r="2.2" fill="#22C55E"/>
        <circle cx="156" cy="133" r="2.2" fill="#FACC15"/>
        <circle cx="150" cy="148" r="10" fill="#C4885F"/>
      </svg>`;

    // 20. Raúl Aguirre (Rulo Climas — Aire Acondicionado y Refrigeración)
    case 'raul':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgRaul" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E0F2FE"/>
            <stop offset="100%" stop-color="#38BDF8"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgRaul)"/>
        <!-- Copos de aire frío y minisplit al fondo -->
        <rect x="20" y="48" width="52" height="20" rx="6" fill="#FFFFFF" opacity="0.88"/>
        <line x1="28" y1="62" x2="64" y2="62" stroke="#0284C7" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M162 46 V70 M150 58 H174 M154 50 L170 66 M170 50 L154 66" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.9"/>
        <!-- Polo técnico azul cobalto con franja blanca -->
        <path d="M24 146 C34 110 66 104 100 104 C134 104 166 110 176 146 L176 200 L24 200 Z" fill="#0369A1"/>
        <rect x="40" y="138" width="120" height="8" rx="3" fill="#E0F2FE" opacity="0.85"/>
        <!-- Cuello y rostro -->
        <rect x="88" y="84" width="24" height="22" rx="10" fill="#C48F68"/>
        <circle cx="100" cy="66" r="26" fill="#D5A078"/>
        <!-- Cabello castaño con tupé suave -->
        <path d="M74 60 C72 30 128 30 126 60 C116 47 86 47 74 60 Z" fill="#4E342E"/>
        <!-- Ojos y sonrisa -->
        <circle cx="91" cy="67" r="2.5" fill="#1F1612"/>
        <circle cx="109" cy="67" r="2.5" fill="#1F1612"/>
        <path d="M92 78 Q100 84 108 78" fill="none" stroke="#6D3F2A" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Manómetro de refrigeración (azul y rojo) en manos -->
        <circle cx="48" cy="118" r="13" fill="#FFFFFF" stroke="#0284C7" stroke-width="4"/>
        <line x1="48" y1="118" x2="54" y2="112" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M48 131 V148" stroke="#0284C7" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="48" cy="148" r="10" fill="#D5A078"/>
        <circle cx="152" cy="118" r="13" fill="#FFFFFF" stroke="#EF4444" stroke-width="4"/>
        <line x1="152" y1="118" x2="158" y2="113" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M152 131 V148" stroke="#EF4444" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="152" cy="148" r="10" fill="#D5A078"/>
      </svg>`;

    // 21. Teresa Sandoval (Tere — Tapicería de Muebles y Restauración)
    case 'teresa':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgTeresa" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FCE7F3"/>
            <stop offset="100%" stop-color="#C084FC"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgTeresa)"/>
        <!-- Sillón tapizado sutil al fondo -->
        <rect x="20" y="66" width="38" height="26" rx="8" fill="#7E22CE" opacity="0.22"/>
        <rect x="16" y="78" width="46" height="16" rx="6" fill="#6B21A8" opacity="0.26"/>
        <!-- Blusa crema y mandil ciruela con cinta métrica al cuello -->
        <path d="M28 146 C38 112 68 106 100 106 C132 106 162 112 172 146 L172 200 L28 200 Z" fill="#FDF2F8"/>
        <path d="M62 122 H138 L148 200 H52 Z" fill="#6B21A8"/>
        <path d="M84 104 V142 M116 104 V142" stroke="#FACC15" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M84 114 H86 M84 124 H86 M84 134 H86 M114 114 H116 M114 124 H116 M114 134 H116" stroke="#854D0E" stroke-width="2"/>
        <!-- Cabello ondulado castaño -->
        <circle cx="72" cy="80" r="18" fill="#4A2C2A"/>
        <circle cx="128" cy="80" r="18" fill="#4A2C2A"/>
        <path d="M72 64 C72 34 128 34 128 64 Z" fill="#4A2C2A"/>
        <!-- Cuello y rostro -->
        <rect x="89" y="84" width="22" height="22" rx="9" fill="#CFA07A"/>
        <circle cx="100" cy="67" r="25" fill="#E0B18B"/>
        <circle cx="91" cy="67" r="2.4" fill="#231610"/>
        <circle cx="109" cy="67" r="2.4" fill="#231610"/>
        <path d="M92 78 Q100 84 108 78" fill="none" stroke="#7A4430" stroke-width="2.3" stroke-linecap="round"/>
        <!-- Rollo de tela en mano izquierda -->
        <rect x="26" y="114" width="24" height="36" rx="8" transform="rotate(-12 38 132)" fill="#EC4899"/>
        <ellipse cx="35" cy="115" rx="11" ry="4.5" transform="rotate(-12 35 115)" fill="#F9A8D4"/>
        <circle cx="48" cy="146" r="10" fill="#E0B18B"/>
        <!-- Tijeras de tapicería en mano derecha -->
        <path d="M144 134 L166 106 M154 136 L146 104" stroke="#475569" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="143" cy="144" r="6" fill="none" stroke="#F59E0B" stroke-width="3.5"/>
        <circle cx="157" cy="146" r="6" fill="none" stroke="#F59E0B" stroke-width="3.5"/>
        <circle cx="150" cy="150" r="9.5" fill="#E0B18B"/>
      </svg>`;

    // Avatar de cliente que recomienda
    case 'client_blue':
      return `
      <svg viewBox="0 0 120 120" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="60" r="60" fill="#F2D252"/>
        <path d="M14 96 C22 76 42 72 60 72 C78 72 98 76 106 96 L106 120 L14 120 Z" fill="#C93322"/>
        <path d="M34 52 C34 22 86 22 86 52 L88 84 L32 84 Z" fill="#2970D6"/>
        <rect x="44" y="34" width="32" height="38" rx="16" fill="#F7D5BA"/>
        <circle cx="53" cy="50" r="2.5" fill="#1E1815"/>
        <circle cx="67" cy="50" r="2.5" fill="#1E1815"/>
        <path d="M55 60 Q60 64 65 60" fill="none" stroke="#6E4735" stroke-width="2" stroke-linecap="round"/>
        <path d="M36 92 C36 74 44 68 48 68 C52 68 56 76 56 88 L52 120 L34 120 Z" fill="#F2C8A7"/>
      </svg>`;

    // Avatar de cliente alternativo
    case 'client_alt':
      return `
      <svg viewBox="0 0 120 120" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="60" r="60" fill="#D5E8D4"/>
        <path d="M18 96 C26 78 44 74 60 74 C76 74 94 78 102 96 L102 120 L18 120 Z" fill="#65558F"/>
        <circle cx="60" cy="50" r="20" fill="#D99F76"/>
        <path d="M40 48 C40 28 80 28 80 48 C72 42 48 42 40 48 Z" fill="#3B2A22"/>
        <circle cx="53" cy="50" r="2.3" fill="#211612"/>
        <circle cx="67" cy="50" r="2.3" fill="#211612"/>
        <path d="M54 58 Q60 63 66 58" fill="none" stroke="#523426" stroke-width="2" stroke-linecap="round"/>
      </svg>`;

    default:
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <circle cx="100" cy="100" r="100" fill="#E8DEF8"/>
        <circle cx="100" cy="78" r="32" fill="#65558F"/>
        <path d="M42 178 C48 134 74 124 100 124 C126 124 152 134 158 178 Z" fill="#65558F"/>
      </svg>`;
  }
}
