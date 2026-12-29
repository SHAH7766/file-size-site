const $ = id => document.getElementById(id);
const tool = $('tool');
const MB = 1e6;
const CHIPS = {video: [10, 18, 60], photo: [50, 100, 200, 500]};
// Official upload rules. Last checked December 2026: gov.uk/photos-for-passports, gov.uk visa photo guidance, travel.state.gov online renewal photo.
const JPG = ['image/jpeg'];
const RULES = {
  uk: {minW: 600, minH: 750, min: 50 * 1024, max: 10 * MB, types: JPG, note: 'GOV.UK asks you not to crop or edit the photo, so your full frame is kept. A photo that already fits is not changed.'},
  ukvisa: {minW: 600, minH: 750, min: 50 * 1024, max: 6 * MB, types: JPG, tall: true, note: 'The photo should show your whole head and the top of your shoulders. Your full frame is kept, and a photo that already fits is not changed.'},
  us: {min: 54 * 1024, max: 10 * MB, types: [...JPG, 'image/png', 'image/heic', 'image/heif'], note: 'Your full frame is kept, and a photo that already fits is not changed.'}
};
let file, kind, info, img, outUrl, outFile, conv, busy = false, seq = 0, opens = 0, timer, cx = .5, cy = .5;

const size = n => n >= MB ? +(n / MB).toFixed(n >= 1e8 ? 0 : 1) + ' MB' : n >= 1000 ? +(n / 1000).toFixed(n >= 1e5 ? 0 : 1) + ' KB' : n + ' bytes';
const clock = s => { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const unit = () => kind === 'photo' ? 1000 : MB;
const rule = () => kind === 'photo' ? RULES[document.querySelector('[name=goal]:checked').value] : undefined;
const isCustom = () => !rule() && document.querySelector('[name=size]:checked')?.value === 'custom';
const smallest = () => kind === 'photo' ? 5 : .5;
const limit = () => rule() ? rule().max : +(isCustom() ? $('custom') : document.querySelector('[name=size]:checked')).value * unit();
const error = t => { $('err').textContent = t || ''; $('err').hidden = !t; };

/* ---------- choosing a file ---------- */
const PHOTO_ERR = 'Your browser could not open that photo. Try a JPG, PNG or WebP, or open iPhone HEIC photos in Safari.';
async function open(f) {
  if (!f || busy) return;
  const id = ++opens;
  error(); $('go').disabled = true;
  $('empty').textContent = 'Reading your file…';
  const bitmap = () => createImageBitmap(f, {imageOrientation: 'from-image'});
  let isPhoto = f.type.startsWith('image/') || (!f.type && /\.(jpe?g|png|webp|heic|heif|gif|bmp|avif)$/i.test(f.name)), b, v;
  try {
    if (isPhoto) b = await bitmap();
    else try { v = await readVideo(f); } catch (e) {
      // Some phones and apps hand over photos with no file type.
      if (f.type.startsWith('video/') || !(b = await bitmap().catch(() => null))) throw e;
      isPhoto = true;
    }
  } catch (e) {
    if (id !== opens) return;
    $('empty').textContent = $('empty').dataset.text; $('go').disabled = false;
    return error((isPhoto ? PHOTO_ERR : e.friendly || 'That file could not be read. Try an MP4, MOV or WebM video, or a JPG, PNG or WebP photo.') + (file ? ' Your last file is still open.' : ''));
  }
  if (id !== opens) return b?.close();
  $('go').disabled = false; seq++;
  if (isPhoto) { img?.close(); img = b; } else info = v;
  file = f; kind = isPhoto ? 'photo' : 'video';
  setup();
}
function setup() {
  const page = tool.dataset.kind === kind ? +tool.dataset.target : 0;
  const def = page || (kind === 'photo' ? 200 : 18), list = [...new Set([...CHIPS[kind], def])].sort((a, b) => a - b);
  const u = kind === 'photo' ? ' KB' : ' MB';
  $('chips').replaceChildren(...[...list, 'custom'].map(v => {
    const l = document.createElement('label'), i = document.createElement('input');
    i.type = 'radio'; i.name = 'size'; i.value = v; i.checked = v === def;
    l.append(i, v === 'custom' ? 'Other' : v + u); return l;
  }));
  $('customUnit').textContent = kind === 'photo' ? 'Largest size, KB' : 'Largest size, MB';
  $('custom').value = '';
  $('drop').hidden = $('empty').hidden = true;
  $('under').hidden = $('controls').hidden = false;
  $('video').hidden = kind !== 'video'; $('view').hidden = kind !== 'photo';
  $('videoOpts').hidden = kind !== 'video'; $('photoOpts').hidden = $('goals').hidden = kind !== 'photo';
  $('fname').textContent = file.name + ', ' + size(file.size) + (kind === 'video' ? ', ' + clock(info.dur) : `, ${img.width} × ${img.height} px`);
  if (kind === 'video') {
    setVideo(file);
    $('from').value = $('to').value = ''; $('mute').checked = false; $('muteBox').hidden = !info.audio;
  } else { $('video').removeAttribute('src'); $('zoom').value = 1; cx = cy = .5; $('w').value = $('h').value = ''; }
  update();
}
let srcUrl;
function setVideo(b) { if (srcUrl) URL.revokeObjectURL(srcUrl); $('video').src = srcUrl = URL.createObjectURL(b); }
function clearResult() { $('making').hidden = $('result').hidden = true; $('done').hidden = true; if (outUrl) URL.revokeObjectURL(outUrl); outUrl = outFile = null; }
function update() {
  if (!file || busy) return;
  error(); clearResult();
  $('customBox').hidden = !isCustom();
  $('sizeBox').hidden = !!rule();
  if (isCustom() && !(+$('custom').value >= smallest())) {
    seq++; $('go').hidden = true;
    $('plan').textContent = `Type a size of ${smallest()} ${kind === 'photo' ? 'KB' : 'MB'} or more.`;
    $('plan').className = $('custom').value ? 'warn' : 'note';
    return;
  }
  kind === 'video' ? planVideo() : photoSoon();
}

/* ---------- video ---------- */
const lib = () => import('mediabunny');
const friendly = t => Object.assign(new Error(t), {friendly: t});
async function readVideo(f) {
  if (!('VideoEncoder' in window)) throw friendly('This browser cannot compress video. Please use an up-to-date version of Chrome, Edge or Safari.');
  const m = await lib(), input = new m.Input({source: new m.BlobSource(f), formats: m.ALL_FORMATS});
  try {
    const v = await input.getPrimaryVideoTrack();
    if (!v) throw friendly('There is no video in that file.');
    if (!await v.canDecode()) throw friendly('This browser cannot read this type of video. Try Chrome or Safari on a newer device.');
    const a = await input.getPrimaryAudioTrack();
    // Some files, such as TV recordings, do not start at zero.
    const t0 = Math.max(0, Math.min(await v.getFirstTimestamp(), a ? await a.getFirstTimestamp() : Infinity));
    return {
      t0, dur: (await input.getDurationFromMetadata() || await input.computeDuration()) - t0,
      w: await v.getDisplayWidth(), h: await v.getDisplayHeight(),
      fps: (await v.computePacketStats(120)).averagePacketRate || 30, audio: !!a
    };
  } finally { input.dispose?.(); }
}
const range = () => {
  const s = Math.min(Math.max(0, +$('from').value || 0), info.dur), e = Math.min(+$('to').value || info.dur, info.dur);
  return {s, e, d: e - s, cut: s > 0 || e < info.dur - .05};
};
function videoPlan(max, squeeze = 1) {
  const r = range(), total = max * 8 * .95 / r.d * squeeze;
  const sound = info.audio && !$('mute').checked;
  const abps = !sound ? 0 : total > 1.5e6 ? 128e3 : total > 4e5 ? 96e3 : 48e3;
  const fps = Math.min(30, info.fps);
  const bps = Math.round(Math.min(total - abps, file.size * 8 / info.dur));
  let k = Math.min(1, 1920 / Math.max(info.w, info.h), Math.sqrt(bps / (fps * .07) / (info.w * info.h)));
  k = Math.max(k, Math.min(1, 144 / Math.min(info.w, info.h)));
  const even = n => Math.max(2, Math.round(n * k / 2) * 2);
  return {...r, sound, abps, bps, fps, w: even(info.w), h: even(info.h)};
}
const fitsAlready = () => file.size <= limit() && !range().cut && !$('mute').checked;
function planVideo() {
  const r = range(), n = $('plan');
  n.className = 'note'; $('go').hidden = false;
  if (r.d < .1) { n.textContent = info.dur < .1 ? 'This video is too short to compress.' : +$('from').value >= info.dur ? `Your video is only ${clock(info.dur)} long. Choose an earlier start time.` : 'The end time must be after the start time.'; n.className = 'warn'; $('go').hidden = true; return; }
  if (fitsAlready()) { n.textContent = `Your video is already under ${size(limit())}, so you can upload it as it is.`; $('go').hidden = true; return; }
  const p = videoPlan(limit());
  if (p.bps < 45e3) { n.textContent = `${clock(p.d)} is too long for ${size(limit())}. Keep a shorter part, or choose a larger size.`; n.className = 'warn'; $('go').hidden = true; return; }
  n.textContent = `The new video will be about ${p.w} × ${p.h}.` + (Math.min(p.w, p.h) < 350 && Math.min(info.w, info.h) > p.h ? ' It will look soft. For a sharper result, keep a shorter part or choose a larger size.' : '');
}
// The library shrinks big frames in many slow steps. Two steps look the same and take less than half the time.
const canvases = {};
function surface(key, w, h) {
  let c = canvases[key];
  if (!c) {
    const el = typeof OffscreenCanvas === 'undefined' ? document.createElement('canvas') : new OffscreenCanvas(w, h);
    c = canvases[key] = el.getContext('2d');
  }
  if (c.canvas.width !== w || c.canvas.height !== h) { c.canvas.width = w; c.canvas.height = h; }
  return c;
}
let slot = null; // the 1/30 s time slot of the last frame drawn
function shrinkFrame(m, sample, o) {
  if (o.fit !== 'fill') return null;
  const {width: w, height: h} = o, turned = o.rotation % 180 !== 0, sw = sample.squarePixelWidth, sh = sample.squarePixelHeight;
  const b = surface('b', w, h), now = info.fps > 31 ? Math.floor(sample.timestamp * 30 + 1e-6) : null;
  // At 60 frames a second, half the frames are dropped later, so do not spend time drawing those.
  if (now === null || now !== slot) {
    const ratio = Math.min((turned ? sh : sw) / w, (turned ? sw : sh) / h), up = ratio >= 8 ? 4 : ratio > 2 ? 2 : 1;
    const a = up > 1 ? surface('a', w * up, h * up) : b;
    a.fillStyle = '#000'; a.fillRect(0, 0, w * up, h * up);
    a.imageSmoothingQuality = b.imageSmoothingQuality = 'medium';
    sample.drawWithFit(a, {fit: o.fit, rotation: o.rotation, flip: o.flip, crop: o.crop});
    if (up > 1) b.drawImage(a.canvas, 0, 0, w, h);
    slot = now;
  }
  return new m.VideoSample(b.canvas, {timestamp: sample.timestamp, duration: sample.duration});
}
const timeLeft = s => s < 50 ? `about ${Math.max(5, Math.ceil(s / 10) * 10)} seconds left` : `about ${Math.max(1, Math.round(s / 60))} min left`;
async function compress() {
  if (busy || $('go').disabled) return;
  const max = limit(), src = file;
  busy = true; lock(true); error(); clearResult();
  $('working').hidden = false; $('go').hidden = true; $('bar').value = 0; $('pct').textContent = 'Starting…';
  let cancelled = false, awake;
  // Keeps a phone's screen on. It is only a help, so it does not matter if it is refused.
  navigator.wakeLock?.request('screen').then(l => { awake = l; if (!busy) l.release(); }).catch(() => {});
  $('stop').onclick = () => { cancelled = true; conv?.cancel(); };
  try {
    const m = await lib();
    if (!window.shrinkReady) { m.registerVideoSampleTransformer((sample, o) => shrinkFrame(m, sample, o)); window.shrinkReady = true; }
    const make = async (p, from, to, cut, onProgress) => {
      if (!await m.canEncodeVideo('avc', {width: p.w, height: p.h, bitrate: p.bps})) throw friendly('This browser cannot make MP4 videos. Please use an up-to-date version of Chrome, Edge or Safari.');
      if (p.sound && !await m.canEncodeAudio('aac', {bitrate: p.abps}) && !window.aacReady) {
        (await import('./vendor/mediabunny-aac-encoder.min.mjs')).registerAacEncoder(); window.aacReady = true;
      }
      const input = new m.Input({source: new m.BlobSource(src), formats: m.ALL_FORMATS});
      const output = new m.Output({format: new m.Mp4OutputFormat({fastStart: 'in-memory'}), target: new m.BufferTarget()});
      try {
        conv = await m.Conversion.init({
          input, output, tracks: 'primary', tags: {}, showWarnings: false,
          ...(cut ? {trim: {start: info.t0 + from, end: info.t0 + to}} : {}),
          video: {codec: 'avc', width: p.w, height: p.h, fit: 'fill', bitrate: p.bps, forceTranscode: true, ...(info.fps > 31 ? {frameRate: 30} : {})},
          audio: p.sound ? {codec: 'aac', bitrate: p.abps, forceTranscode: true} : {discard: true}
        });
        if (cancelled) throw new Error('stopped');
        if (!conv.isValid || (p.sound && conv.discardedTracks.some(t => t.track.type === 'audio'))) throw friendly(p.sound ? 'The sound in this video could not be converted. Tick “Remove the sound” and try again.' : 'This video could not be converted.');
        conv.onProgress = onProgress; slot = null;
        await conv.execute();
        return output.target.buffer;
      } finally { input.dispose?.(); }
    };
    const planned = videoPlan(max).w;
    let squeeze = 1, buf, p = videoPlan(max);
    // Some phones make files much bigger than asked. On a long video, find that out from a few seconds instead of a whole wasted run.
    for (let n = 0; p.d > 60 && n < 3; n++) {
      const over = [];
      for (const at of [.3, .7]) {
        const from = p.s + p.d * at, part = await make(p, from, from + 3, true, () => {});
        over.push(part.byteLength / 3 / (max * .95 / p.d)); // 1 means it will just fit
      }
      if (Math.min(...over) < 1.08) break;
      squeeze /= Math.min(...over); p = videoPlan(max, squeeze);
    }
    for (let n = 1; ; n++) {
      p = videoPlan(max, squeeze);
      const t = performance.now();
      buf = await make(p, p.s, p.e, p.cut, x => {
        const gone = (performance.now() - t) / 1000;
        $('bar').value = x;
        $('pct').textContent = (n > 1 ? 'Adjusting to fit, ' : 'Compressing, ') + Math.round(x * 100) + '%' + (gone > 4 && x > .02 && x < 1 ? ', ' + timeLeft(gone / x - gone) : '');
      });
      if (buf.byteLength <= max || n === 4) break;
      squeeze *= max / buf.byteLength * .94;
    }
    if (buf.byteLength > max) throw friendly('This video could not be made that small. Choose a larger size or keep a shorter part.');
    outFile = new File([buf], src.name.replace(/\.[^.]*$/, '') + '-small.mp4', {type: 'video/mp4'});
    setVideo(outFile);
    // Some browsers overshoot the size they are asked for, which forces a much smaller picture.
    const blurry = p.w < planned * .6 ? [[false, 'Your browser had to shrink the picture a lot, so it may look blurry. Try Chrome on a computer, or keep a shorter part.']] : [];
    finish(max, [...blurry, [true, `${p.w} × ${p.h}, ${clock(p.d)}${info.audio ? p.sound ? ', with sound' : ', sound removed' : ''}`], [true, 'Saved as MP4, with location data removed']]);
  } catch (e) {
    if (!cancelled) { console.error(e); error(e.friendly || 'Something went wrong while compressing. Close other tabs and try again, or keep a shorter part.'); }
    $('go').hidden = false;
  } finally {
    busy = false; conv = null; awake?.release(); lock(false); $('working').hidden = true;
  }
}
const lock = on => { for (const e of $('controls').querySelectorAll('input')) e.disabled = on; $('change').disabled = on; };

/* ---------- result ---------- */
function finish(max, notes, original) {
  const n = outFile.size, top = Math.max(file.size, n, max), pc = v => v / top * 100;
  const fits = n <= max;
  $('was').textContent = size(file.size); $('now').textContent = size(n);
  $('was').hidden = $('arrow').hidden = !!original;
  $('b1').style.width = pc(file.size) + '%'; $('b1').className = file.size <= max ? 'fits' : '';
  $('b2').style.width = pc(n) + '%'; $('b2').className = fits ? 'fits' : ''; $('b2').hidden = !!original;
  $('limit').style.left = `min(${pc(max)}%, calc(100% - 3px))`; $('limit').className = 'limit' + (pc(max) > 60 ? ' end' : '');
  $('limitText').textContent = 'Limit ' + size(max);
  $('checks').replaceChildren(...[[fits, fits ? `Under the ${size(max)} limit` : `Over the ${size(max)} limit`], ...notes].map(([ok, t]) => {
    const li = document.createElement('li'), b = document.createElement('b');
    li.className = ok ? '' : 'no'; b.textContent = ok ? 'OK' : 'Check'; li.append(b, t); return li;
  }));
  if (outUrl) URL.revokeObjectURL(outUrl);
  outUrl = URL.createObjectURL(outFile);
  $('save').href = outUrl; $('save').download = outFile.name;
  $('save').textContent = kind === 'photo' ? 'Download photo' : 'Download video';
  $('share').hidden = !navigator.canShare?.({files: [outFile]});
  $('result').hidden = $('done').hidden = false;
}

/* ---------- photo ---------- */
function spec() {
  const rules = rule(), px = i => rules ? 0 : Math.min(6000, Math.max(0, Math.round(+$(i).value || 0)));
  const s = {rules, max: limit(), w: px('w'), h: px('h')};
  if (s.w && s.h) s.ratio = s.w / s.h;
  return s;
}
function crop(s) {
  if (!s.ratio) return {x: 0, y: 0, w: img.width, h: img.height};
  let w = Math.min(img.width, img.height * s.ratio), h = w / s.ratio;
  w /= +$('zoom').value; h /= +$('zoom').value;
  cx = Math.min(1 - w / 2 / img.width, Math.max(w / 2 / img.width, cx));
  cy = Math.min(1 - h / 2 / img.height, Math.max(h / 2 / img.height, cy));
  return {x: cx * img.width - w / 2, y: cy * img.height - h / 2, w, h};
}
function draw(cv, c, w, h) {
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, c.x, c.y, c.w, c.h, 0, 0, w, h);
}
const jpeg = (cv, q) => new Promise(r => cv.toBlob(r, 'image/jpeg', q));
async function encode(s, c, live) {
  // iPhones cannot make a canvas over 16.7 million pixels, and their photos can be larger.
  const k = Math.min(1, Math.sqrt(16.7e6 / (c.w * c.h)));
  let w = Math.floor(c.w * k), h = Math.floor(c.h * k);
  const fixed = s.w || s.h;
  if (fixed) { w = s.w || Math.round(s.h * c.w / c.h); h = s.h || Math.round(s.w * c.h / c.w); }
  w = Math.max(1, w); h = Math.max(1, h);
  const cv = document.createElement('canvas'), floor = fixed ? .05 : .55;
  for (;;) {
    draw(cv, c, w, h);
    let best = await jpeg(cv, .94);
    if (!live()) return;
    if (!best || best.size <= s.max) return {blob: best, w, h};
    const low = await jpeg(cv, floor);
    if (!live()) return;
    if (low.size <= s.max) {
      let a = floor, b = .94; best = low;
      for (let i = 0; i < 6; i++) {
        const q = (a + b) / 2, t = await jpeg(cv, q);
        if (!live()) return;
        if (t.size <= s.max) { best = t; a = q; } else b = q;
      }
      return {blob: best, w, h};
    }
    const nw = Math.round(w * .85), nh = Math.round(h * .85);
    if (fixed || nw < (s.rules?.minW || 24) || nh < (s.rules?.minH || 24)) return {blob: low, w, h};
    w = nw; h = nh;
  }
}
function photoSoon() {
  const s = spec(), c = crop(s), k = Math.min(1, 900 / Math.max(c.w, c.h)), v = $('view');
  draw(v, c, Math.max(1, Math.round(c.w * k)), Math.max(1, Math.round(c.h * k)));
  v.classList.toggle('drag', !!s.ratio); v.tabIndex = s.ratio ? 0 : -1;
  v.setAttribute('aria-label', s.ratio ? 'Photo preview. Use the arrow keys to move the photo.' : 'Photo preview');
  $('zoomBox').hidden = !s.ratio; $('photoOpts').hidden = !!s.rules;
  $('plan').className = 'note'; $('go').hidden = true;
  $('plan').textContent = s.rules ? s.rules.note : s.ratio ? 'Drag the photo to choose the part to keep.' : '';
  $('making').hidden = false;
  const id = ++seq;
  clearTimeout(timer); timer = setTimeout(() => makePhoto(s, c, () => id === seq), 160);
}
async function makePhoto(s, c, live) {
  if (!live()) return;
  let same = (s.rules?.types || JPG).includes(file.type) && file.size <= s.max && !s.w && !s.h;
  let o = same ? {blob: file, w: img.width, h: img.height} : await encode(s, c, live);
  if (!o || !live()) return;
  // Never hand back a bigger file when a PNG or WebP already fits.
  if (!same && !s.rules && !s.w && !s.h && ['image/png', 'image/webp'].includes(file.type) && file.size <= s.max && o.blob?.size >= file.size) { same = true; o = {blob: file, w: img.width, h: img.height}; }
  $('making').hidden = true;
  if (!o.blob) return error('This photo is too large for your browser. Try a smaller copy.');
  outFile = same ? file : new File([o.blob], file.name.replace(/\.[^.]*$/, '') + '-small.jpg', {type: 'image/jpeg'});
  const notes = [];
  if (s.rules) {
    const {minW, minH, min, tall} = s.rules, kb = Math.round(min / 1024), heavy = o.blob.size >= min;
    notes.push([heavy, heavy ? `Over the ${kb} KB minimum` : `Under the ${kb} KB minimum. Use the original photo from your camera.`]);
    const big = !minW || o.w >= minW && o.h >= minH;
    notes.push([big, `${o.w} × ${o.h} px` + (!minW ? '' : big ? `, over the ${minW} × ${minH} minimum` : `. It must be at least ${minW} × ${minH}, so use a larger photo.`)]);
    if (tall) notes.push([o.h > o.w, o.h > o.w ? 'Taller than it is wide' : 'It must be taller than it is wide. Take the photo upright.']);
  } else if (s.w || s.h) {
    const sharp = c.w >= o.w - 1 && c.h >= o.h - 1;
    notes.push([sharp, `${o.w} × ${o.h} px` + (sharp ? '' : ', enlarged, so it may look soft')]);
  } else notes.push([true, `${o.w} × ${o.h} px`]);
  if (o.blob.size > s.max) notes.push([false, 'Try fewer pixels or a larger limit']);
  notes.push([true, same ? (notes.every(n => n[0]) ? 'Already fits, so the original is unchanged' : 'The original is unchanged') : 'Saved as JPEG, with location data removed']);
  finish(s.max, notes, same);
}

