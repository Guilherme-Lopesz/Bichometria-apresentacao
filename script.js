/* Bichometria · página de recrutamento */
(function () {
  'use strict';
  var cfg = window.BICHOMETRIA || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Links configuráveis (formulário, atualizações, site, GitHub) */
  $$('[data-link]').forEach(function (a) {
    var url = cfg[a.dataset.link];
    if (url && url !== '#') a.setAttribute('href', url);
    if (url && url !== '#' && /^https?:/.test(url)) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
  });

  /* Tema claro/escuro */
  var root = document.documentElement;
  var themeBtn = $('#theme-toggle');
  themeBtn.addEventListener('click', function () {
    var next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    try { localStorage.setItem('bichometria-theme', next); } catch (e) {}
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'light' ? '#F7F3EA' : '#171613');
  });

  /* Menu móvel */
  var menuBtn = $('#menu-toggle'), mobileNav = $('#mobile-nav');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    mobileNav.hidden = !open;
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', mobileNav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* Cabeçalho: borda ao rolar + barra de progresso da leitura */
  var header = $('#site-header'), bar = $('#progress'), ticking = false;
  function onScroll() {
    var y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('scrolled', y > 8);
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    ticking = false;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* Item ativo do menu */
  var navLinks = $$('[data-nav]');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['problema', 'frentes', 'beneficios', 'duvidas'].forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });

    /* CTA fixo no celular: aparece depois do hero e some quando o formulário está à vista */
    var sticky = $('#sticky-cta'), heroVisible = true, ctaVisible = false;
    function updateSticky() { sticky.classList.toggle('show', !heroVisible && !ctaVisible); }
    new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; updateSticky(); }, { threshold: 0.15 }).observe($('#inicio'));
    new IntersectionObserver(function (e) { ctaVisible = e[0].isIntersecting; updateSticky(); }, { threshold: 0.1 }).observe($('#participar'));

    /* Lista "Já existe": os itens são marcados quando entram na tela */
    var ledger = $('.ledger');
    var lo = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { ledger.classList.add('in'); lo.disconnect(); }
    }, { threshold: 0.35 });
    lo.observe(ledger);
  } else {
    $('.ledger').classList.add('in');
  }

  /* Comparador foto / leitura da IA */
  var cmp = $('#compare'), range = $('#compare-range');
  function setPos(v) { cmp.style.setProperty('--pos', v + '%'); }
  range.addEventListener('input', function () { setPos(range.value); });
  if (!reduced && 'IntersectionObserver' in window) {
    /* Um convite único: a linha balança uma vez ao entrar na tela */
    var hinted = false, touched = false;
    range.addEventListener('pointerdown', function () { touched = true; });
    new IntersectionObserver(function (e, obs) {
      if (!e[0].isIntersecting || hinted) return;
      hinted = true; obs.disconnect();
      var t0 = performance.now(), dur = 1400;
      (function step(t) {
        if (touched) return;
        var k = Math.min(1, (t - t0) / dur);
        var v = 50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k);
        range.value = v; setPos(v);
        if (k < 1) requestAnimationFrame(step); else { range.value = 50; setPos(50); }
      })(t0);
    }, { threshold: 0.6 }).observe(cmp);
  }

  /* Abas das frentes (setas, Home e End funcionam) */
  var tabs = $$('[role="tab"]');
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    if (tab.scrollIntoView && innerWidth < 960) tab.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { select(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var k = e.key, n = tabs.length, to = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') to = (i + 1) % n;
      else if (k === 'ArrowUp' || k === 'ArrowLeft') to = (i - 1 + n) % n;
      else if (k === 'Home') to = 0;
      else if (k === 'End') to = n - 1;
      if (to !== null) { e.preventDefault(); select(tabs[to], true); }
    });
  });
})();

