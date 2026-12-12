// HiDPI Canvas sprites and color utilities for railway, subway, and station UI.
// Renders crisp CR railway badges, Google Maps-inspired metro badges, and authentic
// brush calligraphy station labels directly on 3x Canvas so strokes stay razor-sharp.

export const TRANSIT_LINE_KINDS = ['rail', 'subway', 'light_rail', 'tram'];
export const TRANSIT_STATION_KINDS = ['station', 'subway_station', 'light_rail_station', 'tram_stop'];
export const COLORABLE_TRANSIT_KINDS = [...TRANSIT_LINE_KINDS, ...TRANSIT_STATION_KINDS];

export const DEFAULT_TRANSIT_COLORS = {
  rail: '#4b5560',
  subway: '#1a73e8',
  light_rail: '#00897b',
  tram: '#d96b1f',
  station: '#0067b4',
  subway_station: '#1a73e8',
  light_rail_station: '#00897b',
  tram_stop: '#d96b1f',
};

export const TRANSIT_PALETTE = [
  { name: '铁路蓝 (CR)', hex: '#0067b4' },
  { name: '地铁蓝', hex: '#1a73e8' },
  { name: '赤红', hex: '#d93025' },
  { name: '梅红', hex: '#d81b60' },
  { name: '琥珀橙', hex: '#e67c00' },
  { name: '翡翠绿', hex: '#1e8e3e' },
  { name: '青碧', hex: '#00897b' },
  { name: '靛蓝', hex: '#3949ab' },
  { name: '紫罗兰', hex: '#8430ce' },
  { name: '古铜棕', hex: '#8d5524' },
];

const NAMED_COLORS = {
  red: '#d93025', crimson: '#c62828', maroon: '#8e2424',
  pink: '#d81b60', magenta: '#c2185b', rose: '#e91e63',
  orange: '#e67c00', amber: '#f59e0b', gold: '#d49400', yellow: '#eab308',
  green: '#1e8e3e', lime: '#65a30d', olive: '#6b8e23', emerald: '#059669',
  teal: '#00897b', cyan: '#0097a7', aqua: '#0097a7', turquoise: '#00838f',
  blue: '#1a73e8', navy: '#0067b4', indigo: '#3949ab', skyblue: '#0284c7',
  purple: '#8430ce', violet: '#7c3aed', lavender: '#7e57c2',
  brown: '#8d5524', chocolate: '#795548', sienna: '#9c4a1a',
  black: '#2c333a', grey: '#5f6368', gray: '#5f6368', silver: '#78828c',
};

export const MODERN_TRANSIT_FONT =
  '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", system-ui, sans-serif';

// Bold expressive Chinese brush calligraphy presets (all Traditional + Simplified safe).
export const STATION_FONT_STYLES = {
  bakudai: {
    label: '莫大毛笔 · 豪迈榜书（默认）',
    family: '"Bakudai", "Yuji Boku", "STXingkai", "华文行楷", "Xingkai SC", "DFKai-SB", "KaiTi", serif',
    size: 22,
    weight: 400,
    inkStroke: 0.35,
    preload: ['22px "Bakudai"', '22px "Yuji Boku"'],
  },
  kouzan: {
    label: '衡山毛笔 · 飞白狂草',
    family: '"KouzanBrush", "Bakudai", "Yuji Boku", "STXingkai", "华文行楷", "Xingkai SC", serif',
    size: 24,
    weight: 400,
    inkStroke: 0.42,
    preload: ['24px "KouzanBrush"', '24px "Bakudai"'],
  },
  yuji: {
    label: '墨韵毛笔 · 浓墨厚重',
    family: '"Yuji Boku", "Bakudai", "STXingkai", "华文行楷", "Xingkai SC", serif',
    size: 21,
    weight: 400,
    inkStroke: 0.25,
    preload: ['21px "Yuji Boku"', '21px "Bakudai"'],
  },
  modern: {
    label: '标准现代黑体',
    family: MODERN_TRANSIT_FONT,
    size: 18,
    weight: 700,
    inkStroke: 0,
    preload: [],
  },
};

