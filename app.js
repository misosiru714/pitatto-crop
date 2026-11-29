/* ぴたっとクロップ v1.2.0 — 画面の動き・一致位置の探索・保存(ZIP)処理 */
const $ = s => document.querySelector(s);
let ref = null, selected = null, uid = 0;
const targets = [];
const SCALE_ENABLED = false; // 縮尺ちがい探索は一時封印中。戻すときは true にして、index.html のコメントアウトも外す
const MAX_TARGETS = 30; // 大きい画像はメモリを食うので、ここで上限を決めておく

/* ---------- 診断ログ（不具合報告用。画像・ファイル名・パスは記録しない） ---------- */
const VERSION = '1.2.0';
const DIAG = {errors:[], log:[]};
function dlog(type, data){
  DIAG.log.push(Object.assign({t:Math.round(performance.now()), type}, data || {}));
  if(DIAG.log.length > 80) DIAG.log.shift();
}
function derr(e, where){
  const msg = String((e && e.message) || e).replace(/file:\/\/\/\S*/g, 'file://…').slice(0, 200);
  DIAG.errors.push({t:Math.round(performance.now()), where, msg});
  if(DIAG.errors.length > 30) DIAG.errors.shift();
}
window.addEventListener('error', e => derr(e.error || e.message, 'window'));
window.addEventListener('unhandledrejection', e => derr(e.reason, 'promise'));

/* ---------- 分析イベント（GTMのdataLayerへ。画像・ファイル名などの中身は送らず、枚数や形式だけ） ---------- */
function track(name, params){
  dlog('track:' + name, params);
  try{ (window.dataLayer = window.dataLayer || []).push(Object.assign({event:name}, params || {})); }catch(e){}
}
/* 手動で位置を直した画像を、1枚につき1回だけ数える（自動の一致が外れた頻度の目安） */
function markAdjust(t){ if(!t.adjusted){ t.adjusted = true; track('crop_manual_adjust'); } }

/* ---------- 画像まわり ---------- */
function loadImg(file){
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), i = new Image();
    i.onload = () => res(i); i.onerror = () => rej(new Error('load')); i.src = u;
  });
}
function toCanvas(src, w, h){
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  c.getContext('2d', {willReadFrequently:true}).drawImage(src, 0, 0, w, h);
  return c;
}
function gm(c){
  const w = c.width, h = c.height, n = w*h;
  const d = c.getContext('2d', {willReadFrequently:true}).getImageData(0, 0, w, h).data;
  const g = new Uint8Array(n), a = new Uint8Array(n);
  for(let i = 0, j = 0; j < n; i += 4, j++){ g[j] = (d[i]*77 + d[i+1]*150 + d[i+2]*29) >> 8; a[j] = d[i+3]; }
  return {g, a, w, h};
}
function makeImg(file, img){
  const w = img.naturalWidth, h = img.naturalHeight;
  const canvas = toCanvas(img, w, h);
  return {name:file.name, w, h, canvas, gm:gm(canvas), ow:w, oh:h, ocanvas:canvas, s:1};
}

