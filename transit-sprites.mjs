// HiDPI Canvas sprites and color utilities for railway, subway, and station UI.
// Renders atomic composite station sprites (badge + label in one unit) at 3x HiDPI
// so icons never orphan or crash into neighboring station names, and brush strokes stay crisp.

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

// Refined cartographic calligraphy presets (Traditional + Simplified safe, proportional to map scale).
export const STATION_FONT_STYLES = {
  bakudai: {
    label: '莫大毛笔 · 豪迈榜书（默认）',
    family: '"Bakudai", "Yuji Boku", "STXingkai", "华文行楷", "Xingkai SC", "DFKai-SB", "KaiTi", serif',
    size: 16,
    weight: 400,
    inkStroke: 0.22,
    preload: ['16px "Bakudai"', '16px "Yuji Boku"'],
  },
  kouzan: {
    label: '衡山毛笔 · 飞白狂草',
    family: '"KouzanBrush", "Bakudai", "Yuji Boku", "STXingkai", "华文行楷", "Xingkai SC", serif',
    size: 17.5,
    weight: 400,
    inkStroke: 0.28,
    preload: ['18px "KouzanBrush"', '18px "Bakudai"'],
  },
  yuji: {
    label: '墨韵毛笔 · 浓墨厚重',
    family: '"Yuji Boku", "Bakudai", "STXingkai", "华文行楷", "Xingkai SC", serif',
    size: 15.5,
    weight: 400,
    inkStroke: 0.16,
    preload: ['16px "Yuji Boku"', '16px "Bakudai"'],
  },
  modern: {
    label: '标准现代黑体',
    family: MODERN_TRANSIT_FONT,
    size: 14,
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

// Quantize icon scale to 0.05 steps so texture atlas stays lean while slider feels smooth
export function quantizeIconScale(scale) {
  const n = Number.isFinite(+scale) ? Math.max(0.4, Math.min(3.0, +scale)) : 1;
  return Math.round(n * 20) / 20;
}

// Deterministic icon geometry metrics shared by both Canvas renderer and MapLibre icon-offset!
export function stationBadgeMetrics(kind, iconScale = 1) {
  const sc = quantizeIconScale(iconScale);
  const padTop = 3;
  if (kind === 'station') {
    const w = 21.0 * sc;
    const h = 40.5 * (w / 100);
    return { w, h, padTop, centerY: padTop + h / 2 };
  }
  if (kind === 'subway_station') {
    const d = 18.0 * sc;
    return { w: d, h: d, padTop, centerY: padTop + d / 2 };
  }
  if (kind === 'light_rail_station') {
    const d = 16.0 * sc;
    return { w: d, h: d, padTop, centerY: padTop + d / 2 };
  }
  const d = 13.0 * sc;
  return { w: d, h: d, padTop, centerY: padTop + d / 2 };
}

export function stationSpriteId(kind, color, text, fontStyleOrHandwritten = DEFAULT_STATION_FONT_STYLE, iconScale = 1) {
  const c = (normalizeHexColor(color) || DEFAULT_TRANSIT_COLORS[kind] || '#0067b4').slice(1);
  const mode = kind === 'station' ? resolveStationFontStyle(fontStyleOrHandwritten) : 'tr';
  const sc = quantizeIconScale(iconScale).toFixed(2);
  return `hm-stn:${kind}:${mode}:${c}:${sc}:${text || ''}`;
}

export function stationSpriteOffset(kind, iconScale = 1) {
  const m = stationBadgeMetrics(kind, iconScale);
  return [0, Number((-m.centerY).toFixed(2))];
}

// Backward-compatible aliases
export const stationIconId = (kind, color) => stationSpriteId(kind, color, '', DEFAULT_STATION_FONT_STYLE, 1);
export const stationLabelId = (kind, color, text, fontStyle = DEFAULT_STATION_FONT_STYLE) => stationSpriteId(kind, color, text, fontStyle, 1);

function paintBadge(ctx, kind, cx, cy, color, sc) {
  const col = normalizeHexColor(color) || DEFAULT_TRANSIT_COLORS[kind] || '#0067b4';

  if (kind === 'station') {
    // Option B: Pure transparent hollow CR centered on track — 0 box, 0 shadow, razor-thin 0.65px keyline
    const path = getCRPath();
    if (!path) return;
    const logoW = 21.0 * sc;
    const k = logoW / 100;
    const logoH = 40.5 * k;
    ctx.save();
    ctx.translate(cx - logoW / 2, cy - logoH / 2);
    ctx.scale(k, k);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.lineWidth = (1.35 * Math.max(0.75, Math.min(1.4, sc))) / k;
    ctx.stroke(path);
    ctx.fillStyle = col;
    ctx.fill(path);
    ctx.restore();
    return;
  }

  if (kind === 'subway_station') {
    const rOuter = 8.4 * sc;
    const rRing = 7.1 * sc;
    const rInner = 5.0 * sc;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, rRing, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, rInner, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    ctx.strokeStyle = readableTextColor(col);
    ctx.lineWidth = Math.max(1.2, 1.55 * sc);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 2.6 * sc, cy + 2.5 * sc);
    ctx.lineTo(cx - 2.6 * sc, cy - 2.3 * sc);
    ctx.lineTo(cx, cy + 0.55 * sc);
    ctx.lineTo(cx + 2.6 * sc, cy - 2.3 * sc);
    ctx.lineTo(cx + 2.6 * sc, cy + 2.5 * sc);
    ctx.stroke();
    return;
  }

  if (kind === 'light_rail_station') {
    const ro = 7.6 * sc;
    const ri = 6.2 * sc;
    ctx.beginPath();
    ctx.moveTo(cx, cy - ro);
    ctx.lineTo(cx + ro, cy);
    ctx.lineTo(cx, cy + ro);
    ctx.lineTo(cx - ro, cy);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx, cy - ri);
    ctx.lineTo(cx + ri, cy);
    ctx.lineTo(cx, cy + ri);
    ctx.lineTo(cx - ri, cy);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 2.5 * sc, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    return;
  }

  // tram_stop
  ctx.beginPath();
  ctx.arc(cx, cy, 5.6 * sc, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, 4.2 * sc, 0, Math.PI * 2);
  ctx.fillStyle = col;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, 1.8 * sc, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}

