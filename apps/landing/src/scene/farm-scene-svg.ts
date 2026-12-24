interface HorizonTreeSpec {
  readonly posX: number;
  readonly posY: number;
  readonly width: number;
  readonly height: number;
  readonly fill: string;
}

interface PalmTreeSpec {
  readonly posX: number;
  readonly posY: number;
  readonly scaleFactor: number;
  readonly leanDeg: number;
  readonly delaySeconds: number;
  readonly isDistant: boolean;
}

interface OrchardTreeSpec {
  readonly posX: number;
  readonly posY: number;
  readonly scaleFactor: number;
  readonly canopyFill: string;
  readonly fruitColor: string;
  readonly delaySeconds: number;
}

interface MaizeStalkSpec {
  readonly posX: number;
  readonly posY: number;
  readonly scaleFactor: number;
  readonly delaySeconds: number;
  readonly flipHorizontal: boolean;
}

interface LeafyCropSpec {
  readonly posX: number;
  readonly posY: number;
  readonly scaleFactor: number;
  readonly delaySeconds: number;
  readonly hasTripleLeaf: boolean;
}

interface BovineSpec {
  readonly index: number;
  readonly posX: number;
  readonly posY: number;
  readonly scaleFactor: number;
  readonly facingSign: 1 | -1;
  readonly variant: 'pied' | 'brown';
}

interface SheepSpec {
  readonly index: number;
  readonly posX: number;
  readonly posY: number;
  readonly scaleFactor: number;
  readonly facingSign: 1 | -1;
}

interface GoatSpec {
  readonly index: number;
  readonly posX: number;
  readonly posY: number;
  readonly scaleFactor: number;
  readonly facingSign: 1 | -1;
  readonly coatColor: string;
  readonly shadeColor: string;
  readonly isPied: boolean;
}

interface HenSpec {
  readonly index: number;
  readonly posX: number;
  readonly posY: number;
  readonly facingSign: 1 | -1;
  readonly bodyColor: string;
  readonly wingColor: string;
}

interface CloudSpec {
  readonly index: number;
  readonly posX: number;
  readonly posY: number;
  readonly scaleFactor: number;
}

const CLOUDS: readonly CloudSpec[] = [
  { index: 0, posX: 160, posY: 62, scaleFactor: 1.05 },
  { index: 1, posX: 610, posY: 46, scaleFactor: 0.85 },
  { index: 2, posX: 1090, posY: 74, scaleFactor: 1.15 },
  { index: 3, posX: 1460, posY: 52, scaleFactor: 0.78 },
];

const HORIZON_TREES: readonly HorizonTreeSpec[] = [
  { posX: 38, posY: 222, width: 32, height: 84, fill: '#356B57' },
  { posX: 78, posY: 215, width: 26, height: 74, fill: '#4F8A6B' },
  { posX: 112, posY: 208, width: 30, height: 92, fill: '#2B5B4A' },
  { posX: 162, posY: 204, width: 28, height: 78, fill: '#4B8667' },
  { posX: 198, posY: 210, width: 24, height: 68, fill: '#6EA87B' },
  { posX: 256, posY: 214, width: 30, height: 86, fill: '#336854' },
  { posX: 296, posY: 220, width: 24, height: 66, fill: '#5B9673' },
  { posX: 342, posY: 228, width: 28, height: 74, fill: '#2D5E4E' },
  { posX: 392, posY: 226, width: 26, height: 70, fill: '#4E896A' },
  { posX: 438, posY: 230, width: 24, height: 64, fill: '#6AA478' },
  { posX: 522, posY: 234, width: 28, height: 74, fill: '#366C57' },
  { posX: 562, posY: 236, width: 22, height: 62, fill: '#579270' },
  { posX: 616, posY: 238, width: 28, height: 76, fill: '#2F6150' },
  { posX: 656, posY: 236, width: 24, height: 66, fill: '#4B8668' },
  { posX: 704, posY: 236, width: 26, height: 72, fill: '#68A176' },
  { posX: 758, posY: 238, width: 30, height: 80, fill: '#346A56' },
  { posX: 804, posY: 238, width: 24, height: 66, fill: '#4F8B6B' },
  { posX: 846, posY: 236, width: 28, height: 76, fill: '#2B5B4A' },
  { posX: 936, posY: 236, width: 26, height: 70, fill: '#4F8A6A' },
  { posX: 984, posY: 236, width: 28, height: 76, fill: '#356B57' },
  { posX: 1030, posY: 238, width: 24, height: 64, fill: '#6AA378' },
  { posX: 1126, posY: 234, width: 28, height: 76, fill: '#306351' },
  { posX: 1172, posY: 232, width: 24, height: 68, fill: '#528D6C' },
  { posX: 1222, posY: 228, width: 30, height: 82, fill: '#346A56' },
  { posX: 1272, posY: 226, width: 24, height: 66, fill: '#6CA679' },
  { posX: 1358, posY: 222, width: 28, height: 78, fill: '#2E604F' },
  { posX: 1412, posY: 220, width: 26, height: 74, fill: '#4F8A6B' },
  { posX: 1468, posY: 224, width: 30, height: 84, fill: '#346955' },
  { posX: 1528, posY: 228, width: 26, height: 72, fill: '#599471' },
  { posX: 1572, posY: 232, width: 28, height: 76, fill: '#2C5C4B' },
];

const DISTANT_PALMS: readonly PalmTreeSpec[] = [
  { posX: 138, posY: 212, scaleFactor: 0.52, leanDeg: -6, delaySeconds: 0.2, isDistant: true },
  { posX: 482, posY: 234, scaleFactor: 0.48, leanDeg: 5, delaySeconds: 0.9, isDistant: true },
  { posX: 892, posY: 234, scaleFactor: 0.5, leanDeg: -4, delaySeconds: 1.4, isDistant: true },
  { posX: 1084, posY: 236, scaleFactor: 0.5, leanDeg: 6, delaySeconds: 0.5, isDistant: true },
  { posX: 1316, posY: 224, scaleFactor: 0.54, leanDeg: -5, delaySeconds: 1.8, isDistant: true },
];

const PLANTATION_PALMS: readonly PalmTreeSpec[] = [
  { posX: 1045, posY: 462, scaleFactor: 0.92, leanDeg: -5, delaySeconds: 0.3, isDistant: false },
  { posX: 1160, posY: 488, scaleFactor: 1.0, leanDeg: 6, delaySeconds: 1.1, isDistant: false },
  { posX: 1345, posY: 538, scaleFactor: 1.06, leanDeg: -6, delaySeconds: 1.9, isDistant: false },
  { posX: 1495, posY: 472, scaleFactor: 0.96, leanDeg: 5, delaySeconds: 0.7, isDistant: false },
];

const ORCHARD_TREES: readonly OrchardTreeSpec[] = [
  { posX: 882, posY: 525, scaleFactor: 0.76, canopyFill: '#3E9458', fruitColor: '#F2B932', delaySeconds: 0.1 },
  { posX: 964, posY: 575, scaleFactor: 0.86, canopyFill: '#4CA865', fruitColor: '#E8704A', delaySeconds: 0.5 },
  { posX: 1086, posY: 585, scaleFactor: 0.88, canopyFill: '#2F7D49', fruitColor: '#F2B932', delaySeconds: 0.9 },
  { posX: 1236, posY: 598, scaleFactor: 0.94, canopyFill: '#3E9458', fruitColor: '#E8704A', delaySeconds: 1.3 },
  { posX: 938, posY: 675, scaleFactor: 0.96, canopyFill: '#4CA865', fruitColor: '#F2B932', delaySeconds: 0.4 },
  { posX: 1068, posY: 696, scaleFactor: 1.02, canopyFill: '#3E9458', fruitColor: '#E8704A', delaySeconds: 1.0 },
  { posX: 1218, posY: 702, scaleFactor: 1.04, canopyFill: '#2F7D49', fruitColor: '#F2B932', delaySeconds: 1.6 },
  { posX: 1335, posY: 722, scaleFactor: 1.06, canopyFill: '#4CA865', fruitColor: '#E8704A', delaySeconds: 0.8 },
  { posX: 1028, posY: 820, scaleFactor: 1.12, canopyFill: '#3E9458', fruitColor: '#F2B932', delaySeconds: 1.2 },
  { posX: 1175, posY: 836, scaleFactor: 1.14, canopyFill: '#4CA865', fruitColor: '#E8704A', delaySeconds: 0.2 },
  { posX: 1312, posY: 850, scaleFactor: 1.16, canopyFill: '#2F7D49', fruitColor: '#F2B932', delaySeconds: 1.7 },
  { posX: 1542, posY: 562, scaleFactor: 0.94, canopyFill: '#347E4C', fruitColor: '#E8704A', delaySeconds: 0.6 },
  { posX: 1574, posY: 668, scaleFactor: 1.04, canopyFill: '#2F7D49', fruitColor: '#F2B932', delaySeconds: 1.4 },
];

