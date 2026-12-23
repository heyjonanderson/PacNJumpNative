// Nintendo DS data builder, the browser twin of tools/make_ndspack.py (+ make_ndaudio.py and make_ndsrom.py).
// Takes the pack the importer made (builder.js buildPack) and returns the smaller pnj_ds.pack: one 1024x512 4bpp texture page per stage and
// every sound as DS ADPCM. The format is described at the top of make_ndspack.py; the steps here follow it one for one.
// Two things differ from the Python tool and neither changes the format: tiles with more than 15 colours get their palette from this file's own
// median cut (not Pillow's), and sounds are resampled here (not by ffmpeg).
// node web/test_ndspack.mjs pnj.pack pnj_ds.pack   compares this against a pack made by the Python tool.
import { decodePng, readPack, TEXTURES } from './dc_pack.js';

const te = new TextEncoder(), td = new TextDecoder();
const f32 = Math.fround;
const SCALE = 0.8, PAGE_W = 1024, PAGE_H = 512, TILE = 128;
const FONT_PX = [26, 22, 18, 15, 12, 10, 8];
const HELP_SPRITES = [18, 19, 105, 106, 107, 115, 116, 117, 151, 152, 153, 154];

// Python's round(): halves go to the even neighbour.
const roundEven = (v) => { const f = Math.floor(v), d = v - f; return d > 0.5 || (d === 0.5 && (f & 1)) ? f + 1 : f; };

// ---------- shrinking: what Pillow's BOX filter does to a premultiplied RGBA image, fixed point included ----------
const PREC = 22;
function boxCoeffs(inSize, outSize) {
  const scale = inSize / outSize, fs = Math.max(scale, 1), support = 0.5 * fs, ss = 1 / fs, out = [];
  for (let xx = 0; xx < outSize; xx++) {
    const center = (xx + 0.5) * scale;
    const min = Math.max(0, Math.trunc(center - support + 0.5)), n = Math.min(inSize, Math.trunc(center + support + 0.5)) - min;
    const k = []; let ww = 0;
    for (let x = 0; x < n; x++) { const t = (x + min - center + 0.5) * ss, w = t > -0.5 && t <= 0.5 ? 1 : 0; k.push(w); ww += w; }
    out.push({ min, k: k.map((w) => { const v = ww ? w / ww : w; return Math.trunc((v < 0 ? -0.5 : 0.5) + v * (1 << PREC)); }) });
  }
  return out;
}
function resample(src, sw, sh, dw, dh) {
  const pass = (s, w, h, out, horiz) => {
    const nw = horiz ? out : w, nh = horiz ? h : out, c = boxCoeffs(horiz ? w : h, out), d = new Uint8Array(nw * nh * 4), step = (horiz ? 1 : w) * 4;
    for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
      const { min, k } = c[horiz ? x : y], base = (horiz ? y * w + min : min * w + x) * 4, o = (y * nw + x) * 4;
      for (let ch = 0; ch < 4; ch++) {
        let v = 1 << (PREC - 1);
        for (let i = 0; i < k.length; i++) v += s[base + i * step + ch] * k[i];
        d[o + ch] = Math.max(0, Math.min(255, Math.floor(v / (1 << PREC))));
      }
    }
    return d;
  };
  let a = src;
  if (dw !== sw) a = pass(a, sw, sh, dw, true);
  if (dh !== sh) a = pass(a, dw, sh, dh, false);
  return a;
}

