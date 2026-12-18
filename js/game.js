/* 聖誕老公公送禮物 — 遊戲程式
 * 封面 → 第一關（搬禮物上雪橇，5 題）→ 第二關（送禮物，6 站）→ 第三關（布置聖誕樹）→ 結尾
 * 難度、題目模式、音樂、語音都在「老師設定」裡，設定存在這台裝置的瀏覽器。
 */
'use strict';
(function () {
  const app = document.getElementById('app');

  /* ================= 小工具 ================= */
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k];
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else if (typeof v === 'boolean') e[k] = v;
      else e.setAttribute(k, v);
    }
    for (const c of kids.flat(9)) if (c !== null && c !== undefined && c !== false) e.append(c.nodeType ? c : String(c));
    return e;
  }
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = rnd(i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const range = n => Array.from({ length: n }, (_, i) => i);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pct = v => (v * 100).toFixed(3) + '%';
  const keyOf = arr => arr.slice().sort().join(',');
  const CN = ['', '一', '二', '三'];

  /* ================= 圖示 ================= */
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5 1.4-7.1-5.3-5 7.2-.9z"/></svg>';
  const ICON_HOME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>';
  const ICON_SOUND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>';
  const ICON_MUTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z"/></svg>';
  const ICON_GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.48.48 0 0 0-.59.22L2.74 8.87a.47.47 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.47.47 0 0 0-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/></svg>';
  const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#e2b64a"/><stop offset="1" stop-color="#b8862a"/></linearGradient></defs></svg>';

  /* ================= 素材 ================= */
  const IMG = 'assets/img/', AUD = 'assets/audio/';
  const GIFTS = range(5).map(i => `${IMG}gift${i + 1}.png`);
  const ORNS = range(10).map(i => `${IMG}orn${i + 1}.png`);
  const GIFT_NAMES = ['紫紅色的禮物', '黃色的禮物', '橘色的禮物', '藍綠色的禮物', '紫色扁扁的禮物'];
  const ORN_NAMES = ['小聖誕樹', '雪人', '拐杖糖', '彩球', '聖誕襪', '禮物盒', '聖誕帽', '薑餅人', '星星', '麋鹿'];

  /* ================= 設定（存在這台裝置） ================= */
  const KEY = 'santa-gift-settings-v1';
  const settings = Object.assign({ level: 1, mode: 'look', music: true, voice: true, motion: true, mask: false, maskLevel: 90 }, readJSON(KEY));
  settings.level = clamp(Number(settings.level) || 1, 1, 5);
  if (![70, 80, 90, 95].includes(settings.maskLevel)) settings.maskLevel = 90;
  function readJSON(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function saveSettings() { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { /* 無法儲存時照常遊玩 */ } applyPrefs(); }
  function applyPrefs() {
    document.documentElement.classList.toggle('no-motion', !settings.motion);
    document.documentElement.classList.toggle('mask-on', !!settings.mask); // 白色遮罩
    document.documentElement.style.setProperty('--veil-a', settings.maskLevel / 100); // 遮罩濃度
  }
  // 白色遮罩：蓋在背景上面、題目／選項／放答案的地方下面（只有打開遮罩時才看得到）
  const veil = () => h('div', { class: 'veil', 'aria-hidden': 'true' });

  /* ================= 5 級難度 ================= */
  // s1：第一關雪橇上的禮物數；s2：第二關泡泡裡的禮物數；orn/gifts：第三關掛飾與樹下禮物數
  // dup：no＝不重複；maybe＝一半機會有兩個一樣的；force＝一定有一樣的
  const LEVELS = [
    { s1: 2, s1dup: 'no', s2: 1, s2dup: 'no', orn: 3, gifts: 1 },
    { s1: 3, s1dup: 'no', s2: 2, s2dup: 'no', orn: 4, gifts: 2 },
    { s1: 4, s1dup: 'no', s2: 3, s2dup: 'no', orn: 6, gifts: 2 },
    { s1: 5, s1dup: 'force', s2: 4, s2dup: 'maybe', orn: 8, gifts: 3 },
    { s1: 6, s1dup: 'force', s2: 5, s2dup: 'force', orn: 10, gifts: 4 },
  ];
  const levelDesc = n => { const L = LEVELS[n - 1]; return `第一關 ${L.s1} 個禮物｜第二關 ${L.s2} 個｜第三關 ${L.orn} 個掛飾＋${L.gifts} 個禮物`; };
  const viewMs = n => 2200 + 900 * n; // 「記住再做」時題目停留的時間

  // 產生一組禮物（不會和上一題完全一樣；同一種最多 2 個）
  function genGifts(n, dup, lastKey) {
    let arr = [];
    for (let t = 0; t < 40; t++) {
      const force = dup === 'force' || (dup === 'maybe' && Math.random() < .5);
      if (!force) arr = shuffle(range(5)).slice(0, n);
      else {
        const minD = Math.max(1, Math.ceil(n / 2)), maxD = Math.min(n - 1, 5);
        const d = minD + rnd(maxD - minD + 1);
        const types = shuffle(range(5)).slice(0, d);
        const cnt = {}; arr = types.slice(); types.forEach(g => { cnt[g] = 1; });
        while (arr.length < n) { const g = pick(types.filter(x => cnt[x] < 2)); cnt[g]++; arr.push(g); }
        arr = shuffle(arr);
      }
      if (keyOf(arr) !== lastKey) break;
    }
    return arr;
  }

  /* ================= 聲音 ================= */
  const Sound = {
    els: {}, sfx: null, cur: null, want: null, unlocked: false,
    init() {
      for (const [k, f, vol] of [['carol', 'bgm-carol.mp3', .55], ['deliver', 'bgm-deliver.mp3', .45], ['tree', 'bgm-tree.mp3', .5]]) {
        const a = new Audio(AUD + f); a.loop = true; a.preload = 'auto'; a.volume = vol; this.els[k] = a;
      }
      this.sfx = new Audio(AUD + 'sfx-correct.mp3'); this.sfx.preload = 'auto'; this.sfx.volume = .9;
    },
    // 手機規定第一次點畫面時才能播放聲音：這時把每個聲音都「喚醒」一次
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      const list = Object.entries(this.els).concat([['sfx', this.sfx]]);
      for (const [k, a] of list) {
        if (k === this.want) continue;
        a.muted = true;
        const done = () => { if (this.cur !== k) { a.pause(); try { a.currentTime = 0; } catch (e) {} } a.muted = false; };
        try { const p = a.play(); if (p && p.then) p.then(done, () => { a.muted = false; }); else done(); } catch (e) { a.muted = false; }
      }
      try { if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {}
      this.apply();
    },
    play(name) { this.want = name; this.apply(); },
    apply() {
      const name = this.want;
      for (const [k, a] of Object.entries(this.els)) if ((k !== name || !settings.music) && !a.paused) a.pause();
      if (!this.unlocked || !settings.music || !name) { this.cur = null; return; }
      const a = this.els[name];
      if (this.cur !== name) { try { a.currentTime = 0; } catch (e) {} }
      this.cur = name; a.muted = false;
      try { const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
    },
    correct() {
      if (!this.unlocked) return;
      const s = this.sfx;
      try { s.pause(); s.currentTime = 0; } catch (e) {}
      s.muted = false;
      try { const p = s.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
    },
    setMusic(on) { settings.music = on; saveSettings(); this.cur = on ? this.cur : null; this.apply(); },
    pauseAll() { for (const a of Object.values(this.els)) a.pause(); },
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { Sound.pauseAll(); hush(); } else Sound.apply();
  });

  /* ================= 語音朗讀 ================= */
  let voice = null;
  function pickVoice() {
    try {
      const vs = speechSynthesis.getVoices();
      voice = vs.find(v => /zh[-_]TW/i.test(v.lang)) || vs.find(v => /zh[-_](HK|Hant)/i.test(v.lang)) || vs.find(v => /^zh/i.test(v.lang)) || null;
    } catch (e) {}
  }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speak(text) {
    if (!settings.voice || !text || !('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = voice ? voice.lang : 'zh-TW'; if (voice) u.voice = voice;
      u.rate = .92; u.pitch = 1.05;
      speechSynthesis.speak(u);
      if (speechSynthesis.paused) speechSynthesis.resume();
    } catch (e) {}
  }
  function hush() { try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {} }

  /* ================= 畫面切換與計時 ================= */
  let token = 0, layoutFn = null;
  function show(el) { token++; hush(); layoutFn = null; app.replaceChildren(el); }
  // 換畫面後，舊畫面的計時會自動作廢
  function later(ms, fn) { const t = token; return setTimeout(() => { if (t === token) fn(); }, ms); }
  let rz = 0;
  window.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { if (layoutFn) layoutFn(); }); });

  function modal(content, cls) { const m = h('div', { class: 'modal ' + (cls || '') }, content); app.append(m); return m; }
  function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 500); }
  function tapGuard(fn) { let last = 0; return (...a) => { const t = performance.now(); if (t - last < 280) return; last = t; fn(...a); }; }

  function goFullscreen() {
    try {
      const d = document.documentElement;
      if (document.fullscreenElement || !d.requestFullscreen || !matchMedia('(pointer: coarse)').matches) return;
      if (matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) return;
      d.requestFullscreen({ navigationUI: 'hide' }).then(() => {
        if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
      }).catch(() => {});
    } catch (e) {}
  }

  // 禮物從按鈕飛到目標位置
  function flyImg(src, fromEl, toEl, done) {
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    if (!settings.motion || !a.width || !b.width || !Element.prototype.animate) { if (done) done(); return; }
    const size = Math.min(a.width, a.height) * .8;
    const img = h('img', { src, class: 'flyer', alt: '' });
    Object.assign(img.style, { left: a.left + a.width / 2 - size / 2 + 'px', top: a.top + a.height / 2 - size / 2 + 'px', width: size + 'px', height: size + 'px' });
    document.body.append(img);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const sc = clamp(Math.min(b.width, b.height) / size, .3, 2), lift = Math.min(80, Math.abs(dy) * .4 + 30);
    let fin = false;
    const end = () => { if (fin) return; fin = true; img.remove(); if (done) done(); };
    const anim = img.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: `translate(${dx / 2}px,${dy / 2 - lift}px) scale(${(1 + sc) / 2})`, offset: .5 },
      { transform: `translate(${dx}px,${dy}px) scale(${sc})` },
    ], { duration: 520, easing: 'ease-in-out' });
    anim.onfinish = end; setTimeout(end, 900);
  }

  /* ================= 雪花 ================= */
  function snowLayer(count, gold) {
    const c = h('canvas', { class: 'snow', 'aria-hidden': 'true' });
    const ctx = c.getContext('2d');
    let flakes = [], w = 0, ht = 0, dpr = 1, started = false;
    const mk = y => ({ x: Math.random() * w, y: y === undefined ? Math.random() * ht : y, r: .8 + Math.random() * 2.6, s: .25 + Math.random() * .7,
      d: Math.random() * 6.28, o: .35 + Math.random() * .55, c: gold && Math.random() < .45 ? '#ffe39a' : '#ffffff' });
    function size() { dpr = Math.min(2, window.devicePixelRatio || 1); w = c.clientWidth; ht = c.clientHeight; c.width = Math.round(w * dpr); c.height = Math.round(ht * dpr); }
    function frame() {
      if (!c.isConnected) { if (started) return; requestAnimationFrame(frame); return; }
      if (!started) { started = true; size(); flakes = range(count).map(() => mk()); }
      if (c.clientWidth !== w || c.clientHeight !== ht) size();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, ht);
      if (settings.motion) for (const f of flakes) {
        f.y += f.s; f.d += .01; f.x += Math.sin(f.d) * .35;
        if (f.y > ht + 5) Object.assign(f, mk(-5));
        ctx.globalAlpha = f.o; ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return c;
  }

  /* ================= 封面 ================= */
  let coverRefresh = null;
  function renderCover() {
    const panel = h('div', { class: 'cover-panel' });
    show(h('div', { class: 'screen cover' },
      h('div', { class: 'cover-bg' }), snowLayer(60), h('div', { class: 'cover-vignette' }),
      h('button', { class: 'icon-btn corner', 'aria-label': '老師設定', html: ICON_GEAR, onclick: openSettings }),
      h('div', { class: 'cover-inner' }, h('div', { class: 'cover-frame', role: 'img', 'aria-label': '遊戲封面：聖誕樹與禮物' }), panel)));
    if (Sound.unlocked) Sound.play('carol');

    const lvRow = h('div', { class: 'lv-row' }), lvDesc = h('p', { class: 'lv-desc' }), modeNote = h('p', { class: 'mode-note' });
    function drawLv() {
      lvRow.replaceChildren(h('span', { class: 'lv-label', text: '難度' }), ...[1, 2, 3, 4, 5].map(n =>
        h('button', { class: 'lv' + (settings.level === n ? ' on' : ''), text: n, 'aria-label': `難度 ${n}`, onclick: () => { settings.level = n; saveSettings(); drawLv(); } })));
      lvDesc.textContent = levelDesc(settings.level);
      modeNote.textContent = '題目模式：' + (settings.mode === 'memory' ? '記住再做' : '看著做') + '（右上角齒輪可更改）';
    }
    coverRefresh = drawLv;
    drawLv();
    const head = () => [h('div', { class: 'eyebrow', text: 'MERRY CHRISTMAS' }), h('h1', { class: 'title gold-text', text: '聖誕老公公送禮物' }), h('div', { class: 'flourish' })];
    panel.append(...head(), lvRow, lvDesc, modeNote, h('button', { class: 'btn-gold big pulse', onclick: begin }, h('img', { class: 'btn-ico', src: GIFTS[3], alt: '' }), '點我開始'));

    function begin() {
      Sound.play('carol'); Sound.unlock(); goFullscreen();
      const text = '小朋友，聖誕節要到了！\n我們一起來準備聖誕禮物！';
      coverRefresh = null;
      panel.replaceChildren(...head(), h('p', { class: 'narration', text }), h('button', { class: 'btn-gold big pulse', text: '出發！', onclick: () => startStage(1) }));
      speak(text);
    }
  }

  /* ================= 老師設定 ================= */
  function openSettings() {
    const body = h('div');
    const m = modal(h('div', { class: 'card' }, h('h2', { class: 'gold-text', text: '老師設定' }), body,
      h('div', { class: 'close-row' }, h('button', { class: 'btn-gold', text: '完成', onclick: close }))), 'settings');
    function close() { m.remove(); if (coverRefresh) coverRefresh(); }
    function seg(opts, cur, set) {
      return h('div', { class: 'seg' }, opts.map(([v, t]) => h('button', { class: v === cur ? 'on' : '', text: t, onclick: () => { set(v); saveSettings(); draw(); } })));
    }
    function row(label, ctrl, help) { return h('div', { class: 'set-row' }, h('div', {}, h('strong', { text: label }), help ? h('p', { class: 'set-help', text: help }) : null), ctrl); }
    function draw() {
      body.replaceChildren(
        row('難度', seg([1, 2, 3, 4, 5].map(n => [n, String(n)]), settings.level, v => { settings.level = v; }), levelDesc(settings.level)),
        row('題目模式', seg([['look', '看著做'], ['memory', '記住再做']], settings.mode, v => { settings.mode = v; }),
          settings.mode === 'memory' ? '第一、二關的題目出現幾秒後收起來，孩子憑記憶選；可按「再看一次」。' : '第一、二關的題目一直留在畫面上，孩子照著選。'),
        row('背景音樂', seg([[true, '開'], [false, '關']], settings.music, v => Sound.setMusic(v))),
        row('語音朗讀', seg([[true, '開'], [false, '關']], settings.voice, v => { settings.voice = v; if (!v) hush(); })),
        row('動畫與雪花', seg([[true, '開'], [false, '關']], settings.motion, v => { settings.motion = v; })),
        row('白色遮罩', seg([[true, '開'], [false, '關']], settings.mask, v => { settings.mask = v; }),
          '打開後，題目、選項和放答案的地方以外，都會蓋上一層白紗，減少分心。遊戲中也能按上方的「遮罩」按鈕隨時開關。'),
        row('遮罩濃度', seg([70, 80, 90, 95].map(n => [n, n + '%']), settings.maskLevel, v => { settings.maskLevel = v; }), '數字越大，背景越白。'),
        row('直接跳到', h('div', { class: 'jump' }, [1, 2, 3].map(n => h('button', { class: 'btn-wine', text: `第${CN[n]}關`,
          onclick: () => { m.remove(); Sound.unlock(); goFullscreen(); startStage(n); } }))), '方便單獨練習某一關。'));
    }
    draw();
  }

  function confirmHome() {
    const m = modal(h('div', { class: 'card' }, h('h2', { class: 'gold-text', text: '要回到封面嗎？' }), h('p', { text: '這一關要重新開始喔。' }),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn-wine', text: '繼續玩', onclick: () => m.remove() }), h('button', { class: 'btn-gold', text: '回到封面', onclick: renderCover }))));
  }
  // 遊戲中隨時開關白色遮罩
  function maskBtn() {
    const b = h('button', { class: 'icon-btn mask-btn', 'aria-label': '白色遮罩開關' });
    const draw = () => { b.textContent = settings.mask ? '遮罩：開' : '遮罩：關'; b.classList.toggle('on', !!settings.mask); b.setAttribute('aria-pressed', String(!!settings.mask)); };
    b.addEventListener('click', () => { settings.mask = !settings.mask; saveSettings(); draw(); });
    draw();
    return b;
  }
  function musicBtn() {
    const b = h('button', { class: 'icon-btn', 'aria-label': '背景音樂開關' });
    const draw = () => { b.innerHTML = settings.music ? ICON_SOUND : ICON_MUTE; b.classList.toggle('off', !settings.music); };
    b.addEventListener('click', () => { Sound.setMusic(!settings.music); draw(); });
    draw();
    return b;
  }

  /* ================= 關卡共用 ================= */
  function stageShell(n, title, total, barSay) { // barSay：提示文字顯示在上方標題列（第三關用，避免擋住樹）
    const dots = range(total).map(() => h('span', { class: 'dot', html: STAR }));
    const progText = h('span', { class: 'bar-name' });
    const nameEl = h('span', { class: 'bar-name', text: title });
    const scene = h('div', { class: 'scene' });
    const el = h('div', { class: `screen stage s${n}` },
      h('div', { class: 'topbar' },
        h('button', { class: 'icon-btn', 'aria-label': '回到封面', html: ICON_HOME, onclick: confirmHome }),
        h('div', { class: 'bar-title' }, h('span', { class: 'badge', text: `第${CN[n]}關` }), nameEl),
        h('div', { class: 'prog', 'aria-label': '進度' }, total ? dots : progText),
        maskBtn(), musicBtn()),
      scene);
    show(el);
    const sayEl = h('div', { class: 'say', 'aria-live': 'polite' });
    scene.append(sayEl);
    let sayT = 0;
    function say(text, opts) {
      opts = opts || {};
      if (barSay) {
        nameEl.textContent = text; nameEl.classList.add('msg'); nameEl.classList.toggle('hint', !!opts.hint);
        clearTimeout(sayT); sayT = setTimeout(() => { nameEl.textContent = title; nameEl.classList.remove('msg', 'hint'); }, opts.ms || 4000);
        if (opts.speak !== false) speak(text);
        return;
      }
      sayEl.textContent = text; sayEl.classList.toggle('hint', !!opts.hint); sayEl.classList.add('show');
      clearTimeout(sayT); sayT = setTimeout(() => sayEl.classList.remove('show'), opts.ms || 4000);
      if (opts.speak !== false) speak(text);
    }
    return { el, scene, say, prog: k => dots.forEach((d, i) => d.classList.toggle('on', i < k)), progText: t => { progText.textContent = t; } };
  }
  function intro(n, title, text, onGo) {
    const m = modal(h('div', { class: 'card' }, h('div', { class: 'stage-badge', text: `第${CN[n]}關` }), h('h2', { class: 'gold-text', text: title }),
      h('p', { text }), h('button', { class: 'btn-gold big pulse', text: '開始', onclick: () => { m.remove(); onGo(); } })));
    speak(`第${CN[n]}關，${title}。${text}`);
  }
  function stageDone(n, text, nextLabel, onNext) {
    Sound.correct();
    const m = modal(h('div', { class: 'card' },
      h('div', { class: 'stars' }, [1, 2, 3].map(i => h('span', { class: 'star' + (i <= n ? ' on' : ''), html: STAR }))),
      h('h2', { class: 'gold-text', text: `第${CN[n]}關完成！` }), h('p', { text }),
      h('button', { class: 'btn-gold big pulse', text: nextLabel, onclick: () => { m.remove(); onNext(); } })));
    speak(`第${CN[n]}關完成！${text}`);
  }
  function startStage(n) { [stage1, stage2, stage3][n - 1](); }

  function giftTray(onTap) {
    const btns = GIFTS.map((src, i) => h('button', { class: 'gift-btn', 'aria-label': GIFT_NAMES[i] }, h('img', { src, alt: '' })));
    btns.forEach((b, i) => b.addEventListener('click', tapGuard(() => onTap(i))));
    const el = h('div', { class: 'gift-tray' }, btns);
    return { el, btns, disable(v) { el.classList.toggle('disabled', v); } };
  }

  // 第一、二關共用：只看種類和數量，不管順序
  function makePicker(target, slots, tray, say, missText, onDone) {
    const need = [0, 0, 0, 0, 0], placed = [0, 0, 0, 0, 0];
    target.forEach(g => { need[g]++; });
    let filled = 0, wrong = 0, done = false;
    return {
      tap(g) {
        if (done) return;
        tray.btns.forEach(b => b.classList.remove('glow'));
        const btn = tray.btns[g];
        if (placed[g] < need[g]) {
          placed[g]++; wrong = 0;
          const slot = slots[filled++];
          Sound.correct();
          flyImg(GIFTS[g], btn, slot, () => { slot.classList.add('filled'); slot.replaceChildren(h('img', { src: GIFTS[g], alt: GIFT_NAMES[g] })); });
          if (filled === target.length) { done = true; later(700, onDone); }
        } else {
          shake(btn); wrong++;
          let msg = need[g] > 0 ? `${GIFT_NAMES[g]}已經放夠了喔` : missText;
          if (wrong >= 2) {
            const g2 = need.findIndex((c, i) => placed[i] < c);
            if (g2 >= 0) { tray.btns[g2].classList.add('glow'); msg += '，試試看發亮的禮物'; }
          }
          say(msg, { hint: true });
        }
      },
    };
  }

  /* ================= 第一關：搬禮物上雪橇 ================= */
  const SLEIGH_AR = 1000 / 484, GW = .135, GH = GW * SLEIGH_AR;
  const PILE = { // 雪橇上禮物堆的位置（禮物中心 x、底部 y，以雪橇圖的比例表示）
    2: [[.28, .72], [.405, .72]],
    3: [[.215, .72], [.34, .72], [.465, .72]],
    4: [[.215, .72], [.34, .72], [.465, .72], [.34, .50]],
    5: [[.215, .72], [.34, .72], [.465, .72], [.2775, .50], [.4025, .50]],
    6: [[.215, .72], [.34, .72], [.465, .72], [.2775, .50], [.4025, .50], [.34, .28]],
  };
  function sleighBox(gifts, n, slotMode) { // slotMode: none / show / hidden
    const pos = PILE[n];
    const place = (node, p) => Object.assign(node.style, { left: pct(p[0] - GW / 2), width: pct(GW), bottom: pct(1 - p[1]), height: pct(GH) });
    const giftLayer = h('div', { class: 'pile' }), slotLayer = h('div', { class: 'pile slots' + (slotMode === 'hidden' ? ' hidden' : '') });
    if (gifts) gifts.forEach((g, i) => { const s = h('div', { class: 'pgift' }, h('img', { src: GIFTS[g], alt: GIFT_NAMES[g] })); place(s, pos[i]); giftLayer.append(s); });
    const slots = [];
    if (slotMode !== 'none') for (let i = 0; i < n; i++) { const s = h('div', { class: 'pslot' }); place(s, pos[i]); slotLayer.append(s); slots.push(s); }
    const el = h('div', { class: 'sleigh-box' }, h('img', { class: 'sleigh-img', src: IMG + 'sleigh.webp', alt: '雪橇' }), h('div', { class: 'sleigh-veil', 'aria-hidden': 'true' }), giftLayer, slotLayer);
    return { el, slots, giftLayer, slotLayer };
  }
  function nightBg() {
    let s = '';
    for (let i = 0; i < 46; i++) s += `<circle cx="${rnd(1600)}" cy="${rnd(560)}" r="${(Math.random() * 1.8 + .6).toFixed(1)}" fill="#fff" opacity="${(Math.random() * .6 + .3).toFixed(2)}"/>`;
    const pine = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-7" y="-10" width="14" height="22" fill="#3b2414"/>` +
      '<path d="M0-150 L48-70 H22 L62 0 H-62 L-22-70 H-48Z" fill="#0d3b2c"/><path d="M0-150 L20-117 L6-121 L0-112 L-7-121 L-20-117Z" fill="#f4f8ff"/></g>';
    const svg = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" width="100%" height="100%" aria-hidden="true">
      <defs><linearGradient id="s1sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06142e"/><stop offset=".62" stop-color="#123a6e"/><stop offset="1" stop-color="#2a5d95"/></linearGradient>
      <radialGradient id="s1moon"><stop offset="0" stop-color="#fffbe6"/><stop offset=".5" stop-color="#fff2b3" stop-opacity=".7"/><stop offset="1" stop-color="#fff2b3" stop-opacity="0"/></radialGradient></defs>
      <rect width="1600" height="900" fill="url(#s1sky)"/>${s}
      <circle cx="1350" cy="140" r="170" fill="url(#s1moon)" opacity=".6"/><circle cx="1350" cy="140" r="58" fill="#fff8d6"/>
      <path d="M0 690 Q260 600 540 670 T1080 650 T1600 630 V900 H0Z" fill="#c8dbf2"/>
      ${pine(90, 700, .9)}${pine(190, 690, .7)}${pine(1240, 668, .75)}${pine(1340, 660, 1)}${pine(1480, 650, .8)}
      <path d="M0 770 Q320 700 660 765 T1280 745 T1600 735 V900 H0Z" fill="#eef5ff"/></svg>`;
    return h('div', { class: 's1-bg', html: svg });
  }

  function stage1() {
    const S = stageShell(1, '幫聖誕老公公搬禮物上雪橇', 5);
    Sound.play('carol');
    const lv = LEVELS[settings.level - 1], memory = settings.mode === 'memory';
    const area = h('div', { class: 's1-area' });
    S.scene.append(nightBg(), snowLayer(36), veil(), area);
    let round = 0, lastKey = '', target = null, picker = null, locked = true, q = null, a = null;
    const tray = giftTray(g => { if (!locked && picker) picker.tap(g); });
    const again = h('button', { class: 'btn-wine again', text: '再看一次', hidden: true, onclick: lookAgain });
    S.el.append(h('div', { class: 'tray' }, tray.el, memory ? again : null));
    tray.disable(true);
    const lock = v => { locked = v; tray.disable(v); };

    function layout() {
      const W = S.scene.clientWidth, H = S.scene.clientHeight;
      const boxes = area.querySelectorAll('.sleigh-box');
      let w = boxes.length === 2 ? (W - 16 - W * .02) / 2 : Math.min(W * .8, 1000);
      w = Math.min(w, (H - 20) * SLEIGH_AR);
      boxes.forEach(b => { b.style.width = w + 'px'; b.style.height = w / SLEIGH_AR + 'px'; });
    }
    layoutFn = layout;
    intro(1, '幫聖誕老公公搬禮物上雪橇', '小朋友，我們一起幫聖誕老公公將禮物搬上車', next);

    function next() {
      if (round >= 5) { finish(); return; }
      lock(true); again.hidden = true;
      target = genGifts(lv.s1, lv.s1dup, lastKey); lastKey = keyOf(target);
      area.replaceChildren();
      if (!memory) {
        q = sleighBox(target, target.length, 'none');
        a = sleighBox(null, target.length, 'show');
        q.el.append(h('span', { class: 'tagline', text: '題目' }));
        a.el.append(h('span', { class: 'tagline mine', text: '你的雪橇' }));
        area.append(q.el, a.el); layout();
        q.el.classList.add('enter'); a.el.classList.add('enter', 'delay');
        later(1500, () => { lock(false); S.say(round === 0 ? '看看「題目」雪橇上的禮物，選出一樣的搬上你的雪橇' : '下一台雪橇來了！'); });
        picker = makePicker(target, a.slots, tray, S.say, '題目雪橇上沒有這個喔，再看看', success);
      } else {
        q = sleighBox(target, target.length, 'hidden'); a = q;
        area.append(q.el); layout();
        q.el.classList.add('enter');
        S.say(round === 0 ? '記住雪橇上的禮物喔！' : '下一台雪橇來了，記住上面的禮物！', { ms: 3200 });
        later(1300 + viewMs(target.length), () => {
          q.giftLayer.classList.add('poof'); q.slotLayer.classList.remove('hidden');
          S.say('換你把禮物搬上雪橇！'); lock(false); again.hidden = false;
        });
        picker = makePicker(target, q.slots, tray, S.say, '雪橇上好像沒有這個喔，想一想，也可以按「再看一次」', success);
      }
    }
    function success() {
      lock(true); again.hidden = true;
      round++; S.prog(round);
      S.say(round < 5 ? '答對了！雪橇出發囉！' : '全部搬好了！');
      later(450, () => { a.el.classList.remove('enter'); a.el.classList.add('fly-away'); if (q !== a) q.el.classList.add('fade-out'); });
      later(2150, next);
    }
    function finish() {
      area.replaceChildren();
      S.scene.append(h('img', { class: 'santa-fly', src: IMG + 'santa-sleigh.webp', alt: '聖誕老公公坐著雪橇飛走' }));
      S.say('聖誕老公公坐上雪橇出發囉！');
      later(3500, () => stageDone(1, '太棒了！禮物都搬上雪橇了！', '下一關', () => startStage(2)));
    }
    function lookAgain() {
      if (locked) return;
      lock(true); again.disabled = true;
      const peek = sleighBox(target, target.length, 'none');
      const w = Math.min(window.innerWidth * .7, window.innerHeight * .55 * SLEIGH_AR);
      Object.assign(peek.el.style, { width: w + 'px', height: w / SLEIGH_AR + 'px' });
      const m = modal(h('div', { class: 'card peek' }, h('p', { text: '再看一次，記住喔！' }), peek.el));
      speak('再看一次，記住喔！');
      later(Math.max(2200, viewMs(target.length) * .6), () => { m.remove(); lock(false); again.disabled = false; });
    }
  }

  /* ================= 第二關：送禮物到小朋友家 ================= */
  const STOPS = [.0819, .2333, .4107, .5652, .7113, .8616]; // 路線圖 1～6 號圓圈的位置
  const STOP_Y = .891, FEET_Y = .836, ROUTE_AR = 1920 / 1067, SANTA_AR = 375 / 900;

  function stage2() {
    const S = stageShell(2, '送禮物到小朋友家', 6);
    Sound.play('deliver');
    const lv = LEVELS[settings.level - 1], memory = settings.mode === 'memory';
    const route = h('div', { class: 'route' }, h('img', { src: IMG + 'route.webp', alt: '送禮物的路線圖，地上有 1 到 6 號' }));
    const stars = STOPS.map(x => { const s = h('div', { class: 'stop-star', html: STAR }); s.style.left = pct(x + .048); s.style.top = pct(STOP_Y - .035); route.append(s); return s; });
    const santa = h('img', { class: 'santa', src: IMG + 'santa.webp', alt: '聖誕老公公' });
    const bubble = h('div', { class: 'bubble', 'aria-label': '聖誕老公公想送的禮物' });
    S.scene.append(route, veil(), santa, bubble);
    const bagSlots = h('div', { class: 'bag-slots' });
    const tray = giftTray(g => { if (!locked && picker) picker.tap(g); });
    const again = h('button', { class: 'btn-wine again', text: '再看一次', hidden: true, onclick: lookAgain });
    S.el.append(h('div', { class: 'tray' }, h('div', { class: 'bag' }, h('div', { class: 'bag-label', text: '要送的禮物' }), bagSlots), tray.el, memory ? again : null));
    tray.disable(true);
    let stop = 0, lastKey = '', target = null, picker = null, locked = true;
    const lock = v => { locked = v; tray.disable(v); };

    function layout() {
      // 下方選項的大小依螢幕寬度調整
      const n = target ? target.length : 1;
      const btnMax = clamp(window.innerHeight * .14, 50, 96);
      const fixed = 64 + 30 + (n - 1) * 6 + 4 * 12 + (memory ? 130 : 0) + 3 * 18 + 30;
      S.el.style.setProperty('--btn', clamp((S.el.clientWidth - fixed) / (5 + .78 * n), 40, btnMax) + 'px');
      // 路線圖貼齊畫面寬度、靠下對齊
      const W = S.scene.clientWidth, H = S.scene.clientHeight;
      const rh = W / ROUTE_AR, top = H - rh;
      Object.assign(route.style, { width: W + 'px', height: rh + 'px', top: top + 'px' });
      const feet = top + FEET_Y * rh;
      const sh = Math.max(60, Math.min(feet - 10, rh * .6)), sw = sh * SANTA_AR;
      const cx = STOPS[stop] * W;
      Object.assign(santa.style, { height: sh + 'px', width: sw + 'px', left: cx - sw / 2 + 'px', top: feet - sh + 'px' });
      const gs = clamp(sh * .3, 34, 100);
      const bw = n * gs * 1.06 + gs * 1.1, bh = gs * 1.6;
      const right = STOPS[stop] < .62;
      const bl = clamp(right ? cx + sw * .3 : cx - sw * .3 - bw, 6, W - bw - 6);
      const bt = clamp(feet - sh - bh * .2, H > 320 ? 56 : 46, H - bh - 6); // 留空間給上方的提示文字
      Object.assign(bubble.style, { left: bl + 'px', top: bt + 'px', width: bw + 'px', height: bh + 'px' });
      bubble.style.setProperty('--gs', gs + 'px');
      bubble.classList.toggle('left', !right);
    }
    layoutFn = layout;
    santa.style.transition = 'none'; layout(); void santa.offsetWidth; santa.style.transition = '';
    intro(2, '送禮物到小朋友家', '聖誕老公公想送小朋友喜歡的禮物，我們幫他選出來吧！', startStop);

    function startStop() {
      lock(true); again.hidden = true;
      target = genGifts(lv.s2, lv.s2dup, lastKey); lastKey = keyOf(target);
      bubble.classList.remove('thinking', 'show');
      bubble.replaceChildren(...target.map(g => h('img', { src: GIFTS[g], alt: GIFT_NAMES[g] })), h('span', { class: 'dots', text: '…' }));
      const slots = target.map(() => h('div', { class: 'bag-slot' }));
      bagSlots.replaceChildren(...slots);
      layout();
      requestAnimationFrame(() => bubble.classList.add('show'));
      picker = makePicker(target, slots, tray, S.say, memory ? '好像不是這個喔，想一想，也可以按「再看一次」' : '聖誕老公公想的不是這個喔，再看看', delivered);
      if (!memory) {
        S.say(stop === 0 ? '看看聖誕老公公想送什麼禮物，在下面選出一樣的' : `來到第 ${stop + 1} 位小朋友家了！`);
        later(500, () => lock(false));
      } else {
        S.say(stop === 0 ? '記住聖誕老公公想送的禮物喔！' : `第 ${stop + 1} 位小朋友家到了，記住要送的禮物！`, { ms: 3200 });
        later(600 + viewMs(target.length), () => { bubble.classList.add('thinking'); S.say('聖誕老公公想好了，換你選禮物！'); lock(false); again.hidden = false; });
      }
    }
    function delivered() {
      lock(true); again.hidden = true;
      stars[stop].classList.add('on'); S.prog(stop + 1);
      S.say(`送到第 ${stop + 1} 位小朋友家了！`);
      later(1400, () => {
        bubble.classList.remove('show');
        stop++;
        if (stop >= 6) { later(500, () => stageDone(2, '禮物都送到小朋友家了！', '下一關', () => startStage(3))); return; }
        bagSlots.replaceChildren();
        santa.classList.add('walking'); layout();
        later(1650, () => { santa.classList.remove('walking'); startStop(); });
      });
    }
    function lookAgain() {
      if (locked) return;
      lock(true); again.disabled = true;
      bubble.classList.remove('thinking'); speak('再看一次，記住喔！');
      later(Math.max(2000, viewMs(target.length) * .6), () => { bubble.classList.add('thinking'); lock(false); again.disabled = false; });
    }
  }

  /* ================= 第三關：布置聖誕樹 ================= */
  const TREE_AR = 720 / 1060;
  const TAG_Y = [.0991, .1623, .2321, .3189, .4189, .5245, .6302, .7415]; // 樹上 1～8 號數字牌的高度
  const OFF = [.058, .086, .114, .142, .174, .208, .236, .264];           // 每一層左右掛勾離中間多遠
  const ORN_W = .095, ORN_H = ORN_W * 1.15 * TREE_AR;
  const SPOTS = [[.115, .985], [.258, .955], [.745, .955], [.888, .985]]; // 樹下 4 個禮物位置
  const SPOT_W = .15, SPOT_H = SPOT_W * .9 * TREE_AR;
  const SPOT_NAMES = ['最左邊', '左邊', '右邊', '最右邊'];
  const SPOT_TPL = { 1: [[1], [2]], 2: [[1, 2], [0, 3]], 3: [[0, 1, 2], [1, 2, 3]], 4: [[0, 1, 2, 3]] };
  // 預先設計好的美感排法：[第幾層, 左 L / 右 R]，每次隨機選一種，也可能左右對調
  const TREE_TPL = [
    [[[2, 'L'], [5, 'R'], [7, 'L']], [[3, 'R'], [5, 'L'], [8, 'R']], [[2, 'R'], [4, 'L'], [7, 'R']], [[1, 'L'], [4, 'R'], [7, 'L']]],
    [[[2, 'L'], [4, 'R'], [6, 'L'], [8, 'R']], [[1, 'R'], [3, 'L'], [5, 'R'], [7, 'L']], [[3, 'L'], [3, 'R'], [6, 'L'], [6, 'R']], [[2, 'R'], [5, 'L'], [5, 'R'], [8, 'L']]],
    [[[2, 'L'], [2, 'R'], [5, 'L'], [5, 'R'], [8, 'L'], [8, 'R']], [[1, 'L'], [3, 'L'], [3, 'R'], [5, 'R'], [7, 'L'], [7, 'R']],
      [[2, 'R'], [4, 'L'], [4, 'R'], [6, 'L'], [7, 'R'], [8, 'L']], [[3, 'L'], [3, 'R'], [5, 'L'], [6, 'R'], [8, 'L'], [8, 'R']]],
    [[[2, 'L'], [2, 'R'], [4, 'L'], [4, 'R'], [6, 'L'], [6, 'R'], [8, 'L'], [8, 'R']], [[1, 'L'], [1, 'R'], [3, 'L'], [3, 'R'], [5, 'L'], [5, 'R'], [7, 'L'], [7, 'R']],
      [[2, 'L'], [3, 'R'], [4, 'L'], [5, 'R'], [6, 'L'], [6, 'R'], [8, 'L'], [8, 'R']], [[1, 'R'], [3, 'L'], [3, 'R'], [4, 'L'], [6, 'L'], [6, 'R'], [7, 'R'], [8, 'L']]],
    [[[1, 'L'], [2, 'R'], [3, 'L'], [3, 'R'], [5, 'L'], [5, 'R'], [6, 'R'], [7, 'L'], [8, 'L'], [8, 'R']],
      [[2, 'L'], [2, 'R'], [3, 'L'], [4, 'R'], [5, 'L'], [5, 'R'], [6, 'L'], [7, 'R'], [8, 'L'], [8, 'R']],
      [[1, 'R'], [2, 'L'], [3, 'R'], [4, 'L'], [4, 'R'], [5, 'L'], [6, 'R'], [7, 'L'], [7, 'R'], [8, 'L']],
      [[2, 'L'], [2, 'R'], [4, 'L'], [4, 'R'], [5, 'R'], [6, 'L'], [6, 'R'], [7, 'L'], [8, 'L'], [8, 'R']]],
  ];
  const LIGHTS = (() => { // 完成後樹上的小燈（固定位置）
    let s = 7; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const HW = [.076, .139, .204, .257, .3125, .368, .417, .454], out = [];
    for (let l = 0; l < 8; l++) for (let i = 0; i < 2 + Math.floor(l / 2); i++) {
      out.push([.5 + (i % 2 ? 1 : -1) * (.04 + r() * .8 * HW[l]), TAG_Y[l] + (r() - .3) * .05, (r() * 2.4).toFixed(2)]);
    }
    return out;
  })();
  const slotXY = (l, side) => [.5 + (side === 'L' ? -1 : 1) * OFF[l], TAG_Y[l] + .012];
  function keyInfo(k) {
    if (k[0] === 'o') { const l = +k[1], side = k[2]; return { kind: 'orn', name: `第 ${l + 1} 層${side === 'L' ? '左' : '右'}邊` }; }
    return { kind: 'gift', name: `樹下${SPOT_NAMES[+k[1]]}` };
  }
  function genTree(level) {
    const lv = LEVELS[level - 1], mirror = Math.random() < .5, model = {};
    const orns = shuffle(range(10)).slice(0, lv.orn);
    pick(TREE_TPL[level - 1]).forEach(([layer, side], i) => {
      const s = mirror ? (side === 'L' ? 'R' : 'L') : side;
      model[`o${layer - 1}${s}`] = { kind: 'orn', id: orns[i] };
    });
    const gifts = shuffle(range(5)).slice(0, lv.gifts);
    pick(SPOT_TPL[lv.gifts]).forEach((s, i) => { model['g' + s] = { kind: 'gift', id: gifts[i] }; });
    return model;
  }
  function itemNode(k, item, isNew) {
    if (item.kind === 'orn') {
      const [x, y] = slotXY(+k[1], k[2]);
      const n = h('div', { class: 't-orn' + (isNew ? ' new' : ''), 'data-key': k }, h('img', { src: ORNS[item.id], alt: ORN_NAMES[item.id] }));
      Object.assign(n.style, { left: pct(x - ORN_W / 2), width: pct(ORN_W), top: pct(y - ORN_H / 2), height: pct(ORN_H) });
      return n;
    }
    const s = +k[1], [x, b] = SPOTS[s];
    const n = h('div', { class: 't-gift' + (isNew ? ' new' : ''), 'data-key': k }, h('img', { src: GIFTS[item.id], alt: GIFT_NAMES[item.id] }));
    Object.assign(n.style, { left: pct(x - SPOT_W / 2), width: pct(SPOT_W), bottom: pct(1 - b), height: pct(SPOT_H), zIndex: s === 0 || s === 3 ? 4 : 3 });
    return n;
  }
  // 第三關的白色遮罩：照樹的形狀挖空，只把房間（窗戶、壁爐、地板）遮淡
  const TREE_HOLE = 'M361 12 L384 30 L387 42 L392 54 L395 66 L403 78 L411 90 L421 102 L430 114 L443 126 L444 138 L444 150 L456 162 L473 174 L482 186 L482 198 L482 210 L468 222 L485 234 L493 246 L515 258 L520 270 L520 282 L520 294 L499 306 L506 318 L529 330 L531 342 L554 354 L556 366 L556 378 L556 390 L523 402 L541 414 L557 426 L562 438 L576 450 L598 462 L598 474 L598 486 L598 498 L570 510 L573 522 L587 534 L601 546 L615 558 L633 570 L633 582 L633 594 L632 606 L600 618 L609 630 L611 642 L627 654 L672 666 L674 678 L674 690 L674 702 L647 714 L634 726 L626 738 L649 750 L649 762 L673 774 L691 786 L691 798 L691 810 L691 822 L662 834 L611 846 L611 858 L591 872 L138 872 L118 858 L114 846 L66 834 L27 822 L25 810 L25 798 L25 786 L36 774 L50 762 L62 750 L74 738 L67 726 L47 714 L43 702 L43 690 L43 678 L62 666 L79 654 L95 642 L115 630 L123 618 L90 606 L87 594 L87 582 L87 570 L98 558 L115 546 L130 534 L145 522 L156 510 L124 498 L124 486 L124 474 L124 462 L145 450 L165 438 L168 426 L185 414 L188 402 L164 390 L164 378 L164 366 L169 354 L199 342 L199 330 L219 318 L227 306 L204 294 L204 282 L204 270 L204 258 L234 246 L238 234 L259 222 L240 210 L240 198 L240 186 L251 174 L278 162 L281 150 L281 138 L284 126 L298 114 L307 102 L315 90 L323 78 L331 66 L334 54 L338 42 L342 30Z';
  const POT_HOLE = 'M322 830 L400 830 L404 872 L482 876 L470 950 L462 1048 L258 1048 L250 950 L240 876 L318 872Z';
  let veilId = 0;
  function treeVeil() {
    const id = 'tv' + (++veilId);
    return h('div', { class: 'veil tree-veil', 'aria-hidden': 'true', html:
      `<svg viewBox="0 0 720 1060" preserveAspectRatio="none" width="100%" height="100%"><defs>` +
      `<filter id="${id}b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7"/></filter>` +
      `<mask id="${id}m" maskUnits="userSpaceOnUse" x="-40" y="-40" width="800" height="1140"><rect x="-40" y="-40" width="800" height="1140" fill="#fff"/>` +
      `<g filter="url(#${id}b)"><path d="${TREE_HOLE}"/><path d="${POT_HOLE}"/></g></mask></defs>` +
      `<rect class="veil-fill" x="-40" y="-40" width="800" height="1140" fill="#fff" mask="url(#${id}m)"/></svg>` });
  }
  function treeBox(model, blank) {
    const el = h('div', { class: 'tree-box' }, h('img', { class: 'tree-img', src: IMG + 'tree.webp', alt: blank ? '還沒布置的聖誕樹' : '布置好的聖誕樹（題目）' }), treeVeil(),
      h('span', { class: 'tree-tag' + (blank ? ' mine' : ''), text: blank ? '你的聖誕樹' : '照這棵樹布置' }));
    const nodes = {};
    if (!blank) { for (const k in model) { const n = itemNode(k, model[k], false); el.append(n); nodes[k] = { item: n }; } return { el, nodes }; }
    el.append(h('div', { class: 'lights' }, LIGHTS.map(([x, y, d]) => { const i = h('i'); Object.assign(i.style, { left: pct(x), top: pct(y), animationDelay: d + 's' }); return i; })));
    for (let l = 0; l < 8; l++) for (const side of ['L', 'R']) {
      const k = `o${l}${side}`, [x, y] = slotXY(l, side);
      const top = l === 0 ? .035 : (TAG_Y[l - 1] + TAG_Y[l]) / 2 + .006, bot = l === 7 ? .80 : (TAG_Y[l] + TAG_Y[l + 1]) / 2 + .006;
      const x0 = side === 'L' ? x - .095 : .522, x1 = side === 'L' ? .478 : x + .095;
      const hook = h('div', { class: 'hook' });
      Object.assign(hook.style, { left: pct(x), top: pct(y), width: pct(ORN_W * .62), height: pct(ORN_W * .62 * TREE_AR) });
      const zone = h('button', { class: 'zone', 'aria-label': keyInfo(k).name, 'data-key': k });
      Object.assign(zone.style, { left: pct(x0), width: pct(x1 - x0), top: pct(top), height: pct(bot - top) });
      el.append(hook, zone); nodes[k] = { hook, zone };
    }
    for (let s = 0; s < 4; s++) {
      const k = 'g' + s, [x, b] = SPOTS[s];
      const zone = h('button', { class: 'zone spot', 'aria-label': keyInfo(k).name, 'data-key': k });
      Object.assign(zone.style, { left: pct(x - SPOT_W / 2), width: pct(SPOT_W), bottom: pct(1 - b), height: pct(SPOT_H), zIndex: s === 0 || s === 3 ? 5 : 4 });
      el.append(zone); nodes[k] = { zone };
    }
    el.append(h('div', { class: 'tree-star', html: STAR }));
    return { el, nodes };
  }

  function stage3() {
    const S = stageShell(3, '布置聖誕樹', 0, true);
    Sound.play('tree');
    const model = genTree(settings.level), keys = Object.keys(model);
    const left = treeBox(model, false), right = treeBox(model, true);
    const items = [...range(10).map(i => ({ kind: 'orn', id: i })), ...range(5).map(i => ({ kind: 'gift', id: i }))];
    const srcOf = it => (it.kind === 'orn' ? ORNS : GIFTS)[it.id];
    const nameOf = it => (it.kind === 'orn' ? ORN_NAMES : GIFT_NAMES)[it.id];
    const btns = items.map(it => h('button', { class: 'item-btn', 'aria-label': nameOf(it) }, h('img', { src: srcOf(it), alt: '' })));
    const body = h('div', { class: 's3-body' }, h('div', { class: 'trees' }, left.el, right.el),
      h('div', { class: 'tray3' }, btns.slice(0, 10), h('div', { class: 'sep' }), btns.slice(10)));
    S.scene.append(veil(), body);
    const filled = new Set();
    let selItem = -1, selKey = null, wrong = 0, locked = true, suppressClick = false;
    const keyOfItem = i => keys.find(k => model[k].kind === items[i].kind && model[k].id === items[i].id);
    const zones = () => Object.values(right.nodes).map(n => n.zone);
    const updateProg = () => S.progText(`${filled.size} / ${keys.length}`);
    updateProg();

    function layout() {
      const W = S.scene.clientWidth, H = S.scene.clientHeight, pad = 12, gap = 14, g = 8;
      // 方案 A：選項在下方
      let btnA = Math.min(84, (W - pad * 2 - g * 2 - 16 * g) / 15), rowsA = 1;
      if (btnA < 46) { rowsA = 2; btnA = Math.min(80, (W - pad * 2 - g * 2 - 11 * g) / 10); }
      const trayHA = rowsA * btnA + (rowsA === 2 ? 2 + g * 2 : 0) + g * 2 + 4;
      let thA = H - pad * 2 - trayHA - gap, twA = thA * TREE_AR;
      if (twA * 2 + gap > W - pad * 2) { twA = (W - pad * 2 - gap) / 2; thA = twA / TREE_AR; }
      // 方案 B：選項在右邊（試 3～5 欄，選樹最大、按鈕最大的）
      let thB = 0, twB = 0, btnB = 0, colsB = 3;
      for (const c of [3, 4, 5]) {
        const rows = Math.ceil(10 / c) + Math.ceil(5 / c);
        const bt = Math.min(84, (H - pad * 2 - g * 2 - rows * g - 2) / rows);
        const trayW = c * bt + (c + 1) * g + 4;
        let th = H - pad * 2, tw = th * TREE_AR;
        if (tw * 2 + gap * 2 + trayW > W - pad * 2) { tw = (W - pad * 2 - gap * 2 - trayW) / 2; th = tw / TREE_AR; }
        if (th > thB + 1 || (Math.abs(th - thB) <= 1 && bt > btnB)) { thB = th; twB = tw; btnB = bt; colsB = c; }
      }
      body.style.setProperty('--cols', colsB);
      const useB = thB >= thA;
      body.classList.toggle('tray-side', useB); body.classList.toggle('tray-bottom', !useB); body.classList.toggle('two-rows', !useB && rowsA === 2);
      const tw = useB ? twB : twA, th = useB ? thB : thA;
      [left.el, right.el].forEach(t => { t.style.width = tw + 'px'; t.style.height = th + 'px'; });
      body.style.setProperty('--btn', (useB ? btnB : btnA) + 'px'); body.style.setProperty('--gap', g + 'px');
    }
    layoutFn = layout; layout();
    intro(3, '布置聖誕樹', '小朋友，看看左邊的聖誕樹，把右邊的樹布置得一模一樣吧！', () => {
      locked = false; S.say('先點一個掛飾或禮物，再點右邊樹上的位置', { ms: 5000 });
    });

    function clearGlow() { body.querySelectorAll('.glow').forEach(e => e.classList.remove('glow')); }
    function selectItem(i) { selItem = i; btns.forEach((b, j) => b.classList.toggle('sel', j === i)); right.el.classList.toggle('picking', i >= 0); }
    function selectZone(k) { selKey = k; zones().forEach(z => z.classList.toggle('sel', z.dataset.key === k)); }
    function tapItem(i) {
      if (locked || suppressClick) return;
      const k = keyOfItem(i);
      if (k && filled.has(k)) { shake(btns[i]); S.say('這個已經放好了喔', { hint: true }); return; }
      if (selKey) { attempt(i, selKey); return; }
      selectItem(i);
    }
    function tapZone(k) {
      if (locked || filled.has(k)) return;
      if (selItem >= 0) { attempt(selItem, k); return; }
      selectZone(selKey === k ? null : k);
    }
    function attempt(i, k) {
      const it = items[i], info = keyInfo(k), want = model[k], node = right.nodes[k];
      clearGlow();
      if (want && want.kind === it.kind && want.id === it.id) {
        filled.add(k); wrong = 0;
        node.zone.classList.add('done'); node.zone.classList.remove('sel', 'over');
        Sound.correct();
        flyImg(srcOf(it), btns[i], node.hook || node.zone, () => { if (node.hook) node.hook.hidden = true; right.el.append(itemNode(k, it, true)); });
        btns[i].classList.add('used');
        selectItem(-1); selectZone(null); updateProg();
        if (filled.size === keys.length) celebrate();
        return;
      }
      wrong++;
      shake(btns[i]); shake(node.zone);
      const ik = keyOfItem(i);
      let msg;
      if (it.kind === 'orn' && info.kind === 'gift') msg = '掛飾要掛在樹上喔';
      else if (it.kind === 'gift' && info.kind === 'orn') msg = '禮物要放在樹下喔';
      else if (!ik) msg = it.kind === 'orn' ? '左邊的樹上沒有這個掛飾喔，再看看' : '左邊的樹下沒有這個禮物喔，再看看';
      else if (!want) msg = info.kind === 'orn' ? `${info.name}不用掛喔，看看左邊的樹` : `${info.name}不用放禮物喔`;
      else msg = info.kind === 'orn' ? `${info.name}要掛的不是這個喔，看看左邊的樹` : `${info.name}要放的不是這個禮物喔`;
      selectZone(null); selectItem(-1);
      if (wrong >= 2) { // 提示：同時讓「選項」「左邊的樹」「右邊的位置」發亮
        let k2 = ik && !filled.has(ik) ? ik : keys.find(kk => !filled.has(kk));
        const it2 = model[k2], i2 = items.findIndex(x => x.kind === it2.kind && x.id === it2.id);
        btns[i2].classList.add('glow');
        const rn = right.nodes[k2]; (rn.hook || rn.zone).classList.add('glow');
        left.nodes[k2].item.classList.add('glow');
        msg += `。看看發亮的${it2.kind === 'orn' ? '掛飾' : '禮物'}，${it2.kind === 'orn' ? '掛在' : '放在'}${keyInfo(k2).name}`;
      }
      S.say(msg, { hint: true, ms: 5000 });
    }
    function celebrate() {
      locked = true; selectItem(-1); selectZone(null); clearGlow();
      right.el.classList.add('lit');
      S.say('聖誕樹布置好了！好漂亮！');
      later(3000, () => stageDone(3, '聖誕樹布置得好漂亮！', '看看結果', renderEnding));
    }

    // 點選
    btns.forEach((b, i) => {
      b.addEventListener('click', () => tapItem(i));
      b.addEventListener('pointerdown', e => startDrag(e, i));
    });
    zones().forEach(z => z.addEventListener('click', () => tapZone(z.dataset.key)));

    // 拖曳
    function zoneAt(x, y) {
      for (const el of document.elementsFromPoint(x, y)) if (el.classList && el.classList.contains('zone') && !el.classList.contains('done') && right.el.contains(el)) return el;
      return null;
    }
    function startDrag(e, i) {
      if (locked || (e.button !== undefined && e.button > 0)) return;
      const k = keyOfItem(i);
      if (k && filled.has(k)) return;
      const b = btns[i], sx = e.clientX, sy = e.clientY, pid = e.pointerId;
      let ghost = null, over = null;
      try { b.setPointerCapture(pid); } catch (er) {}
      const move = ev => {
        if (ev.pointerId !== pid) return;
        if (!ghost) {
          if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 12) return;
          const r = b.getBoundingClientRect();
          ghost = h('div', { class: 'drag-ghost' }, h('img', { src: srcOf(items[i]), alt: '' }));
          Object.assign(ghost.style, { width: r.width + 'px', height: r.height + 'px' });
          document.body.append(ghost); selectZone(null); selectItem(i);
        }
        ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
        const z = zoneAt(ev.clientX, ev.clientY);
        if (z !== over) { if (over) over.classList.remove('over'); over = z; if (over) over.classList.add('over'); }
      };
      const up = ev => {
        if (ev.pointerId !== pid) return;
        b.removeEventListener('pointermove', move); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up);
        if (!ghost) return;
        ghost.remove(); if (over) over.classList.remove('over');
        suppressClick = true; setTimeout(() => { suppressClick = false; }, 80);
        const z = ev.type === 'pointerup' ? zoneAt(ev.clientX, ev.clientY) : null;
        if (z && !locked) attempt(i, z.dataset.key);
      };
      b.addEventListener('pointermove', move); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    }
  }

  /* ================= 結尾 ================= */
  function renderEnding() {
    const text = '聖誕禮物都準備好了，聖誕快樂！';
    show(h('div', { class: 'screen cover ending' },
      h('div', { class: 'cover-bg' }), snowLayer(80, true), h('div', { class: 'cover-vignette' }),
      h('div', { class: 'cover-inner' }, h('div', { class: 'cover-frame', role: 'img', 'aria-label': '遊戲封面：聖誕樹與禮物' }),
        h('div', { class: 'cover-panel' },
          h('div', { class: 'stars' }, [1, 2, 3].map(() => h('span', { class: 'star on', html: STAR }))),
          h('h1', { class: 'title gold-text', text: '太棒了！' }), h('div', { class: 'flourish' }),
          h('p', { class: 'narration', text }),
          h('div', { class: 'btn-row' },
            h('button', { class: 'btn-gold big', text: '再玩一次', onclick: () => startStage(1) }),
            h('button', { class: 'btn-wine', text: '回到封面', onclick: renderCover }))))));
    Sound.play('carol');
    speak('太棒了！' + text);
  }

  /* ================= 開始 ================= */
  const keep = [];
  function preload() {
    const list = [...GIFTS, ...ORNS, ...['sleigh.webp', 'santa-sleigh.webp', 'santa.webp', 'route.webp', 'tree.webp', 'cover.webp'].map(f => IMG + f)];
    const fill = document.getElementById('load-fill');
    let n = 0;
    return Promise.all(list.map(src => new Promise(res => {
      const im = new Image();
      im.onload = im.onerror = () => { n++; if (fill) fill.style.width = (n / list.length * 100) + '%'; res(); };
      im.src = src; keep.push(im);
    }))).then(() => new Promise(r => setTimeout(r, 200)));
  }
  document.body.insertAdjacentHTML('afterbegin', DEFS);
  applyPrefs();
  Sound.init();
  preload().then(renderCover);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || /[?&]sw\b/.test(location.search))) { // 本機測試時加 ?sw 才啟用
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
  }
})();