const MAIZE_STALKS: readonly MaizeStalkSpec[] = [
  { posX: 48, posY: 626, scaleFactor: 0.82, delaySeconds: 0.0, flipHorizontal: false },
  { posX: 118, posY: 612, scaleFactor: 0.82, delaySeconds: 0.14, flipHorizontal: true },
  { posX: 192, posY: 598, scaleFactor: 0.8, delaySeconds: 0.28, flipHorizontal: false },
  { posX: 268, posY: 584, scaleFactor: 0.78, delaySeconds: 0.42, flipHorizontal: true },
  { posX: 344, posY: 572, scaleFactor: 0.78, delaySeconds: 0.56, flipHorizontal: false },
  { posX: 72, posY: 702, scaleFactor: 0.94, delaySeconds: 0.1, flipHorizontal: true },
  { posX: 146, posY: 686, scaleFactor: 0.92, delaySeconds: 0.24, flipHorizontal: false },
  { posX: 224, posY: 672, scaleFactor: 0.9, delaySeconds: 0.38, flipHorizontal: true },
  { posX: 302, posY: 658, scaleFactor: 0.88, delaySeconds: 0.52, flipHorizontal: false },
  { posX: 438, posY: 632, scaleFactor: 0.86, delaySeconds: 0.72, flipHorizontal: true },
  { posX: 52, posY: 786, scaleFactor: 1.06, delaySeconds: 0.18, flipHorizontal: false },
  { posX: 132, posY: 770, scaleFactor: 1.04, delaySeconds: 0.32, flipHorizontal: true },
  { posX: 212, posY: 754, scaleFactor: 1.02, delaySeconds: 0.46, flipHorizontal: false },
  { posX: 454, posY: 714, scaleFactor: 0.98, delaySeconds: 0.78, flipHorizontal: true },
  { posX: 532, posY: 696, scaleFactor: 0.94, delaySeconds: 0.92, flipHorizontal: false },
  { posX: 84, posY: 874, scaleFactor: 1.16, delaySeconds: 0.22, flipHorizontal: true },
  { posX: 174, posY: 858, scaleFactor: 1.14, delaySeconds: 0.36, flipHorizontal: false },
  { posX: 264, posY: 848, scaleFactor: 1.12, delaySeconds: 0.5, flipHorizontal: true },
  { posX: 468, posY: 814, scaleFactor: 1.08, delaySeconds: 0.84, flipHorizontal: false },
  { posX: 556, posY: 794, scaleFactor: 1.04, delaySeconds: 0.98, flipHorizontal: true },
];

const LEAFY_CROPS: readonly LeafyCropSpec[] = [
  { posX: 416, posY: 562, scaleFactor: 0.78, delaySeconds: 0.1, hasTripleLeaf: false },
  { posX: 486, posY: 554, scaleFactor: 0.78, delaySeconds: 0.25, hasTripleLeaf: true },
  { posX: 556, posY: 544, scaleFactor: 0.76, delaySeconds: 0.4, hasTripleLeaf: false },
  { posX: 628, posY: 536, scaleFactor: 0.76, delaySeconds: 0.55, hasTripleLeaf: true },
  { posX: 702, posY: 534, scaleFactor: 0.76, delaySeconds: 0.7, hasTripleLeaf: false },
  { posX: 382, posY: 620, scaleFactor: 0.86, delaySeconds: 0.18, hasTripleLeaf: true },
  { posX: 504, posY: 616, scaleFactor: 0.86, delaySeconds: 0.36, hasTripleLeaf: false },
  { posX: 584, posY: 612, scaleFactor: 0.86, delaySeconds: 0.52, hasTripleLeaf: true },
  { posX: 668, posY: 604, scaleFactor: 0.86, delaySeconds: 0.68, hasTripleLeaf: false },
  { posX: 754, posY: 598, scaleFactor: 0.84, delaySeconds: 0.84, hasTripleLeaf: true },
  { posX: 522, posY: 668, scaleFactor: 0.92, delaySeconds: 0.32, hasTripleLeaf: false },
  { posX: 608, posY: 668, scaleFactor: 0.94, delaySeconds: 0.48, hasTripleLeaf: true },
  { posX: 694, posY: 664, scaleFactor: 0.94, delaySeconds: 0.64, hasTripleLeaf: false },
  { posX: 778, posY: 658, scaleFactor: 0.92, delaySeconds: 0.8, hasTripleLeaf: true },
  { posX: 842, posY: 654, scaleFactor: 0.9, delaySeconds: 0.96, hasTripleLeaf: false },
  { posX: 594, posY: 734, scaleFactor: 1.0, delaySeconds: 0.44, hasTripleLeaf: true },
  { posX: 682, posY: 732, scaleFactor: 1.0, delaySeconds: 0.6, hasTripleLeaf: false },
  { posX: 768, posY: 726, scaleFactor: 0.98, delaySeconds: 0.76, hasTripleLeaf: true },
  { posX: 846, posY: 722, scaleFactor: 0.96, delaySeconds: 0.92, hasTripleLeaf: false },
  { posX: 382, posY: 856, scaleFactor: 1.1, delaySeconds: 0.28, hasTripleLeaf: true },
  { posX: 518, posY: 862, scaleFactor: 1.08, delaySeconds: 0.5, hasTripleLeaf: false },
  { posX: 626, posY: 806, scaleFactor: 1.06, delaySeconds: 0.64, hasTripleLeaf: true },
  { posX: 718, posY: 802, scaleFactor: 1.06, delaySeconds: 0.8, hasTripleLeaf: false },
  { posX: 812, posY: 798, scaleFactor: 1.04, delaySeconds: 0.96, hasTripleLeaf: true },
  { posX: 642, posY: 874, scaleFactor: 1.12, delaySeconds: 0.58, hasTripleLeaf: false },
  { posX: 742, posY: 872, scaleFactor: 1.12, delaySeconds: 0.74, hasTripleLeaf: true },
  { posX: 842, posY: 868, scaleFactor: 1.1, delaySeconds: 0.9, hasTripleLeaf: false },
  { posX: 924, posY: 864, scaleFactor: 1.08, delaySeconds: 1.06, hasTripleLeaf: true },
];

const BOVINES: readonly BovineSpec[] = [
  { index: 0, posX: 148, posY: 406, scaleFactor: 0.92, facingSign: 1, variant: 'pied' },
  { index: 1, posX: 225, posY: 492, scaleFactor: 1.02, facingSign: 1, variant: 'pied' },
  { index: 2, posX: 356, posY: 392, scaleFactor: 0.88, facingSign: -1, variant: 'pied' },
  { index: 3, posX: 190, posY: 434, scaleFactor: 0.94, facingSign: 1, variant: 'brown' },
  { index: 4, posX: 345, posY: 444, scaleFactor: 0.96, facingSign: -1, variant: 'brown' },
];

const SHEEP_LIST: readonly SheepSpec[] = [
  { index: 0, posX: 214, posY: 348, scaleFactor: 0.86, facingSign: 1 },
  { index: 1, posX: 286, posY: 360, scaleFactor: 0.88, facingSign: -1 },
  { index: 2, posX: 145, posY: 356, scaleFactor: 0.86, facingSign: 1 },
];

const GOATS: readonly GoatSpec[] = [
  { index: 0, posX: 432, posY: 374, scaleFactor: 0.88, facingSign: -1, coatColor: '#9D5330', shadeColor: '#7A3E21', isPied: false },
  { index: 1, posX: 508, posY: 482, scaleFactor: 0.96, facingSign: 1, coatColor: '#383B39', shadeColor: '#252826', isPied: false },
  { index: 2, posX: 410, posY: 522, scaleFactor: 0.98, facingSign: 1, coatColor: '#F2EFE7', shadeColor: '#7D4C31', isPied: true },
];

const HENS: readonly HenSpec[] = [
  { index: 0, posX: 888, posY: 356, facingSign: -1, bodyColor: '#C85A32', wingColor: '#9E401F' },
  { index: 1, posX: 910, posY: 368, facingSign: -1, bodyColor: '#F4F0E4', wingColor: '#DDD5C2' },
  { index: 2, posX: 934, posY: 354, facingSign: -1, bodyColor: '#B84F2A', wingColor: '#8E381A' },
];

function renderCloud(spec: CloudSpec): string {
  return `<g data-cloud="${spec.index}" transform="translate(${spec.posX}, ${spec.posY}) scale(${spec.scaleFactor})">
    <path d="M-74 16 C-74 2 -60 -8 -45 -6 C-38 -24 -16 -32 4 -24 C16 -36 42 -32 50 -14 C68 -14 82 -2 82 14 C82 22 76 26 68 26 L-62 26 C-70 26 -74 22 -74 16 Z" fill="#F4FBFE" opacity="0.88" />
  </g>`;
}