// The source rectangle (atlas units) shrunk to SCALE of its on-screen size (or to size x size): {w, h, px RGBA with alpha 0 or 255}, or null.
function cut(sheet, rect, size = 0, cutoff = 112) {
  const [x, y, w, h] = rect, k = sheet.k;
  const x0 = roundEven(x * k), y0 = roundEven(y * k), x1 = roundEven((x + w) * k), y1 = roundEven((y + h) * k);
  if (x0 < 0 || y0 < 0 || x1 > sheet.w || y1 > sheet.h || x1 <= x0 || y1 <= y0) return null;
  const sw = x1 - x0, sh = y1 - y0, a = new Uint8Array(sw * sh * 4); let any = false;
  for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) {
    const s = ((y0 + j) * sheet.w + x0 + i) * 4, o = (j * sw + i) * 4, al = sheet.px[s + 3];
    if (al > 8) any = true;
    const m = f32(al / 255);                                     // premultiply (float32, as numpy does), then round
    for (let c = 0; c < 3; c++) a[o + c] = Math.max(0, Math.min(255, Math.trunc(f32(f32(sheet.px[s + c] * m) + 0.5))));
    a[o + 3] = al;
  }
  if (!any) return null;
  const dw = size || Math.max(1, roundEven(w * SCALE)), dh = size || Math.max(1, roundEven(h * SCALE));
  for (let i = 0; i < sw * sh * 4; i += 4) for (let c = 0; c < 3; c++) { const t = a[i + c] * a[i + 3] + 128; a[i + c] = ((t >> 8) + t) >> 8; }   // Pillow premultiplies again to resize
  const d = resample(a, sw, sh, dw, dh);
  for (let i = 0; i < d.length; i += 4) {
    const al = d[i + 3];
    for (let c = 0; c < 3; c++) {
      let v = al === 255 || al === 0 ? d[i + c] : Math.min(255, Math.floor(255 * d[i + c] / al));        // Pillow's un-premultiply
      v = al > 0 ? f32(f32(v * 255) / al) : 0;                                                            // make_ndspack's
      d[i + c] = Math.max(0, Math.min(255, Math.trunc(v)));
    }
    if (al >= cutoff) d[i + 3] = 255; else { d[i] = d[i + 1] = d[i + 2] = d[i + 3] = 0; }
  }
  return { w: dw, h: dh, px: d };
}

// ---------- 15 colours plus transparent for one tile ----------
// colours are 15-bit keys r<<10 | g<<5 | b, so sorting the keys is sorting by (r, g, b)
function medianCut(cols, counts, want) {
  const ch = (key, c) => (key >> (10 - 5 * c)) & 31;
  const boxes = [cols.map((_, i) => i)];
  const spread = (b) => {
    let best = 0, range = -1;
    for (let c = 0; c < 3; c++) { let lo = 31, hi = 0; for (const i of b) { const v = ch(cols[i], c); if (v < lo) lo = v; if (v > hi) hi = v; } if (hi - lo > range) { range = hi - lo; best = c; } }
    return { c: best, range };
  };
  while (boxes.length < want) {
    let pick = -1, score = -1, axis = 0;
    boxes.forEach((b, i) => { if (b.length < 2) return; let n = 0; for (const j of b) n += counts[j]; const s = spread(b); if (s.range * n > score) { score = s.range * n; pick = i; axis = s.c; } });
    if (pick < 0) break;
    const b = boxes[pick].slice().sort((p, q) => ch(cols[p], axis) - ch(cols[q], axis) || cols[p] - cols[q]);
    let total = 0; for (const j of b) total += counts[j];
    let acc = 0, at = 1; for (; at < b.length; at++) { acc += counts[b[at - 1]]; if (acc * 2 >= total) break; }
    at = Math.min(at, b.length - 1);
    boxes.splice(pick, 1, b.slice(0, at), b.slice(at));
  }
  return boxes.map((b) => {
    const s = [0, 0, 0]; let n = 0;
    for (const j of b) { for (let c = 0; c < 3; c++) s[c] += ch(cols[j], c) * counts[j]; n += counts[j]; }
    return s.map((v) => roundEven(v / n));
  });
}
function quantize(px, w, h) {
  const keys = new Int32Array(w * h).fill(-1), count = new Map();
  for (let i = 0; i < w * h; i++) if (px[i * 4 + 3]) { const k = ((px[i * 4] >> 3) << 10) | ((px[i * 4 + 1] >> 3) << 5) | (px[i * 4 + 2] >> 3); keys[i] = k; count.set(k, (count.get(k) || 0) + 1); }
  const cols = [...count.keys()].sort((a, b) => a - b), counts = cols.map((k) => count.get(k));
  const rgb = cols.map((k) => [k >> 10, (k >> 5) & 31, k & 31]);
  let pal, of;
  if (cols.length <= 15) { pal = rgb; of = cols.map((_, i) => i); }
  else {
    pal = medianCut(cols, counts, 15);
    const nearest = () => rgb.map(([r, g, b]) => {
      let best = 0, bd = 1e9;
      for (let i = 0; i < pal.length; i++) { const d = (r - pal[i][0]) ** 2 + (g - pal[i][1]) ** 2 + (b - pal[i][2]) ** 2; if (d < bd) { bd = d; best = i; } }
      return best;
    });
    for (let round = 0; round < 4; round++) {                    // a few k-means rounds on top of the median cut
      of = nearest();
      const sum = pal.map(() => [0, 0, 0, 0]);
      of.forEach((p, i) => { const s = sum[p], n = counts[i]; s[0] += rgb[i][0] * n; s[1] += rgb[i][1] * n; s[2] += rgb[i][2] * n; s[3] += n; });
      sum.forEach((s, p) => { if (s[3]) pal[p] = [roundEven(s[0] / s[3]), roundEven(s[1] / s[3]), roundEven(s[2] / s[3])]; });
    }
    of = nearest();
  }
  const at = new Map(cols.map((k, i) => [k, of[i] + 1])), idx = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) if (keys[i] >= 0) idx[i] = at.get(keys[i]);
  const out = new Array(16).fill(0);
  for (let i = 0; i < Math.min(15, pal.length); i++) out[i + 1] = pal[i][0] | (pal[i][1] << 5) | (pal[i][2] << 10);
  return { idx, pal: out };
}

