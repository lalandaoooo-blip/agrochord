import type { AnimalKind, ParadeAnimalSpec } from './types';

function buildCattleSvg(variant: ParadeAnimalSpec['variant']): string {
  const isWhiteAndBlack = variant === 'primary';
  const hideColor = isWhiteAndBlack ? '#FFFDF9' : '#B97845';
  const patchColor = isWhiteAndBlack ? '#1A2420' : '#6A3D21';
  const earColor = isWhiteAndBlack ? '#25312C' : '#583219';

  return `
    <svg viewBox="0 0 180 124" width="180" height="124" xmlns="http://www.w3.org/2000/svg" overflow="visible">
      <ellipse cx="90" cy="116" rx="54" ry="6.5" fill="rgba(6, 20, 12, 0.28)" />
      <g class="animal-body-bob">
        <g class="leg-back-b">
          <rect x="44" y="75" width="10" height="36" rx="4" fill="${patchColor}" />
          <rect x="44" y="106" width="10" height="6" rx="2" fill="#181F1C" />
        </g>
        <g class="leg-front-b">
          <rect x="116" y="75" width="10" height="36" rx="4" fill="${patchColor}" />
          <rect x="116" y="106" width="10" height="6" rx="2" fill="#181F1C" />
        </g>

        <path class="tail-sway" d="M 38 48 Q 22 60, 26 84" fill="none" stroke="${patchColor}" stroke-width="4" stroke-linecap="round" />
        <ellipse class="tail-sway" cx="26" cy="86" rx="4.5" ry="6.5" fill="#1A2420" />

        <path d="M 38 48 C 36 32, 66 28, 108 32 C 128 34, 138 42, 136 58 C 134 78, 118 84, 88 83 C 54 83, 39 74, 38 48 Z" fill="${hideColor}" stroke="#202D27" stroke-width="1.5" />
        <path d="M 60 33 C 78 30, 88 44, 82 58 C 72 64, 56 54, 60 33 Z" fill="${patchColor}" />
        <path d="M 102 45 C 118 42, 128 54, 120 70 C 106 72, 96 60, 102 45 Z" fill="${patchColor}" />

        <path d="M 86 78 C 88 89, 104 89, 106 78 Z" fill="#F2B8B0" />

        <g class="leg-back-a">
          <rect x="55" y="75" width="11" height="38" rx="4.5" fill="${hideColor}" stroke="#202D27" stroke-width="1.2" />
          <rect x="55" y="108" width="11" height="6" rx="2" fill="#181F1C" />
        </g>
        <g class="leg-front-a">
          <rect x="106" y="75" width="11" height="38" rx="4.5" fill="${hideColor}" stroke="#202D27" stroke-width="1.2" />
          <rect x="106" y="108" width="11" height="6" rx="2" fill="#181F1C" />
        </g>

        <path d="M 122 38 C 134 28, 149 28, 158 36 C 166 44, 168 57, 158 63 C 148 68, 136 62, 126 54 Z" fill="${hideColor}" stroke="#202D27" stroke-width="1.4" />
        <path d="M 134 32 C 144 30, 152 38, 146 47 C 136 48, 131 40, 134 32 Z" fill="${patchColor}" />

        <path d="M 132 32 C 127 22, 129 17, 136 22" fill="none" stroke="#EAE1C8" stroke-width="3.6" stroke-linecap="round" />
        <path d="M 145 30 C 149 20, 156 17, 153 26" fill="none" stroke="#EAE1C8" stroke-width="3.6" stroke-linecap="round" />

        <ellipse cx="131" cy="39" rx="7" ry="4" transform="rotate(-24 131 39)" fill="${earColor}" />
        <ellipse cx="160" cy="54" rx="10" ry="7.5" fill="#F2B8B0" />
        <circle cx="157" cy="53" r="1.4" fill="#6D413C" />
        <circle cx="163" cy="54" r="1.4" fill="#6D413C" />
        <circle cx="147" cy="43" r="2.2" fill="#141C18" />
        <circle cx="147.7" cy="42.3" r="0.7" fill="#FFFFFF" />

        <path d="M 126 52 Q 134 59, 138 49" fill="none" stroke="#F2B932" stroke-width="3" stroke-linecap="round" />
        <circle cx="135" cy="59" r="3.6" fill="#F2B932" stroke="#9D6B09" stroke-width="0.9" />
      </g>
    </svg>
  `;
}