function renderBirdFlock(flockIndex: number, startX: number, startY: number): string {
  const offsets: readonly { readonly offsetX: number; readonly offsetY: number; readonly scale: number }[] = [
    { offsetX: 0, offsetY: 0, scale: 1 },
    { offsetX: -26, offsetY: 12, scale: 0.85 },
    { offsetX: 28, offsetY: 9, scale: 0.8 },
  ];
  const birdsMarkup = offsets
    .map(
      (birdOffset, birdIndex) => `<g transform="translate(${birdOffset.offsetX}, ${birdOffset.offsetY}) scale(${birdOffset.scale})">
      <g data-bird-wing="${flockIndex}-${birdIndex}">
        <path d="M-11 2 Q-5 -6 0 1 Q5 -6 11 2" fill="none" stroke="#275348" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    </g>`,
    )
    .join('');
  return `<g data-bird-flock="${flockIndex}" transform="translate(${startX}, ${startY})">${birdsMarkup}</g>`;
}

function renderHorizonTree(spec: HorizonTreeSpec): string {
  const halfWidth = spec.width / 2;
  const trunkTop = -spec.height * 0.72;
  const branchMid = -spec.height * 0.45;
  const branchLow = -spec.height * 0.24;
  return `<g transform="translate(${spec.posX}, ${spec.posY})">
    <path d="M0 ${-spec.height} C${halfWidth * 0.85} ${-spec.height * 0.62} ${halfWidth} ${-spec.height * 0.22} ${halfWidth * 0.55} 0 L${-halfWidth * 0.55} 0 C${-halfWidth} ${-spec.height * 0.22} ${-halfWidth * 0.85} ${-spec.height * 0.62} 0 ${-spec.height} Z" fill="${spec.fill}" />
    <path d="M0 10 L0 ${trunkTop} M0 ${branchMid} L${halfWidth * 0.45} ${branchMid - 8} M0 ${branchMid} L${-halfWidth * 0.45} ${branchMid - 8} M0 ${branchLow} L${halfWidth * 0.5} ${branchLow - 9} M0 ${branchLow} L${-halfWidth * 0.5} ${branchLow - 9}" fill="none" stroke="#18382C" stroke-width="1.5" stroke-linecap="round" />
  </g>`;
}

function renderPalmTree(spec: PalmTreeSpec): string {
  const trunkColor = spec.isDistant ? '#47544A' : '#5C4738';
  const frondDark = spec.isDistant ? '#2B5E4B' : '#266E43';
  const frondLight = spec.isDistant ? '#3E7A5D' : '#3B9159';
  const fruitMarkup = spec.isDistant
    ? ''
    : `<circle cx="-5" cy="4" r="5" fill="#DF5935" /><circle cx="4" cy="6" r="4.5" fill="#F2B932" /><circle cx="0" cy="10" r="4.5" fill="#C94524" />`;
  return `<g transform="translate(${spec.posX}, ${spec.posY}) scale(${spec.scaleFactor})">
    <ellipse cx="0" cy="4" rx="20" ry="6" fill="#2A6D43" opacity="0.28" />
    <g transform="rotate(${spec.leanDeg})">
      <path d="M-4.5 2 Q-2 -42 2 -86 L6 -86 Q3 -42 4.5 2 Z" fill="${trunkColor}" />
      <path d="M-3 -14 L3 -14 M-2.5 -30 L3.5 -30 M-2 -46 L4 -46 M-1 -62 L4.5 -62 M0 -76 L5 -76" stroke="#3D2E24" stroke-width="1.2" opacity="0.55" />
      <g transform="translate(4, -86)">
        <g class="breeze-palm" style="--breeze-delay: ${spec.delaySeconds}s">
          <path d="M0 0 C-18 -24 -44 -22 -60 -4 C-38 -10 -18 -8 0 2 Z" fill="${frondDark}" />
          <path d="M0 0 C18 -26 46 -22 62 -2 C40 -10 18 -8 0 2 Z" fill="${frondDark}" />
          <path d="M0 0 C-26 -8 -52 6 -62 28 C-40 14 -20 6 0 4 Z" fill="${frondLight}" />
          <path d="M0 0 C26 -8 54 6 64 28 C42 14 20 6 0 4 Z" fill="${frondLight}" />
          <path d="M0 0 C-10 -32 -26 -42 -42 -36 C-24 -28 -10 -18 0 0 Z" fill="${frondLight}" />
          <path d="M0 0 C12 -32 28 -42 44 -34 C26 -26 12 -16 0 0 Z" fill="${frondLight}" />
          <path d="M0 0 C-12 12 -22 30 -18 46 C-10 30 -4 16 0 4 Z" fill="${frondDark}" />
          <path d="M0 0 C12 12 24 28 22 44 C12 28 6 16 0 4 Z" fill="${frondDark}" />
          ${fruitMarkup}
        </g>
      </g>
    </g>
  </g>`;
}

function renderOrchardTree(spec: OrchardTreeSpec): string {
  return `<g transform="translate(${spec.posX}, ${spec.posY}) scale(${spec.scaleFactor})">
    <ellipse cx="0" cy="4" rx="28" ry="8" fill="#3B8E4C" opacity="0.34" />
    <g class="breeze-canopy" style="--breeze-delay: ${spec.delaySeconds}s">
      <path d="M-24 -28 C-40 -32 -44 -54 -28 -64 C-32 -84 -10 -96 6 -86 C22 -96 44 -82 36 -62 C48 -50 42 -28 24 -26 C16 -18 -14 -18 -24 -28 Z" fill="${spec.canopyFill}" />
      <path d="M-16 -34 C-26 -38 -28 -52 -16 -60 C-16 -72 2 -80 14 -72 C26 -72 32 -56 22 -44 C24 -34 10 -28 -16 -34 Z" fill="#58B670" opacity="0.35" />
      <path d="M0 4 L0 -64 M0 -36 L-18 -54 M0 -44 L17 -62 M0 -26 L14 -38 M-10 -46 L-22 -44" fill="none" stroke="#173A2B" stroke-width="2.1" stroke-linecap="round" />
      <circle cx="-20" cy="-48" r="3.4" fill="${spec.fruitColor}" />
      <circle cx="-6" cy="-70" r="3.2" fill="${spec.fruitColor}" />
      <circle cx="14" cy="-66" r="3.5" fill="${spec.fruitColor}" />
      <circle cx="24" cy="-46" r="3.3" fill="${spec.fruitColor}" />
      <circle cx="6" cy="-40" r="3.1" fill="${spec.fruitColor}" />
      <circle cx="-12" cy="-32" r="3" fill="${spec.fruitColor}" />
    </g>
  </g>`;
}

function renderMaizeStalk(spec: MaizeStalkSpec): string {
  const mirrorSign = spec.flipHorizontal ? -1 : 1;
  return `<g transform="translate(${spec.posX}, ${spec.posY}) scale(${spec.scaleFactor * mirrorSign}, ${spec.scaleFactor})">
    <ellipse cx="0" cy="3" rx="14" ry="4.5" fill="#5FB54D" opacity="0.55" />
    <g class="breeze-maize" style="--breeze-delay: ${spec.delaySeconds}s">
      <path d="M0 2 L0 -68" stroke="#287B40" stroke-width="3.4" stroke-linecap="round" />
      <path d="M0 -14 C-14 -16 -24 -24 -28 -12 C-16 -12 -8 -8 0 -8 Z" fill="#3FA058" />
      <path d="M0 -20 C14 -24 26 -30 30 -16 C18 -16 8 -12 0 -14 Z" fill="#51B767" />
      <path d="M0 -36 C-16 -40 -28 -48 -32 -34 C-18 -34 -8 -30 0 -30 Z" fill="#2E8647" />
      <path d="M0 -44 C16 -48 26 -56 28 -42 C16 -42 8 -38 0 -38 Z" fill="#3FA058" />
      <path d="M0 -56 C-12 -60 -20 -66 -22 -56 C-12 -56 -6 -52 0 -52 Z" fill="#51B767" />
      <ellipse cx="6" cy="-30" rx="4.2" ry="8.5" transform="rotate(18 6 -30)" fill="#F2B932" />
      <path d="M3 -24 C5 -30 7 -36 10 -38" fill="none" stroke="#C98F19" stroke-width="1.2" />
      <path d="M0 -68 L0 -80 M0 -70 L-7 -78 M0 -70 L7 -78" stroke="#E5B546" stroke-width="2" stroke-linecap="round" />
    </g>
  </g>`;
}

