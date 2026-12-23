// node web/test_ndspack.mjs pnj.pack pnj_ds.pack [out.pack]   builds the DS pack here and compares it with the one tools/make_ndspack.py made.
import fs from 'node:fs';
import { ndsPack } from './nds_pack.js';
import { readPack } from './dc_pack.js';

const here = new URL('.', import.meta.url);
const [base, ref, outPath] = process.argv.slice(2);
const t0 = Date.now();
const { pack, report } = await ndsPack(new Uint8Array(fs.readFileSync(base)), { cells: fs.readFileSync(new URL('nds_cells.txt', here), 'utf8'), vorbis: fs.readFileSync(new URL('vorbis.wasm', here)) });
console.log(report.join('\n'), `\n${((Date.now() - t0) / 1000).toFixed(1)} s, ${pack.length} bytes`);
if (outPath) fs.writeFileSync(outPath, pack);
const map = (d) => new Map(readPack(d).map((e) => [e.name, e.data]));
const a = map(pack), b = map(new Uint8Array(fs.readFileSync(ref)));
let bad = 0;
const fail = (m) => { console.log('FAIL', m); bad++; };
for (const k of b.keys()) if (!a.has(k)) fail('missing ' + k);
for (const k of a.keys()) if (!b.has(k)) fail('extra ' + k);

function page(d) {
  const v = new DataView(d.buffer, d.byteOffset, d.byteLength), nc = v.getUint32(8, true), nt = v.getUint32(12, true), np = v.getUint32(16, true);
  const tiles = 20 + nc * 18, pals = tiles + nt * 16, px = pals + np * 32;
  return Array.from({ length: nc }, (_, i) => {
    const o = 20 + i * 18, key = [d[o], v.getInt16(o + 2, true), v.getInt16(o + 4, true), v.getInt16(o + 6, true), v.getInt16(o + 8, true)].join();
    const w = v.getUint16(o + 10, true), h = v.getUint16(o + 12, true), first = v.getUint16(o + 14, true), n = v.getUint16(o + 16, true), img = new Int32Array(w * h).fill(-1);
    for (let t = first; t < first + n; t++) {
      const q = tiles + t * 16, [sx, sy, tw, th, ox, oy, pi] = Array.from({ length: 7 }, (_, j) => v.getUint16(q + j * 2, true));
      for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { const at = (sy + y) * 1024 + sx + x, c = (d[px + (at >> 1)] >> ((at & 1) * 4)) & 15; if (c) img[(oy + y) * w + ox + x] = v.getUint16(pals + pi * 32 + c * 2, true); }
    }
    return { key, w, h, img };
  });
}
let px = 0, exact = 0, mask = 0, err = 0;
for (let s = 1; s <= 8; s++) {
  const p = page(a.get(`nds/stage${s}.ndp`)), q = page(b.get(`nds/stage${s}.ndp`));
  if (p.length !== q.length) { fail(`stage ${s}: ${p.length} cells, expected ${q.length}`); continue; }
  for (let i = 0; i < p.length; i++) {
    if (p[i].key !== q[i].key || p[i].w !== q[i].w || p[i].h !== q[i].h) { fail(`stage ${s} cell ${i}: ${p[i].key} vs ${q[i].key}`); break; }
    p[i].img.forEach((c, j) => {
      const r = q[i].img[j]; px++;
      if (c === r) exact++; else if ((c < 0) !== (r < 0)) mask++; else err += [0, 5, 10].reduce((t, sh) => t + Math.abs(((c >> sh) & 31) - ((r >> sh) & 31)), 0) / 3;
    });
  }
}
console.log(`texels ${px}: ${(100 * exact / px).toFixed(2)}% identical, ${mask} differ in transparency, mean error of the rest ${(err / Math.max(1, px - exact - mask)).toFixed(2)} of 31`);
if (mask) fail('transparency differs');
const src = map(new Uint8Array(fs.readFileSync(base)));
for (const k of b.keys()) if (k.endsWith('.nda')) {
  const p = a.get(k), q = b.get(k); if (!p) continue;
  const rd = (d, o) => new DataView(d.buffer, d.byteOffset).getUint32(o, true);
  if (rd(p, 4) !== rd(q, 4)) fail(`${k} rate`);
  const ogg = src.get(`audio/${k.slice(4, -4)}.ogg`); let want = rd(q, 8);
  if (ogg) {   // the length the file declares (last page's sample position). ffmpeg can be a block off this; stb_vorbis follows it
    const v = new DataView(ogg.buffer, ogg.byteOffset, ogg.byteLength); let last = ogg.length - 27; while (last > 0 && !(v.getUint32(last) === 0x4f676753)) last--;
    let id = 0; while (!(ogg[id] === 1 && String.fromCharCode(...ogg.subarray(id + 1, id + 7)) === 'vorbis')) id++;
    want = Math.round(v.getUint32(last + 6, true) * rd(p, 4) / v.getUint32(id + 12, true));
  }
  if (Math.abs(rd(p, 8) - want) > 8) fail(`${k}: ${rd(p, 8)} samples, expected ${want}`);
}
console.log(bad ? `${bad} failures` : 'OK');
process.exit(bad ? 1 : 0);