/* ---------- 一致位置の探索 ---------- */
/* 「一致 ◯%」= ①の不透明な画素のうち、②と明るさがほぼ同じ画素の割合。判定のしきい値は目安なので調整可 */
const T_OK = 0.80, T_MID = 0.55, DIFF_TOL = 24;
function calcRatio(t){
  const A = ref.gm, B = t.gm, step = Math.max(1, Math.floor(Math.sqrt(ref.w*ref.h/150000)));
  let n = 0, ok = 0;
  for(let y = 0; y < A.h; y += step){
    const ra = y*A.w, rb = (y+t.y)*B.w + t.x;
    for(let x = 0; x < A.w; x += step){
      if(A.a[ra+x] < 128) continue;
      n++;
      if(B.a[rb+x] >= 128 && Math.abs(A.g[ra+x] - B.g[rb+x]) <= DIFF_TOL) ok++;
    }
  }
  return n ? ok/n : 0;
}
function score(A, B, ox, oy, step, cap){
  let sum = 0, n = 0;
  for(let y = 0; y < A.h; y += step){
    const ra = y*A.w, rb = (y+oy)*B.w + ox;
    for(let x = 0; x < A.w; x += step){
      if(A.a[ra+x] < 128) continue;
      n++;
      if(B.a[rb+x] < 128){ sum += cap; continue; }
      const d = A.g[ra+x] - B.g[rb+x];
      sum += Math.min(d < 0 ? -d : d, cap);
    }
  }
  return n ? sum/n : cap;
}
function findMatch(A, B){
  const cap = 40, mx = B.w - A.w, my = B.h - A.h;
  const s = Math.max(1, Math.round(Math.max(B.w, B.h)/200));
  let cands = [{x:0, y:0, full:true}];
  if(s > 1){
    /* 1) 縮小して全位置を粗く採点し、「谷」になっている上位3か所を候補にする */
    const aw = Math.max(1, Math.round(A.w/s)), ah = Math.max(1, Math.round(A.h/s));
    const bw = Math.max(aw, Math.round(B.w/s)), bh = Math.max(ah, Math.round(B.h/s));
    const a = gm(toCanvas(A.canvas, aw, ah)), b = gm(toCanvas(B.canvas, bw, bh));
    const W = bw-aw+1, H = bh-ah+1, g = new Float32Array(W*H), lm = [];
    for(let y = 0; y < H; y++) for(let x = 0; x < W; x++) g[y*W+x] = score(a, b, x, y, 2, cap);
    for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
      const v = g[y*W+x]; let ok = true;
      for(let dy = -1; dy <= 1 && ok; dy++) for(let dx = -1; dx <= 1; dx++){
        const xx = x+dx, yy = y+dy;
        if((dx || dy) && xx >= 0 && yy >= 0 && xx < W && yy < H && g[yy*W+xx] < v){ ok = false; break; }
      }
      if(ok) lm.push({c:v, x:x*s, y:y*s});
    }
    lm.sort((p, q) => p.c - q.c);
    cands = lm.slice(0, 3);
  }
  const px = A.w*A.h, lo = Math.max(1, Math.floor(Math.sqrt(px/20000))), hi = Math.max(1, Math.floor(Math.sqrt(px/150000)));
  const scan = (x0, x1, y0, y1, step) => {
    let b = {c:1e9, x:x0, y:y0};
    for(let y = y0; y <= y1; y++) for(let x = x0; x <= x1; x++){
      const c = score(A.gm, B.gm, x, y, step, cap);
      if(c < b.c) b = {c, x, y};
    }
    return b;
  };
  /* 2) 各候補の周りを軽い間引きで比べて勝者を決め、3) 勝者の±2pxだけを細かく詰める */
  const r = s + 2; let best = {c:1e9, x:0, y:0};
  for(const p of cands){
    const w = p.full ? scan(0, mx, 0, my, lo) : scan(Math.max(0, p.x-r), Math.min(mx, p.x+r), Math.max(0, p.y-r), Math.min(my, p.y+r), lo);
    if(w.c < best.c) best = w;
  }
  return scan(Math.max(0, best.x-2), Math.min(mx, best.x+2), Math.max(0, best.y-2), Math.min(my, best.y+2), hi);
}
/* ②を s 倍にして①と同じ縮尺にそろえる（元画像からの1回だけの拡縮） */
function setScale(t, s){
  t.s = s;
  t.canvas = s === 1 ? t.ocanvas : toCanvas(t.ocanvas, Math.max(1, Math.round(t.ow*s)), Math.max(1, Math.round(t.oh*s)));
  t.w = t.canvas.width; t.h = t.canvas.height; t.gm = gm(t.canvas);
}
/* 倍率を0.4〜2.5倍で粗く探し、見つけた付近を細かく詰める */
function findScale(A, B){
  const f = Math.max(1, Math.floor(Math.max(B.ow, B.oh)/160));
  const a = gm(toCanvas(A.canvas, Math.max(1, Math.round(A.w/f)), Math.max(1, Math.round(A.h/f))));
  let best = {c:1e9, s:1};
  const tryS = s => {
    const bw = Math.round(B.ow*s/f), bh = Math.round(B.oh*s/f);
    if(bw < a.w || bh < a.h) return;
    const b = gm(toCanvas(B.ocanvas, bw, bh));
    for(let y = 0; y <= bh-a.h; y++) for(let x = 0; x <= bw-a.w; x++){
      const c = score(a, b, x, y, 3, 40);
      if(c < best.c) best = {c, s};
    }
  };
  for(let s = 0.4; s <= 2.5; s *= 1.08) tryS(s);
  const c0 = best.s;
  for(let s = c0/1.06; s <= c0*1.06; s *= 1.015) tryS(s);
  return Math.abs(best.s - 1) < 0.02 ? 1 : best.s;
}
function run(t, auto, s){
  setScale(t, auto ? findScale(ref, t) : s);
  if(ref.w > t.w || ref.h > t.h){ t.err = tr('errBig'); return; }
  t.err = null;
  const r = findMatch(ref, t); t.x = r.x; t.y = r.y; t.cost = r.c; t.ratio = calcRatio(t);
}
function process(t){
  if(!ref){ render(t); return; }
  t.err = null; t.busy = true; render(t);
  setTimeout(() => {
    const t0 = performance.now();
    try{ run(t, SCALE_ENABLED && $('#autoScale')?.checked, 1); }catch(e){ t.err = tr('errFail'); derr(e, 'process'); }
    t.ms = Math.round(performance.now() - t0);
    dlog('process', {ms:t.ms, ratio:t.ratio == null ? null : +t.ratio.toFixed(3)});
    t.busy = false; render(t);
  }, 30);
}