function renderLeafyCrop(spec: LeafyCropSpec): string {
  const centerLeaf = spec.hasTripleLeaf
    ? `<path d="M0 -2 C-6 -14 -4 -26 0 -30 C4 -26 6 -14 0 -2 Z" fill="#3E9B55" /><path d="M0 -2 L0 -24" stroke="#163A28" stroke-width="1.2" stroke-linecap="round" />`
    : '';
  return `<g transform="translate(${spec.posX}, ${spec.posY}) scale(${spec.scaleFactor})">
    <ellipse cx="0" cy="3" rx="15" ry="5" fill="#66BC53" opacity="0.6" />
    <g class="breeze-leaf" style="--breeze-delay: ${spec.delaySeconds}s">
      <path d="M0 0 C-14 -4 -22 -16 -16 -24 C-8 -22 -2 -12 0 0 Z" fill="#2B8243" />
      <path d="M0 0 C14 -4 22 -16 16 -24 C8 -22 2 -12 0 0 Z" fill="#3A9651" />
      <path d="M0 0 L-12 -18 M0 0 L12 -18" stroke="#163A28" stroke-width="1.2" stroke-linecap="round" />
      ${centerLeaf}
    </g>
  </g>`;
}

function renderFence(): string {
  const postPositions: readonly number[] = [16, 62, 108, 154, 200, 246, 292, 338, 384, 430, 476, 495];
  const horizontalPosts = postPositions
    .map(
      (postX) => `<rect x="${postX - 2}" y="286" width="4.2" height="36" rx="1.5" fill="#F4FAF2" />
      <ellipse cx="${postX}" cy="323" rx="4.5" ry="1.8" fill="#3C8F4E" opacity="0.55" />`,
    )
    .join('');

  const sideFenceCount = 7;
  const sidePosts: string[] = [];
  for (let stepIndex = 1; stepIndex <= sideFenceCount; stepIndex += 1) {
    const ratio = stepIndex / sideFenceCount;
    const postX = Math.round(495 + ratio * 143);
    const postY = Math.round(305 + ratio * 243);
    const postHeight = Math.round(34 + ratio * 14);
    sidePosts.push(
      `<rect x="${postX - 2.2}" y="${postY - postHeight}" width="4.4" height="${postHeight}" rx="1.5" fill="#F4FAF2" />
       <ellipse cx="${postX}" cy="${postY + 1}" rx="5" ry="2" fill="#3C8F4E" opacity="0.5" />`,
    );
  }

  return `<g id="paddock-fence">
    <path d="M425 198 L495 288 M425 208 L495 298 M425 218 L495 308" stroke="#EBF5E8" stroke-width="2.4" stroke-linecap="round" />
    <rect x="424" y="192" width="3.5" height="28" rx="1" fill="#EBF5E8" />
    <rect x="448" y="222" width="3.5" height="30" rx="1" fill="#EBF5E8" />
    <rect x="472" y="253" width="3.8" height="32" rx="1" fill="#EBF5E8" />

    <path d="M-8 295 L495 292 M-8 305 L495 302 M-8 315 L495 312" stroke="#F4FAF2" stroke-width="2.8" stroke-linecap="round" />
    ${horizontalPosts}

    <path d="M495 292 L638 504 M495 302 L638 520 M495 312 L638 536" stroke="#F4FAF2" stroke-width="2.9" stroke-linecap="round" />
    ${sidePosts.join('')}
  </g>`;
}

function renderBovine(spec: BovineSpec): string {
  const isPied = spec.variant === 'pied';
  const bodyFill = isPied ? '#F7F5EC' : '#B87141';
  const shadeFill = isPied ? '#E7E3D5' : '#8F532B';
  const headFill = isPied ? '#F7F5EC' : '#B06A3B';
  const muzzleFill = isPied ? '#E3B49D' : '#7E4826';
  const legFill = isPied ? '#F2EFE4' : '#9E5D33';
  const spotsMarkup = isPied
    ? `<path d="M-20 -36 C-8 -40 4 -34 2 -22 C0 -14 -14 -14 -22 -22 Z" fill="#2A3430" />
       <path d="M6 -38 C16 -38 22 -30 18 -20 C12 -18 6 -24 6 -38 Z" fill="#2A3430" />
       <ellipse cx="-26" cy="-26" rx="5.5" ry="7" fill="#2A3430" />`
    : `<path d="M-24 -22 C-8 -16 14 -16 24 -22 C18 -14 -16 -14 -24 -22 Z" fill="${shadeFill}" opacity="0.5" />`;

  return `<g data-bovine="${spec.index}" transform="translate(${spec.posX}, ${spec.posY}) scale(${spec.scaleFactor})">
    <g data-actor-flip transform="scale(${spec.facingSign}, 1)">
      <ellipse cx="0" cy="4" rx="34" ry="8" fill="#368749" opacity="0.45" />
      <g transform="translate(-20, -18)"><g data-rig="leg-bl"><rect x="-3.2" y="0" width="6.4" height="20" rx="2.4" fill="${shadeFill}" /><rect x="-3.2" y="17" width="6.4" height="4" rx="1" fill="#252C29" /></g></g>
      <g transform="translate(14, -18)"><g data-rig="leg-fl"><rect x="-3.2" y="0" width="6.4" height="20" rx="2.4" fill="${shadeFill}" /><rect x="-3.2" y="17" width="6.4" height="4" rx="1" fill="#252C29" /></g></g>

      <g transform="translate(-30, -32)">
        <g data-rig="tail">
          <path d="M0 0 C-8 6 -10 16 -7 24" fill="none" stroke="${isPied ? '#2A3430' : '#7D4623'}" stroke-width="2.4" stroke-linecap="round" />
          <ellipse cx="-7" cy="25" rx="3" ry="4.5" fill="#2A3430" />
        </g>
      </g>

      <g data-rig="body">
        <path d="M-30 -28 C-32 -40 -22 -44 -6 -43 C6 -43 12 -46 20 -43 C29 -40 31 -28 28 -18 C22 -14 -22 -14 -28 -18 C-31 -21 -31 -24 -30 -28 Z" fill="${bodyFill}" />
        ${spotsMarkup}
        <ellipse cx="-10" cy="-14" rx="8" ry="4" fill="#E8B9A6" opacity="${isPied ? '0.9' : '0'}" />
      </g>

      <g transform="translate(-14, -18)"><g data-rig="leg-br"><rect x="-3.2" y="0" width="6.4" height="21" rx="2.4" fill="${legFill}" /><rect x="-3.2" y="18" width="6.4" height="4" rx="1" fill="#252C29" /></g></g>
      <g transform="translate(20, -18)"><g data-rig="leg-fr"><rect x="-3.2" y="0" width="6.4" height="21" rx="2.4" fill="${legFill}" /><rect x="-3.2" y="18" width="6.4" height="4" rx="1" fill="#252C29" /></g></g>

      <g transform="translate(24, -34)">
        <g data-rig="head">
          <path d="M-4 -4 L12 -10 L18 4 L6 10 Z" fill="${headFill}" />
          <path d="M10 -12 C18 -14 25 -8 24 2 C23 8 16 11 10 8 C6 6 5 -8 10 -12 Z" fill="${headFill}" />
          <path d="M11 -10 C15 -11 18 -8 17 -3 C14 -2 10 -4 11 -10 Z" fill="${isPied ? '#2A3430' : shadeFill}" />
          <ellipse cx="22" cy="3" rx="5.5" ry="4.5" fill="${muzzleFill}" />
          <circle cx="17" cy="-3" r="1.5" fill="#18221D" />
          <path d="M11 -12 C9 -19 14 -23 18 -19" fill="none" stroke="#DED6C5" stroke-width="2.4" stroke-linecap="round" />
          <g transform="translate(9, -9)"><g data-rig="ear"><ellipse cx="-4" cy="0" rx="5.5" ry="2.6" transform="rotate(-18 -4 0)" fill="${isPied ? '#2A3430' : shadeFill}" /></g></g>
        </g>
      </g>
    </g>
  </g>`;
}

function renderSheep(spec: SheepSpec): string {
  return `<g data-sheep="${spec.index}" transform="translate(${spec.posX}, ${spec.posY}) scale(${spec.scaleFactor})">
    <g data-actor-flip transform="scale(${spec.facingSign}, 1)">
      <ellipse cx="0" cy="3" rx="22" ry="6" fill="#368749" opacity="0.42" />
      <g transform="translate(-12, -12)"><g data-rig="leg-bl"><rect x="-2" y="0" width="4" height="14" rx="1.6" fill="#2D2824" /></g></g>
      <g transform="translate(8, -12)"><g data-rig="leg-fl"><rect x="-2" y="0" width="4" height="14" rx="1.6" fill="#2D2824" /></g></g>
      <g transform="translate(-8, -12)"><g data-rig="leg-br"><rect x="-2" y="0" width="4" height="15" rx="1.6" fill="#3D3631" /></g></g>
      <g transform="translate(12, -12)"><g data-rig="leg-fr"><rect x="-2" y="0" width="4" height="15" rx="1.6" fill="#3D3631" /></g></g>
      <circle cx="-18" cy="-20" r="5" fill="#E8E3D5" />
      <path d="M-16 -14 C-22 -18 -22 -28 -14 -30 C-10 -36 2 -36 8 -30 C16 -32 22 -24 18 -16 C16 -10 -12 -10 -16 -14 Z" fill="#F5F2E7" />
      <path d="M-12 -14 C-4 -11 8 -11 14 -14 C10 -10 -8 -10 -12 -14 Z" fill="#E3DEC9" />
      <g transform="translate(14, -24)">
        <g data-rig="head">
          <ellipse cx="7" cy="2" rx="7.5" ry="5.5" transform="rotate(14 7 2)" fill="#3A332E" />
          <ellipse cx="2" cy="-2" rx="5.5" ry="4" fill="#F5F2E7" />
          <ellipse cx="2" cy="3" rx="4.5" ry="2.2" transform="rotate(36 2 3)" fill="#292320" />
          <circle cx="9.5" cy="1" r="1.2" fill="#F5F2E7" />
        </g>
      </g>
    </g>
  </g>`;
}