// ---------- packing ----------
class MaxRects {
  constructor(w, h) { this.free = [[0, 0, w, h]]; }
  place(rw, rh) {
    let best = null;
    for (const [fx, fy, fw, fh] of this.free) if (rw <= fw && rh <= fh) {
      const s = Math.min(fw - rw, fh - rh);
      if (!best || s < best.s || (s === best.s && (fy < best.y || (fy === best.y && fx < best.x)))) best = { s, x: fx, y: fy };
    }
    if (!best) return null;
    const { x, y } = best, nf = new Map();
    const add = (a, b, c, d) => nf.set(`${a},${b},${c},${d}`, [a, b, c, d]);
    for (const [fx, fy, fw, fh] of this.free) {
      if (x >= fx + fw || x + rw <= fx || y >= fy + fh || y + rh <= fy) { add(fx, fy, fw, fh); continue; }
      if (x > fx) add(fx, fy, x - fx, fh);
      if (x + rw < fx + fw) add(x + rw, fy, fx + fw - (x + rw), fh);
      if (y > fy) add(fx, fy, fw, y - fy);
      if (y + rh < fy + fh) add(fx, y + rh, fw, fy + fh - (y + rh));
    }
    const all = [...nf.values()];
    this.free = all.filter((f) => !all.some((g) => g !== f && g[0] <= f[0] && g[1] <= f[1] && g[0] + g[2] >= f[0] + f[2] && g[1] + g[3] >= f[1] + f[3]));
    return [x, y];
  }
}

function spriteRect([t, x, y, w, h], col = 0, row = 0, vrow = 0) { return [t, x + col * (w + 2), y + row * (h + 2) + vrow * h, w, h]; }

// Every source rectangle [sheet, x, y, w, h] the DS draws while stage (0-based) is the selected one, in the Python tool's order.
function pageRects(stage, atlas, used) {
  const R = new Map(), add = (r) => R.set(r.join(), r);
  const sheets = [2, 3, 4, 5 + 2 * stage, 6 + 2 * stage];
  atlas.forEach((sp, sid) => {
    const t = sp[0];
    if (t === 2) add(spriteRect(sp));
    if (t === 3 && sid === 83 + stage) add(spriteRect(sp));
    if (HELP_SPRITES.includes(sid)) add(spriteRect(sp));
    if (sheets.includes(t) && t !== 3) for (const [c, r, v] of used.get(sid) || []) add(spriteRect(sp, c, r, v));
  });
  for (let i = 1; i < 64; i++) for (let lv = 0; lv < FONT_PX.length; lv++) add([lv === 0 ? 2 : 100 + lv, (i % 16) * 32, Math.floor(i / 16) * 32, 32, 32]);
  for (const sid of [126 + 3 * stage, 127 + 3 * stage, 128 + 3 * stage]) if (sid < atlas.length) add(spriteRect(atlas[sid]));
  for (let c = 0; c < 3; c++) add(spriteRect(atlas[92], c));
  return [...R.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3] || a[4] - b[4]);
}