/* ==========================================================================
   Movimento · efeitos com propósito
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = matchMedia('(hover: hover)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* 1. Título do hero entra palavra por palavra */
  var h1 = $('.hero h1');
  if (h1 && !reduced) {
    var txt = h1.textContent.trim();
    h1.setAttribute('aria-label', txt);
    h1.innerHTML = txt.split(/\s+/).map(function (w, i) {
      return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w + '</span></span>';
    }).join(' ');
  }

  /* 2. Brilho no botão principal */
  if (!reduced) $$('.hero .btn-primary, .sticky-cta .btn, .cta .btn-dark').forEach(function (b) { b.classList.add('btn-shine'); });

  /* 3. Contador 0 → 2.048 no rótulo do hero */
  var emb = $('#emb');
  if (emb && !reduced) {
    emb.textContent = '0';
    setTimeout(function () {
      var t0 = performance.now(), dur = 1500;
      (function tick(t) {
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        emb.textContent = Math.round(2048 * e).toLocaleString('pt-BR');
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    }, 3100);
  }

  /* 4. Rede de pontos conectados no fundo do hero */
  var cv = $('#net');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), w = 0, h = 0, pts = [], ptr = { x: -999, y: -999 }, raf = 0, visible = true;
    var hero = $('#inicio');
    var rgb = function () { return root.dataset.theme === 'light' ? '138,90,32' : '213,168,90'; };
    function size() {
      var r = hero.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(64, Math.max(24, (w * h) / 22000)));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28 });
    }
    function frame() {
      ctx.clearRect(0, 0, w, h);
      var c = rgb(), link = Math.min(150, Math.max(90, w / 6));
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (!reduced) {
          var dx = ptr.x - p.x, dy = ptr.y - p.y, d = Math.hypot(dx, dy);
          if (d < 180 && d > 1) { p.vx += dx / d * .012; p.vy += dy / d * .012; }
          p.vx *= .985; p.vy *= .985;
          if (Math.abs(p.vx) < .06) p.vx += (Math.random() - .5) * .02;
          if (Math.abs(p.vy) < .06) p.vy += (Math.random() - .5) * .02;
          p.x += p.vx; p.y += p.vy;
          if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
          if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;
        }
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dd = Math.hypot(p.x - q.x, p.y - q.y);
          if (dd < link) { ctx.strokeStyle = 'rgba(' + c + ',' + ((1 - dd / link) * .3).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        var near = Math.hypot(ptr.x - p.x, ptr.y - p.y) < 160;
        if (near) { ctx.strokeStyle = 'rgba(' + c + ',.5)'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ptr.x, ptr.y); ctx.stroke(); }
        ctx.fillStyle = 'rgba(' + c + ',' + (near ? .95 : .55) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, near ? 2.4 : 1.7, 0, 6.2832); ctx.fill();
      }
      if (!reduced && visible && !document.hidden) raf = requestAnimationFrame(frame); else raf = 0;
    }
    function start() { if (!raf && !reduced) raf = requestAnimationFrame(frame); }
    size(); frame();
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); frame(); }, 200); });
    hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', function () { ptr.x = ptr.y = -999; });
    hero.addEventListener('pointerup', function () { ptr.x = ptr.y = -999; });
    document.addEventListener('visibilitychange', start);
    if (hasIO) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); }, { threshold: 0 }).observe(hero);
  }

  /* 5. Inclinação 3D da figura (só com mouse) */
  var fig = $('#hero-figure');
  if (fig && canHover && !reduced) {
    fig.addEventListener('pointermove', function (e) {
      var r = fig.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      fig.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg');
      fig.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
    });
    fig.addEventListener('pointerleave', function () { fig.style.setProperty('--ry', '0deg'); fig.style.setProperty('--rx', '0deg'); });
  }

  /* 6. Parallax na rolagem (figura do hero e foto de campo) */
  var field = $('.field-figure img'), ticking = false;
  function parallax() {
    var y = window.scrollY;
    if (fig && y < 900) fig.style.setProperty('--ty', (-Math.min(y, 600) * .07).toFixed(1) + 'px');
    if (field) {
      var r = field.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) {
        var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        field.style.setProperty('--py', (p * -34).toFixed(1) + 'px');
      }
    }
    ticking = false;
  }
  if (!reduced) {
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true });
    parallax();
  }

  /* 7. Revelações em cascata ao rolar */
  var groups = [
    ['.section-head', '> *'], ['.gaps', '> li'], ['.split-copy', '> *'], ['.benefits', '> article'],
    ['.ledger', '> .ledger-col'], ['.faq', '> details'], ['.steps', '> li'], ['.cta .container > div:first-child', '> *']
  ];
  var singles = ['.pull', '.compare', '.field-figure', '.tabs', '#base .note', '#frentes .note'];
  var items = [];
  groups.forEach(function (g) {
    $$(g[0]).forEach(function (parent) {
      $$(':scope ' + g[1], parent).forEach(function (el, i) { el.style.setProperty('--d', (i * .09).toFixed(2) + 's'); items.push(el); });
    });
  });
  singles.forEach(function (s) { $$(s).forEach(function (el) { items.push(el); }); });
  items.forEach(function (el) { el.classList.add('reveal'); });
  if (hasIO && !reduced) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
    /* garantia: nada fica invisível se algo falhar */
    setTimeout(function () { items.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); }); }, 2500);
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* 8. Brilho que segue o dedo ou o mouse */
  $$('.ledger-col, .panels').forEach(function (el) {
    el.classList.add('spot');
    function move(e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      el.classList.add('lit');
    }
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerdown', move);
    el.addEventListener('pointerleave', function () { el.classList.remove('lit'); });
    el.addEventListener('pointerup', function () { setTimeout(function () { el.classList.remove('lit'); }, 500); });
  });
})();