export const DEFAULT_STATION_FONT_STYLE = 'bakudai';
export const HANDWRITTEN_STATION_FONT = STATION_FONT_STYLES.bakudai.family;

export function resolveStationFontStyle(styleOrBool) {
  if (styleOrBool === false || styleOrBool === 'modern' || styleOrBool === 'sans') return 'modern';
  if (typeof styleOrBool === 'string' && Object.hasOwn(STATION_FONT_STYLES, styleOrBool)) return styleOrBool;
  return DEFAULT_STATION_FONT_STYLE;
}

export function ensureStationFontLoaded(styleKey, sampleText = '漢口車站居仁門循禮門') {
  if (typeof document === 'undefined' || !document.fonts?.load) return Promise.resolve([]);
  const key = resolveStationFontStyle(styleKey);
  const spec = STATION_FONT_STYLES[key];
  if (!spec?.preload?.length) return Promise.resolve([]);
  return Promise.allSettled(spec.preload.map(f => document.fonts.load(f, sampleText)));
}

// Smooth vector path of the streamlined italic CR railway emblem (viewBox: 0 0 100 40.5).
export const CR_LOGO_SVG_PATH =
  'M17.2,3.2 Q16.0,4.5 8.0,19.7 Q0.0,34.9 0.0,36.8 Q0.0,38.8 0.6,39.5 Q1.1,40.3 22.2,40.3 Q43.4,40.3 44.4,39.8 Q45.4,39.4 46.6,38.1 Q47.9,36.8 48.9,35.3 Q49.9,33.8 55.8,22.4 Q61.6,11.0 63.5,8.3 Q65.4,5.6 66.5,4.9 Q67.6,4.3 68.7,4.1 Q69.8,3.9 76.9,3.9 Q84.0,3.9 84.3,4.2 Q84.7,4.5 84.6,6.5 Q84.4,8.6 82.6,12.1 Q80.8,15.5 79.4,17.0 Q78.0,18.5 76.5,19.1 Q74.9,19.8 67.0,19.8 Q59.0,19.8 58.2,21.0 Q57.5,22.2 57.4,22.9 Q57.2,23.5 59.9,25.1 Q62.6,26.7 67.0,31.2 Q71.3,35.8 74.0,37.6 Q76.7,39.4 81.0,40.0 Q85.3,40.5 90.9,40.4 Q96.5,40.3 96.7,39.8 Q96.8,39.2 96.2,37.9 Q95.5,36.6 93.2,36.0 Q90.9,35.3 88.8,34.1 Q86.6,33.0 83.2,29.9 Q79.9,26.9 78.7,25.3 Q77.5,23.7 82.4,23.6 Q87.3,23.5 88.4,22.9 Q89.6,22.4 90.5,21.5 Q91.4,20.7 92.8,18.5 Q94.2,16.4 97.0,10.9 Q99.8,5.4 99.8,3.4 Q99.8,1.3 99.3,0.7 Q98.9,0.0 79.1,0.0 Q59.2,0.0 57.7,0.2 Q56.2,0.4 55.0,1.1 Q53.8,1.9 52.0,4.0 Q50.3,6.0 44.2,17.9 Q38.2,29.9 37.0,31.8 Q35.9,33.6 34.9,34.5 Q33.9,35.5 32.8,36.0 Q31.7,36.4 23.8,36.4 Q15.8,36.4 15.4,35.5 Q15.1,34.7 15.3,33.2 Q15.6,31.7 22.2,19.1 Q28.9,6.5 29.7,5.8 Q30.5,5.0 31.6,4.5 Q32.6,3.9 40.4,3.9 Q48.2,3.9 49.2,2.6 Q50.3,1.3 50.2,0.7 Q50.1,0.0 36.0,0.0 Q21.8,0.0 20.1,0.9 Q18.4,1.9 17.2,3.2 Z';