function buildGoatSvg(variant: ParadeAnimalSpec['variant']): string {
  const coatColor = variant === 'primary' ? '#EDE6D6' : '#8D6644';
  const accentColor = variant === 'primary' ? '#6D5440' : '#4C331E';

  return `
    <svg viewBox="0 0 120 96" width="120" height="96" xmlns="http://www.w3.org/2000/svg" overflow="visible">
      <ellipse cx="60" cy="89" rx="34" ry="5" fill="rgba(6, 20, 12, 0.25)" />
      <g class="animal-body-bob">
        <g class="leg-back-b">
          <rect x="31" y="57" width="6.5" height="27" rx="3" fill="${accentColor}" />
          <rect x="31" y="81" width="6.5" height="4.5" rx="1.5" fill="#1C221F" />
        </g>
        <g class="leg-front-b">
          <rect x="75" y="57" width="6.5" height="27" rx="3" fill="${accentColor}" />
          <rect x="75" y="81" width="6.5" height="4.5" rx="1.5" fill="#1C221F" />
        </g>

        <path class="tail-sway" d="M 27 42 Q 18 35, 22 29" fill="none" stroke="${accentColor}" stroke-width="4" stroke-linecap="round" />

        <path d="M 26 42 C 26 31, 48 29, 76 32 C 88 34, 92 43, 88 54 C 82 63, 40 64, 28 54 Z" fill="${coatColor}" stroke="#2A241E" stroke-width="1.3" />
        <path d="M 42 32 C 55 30, 62 39, 55 48 C 44 50, 38 40, 42 32 Z" fill="${accentColor}" opacity="0.85" />

        <g class="leg-back-a">
          <rect x="39" y="57" width="7" height="28" rx="3" fill="${coatColor}" stroke="#2A241E" stroke-width="1.1" />
          <rect x="39" y="81" width="7" height="4.5" rx="1.5" fill="#1C221F" />
        </g>
        <g class="leg-front-a">
          <rect x="68" y="57" width="7" height="28" rx="3" fill="${coatColor}" stroke="#2A241E" stroke-width="1.1" />
          <rect x="68" y="81" width="7" height="4.5" rx="1.5" fill="#1C221F" />
        </g>

        <path d="M 78 36 L 90 19 L 106 23 C 110 26, 108 35, 99 37 L 85 45 Z" fill="${coatColor}" stroke="#2A241E" stroke-width="1.2" />
        <path d="M 99 36 L 103 46 L 96 42 Z" fill="${accentColor}" />
        <path d="M 88 20 C 83 10, 74 9, 72 14" fill="none" stroke="#D8CEB6" stroke-width="2.8" stroke-linecap="round" />
        <path d="M 93 19 C 91 10, 84 8, 81 13" fill="none" stroke="#D8CEB6" stroke-width="2.8" stroke-linecap="round" />
        <ellipse cx="86" cy="26" rx="6" ry="3" transform="rotate(-40 86 26)" fill="${accentColor}" />
        <circle cx="96" cy="25" r="1.8" fill="#1A1A1A" />
        <circle cx="96.5" cy="24.5" r="0.6" fill="#FFFFFF" />
      </g>
    </svg>
  `;
}

function buildHenSvg(variant: ParadeAnimalSpec['variant']): string {
  const featherColor = variant === 'primary' ? '#C96A2E' : variant === 'secondary' ? '#FFF6E8' : '#7D4B2A';
  const wingColor = variant === 'primary' ? '#A8501F' : variant === 'secondary' ? '#EEDEC4' : '#5E361C';

  return `
    <svg viewBox="0 0 68 62" width="68" height="62" xmlns="http://www.w3.org/2000/svg" overflow="visible">
      <ellipse cx="34" cy="57" rx="16" ry="3.5" fill="rgba(6, 20, 12, 0.24)" />
      <g class="hen-body-bob">
        <g class="hen-leg-b">
          <line x1="29" y1="41" x2="28" y2="54" stroke="#E49E26" stroke-width="2.4" stroke-linecap="round" />
          <line x1="28" y1="54" x2="34" y2="55" stroke="#E49E26" stroke-width="2.1" stroke-linecap="round" />
        </g>

        <path d="M 16 26 L 8 17 L 15 21 L 11 13 L 22 22 Z" fill="${wingColor}" />

        <path d="M 16 27 C 16 21, 34 20, 44 25 C 51 28, 52 38, 44 43 C 33 46, 17 42, 16 27 Z" fill="${featherColor}" stroke="#2A1F18" stroke-width="1.1" />

        <g class="hen-leg-a">
          <line x1="36" y1="41" x2="37" y2="55" stroke="#F2B932" stroke-width="2.5" stroke-linecap="round" />
          <line x1="37" y1="55" x2="43" y2="56" stroke="#F2B932" stroke-width="2.2" stroke-linecap="round" />
        </g>

        <path class="wing-flutter" d="M 24 28 C 32 25, 39 29, 38 36 C 31 39, 23 36, 24 28 Z" fill="${wingColor}" />

        <circle cx="46" cy="20" r="8" fill="${featherColor}" stroke="#2A1F18" stroke-width="1" />
        <path d="M 42 13 C 42 8, 46 8, 47 12 C 49 8, 52 10, 51 14 Z" fill="#D6493E" />
        <ellipse cx="48" cy="26" rx="2.4" ry="3.2" fill="#D6493E" />
        <polygon points="53,18 61,21 53,23" fill="#F2B932" />
        <circle cx="48.5" cy="19" r="1.4" fill="#181818" />
        <circle cx="49" cy="18.6" r="0.5" fill="#FFFFFF" />
      </g>
    </svg>
  `;
}

export function buildAnimalSvg(
  kind: AnimalKind,
  variant: ParadeAnimalSpec['variant'],
): string {
  switch (kind) {
    case 'cattle':
      return buildCattleSvg(variant);
    case 'goat':
      return buildGoatSvg(variant);
    case 'hen':
      return buildHenSvg(variant);
  }
}