function renderGoat(spec: GoatSpec): string {
  const piedPatch = spec.isPied
    ? `<path d="M-10 -28 C-2 -30 6 -24 4 -16 C-2 -14 -10 -18 -10 -28 Z" fill="${spec.shadeColor}" />`
    : '';
  return `<g data-goat="${spec.index}" transform="translate(${spec.posX}, ${spec.posY}) scale(${spec.scaleFactor})">
    <g data-actor-flip transform="scale(${spec.facingSign}, 1)">
      <ellipse cx="0" cy="3" rx="20" ry="5.5" fill="#368749" opacity="0.42" />
      <g transform="translate(-11, -13)"><g data-rig="leg-bl"><rect x="-1.8" y="0" width="3.6" height="15" rx="1.4" fill="${spec.shadeColor}" /></g></g>
      <g transform="translate(9, -13)"><g data-rig="leg-fl"><rect x="-1.8" y="0" width="3.6" height="15" rx="1.4" fill="${spec.shadeColor}" /></g></g>
      <g transform="translate(-7, -13)"><g data-rig="leg-br"><rect x="-1.8" y="0" width="3.6" height="16" rx="1.4" fill="${spec.coatColor}" /></g></g>
      <g transform="translate(12, -13)"><g data-rig="leg-fr"><rect x="-1.8" y="0" width="3.6" height="16" rx="1.4" fill="${spec.coatColor}" /></g></g>
      <g transform="translate(-16, -24)"><g data-rig="tail"><path d="M0 0 L-7 -8" stroke="${spec.coatColor}" stroke-width="3.2" stroke-linecap="round" /></g></g>
      <path d="M-16 -22 C-16 -30 -8 -31 4 -30 C13 -30 18 -24 16 -16 C12 -12 -12 -12 -16 -16 Z" fill="${spec.coatColor}" />
      ${piedPatch}
      <g transform="translate(13, -26)">
        <g data-rig="head">
          <path d="M-2 2 L6 -10 L12 -7 L6 5 Z" fill="${spec.coatColor}" />
          <path d="M5 -11 L16 -8 L15 -1 L6 0 Z" fill="${spec.coatColor}" />
          <path d="M12 -2 L14 4 L10 1 Z" fill="${spec.shadeColor}" />
          <path d="M6 -11 C3 -18 -2 -20 -6 -17" fill="none" stroke="#D9CEBC" stroke-width="2.1" stroke-linecap="round" />
          <ellipse cx="4" cy="-8" rx="4.2" ry="1.8" transform="rotate(-24 4 -8)" fill="${spec.shadeColor}" />
          <circle cx="11.5" cy="-6.5" r="1.2" fill="#18221D" />
        </g>
      </g>
    </g>
  </g>`;
}

function renderHen(spec: HenSpec): string {
  return `<g data-hen="${spec.index}" transform="translate(${spec.posX}, ${spec.posY})">
    <g data-actor-flip transform="scale(${spec.facingSign}, 1)">
      <ellipse cx="0" cy="2" rx="9" ry="3" fill="#327A4C" opacity="0.45" />
      <g data-rig="legs">
        <path d="M-1.5 -5 L-2.5 2 M2.5 -5 L3.5 2" stroke="#D98B2B" stroke-width="1.6" stroke-linecap="round" />
      </g>
      <g transform="translate(1, -6)">
        <g data-rig="body">
          <path d="M-11 -2 C-13 -9 -7 -12 1 -10 C7 -9 9 -4 7 1 C3 4 -7 4 -11 -2 Z" fill="${spec.bodyColor}" />
          <path d="M-10 -6 L-16 -12 L-13 -3 Z" fill="${spec.wingColor}" />
          <ellipse cx="-2" cy="-3" rx="5.5" ry="3.4" fill="${spec.wingColor}" />
          <g transform="translate(6, -6)">
            <g data-rig="head">
              <circle cx="3" cy="-3" r="4.2" fill="${spec.bodyColor}" />
              <path d="M1 -7 C2 -10 5 -10 5 -7 C7 -9 8 -7 6 -5" fill="#D94336" />
              <polygon points="7,-3 11,-1.5 7,0" fill="#F2B932" />
              <circle cx="4.6" cy="-3.8" r="0.9" fill="#18221D" />
            </g>
          </g>
        </g>
      </g>
    </g>
  </g>`;
}

function renderStorehouseAndSilo(): string {
  return `<g id="farm-storehouse" transform="translate(876, 222)">
    <ellipse cx="56" cy="108" rx="68" ry="14" fill="#358253" opacity="0.45" />
    <g transform="translate(90, 26)">
      <rect x="0" y="16" width="32" height="64" rx="3" fill="#D9E2DC" />
      <path d="M0 16 C0 2 32 2 32 16 Z" fill="#6B7A80" />
      <path d="M0 34 L32 34 M0 52 L32 52 M0 70 L32 70" stroke="#B7C5BD" stroke-width="1.4" />
      <rect x="20" y="16" width="12" height="64" fill="#BFCBC3" opacity="0.5" />
    </g>
    <polygon points="8,42 54,10 100,42 100,104 8,104" fill="#8E6252" />
    <polygon points="72,42 100,42 100,104 72,104" fill="#734C3E" />
    <polygon points="0,46 54,4 108,46 100,52 54,16 8,52" fill="#6B7A80" />
    <polygon points="54,4 108,46 100,52 54,16" fill="#556369" />
    <rect x="34" y="64" width="30" height="40" rx="2" fill="#B6C4CA" />
    <path d="M34 64 L64 104 M64 64 L34 104 M49 64 L49 104" stroke="#8C9BA3" stroke-width="1.6" />
    <circle cx="54" cy="34" r="7" fill="#F2B932" />
    <path d="M51 37 C51 33 54 31 58 31 C58 35 55 37 51 37 Z" fill="#103D2B" />
    <rect x="16" y="66" width="11" height="12" rx="1.5" fill="#DCE9EE" />
    <rect x="80" y="66" width="11" height="12" rx="1.5" fill="#B7C8CF" />
  </g>`;
}

function renderSoilFarmer(): string {
  return `<g id="worker-soil" transform="translate(362, 748)">
    <g transform="translate(-55, 36)">
      <path d="M-32 6 C-25 -18 25 -18 33 6 Z" fill="#514A45" />
      <circle data-soil-clod="0" cx="-10" cy="-6" r="3.4" fill="#5A524C" />
      <circle data-soil-clod="1" cx="2" cy="-8" r="2.9" fill="#463F3B" />
      <circle data-soil-clod="2" cx="12" cy="-4" r="2.5" fill="#645C55" />
    </g>
    <ellipse cx="2" cy="36" rx="28" ry="8" fill="#5DB24B" opacity="0.55" />
    <path d="M-12 -14 L-18 28 L-6 28 L-2 -14 Z" fill="#143B2C" />
    <path d="M6 -14 L12 28 L24 28 L16 -14 Z" fill="#194836" />
    <ellipse cx="2" cy="-14" rx="13" ry="8" fill="#194836" />
    <path d="M-22 24 L-6 24 L-6 36 L-24 36 C-26 32 -25 27 -22 24 Z" fill="#152921" />
    <path d="M10 24 L26 24 C29 27 29 32 27 36 L10 36 Z" fill="#152921" />

    <g transform="translate(2, -16)">
      <g data-rig="torso">
        <path d="M-14 6 L-18 -38 C-18 -46 14 -46 16 -38 L14 6 Z" fill="#C7DEC6" />
        <path d="M-13 6 L-12 -32 L-5 -32 L-5 -20 L7 -20 L7 -32 L13 -32 L14 6 Z" fill="#194836" />
        <g transform="translate(-2, -52)">
          <circle cx="0" cy="0" r="11" fill="#6A412A" />
          <path d="M-22 -4 C-14 -10 14 -10 22 -4 C12 0 -12 0 -22 -4 Z" fill="#E7BF6A" />
          <path d="M-11 -6 C-10 -18 10 -18 11 -6 Z" fill="#E7BF6A" />
          <rect x="-11" y="-8" width="22" height="3.2" rx="1.4" fill="#103D2B" />
        </g>
        <g transform="translate(-10, -32)">
          <g data-rig="tool-arms">
            <path d="M14 0 L10 7 L4 3 L10 -4 Z" fill="#6A412A" />
            <path d="M0 0 L-16 21 L-10 26 L6 5 Z" fill="#6A412A" />
            <line x1="11" y1="-4" x2="17" y2="4" stroke="#7E5631" stroke-width="3.6" stroke-linecap="round" />
            <line x1="14" y1="0" x2="-42" y2="42" stroke="#9D6F43" stroke-width="4.2" stroke-linecap="round" />
            <line x1="-46" y1="37" x2="-38" y2="47" stroke="#3B494E" stroke-width="3.2" stroke-linecap="round" />
            <path data-fork-prongs d="M-46 37 L-59 48 M-42 42 L-55 53 M-38 47 L-51 58" stroke="#3B494E" stroke-width="2.5" stroke-linecap="round" />
            <circle cx="12" cy="1" r="4" fill="#6A412A" />
            <circle cx="-13" cy="23" r="4.2" fill="#6A412A" />
          </g>
        </g>
      </g>
    </g>

    <g data-soil-front transform="translate(-55, 36)">
      <path d="M-33 6 C-22 -7 22 -7 34 6 Z" fill="#3E3834" />
      <path d="M-23 6 C-14 -2 14 -2 24 6 Z" fill="#332E2A" />
    </g>
  </g>`;
}

