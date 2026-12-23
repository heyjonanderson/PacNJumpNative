// The build page (index.html): pick a version, give it the APK, download the result. Nothing is uploaded.
import { buildPack, buildApk, zipStore } from './builder.js';
import { dcPack } from './dc_pack.js';
import { patchCdi } from './dc_disc.js';
import { ndsPack, ndsRom } from './nds_pack.js';

const $ = (id) => document.getElementById(id);
const drop = $('drop'), file = $('file'), logEl = $('log'), msg = $('msg'), dl = $('dl'), bar = $('bar'), again = $('again');
const radios = [...document.querySelectorAll('input[name=ver]')];
const NAMES = { android: 'Android', browser: 'the browser', ds: 'Nintendo DS', wiiu: 'Wii U', dreamcast: 'Dreamcast' };
let chosen = null, busy = false, url = null;

const version = () => radios.find((r) => r.checked).value;
const log = (m) => { const li = document.createElement('li'); li.textContent = m; logEl.appendChild(li); };
const say = (t, bad) => { msg.textContent = t; msg.className = bad ? 'err' : ''; };
const progress = (f) => { bar.firstElementChild.style.width = Math.round(f * 100) + '%'; };

// Files the Pages deploy adds next to this page (the templates the builds start from). null when the site does not have one.
const cache = new Map();
async function get(path) {
  if (!cache.has(path)) {
    const r = await fetch(path);
    if (r.ok) cache.set(path, new Uint8Array(await r.arrayBuffer()));
    else if (r.status === 404) return null;
    else throw new Error(`Could not load ${path} (${r.status}). Try again.`);
  }
  return cache.get(path);
}
async function need(path, what) {
  const d = await get(path);
  if (!d) throw new Error(`${what} is not available on this site yet, so this version can't be built right now.`);
  return d;
}

// the 21 Dreamcast sprite sheets are compressed in parallel, one Worker per core (at most 4); without Workers it runs on the page's thread
function makeEncoder() {
  const n = Math.max(1, Math.min(4, navigator.hardwareConcurrency || 2)); let workers = [];
  try { workers = Array.from({ length: n }, () => new Worker('dc_worker.js', { type: 'module' })); } catch (e) { workers = []; }
  if (!workers.length) return { encode: undefined, close() {} };
  let id = 0; const wait = new Map(), free = workers.slice(), queue = [];
  const pump = () => { while (free.length && queue.length) { const w = free.pop(), j = queue.shift(); w._job = j; w.postMessage({ id: j.id, png: j.png }); } };
  for (const w of workers) w.onmessage = (e) => { const j = wait.get(e.data.id); wait.delete(e.data.id); free.push(w); pump(); if (e.data.err) j.rej(new Error(e.data.err)); else j.res(e.data.o); };
  for (const w of workers) w.onerror = () => { const j = w._job; if (j) { wait.delete(j.id); j.rej(new Error('sheet compression failed')); } };
  return {
    encode: (name, png) => new Promise((res, rej) => { const j = { id: ++id, png: png.slice(), res, rej }; wait.set(j.id, j); queue.push(j); pump(); }),
    close() { for (const w of workers) w.terminate(); },
  };
}

// the DS conversion runs in one Worker so the page stays responsive
function convertDs(pack, data, onProgress) {
  return new Promise((resolve, reject) => {
    let w, started = false;
    const inline = () => ndsPack(pack, data, onProgress).then(resolve, reject);
    try { w = new Worker('nds_worker.js', { type: 'module' }); } catch (e) { inline(); return; }
    w.onmessage = (e) => {
      started = true;
      if (e.data.progress) { onProgress(...e.data.progress); return; }
      w.terminate();
      if (e.data.err) reject(new Error(e.data.err)); else resolve(e.data);
    };
    w.onerror = () => { w.terminate(); if (started) reject(new Error('The DS conversion failed.')); else inline(); };      // no module workers here
    w.postMessage({ pack, ...data });
  });
}