function buildPage(stage, atlas, sheets, used) {
  const cells = [], tiles = [], pals = new Map(), palList = [], tilePx = new Map(); let skipped = 0;
  for (const rc of pageRects(stage, atlas, used)) {
    const font = rc[0] >= 100, sh = sheets[font ? 2 : rc[0]];
    const img = sh ? cut(sh, rc.slice(1), font ? FONT_PX[rc[0] - 100] : 0, font ? 96 : 112) : null;
    if (!img) { skipped++; continue; }
    const { w: dw, h: dh, px } = img, first = tiles.length, nx = Math.ceil(dw / TILE), ny = Math.ceil(dh / TILE);
    for (let ty = 0; ty < ny; ty++) for (let tx = 0; tx < nx; tx++) {
      const x0 = Math.floor(dw * tx / nx), x1 = Math.floor(dw * (tx + 1) / nx), y0 = Math.floor(dh * ty / ny), y1 = Math.floor(dh * (ty + 1) / ny);
      let ax0 = x1, ax1 = x0, ay0 = y1, ay1 = y0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (px[(y * dw + x) * 4 + 3]) { if (x < ax0) ax0 = x; if (x + 1 > ax1) ax1 = x + 1; if (y < ay0) ay0 = y; if (y + 1 > ay1) ay1 = y + 1; }
      if (ax1 <= ax0) continue;
      const tw = ax1 - ax0, th = ay1 - ay0, t = new Uint8Array(tw * th * 4);
      for (let y = 0; y < th; y++) t.set(px.subarray(((ay0 + y) * dw + ax0) * 4, ((ay0 + y) * dw + ax1) * 4), y * tw * 4);
      const { idx, pal } = quantize(t, tw, th), pk = pal.join();
      if (!pals.has(pk)) { pals.set(pk, palList.length); palList.push(pal); }
      const pi = pals.get(pk), key = `${tw}x${th}:${pi}:${String.fromCharCode.apply(null, idx)}`;
      if (!tilePx.has(key)) tilePx.set(key, { idx, w: tw, h: th, pos: null });
      tiles.push([tilePx.get(key), ax0, ay0, pi]);
    }
    cells.push([rc, dw, dh, first, tiles.length - first]);
  }
  const order = [...tilePx.values()].sort((a, b) => b.h - a.h || b.w - a.w);
  const mr = new MaxRects(PAGE_W, PAGE_H), page = new Uint8Array(PAGE_W * PAGE_H); let lost = 0, usedPx = 0;
  for (const v of order) {
    const pos = mr.place(Math.min(v.w + 1, PAGE_W), Math.min(v.h + 1, PAGE_H));
    if (!pos) { lost++; continue; }
    v.pos = pos;
    for (let y = 0; y < v.h; y++) page.set(v.idx.subarray(y * v.w, (y + 1) * v.w), (pos[1] + y) * PAGE_W + pos[0]);
    usedPx += (v.w + 1) * (v.h + 1);
  }
  const out = new Uint8Array(20 + cells.length * 18 + tiles.length * 16 + palList.length * 32 + PAGE_W * PAGE_H / 2), dv = new DataView(out.buffer);
  out.set(te.encode('NDP2'), 0); dv.setUint16(4, PAGE_W, true); dv.setUint16(6, PAGE_H, true);
  dv.setUint32(8, cells.length, true); dv.setUint32(12, tiles.length, true); dv.setUint32(16, palList.length, true);
  let p = 20;
  for (const [rc, dw, dh, first, n] of cells) {
    out[p] = rc[0]; p += 2;
    for (const v of [rc[1], rc[2], rc[3], rc[4]]) { dv.setInt16(p, v, true); p += 2; }
    for (const v of [dw, dh, first, n]) { dv.setUint16(p, v, true); p += 2; }
  }
  for (const [t, ox, oy, pi] of tiles) for (const v of [t.pos ? t.pos[0] : 0, t.pos ? t.pos[1] : 0, t.pos ? t.w : 0, t.pos ? t.h : 0, ox, oy, pi, 0]) { dv.setUint16(p, v, true); p += 2; }
  for (const pal of palList) for (const v of pal) { dv.setUint16(p, v, true); p += 2; }
  for (let i = 0; i < PAGE_W * PAGE_H; i += 2) out[p++] = page[i] | (page[i + 1] << 4);
  const msg = `stage ${stage + 1}: ${cells.length} cells, ${tiles.length} tiles (${order.length} distinct), ${palList.length} palettes, page ${Math.round(100 * usedPx / (PAGE_W * PAGE_H))}% full, ${lost} tiles did not fit, ${skipped} empty rectangles`;
  return { data: out, lost, msg };
}

// ---------- sounds: decode, mix to mono, resample, IMA ADPCM ----------
const STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337,
  371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358,
  5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767];
const IDX = [-1, -1, -1, -1, 2, 4, 6, 8];