function renderFeedTrough(posX: number, posY: number, scaleFactor: number): string {
  return `<g transform="translate(${posX}, ${posY}) scale(${scaleFactor})">
    <ellipse cx="0" cy="4" rx="22" ry="5.5" fill="#368749" opacity="0.45" />
    <path d="M-14 -7 C-12 -18 -2 -20 4 -17 C11 -20 16 -14 14 -7 Z" fill="#EBB844" />
    <path d="M-11 -9 L-6 -15 M-3 -9 L1 -17 M5 -9 L10 -15" stroke="#C98F19" stroke-width="1.3" stroke-linecap="round" />
    <path d="M-12 -9 C-16 -16 -10 -20 -6 -13 Z" fill="#33924B" />
    <path d="M8 -9 C12 -17 17 -16 12 -9 Z" fill="#49AE62" />
    <path d="M-2 -11 C-4 -18 2 -20 3 -11 Z" fill="#3FA058" />
    <line x1="-13" y1="-2" x2="-16" y2="5" stroke="#5A391D" stroke-width="2.6" stroke-linecap="round" />
    <line x1="13" y1="-2" x2="16" y2="5" stroke="#5A391D" stroke-width="2.6" stroke-linecap="round" />
    <polygon points="-18,-9 18,-9 14,1 -14,1" fill="#8C5D34" />
    <rect x="-19" y="-11" width="38" height="3.2" rx="1.2" fill="#6E4624" />
    <line x1="-15" y1="-4" x2="15" y2="-4" stroke="#6E4624" stroke-width="1.2" opacity="0.65" />
  </g>`;
}

function renderGoatFeedStations(): string {
  return [
    renderFeedTrough(400, 377, 0.84),
    renderFeedTrough(538, 485, 0.95),
    renderFeedTrough(494, 525, 0.94),
    renderFeedTrough(322, 525, 0.92),
  ].join('');
}

function renderScatteredHenGrain(): string {
  const grains: readonly { readonly posX: number; readonly posY: number; readonly fill: string }[] = [
    { posX: 882, posY: 358, fill: '#F2B932' },
    { posX: 890, posY: 363, fill: '#E3A220' },
    { posX: 897, posY: 356, fill: '#F5C842' },
    { posX: 903, posY: 365, fill: '#F2B932' },
    { posX: 909, posY: 359, fill: '#E3A220' },
    { posX: 916, posY: 368, fill: '#F5C842' },
    { posX: 922, posY: 360, fill: '#F2B932' },
    { posX: 928, posY: 356, fill: '#E3A220' },
    { posX: 932, posY: 364, fill: '#F5C842' },
    { posX: 886, posY: 367, fill: '#F2B932' },
  ];
  return grains
    .map(
      (grain) =>
        `<circle cx="${grain.posX}" cy="${grain.posY}" r="1.6" fill="${grain.fill}" />`,
    )
    .join('');
}

function renderPoultryFarmer(): string {
  return `<g id="worker-poultry" transform="translate(854, 356) scale(0.68)">
    <ellipse cx="0" cy="24" rx="18" ry="5.5" fill="#327A4C" opacity="0.45" />
    <rect x="-9" y="-4" width="7.5" height="26" rx="2.8" fill="#184230" />
    <rect x="2" y="-4" width="7.5" height="26" rx="2.8" fill="#1F4E3A" />
    <rect x="-11" y="20" width="10.5" height="6.5" rx="2" fill="#162A22" />
    <rect x="2" y="20" width="11.5" height="6.5" rx="2" fill="#162A22" />
    <g transform="translate(0, -6)">
      <g data-rig="torso">
        <path d="M-11 4 L-12 -27 C-12 -34 11 -34 11 -27 L10 4 Z" fill="#C85A3D" />
        <g transform="translate(0, -39)">
          <circle cx="0" cy="0" r="8.4" fill="#663D27" />
          <path d="M-9 -2 C-8 -12 9 -12 10 -2 C5 -5 -5 -5 -9 -2 Z" fill="#F2B932" />
        </g>
        <g transform="translate(-4, -15)">
          <path d="M-10 0 C-10 9 10 9 10 0 Z" fill="#C99246" />
          <ellipse cx="0" cy="0" rx="10" ry="3.2" fill="#F5C748" />
        </g>
        <g transform="translate(6, -24)">
          <g data-rig="throw-arm">
            <path d="M0 0 L20 6 L18 12 L-2 6 Z" fill="#663D27" />
            <circle cx="20" cy="9" r="3.2" fill="#663D27" />
          </g>
        </g>
      </g>
    </g>
    <circle data-feed-grain="0" cx="0" cy="0" r="2.3" fill="#F5C842" opacity="0" />
    <circle data-feed-grain="1" cx="0" cy="0" r="2.1" fill="#E8AE2C" opacity="0" />
    <circle data-feed-grain="2" cx="0" cy="0" r="2.2" fill="#F5C842" opacity="0" />
    <circle data-feed-grain="3" cx="0" cy="0" r="2.0" fill="#F2B932" opacity="0" />
    <circle data-feed-grain="4" cx="0" cy="0" r="2.1" fill="#F5C842" opacity="0" />
  </g>`;
}

