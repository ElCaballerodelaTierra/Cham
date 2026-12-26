// =========================================================================
// ILUSTRACIONES SVG PERSONALIZADAS ESTILO 3D SUAVE
// =========================================================================

function getAvatarSVG(type, sizeClass = 'w-full h-full') {
  switch (type) {
    // 1. Elena Vargas (Carpintera / Maestra de taller)
    case 'elena':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgElena" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#80AC6D"/>
            <stop offset="100%" stop-color="#5E894E"/>
          </linearGradient>
          <linearGradient id="sweaterElena" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFE047"/>
            <stop offset="100%" stop-color="#E8B923"/>
          </linearGradient>
          <linearGradient id="pantsElena" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3C9A46"/>
            <stop offset="100%" stop-color="#22682B"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="100" fill="url(#bgElena)"/>
        <rect x="148" y="0" width="52" height="200" fill="#F3EEDB"/>
        <rect x="0" y="140" width="150" height="7" fill="#B5563B"/>
        <rect x="18" y="136" width="22" height="5" rx="2" fill="#F2C94C"/>
        <text x="58" y="34" fill="#D4E8C7" font-size="14" font-family="serif" font-style="italic" opacity="0.85">E=mc²</text>
        <text x="16" y="96" fill="#D4E8C7" font-size="12" font-family="sans-serif" opacity="0.8">3+3</text>
        <text x="20" y="109" fill="#D4E8C7" font-size="12" font-family="sans-serif" opacity="0.8">=6</text>
        <path d="M72 135 L130 135 L146 200 L114 200 L102 162 L90 200 L56 200 Z" fill="url(#pantsElena)"/>
        <path d="M76 92 C58 92 48 76 48 62 C48 54 60 54 62 62 C64 72 72 78 82 78 Z" fill="url(#sweaterElena)"/>
        <circle cx="52" cy="54" r="10" fill="#7A4426"/>
        <path d="M126 84 C148 84 156 106 144 122 C136 130 124 126 122 118 C128 112 136 108 134 100 C132 94 126 94 124 94 Z" fill="url(#sweaterElena)"/>
        <circle cx="122" cy="122" r="9" fill="#7A4426"/>
        <rect x="74" y="76" width="54" height="62" rx="24" fill="url(#sweaterElena)"/>
        <path d="M94 76 L102 118 L110 76" fill="none" stroke="#FFFFFF" stroke-width="2"/>
        <rect x="96" y="114" width="12" height="16" rx="2" fill="#FFFFFF"/>
        <rect x="94" y="64" width="14" height="16" rx="6" fill="#6E3B20"/>
        <circle cx="104" cy="52" r="19" fill="#7A4426"/>
        <path d="M90 36 C100 28 120 34 122 48 C114 44 102 44 92 44 Z" fill="#D99B38"/>
        <circle cx="123" cy="40" r="8" fill="#C48629"/>
        <circle cx="96" cy="50" r="2.2" fill="#2A160C"/>
        <circle cx="106" cy="50" r="2.2" fill="#2A160C"/>
        <path d="M96 58 Q101 63 108 57" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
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

    // 3. Rosa Morales (Albañilería y mantenimiento)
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
        <path d="M168 148 L156 114 M172 148 L174 106 M176 148 L188 118" stroke="#2D7A47" stroke-width="7" stroke-linecap="round"/>
        <path d="M150 144 L190 144 L184 190 L156 190 Z" fill="#C45735"/>
        <path d="M14 142 C24 104 60 94 104 94 C142 94 164 114 168 148 L168 200 L14 200 Z" fill="url(#blouseRosa)"/>
        <path d="M62 42 C46 54 44 90 50 116 C54 130 68 134 74 120 C80 104 82 86 82 68 Z" fill="#D9DCE2"/>
        <path d="M58 40 C72 22 108 24 114 48 C118 66 112 88 100 94 L68 92 Z" fill="#E6E8ED"/>
        <circle cx="88" cy="64" r="22" fill="#A66B36"/>
        <rect x="74" y="57" width="12" height="8" rx="3" fill="none" stroke="#4D7A3C" stroke-width="2"/>
        <rect x="90" y="57" width="12" height="8" rx="3" fill="none" stroke="#4D7A3C" stroke-width="2"/>
        <circle cx="80" cy="61" r="2" fill="#2A180A"/>
        <circle cx="96" cy="61" r="2" fill="#2A180A"/>
        <path d="M84 72 Q90 76 96 72" fill="none" stroke="#4A2A10" stroke-width="2" stroke-linecap="round"/>
        <path d="M114 134 C114 118 142 118 148 124 L164 112 L152 136 C152 156 144 170 130 170 C118 170 114 156 114 134 Z" fill="#C95232"/>
        <path d="M86 156 C98 142 114 136 124 142 C130 146 126 164 114 176 L92 200 L68 200 Z" fill="#A66B36"/>
      </svg>`;

    // 4. Sofía Herrera (Electricista / Instalaciones)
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
        <rect x="66" y="28" width="52" height="90" rx="16" fill="#2A2A2D"/>
        <ellipse cx="44" cy="126" rx="22" ry="34" transform="rotate(-12 44 126)" fill="#E08B32"/>
        <path d="M46 106 C50 80 76 72 108 72 C142 72 168 84 172 116 L172 178 L46 178 Z" fill="url(#sweaterSofia)"/>
        <path d="M56 172 L162 172 L162 200 L56 200 Z" fill="#2448B3"/>
        <rect x="92" y="64" width="18" height="14" rx="6" fill="#F2C9A8"/>
        <rect x="82" y="28" width="38" height="42" rx="18" fill="#F9D5B8"/>
        <path d="M82 42 C82 24 118 24 120 42 C110 36 94 36 82 42 Z" fill="#C47D3B"/>
        <path d="M84 48 C70 60 66 86 72 104 C80 108 90 98 92 84 Z" fill="#C47D3B"/>
        <circle cx="94" cy="48" r="2.2" fill="#2D2016"/>
        <circle cx="108" cy="48" r="2.2" fill="#2D2016"/>
        <path d="M96 58 Q101 62 106 58" fill="none" stroke="#8C5B3C" stroke-width="2" stroke-linecap="round"/>
        <path d="M86 122 L134 118 L128 170 L92 170 Z" fill="#E3972D"/>
        <rect x="98" y="96" width="16" height="26" rx="8" fill="#F7E6B7"/>
        <path d="M122 120 L132 94 M126 120 L140 100" stroke="#3B8C45" stroke-width="4" stroke-linecap="round"/>
        <rect x="44" y="156" width="54" height="12" rx="6" fill="#2B2B2E"/>
        <circle cx="106" cy="146" r="8" fill="#2B2B2E"/>
        <circle cx="106" cy="158" r="10" fill="#F9D5B8"/>
      </svg>`;

    // 5. Mateo Cruz (Carpintero adicional)
    case 'mateo':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <circle cx="100" cy="100" r="100" fill="#D9E6F7"/>
        <path d="M36 146 C44 112 72 106 100 106 C128 106 156 112 164 146 L164 200 L36 200 Z" fill="#B55B34"/>
        <rect x="74" y="116" width="52" height="84" rx="10" fill="#3B4D6B"/>
        <rect x="88" y="88" width="24" height="22" rx="10" fill="#E5B18A"/>
        <circle cx="100" cy="68" r="28" fill="#EBB994"/>
        <path d="M72 62 C72 34 128 34 128 62 C116 52 84 52 72 62 Z" fill="#3D2B24"/>
        <circle cx="90" cy="68" r="2.6" fill="#2A1D18"/>
        <circle cx="110" cy="68" r="2.6" fill="#2A1D18"/>
        <path d="M92 80 Q100 86 108 80" fill="none" stroke="#5A392B" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`;

    // 6. Lucía Paredes (Electricista adicional)
    case 'lucia':
      return `
      <svg viewBox="0 0 200 200" class="${sizeClass}" xmlns="http://www.w3.org/2000/svg">
        <circle cx="100" cy="100" r="100" fill="#E8DEF8"/>
        <path d="M36 146 C44 112 72 106 100 106 C128 106 156 112 164 146 L164 200 L36 200 Z" fill="#65558F"/>
        <rect x="88" y="88" width="24" height="22" rx="10" fill="#D99B72"/>
        <circle cx="100" cy="68" r="28" fill="#E3A67D"/>
        <path d="M70 68 C70 32 130 32 130 68 C130 84 124 94 118 96 L118 60 C108 50 92 50 82 60 L82 96 C76 94 70 84 70 68 Z" fill="#2B2138"/>
        <circle cx="90" cy="68" r="2.6" fill="#241914"/>
        <circle cx="110" cy="68" r="2.6" fill="#241914"/>
        <path d="M92 80 Q100 86 108 80" fill="none" stroke="#5A392B" stroke-width="2.5" stroke-linecap="round"/>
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
