/* Umbra web layer - PolyForm Noncommercial License 1.0.0, see LICENSE.md and NOTICE.md.
   Customisation panel for the web client: falling pictures from your gallery, tint, accent colour, side decoration. */
(function () {
  'use strict';
  var KEY = 'umbra_web_cfg_v1';
  var MAXPICS = 12;
  var DEF = {
    on: false, mode: 'poppies', pics: [], sel: [], count: 28, size: 34, speed: 50, sway: 40, spin: 40, opacity: 90,
    blur: 0, amoled: false, msn: false, noSep: false, nameSat: 100, antiCaps: false, tidy: false, smartPunct: false, tint: 0, tintColor: '#ff7eb6', accent: '', edgeOn: false, edgeSize: 90, edgeOpacity: 55, edgePic: -1, fps60: true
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
    }
  };
  var MODES = [['poppies', 'Маки'], ['snow', 'Снег'], ['rain', 'Дождь'], ['lightning', 'Молния'], ['bubbles', 'Пузыри'], ['hearts', 'Сердечки'], ['stars', 'Звёзды'], ['custom', 'Мои картинки']];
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
    if (cfg.antiCaps) t = t.replace(/[A-ZА-ЯЁ]{4,}/g, function (w) { return w.toLowerCase(); });
    if (cfg.tidy) t = t.replace(/[ \t]{2,}/g, ' ').replace(/ +([,.!?;:])/g, '$1');
    if (cfg.smartPunct) t = t.replace(/\.\.\./g, '…').replace(/ -- | - /g, ' — ').replace(/"([^"\n]+)"/g, '«$1»');
    return t;
  }
  function fixInput() {
    if (!(cfg.antiCaps || cfg.tidy || cfg.smartPunct)) return;
    var box = document.querySelector('.chat-input .input-message-input[contenteditable="true"]') || document.querySelector('.input-message-input[contenteditable="true"]');
    if (!box) return;
    var w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (node) {
      var parts = node.nodeValue.split(/(\S*(?:\/\/|@)\S*)/);
      var v = parts.map(function (x, k) { return k % 2 ? x : fixText(x); }).join('');
      if (v !== node.nodeValue) node.nodeValue = v;
    });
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
    var data = JSON.stringify({ cfg: cfg, plugins: plugins });
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = 'umbra-settings.json'; a.click();
  }
  function importCfg(file) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result); cfg = Object.assign({}, DEF, d.cfg || {}); plugins = d.plugins || [];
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
      el('b', { style: 'font-size:18px' }, ['Umbra: оформление']), btn('✕', function () { panel.style.display = 'none'; }, 'padding:4px 10px;background:#ccc;color:#333')]));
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
    panel.appendChild(check('Убирать лишние пробелы', 'tidy'));
    panel.appendChild(check('Умная пунктуация: … — «кавычки»', 'smartPunct'));
    panel.appendChild(el('small', { style: 'display:block;opacity:.7' }, ['Правки применяются в момент отправки сообщения.']));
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
    watchSettings();
  }
  function togglePanel(forceOpen) {
    var open = forceOpen === true || panel.style.display === 'none';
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
  function boot() { keepStorage(); mirrorCookie(); ui(); applyAll(); runPlugins(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
