/* Umbra web layer - PolyForm Noncommercial License 1.0.0, see LICENSE.md and NOTICE.md.
   Customisation panel for the web client: falling pictures from your gallery, tint, accent colour, side decoration. */
(function () {
  'use strict';
  var KEY = 'umbra_web_cfg_v1';
  var UMBI = 'data:image/png;base64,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'; /* Umbi, the Umbra mascot */
  var MAXPICS = 12;
  var DEF = {
    on: false, mode: 'poppies', pics: [], sel: [], count: 28, size: 34, speed: 50, sway: 40, spin: 40, opacity: 90,
    blur: 0, amoled: false, msn: false, noSep: false, nameSat: 100, antiCaps: false, tidy: false, smartPunct: false,
    stripZW: false, autoCap: false, spaceComma: false, repeatPunct: false, autoSign: false, autoSignText: '',
    tint: 0, tintColor: '#ff7eb6', accent: '', edgeOn: false, edgeSize: 90, edgeOpacity: 55, edgePic: -1, fps60: true
  };
  var cfg = load();
  function load() {
    var stored = null;
    try { stored = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* storage blocked */ }
    return Object.assign({}, DEF, stored || readCookie() || {});
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { toast('Не хватило места в браузере, удали пару картинок'); }
    mirrorCookie();
  }
  /* Small copy of the look settings (never pictures or Telegram data) in a long-lived cookie, as a second place to keep them. */
  function mirrorCookie() {
    try {
      var c = Object.assign({}, cfg); delete c.pics; delete c.sel;
      document.cookie = 'umbra_cfg=' + encodeURIComponent(JSON.stringify(c)) + ';max-age=31536000;path=/;SameSite=Lax' + (location.protocol === 'https:' ? ';Secure' : '');
    } catch (e) { /* cookies blocked */ }
  }
  function readCookie() {
    try {
      var m = /(?:^|; )umbra_cfg=([^;]*)/.exec(document.cookie);
      return m ? JSON.parse(decodeURIComponent(m[1])) : null;
    } catch (e) { return null; }
  }

  /* ---------- built-in sprites ---------- */
  function sprite(draw, s) {
    var c = document.createElement('canvas'); c.width = c.height = s;
    draw(c.getContext('2d'), s); return c;
  }
  var SPR = {
    poppies: function () {
      return sprite(function (g, s) {
        g.translate(s / 2, s / 2);
        for (var i = 0; i < 5; i++) {
          g.save(); g.rotate(i * Math.PI * 2 / 5);
          var gr = g.createRadialGradient(0, -s * .2, 1, 0, -s * .2, s * .3);
          gr.addColorStop(0, '#ffd1e6'); gr.addColorStop(1, '#f0488f');
          g.fillStyle = gr; g.beginPath(); g.ellipse(0, -s * .22, s * .17, s * .26, 0, 0, 7); g.fill(); g.restore();
        }
        g.fillStyle = '#3a1226'; g.beginPath(); g.arc(0, 0, s * .09, 0, 7); g.fill();
        g.fillStyle = '#ffe28a';
        for (var j = 0; j < 8; j++) { g.beginPath(); g.arc(Math.cos(j) * s * .14, Math.sin(j) * s * .14, s * .02, 0, 7); g.fill(); }
      }, 96);
    },
    snow: function () {
      return sprite(function (g, s) {
        var gr = g.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s / 2);
        gr.addColorStop(0, '#fff'); gr.addColorStop(.5, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(0, 0, s, s);
      }, 48);
    },
    rain: function () {
      return sprite(function (g, s) {
        g.strokeStyle = 'rgba(150,200,255,.9)'; g.lineWidth = 3; g.lineCap = 'round';
        g.beginPath(); g.moveTo(s * .6, s * .1); g.lineTo(s * .4, s * .9); g.stroke();
      }, 48);
    },
    bubbles: function () {
      return sprite(function (g, s) {
        var gr = g.createRadialGradient(s * .38, s * .35, 1, s / 2, s / 2, s / 2);
        gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.3, 'rgba(180,220,255,.25)'); gr.addColorStop(1, 'rgba(120,180,255,.5)');
        g.fillStyle = gr; g.beginPath(); g.arc(s / 2, s / 2, s * .46, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.stroke();
      }, 64);
    },
    hearts: function () {
      return sprite(function (g, s) {
        g.fillStyle = '#ff4d8d'; g.beginPath(); var t = s * .3;
        g.moveTo(s / 2, s * .85); g.bezierCurveTo(s * .05, s * .55, s * .1, t * .5, s / 2, t);
        g.bezierCurveTo(s * .9, t * .5, s * .95, s * .55, s / 2, s * .85); g.fill();
      }, 64);
    },
    stars: function () {
      return sprite(function (g, s) {
        g.fillStyle = '#ffe27a'; g.beginPath();
        for (var i = 0; i < 10; i++) { var r = i % 2 ? s * .2 : s * .46, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(s / 2 + Math.cos(a) * r, s / 2 + Math.sin(a) * r); }
        g.closePath(); g.fill();
      }, 64);
    },
    leaves: function () {
      return sprite(function (g, s) {
        g.translate(s / 2, s / 2); g.rotate(-.4);
        var gr = g.createLinearGradient(-s * .3, -s * .3, s * .3, s * .3);
        gr.addColorStop(0, '#ffae42'); gr.addColorStop(1, '#d94f1c');
        g.fillStyle = gr; g.beginPath();
        g.moveTo(0, -s * .42); g.quadraticCurveTo(s * .34, -s * .05, 0, s * .42);
        g.quadraticCurveTo(-s * .34, -s * .05, 0, -s * .42); g.fill();
        g.strokeStyle = '#7a2c0e'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -s * .32); g.lineTo(0, s * .46); g.stroke();
      }, 64);
    },
    fireflies: function () {
      return sprite(function (g, s) {
        var gr = g.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s / 2);
        gr.addColorStop(0, '#fffce0'); gr.addColorStop(.35, 'rgba(210,255,100,.8)'); gr.addColorStop(1, 'rgba(180,255,80,0)');
        g.fillStyle = gr; g.fillRect(0, 0, s, s);
      }, 48);
    },
    petals: function () {
      return sprite(function (g, s) {
        g.translate(s / 2, s / 2); g.rotate(.5);
        var gr = g.createRadialGradient(0, -s * .1, 2, 0, 0, s * .42);
        gr.addColorStop(0, '#fff0f6'); gr.addColorStop(1, '#ff85b3');
        g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, s * .22, s * .38, 0, 0, 7); g.fill();
      }, 64);
    },
    matrix: function () {
      return sprite(function (g, s) {
        g.fillStyle = '#00ff66'; g.font = 'bold ' + Math.round(s * .52) + 'px monospace';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.shadowColor = '#00ff66'; g.shadowBlur = 6;
        g.fillText('01', s / 2, s / 2);
      }, 56);
    }
  };
  var MODES = [['poppies', 'Маки'], ['petals', 'Лепестки'], ['snow', 'Снег'], ['rain', 'Дождь'], ['lightning', 'Молния'], ['bubbles', 'Пузыри'], ['leaves', 'Листья'], ['fireflies', 'Светлячки'], ['matrix', 'Матрица'], ['umbi', 'Умби'], ['hearts', 'Сердечки'], ['stars', 'Звёзды'], ['custom', 'Мои картинки']];
  var builtin = {};
  function builtinSprite(m) { return builtin[m] || (builtin[m] = SPR[m]()); }

  var imgCache = {};
  function picImage(i, cb) {
    var src = cfg.pics[i]; if (!src) return null;
    var im = imgCache[src];
    if (!im) { im = new Image(); im.src = src; imgCache[src] = im; }
    return im.complete && im.naturalWidth ? im : null;
  }
  function currentSprites() {
    if (cfg.mode === 'lightning') return [builtinSprite('rain')];
    if (cfg.mode === 'umbi') { var u = imgCache[UMBI] || (imgCache[UMBI] = Object.assign(new Image(), { src: UMBI })); return u.complete && u.naturalWidth ? [u] : [builtinSprite('poppies')]; }
    if (cfg.mode !== 'custom') return [builtinSprite(cfg.mode)];
    var out = [], sel = cfg.sel.length ? cfg.sel : cfg.pics.map(function (_, i) { return i; });
    sel.forEach(function (i) { var im = picImage(i); if (im) out.push(im); });
    return out.length ? out : [builtinSprite('poppies')];
  }

  /* ---------- falling layer ---------- */
  var cv, ctx, items = [], raf = 0, last = 0;
  function ensureCanvas() {
    if (cv) return;
    cv = document.createElement('canvas');
    cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:99990';
    document.body.appendChild(cv); ctx = cv.getContext('2d'); resize();
    window.addEventListener('resize', resize);
  }
  function resize() { if (!cv) return; cv.width = innerWidth; cv.height = innerHeight; }
  function spawn(first) {
    var spr = currentSprites();
    return {
      x: Math.random() * innerWidth, y: first ? Math.random() * innerHeight : -60,
      k: Math.random() * spr.length | 0, sc: .6 + Math.random() * .8, ph: Math.random() * 7,
      rot: Math.random() * 7, vr: (Math.random() - .5) * 2
    };
  }
  function tick(t) {
    raf = requestAnimationFrame(tick);
    var dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    ctx.clearRect(0, 0, cv.width, cv.height);
    var spr = currentSprites();
    while (items.length < cfg.count) items.push(spawn(true));
    if (items.length > cfg.count) items.length = cfg.count;
    var vy = 30 + cfg.speed * 3.2, sway = cfg.sway * .9, spin = cfg.spin / 40;
    var rain = cfg.mode === 'rain' || cfg.mode === 'lightning';
    ctx.globalAlpha = cfg.opacity / 100;
    if (cfg.blur) ctx.filter = 'blur(' + cfg.blur / 10 + 'px)'; else ctx.filter = 'none';
    for (var i = 0; i < items.length; i++) {
      var o = items[i];
      o.y += vy * o.sc * (rain ? 3 : 1) * dt; o.ph += dt;
      o.x += (rain ? -20 : Math.sin(o.ph) * sway) * dt; o.rot += o.vr * spin * dt;
      if (o.y > innerHeight + 60) { items[i] = o = spawn(false); }
      var s = spr[o.k % spr.length], size = cfg.size * o.sc, w = s.width || s.naturalWidth, h = s.height || s.naturalHeight;
      var dw = size, dh = size * h / w;
      ctx.save(); ctx.translate(o.x, o.y); if (!rain) ctx.rotate(o.rot); ctx.drawImage(s, -dw / 2, -dh / 2, dw, dh); ctx.restore();
    }
    ctx.globalAlpha = 1; ctx.filter = 'none';
    if (cfg.mode === 'lightning') storm(dt);
  }
  var nextBolt = 3, flash = 0, bolt = null;
  function storm(dt) {
    nextBolt -= dt;
    if (nextBolt <= 0) {
      nextBolt = 3 + Math.random() * 7; flash = 1;
      var x = innerWidth * (.15 + Math.random() * .7), y = 0; bolt = [[x, y]];
      while (y < innerHeight * (.5 + Math.random() * .4)) { x += (Math.random() - .5) * 70; y += 25 + Math.random() * 35; bolt.push([x, y]); }
    }
    if (flash > 0) {
      ctx.fillStyle = 'rgba(255,255,255,' + (flash * .35 * cfg.opacity / 100) + ')'; ctx.fillRect(0, 0, cv.width, cv.height);
      if (bolt) {
        ctx.strokeStyle = 'rgba(255,255,255,' + flash + ')'; ctx.lineWidth = 3; ctx.shadowColor = '#bfd8ff'; ctx.shadowBlur = 18;
        ctx.beginPath(); bolt.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.shadowBlur = 0;
      }
      flash -= dt * 2.2;
    }
  }
  function applyFall() {
    if (cfg.on) {
      ensureCanvas(); cv.style.display = '';
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    } else if (cv) { cv.style.display = 'none'; cancelAnimationFrame(raf); raf = 0; items = []; }
  }

  /* ---------- tint, accent, side decoration ---------- */
  function styleTag() {
    var s = document.getElementById('umbra-style');
    if (!s) { s = document.createElement('style'); s.id = 'umbra-style'; document.head.appendChild(s); }
    return s;
  }
  var tintEl, edgeL, edgeR;
  function applyLook() {
    var css = '';
    if (cfg.amoled) css += ':root.night{--surface-color:#000!important;--surface-color-rgb:0,0,0!important;--background-color:#000!important;--body-background-color:#000!important;--message-background-color:#121212!important;--input-search-background-color:#0b0b0b!important}';
    if (cfg.msn) css += ':root:not(.night){--primary-color:#1e8fd8!important;--primary-color-rgb:30,143,216!important;--body-background-color:#eaf5ff!important;--background-color:#d9edfc!important;--message-out-background-color:#cde8fb!important;--input-search-background-color:#f4faff!important}';
    if (cfg.noSep) css += ':root{--border-color:transparent!important}';
    if (cfg.nameSat !== 100) css += '.peer-title,.bubble .name{filter:saturate(' + cfg.nameSat + '%)}';
    if (cfg.accent) css += ':root,html.night,html.is-night{--primary-color:' + cfg.accent + '!important;--primary-color-rgb:' + hexRgb(cfg.accent) + '!important}';
    styleTag().textContent = css;
    if (cfg.tint > 0) {
      if (!tintEl) { tintEl = document.createElement('div'); tintEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:99980;mix-blend-mode:soft-light'; document.body.appendChild(tintEl); }
      tintEl.style.display = ''; tintEl.style.background = cfg.tintColor; tintEl.style.opacity = cfg.tint / 100;
    } else if (tintEl) tintEl.style.display = 'none';
    var pic = cfg.edgePic >= 0 ? picImage(cfg.edgePic) : null;
    var src = cfg.edgePic >= 0 && cfg.pics[cfg.edgePic] ? cfg.pics[cfg.edgePic] : builtinSprite('poppies').toDataURL();
    if (cfg.edgeOn) {
      [['L', 'left'], ['R', 'right']].forEach(function (p) {
        var el = p[0] === 'L' ? edgeL : edgeR;
        if (!el) { el = document.createElement('div'); document.body.appendChild(el); if (p[0] === 'L') edgeL = el; else edgeR = el; }
        el.style.cssText = 'position:fixed;top:0;bottom:0;' + p[1] + ':0;width:' + cfg.edgeSize + 'px;pointer-events:none;z-index:99970;' +
          'background:url(' + src + ') repeat-y center/' + cfg.edgeSize * .8 + 'px;opacity:' + cfg.edgeOpacity / 100 + ';' + (p[0] === 'R' ? 'transform:scaleX(-1)' : '');
      });
    } else { if (edgeL) edgeL.style.display = 'none'; if (edgeR) edgeR.style.display = 'none'; }
  }
  function hexRgb(h) {
    var m = /^#?([0-9a-f]{6})$/i.exec(h); if (!m) return '224,85,143';
    var n = parseInt(m[1], 16); return (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255);
  }
  function applyAll() { applyFall(); applyLook(); }

  /* ---------- message text stages (same ideas as the Umbra iOS "Sending" menu): applied just before a message is sent ---------- */
  function fixText(t) {
    if (cfg.stripZW) t = t.replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '');
    if (cfg.antiCaps) t = t.replace(/[A-ZА-ЯЁ]{4,}/g, function (w) { return w.toLowerCase(); });
    if (cfg.tidy) t = t.replace(/[ \t]{2,}/g, ' ').replace(/ +([,.!?;:])/g, '$1');
    if (cfg.spaceComma) t = t.replace(/([,;:])([^\s\d,;:])/g, '$1 $2');
    if (cfg.repeatPunct) t = t.replace(/!{2,}/g, '!').replace(/\?{2,}/g, '?');
    if (cfg.smartPunct) t = t.replace(/\.\.\./g, '…').replace(/ -- | - /g, ' — ').replace(/"([^"\n]+)"/g, '«$1»');
    if (cfg.autoCap) t = t.replace(/^(\s*)([a-zа-яё])/, function (_, s, ch) { return s + ch.toUpperCase(); });
    return t;
  }
  function fixInput() {
    var box = document.querySelector('.chat-input .input-message-input[contenteditable="true"]') || document.querySelector('.input-message-input[contenteditable="true"]');
    if (!box) return;
    if (box.textContent && box.textContent.trim() && window.__umbraPlus && window.__umbraPlus.countSent) window.__umbraPlus.countSent();
    if (!(cfg.antiCaps || cfg.tidy || cfg.smartPunct || cfg.stripZW || cfg.spaceComma || cfg.repeatPunct || cfg.autoCap || (cfg.autoSign && cfg.autoSignText))) return;
    var w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (node) {
      var parts = node.nodeValue.split(/(\S*(?:\/\/|@)\S*)/);
      var v = parts.map(function (x, k) { return k % 2 ? x : fixText(x); }).join('');
      if (v !== node.nodeValue) node.nodeValue = v;
    });
    if (cfg.autoSign && cfg.autoSignText && list.length) {
      var tail = list[list.length - 1], sig = cfg.autoSignText.trim();
      if (sig && tail.nodeValue.trim() && tail.nodeValue.indexOf(sig) < 0) {
        tail.nodeValue = tail.nodeValue.replace(/\s*$/, '') + '\n' + sig;
      }
    }
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && e.target && e.target.classList && e.target.classList.contains('input-message-input')) fixInput();
  }, true);
  document.addEventListener('mousedown', function (e) {
    if (e.target && e.target.closest && e.target.closest('.btn-send')) fixInput();
  }, true);

  /* ---------- plugins: small scripts you add yourself, they run when the page opens ---------- */
  var PKEY = 'umbra_web_plugins_v1', plugins = loadPlugins();
  function loadPlugins() { try { return JSON.parse(localStorage.getItem(PKEY) || '[]'); } catch (e) { return []; } }
  function savePlugins() { try { localStorage.setItem(PKEY, JSON.stringify(plugins)); } catch (e) { toast('Нет места для плагина'); } }
  var api = { toast: toast, el: el, config: function () { return cfg; }, version: 1 };
  function runPlugin(pl) {
    try { (new Function('umbra', pl.code))(api); } catch (e) { toast('Плагин «' + pl.name + '»: ' + e.message); }
  }
  function runPlugins() { plugins.forEach(function (pl) { if (pl.on) runPlugin(pl); }); }
  function exportCfg() {
    var data = JSON.stringify({ cfg: cfg, plugins: plugins, plus: window.__umbraPlus && window.__umbraPlus.dump() });
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = 'umbra-settings.json'; a.click();
  }
  function importCfg(file) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result); if (window.__umbraPlus) window.__umbraPlus.restore(d.plus); cfg = Object.assign({}, DEF, d.cfg || {}); plugins = d.plugins || [];
        save(); savePlugins(); items = []; applyAll(); renderPanel(); toast('Настройки загружены. Плагины заработают после обновления страницы');
      } catch (e) { toast('Файл не подошёл'); }
    };
    r.readAsText(file);
  }

  /* ---------- gallery ---------- */
  function addFiles(files) {
    var list = Array.prototype.slice.call(files).filter(function (f) { return /^image\//.test(f.type); });
    var left = MAXPICS - cfg.pics.length;
    if (list.length > left) { toast('В галерее максимум ' + MAXPICS + ' картинок'); list = list.slice(0, left); }
    list.forEach(function (f) {
      var url = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        var m = 192, k = Math.min(1, m / Math.max(im.naturalWidth, im.naturalHeight));
        var c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        cfg.pics.push(c.toDataURL('image/png')); cfg.sel.push(cfg.pics.length - 1);
        cfg.mode = 'custom'; save(); applyAll(); renderPanel();
      };
      im.onerror = function () { URL.revokeObjectURL(url); toast('Не удалось открыть ' + f.name); };
      im.src = url;
    });
  }
  function removePic(i) {
    cfg.pics.splice(i, 1);
    cfg.sel = cfg.sel.filter(function (x) { return x !== i; }).map(function (x) { return x > i ? x - 1 : x; });
    if (cfg.edgePic === i) cfg.edgePic = -1; else if (cfg.edgePic > i) cfg.edgePic--;
    items = []; save(); applyAll(); renderPanel();
  }

  /* ---------- UI ---------- */
  var panel, fab, tt;
  function toast(t) {
    if (!tt) { tt = document.createElement('div'); tt.style.cssText = 'position:fixed;left:50%;bottom:80px;transform:translateX(-50%);background:#3a1226;color:#fff;padding:10px 16px;border-radius:14px;z-index:100010;font:14px system-ui'; document.body.appendChild(tt); }
    tt.textContent = t; tt.style.display = ''; clearTimeout(tt._t); tt._t = setTimeout(function () { tt.style.display = 'none'; }, 2600);
  }
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'style') e.style.cssText = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function slider(label, key, min, max, unit) {
    var val = el('b', {}, [cfg[key] + (unit || '')]);
    var inp = el('input', { type: 'range', min: min, max: max, value: cfg[key], style: 'width:100%;accent-color:#e0558f' });
    inp.oninput = function () { cfg[key] = +inp.value; val.textContent = cfg[key] + (unit || ''); save(); applyAll(); };
    return el('label', { style: 'display:block;margin:8px 0' }, [el('div', { style: 'display:flex;justify-content:space-between' }, [label, val]), inp]);
  }
  function check(label, key) {
    var c = el('input', { type: 'checkbox', style: 'accent-color:#e0558f;width:18px;height:18px' }); c.checked = !!cfg[key];
    c.onchange = function () { cfg[key] = c.checked; save(); applyAll(); renderPanel(); };
    return el('label', { style: 'display:flex;gap:10px;align-items:center;margin:8px 0' }, [c, label]);
  }
  function h(t) { return el('div', { style: 'font-weight:700;margin:16px 0 4px;color:#c23a78' }, [t]); }
  function btn(t, fn, st) { var b = el('button', { style: 'border:0;border-radius:10px;padding:9px 12px;background:#e0558f;color:#fff;font:inherit;cursor:pointer;' + (st || '') }, [t]); b.onclick = fn; return b; }

  function renderPanel() {
    if (!panel) return;
    var top = panel.scrollTop; panel.textContent = '';
    panel.appendChild(el('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, [
      el('span', { style: 'display:flex;align-items:center;gap:8px' }, [el('img', { src: UMBI, style: 'width:36px;height:36px' }), el('b', { style: 'font-size:18px' }, ['Umbra: оформление'])]), btn('✕', function () { panel.style.display = 'none'; }, 'padding:4px 10px;background:#ccc;color:#333')]));
    panel.appendChild(check('Падающие картинки включены', 'on'));
    panel.appendChild(h('Что падает'));
    var modes = el('div', { style: 'display:flex;flex-wrap:wrap;gap:6px' });
    MODES.forEach(function (m) {
      var on = cfg.mode === m[0];
      modes.appendChild(btn(m[1], function () { cfg.mode = m[0]; cfg.on = true; items = []; save(); applyAll(); renderPanel(); }, on ? '' : 'background:#f3d3e3;color:#5a1c3c'));
    });
    panel.appendChild(modes);

    panel.appendChild(h('Моя галерея (до ' + MAXPICS + ')'));
    var grid = el('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:8px' });
    cfg.pics.forEach(function (src, i) {
      var sel = cfg.sel.indexOf(i) >= 0;
      var box = el('div', { style: 'position:relative;border-radius:10px;overflow:hidden;aspect-ratio:1;background:#f8e3ee;outline:' + (sel ? '3px solid #e0558f' : '1px solid #e8c0d6') + ';cursor:pointer' });
      box.appendChild(el('img', { src: src, style: 'width:100%;height:100%;object-fit:contain' }));
      box.onclick = function () {
        var k = cfg.sel.indexOf(i); if (k >= 0) cfg.sel.splice(k, 1); else cfg.sel.push(i);
        cfg.mode = 'custom'; items = []; save(); applyAll(); renderPanel();
      };
      var x = el('span', { style: 'position:absolute;top:2px;right:2px;background:#0008;color:#fff;border-radius:50%;width:20px;height:20px;text-align:center;line-height:20px;font-size:12px' }, ['×']);
      x.onclick = function (e) { e.stopPropagation(); removePic(i); };
      box.appendChild(x); grid.appendChild(box);
    });
    panel.appendChild(grid);
    var file = el('input', { type: 'file', accept: 'image/*', multiple: 'multiple', style: 'display:none' });
    file.onchange = function () { addFiles(file.files); file.value = ''; };
    panel.appendChild(file);
    panel.appendChild(el('div', { style: 'margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap' }, [
      btn('+ Выбрать из галереи', function () { file.click(); }),
      el('small', { style: 'opacity:.7' }, ['Нажми на картинку, чтобы включить или выключить её. Можно несколько сразу.'])]));

    panel.appendChild(h('Как падает'));
    panel.appendChild(slider('Количество', 'count', 1, 120));
    panel.appendChild(slider('Размер', 'size', 10, 140, ' px'));
    panel.appendChild(slider('Скорость', 'speed', 1, 100));
    panel.appendChild(slider('Покачивание', 'sway', 0, 100));
    panel.appendChild(slider('Вращение', 'spin', 0, 100));
    panel.appendChild(slider('Прозрачность', 'opacity', 10, 100, '%'));
    panel.appendChild(slider('Размытие', 'blur', 0, 50));

    panel.appendChild(h('Цвета интерфейса'));
    panel.appendChild(slider('Розовая дымка поверх', 'tint', 0, 60, '%'));
    var tc = el('input', { type: 'color', value: cfg.tintColor }); tc.oninput = function () { cfg.tintColor = tc.value; save(); applyLook(); };
    var ac = el('input', { type: 'color', value: cfg.accent || '#e0558f' }); ac.oninput = function () { cfg.accent = ac.value; save(); applyLook(); };
    panel.appendChild(el('div', { style: 'display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:8px 0' }, [
      el('label', {}, ['Цвет дымки ', tc]), el('label', {}, ['Акцент ', ac]),
      btn('Сбросить акцент', function () { cfg.accent = ''; save(); applyLook(); renderPanel(); }, 'background:#f3d3e3;color:#5a1c3c')]));

    panel.appendChild(h('Картинки по бокам'));
    panel.appendChild(check('Показывать по краям окна', 'edgeOn'));
    panel.appendChild(slider('Ширина', 'edgeSize', 40, 240, ' px'));
    panel.appendChild(slider('Прозрачность', 'edgeOpacity', 10, 100, '%'));
    var sel = el('select', { style: 'padding:8px;border-radius:10px;width:100%' }, [el('option', { value: -1 }, ['Маки (встроенные)'])]);
    cfg.pics.forEach(function (_, i) { sel.appendChild(el('option', { value: i }, ['Картинка ' + (i + 1)])); });
    sel.value = cfg.edgePic; sel.onchange = function () { cfg.edgePic = +sel.value; save(); applyLook(); };
    panel.appendChild(sel);

    panel.appendChild(h('Оформление как в Umbra'));
    panel.appendChild(check('AMOLED: чёрный фон в тёмной теме', 'amoled'));
    panel.appendChild(check('MSN Messenger: небесно-голубой стиль (светлая тема)', 'msn'));
    panel.appendChild(check('Скрыть разделители', 'noSep'));
    panel.appendChild(slider('Насыщенность цвета имён', 'nameSat', 0, 100, '%'));
    panel.appendChild(h('Отправка сообщений'));
    panel.appendChild(check('Анти-капс: СЛОВА ЗАГЛАВНЫМИ станут обычными', 'antiCaps'));
    panel.appendChild(check('Начинать с заглавной буквы', 'autoCap'));
    panel.appendChild(check('Убирать лишние пробелы', 'tidy'));
    panel.appendChild(check('Пробел после запятой и двоеточия', 'spaceComma'));
    panel.appendChild(check('Сжимать повторяющиеся ! и ?', 'repeatPunct'));
    panel.appendChild(check('Умная пунктуация: … — «кавычки»', 'smartPunct'));
    panel.appendChild(check('Удалять невидимые символы', 'stripZW'));
    panel.appendChild(check('Автоподпись в конце сообщения', 'autoSign'));
    var sigIn = el('input', { placeholder: 'Текст автоподписи (например: — Umbra)', value: cfg.autoSignText || '', style: 'width:100%;box-sizing:border-box;padding:8px;border-radius:10px;border:1px solid #e0b0c8;margin:4px 0 6px' });
    sigIn.oninput = function () { cfg.autoSignText = sigIn.value; save(); };
    panel.appendChild(sigIn);
    panel.appendChild(el('small', { style: 'display:block;opacity:.7' }, ['Правки применяются в момент отправки. Горячие клавиши: Alt+U — панель, Alt+P — спрятать экран.']));
    if (window.__umbraPlus) window.__umbraPlus.render(panel);
    panel.appendChild(h('Плагины'));
    panel.appendChild(el('small', { style: 'display:block;opacity:.75;margin-bottom:6px' }, ['Плагин это маленький скрипт JavaScript. Он получает полный доступ к странице, в том числе к Telegram, поэтому ставь только те, которым доверяешь. Пример: umbra.toast("Привет")']));
    plugins.forEach(function (pl, i) {
      var c = el('input', { type: 'checkbox', style: 'accent-color:#e0558f;width:18px;height:18px' }); c.checked = !!pl.on;
      c.onchange = function () { pl.on = c.checked; savePlugins(); if (pl.on) runPlugin(pl); };
      panel.appendChild(el('div', { style: 'display:flex;gap:10px;align-items:center;margin:6px 0' }, [c, el('span', { style: 'flex:1' }, [pl.name]),
        btn('Удалить', function () { plugins.splice(i, 1); savePlugins(); renderPanel(); }, 'padding:4px 10px;background:#999')]));
    });
    var pn = el('input', { placeholder: 'Название', style: 'width:100%;box-sizing:border-box;padding:8px;border-radius:10px;border:1px solid #e0b0c8;margin:6px 0' });
    var pc = el('textarea', { placeholder: 'Код плагина', rows: 4, style: 'width:100%;box-sizing:border-box;padding:8px;border-radius:10px;border:1px solid #e0b0c8;font:13px monospace' });
    panel.appendChild(pn); panel.appendChild(pc);
    panel.appendChild(btn('Добавить плагин', function () {
      if (!pn.value.trim() || !pc.value.trim()) { toast('Нужны название и код'); return; }
      var pl = { name: pn.value.trim(), code: pc.value, on: true }; plugins.push(pl); savePlugins(); runPlugin(pl); renderPanel();
    }));

    panel.appendChild(h('Перенос настроек'));
    var imp = el('input', { type: 'file', accept: 'application/json', style: 'display:none' });
    imp.onchange = function () { if (imp.files[0]) importCfg(imp.files[0]); imp.value = ''; };
    panel.appendChild(imp);
    panel.appendChild(el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, [btn('Сохранить в файл', exportCfg), btn('Загрузить из файла', function () { imp.click(); })]));

    panel.appendChild(el('div', { style: 'margin:18px 0 4px;display:flex;gap:8px;flex-wrap:wrap' }, [
      btn('Сбросить всё', function () { var p = cfg.pics; cfg = Object.assign({}, DEF, { pics: p }); items = []; save(); applyAll(); renderPanel(); }, 'background:#999')]));
    panel.appendChild(el('small', { style: 'display:block;margin-top:10px;opacity:.7' }, [
      'Настройки и картинки хранятся только в этом браузере. Umbra не имеет отношения к Telegram. Исходный код: ',
      el('a', { href: 'https://github.com/davidsigmaboy/idk', target: '_blank', rel: 'noopener', style: 'color:#c23a78' }, ['github.com/davidsigmaboy/idk'])]));
    panel.scrollTop = top;
  }
  function ui() {
    fab = el('button', { title: 'Оформление Umbra', style: 'position:fixed;left:12px;bottom:12px;width:46px;height:46px;border-radius:50%;border:0;background:#e0558f;color:#fff;font-size:22px;z-index:100000;box-shadow:0 4px 18px #0004;cursor:pointer' }, ['✿']);
    panel = el('div', { style: 'display:none;position:fixed;left:12px;bottom:68px;width:min(380px,calc(100vw - 24px));max-height:calc(100vh - 90px);overflow:auto;background:#fff;color:#3a1226;border-radius:20px;padding:16px 18px;z-index:100001;box-shadow:0 10px 50px #0006;font:15px system-ui' });
    fab.onclick = togglePanel;
    document.body.appendChild(panel);
    /* The panel lives in Telegram's Settings now; the round button stays hidden. Open it by hand with the address ending in #umbra if needed. */
    fab.style.display = 'none'; document.body.appendChild(fab);
    window.addEventListener('hashchange', function () { if (location.hash === '#umbra') togglePanel(true); });
    if (location.hash === '#umbra') togglePanel(true);
    document.addEventListener('keydown', function (e) {
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'u' || e.key === 'U' || e.key === 'г' || e.key === 'Г')) {
        e.preventDefault(); togglePanel();
      }
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'p' || e.key === 'P' || e.key === 'з' || e.key === 'З')) {
        if (window.__umbraPlus && window.__umbraPlus.toggleHide) { e.preventDefault(); window.__umbraPlus.toggleHide(); }
      }
    }, true);
    watchSettings();
  }
  function togglePanel(forceOpen) {
    var open = forceOpen === true || (forceOpen !== false && panel.style.display === 'none');
    panel.style.display = open ? '' : 'none'; if (open) renderPanel();
  }
  /* Adds an "Umbra" row to Telegram's Settings screen by copying an existing row (so it looks native). */
  function injectRow() {
    var box = document.querySelector('.settings-container .profile-buttons');
    if (!box || box.querySelector('[data-umbra-row]')) return;
    var src = box.querySelector('.row');
    if (!src) return;
    var row = src.cloneNode(true);
    row.setAttribute('data-umbra-row', '1');
    var title = row.querySelector('.row-title');
    if (title) title.textContent = 'Umbra: оформление, плагины';
    ['.row-title-right', '.row-subtitle', '.row-midtitle'].forEach(function (q) { var x = row.querySelector(q); if (x && x !== title) x.remove(); });
    var icon = row.querySelector('.row-icon');
    if (icon) { icon.textContent = ''; icon.appendChild(el('span', { style: 'font-size:24px;line-height:1;color:#e0558f' }, ['✿'])); }
    row.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); togglePanel(true); }, true);
    box.insertBefore(row, box.firstChild);
  }
  function watchSettings() {
    var queued = false;
    new MutationObserver(function () {
      if (queued) return; queued = true;
      requestAnimationFrame(function () { queued = false; try { injectRow(); } catch (e) { /* layout changed */ } });
    }).observe(document.body, { childList: true, subtree: true });
  }
  function keepStorage() {
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ignore */ }
  }
  window.__umbra = {
    el: el, toast: toast, items: function () { return items; }, rerender: function () { renderPanel(); }, togglePanel: togglePanel,
    look: function () { var o = Object.assign({}, cfg); delete o.pics; delete o.sel; return o; },
    setLook: function (o) {
      Object.keys(DEF).forEach(function (k) { if (k !== 'pics' && k !== 'sel' && o && typeof o[k] === typeof DEF[k]) cfg[k] = o[k]; });
      items = []; save(); applyAll(); renderPanel();
    }
  };
  function boot() { keepStorage(); mirrorCookie(); ui(); applyAll(); runPlugins(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* ---------- Umbra Plus: deep customisation, privacy blur, quick replies, catch game ---------- */
(function () {
  'use strict';
  var U = window.__umbra; if (!U) return;
  var el = U.el, toast = U.toast, KEY = 'umbra_plus_v1';
  var COLORS = [
    ['accent', 'Акцент', ['--primary-color', '--link-color']],
    ['surface', 'Панели и список чатов', ['--surface-color']],
    ['back', 'Фон приложения', ['--background-color', '--body-background-color']],
    ['msgIn', 'Чужие сообщения', ['--message-background-color']],
    ['msgOut', 'Мои сообщения', ['--message-out-background-color']],
    ['text', 'Основной текст', ['--primary-text-color']],
    ['text2', 'Второстепенный текст', ['--secondary-text-color']],
    ['search', 'Поле поиска', ['--input-search-background-color']],
    ['border', 'Разделители', ['--border-color']]
  ];
  // accent, surface, back, msgIn, msgOut, text, text2, search, border
  var THEMES = {
    'Сакура': ['#e0558f', '#fff6fa', '#fdebf3', '#ffffff', '#ffd9e9', '#3a1226', '#8a5f73', '#fbe6ef', '#f3cfe0'],
    'Полночь': ['#7c8cff', '#11131f', '#0a0b14', '#1b1e30', '#343a7a', '#e8eaff', '#8c90b5', '#1b1e30', '#23263a'],
    'Неон': ['#00f0c8', '#0d0f14', '#07080b', '#161a22', '#3b1466', '#f2f7ff', '#7f8ba3', '#161a22', '#222836'],
    'Лес': ['#3f9b62', '#f4f8f2', '#e4efe0', '#ffffff', '#d3ecc9', '#18301f', '#5f7865', '#e8f1e4', '#d5e3cf'],
    'Океан': ['#1481ba', '#f2f9fc', '#ddeef6', '#ffffff', '#c7e8f7', '#0d2b3a', '#547080', '#e4f1f8', '#cbe0ea'],
    'Кофе': ['#a9744f', '#2a211c', '#1d1714', '#392d26', '#5a4030', '#f4e9df', '#b39c8b', '#392d26', '#43352c'],
    'Закат': ['#ff7a45', '#2b1830', '#1e1024', '#3c2342', '#7a2f4d', '#ffeee4', '#c49bb0', '#3c2342', '#47294c'],
    'Лаванда': ['#8a6fd8', '#f8f5ff', '#ece6fb', '#ffffff', '#e0d5ff', '#251a45', '#6d628c', '#efeafc', '#ded5f5'],
    'Матрица': ['#25d366', '#050a05', '#000000', '#0c160c', '#0f2f16', '#c8ffd0', '#5c9b68', '#0c160c', '#13240f'],
    'Бумага': ['#3b5bdb', '#fbf7ee', '#f1ead9', '#fffdf7', '#e9e2c9', '#2d2a22', '#7b745f', '#f3eddc', '#e3dac2'],
    'Вишня': ['#ff3b6b', '#1c0a10', '#12060a', '#2b1119', '#5c1430', '#ffe6ec', '#b98592', '#2b1119', '#3a1823'],
    'Лёд': ['#2aa9e0', '#ffffff', '#eef7fb', '#f7fcff', '#d8f1fb', '#123040', '#6a8796', '#f0f8fc', '#d9ecf4'],
    'Графит': ['#c9a227', '#1e1f22', '#151618', '#2a2c30', '#4a4128', '#eceded', '#9a9da3', '#2a2c30', '#33353a'],
    'Конфета': ['#ff5fa2', '#fffdf2', '#e8f7ff', '#ffffff', '#ffe3f1', '#33224a', '#7d6a93', '#f3f0ff', '#f0dcef'],
    'Аврора': ['#2dd4bf', '#0c1a24', '#071118', '#142a38', '#1b4a58', '#e6fffb', '#7faeb3', '#142a38', '#1d3b4d'],
    'Огонь': ['#ff5722', '#1f100b', '#140905', '#2e160f', '#6b2511', '#fff2ec', '#c48f7c', '#2e160f', '#422016'],
    'Мята': ['#10b981', '#f0fdf7', '#dcfce9', '#ffffff', '#bbf7d0', '#064e3b', '#4d7c6b', '#e6f9ef', '#bdeed5'],
    'Ночь сакуры': ['#ff7eb6', '#1b1019', '#120a11', '#281725', '#522243', '#ffeaf4', '#b4879f', '#281725', '#3b2136'],
    'Ретина': ['#2563eb', '#f8fafc', '#eef2f6', '#ffffff', '#dbeafe', '#0f172a', '#64748b', '#e2e8f0', '#cbd5e1'],
    'Арктика': ['#38bdf8', '#0f172a', '#090e1a', '#1e293b', '#0c4a6e', '#f0f9ff', '#94a3b8', '#1e293b', '#334155']
  };
  var FONTS = { 'Обычный': '', 'Системный': 'system-ui,sans-serif', 'С засечками': 'Georgia,"Times New Roman",serif', 'Моноширинный': 'ui-monospace,Menlo,Consolas,monospace', 'Округлый': 'ui-rounded,"SF Pro Rounded","Nunito",system-ui,sans-serif', 'Рукописный': '"Segoe Print","Bradley Hand",cursive' };
  var SHAPES = { 'Круг': '', 'Сквиркл': '30%', 'Скруглённый квадрат': '16%', 'Квадрат': '0', 'Капля': '50% 50% 50% 8%', 'Лепесток': '50% 8% 50% 8%' };
  var DEF = { colors: {}, radius: -1, bubbleOpacity: 100, bubbleShadow: 0, bubbleBorder: 0, msgSize: 0, font: 'Обычный', letter: 0, avatar: 'Круг', ring: false, ringColor: '#e0558f', avatarGray: false,
    compact: false, noPreview: false, bigTitles: false, wall: '', wallDim: 0, wallBlur: 0, wallOn: true,
    hideScroll: false, hideTyping: false, grayscaleUI: false, dimInactive: false, smoothScroll: false, mirrorChat: false, monoCode: false, bigEmoji: false,
    blurText: false, blurNames: false, blurAvatars: false, blurMedia: false, blurList: false, blurAway: false, boss: true,
    quick: ['Привет!', 'Скоро буду', 'Перезвоню позже', 'Окей, договорились'], quickBtn: false, game: false, caught: 0, baskets: 0, trail: false, trailChar: '🌸',
    note: '', sentCount: 0, sentDate: '', css: '', slots: [] };
  var c = load();
  function load() {
    var s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* blocked */ }
    return Object.assign({}, DEF, s || {});
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { toast('Нет места в памяти браузера'); } }
  function hexRgb(h) { var n = parseInt(String(h).slice(1), 16) || 0; return (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255); }

  function build() {
    var css = '', vars = '';
    COLORS.forEach(function (k) {
      var v = c.colors[k[0]]; if (!/^#[0-9a-f]{6}$/i.test(v || '')) return;
      k[2].forEach(function (name) { vars += name + ':' + v + '!important;' + name + '-rgb:' + hexRgb(v) + '!important;'; });
      if (k[0] === 'accent') vars += '--light-primary-color:rgba(' + hexRgb(v) + ',.12)!important;';
    });
    if (vars) css += ':root,:root.night{' + vars + '}';
    if (c.radius >= 0) {
      var r = c.radius + 'px';
      css += '.bubble,.bubble .bubble-content-wrapper,.bubble .bubble-content{--border-start-start-radius:' + r + '!important;--border-start-end-radius:' + r + '!important;--border-end-end-radius:' + r + '!important;--border-end-start-radius:' + r + '!important}.bubble .bubble-content{border-radius:' + r + '!important}';
    }
    if (c.bubbleOpacity < 100) css += '.bubble .bubble-content{opacity:' + c.bubbleOpacity / 100 + '}';
    if (c.bubbleShadow) css += '.bubble .bubble-content{box-shadow:0 ' + Math.round(c.bubbleShadow / 3) + 'px ' + c.bubbleShadow + 'px rgba(0,0,0,.28)!important}';
    if (c.bubbleBorder) css += '.bubble .bubble-content{outline:' + c.bubbleBorder + 'px solid var(--primary-color)}';
    if (c.msgSize) css += ':root{--messages-text-size:' + c.msgSize + 'px!important}';
    if (FONTS[c.font]) css += ':root{--font-regular:' + FONTS[c.font] + '!important}body,button,input,textarea,.input-message-input{font-family:' + FONTS[c.font] + '!important}';
    if (c.letter) css += '.message,.row-title,.row-subtitle{letter-spacing:' + c.letter / 10 + 'px}';
    if (SHAPES[c.avatar]) css += '.avatar,.avatar-photo,.avatar img{border-radius:' + SHAPES[c.avatar] + '!important}';
    if (c.ring) css += '.avatar{box-shadow:0 0 0 2px ' + c.ringColor + '}';
    if (c.avatarGray) css += '.avatar{filter:grayscale(1)}';
    if (c.compact) css += '.chatlist .chatlist-chat.chatlist-chat-bigger{height:3.75rem!important;padding-top:.25rem!important;padding-bottom:.25rem!important}.chatlist .chatlist-chat.chatlist-chat-bigger .dialog-avatar{--size:44px!important}';
    if (c.noPreview) css += '.chatlist-chat .row-subtitle{visibility:hidden}';
    if (c.bigTitles) css += '.chatlist-chat .row-title{font-size:19px!important;font-weight:700}';
    if (c.hideScroll) css += '*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none!important}';
    if (c.hideTyping) css += '.peer-typing,.peer-typing-container,.dialog-subtitle-span .peer-typing{visibility:hidden!important}';
    if (c.grayscaleUI) css += 'body{filter:grayscale(1)}';
    if (c.smoothScroll) css += '.scrollable{scroll-behavior:smooth!important}';
    if (c.mirrorChat) css += '#page-chats .tabs-container,#main-columns{flex-direction:row-reverse!important}';
    if (c.monoCode) css += '.bubble pre,.bubble code{font-family:ui-monospace,Menlo,Consolas,monospace!important;background:rgba(128,128,128,.16);padding:2px 6px;border-radius:6px}';
    if (c.bigEmoji) css += '.bubble.is-just-emoji .message,.bubble .emoji-only{font-size:3em!important;line-height:1.1!important}';
    if (c.wallOn && c.wall) {
      css += '.umbra-bg::after{content:"";position:absolute;inset:-' + c.wallBlur + 'px;z-index:5;background:linear-gradient(rgba(0,0,0,' + c.wallDim / 100 + '),rgba(0,0,0,' + c.wallDim / 100 + ')),url("' + c.wall + '") center/cover;filter:blur(' + c.wallBlur + 'px)}';
    }
    var blur = [];
    if (c.blurText) blur.push('.bubble .message', '.bubble .reply');
    if (c.blurNames) blur.push('.peer-title');
    if (c.blurAvatars) blur.push('.avatar');
    if (c.blurMedia) blur.push('.bubble .attachment', '.bubble .album-item', '.shared-media-content');
    if (c.blurList) blur.push('.chatlist-chat .row-subtitle');
    if (blur.length) css += blur.join(',') + '{filter:blur(7px);transition:filter .15s}' + blur.map(function (s) { return s + ':hover'; }).join(',') + '{filter:none}';
    css += c.css || '';
    return css;
  }
  function apply() {
    var s = document.getElementById('umbra-plus-style');
    if (!s) { s = document.createElement('style'); s.id = 'umbra-plus-style'; document.head.appendChild(s); }
    s.textContent = build();
    markBg(); quickButton();
  }
  function markBg() {
    var slot = document.querySelector('[class*="_SlotActive_"]');
    if (slot && slot.parentNode && !slot.parentNode.classList.contains('umbra-bg')) slot.parentNode.classList.add('umbra-bg');
  }

  /* privacy: blur everything when you switch away; double Esc or Alt+P hides the screen */
  var cover;
  function hideScreen(on) {
    if (!cover) {
      cover = el('div', { style: 'position:fixed;inset:0;z-index:100020;background:#111;color:#666;display:none;align-items:center;justify-content:center;font:16px system-ui;cursor:pointer' }, ['Нажми, чтобы вернуться']);
      cover.onclick = function () { hideScreen(false); }; document.body.appendChild(cover);
    }
    cover.style.display = on ? 'flex' : 'none';
  }
  function toggleHide() { hideScreen(!cover || cover.style.display === 'none'); }
  var lastEsc = 0;
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !c.boss) return;
    var t = Date.now(); if (t - lastEsc < 450) hideScreen(true); lastEsc = t;
  }, true);
  function away(on) {
    if (!document.body) return;
    if (on && c.blurAway) document.body.style.filter = 'blur(18px)';
    else if (on && c.dimInactive) document.body.style.filter = 'brightness(0.65)';
    else document.body.style.filter = c.grayscaleUI ? 'grayscale(1)' : '';
  }
  window.addEventListener('blur', function () { away(true); });
  window.addEventListener('focus', function () { away(false); });

  /* quick replies and text styles next to the message field */
  var caps = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ';
  var EN_RU = { q:'й',w:'ц',e:'у',r:'к',t:'е',y:'н',u:'г',i:'ш',o:'щ',p:'з','[':'х',']':'ъ',a:'ф',s:'ы',d:'в',f:'а',g:'п',h:'р',j:'о',k:'л',l:'д',';':'ж',"'":'э',z:'я',x:'ч',c:'с',v:'м',b:'и',n:'т',m:'ь',',':'б','.':'ю',
    Q:'Й',W:'Ц',E:'У',R:'К',T:'Е',Y:'Н',U:'Г',I:'Ш',O:'Щ',P:'З','{':'Х','}':'Ъ',A:'Ф',S:'Ы',D:'В',F:'А',G:'П',H:'Р',J:'О',K:'Л',L:'Д',':':'Ж','"':'Э',Z:'Я',X:'Ч',C:'С',V:'М',B:'И',N:'Т',M:'Ь','<':'Б','>':'Ю' };
  var STYLES = {
    'ᴍᴀʟᴇɴьᴋɪᴇ': function (s) { return s.replace(/[a-z]/g, function (x) { return caps[x.charCodeAt(0) - 97]; }); },
    'ЗАГЛАВНЫЕ': function (s) { return s.toUpperCase(); },
    'строчные': function (s) { return s.toLowerCase(); },
    'з а р я д к а': function (s) { return Array.from(s).join(' '); },
    'тоБмЕр': function (s) { return Array.from(s).map(function (x, i) { return i % 2 ? x.toUpperCase() : x.toLowerCase(); }).join(''); },
    'з̶а̶ч̶ё̶р̶к': function (s) { return Array.from(s).map(function (x) { return x + '\u0336'; }).join(''); },
    'п̲о̲д̲ч̲ё̲р̲к': function (s) { return Array.from(s).map(function (x) { return x + '\u0332'; }).join(''); },
    '«в кавычки»': function (s) { return '«' + s.trim() + '»'; },
    'раскладка en→ru': function (s) { return Array.from(s).map(function (x) { return EN_RU[x] || x; }).join(''); },
    'наоборот': function (s) { return Array.from(s).reverse().join(''); }
  };
  function inputBox() { return document.querySelector('.chat-input .input-message-input[contenteditable="true"]'); }
  function put(text, replace) {
    var b = inputBox(); if (!b) { toast('Открой чат'); return; }
    b.focus();
    if (replace) document.execCommand('selectAll', false, null);
    document.execCommand('insertText', false, text);
  }
  var qb, qm;
  function quickButton() {
    if (!document.body) return;
    if (!qb) {
      qb = el('button', { title: 'Быстрые ответы Umbra', style: 'position:fixed;right:14px;bottom:86px;width:40px;height:40px;border-radius:50%;border:0;background:#e0558f;color:#fff;font-size:18px;z-index:99995;box-shadow:0 3px 12px #0004;cursor:pointer' }, ['⚡']);
      qm = el('div', { style: 'display:none;position:fixed;right:14px;bottom:134px;width:min(260px,80vw);max-height:50vh;overflow:auto;background:#fff;color:#3a1226;border-radius:16px;padding:10px;z-index:99996;box-shadow:0 8px 30px #0005;font:15px system-ui' });
      qb.onmousedown = qm.onmousedown = function (e) { e.preventDefault(); };
      qb.onclick = function () { if (qm.style.display === 'none') { fillQuick(); qm.style.display = ''; } else qm.style.display = 'none'; };
      document.body.appendChild(qb); document.body.appendChild(qm);
    }
    var show = c.quickBtn && !!inputBox();
    var want = show ? '' : 'none';
    if (qb.style.display !== want) qb.style.display = want;
    if (!show && qm.style.display !== 'none') qm.style.display = 'none';
  }
  function item(t, fn) { var d = el('div', { style: 'padding:8px 10px;border-radius:10px;cursor:pointer;background:#fbeaf2;margin:4px 0;white-space:pre-wrap;word-break:break-word' }, [t]); d.onclick = function () { fn(); qm.style.display = 'none'; }; return d; }
  function fillQuick() {
    qm.textContent = '';
    c.quick.forEach(function (t) { qm.appendChild(item(t, function () { put(t); })); });
    var now = new Date(), pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var stamp = pad2(now.getDate()) + '.' + pad2(now.getMonth() + 1) + '.' + now.getFullYear() + ' ' + pad2(now.getHours()) + ':' + pad2(now.getMinutes());
    qm.appendChild(item('🕒 ' + stamp, function () { put(stamp); }));
    if (c.note && c.note.trim()) qm.appendChild(item('📝 Вставить заметку', function () { put(c.note.trim()); }));
    qm.appendChild(el('div', { style: 'margin:8px 0 2px;opacity:.6;font-size:13px' }, ['Переделать набранный текст']));
    Object.keys(STYLES).forEach(function (n) { qm.appendChild(item(n, function () { var b = inputBox(); if (b && b.textContent) put(STYLES[n](b.textContent), true); })); });
  }

  /* catch game and pointer trail */
  document.addEventListener('pointerdown', function (e) {
    if (!c.game) return;
    var items = U.items();
    for (var i = items.length - 1; i >= 0; i--) {
      var o = items[i];
      if (Math.abs(o.x - e.clientX) < 36 && Math.abs(o.y - e.clientY) < 36) {
        items.splice(i, 1); c.caught++;
        if (c.caught >= 3) { c.caught = 0; c.baskets++; toast('🧺 Корзинка собрана! Всего: ' + c.baskets); } else toast('🧺 ' + c.caught + ' из 3');
        save(); break;
      }
    }
  }, true);
  var lastTrail = 0;
  document.addEventListener('pointermove', function (e) {
    if (!c.trail || Date.now() - lastTrail < 60) return; lastTrail = Date.now();
    var s = el('span', { style: 'position:fixed;left:' + e.clientX + 'px;top:' + e.clientY + 'px;pointer-events:none;z-index:99991;font-size:16px;transition:all .8s ease-out' }, [c.trailChar || '🌸']);
    document.body.appendChild(s);
    requestAnimationFrame(function () { requestAnimationFrame(function () { s.style.opacity = '0'; s.style.transform = 'translate(' + (Math.random() * 40 - 20) + 'px,36px) rotate(120deg)'; }); });
    setTimeout(function () { s.remove(); }, 900);
  }, true);

  /* ---------- panel ---------- */
  var INPUT = 'width:100%;box-sizing:border-box;padding:8px;border-radius:10px;border:1px solid #e0b0c8;font:inherit';
  var opened = {};
  function group(title, kids) {
    var d = el('details', { style: 'margin:8px 0;border:1px solid #f0cfe0;border-radius:12px;padding:6px 10px' }, [el('summary', { style: 'font-weight:700;color:#c23a78;cursor:pointer;padding:4px 0' }, [title])].concat(kids));
    d.open = !!opened[title];
    d.ontoggle = function () { opened[title] = d.open; };
    return d;
  }
  function set(k, v) { c[k] = v; save(); apply(); }
  function chk(label, k) { var i = el('input', { type: 'checkbox', style: 'accent-color:#e0558f;width:18px;height:18px' }); i.checked = !!c[k]; i.onchange = function () { set(k, i.checked); }; return el('label', { style: 'display:flex;gap:10px;align-items:center;margin:8px 0' }, [i, label]); }
  function sld(label, k, min, max, fmt) {
    var f = fmt || String, b = el('b', {}, [f(c[k])]);
    var i = el('input', { type: 'range', min: min, max: max, value: c[k], style: 'width:100%;accent-color:#e0558f' });
    i.oninput = function () { b.textContent = f(+i.value); set(k, +i.value); };
    return el('label', { style: 'display:block;margin:8px 0' }, [el('div', { style: 'display:flex;justify-content:space-between' }, [label, b]), i]);
  }
  function pick(label, k, names) {
    var s = el('select', { style: INPUT }, names.map(function (n) { return el('option', { value: n }, [n]); }));
    s.value = c[k]; s.onchange = function () { set(k, s.value); };
    return el('label', { style: 'display:block;margin:8px 0' }, [label, s]);
  }
  function btn(t, fn, soft) { var b = el('button', { style: 'border:0;border-radius:10px;padding:8px 11px;margin:3px;font:inherit;cursor:pointer;' + (soft ? 'background:#f3d3e3;color:#5a1c3c' : 'background:#e0558f;color:#fff') }, [t]); b.onclick = fn; return b; }
  function look() { var o = Object.assign({}, c); delete o.slots; delete o.wall; delete o.quick; delete o.css; delete o.caught; delete o.baskets; return { plus: o, fall: U.look() }; }
  function useLook(d) {
    var p = d && d.plus; if (!p || typeof p !== 'object') throw new Error('bad');
    Object.keys(DEF).forEach(function (k) { if (['slots', 'wall', 'quick', 'css', 'caught', 'baskets'].indexOf(k) < 0 && typeof p[k] === typeof DEF[k]) c[k] = p[k]; });
    save(); apply(); U.setLook(d.fall || {});
  }
  function theme(name) { var t = THEMES[name]; c.colors = {}; if (t) COLORS.forEach(function (k, i) { c.colors[k[0]] = t[i]; }); save(); apply(); U.rerender(); }
  function rnd(a) { return a[Math.random() * a.length | 0]; }
  function magic() {
    var names = Object.keys(THEMES), name = rnd(names);
    c.radius = rnd([4, 10, 16, 22]); c.avatar = rnd(Object.keys(SHAPES)); c.font = rnd(['Обычный', 'Системный', 'Округлый', 'С засечками']);
    theme(name); U.setLook({ on: true, mode: rnd(['poppies', 'snow', 'bubbles', 'hearts', 'stars', 'umbi']) }); toast('✨ ' + name);
  }
  function wallpaper(file) {
    var url = URL.createObjectURL(file), im = new Image();
    im.onload = function () {
      var k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas');
      cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k);
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
      c.wall = cv.toDataURL('image/jpeg', .82); c.wallOn = true; save(); apply(); U.rerender();
    };
    im.onerror = function () { URL.revokeObjectURL(url); toast('Не удалось открыть картинку'); };
    im.src = url;
  }

  var focusEnd = 0, focusTick = 0;
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function countSent() {
    var t = todayKey();
    if (c.sentDate !== t) { c.sentDate = t; c.sentCount = 0; }
    c.sentCount++; save();
  }
  function startFocus(mins) {
    clearInterval(focusTick);
    if (!mins) { focusEnd = 0; toast('Таймер остановлен'); U.rerender(); return; }
    focusEnd = Date.now() + mins * 60000;
    toast('Фокус на ' + mins + ' мин запущен');
    focusTick = setInterval(function () {
      if (!focusEnd) { clearInterval(focusTick); return; }
      if (Date.now() >= focusEnd) {
        focusEnd = 0; clearInterval(focusTick);
        toast('⏰ Таймер фокуса завершён!');
      }
    }, 1000);
    U.rerender();
  }

  function render(panel) {
    panel.appendChild(el('div', { style: 'font-weight:800;margin:18px 0 4px;font-size:17px' }, ['Umbra Plus']));
    var search = el('input', { placeholder: '🔎 Поиск по настройкам Umbra Plus…', style: INPUT + ';margin:6px 0' });
    var groupsWrap = el('div', {});
    search.oninput = function () {
      var q = search.value.trim().toLowerCase();
      Array.prototype.forEach.call(groupsWrap.children, function (d) {
        var hit = !q || d.textContent.toLowerCase().indexOf(q) >= 0;
        d.style.display = hit ? '' : 'none';
        if (q && hit && d.tagName === 'DETAILS') d.open = true;
      });
    };
    panel.appendChild(search);
    panel.appendChild(btn('✨ Магия: случайный вид', magic));
    panel.appendChild(groupsWrap);

    var themes = Object.keys(THEMES).map(function (n) {
      var b = btn(n, function () { theme(n); }, true); b.style.background = THEMES[n][2]; b.style.color = THEMES[n][5]; b.style.border = '2px solid ' + THEMES[n][0]; return b;
    });
    var pickers = COLORS.map(function (k) {
      var i = el('input', { type: 'color', value: c.colors[k[0]] || '#888888' });
      i.oninput = function () { c.colors[k[0]] = i.value; save(); apply(); };
      return el('label', { style: 'display:flex;justify-content:space-between;align-items:center;margin:5px 0' }, [k[1], i]);
    });
    groupsWrap.appendChild(group('Темы и цвета (' + Object.keys(THEMES).length + ')', themes.concat(pickers, [btn('Вернуть цвета Telegram', function () { theme(null); }, true)])));

    var file = el('input', { type: 'file', accept: 'image/*', style: 'display:none' });
    file.onchange = function () { if (file.files[0]) wallpaper(file.files[0]); file.value = ''; };
    groupsWrap.appendChild(group('Обои чата', [file, btn('Выбрать из галереи', function () { file.click(); }), btn('Убрать', function () { set('wall', ''); }, true),
      chk('Показывать мои обои', 'wallOn'), sld('Затемнение', 'wallDim', 0, 80), sld('Размытие', 'wallBlur', 0, 30)]));

    groupsWrap.appendChild(group('Сообщения и шрифт', [
      sld('Скругление', 'radius', -1, 28, function (v) { return v < 0 ? 'как было' : v + ' px'; }),
      sld('Плотность пузырей', 'bubbleOpacity', 30, 100, function (v) { return v + '%'; }),
      sld('Тень', 'bubbleShadow', 0, 24), sld('Рамка', 'bubbleBorder', 0, 4),
      sld('Размер текста', 'msgSize', 0, 28, function (v) { return v ? v + ' px' : 'как было'; }),
      sld('Расстояние между буквами', 'letter', -5, 30), pick('Шрифт', 'font', Object.keys(FONTS)),
      chk('Аккуратные блоки кода (mono)', 'monoCode'), chk('Крупные одиночные эмодзи', 'bigEmoji')]));

    var ring = el('input', { type: 'color', value: c.ringColor }); ring.oninput = function () { set('ringColor', ring.value); };
    groupsWrap.appendChild(group('Аватарки и интерфейс', [pick('Форма аватарок', 'avatar', Object.keys(SHAPES)), chk('Кольцо вокруг', 'ring'),
      el('label', {}, ['Цвет кольца ', ring]), chk('Чёрно-белые аватарки', 'avatarGray'), chk('Компактный список', 'compact'), chk('Крупные названия', 'bigTitles'), chk('Скрыть превью сообщений', 'noPreview'),
      chk('Скрыть полосу прокрутки', 'hideScroll'), chk('Плавная прокрутка', 'smoothScroll'), chk('Отзеркалить: чаты справа', 'mirrorChat'), chk('Чёрно-белый интерфейс', 'grayscaleUI')]));

    groupsWrap.appendChild(group('Приватность от чужих глаз', [chk('Размыть текст сообщений', 'blurText'), chk('Размыть имена', 'blurNames'), chk('Размыть аватарки', 'blurAvatars'),
      chk('Размыть фото и видео', 'blurMedia'), chk('Размыть превью в списке', 'blurList'), chk('Скрыть индикатор «печатает…»', 'hideTyping'),
      chk('Размыть всё, когда ушёл в другое окно', 'blurAway'), chk('Затемнять окно без фокуса', 'dimInactive'), chk('Двойной Esc / Alt+P прячет экран', 'boss'),
      btn('Спрятать экран сейчас', function () { toggleHide(); }, true),
      el('small', { style: 'display:block;opacity:.7' }, ['Наведи или задержи палец, чтобы увидеть.'])]));

    var list = c.quick.map(function (t, i) { return el('div', { style: 'display:flex;gap:6px;align-items:center;margin:4px 0' }, [el('span', { style: 'flex:1;word-break:break-word' }, [t]), btn('×', function () { c.quick.splice(i, 1); save(); U.rerender(); }, true)]); });
    var nq = el('textarea', { rows: 2, placeholder: 'Новый быстрый ответ', style: INPUT });
    groupsWrap.appendChild(group('Быстрые ответы и стили текста', [chk('Кнопка ⚡ в чате', 'quickBtn')].concat(list, [nq, btn('Добавить', function () { if (nq.value.trim()) { c.quick.push(nq.value.trim()); save(); U.rerender(); } })])));

    var noteArea = el('textarea', { rows: 4, placeholder: 'Личная заметка или черновик…', style: INPUT }); noteArea.value = c.note || '';
    noteArea.oninput = function () { c.note = noteArea.value; save(); };
    var sentToday = c.sentDate === todayKey() ? c.sentCount : 0;
    groupsWrap.appendChild(group('Заметки и статистика', [
      noteArea,
      el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-top:6px' }, [
        btn('Вставить в чат', function () { if (c.note && c.note.trim()) put(c.note.trim()); else toast('Заметка пуста'); }),
        btn('Очистить', function () { c.note = ''; noteArea.value = ''; save(); }, true)]),
      el('div', { style: 'margin-top:8px;opacity:.85' }, ['Отправлено сегодня (в этом браузере): ', el('b', {}, [String(sentToday)])]),
      btn('Сбросить счётчик', function () { c.sentCount = 0; c.sentDate = todayKey(); save(); U.rerender(); }, true)]));

    var tc = el('input', { value: c.trailChar, maxlength: 4, style: INPUT }); tc.oninput = function () { set('trailChar', tc.value); };
    var rem = focusEnd ? Math.max(0, Math.ceil((focusEnd - Date.now()) / 60000)) + ' мин осталось' : 'не запущен';
    groupsWrap.appendChild(group('Развлечения и фокус', [chk('Игра: лови падающее пальцем, 3 штуки = корзинка', 'game'),
      el('div', {}, ['Собрано корзинок: ' + c.baskets]), chk('Шлейф за курсором', 'trail'), el('label', {}, ['Символ шлейфа', tc]),
      el('div', { style: 'margin-top:8px;font-weight:700;color:#c23a78' }, ['Таймер фокуса: ' + rem]),
      el('div', { style: 'display:flex;flex-wrap:wrap;gap:4px' }, [
        btn('5 мин', function () { startFocus(5); }, true), btn('15 мин', function () { startFocus(15); }, true),
        btn('25 мин', function () { startFocus(25); }, true), btn('Стоп', function () { startFocus(0); }, true)])]));

    var slots = [0, 1, 2, 3, 4].map(function (i) {
      return el('div', { style: 'display:flex;align-items:center;gap:6px' }, [el('span', { style: 'flex:1' }, ['Образ ' + (i + 1) + (c.slots[i] ? '' : ' (пусто)')]),
        btn('Сохранить', function () { c.slots[i] = look(); save(); U.rerender(); }, true),
        btn('Надеть', function () { if (c.slots[i]) { useLook(c.slots[i]); U.rerender(); } else toast('Пусто'); })]);
    });
    var code = el('textarea', { rows: 3, placeholder: 'Код оформления', style: INPUT });
    groupsWrap.appendChild(group('Мои образы и обмен', slots.concat([code,
      btn('Получить мой код', function () { code.value = btoa(unescape(encodeURIComponent(JSON.stringify(look())))); code.select(); }, true),
      btn('Применить код', function () { try { useLook(JSON.parse(decodeURIComponent(escape(atob(code.value.trim()))))); U.rerender(); toast('Готово'); } catch (e) { toast('Код не подошёл'); } })])));

    var area = el('textarea', { rows: 5, placeholder: '.bubble-content { ... }', style: INPUT + ';font:13px monospace' }); area.value = c.css;
    groupsWrap.appendChild(group('Свой CSS (для продвинутых)', [area, btn('Применить', function () { set('css', area.value); }), btn('Очистить', function () { area.value = ''; set('css', ''); }, true),
      el('small', { style: 'display:block;opacity:.7' }, ['Вставляй только тот CSS, который понимаешь или которому доверяешь.'])]));
    panel.appendChild(btn('Сбросить Umbra Plus', function () { c = Object.assign({}, DEF, { colors: {}, quick: c.quick, slots: c.slots, note: c.note }); save(); apply(); U.rerender(); }, true));
  }

  window.__umbraPlus = { render: render, toggleHide: toggleHide, countSent: countSent, dump: function () { return c; }, restore: function (d) { if (d) { c = Object.assign({}, DEF, d); save(); apply(); } } };
  var queued = false;
  function start() {
    apply();
    new MutationObserver(function () { if (queued) return; queued = true; setTimeout(function () { queued = false; markBg(); quickButton(); }, 200); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