let cachedCRPath = null;
function getCRPath() {
  if (!cachedCRPath && typeof Path2D !== 'undefined') cachedCRPath = new Path2D(CR_LOGO_SVG_PATH);
  return cachedCRPath;
}

export function normalizeHexColor(value) {
  if (typeof value !== 'string') return null;
  const v = value.trim().toLowerCase();
  if (!v) return null;
  if (NAMED_COLORS[v]) return NAMED_COLORS[v];
  if (/^#[0-9a-f]{6}$/.test(v)) return v;
  if (/^#[0-9a-f]{3}$/.test(v)) return '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
  return null;
}

export function resolveTransitColor(kind, tags = {}) {
  return normalizeHexColor(tags.colour || tags.color) || DEFAULT_TRANSIT_COLORS[kind] || '#0067b4';
}

function hexToRgb(hex) {
  const h = normalizeHexColor(hex) || '#0067b4';
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}

function rgbToHex(r, g, b) {
  const clamp = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + clamp(r) + clamp(g) + clamp(b);
}

export function darkenHex(hex, amount = 0.22) {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r * (1 - amount), g * (1 - amount), b * (1 - amount));
}

export function readableTextColor(hex) {
  const [r, g, b] = hexToRgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (lum > 0.62) return darkenHex(hex, 0.45);
  if (lum > 0.48) return darkenHex(hex, 0.22);
  return normalizeHexColor(hex) || '#0067b4';
}

export function stationIconId(kind, color) {
  const c = (normalizeHexColor(color) || DEFAULT_TRANSIT_COLORS[kind] || '#0067b4').slice(1);
  return `hm-stn-ico:${kind}:${c}`;
}

export function stationLabelId(kind, color, text, fontStyleOrHandwritten = DEFAULT_STATION_FONT_STYLE) {
  const c = (normalizeHexColor(color) || DEFAULT_TRANSIT_COLORS[kind] || '#0067b4').slice(1);
  const mode = kind === 'station' ? resolveStationFontStyle(fontStyleOrHandwritten) : 'tr';
  return `hm-stn-lbl:${kind}:${mode}:${c}:${text}`;
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

// 1. Railway Station Badge (Option B): Pure transparent hollow CR emblem centered
// directly on the railway track — zero box, zero shadow, razor-thin 0.8px white keyline
// so the hollow interior of C and the C-R gap remain 100% open & see-through.
function drawRailwayStationIcon(color) {
  const pr = 3;
  const logicalW = 36;
  const logicalH = 18;
  const c = document.createElement('canvas');
  c.width = logicalW * pr;
  c.height = logicalH * pr;
  const ctx = c.getContext('2d');
  ctx.scale(pr, pr);

  const brand = normalizeHexColor(color) || DEFAULT_TRANSIT_COLORS.station;
  const path = getCRPath();
  if (!path) return { data: ctx.getImageData(0, 0, c.width, c.height), pixelRatio: pr };

  const logoW = 30.0;
  const scale = logoW / 100;
  const logoH = 40.5 * scale;
  const ox = (logicalW - logoW) / 2;
  const oy = (logicalH - logoH) / 2;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Razor-thin 0.82px white keyline only — keeps interior of C & gap between C/R open
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.lineWidth = 1.65 / scale;
  ctx.stroke(path);

  ctx.fillStyle = brand;
  ctx.fill(path);
  ctx.restore();

  return { data: ctx.getImageData(0, 0, c.width, c.height), pixelRatio: pr };
}

// 2. Subway Station Badge: Crisp Google Maps-style circular white-core colored-ring
// metro badge with bold matching-color "M" emblem — immediately distinct from CR railway pills!
function drawSubwayStationIcon(color) {
  const pr = 3;
  const logical = 25;
  const size = logical * pr;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.scale(pr, pr);

  const col = normalizeHexColor(color) || DEFAULT_TRANSIT_COLORS.subway_station;
  const cx = logical / 2;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.30)';
  ctx.shadowBlur = 2.6;
  ctx.shadowOffsetY = 0.8;
  ctx.beginPath();
  ctx.arc(cx, cx, 10.4, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cx, 8.8, 0, Math.PI * 2);
  ctx.fillStyle = col;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cx, 6.2, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.strokeStyle = readableTextColor(col);
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(9.0, 15.8);
  ctx.lineTo(9.0, 9.4);
  ctx.lineTo(cx, 13.2);
  ctx.lineTo(16.0, 9.4);
  ctx.lineTo(16.0, 15.8);
  ctx.stroke();

  return { data: ctx.getImageData(0, 0, size, size), pixelRatio: pr };
}

// 3. Light Rail Station Badge: Colored diamond badge + crisp white core
function drawLightRailStationIcon(color) {
  const pr = 3;
  const logical = 22;
  const size = logical * pr;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.scale(pr, pr);

  const col = normalizeHexColor(color) || DEFAULT_TRANSIT_COLORS.light_rail_station;
  const cx = logical / 2;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.28)';
  ctx.shadowBlur = 2.2;
  ctx.shadowOffsetY = 0.8;
  ctx.beginPath();
  ctx.moveTo(cx, 1.8);
  ctx.lineTo(20.2, cx);
  ctx.lineTo(cx, 20.2);
  ctx.lineTo(1.8, cx);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(cx, 3.4);
  ctx.lineTo(18.6, cx);
  ctx.lineTo(cx, 18.6);
  ctx.lineTo(3.4, cx);
  ctx.closePath();
  ctx.fillStyle = col;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cx, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  return { data: ctx.getImageData(0, 0, size, size), pixelRatio: pr };
}