/* ---------- 表示 ---------- */
function level(t){
  if(t.err) return 'bad';
  if(t.busy || !ref) return 'busy';
  if(t.ratio == null) return 'manual';
  return t.ratio >= T_OK ? 'ok' : t.ratio >= T_MID ? 'mid' : 'bad';
}
function statusMsg(t){
  if(!ref) return tr('needRef');
  if(t.err) return t.err;
  if(t.busy) return tr('searching');
  return '';
}
const LV = {get ok(){ return tr('lvOk'); }, get mid(){ return tr('lvMid'); }, get bad(){ return tr('lvBad'); }, manual:'', busy:''};

function render(t){
  const lv = level(t), th = t.thumb, ok = !statusMsg(t);
  t.dot.className = 'dot ' + lv; t.dot.title = LV[lv] || (t.err || tr('searching'));
  const c = th.getContext('2d');
  if(ok){
    const k = Math.min(1, 160/Math.max(ref.w, ref.h));
    th.width = Math.max(1, Math.round(ref.w*k)); th.height = Math.max(1, Math.round(ref.h*k));
    th.getContext('2d').drawImage(t.canvas, t.x, t.y, ref.w, ref.h, 0, 0, th.width, th.height);
  }else{ c.clearRect(0, 0, th.width, th.height); }
  if(t === selected) renderDetail();
  updUI();
}
function renderDetail(){
  const t = selected, has = !!t;
  $('#dEmpty').style.display = has ? 'none' : '';
  $('#dMain').style.display = has ? '' : 'none';
  if(!has) return;
  $('#dName').textContent = t.name + '（' + t.ow + ' × ' + t.oh + '）';
  const m = statusMsg(t);
  $('#dMsg').textContent = m; $('#dMsg').className = 'msg' + (t.err ? ' err' : '');
  $('#dMsg').style.display = m ? '' : 'none';
  $('#dBody').style.display = m ? 'none' : '';
  if(m) return;
  const pv = $('#dPv'), cr = $('#dCr');
  pv.width = t.w; pv.height = t.h;
  const p = pv.getContext('2d');
  p.drawImage(t.canvas, 0, 0);
  p.save(); p.fillStyle = 'rgba(0,0,0,.5)'; p.beginPath();
  p.rect(0, 0, t.w, t.h); p.rect(t.x, t.y, ref.w, ref.h); p.fill('evenodd'); p.restore();
  if($('#dOv').checked){ p.globalAlpha = .5; p.drawImage(ref.canvas, t.x, t.y); p.globalAlpha = 1; }
  p.strokeStyle = '#ff2f86'; p.lineWidth = Math.max(2, t.w/260);
  p.strokeRect(t.x, t.y, ref.w, ref.h);
  cr.width = ref.w; cr.height = ref.h;
  cr.getContext('2d').drawImage(t.canvas, t.x, t.y, ref.w, ref.h, 0, 0, ref.w, ref.h);
  const ix = $('#dIx'), iy = $('#dIy');
  ix.max = t.w - ref.w; iy.max = t.h - ref.h;
  if(document.activeElement !== ix) ix.value = t.x;
  if(document.activeElement !== iy) iy.value = t.y;
  if($('#dS') && document.activeElement !== $('#dS')) $('#dS').value = t.s.toFixed(2);
  const lv = level(t), b = $('#dBadge');
  b.textContent = (t.ratio != null ? tr('matchPct', Math.round(t.ratio*100)) : '') + LV[lv]; b.className = 'badge ' + lv;
  $('#dRl').textContent = tr('resultSize', ref.w, ref.h);
}
function select(t){
  selected = t;
  targets.forEach(x => x.el.classList.toggle('sel', x === t));
  renderDetail();
}
function usable(t){ return ref && !t.err && !t.busy; }
let skippedNote = 0, pending = 0;
function updUI(){
  document.body.classList.toggle('single', targets.length === 1);
  $('#thTgt').textContent = tr('cnt', targets.length, MAX_TARGETS) + (pending ? tr('cntLoad', pending) : '') + (skippedNote ? tr('cntSkip', skippedNote) : '');
  const n = targets.filter(t => t.checked && usable(t)).length;
  $('#btnZip').textContent = tr('zipBtn', n);
  $('#btnZip').disabled = n === 0;
  $('#btnSel').disabled = $('#btnClear').disabled = targets.length === 0;
  const c = {ok:0, mid:0, bad:0};
  targets.forEach(t => { const l = level(t); if(l in c) c[l]++; });
  $('#sum').textContent = targets.length ? tr('sum', c.ok, c.mid, c.bad) : '';
}
function updCount(skipped){ skippedNote = skipped; updUI(); }