// Renders ONE atomic composite sprite: badge centered at (logicalW/2, m.centerY) +
// tight-halo calligraphy/transit label cleanly underneath (zero orphan CR overlap!).
function drawStationCompositeSprite(kind, color, text, fontStyleKey, iconScale) {
  const pr = 3;
  const sc = quantizeIconScale(iconScale);
  const m = stationBadgeMetrics(kind, sc);
  const isRail = kind === 'station';
  const cleanText = String(text || '').trim();

  const styleSpec = isRail ? STATION_FONT_STYLES[resolveStationFontStyle(fontStyleKey)] : null;
  const fontSize = isRail ? styleSpec.size : kind === 'subway_station' ? 12.5 : 11.5;
  const weight = isRail ? styleSpec.weight : 600;
  const fontFamily = isRail ? styleSpec.family : MODERN_TRANSIT_FONT;
  const font = `${weight} ${fontSize}px ${fontFamily}`;

  let textW = 0;
  if (cleanText) {
    const mc = document.createElement('canvas');
    const mctx = mc.getContext('2d');
    mctx.font = font;
    textW = mctx.measureText(cleanText).width;
  }

  const padX = isRail ? 6 : 5;
  const gap = cleanText ? (isRail ? 3.5 : 3.0) : 0;
  const textBoxH = cleanText ? fontSize * 1.32 : 0;
  const padBottom = cleanText ? 3.5 : m.padTop;

  const logicalW = Math.ceil(Math.max(m.w + 6, textW) + padX * 2);
  const logicalH = Math.ceil(m.padTop + m.h + gap + textBoxH + padBottom);

  const c = document.createElement('canvas');
  c.width = logicalW * pr;
  c.height = logicalH * pr;
  const ctx = c.getContext('2d');
  ctx.scale(pr, pr);

  const cx = logicalW / 2;
  paintBadge(ctx, kind, cx, m.centerY, color, sc);

  if (cleanText) {
    const fillCol = readableTextColor(color);
    const ty = m.padTop + m.h + gap + textBoxH / 2 + (isRail ? 0.3 : 0.2);

    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    // Ultra-refined thin crisp white edge (no bulky white balloons!)
    ctx.strokeStyle = isRail ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 255, 255, 0.94)';
    ctx.lineWidth = isRail ? 1.8 : 1.6;
    ctx.strokeText(cleanText, cx, ty);

    ctx.fillStyle = fillCol;
    ctx.fillText(cleanText, cx, ty);
    if (isRail && styleSpec.inkStroke > 0) {
      ctx.strokeStyle = fillCol;
      ctx.lineWidth = styleSpec.inkStroke;
      ctx.strokeText(cleanText, cx, ty);
    }
  }

  return { data: ctx.getImageData(0, 0, c.width, c.height), pixelRatio: pr };
}

export function ensureTransitSprite(map, id) {
  if (!map || !id || typeof id !== 'string') return false;
  if (map.hasImage(id)) return true;

  if (id.startsWith('hm-stn:')) {
    const parts = id.split(':');
    if (parts.length < 6) return false;
    const kind = parts[1];
    const mode = parts[2];
    const color = '#' + (parts[3] || '0067b4');
    const sc = Number(parts[4]) || 1;
    const text = parts.slice(5).join(':');
    const rendered = drawStationCompositeSprite(kind, color, text, mode, sc);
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
    const sc = f.properties.stationIconScale || 1;
    const name = String(f.properties.name || '').trim();
    const id = f.properties.stationSprite || stationSpriteId(kind, color, name, fontKey, sc);
    needed.add(id);
    if (forceRefreshLabels && map.hasImage(id)) map.removeImage(id);
    ensureTransitSprite(map, id);
  }
  if (typeof map.listImages === 'function') {
    for (const imgId of map.listImages()) {
      if ((imgId.startsWith('hm-stn:') || imgId.startsWith('hm-stn-lbl:') || imgId.startsWith('hm-stn-ico:')) && !needed.has(imgId)) {
        try { map.removeImage(imgId); } catch {}
      }
    }
  }
}