/* ---------- events ---------- */
$('empty').dataset.text = $('empty').textContent;
$('file').onchange = e => { open(e.target.files[0]); e.target.value = ''; };
$('change').onclick = () => $('file').click();
// A file dropped anywhere on the page opens here, so a near miss does not make the browser leave the page.
const hasFile = e => e.dataTransfer?.types.includes('Files');
addEventListener('dragover', e => { if (hasFile(e)) { e.preventDefault(); $('drop').classList.add('over'); } });
addEventListener('dragleave', e => { if (!e.relatedTarget) $('drop').classList.remove('over'); });
addEventListener('drop', e => { if (hasFile(e)) { e.preventDefault(); $('drop').classList.remove('over'); open(e.dataTransfer.files[0]); } });
$('controls').addEventListener('input', update);
$('zoom').oninput = update;
$('go').onclick = compress;
$('share').onclick = () => navigator.share({files: [outFile]}).catch(() => {});
let drag = null;
const move = (dx, dy) => { cx += dx; cy += dy; update(); };
$('view').onpointerdown = e => { if (spec().ratio) { drag = [e.clientX, e.clientY]; $('view').setPointerCapture(e.pointerId); } };
$('view').onpointermove = e => {
  if (!drag) return;
  const k = crop(spec()).w / $('view').clientWidth;
  const d = [e.clientX - drag[0], e.clientY - drag[1]]; drag = [e.clientX, e.clientY];
  move(-d[0] * k / img.width, -d[1] * k / img.height);
};
$('view').onpointerup = $('view').onpointercancel = () => drag = null;
$('view').onkeydown = e => {
  const d = {ArrowLeft: [-.01, 0], ArrowRight: [.01, 0], ArrowUp: [0, -.01], ArrowDown: [0, .01]}[e.key];
  if (d && spec().ratio) { e.preventDefault(); move(...d); }
};
addEventListener('beforeunload', e => { if (busy) e.preventDefault(); });
tool.dataset.ready = '1';