// 4. Tram Stop Badge: Compact warm colored double-ring stop dot
function drawTramStopIcon(color) {
  const pr = 3;
  const logical = 18;
  const size = logical * pr;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.scale(pr, pr);

  const col = normalizeHexColor(color) || DEFAULT_TRANSIT_COLORS.tram_stop;
  const cx = logical / 2;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.25)';
  ctx.shadowBlur = 2;
  ctx.beginPath();
  ctx.arc(cx, cx, 6.8, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cx, 5.2, 0, Math.PI * 2);
  ctx.fillStyle = col;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cx, 2.3, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  return { data: ctx.getImageData(0, 0, size, size), pixelRatio: pr };
}

// 5. Crisp 3x HiDPI Station Name Label Sprite
// Heavy railway stations use bold expressive brush calligraphy with a tight, refined white halo;
// Subway/light-rail/tram stations use crisp modern colored transit styling.
function drawStationLabelSprite(kind, color, text, fontStyleKey) {
  const pr = 3;
  const isRailStation = kind === 'station';
  const styleSpec = isRailStation ? STATION_FONT_STYLES[resolveStationFontStyle(fontStyleKey)] : null;
  const fontSize = isRailStation ? styleSpec.size : kind === 'subway_station' ? 14.5 : 13;
  const weight = isRailStation ? styleSpec.weight : 600;
  const fontFamily = isRailStation ? styleSpec.family : MODERN_TRANSIT_FONT;
  const font = `${weight} ${fontSize}px ${fontFamily}`;

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  mctx.font = font;
  const metrics = mctx.measureText(text);
  const padX = isRailStation ? 10 : 7;
  const padY = isRailStation ? 7 : 4;
  const logicalW = Math.ceil(Math.max(24, metrics.width) + padX * 2);
  const logicalH = Math.ceil(fontSize * 1.44 + padY * 2);

  const c = document.createElement('canvas');
  c.width = logicalW * pr;
  c.height = logicalH * pr;
  const ctx = c.getContext('2d');
  ctx.scale(pr, pr);

  const fillCol = readableTextColor(color);
  const cy = logicalH / 2 + (isRailStation ? 0.5 : 0.4);

  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  if (isRailStation) {
    // Tight, refined white halo so brush calligraphy stays crisp without bulky white outlines
    ctx.save();
    ctx.shadowColor = 'rgba(10, 32, 64, 0.14)';
    ctx.shadowBlur = 1.4;
    ctx.shadowOffsetY = 0.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.lineWidth = 2.6;
    ctx.strokeText(text, logicalW / 2, cy);
    ctx.restore();

    ctx.fillStyle = fillCol;
    ctx.fillText(text, logicalW / 2, cy);
    if (styleSpec.inkStroke > 0) {
      ctx.strokeStyle = fillCol;
      ctx.lineWidth = styleSpec.inkStroke;
      ctx.strokeText(text, logicalW / 2, cy);
    }
  } else {
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
    ctx.shadowBlur = 1.1;
    ctx.shadowOffsetY = 0.4;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.lineWidth = 2.2;
    ctx.strokeText(text, logicalW / 2, cy);
    ctx.restore();

    ctx.fillStyle = fillCol;
    ctx.fillText(text, logicalW / 2, cy);
  }

  return { data: ctx.getImageData(0, 0, c.width, c.height), pixelRatio: pr };
}