// Each builder takes the APK bytes and returns { data, name, type } to download.
const BUILDERS = {
  async android(apk) {
    const template = await need('template.apk', 'The app template');
    return { data: await buildApk(apk, template, log), name: 'PacNJump.apk', type: 'application/vnd.android.package-archive' };
  },
  async dreamcast(apk) {
    const json = await need('dc/pacnjump-dc.json', 'The Dreamcast disc image'), tpl = await need('dc/pacnjump-dc.cdi', 'The Dreamcast disc image');
    const manifest = JSON.parse(new TextDecoder().decode(json));
    const { pack } = await buildPack(apk, log);
    log('Game data read'); progress(0.1);
    const enc = makeEncoder();
    try {
      let done = 0;
      const dc = await dcPack(pack, () => { done++; progress(0.1 + 0.8 * done / 21); if (done === 21) log('Dreamcast graphics made'); }, enc.encode);
      log('Disc image'); progress(0.95);
      return { data: patchCdi(tpl, manifest.slot, dc), name: 'PacNJump.cdi' };
    } finally { enc.close(); }
  },
  async ds(apk) {
    const cells = new TextDecoder().decode(await need('nds_cells.txt', 'The DS converter')), vorbis = await need('vorbis.wasm', 'The DS converter');
    const rom = await get('ds/pacnjump.nds');
    const { pack } = await buildPack(apk, log);
    log('Game data read'); progress(0.1);
    let last = '';
    const out = await convertDs(pack, { cells, vorbis }, (done, total, what) => {
      progress(0.1 + 0.9 * done / total);
      const kind = what.startsWith('Stage') ? 'Making DS textures' : what;
      if (kind !== last) { last = kind; say(kind + '...'); }
    });
    log('DS textures and sounds made');
    if (rom) return { data: ndsRom(rom, out.pack), name: 'pacnjump_full.nds' };
    log('The DS program is not on this site, so this is the game data only');
    return { data: out.pack, name: 'pnj_ds.pack' };
  },
  async wiiu(apk) {
    const wuhb = await get('wiiu/pacnjump.wuhb');
    const { pack } = await buildPack(apk, log);
    log('Game data read'); progress(0.8);
    if (!wuhb) { log('The Wii U program is not on this site, so this is the game data only'); return { data: pack, name: 'pnj.pack' }; }
    return { data: zipStore([['pacnjump.wuhb', wuhb], ['pnj/pnj.pack', pack]]), name: 'pacnjump-wiiu.zip', type: 'application/zip' };
  },
};

// "Play in browser": hand the APK to play.html, which builds and stores the data itself
async function toPlayer(apk, name) {
  const db = await new Promise((res, rej) => { const r = indexedDB.open('pnj-handoff', 1); r.onupgradeneeded = () => r.result.createObjectStore('apk'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  await new Promise((res, rej) => { const t = db.transaction('apk', 'readwrite'); t.objectStore('apk').put({ name, bytes: apk }, 'file'); t.oncomplete = res; t.onerror = t.onabort = () => rej(t.error); });
  db.close();
  location.href = 'play.html';
}

function reset() {
  logEl.textContent = ''; say(''); dl.hidden = true; bar.hidden = true; progress(0);
  if (url) { URL.revokeObjectURL(url); url = null; }
}

async function run(f) {
  if (busy || !f) return;
  busy = true; chosen = f; reset(); again.hidden = true;
  for (const r of radios) r.disabled = true;
  const ver = version();
  say('Working...');
  try {
    const apk = new Uint8Array(await f.arrayBuffer());
    if (ver === 'browser') {
      try { await toPlayer(apk, f.name); } catch (e) { throw new Error('Could not pass the file to the player. Open play.html and choose your APK there.'); }
    } else {
      bar.hidden = false; progress(0.02);
      const out = await BUILDERS[ver](apk);
      url = URL.createObjectURL(new Blob([out.data], { type: out.type || 'application/octet-stream' }));
      dl.href = url; dl.download = out.name; dl.textContent = 'Download ' + out.name; dl.hidden = false; progress(1);
      say('Done. ' + (out.data.length / 1048576).toFixed(1) + ' MB.');
    }
  } catch (e) { bar.hidden = true; say(e && e.message || String(e), true); }
  for (const r of radios) r.disabled = false;
  busy = false;
}

function select(ver) {
  if (!NAMES[ver]) return;
  for (const r of radios) r.checked = r.value === ver;
  for (const s of document.querySelectorAll('section[data-ver]')) s.hidden = s.dataset.ver !== ver;
  reset();
  again.hidden = !chosen; if (chosen) again.textContent = (ver === 'browser' ? 'Play in ' : 'Build for ') + NAMES[ver] + ' from ' + chosen.name;
}
function fromHash() {
  const h = location.hash.slice(1);
  if (NAMES[h]) return h;
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'browser' : 'android';
}

for (const r of radios) r.addEventListener('change', () => { history.replaceState(null, '', '#' + r.value); select(r.value); });
window.addEventListener('hashchange', () => { if (!busy) select(fromHash()); });
again.addEventListener('click', () => run(chosen));
drop.addEventListener('click', () => file.click());
drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } });
file.addEventListener('change', () => { run(file.files[0]); file.value = ''; });
['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (e) => run(e.dataTransfer.files[0]));
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => e.preventDefault());
select(fromHash());
