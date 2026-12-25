/**
 * Bundled crisp SVG icon library (Lucide-inspired paths) using createElementNS.
 * No emojis, no CDN/network fonts, no unsafe innerHTML.
 */
const SVG_NS = 'http://www.w3.org/2000/svg';

const ICON_PATHS = {
  home: [['path', { d: 'M3 10.5 12 3l9 7.5' }], ['path', { d: 'M5 9.5V20h14V9.5' }]],
  grid: [
    ['rect', { x: 3, y: 3, width: 7, height: 7, rx: 1.5 }],
    ['rect', { x: 14, y: 3, width: 7, height: 7, rx: 1.5 }],
    ['rect', { x: 3, y: 14, width: 7, height: 7, rx: 1.5 }],
    ['rect', { x: 14, y: 14, width: 7, height: 7, rx: 1.5 }],
  ],
  settings: [
    ['circle', { cx: 12, cy: 12, r: 3 }],
    ['path', { d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z' }],
  ],
  search: [
    ['circle', { cx: 11, cy: 11, r: 7 }],
    ['path', { d: 'm20 20-3.5-3.5' }],
  ],
  plus: [['path', { d: 'M12 5v14' }], ['path', { d: 'M5 12h14' }]],
  close: [['path', { d: 'M18 6 6 18' }], ['path', { d: 'm6 6 12 12' }]],
  minus: [['path', { d: 'M5 12h14' }]],
  maximize: [['path', { d: 'M8 3H5a2 2 0 0 0-2 2v3' }], ['path', { d: 'M16 3h3a2 2 0 0 1 2 2v3' }], ['path', { d: 'M8 21H5a2 2 0 0 1-2-2v-3' }], ['path', { d: 'M16 21h3a2 2 0 0 0 2-2v-3' }]],
  restore: [['rect', { x: 8, y: 4, width: 12, height: 12, rx: 2 }], ['path', { d: 'M4 8v10a2 2 0 0 0 2 2h10' }]],
  edit: [['path', { d: 'M12 20h9' }], ['path', { d: 'M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z' }]],
  trash: [['path', { d: 'M3 6h18' }], ['path', { d: 'M8 6V4h8v2' }], ['path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6' }]],
  pin: [['path', { d: 'M12 17v5' }], ['path', { d: 'M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1h.5V4h-9v2H8a1 1 0 0 1 1 1Z' }]],
  pinOff: [
    ['path', { d: 'M12 17v5' }],
    ['path', { d: 'M15 9.34V7a1 1 0 0 1 1-1h.5V4h-9v2h.5' }],
    ['path', { d: 'M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h11' }],
    ['path', { d: 'm2 2 20 20' }],
  ],
  sliders: [['path', { d: 'M4 21v-7' }], ['path', { d: 'M4 10V3' }], ['path', { d: 'M12 21v-9' }], ['path', { d: 'M12 8V3' }], ['path', { d: 'M20 21v-5' }], ['path', { d: 'M20 12V3' }], ['path', { d: 'M1 14h6' }], ['path', { d: 'M9 8h6' }], ['path', { d: 'M17 16h6' }]],
  palette: [
    ['circle', { cx: 13.5, cy: 6.5, r: 0.75 }],
    ['circle', { cx: 17.5, cy: 10.5, r: 0.75 }],
    ['circle', { cx: 8.5, cy: 7.5, r: 0.75 }],
    ['circle', { cx: 6.5, cy: 12.5, r: 0.75 }],
    ['path', { d: 'M12 2a10 10 0 1 0 0 20 2 2 0 0 0 1.5-3.3 2 2 0 0 1 1.5-3.2h2a5 5 0 0 0 5-5A8.5 8.5 0 0 0 12 2Z' }],
  ],
  layout: [
    ['rect', { x: 3, y: 3, width: 18, height: 18, rx: 2 }],
    ['path', { d: 'M3 15h18' }],
  ],
  image: [
    ['rect', { x: 3, y: 3, width: 18, height: 18, rx: 2 }],
    ['circle', { cx: 8.5, cy: 8.5, r: 1.5 }],
    ['path', { d: 'm21 15-5-5L5 21' }],
  ],
  widgets: [
    ['rect', { x: 3, y: 3, width: 8, height: 10, rx: 2 }],
    ['rect', { x: 13, y: 3, width: 8, height: 6, rx: 2 }],
    ['rect', { x: 13, y: 11, width: 8, height: 10, rx: 2 }],
    ['rect', { x: 3, y: 15, width: 8, height: 6, rx: 2 }],
  ],
  shield: [['path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z' }]],
  download: [['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }], ['path', { d: 'm7 10 5 5 5-5' }], ['path', { d: 'M12 15V3' }]],
  upload: [['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }], ['path', { d: 'm17 8-5-5-5 5' }], ['path', { d: 'M12 3v12' }]],
  info: [['circle', { cx: 12, cy: 12, r: 10 }], ['path', { d: 'M12 16v-4' }], ['path', { d: 'M12 8h.01' }]],
  clock: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M12 7v5l3 2' }]],
  calendar: [
    ['rect', { x: 3, y: 4, width: 18, height: 17, rx: 2 }],
    ['path', { d: 'M16 2v4M8 2v4M3 10h18' }],
  ],
  timer: [
    ['circle', { cx: 12, cy: 13, r: 8 }],
    ['path', { d: 'M12 9v4l2 2M10 2h4M12 2v3' }],
  ],
  target: [
    ['circle', { cx: 12, cy: 12, r: 9 }],
    ['circle', { cx: 12, cy: 12, r: 5 }],
    ['circle', { cx: 12, cy: 12, r: 1.5 }],
  ],
  lock: [
    ['rect', { x: 4, y: 11, width: 16, height: 10, rx: 2 }],
    ['path', { d: 'M8 11V7a4 4 0 0 1 8 0v4' }],
  ],
  unlock: [
    ['rect', { x: 4, y: 11, width: 16, height: 10, rx: 2 }],
    ['path', { d: 'M8 11V7a4 4 0 0 1 7.6-1.7' }],
  ],
  eyeOff: [
    ['path', { d: 'M9.9 4.24A9.12 9.12 0 0 1 12 4c5 0 9 4 10 8a10.4 10.4 0 0 1-2.16 3.19' }],
    ['path', { d: 'M6.61 6.61A13.5 13.5 0 0 0 2 12c1 4 5 8 10 8a9.7 9.7 0 0 0 5.39-1.61' }],
    ['path', { d: 'm2 2 20 20' }],
  ],
  rotateCcw: [
    ['path', { d: 'M3 12a9 9 0 1 0 3-6.7L3 8' }],
    ['path', { d: 'M3 3v5h5' }],
  ],
  quote: [
    ['path', { d: 'M3 21c3 0 7-1 7-8V5c0-1.25-.75-2-2-2H4c-1.25 0-2 .75-2 2v6c0 1.25.75 2 2 2h4' }],
    ['path', { d: 'M15 21c3 0 7-1 7-8V5c0-1.25-.75-2-2-2h-4c-1.25 0-2 .75-2 2v6c0 1.25.75 2 2 2h4' }],
  ],
  check: [['path', { d: 'm5 12 5 5L20 7' }]],
  note: [['path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z' }], ['path', { d: 'M14 2v6h6' }], ['path', { d: 'M8 13h8' }], ['path', { d: 'M8 17h5' }]],
  window: [['rect', { x: 3, y: 4, width: 18, height: 16, rx: 2 }], ['path', { d: 'M3 9h18' }]],
  database: [['ellipse', { cx: 12, cy: 5, rx: 9, ry: 3 }], ['path', { d: 'M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5' }], ['path', { d: 'M3 12c0 1.66 4 3 9 3s9-1.34 9-3' }]],
  arrowRight: [['path', { d: 'M5 12h14' }], ['path', { d: 'm13 6 6 6-6 6' }]],
  chevronDown: [['path', { d: 'm6 9 6 6 6-6' }]],
  globe: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M3 12h18' }], ['path', { d: 'M12 3a14 14 0 0 1 0 18' }], ['path', { d: 'M12 3a14 14 0 0 0 0 18' }]],
  externalLink: [['path', { d: 'M15 3h6v6' }], ['path', { d: 'M10 14 21 3' }], ['path', { d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6' }]],
};

/**
 * Creates a safe SVG icon element.
 * @param {keyof typeof ICON_PATHS} name
 * @param {number} [size]
 * @param {number} [strokeWidth]
 * @returns {SVGSVGElement}
 */
export function icon(name, size = 18, strokeWidth = 2) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', String(strokeWidth));
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const primitives = ICON_PATHS[name] || ICON_PATHS.grid;
  for (const [tag, attrs] of primitives) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    svg.appendChild(node);
  }
  return svg;
}

/**
 * Creates a polished macOS-inspired Launchpad Dock icon (3x3 vibrant colorful tile mosaic).
 * @param {number} [size]
 * @returns {SVGSVGElement}
 */
export function createLaunchpadDockIcon(size = 34) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 36 36');
  svg.setAttribute('aria-hidden', 'true');

  const colors = [
    ['#ff5e62', '#ff9966'], // coral
    ['#fbbf24', '#f59e0b'], // amber
    ['#34d399', '#10b981'], // emerald
    ['#38bdf8', '#0ea5e9'], // sky
    ['#60a5fa', '#2563eb'], // blue
    ['#818cf8', '#4f46e5'], // indigo
    ['#a78bfa', '#7c3aed'], // violet
    ['#f472b6', '#db2777'], // pink
    ['#2dd4bf', '#0d9488'], // teal
  ];

  const defs = document.createElementNS(SVG_NS, 'defs');
  colors.forEach(([c1, c2], idx) => {
    const grad = document.createElementNS(SVG_NS, 'linearGradient');
    grad.setAttribute('id', `gd-lp-tile-${idx}`);
    grad.setAttribute('x1', '0%');
    grad.setAttribute('y1', '0%');
    grad.setAttribute('x2', '100%');
    grad.setAttribute('y2', '100%');
    const s1 = document.createElementNS(SVG_NS, 'stop');
    s1.setAttribute('offset', '0%');
    s1.setAttribute('stop-color', c1);
    const s2 = document.createElementNS(SVG_NS, 'stop');
    s2.setAttribute('offset', '100%');
    s2.setAttribute('stop-color', c2);
    grad.appendChild(s1);
    grad.appendChild(s2);
    defs.appendChild(grad);
  });
  svg.appendChild(defs);

  const positions = [5, 14, 23];
  let idx = 0;
  for (const y of positions) {
    for (const x of positions) {
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', String(x));
      rect.setAttribute('y', String(y));
      rect.setAttribute('width', '8');
      rect.setAttribute('height', '8');
      rect.setAttribute('rx', '2.2');
      rect.setAttribute('fill', `url(#gd-lp-tile-${idx})`);
      svg.appendChild(rect);
      idx++;
    }
  }
  return svg;
}

/**
 * Creates a polished macOS-inspired brushed metallic Settings Dock icon.
 * @param {number} [size]
 * @returns {SVGSVGElement}
 */
export function createSettingsDockIcon(size = 34) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 36 36');
  svg.setAttribute('aria-hidden', 'true');

  const defs = document.createElementNS(SVG_NS, 'defs');
  const ringGrad = document.createElementNS(SVG_NS, 'linearGradient');
  ringGrad.setAttribute('id', 'gd-set-ring');
  ringGrad.setAttribute('x1', '0%');
  ringGrad.setAttribute('y1', '0%');
  ringGrad.setAttribute('x2', '0%');
  ringGrad.setAttribute('y2', '100%');
  for (const [offset, color] of [
    ['0%', '#f8fafc'],
    ['48%', '#cbd5e1'],
    ['100%', '#64748b'],
  ]) {
    const s = document.createElementNS(SVG_NS, 'stop');
    s.setAttribute('offset', offset);
    s.setAttribute('stop-color', color);
    ringGrad.appendChild(s);
  }
  defs.appendChild(ringGrad);

  const coreGrad = document.createElementNS(SVG_NS, 'radialGradient');
  coreGrad.setAttribute('id', 'gd-set-core');
  coreGrad.setAttribute('cx', '50%');
  coreGrad.setAttribute('cy', '35%');
  coreGrad.setAttribute('r', '65%');
  for (const [offset, color] of [
    ['0%', '#64748b'],
    ['100%', '#1e293b'],
  ]) {
    const s = document.createElementNS(SVG_NS, 'stop');
    s.setAttribute('offset', offset);
    s.setAttribute('stop-color', color);
    coreGrad.appendChild(s);
  }
  defs.appendChild(coreGrad);
  svg.appendChild(defs);

  // Dark recessed circular housing
  const housing = document.createElementNS(SVG_NS, 'circle');
  housing.setAttribute('cx', '18');
  housing.setAttribute('cy', '18');
  housing.setAttribute('r', '13.5');
  housing.setAttribute('fill', '#334155');
  housing.setAttribute('stroke', '#1e293b');
  housing.setAttribute('stroke-width', '1');
  svg.appendChild(housing);

  // Machined gear teeth (8 precision teeth)
  const gearGroup = document.createElementNS(SVG_NS, 'g');
  gearGroup.setAttribute('transform', 'translate(18 18)');
  for (let i = 0; i < 8; i++) {
    const tooth = document.createElementNS(SVG_NS, 'rect');
    tooth.setAttribute('x', '-2.3');
    tooth.setAttribute('y', '-12.4');
    tooth.setAttribute('width', '4.6');
    tooth.setAttribute('height', '4.4');
    tooth.setAttribute('rx', '1.1');
    tooth.setAttribute('fill', 'url(#gd-set-ring)');
    tooth.setAttribute('transform', `rotate(${i * 45})`);
    gearGroup.appendChild(tooth);
  }

  const outerWheel = document.createElementNS(SVG_NS, 'circle');
  outerWheel.setAttribute('cx', '0');
  outerWheel.setAttribute('cy', '0');
  outerWheel.setAttribute('r', '9.6');
  outerWheel.setAttribute('fill', 'url(#gd-set-ring)');
  gearGroup.appendChild(outerWheel);

  const innerCut = document.createElementNS(SVG_NS, 'circle');
  innerCut.setAttribute('cx', '0');
  innerCut.setAttribute('cy', '0');
  innerCut.setAttribute('r', '5.8');
  innerCut.setAttribute('fill', 'url(#gd-set-core)');
  gearGroup.appendChild(innerCut);

  const hubDot = document.createElementNS(SVG_NS, 'circle');
  hubDot.setAttribute('cx', '0');
  hubDot.setAttribute('cy', '0');
  hubDot.setAttribute('r', '2.5');
  hubDot.setAttribute('fill', '#e2e8f0');
  gearGroup.appendChild(hubDot);

  svg.appendChild(gearGroup);
  return svg;
}