export function adpcm(pcm) {
  let pred = pcm[0], idx = 0;
  const n = pcm.length - 1, nib = new Uint8Array((n + 7) & ~7);
  for (let i = 0; i < n; i++) {
    const step = STEP[idx]; let diff = pcm[i + 1] - pred, code = 0;
    if (diff < 0) { code = 8; diff = -diff; }
    if (diff >= step) { code |= 4; diff -= step; }
    if (diff >= step >> 1) { code |= 2; diff -= step >> 1; }
    if (diff >= step >> 2) code |= 1;
    let d = step >> 3;
    if (code & 4) d += step;
    if (code & 2) d += step >> 1;
    if (code & 1) d += step >> 2;
    pred = Math.max(-32768, Math.min(32767, pred + (code & 8 ? -d : d)));
    idx = Math.max(0, Math.min(88, idx + IDX[code & 7]));
    nib[i] = code;
  }
  const out = new Uint8Array(4 + nib.length / 2);
  out[0] = pcm[0] & 255; out[1] = (pcm[0] >> 8) & 255;
  for (let i = 0; i < nib.length; i += 2) out[4 + i / 2] = nib[i] | (nib[i + 1] << 4);
  return out;
}

// Windowed-sinc resampler (Blackman window, 24 zero crossings a side), mono Float64 in, Int16 out.
export function resampleAudio(src, from, to) {
  const n = Math.round(src.length * to / from), out = new Int16Array(n), clamp = (v) => Math.max(-32768, Math.min(32767, Math.round(v)));
  if (from === to) { for (let i = 0; i < n; i++) out[i] = clamp(src[i]); return out; }
  const cutoff = Math.min(1, to / from) * 0.95, half = 24 / cutoff, RES = 512, len = Math.ceil(half * RES) + 2, tab = new Float64Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / RES, x = Math.PI * t * cutoff, u = Math.min(1, t / half);
    tab[i] = cutoff * (t ? Math.sin(x) / x : 1) * (0.42 + 0.5 * Math.cos(Math.PI * u) + 0.08 * Math.cos(2 * Math.PI * u));
  }
  for (let i = 0; i < n; i++) {
    const c = i * from / to, lo = Math.max(0, Math.ceil(c - half)), hi = Math.min(src.length - 1, Math.floor(c + half));
    let v = 0;
    for (let j = lo; j <= hi; j++) { const a = Math.abs(c - j) * RES, k = a | 0; v += src[j] * (tab[k] + (tab[k + 1] - tab[k]) * (a - k)); }
    out[i] = clamp(v);
  }
  return out;
}

function parseWav(d) {
  const dv = new DataView(d.buffer, d.byteOffset, d.byteLength);
  let p = 12, ch = 0, rate = 0, bits = 0;
  while (p + 8 <= d.length) {
    const id = td.decode(d.subarray(p, p + 4)), size = dv.getUint32(p + 4, true);
    if (id === 'fmt ') { ch = dv.getUint16(p + 10, true); rate = dv.getUint32(p + 12, true); bits = dv.getUint16(p + 22, true); }
    if (id === 'data') {
      if (bits !== 16 || !ch) throw new Error('unsupported WAV');
      const frames = Math.floor(Math.min(size, d.length - p - 8) / 2 / ch), pcm = new Int16Array(frames * ch);
      for (let i = 0; i < pcm.length; i++) pcm[i] = dv.getInt16(p + 8 + i * 2, true);
      return { pcm, ch, rate };
    }
    p += 8 + size + (size & 1);
  }
  throw new Error('bad WAV');
}

// vorbis: the bytes of vorbis.wasm
export async function vorbisDecoder(wasm) {
  const math = { sin: Math.sin, cos: Math.cos, exp: Math.exp, log: Math.log, pow: Math.pow, ldexp: (x, e) => x * 2 ** e };
  const x = (await WebAssembly.instantiate(wasm, { env: math })).instance.exports;
  return (file) => {
    x.reset();
    const p = x.alloc(file.length);
    new Uint8Array(x.memory.buffer, p, file.length).set(file);
    const n = x.decode(p, file.length);
    if (n < 0) throw new Error('could not decode a sound');
    const ch = x.channels();
    return { pcm: new Int16Array(x.memory.buffer, x.pcm(), n * ch).slice(), ch, rate: x.rate() };
  };
}

function toNda(sound, rate) {
  const { pcm, ch } = sound, mono = new Float64Array(pcm.length / ch);
  for (let i = 0; i < mono.length; i++) { let v = 0; for (let c = 0; c < ch; c++) v += pcm[i * ch + c]; mono[i] = v / ch; }
  const s = resampleAudio(mono, sound.rate, rate);
  if (s.length < 2) return null;
  const data = adpcm(s), out = new Uint8Array(16 + data.length), dv = new DataView(out.buffer);
  out.set(te.encode('NDA1'), 0); dv.setUint32(4, rate, true); dv.setUint32(8, s.length, true); dv.setUint32(12, data.length, true); out.set(data, 16);
  return out;
}