function renderRoadWalkers(): string {
  const walkers: readonly {
    readonly index: number;
    readonly shirtFill: string;
    readonly pantsFill: string;
    readonly pantsShade: string;
    readonly hatFill: string;
    readonly bagFill: string;
  }[] = [
    {
      index: 0,
      shirtFill: '#F2F7FA',
      pantsFill: '#243E56',
      pantsShade: '#1B3043',
      hatFill: '#103D2B',
      bagFill: '#8C5832',
    },
    {
      index: 1,
      shirtFill: '#F2B932',
      pantsFill: '#174532',
      pantsShade: '#103425',
      hatFill: '#E7C374',
      bagFill: '#6E4624',
    },
    {
      index: 2,
      shirtFill: '#2B7A69',
      pantsFill: '#BFA984',
      pantsShade: '#A28E6B',
      hatFill: '#334D46',
      bagFill: '#7A5230',
    },
  ];

  return walkers
    .map(
      (walker) => `<g data-road-walker="${walker.index}" transform="translate(1044, 244) scale(0.36)" opacity="0">
        <g data-actor-flip>
          <ellipse cx="0" cy="1" rx="11" ry="3.5" fill="#9A917E" opacity="0.55" />
          <g data-rig="pelvis">
            <g transform="translate(1, -44)">
              <g data-rig="back-arm">
                <path d="M-2.2 0 L2.2 0 L3.4 15 C3.6 16.8 0.6 17.2 0 15.4 L-1.8 7 Z" fill="#53311E" />
              </g>
            </g>
            <g transform="translate(0, -24)">
              <g data-rig="back-thigh">
                <circle cx="0" cy="0" r="3" fill="${walker.pantsShade}" />
                <path d="M-3 0 L3 0 L2.5 12 L-2.5 12 Z" fill="${walker.pantsShade}" />
                <circle cx="0" cy="12" r="2.5" fill="${walker.pantsShade}" />
                <g transform="translate(0, 12)">
                  <g data-rig="back-shin">
                    <path d="M-2.4 0 L2.4 0 L2.1 10.5 L-2.1 10.5 Z" fill="${walker.pantsShade}" />
                    <g transform="translate(0, 10.5)">
                      <g data-rig="back-foot">
                        <path d="M-2.3 -0.5 L4.6 0 C6.2 0.4 6.4 2.4 4.8 2.6 L-2.5 2.6 C-3.1 2.2 -3 0.2 -2.3 -0.5 Z" fill="#17251F" />
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
            <g transform="translate(0, -24)">
              <g data-rig="torso">
                <rect x="-11" y="-22" width="6" height="14" rx="2.2" fill="${walker.bagFill}" />
                <path d="M-7.2 2 L-8.2 -21 C-8.2 -25 7.8 -25 8.2 -21 L7.4 2 Z" fill="${walker.shirtFill}" />
                <rect x="-2.2" y="-27" width="4.6" height="5" rx="1.5" fill="#663D27" />
                <circle cx="0.8" cy="-32.5" r="6.6" fill="#663D27" />
                <circle cx="4.4" cy="-33" r="0.9" fill="#16221C" />
                <path d="M-6.2 -34.5 C-5 -41.5 6.5 -41.5 7.4 -34.5 L10.8 -33.5 L-6.4 -33.5 Z" fill="${walker.hatFill}" />
              </g>
            </g>
            <g transform="translate(0, -24)">
              <g data-rig="front-thigh">
                <circle cx="0" cy="0" r="3" fill="${walker.pantsFill}" />
                <path d="M-3 0 L3 0 L2.5 12 L-2.5 12 Z" fill="${walker.pantsFill}" />
                <circle cx="0" cy="12" r="2.5" fill="${walker.pantsFill}" />
                <g transform="translate(0, 12)">
                  <g data-rig="front-shin">
                    <path d="M-2.4 0 L2.4 0 L2.1 10.5 L-2.1 10.5 Z" fill="${walker.pantsFill}" />
                    <g transform="translate(0, 10.5)">
                      <g data-rig="front-foot">
                        <path d="M-2.3 -0.5 L4.6 0 C6.2 0.4 6.4 2.4 4.8 2.6 L-2.5 2.6 C-3.1 2.2 -3 0.2 -2.3 -0.5 Z" fill="#1E3028" />
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
            <g transform="translate(-0.5, -44)">
              <g data-rig="front-arm">
                <path d="M-2.5 0 L2.5 0 L2.3 7 L-2.3 7 Z" fill="${walker.shirtFill}" />
                <path d="M-2.1 6.5 L2.1 6.5 L3.5 15.5 C3.7 17.3 0.7 17.6 0.1 15.8 Z" fill="#663D27" />
              </g>
            </g>
          </g>
        </g>
      </g>`,
    )
    .join('');
}

function renderPlanterFarmer(): string {
  return `<g id="worker-planter" transform="translate(768, 520)">
    <ellipse cx="-2" cy="18" rx="28" ry="7" fill="#5CB24B" opacity="0.5" />
    <g transform="translate(-44, 14)">
      <path d="M0 4 C-7 -3 -10 -10 -6 -14 C-2 -12 0 -6 0 4 Z" fill="#287E41" />
      <path d="M0 4 C7 -3 10 -10 6 -14 C2 -12 0 -6 0 4 Z" fill="#3FA157" />
      <ellipse cx="0" cy="5" rx="9" ry="3" fill="#4E4742" />
    </g>
    <g transform="translate(-62, 16) scale(0.84)">
      <path d="M0 4 C-7 -3 -10 -10 -6 -14 C-2 -12 0 -6 0 4 Z" fill="#287E41" />
      <path d="M0 4 C7 -3 10 -10 6 -14 C2 -12 0 -6 0 4 Z" fill="#3FA157" />
      <ellipse cx="0" cy="5" rx="8" ry="2.6" fill="#4E4742" />
    </g>
    <g transform="translate(46, 11)">
      <rect x="-12" y="0" width="24" height="9" rx="2" fill="#B88547" />
      <circle cx="-5" cy="-2" r="3" fill="#3DA057" />
      <circle cx="2" cy="-3" r="3.2" fill="#2E8647" />
      <circle cx="8" cy="-1" r="2.8" fill="#51B767" />
    </g>
    <path d="M-6 4 L-16 14 L4 14 L8 4 Z" fill="#3A5564" />
    <path d="M6 -4 L20 12 L28 12 L14 -8 Z" fill="#436172" />
    <rect x="-20" y="12" width="12" height="6" rx="2" fill="#162A22" />
    <rect x="22" y="10" width="12" height="6" rx="2" fill="#162A22" />

    <g transform="translate(2, -4)">
      <g data-rig="torso">
        <path d="M-10 4 L-14 -26 C-12 -33 10 -33 12 -26 L10 4 Z" fill="#8B4B39" />
        <g transform="translate(-4, -38)">
          <circle cx="0" cy="0" r="8.8" fill="#633B26" />
          <path d="M-9 -2 C-8 -12 9 -12 10 -2 C6 -5 -5 -5 -9 -2 Z" fill="#F2B932" />
        </g>
        <g transform="translate(-8, -22)">
          <g data-rig="arm">
            <path d="M0 0 L-24 14 L-20 20 L4 6 Z" fill="#8B4B39" />
            <circle cx="-24" cy="18" r="3.6" fill="#633B26" />
          </g>
        </g>
      </g>
    </g>
  </g>`;
}

function renderWatererFarmer(): string {
  return `<g id="worker-waterer" transform="translate(644, 656)">
    <g data-actor-flip transform="scale(-1, 1)">
      <ellipse cx="0" cy="24" rx="18" ry="5.5" fill="#5BB04B" opacity="0.45" />
      <g transform="translate(-4, -4)">
        <g data-rig="leg-left">
          <rect x="-4" y="0" width="8" height="24" rx="3" fill="#163D2C" />
          <path d="M-4 22 L8 22 C10 24 10 27 8 28 L-4 28 Z" fill="#162A22" />
        </g>
      </g>
      <g transform="translate(4, -4)">
        <g data-rig="leg-right">
          <rect x="-4" y="0" width="8" height="24" rx="3" fill="#1D4D38" />
          <path d="M-4 22 L8 22 C10 24 10 27 8 28 L-4 28 Z" fill="#162A22" />
        </g>
      </g>
      <g transform="translate(0, -6)">
        <g data-rig="torso">
          <path d="M-10 4 L-11 -26 C-11 -32 10 -32 11 -26 L10 4 Z" fill="#E6AA38" />
          <g transform="translate(1, -38)">
            <circle cx="0" cy="0" r="8.2" fill="#633B26" />
            <path d="M-14 -3 C-8 -8 8 -8 14 -3 C8 0 -8 0 -14 -3 Z" fill="#E9C77B" />
            <path d="M-8 -5 C-7 -13 7 -13 8 -5 Z" fill="#E9C77B" />
          </g>
          <g transform="translate(4, -22)">
            <g data-rig="water-arm">
              <path d="M0 0 L14 14 L10 19 L-4 5 Z" fill="#633B26" />
              <g transform="translate(12, 10)">
                <path d="M-3 0 C-7 -4 -7 12 -3 14" fill="none" stroke="#37525D" stroke-width="2.2" stroke-linecap="round" />
                <path d="M0 0 C2 -6 12 -6 14 0" fill="none" stroke="#37525D" stroke-width="2.2" stroke-linecap="round" />
                <rect x="-2" y="0" width="17" height="15" rx="2.5" fill="#4A6B78" />
                <line x1="14" y1="10" x2="27" y2="0" stroke="#4A6B78" stroke-width="3.2" stroke-linecap="round" />
                <ellipse cx="29" cy="-1" rx="3" ry="4.2" transform="rotate(32 29 -1)" fill="#F2B932" />
                <g transform="translate(31, 2)">
                  <circle data-water-drop="0" cx="0" cy="0" r="2.1" fill="#8AD8F5" opacity="0" />
                  <circle data-water-drop="1" cx="0" cy="0" r="1.9" fill="#BEEBFA" opacity="0" />
                  <circle data-water-drop="2" cx="0" cy="0" r="2.2" fill="#8AD8F5" opacity="0" />
                  <circle data-water-drop="3" cx="0" cy="0" r="1.8" fill="#BEEBFA" opacity="0" />
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  </g>`;
}