export function ensureTransitSprite(map, id) {
  if (!map || !id || typeof id !== 'string') return false;
  if (map.hasImage(id)) return true;

  if (id.startsWith('hm-stn-ico:')) {
    const [, kind, hex] = id.split(':');
    const color = '#' + (hex || '0067b4');
    let rendered;
    if (kind === 'station') rendered = drawRailwayStationIcon(color);
    else if (kind === 'subway_station') rendered = drawSubwayStationIcon(color);
    else if (kind === 'light_rail_station') rendered = drawLightRailStationIcon(color);
    else if (kind === 'tram_stop') rendered = drawTramStopIcon(color);
    else return false;
    map.addImage(id, rendered.data, { pixelRatio: rendered.pixelRatio });
    return true;
  }

  if (id.startsWith('hm-stn-lbl:')) {
    const parts = id.split(':');
    if (parts.length < 5) return false;
    const kind = parts[1];
    const mode = parts[2];
    const color = '#' + parts[3];
    const text = parts.slice(4).join(':');
    if (!text) return false;
    const rendered = drawStationLabelSprite(kind, color, text, mode);
    map.addImage(id, rendered.data, { pixelRatio: rendered.pixelRatio });
    return true;
  }

  return false;
}

export function syncTransitSprites(map, features, { handwritten = true, stationFontStyle, forceRefreshLabels = false } = {}) {
  if (!map) return;
  const fontKey = resolveStationFontStyle(stationFontStyle ?? handwritten);
  const needed = new Set();
  for (const f of features) {
    if (f.geometry?.type !== 'Point') continue;
    const kind = f.properties?.kind;
    if (!TRANSIT_STATION_KINDS.includes(kind)) continue;
    const color = f.properties.transitColor || resolveTransitColor(kind, f.properties.tags);
    const ico = stationIconId(kind, color);
    needed.add(ico);
    ensureTransitSprite(map, ico);
    const name = String(f.properties.name || '').trim();
    if (name) {
      const lbl = stationLabelId(kind, color, name, fontKey);
      needed.add(lbl);
      if (forceRefreshLabels && map.hasImage(lbl)) map.removeImage(lbl);
      ensureTransitSprite(map, lbl);
    }
  }
  if (typeof map.listImages === 'function') {
    for (const imgId of map.listImages()) {
      if ((imgId.startsWith('hm-stn-lbl:') || imgId.startsWith('hm-stn-ico:')) && !needed.has(imgId)) {
        try { map.removeImage(imgId); } catch {}
      }
    }
  }
}
