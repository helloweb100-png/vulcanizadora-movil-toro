/* ==========================================================
   Vulka Móvil Toro · script.js
   JavaScript puro, sin librerías. Todo degrada con elegancia.
   ========================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------
     ÚNICA constante del número de WhatsApp (formato 52 + 10 dígitos).
     Si queda vacía, se ocultan los botones y el envío del formulario.
     ------------------------------------------------------ */
  const WHATSAPP_NUMBER = "528115613320";

  const root = document.documentElement;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  root.classList.add('js-ok');

  /* ------------------------------------------------------
     WhatsApp
     ------------------------------------------------------ */
  function waLink(msg) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg || '');
  }
  function setWa(el, msg) {
    el.dataset.wa = msg;
    el.href = waLink(msg);
  }
  function initWhatsApp() {
    const els = $$('[data-wa]');
    if (!WHATSAPP_NUMBER) {
      els.forEach(el => el.classList.add('wa-off'));
      const fab = $('#fab'); if (fab) fab.classList.add('wa-off');
      const send = $('#fSend'); if (send) send.classList.add('wa-off');
      return;
    }
    els.forEach(el => {
      el.href = waLink(el.dataset.wa);
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    });
  }
  initWhatsApp();

  /* ------------------------------------------------------
     Cargador «Encendiendo motor»
     ------------------------------------------------------ */
  const loader = $('#loader');
  let readyDone = false;
  function setReady() {
    if (readyDone) return;
    readyDone = true;
    root.classList.add('is-ready');
  }
  (function runLoader() {
    if (!loader || reduce) { setReady(); if (loader) loader.remove(); return; }
    const num = $('#loaderNum'), txt = $('#loaderTxt'), fill = $('#loaderFill'), wheel = $('#loaderWheel');
    const t0 = performance.now(), dur = 1400;
    let swapped = false;
    function step(now) {
      const t = clamp((now - t0) / dur, 0, 1);
      const v = Math.round(ease(t) * 100);
      if (num) num.textContent = String(v).padStart(3, '0');
      if (fill) fill.style.width = v + '%';
      if (wheel) wheel.style.left = v + '%';
      if (!swapped && now - t0 >= 1500) { swapped = true; if (txt) txt.textContent = 'LISTO. VAMOS.'; }
      if (t < 1 || now - t0 < 1500) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    setTimeout(() => { if (txt) txt.textContent = 'LISTO. VAMOS.'; if (num) num.textContent = '100'; }, 1500);
    setTimeout(() => { loader.classList.add('is-leaving'); setTimeout(setReady, 150); }, 1600);
    setTimeout(() => { if (loader.parentNode) loader.remove(); }, 2200);
    setTimeout(setReady, 2200); // seguro
  })();

  /* ------------------------------------------------------
     Hero: dividir el H1 en letras / palabras
     ------------------------------------------------------ */
  (function splitH1() {
    let n = 0;
    $$('.h1-line[data-split]').forEach(line => {
      const mode = line.dataset.split;
      const nodes = Array.from(line.childNodes).filter(nd => nd.nodeType === 3 && nd.textContent.trim());
      nodes.forEach(nd => {
        const text = nd.textContent.trim();
        const frag = document.createDocumentFragment();
        const sr = document.createElement('span');
        sr.textContent = text;
        sr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
        frag.appendChild(sr);
        text.split(/\s+/).forEach(word => {
          const w = document.createElement('span');
          w.className = 'w';
          w.setAttribute('aria-hidden', 'true');
          if (mode === 'chars') {
            Array.from(word).forEach(ch => {
              const c = document.createElement('span');
              c.className = 'c';
              c.style.setProperty('--i', n++);
              c.textContent = ch;
              w.appendChild(c);
            });
          } else {
            const g = document.createElement('span');
            g.className = 'gw';
            g.style.setProperty('--i', 14 + (n++ - 14 > 0 ? 0 : 0) + n);
            g.textContent = word;
            w.appendChild(g);
          }
          frag.appendChild(w);
        });
        line.replaceChild(frag, nd);
      });
    });
  })();

  /* ------------------------------------------------------
     Revelados a prueba de fallos
     ------------------------------------------------------ */
  const revealEls = $$('[data-reveal]');
  function reveal(el) { el.classList.add('is-in'); }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
    }, { threshold: .12 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(reveal);
  }
  function revealByGeometry() {
    const vh = window.innerHeight;
    revealEls.forEach(el => {
      if (el.classList.contains('is-in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .96 && r.bottom > 0) reveal(el);
    });
  }
  // Respaldo definitivo: a los 2 s, 4 s y 7 s de cargar
  [2000, 4000, 7000].forEach(ms => setTimeout(revealByGeometry, ms));
  if (reduce) revealEls.forEach(reveal);

  /* ------------------------------------------------------
     Manifiesto: encendido palabra por palabra
     ------------------------------------------------------ */
  const wordItems = [];
  const bigText = $('[data-words]');
  if (bigText) {
    const kids = Array.from(bigText.childNodes);
    kids.forEach(nd => {
      if (nd.nodeType === 3) {
        const parts = nd.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          const s = document.createElement('span');
          s.className = 'wd'; s.textContent = p;
          frag.appendChild(s); wordItems.push(s);
        });
        bigText.replaceChild(frag, nd);
      } else if (nd.nodeType === 1 && nd.classList.contains('pill')) {
        wordItems.push(nd);
      }
    });
    if (reduce) wordItems.forEach(w => w.classList.add('on'));
  }

  /* ------------------------------------------------------
     Elementos del motor de scroll
     ------------------------------------------------------ */
  const hdr = $('#hdr');
  const progFill = $('#progFill'), progWheel = $('#progWheel');
  const scrubs = $$('[data-scrub]');
  const steps = $$('[data-step]');
  const howSec = $('#como-funciona');
  const readNum = $('#readNum');
  const expand = $('#donde');
  const expFrame = expand && $('.expand__frame', expand);
  const expBg = $('#expBg');
  const expTexts = expand ? $$('[data-exp]', expand) : [];
  const navLinks = $$('.nav a');
  const navSecs = navLinks.map(a => $(a.getAttribute('href')));
  const tapes = $$('[data-tape]');
  let tapeAnims = [];
  let lastY = window.scrollY, vel = 0, ticking = false, loopOn = false;

  // Ticks del manómetro
  (function ticks() {
    const g = $('#gTicks'); if (!g) return;
    let h = '';
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI * (1 - i / 20);
      const big = i % 5 === 0;
      const r1 = big ? 86 : 88, r2 = 95;
      h += '<line x1="' + (100 + r1 * Math.cos(a)).toFixed(1) + '" y1="' + (100 - r1 * Math.sin(a)).toFixed(1) + '" x2="' + (100 + r2 * Math.cos(a)).toFixed(1) + '" y2="' + (100 - r2 * Math.sin(a)).toFixed(1) + '" stroke="' + (big ? '#F5F5F2' : '#6b6b73') + '" stroke-width="' + (big ? 2 : 1.2) + '"/>';
    }
    g.innerHTML = h;
  })();

  function progressOf(el, mode) {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    if (mode === 'sticky') return clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
    if (mode === 'steps') return clamp((vh * .55 - r.top) / Math.max(1, r.height - vh * .15), 0, 1);
    return clamp((vh - r.top) / (vh + r.height), 0, 1);
  }

  function update() {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const doc = Math.max(1, document.documentElement.scrollHeight - vh);
    const pg = clamp(y / doc, 0, 1);

    if (hdr) hdr.classList.toggle('is-s', y > 30);
    if (progFill) progFill.style.transform = 'scaleX(' + pg.toFixed(4) + ')';
    if (progWheel) progWheel.style.transform = 'translateX(' + (pg * window.innerWidth).toFixed(1) + 'px)';

    // velocidad de scroll → marquees
    vel = vel * .85 + Math.abs(y - lastY) * .15;
    lastY = y;
    if (tapeAnims.length) {
      const rate = 1 + Math.min(vel * .35, 7);
      tapeAnims.forEach(a => { try { a.playbackRate = rate; } catch (e) {} });
    }

    // progreso de cada sección
    scrubs.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const p = progressOf(el, el.dataset.scrub);
      el.style.setProperty('--p', p.toFixed(4));
    });

    // manifiesto
    if (bigText && wordItems.length && !reduce) {
      const r = bigText.getBoundingClientRect();
      const t = clamp((vh * .82 - r.top) / (r.height + vh * .3), 0, 1);
      const n = wordItems.length;
      wordItems.forEach((w, i) => w.classList.toggle('on', t > i / n));
    }

    // cómo funciona: pasos, lectura y color
    if (howSec) {
      const p = parseFloat(howSec.style.getPropertyValue('--p')) || 0;
      if (readNum) {
        readNum.textContent = String(Math.round(p * 100)).padStart(2, '0');
        readNum.style.setProperty('--c', p < .33 ? '#E3121B' : p < .66 ? '#FFC400' : '#F5F5F2');
      }
      let best = null, bd = Infinity;
      steps.forEach(s => {
        const r = s.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - vh * .6);
        if (d < bd) { bd = d; best = s; }
      });
      steps.forEach(s => s.classList.toggle('is-active', s === best));
    }

    // foto que se abre
    if (expand && expFrame) {
      const p = progressOf(expand, 'sticky');
      const e = ease(clamp(p / .7, 0, 1));
      if (!reduce) expFrame.style.setProperty('--e', e.toFixed(4));
      if (expBg && !reduce) expBg.style.setProperty('--bgx', (-p * Math.max(0, expBg.scrollWidth - window.innerWidth * .4)).toFixed(1));
      expTexts.forEach(t => {
        const lvl = t.dataset.exp === '1' ? .45 : .8;
        t.classList.toggle('on', p > lvl || reduce);
      });
    }

    // enlace activo del menú
    if (navSecs.length) {
      let cur = -1;
      navSecs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * .4) cur = i; });
      navLinks.forEach((a, i) => a.classList.toggle('is-cur', i === cur));
    }

    revealByGeometry();
    maybeShowTip(pg);

    if (vel > .05 && !loopOn) { loopOn = true; requestAnimationFrame(decay); }
  }
  function decay() {
    if (vel > .05) { schedule(); requestAnimationFrame(decay); } else { loopOn = false; vel = 0; schedule(); }
  }
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', () => { schedule(); setTimeout(schedule, 2000); });
  schedule();

  /* ------------------------------------------------------
     Marquees: cinta de peligro y galería
     ------------------------------------------------------ */
  (function marquees() {
    // Galería: duplicar contenido para un bucle perfecto
    $$('.row__track[data-marq]').forEach(track => {
      const orig = Array.from(track.children);
      track.style.setProperty('--dur', track.dataset.marq + 's');
      const origW = orig.reduce((a, el) => a + el.getBoundingClientRect().width + 16, 0) || 1200;
      let sets = 1;
      while (sets * origW < window.innerWidth * 1.2 && sets < 5) sets++;
      const half = document.createDocumentFragment();
      for (let s = 1; s < sets; s++) orig.forEach(el => half.appendChild(cloneItem(el)));
      track.appendChild(half);
      const all = Array.from(track.children);
      all.forEach(el => track.appendChild(cloneItem(el)));
    });
    function cloneItem(el) {
      const c = el.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.tabIndex = -1;
      return c;
    }
    if (reduce) return;
    tapeAnims = [];
    tapes.forEach(t => { try { const a = t.getAnimations()[0]; if (a) tapeAnims.push(a); } catch (e) {} });
  })();

  /* ------------------------------------------------------
     Menú móvil
     ------------------------------------------------------ */
  (function menu() {
    const b = $('#burger'), m = $('#menu');
    if (!b || !m) return;
    function set(open) {
      b.setAttribute('aria-expanded', String(open));
      b.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      m.classList.toggle('is-open', open);
      m.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    }
    b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
    m.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && m.classList.contains('is-open')) { set(false); b.focus(); } });
    window.matchMedia('(min-width:1000px)').addEventListener('change', ev => { if (ev.matches) set(false); });
  })();

  /* ------------------------------------------------------
     Brasas del hero (canvas)
     ------------------------------------------------------ */
  (function embers() {
    const cv = $('#embers');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, ps = [], visible = true, running = false, nextSpark = 0;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.max(1, W * dpr); cv.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function mk(fast, anywhere) {
      return {
        x: Math.random() * W, y: anywhere ? Math.random() * H : H + 10,
        r: 1 + Math.random() * 2.4, vy: (fast ? 1.6 : .25) + Math.random() * (fast ? 1.4 : .7),
        ph: Math.random() * 6.28, amp: 8 + Math.random() * 22, sp: .01 + Math.random() * .02,
        life: anywhere ? Math.random() : 1, dec: .0018 + Math.random() * .003, hue: 5 + Math.random() * 45, x0: 0
      };
    }
    function init() {
      size();
      const n = window.innerWidth < 768 ? 30 : 70;
      ps = [];
      for (let i = 0; i < n; i++) { const p = mk(false, true); p.x0 = p.x; ps.push(p); }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ps.forEach(p => {
        const a = clamp(p.life, 0, 1);
        const x = p.x0 + Math.sin(p.ph) * p.amp;
        ctx.beginPath();
        ctx.fillStyle = 'hsla(' + p.hue + ',100%,55%,' + a.toFixed(3) + ')';
        ctx.shadowColor = 'hsla(' + p.hue + ',100%,55%,.9)';
        ctx.shadowBlur = 10;
        ctx.arc(x, p.y, Math.max(.2, p.r * (.4 + .6 * a)), 0, 6.283);
        ctx.fill();
      });
    }
    function stepP(now) {
      ps.forEach((p, i) => {
        p.y -= p.vy; p.ph += p.sp; p.life -= p.dec;
        if (p.life <= 0 || p.y < -10) { const n = mk(p.vy > 1.2, false); n.x0 = n.x; ps[i] = n; }
      });
      if (now > nextSpark) {
        nextSpark = now + 3600 + Math.random() * 1200;
        for (let k = 0; k < 10; k++) { const s = mk(true, false); s.x0 = s.x; s.life = .9; ps.push(s); }
        if (ps.length > 130) ps.splice(0, ps.length - 110);
      }
    }
    function loop(now) {
      if (!running) return;
      stepP(now); draw();
      requestAnimationFrame(loop);
    }
    function start() { if (running || reduce || !visible || document.hidden) return; running = true; requestAnimationFrame(loop); }
    function stop() { running = false; }
    init(); draw();
    if (reduce) return;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(cv);
    } else start();
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { init(); draw(); }, 200); });
    start();
  })();

  /* ------------------------------------------------------
     Punteros: tilt del logo, botón magnético, tarjetas y foto de llantas
     ------------------------------------------------------ */
  if (finePointer && !reduce) {
    // Tilt del logo del hero
    (function () {
      const hero = $('#inicio'), t = $('#artTilt');
      if (!hero || !t) return;
      let tx = 0, ty = 0, cx = 0, cy = 0, active = false, raf = 0;
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - .5) * 20;
        ty = -((e.clientY - r.top) / r.height - .5) * 20;
        if (!active) { active = true; raf = requestAnimationFrame(loop); }
      });
      hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
      function loop() {
        cx = lerp(cx, tx, .08); cy = lerp(cy, ty, .08);
        t.style.transform = 'rotateY(' + cx.toFixed(2) + 'deg) rotateX(' + cy.toFixed(2) + 'deg)';
        if (Math.abs(cx - tx) < .01 && Math.abs(cy - ty) < .01 && tx === 0 && ty === 0) { active = false; return; }
        raf = requestAnimationFrame(loop);
      }
    })();

    // Botones magnéticos
    $$('[data-magnetic]').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) * .2, -8, 8);
        const dy = clamp((e.clientY - (r.top + r.height / 2)) * .2, -8, 8);
        b.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });

    // Tarjetas: foco de luz y tilt 3D
    $$('.card').forEach(c => {
      const tilt = $('.card__tilt', c);
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        c.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        if (tilt) tilt.style.transform = 'rotateX(' + ((.5 - py) * 8).toFixed(2) + 'deg) rotateY(' + ((px - .5) * 8).toFixed(2) + 'deg)';
      });
      c.addEventListener('pointerleave', () => { if (tilt) tilt.style.transform = ''; });
    });

    // Foto de llantas
    (function () {
      const v = $('.tires__vis'), f = $('#tvFrame');
      if (!v || !f) return;
      v.addEventListener('pointermove', e => {
        const r = v.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        f.style.transform = 'rotateY(' + (px * 12).toFixed(2) + 'deg) rotateX(' + (-py * 10).toFixed(2) + 'deg)';
      });
      v.addEventListener('pointerleave', () => { f.style.transform = ''; });
    })();
  }

  /* ------------------------------------------------------
     Comparador ligero / pesado
     ------------------------------------------------------ */
  (function comparator() {
    const box = $('#cmp'), range = $('#cmpRange');
    if (!box || !range) return;
    let user = false, visible = false, raf = 0;
    function set(v) { box.style.setProperty('--x', v + '%'); }
    range.addEventListener('input', () => { user = true; set(range.value); });
    ['pointerdown', 'touchstart', 'keydown', 'focus'].forEach(ev => range.addEventListener(ev, () => { user = true; }, { passive: true }));
    if (reduce) { set(50); return; }
    function loop(now) {
      if (user || !visible) { raf = 0; return; }
      const v = 50 + 20 * Math.sin(now * .0011);
      range.value = v.toFixed(1); set(v.toFixed(1));
      raf = requestAnimationFrame(loop);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => {
        visible = es[0].isIntersecting;
        if (visible && !raf && !user) raf = requestAnimationFrame(loop);
      }).observe(box);
    }
  })();

  /* ------------------------------------------------------
     Radar de cobertura
     ------------------------------------------------------ */
  (function radar() {
    const nodes = $$('.node'), chips = $$('#muni button');
    const line = $('#selLine'), cta = $('#covCta');
    if (!nodes.length) return;
    nodes.forEach(n => {
      const x = parseFloat(n.style.getPropertyValue('--x')), y = parseFloat(n.style.getPropertyValue('--y'));
      const dx = x - 50, dy = y - 50;
      const a = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
      n.style.setProperty('--pd', (a / 360 * 6).toFixed(2) + 's');
    });
    function select(name, fromChip) {
      const label = name === 'Escobedo' ? 'General Escobedo' : name;
      nodes.forEach(n => { const s = n.dataset.node === name; n.classList.toggle('is-sel', s); });
      chips.forEach(c => c.classList.toggle('is-sel', c.dataset.node === name));
      if (line) line.textContent = 'Seleccionado: ' + label + ' → Pídenos servicio aquí';
      if (cta && WHATSAPP_NUMBER) setWa(cta, 'Hola Vulka Móvil Toro, estoy en ' + label + ' y necesito que vengan por mí. Mi ubicación es: ___');
    }
    nodes.forEach(n => {
      n.setAttribute('aria-label', n.dataset.node);
      n.addEventListener('click', () => select(n.dataset.node));
      n.addEventListener('mouseenter', () => { chips.forEach(c => c.classList.toggle('is-sel', c.dataset.node === n.dataset.node)); });
    });
    chips.forEach(c => {
      c.addEventListener('click', () => select(c.dataset.node));
      c.addEventListener('mouseenter', () => nodes.forEach(n => n.classList.toggle('is-sel', n.dataset.node === c.dataset.node)));
    });
  })();

  /* ------------------------------------------------------
     Interruptor nuevas / usadas
     ------------------------------------------------------ */
  (function tiresSwitch() {
    const sw = $('#switch'), copy = $('#tiresCopy'), stamp = $('#stamp'), cta = $('#tiresCta');
    if (!sw) return;
    const btns = $$('button', sw);
    function set(mode) {
      sw.dataset.mode = mode;
      btns.forEach(b => b.setAttribute('aria-checked', String(b.dataset.mode === mode)));
      if (copy) copy.dataset.mode = mode;
      if (stamp) { stamp.textContent = mode.toUpperCase(); stamp.classList.toggle('is-used', mode === 'usadas'); }
      if (cta && WHATSAPP_NUMBER) setWa(cta, 'Hola, quiero cotizar llantas ' + mode + '. Mi vehículo es: ___ y la medida: ___');
    }
    btns.forEach(b => b.addEventListener('click', () => set(b.dataset.mode)));
    sw.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const next = sw.dataset.mode === 'nuevas' ? 'usadas' : 'nuevas';
        set(next); const nb = btns.find(b => b.dataset.mode === next); if (nb) nb.focus();
      }
    });
    set('nuevas');
  })();

  /* ------------------------------------------------------
     Galería + lightbox
     ------------------------------------------------------ */
  (function lightbox() {
    const dlg = $('#lb');
    if (!dlg) return;
    const imgEl = $('#lbImg'), cap = $('#lbCap');
    const items = $$('.row .gi').filter(g => !g.hasAttribute('aria-hidden'));
    items.sort((a, b) => (+a.dataset.i) - (+b.dataset.i));
    let idx = 0;
    function show(i) {
      idx = (i + items.length) % items.length;
      const it = items[idx];
      imgEl.src = it.dataset.src;
      const im = $('img', it);
      imgEl.alt = im ? im.alt : '';
      cap.textContent = it.dataset.cap || '';
    }
    function open(i) {
      show(i);
      if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
    }
    function close() { if (dlg.open) { typeof dlg.close === 'function' ? dlg.close() : dlg.removeAttribute('open'); } }
    document.addEventListener('click', e => {
      const g = e.target.closest('.row .gi');
      if (g) open(parseInt(g.dataset.i, 10) || 0);
    });
    $('#lbX').addEventListener('click', close);
    $('#lbP').addEventListener('click', () => show(idx - 1));
    $('#lbN').addEventListener('click', () => show(idx + 1));
    dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  })();

  /* ------------------------------------------------------
     Preguntas frecuentes con animación de altura
     ------------------------------------------------------ */
  (function faq() {
    const qs = $$('.q');
    qs.forEach(d => {
      const s = $('summary', d);
      if (!s) return;
      s.addEventListener('click', e => {
        e.preventDefault();
        if (d.classList.contains('is-open')) {
          d.classList.remove('is-open');
          setTimeout(() => { if (!d.classList.contains('is-open')) d.removeAttribute('open'); }, 420);
        } else {
          qs.forEach(o => { if (o !== d && o.classList.contains('is-open')) { o.classList.remove('is-open'); setTimeout(() => { if (!o.classList.contains('is-open')) o.removeAttribute('open'); }, 420); } });
          d.setAttribute('open', '');
          requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
        }
      });
    });
  })();

  /* ------------------------------------------------------
     Formulario → WhatsApp
     ------------------------------------------------------ */
  (function form() {
    const f = $('#wForm');
    if (!f) return;
    const msg = $('#formMsg'), ok = $('#formOk');
    function val(name) { const el = f.elements[name]; return el ? String(el.value || '').trim() : ''; }
    function mark(id, bad) { const el = $(id); if (el) el.closest('.fld').classList.toggle('is-bad', bad); }
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (ok) ok.hidden = true;
      const nombre = val('nombre'), zona = val('zona');
      mark('#fNombre', !nombre); mark('#fZona', !zona);
      if (!nombre || !zona) {
        msg.textContent = !nombre ? 'Escribe tu nombre para saber con quién hablamos.' : 'Dinos dónde estás (colonia, municipio o referencia).';
        const first = !nombre ? $('#fNombre') : $('#fZona'); if (first) first.focus();
        return;
      }
      msg.textContent = '';
      if (!WHATSAPP_NUMBER) { msg.textContent = 'Por ahora llámanos al 811 561 3320 o al 818 112 1208.'; return; }
      const veh = (f.querySelector('input[name="vehiculo"]:checked') || {}).value || 'No especificado';
      const nec = (f.querySelector('input[name="necesidad"]:checked') || {}).value || 'No especificado';
      const det = val('detalle') || 'Sin detalles adicionales';
      const text = 'Hola Vulka Móvil Toro, soy ' + nombre + '. Necesito: ' + nec + '. Vehículo: ' + veh + '. Estoy en: ' + zona + '. Detalles: ' + det + '.';
      window.open(waLink(text), '_blank', 'noopener');
      if (ok) {
        ok.hidden = false;
        const p = $('path', ok); if (p) { p.style.animation = 'none'; void p.getBoundingClientRect(); p.style.animation = ''; }
      }
    });
    $$('input[type=text]', f).forEach(i => i.addEventListener('input', () => { i.closest('.fld').classList.remove('is-bad'); msg.textContent = ''; }));
  })();

  /* ------------------------------------------------------
     Etiqueta del botón flotante
     ------------------------------------------------------ */
  let tipShown = false;
  function maybeShowTip(pg) {
    if (tipShown || !WHATSAPP_NUMBER) return;
    if (pg > .3) showTip();
  }
  function showTip() {
    if (tipShown) return;
    tipShown = true;
    const t = $('#fabTip'); if (!t) return;
    t.classList.add('is-show');
    setTimeout(() => t.classList.remove('is-show'), 7000);
  }
  setTimeout(() => { if (WHATSAPP_NUMBER) showTip(); }, 5000);

})();