// ---------- the pack ----------
export function writePack(files) {
  const names = [...files.keys()].sort();
  let off = 12; for (const n of names) off += 2 + te.encode(n).length + 8;
  let total = off; for (const n of names) total += files.get(n).length;
  const out = new Uint8Array(total), dv = new DataView(out.buffer);
  out.set(te.encode('PNJPACK1'), 0); dv.setUint32(8, names.length, true);
  let p = 12;
  for (const n of names) {
    const nb = te.encode(n), f = files.get(n);
    dv.setUint16(p, nb.length, true); out.set(nb, p + 2); dv.setUint32(p + 2 + nb.length, off, true); dv.setUint32(p + 6 + nb.length, f.length, true);
    p += 10 + nb.length; out.set(f, off); off += f.length;
  }
  return out;
}

export function parseCells(text) {
  const used = new Map();
  for (const line of text.split('\n')) {
    const v = line.trim().split(/\s+/);
    if (v.length !== 4 || line.startsWith('#')) continue;
    const [s, c, r, vr] = v.map(Number);
    if (!used.has(s)) used.set(s, []);
    used.get(s).push([c, r, vr]);
  }
  return used;
}

// base: the Uint8Array of pnj.pack; cells: the text of nds_cells.txt; vorbis: the bytes of vorbis.wasm. progress(done, total, message).
export async function ndsPack(base, { cells, vorbis }, progress = () => {}) {
  const ent = new Map(readPack(base).map((e) => [e.name, e.data]));
  const atlas = td.decode(ent.get('meta/atlas.txt')).split('\n').map((l) => l.trim().split(/\s+/)).filter((v) => v.length === 6).map((v) => v.map(Number));
  const tw = new Map(atlas.map((sp) => [sp[0], sp[5]]));
  const audio = [...ent.keys()].filter((k) => k.startsWith('audio/')).sort();
  const total = TEXTURES.length + 8 + audio.length; let done = 0;
  const step = (msg) => progress(++done, total, msg);
  const sheets = [];
  for (let i = 0; i < TEXTURES.length; i++) {
    const png = ent.get(`tex/${TEXTURES[i]}.png`);
    if (png) { const s = await decodePng(png); s.k = s.w / (tw.get(i) || 512); sheets.push(s); } else sheets.push(null);
    step('Reading sprite sheets');
  }
  const used = parseCells(cells), files = new Map(), report = [];
  for (const [k, v] of ent) if (k.startsWith('maps/') || k.startsWith('lang/') || k === 'meta/atlas.txt') files.set(k, v);
  for (let st = 0; st < 8; st++) {
    const { data, lost, msg } = buildPage(st, atlas, sheets, used);
    if (lost) throw new Error(`Stage ${st + 1}: ${lost} tiles did not fit the DS texture page.`);
    files.set(`nds/stage${st + 1}.ndp`, data); report.push(msg);
    step(`Stage ${st + 1} textures`);
  }
  const ogg = await vorbisDecoder(vorbis); let bytes = 0;
  for (const name of audio) {
    const base_ = name.slice(6, name.lastIndexOf('.'));
    const nda = toNda(name.endsWith('.wav') ? parseWav(ent.get(name)) : ogg(ent.get(name)), base_.startsWith('bgm') ? 16000 : 22050);
    if (nda) { files.set(`nds/${base_}.nda`, nda); bytes += nda.length - 16; }
    step('Converting sounds');
  }
  report.push(`audio: ${(bytes / 1048576).toFixed(2)} MB`);
  files.set('meta.json', te.encode(JSON.stringify({ kind: 'nds', scale: SCALE, report })));
  return { pack: writePack(files), report };
}

// make_ndsrom.py: the pack appended to the ROM, so there is one file to copy.
export function ndsRom(rom, pack) {
  const tag = (o) => td.decode(rom.subarray(o, o + 8));
  if (rom.length >= 16 && tag(rom.length - 16) === 'PNJDSEMB') throw new Error('that ROM already carries a pack');
  const off = (rom.length + 511) & ~511, end = (off + pack.length + 3) & ~3;
  const out = new Uint8Array(end + 16), dv = new DataView(out.buffer);
  out.set(rom, 0); out.set(pack, off); out.set(te.encode('PNJDSEMB'), end); dv.setUint32(end + 8, off, true); dv.setUint32(end + 12, pack.length, true);
  return out;
}