/* ---------- 保存（個別 / ZIP） ---------- */
function fmt(){ return $('#fmt').value === 'webp' ? {ext:'webp', mime:'image/webp'} : {ext:'png', mime:'image/png'}; }
function outName(t){ const sf = ($('#suffix').value || '').replace(/[\\/:*?"<>|]/g, ''); return t.name.replace(/\.[^.]+$/, '') + sf + '.' + fmt().ext; }
function cropCanvas(t){
  const c = document.createElement('canvas'); c.width = ref.w; c.height = ref.h;
  c.getContext('2d').drawImage(t.canvas, t.x, t.y, ref.w, ref.h, 0, 0, ref.w, ref.h);
  return c;
}
const toBlob = c => new Promise(r => c.toBlob(r, fmt().mime, 0.92));
function download(blob, name){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
/* 依存なしの最小ZIP（無圧縮）。PNGはもともと圧縮済みなのでこれで十分 */
const crcT = (() => { const t = new Uint32Array(256); for(let n = 0; n < 256; n++){ let c = n; for(let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u){ let c = 0xFFFFFFFF; for(let i = 0; i < u.length; i++) c = crcT[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function makeZip(files){
  const enc = new TextEncoder(), parts = [], cds = []; let off = 0;
  for(const f of files){
    const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true);
    h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true); h.setUint16(26, nm.length, true);
    parts.push(new Uint8Array(h.buffer), nm, f.data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
    c.setUint16(14, 0x21, true); c.setUint32(16, crc, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    cds.push(new Uint8Array(c.buffer), nm);
    off += 30 + nm.length + sz;
  }
  const cdSize = cds.reduce((a, b) => a + b.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
  e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cds, new Uint8Array(e.buffer)], {type:'application/zip'});
}
async function saveZip(){
  const list = targets.filter(t => t.checked && usable(t));
  if(!list.length) return;
  const btn = $('#btnZip'); btn.disabled = true; btn.textContent = tr('zipMaking');
  const used = {}, files = [];
  for(const t of list){
    let nm = outName(t);
    if(used[nm]){ const k = ++used[nm]; nm = nm.replace(/(\.\w+)$/, '_' + k + '$1'); } else used[nm] = 1;
    const blob = await toBlob(cropCanvas(t));
    files.push({name:nm, data:new Uint8Array(await blob.arrayBuffer())});
  }
  download(makeZip(files), 'cropped.zip');
  track('crop_export', {method:'zip', format:fmt().ext, count:files.length});
  updUI();
}

/* ---------- 対象の追加・操作 ---------- */
function addTarget(t){
  t.id = ++uid; t.checked = true;
  const el = document.createElement('div');
  el.className = 'tc'; el.tabIndex = 0;
  el.innerHTML = '<input type="checkbox" class="ck" checked aria-label="ZIPに含める"><canvas class="thc"></canvas><span class="dot busy"></span><div class="tn"></div>';
  el.querySelector('.tn').textContent = t.name;
  t.el = el; t.thumb = el.querySelector('.thc'); t.dot = el.querySelector('.dot');
  const ck = el.querySelector('.ck'); ck.setAttribute('aria-label', tr('ariaZip'));
  ck.addEventListener('click', e => e.stopPropagation());
  ck.addEventListener('change', () => { t.checked = ck.checked; updUI(); });
  el.addEventListener('click', () => select(t));
  el.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); select(t); } });
  $('#grid').appendChild(el);
  targets.push(t);
  if(!selected) select(t);
  process(t);
}
function manualMove(){
  const t = selected; if(!t || !ref) return;
  t.x = Math.min(Math.max(0, Math.round(+$('#dIx').value || 0)), t.w - ref.w);
  t.y = Math.min(Math.max(0, Math.round(+$('#dIy').value || 0)), t.h - ref.h);
  t.cost = null; t.ratio = calcRatio(t); markAdjust(t); render(t);
}
$('#dIx').addEventListener('input', manualMove);
$('#dIy').addEventListener('input', manualMove);
$('#dSave').addEventListener('click', async () => {
  if(!selected || !usable(selected)) return;
  download(await toBlob(cropCanvas(selected)), outName(selected));
  track('crop_export', {method:'single', format:fmt().ext, count:1});
});
document.addEventListener('keydown', e => {
  if(e.target.matches('input,select') || !targets.length) return;
  const k = e.key, t = selected;
  if(e.shiftKey && t && ref && !t.err && !t.busy && k.startsWith('Arrow')){
    const d = e.altKey ? 10 : 1;
    t.x = Math.min(Math.max(0, t.x + (k === 'ArrowRight' ? d : k === 'ArrowLeft' ? -d : 0)), t.w - ref.w);
    t.y = Math.min(Math.max(0, t.y + (k === 'ArrowDown' ? d : k === 'ArrowUp' ? -d : 0)), t.h - ref.h);
    t.cost = null; t.ratio = calcRatio(t); markAdjust(t); render(t); e.preventDefault(); return;
  }
  if(k !== 'ArrowLeft' && k !== 'ArrowRight') return;
  const i = Math.max(0, targets.indexOf(selected)) + (k === 'ArrowRight' ? 1 : -1);
  const n = targets[Math.min(Math.max(0, i), targets.length - 1)];
  select(n); n.el.scrollIntoView({block:'nearest'}); e.preventDefault();
});

async function onRef(files){
  const f = files[0]; if(!f) return;
  try{
    const img = await loadImg(f);
    ref = makeImg(f, img);
    dlog('ref', {w:ref.w, h:ref.h});
    const th = $('#thRef'); th.textContent = '';
    th.appendChild(toCanvas(ref.canvas, ref.w, ref.h));
    th.append(ref.name + '（' + ref.w + ' × ' + ref.h + '）');
    targets.forEach(process);
  }catch(e){ derr(e, 'ref'); $('#thRef').textContent = tr('loadFail'); }
}
async function onTgt(files){
  let skipped = 0, added = 0;
  pending += files.length; updUI();
  for(const f of files){
    pending--;
    if(targets.length >= MAX_TARGETS){ skipped++; updUI(); continue; }
    try{
      const t = makeImg(f, await loadImg(f));
      if(targets.length >= MAX_TARGETS){ skipped++; updUI(); continue; }
      addTarget(t); added++;
    }catch(e){ derr(e, 'load'); updUI(); }
  }
  updCount(skipped);
  if(added) track('crop_loaded', {count:added});
}
function setupDZ(sel, fn){
  const dz = $(sel), inp = dz.querySelector('input');
  inp.addEventListener('change', () => { fn([...inp.files]); inp.value = ''; });
  ['dragenter','dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('over'); }));
  ['dragleave','drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('over'); }));
  dz.addEventListener('drop', e => fn([...e.dataTransfer.files].filter(f => f.type.startsWith('image/'))));
  dz.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); inp.click(); } });
}
setupDZ('#dzRef', onRef);
setupDZ('#dzTgt', onTgt);

/* プレビューをドラッグして位置を動かす */
(function(){
  const pv = $('#dPv'); let d = null;
  const pos = e => { const r = pv.getBoundingClientRect(); return {x:(e.clientX-r.left)*pv.width/r.width, y:(e.clientY-r.top)*pv.height/r.height}; };
  pv.addEventListener('pointerdown', e => { const t = selected; if(!t || !ref) return; const p = pos(e); d = {px:p.x, py:p.y, x:t.x, y:t.y}; pv.setPointerCapture(e.pointerId); });
  pv.addEventListener('pointermove', e => {
    if(!d) return; const t = selected, p = pos(e);
    t.x = Math.min(Math.max(0, Math.round(d.x + p.x - d.px)), t.w - ref.w);
    t.y = Math.min(Math.max(0, Math.round(d.y + p.y - d.py)), t.h - ref.h);
    t.cost = null; t.ratio = calcRatio(t); markAdjust(t); render(t);
  });
  pv.addEventListener('pointerup', () => d = null); pv.addEventListener('pointercancel', () => d = null);
})();
$('#dS')?.addEventListener('change', () => {
  const t = selected; if(!t || !ref) return;
  const s = Math.min(5, Math.max(0.1, +$('#dS').value || 1));
  t.busy = true; render(t);
  setTimeout(() => { try{ run(t, false, s); }catch(e){ t.err = tr('errFail'); derr(e, 'rescale'); } t.busy = false; render(t); }, 30);
});
$('#autoScale')?.addEventListener('change', () => targets.forEach(process));
$('#dOv').addEventListener('change', renderDetail);
if(!document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp')) $('#fmt option[value=webp]').disabled = true;

$('#btnZip').addEventListener('click', saveZip);
$('#btnSel').addEventListener('click', () => {
  const all = targets.every(t => t.checked);
  targets.forEach(t => { t.checked = !all; t.el.querySelector('.ck').checked = !all; });
  updUI();
});
$('#btnClear').addEventListener('click', () => {
  targets.length = 0; selected = null; $('#grid').textContent = '';
  renderDetail(); updCount(0);
});
function buildDiag(){
  let alphaPct = null;
  if(ref){ const a = ref.gm.a; let n = 0; for(let i = 0; i < a.length; i += 7) if(a[i] >= 128) n++; alphaPct = Math.round(n / Math.ceil(a.length/7) * 100); }
  const r3 = v => v == null ? null : +v.toFixed(3);
  return {
    tool:'pitatto_crop', version:VERSION, time:new Date().toISOString(),
    env:{ua:navigator.userAgent, lang:navigator.language, proto:location.protocol, uiLang:LANG, screen:[screen.width, screen.height], viewport:[innerWidth, innerHeight],
         dpr:window.devicePixelRatio, cores:navigator.hardwareConcurrency || null, memGB:navigator.deviceMemory || null,
         webp:document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp')},
    settings:{format:$('#fmt').value, suffix:$('#suffix').value, scaleEnabled:SCALE_ENABLED, thresholds:{T_OK, T_MID, DIFF_TOL}, max:MAX_TARGETS},
    ref: ref ? {size:[ref.w, ref.h], opaquePct:alphaPct} : null,
    targets: targets.map((t, i) => ({i, orig:[t.ow, t.oh], size:[t.w, t.h], scale:t.s, pos:[t.x, t.y], ratio:r3(t.ratio), cost:r3(t.cost), ms:t.ms == null ? null : t.ms, err:t.err || null, adjusted:!!t.adjusted, checked:!!t.checked})),
    errors:DIAG.errors, log:DIAG.log
  };
}
$('#btnDiag').addEventListener('click', () => {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  download(new Blob([JSON.stringify(buildDiag(), null, 2)], {type:'application/json'}),
    'pitatto_crop_diag_' + d.getFullYear() + p(d.getMonth()+1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + '.json');
});
function onLangChange(){
  updUI(); targets.forEach(render); renderDetail();
  document.querySelectorAll('.lg').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === LANG)));
}
document.querySelectorAll('.lg').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
applyLang();
updCount(0);