function renderOrchardFarmer(): string {
  return `<g id="worker-orchard" transform="translate(1168, 668)">
    <g transform="translate(-32, 22)">
      <path d="M-12 -10 L12 -10 L9 6 L-9 6 Z" fill="#C9964B" />
      <line x1="-10" y1="-4" x2="10" y2="-4" stroke="#9B6E30" stroke-width="1.4" />
      <circle cx="-5" cy="-11" r="3.5" fill="#F2B932" />
      <circle cx="1" cy="-12" r="3.6" fill="#E8704A" />
      <circle cx="6" cy="-10" r="3.3" fill="#F2B932" />
    </g>
    <ellipse cx="0" cy="28" rx="20" ry="6" fill="#4BA351" opacity="0.45" />
    <rect x="-10" y="-4" width="8" height="28" rx="3" fill="#184230" />
    <rect x="2" y="-4" width="8" height="28" rx="3" fill="#1E4E39" />
    <rect x="-12" y="22" width="11" height="7" rx="2" fill="#162A22" />
    <rect x="2" y="22" width="11" height="7" rx="2" fill="#162A22" />

    <g transform="translate(0, -6)">
      <g data-rig="torso">
        <path d="M-11 4 L-12 -28 C-12 -35 12 -35 12 -28 L11 4 Z" fill="#F3F5EC" />
        <path d="M-9 4 L-9 -20 L9 -20 L9 4 Z" fill="#103D2B" />
        <g transform="translate(0, -40)">
          <circle cx="0" cy="0" r="8.6" fill="#663D27" />
          <path d="M-9 -3 C-7 -12 8 -12 10 -3 L14 -2 L-9 -2 Z" fill="#F2B932" />
        </g>
        <g transform="translate(6, -26)">
          <g data-rig="arms">
            <path d="M0 0 L22 -18 L27 -12 L5 6 Z" fill="#663D27" />
            <circle cx="26" cy="-16" r="3.5" fill="#F2B932" />
          </g>
        </g>
      </g>
    </g>
  </g>`;
}

function renderGrassTufts(): string {
  const tufts: readonly { readonly posX: number; readonly posY: number; readonly color: string }[] = [
    { posX: 74, posY: 264, color: '#3F9654' },
    { posX: 168, posY: 278, color: '#9AD18B' },
    { posX: 304, posY: 260, color: '#3F9654' },
    { posX: 392, posY: 274, color: '#9AD18B' },
    { posX: 572, posY: 294, color: '#348252' },
    { posX: 648, posY: 318, color: '#98CF87' },
    { posX: 702, posY: 274, color: '#348252' },
    { posX: 696, posY: 416, color: '#98CF87' },
    { posX: 786, posY: 438, color: '#348252' },
    { posX: 854, posY: 392, color: '#98CF87' },
    { posX: 988, posY: 378, color: '#348252' },
    { posX: 1178, posY: 302, color: '#98CF87' },
    { posX: 1272, posY: 334, color: '#348252' },
    { posX: 1412, posY: 310, color: '#98CF87' },
    { posX: 1510, posY: 356, color: '#348252' },
    { posX: 128, posY: 518, color: '#3F9654' },
    { posX: 326, posY: 526, color: '#9AD18B' },
    { posX: 468, posY: 510, color: '#3F9654' },
  ];

  return tufts
    .map(
      (tuft) =>
        `<path d="M${tuft.posX - 10} ${tuft.posY} L${tuft.posX + 10} ${tuft.posY} M${tuft.posX - 5} ${tuft.posY} L${tuft.posX - 8} ${tuft.posY - 7} M${tuft.posX} ${tuft.posY} L${tuft.posX} ${tuft.posY - 9} M${tuft.posX + 5} ${tuft.posY} L${tuft.posX + 8} ${tuft.posY - 7}" stroke="${tuft.color}" stroke-width="2.2" stroke-linecap="round" />`,
    )
    .join('');
}

export function createFarmSceneSvgMarkup(): string {
  const cloudsMarkup = CLOUDS.map(renderCloud).join('');
  const birdsMarkup =
    renderBirdFlock(0, 310, 108) + renderBirdFlock(1, 1040, 134);
  const horizonTreesMarkup = HORIZON_TREES.map(renderHorizonTree).join('');
  const distantPalmsMarkup = DISTANT_PALMS.map(renderPalmTree).join('');
  const plantationPalmsMarkup = PLANTATION_PALMS.map(renderPalmTree).join('');
  const orchardTreesMarkup = ORCHARD_TREES.map(renderOrchardTree).join('');
  const maizeMarkup = MAIZE_STALKS.map(renderMaizeStalk).join('');
  const leafyMarkup = LEAFY_CROPS.map(renderLeafyCrop).join('');
  const bovinesMarkup = BOVINES.map(renderBovine).join('');
  const sheepMarkup = SHEEP_LIST.map(renderSheep).join('');
  const goatsMarkup = GOATS.map(renderGoat).join('');
  const hensMarkup = HENS.map(renderHen).join('');

  return `<svg id="agrochord-farm-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Animated Agrochord farm landscape with grazing cattle, sheep, goats, swaying maize crops, oil palm plantation, and farmers tending the land">
    <defs>
      <linearGradient id="agro-sky-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#C7E8F7" />
        <stop offset="100%" stop-color="#E2F4FC" />
      </linearGradient>
    </defs>

    <g data-parallax="sky">
      <rect x="-120" y="-80" width="1840" height="440" fill="url(#agro-sky-grad)" />
      ${cloudsMarkup}
      ${birdsMarkup}
    </g>

    <g data-parallax="mountains">
      <path d="M-80 260 Q220 42 560 220 Q840 58 1130 225 Q1380 82 1680 230 L1680 320 L-80 320 Z" fill="#8BBFC9" />
      <path d="M-80 268 Q340 120 710 234 Q1090 104 1680 242 L1680 320 L-80 320 Z" fill="#79B0BC" opacity="0.65" />
      <path d="M-80 272 Q260 105 640 232 Q1030 142 1370 212 Q1515 162 1680 224 L1680 330 L-80 330 Z" fill="#295850" />
      <path d="M-80 275 Q310 175 740 242 Q1170 185 1680 245 L1680 330 L-80 330 Z" fill="#204841" opacity="0.65" />
      ${horizonTreesMarkup}
      ${distantPalmsMarkup}
    </g>

    <g data-parallax="midground">
      <path d="M-80 240 Q420 198 860 238 Q1280 212 1680 250 L1680 940 L-80 940 Z" fill="#469E68" />
      <path d="M-80 230 Q260 194 468 206 L645 552 L-80 612 Z" fill="#53B365" />
      ${renderGrassTufts()}

      <g id="farm-pond" transform="translate(788, 318)">
        <ellipse cx="0" cy="2" rx="74" ry="26" fill="#398858" opacity="0.45" />
        <path d="M-66 4 C-72 -14 -34 -24 6 -22 C44 -20 72 -8 66 8 C58 24 -44 24 -66 4 Z" fill="#7BC1DC" />
        <ellipse class="water-ripple" cx="-8" cy="2" rx="34" ry="9" fill="none" stroke="#AEDDF0" stroke-width="2" />
        <ellipse class="water-ripple water-ripple-alt" cx="14" cy="4" rx="22" ry="6" fill="none" stroke="#C8ECF8" stroke-width="1.6" />
      </g>

      ${renderStorehouseAndSilo()}
      ${renderScatteredHenGrain()}
      ${renderPoultryFarmer()}
      ${hensMarkup}

      ${renderFence()}
      ${sheepMarkup}
      ${bovinesMarkup}
      ${renderGoatFeedStations()}
      ${goatsMarkup}
    </g>

    <g data-parallax="orchard">
      <path d="M675 505 C890 492 1060 508 1142 536 C1150 596 1288 626 1350 716 C1392 778 1418 844 1440 940 L640 940 Z" fill="#68C160" />
      <g id="farm-road">
        <path d="M1050 236 C1038 286 1052 330 1126 364 C1198 396 1284 404 1278 446 C1272 486 1184 494 1192 544 C1202 606 1364 624 1432 716 C1476 776 1510 842 1538 920 L1442 920 C1422 842 1396 778 1354 714 C1292 624 1144 600 1144 532 C1144 474 1236 472 1244 438 C1252 406 1170 400 1102 364 C1038 330 1024 282 1038 236 Z" fill="#B4AA96" />
        <path d="M1046 236 C1034 284 1048 328 1122 362 C1194 394 1280 402 1274 444 C1268 484 1180 492 1188 542 C1198 604 1360 622 1428 714 C1472 774 1506 840 1532 920 L1452 920 C1430 842 1404 778 1362 714 C1300 624 1152 600 1152 532 C1152 474 1244 472 1252 438 C1260 406 1178 400 1110 364 C1046 330 1032 282 1046 236 Z" fill="#DFD7C5" />
        <path d="M1044 244 C1034 290 1054 334 1122 366 C1190 398 1266 408 1262 442 C1258 476 1172 486 1176 536 C1180 598 1336 626 1402 718 C1444 778 1474 842 1498 914" fill="none" stroke="#CFC5B0" stroke-width="1.6" stroke-linecap="round" opacity="0.55" />
      </g>
      ${plantationPalmsMarkup}
      ${orchardTreesMarkup}
      <g id="road-walkers">
        ${renderRoadWalkers()}
      </g>
      ${renderOrchardFarmer()}
    </g>

    <g data-parallax="foreground">
      <path d="M-80 584 Q340 502 680 505 Q845 508 985 690 L1100 940 L-80 940 Z" fill="#7ED368" />
      ${renderPlanterFarmer()}
      ${leafyMarkup}
      ${renderWatererFarmer()}
      ${maizeMarkup}
      ${renderSoilFarmer()}
    </g>
  </svg>`;
}
