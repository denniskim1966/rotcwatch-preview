/* ==========================================================================
   R-WATCH · Xentra Watches — site behaviour
   브랜드/법인 표기를 바꿀 때는 아래 BRAND 한 곳만 고치면 모든 페이지에 반영됩니다.
   ========================================================================== */
window.XENTRA_BRAND = {
  name: 'Xentra Watches',
  legal: 'Xentra Watches · A division of Xentra C&A Partners',
  maker: 'Xentra Watches (Xentra C&A Partners)',
  phone: '010-8528-2436',
  office: '031-789-2901',
  email: 'contact@rotcwatch.com'
};

(function () {
  'use strict';
  var B = window.XENTRA_BRAND;

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---------- brand tokens ---------- */
  function applyBrand() {
    $$('[data-brand]').forEach(function (el) {
      var k = el.getAttribute('data-brand');
      if (B[k]) el.textContent = B[k];
    });
  }

  /* ---------- header scrolled state ---------- */
  var header = $('.site-header');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile drawer ---------- */
  var toggle = $('.nav-toggle');
  var drawer = $('.drawer');
  function setDrawer(open) {
    if (!toggle || !drawer) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.classList.toggle('is-open', open);
    document.body.classList.toggle('no-scroll', open);
  }
  if (toggle && drawer) {
    toggle.addEventListener('click', function () {
      setDrawer(!drawer.classList.contains('is-open'));
    });
    drawer.addEventListener('click', function (e) {
      var top = e.target.closest('.drawer__top');
      if (top) {
        var g = top.closest('.drawer__group');
        if (g && g.querySelector('.drawer__sub')) {
          g.classList.toggle('is-open');
          top.setAttribute('aria-expanded', g.classList.contains('is-open') ? 'true' : 'false');
          return;
        }
      }
      if (e.target.closest('a')) setDrawer(false);
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false);
    });
  }

  /* ---------- desktop dropdown: click support for touch / keyboard ---------- */
  $$('.nav__item').forEach(function (item) {
    var link = item.querySelector('.nav__link');
    var dd = item.querySelector('.dropdown');
    if (!dd || !link) return;
    link.addEventListener('click', function (e) {
      // first tap opens on touch devices; on desktop links with href navigate
      if (window.matchMedia('(hover: none)').matches) {
        if (!item.classList.contains('is-open')) {
          e.preventDefault();
          $$('.nav__item.is-open').forEach(function (x) { if (x !== item) x.classList.remove('is-open'); });
          item.classList.add('is-open');
        }
      }
    });
    document.addEventListener('click', function (e) {
      if (!item.contains(e.target)) item.classList.remove('is-open');
    });
  });

  /* ---------- reveal on scroll ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- tabs ---------- */
  $$('[data-tabs]').forEach(function (root) {
    var btns = $$('[role="tab"]', root);
    var panels = $$('[role="tabpanel"]', root);
    function select(id, focus) {
      btns.forEach(function (b) {
        var on = b.getAttribute('aria-controls') === id;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
      panels.forEach(function (p) {
        var show = p.id === id;
        p.hidden = !show;
        if (show) {
          // hidden panels defer lazy images; wake them up as soon as the tab is shown
          $$('img[loading="lazy"]', p).forEach(function (img) { img.loading = 'eager'; });
        }
      });
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { select(b.getAttribute('aria-controls')); });
      b.addEventListener('keydown', function (e) {
        var idx = null;
        if (e.key === 'ArrowRight') idx = (i + 1) % btns.length;
        if (e.key === 'ArrowLeft') idx = (i - 1 + btns.length) % btns.length;
        if (e.key === 'Home') idx = 0;
        if (e.key === 'End') idx = btns.length - 1;
        if (idx !== null) { e.preventDefault(); select(btns[idx].getAttribute('aria-controls'), true); }
      });
    });
    var first = btns.find(function (b) { return b.getAttribute('aria-selected') === 'true'; }) || btns[0];
    if (first) select(first.getAttribute('aria-controls'));
  });

  /* ---------- thumbnail switcher (lead figure) ---------- */
  $$('[data-switcher]').forEach(function (root) {
    var main = $('[data-main-img]', root);
    var cap = $('[data-main-cap]', root);
    var capTag = $('[data-main-tag]', root);
    $$('[data-thumb]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!main) return;
        main.src = btn.getAttribute('data-src');
        main.alt = btn.getAttribute('data-alt') || main.alt;
        if (cap) cap.textContent = btn.getAttribute('data-alt') || '';
        if (capTag) capTag.textContent = btn.getAttribute('data-tag') || capTag.textContent;
        $$('[data-thumb]', root).forEach(function (b) { b.setAttribute('aria-current', b === btn ? 'true' : 'false'); });
      });
    });
  });

  /* ---------- lightbox ---------- */
  var lb = $('#lightbox');
  var lbImg = lb ? $('.lightbox__img', lb) : null;
  var lbCap = lb ? $('.lightbox__cap', lb) : null;
  var lbCount = lb ? $('.lightbox__count', lb) : null;
  var lbItems = [];
  var lbIndex = 0;

  function collectGallery(g) {
    return $$('.g-item', g).map(function (el) {
      return { src: el.getAttribute('data-full') || (el.querySelector('img') || {}).src, alt: el.getAttribute('data-caption') || (el.querySelector('img') || {}).alt || '' };
    });
  }
  function openLightbox(items, idx) {
    if (!lb || !items.length) return;
    lbItems = items; lbIndex = idx;
    showLightbox();
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    var close = $('.lightbox__close', lb); if (close) close.focus();
  }
  function showLightbox() {
    var it = lbItems[lbIndex];
    lbImg.src = it.src; lbImg.alt = it.alt;
    lbCap.textContent = it.alt;
    lbCount.textContent = (lbIndex + 1) + ' / ' + lbItems.length;
  }
  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }
  function moveLightbox(d) {
    lbIndex = (lbIndex + d + lbItems.length) % lbItems.length;
    showLightbox();
  }

  document.addEventListener('click', function (e) {
    var item = e.target.closest('.g-item');
    if (item) {
      var g = item.closest('.gallery');
      if (g) {
        var items = collectGallery(g);
        var idx = $$('.g-item', g).indexOf(item);
        openLightbox(items, Math.max(0, idx));
        return;
      }
    }
    // single zoom-in element
    var zoom = e.target.closest('[data-zoom]');
    if (zoom) {
      openLightbox([{ src: zoom.getAttribute('data-zoom'), alt: zoom.getAttribute('data-zoom-cap') || '' }], 0);
    }
  });

  if (lb) {
    $('.lightbox__close', lb).addEventListener('click', closeLightbox);
    $('.lightbox__nav--prev', lb).addEventListener('click', function () { moveLightbox(-1); });
    $('.lightbox__nav--next', lb).addEventListener('click', function () { moveLightbox(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
    window.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') moveLightbox(-1);
      if (e.key === 'ArrowRight') moveLightbox(1);
    });
  }

  /* ---------- subnav active state ---------- */
  var subnav = $('.subnav');
  if (subnav && 'IntersectionObserver' in window) {
    var links = $$('a[href^="#"]', subnav);
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    targets.forEach(function (t) { so.observe(t); });
  }

  /* ---------- engraving preview ---------- */
  var engForm = $('#engrave-form');
  if (engForm) {
    var out = $('#engrave-out');
    var overlay = $('#engrave-overlay');
    var copyBtn = $('#engrave-copy');
    var orderLink = $('#engrave-order');
    function updateEngrave() {
      var school = ($('#eng-school') || {}).value || '';
      var unit = ($('#eng-unit') || {}).value || '';
      var gen = ($('#eng-gen') || {}).value || '';
      var mil = ($('#eng-mil') || {}).value || '';
      var name = ($('#eng-name') || {}).value || '';
      var parts = [school, unit, gen, mil, name].map(function (s) { return s.trim(); }).filter(Boolean);
      var txt = parts.join(' · ') || '학군단 · 기수 · 군번 · 성명';
      out.textContent = txt;
      if (overlay) overlay.textContent = txt;
      if (orderLink) orderLink.setAttribute('href', 'order.html?note=' + encodeURIComponent(txt));
    }
    engForm.addEventListener('input', updateEngrave);
    engForm.addEventListener('submit', function (e) { e.preventDefault(); updateEngrave(); });
    updateEngrave();
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var txt = out.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () {
            copyBtn.textContent = '복사됨 ✓';
            setTimeout(function () { copyBtn.textContent = '각인 문구 복사'; }, 1800);
          });
        }
      });
    }
  }

  /* ---------- order form builder ---------- */
  var orderForm = $('#order-form');
  if (orderForm) {
    var summary = $('#order-summary');
    var tel = $('#order-tel');
    var copyOrder = $('#order-copy');
    var qtySel = $('#ord-qty');
    var unitPrice = $('#ord-price');
    var modelSel = $('#ord-model');

    var prices = {
      'RWG002SS 실버 남성 (43mm)': [200000, 500000],
      'RWL002SS 실버 여성 (33mm)': [190000, 500000],
      '실버 남녀 커플 (RWG002SS + RWL002SS)': [350000, 1000000],
      'RBA002CWA 골드 콤비 남성 (43mm)': [250000, 600000],
      'RHC002CWA 골드 콤비 여성 (33mm)': [240000, 600000],
      '골드 콤비 남녀 커플 (RBA002CWA + RHC002CWA)': [450000, 1200000],
      'RBA002QBA 로즈골드 블랙 남성 (43mm)': [290000, 650000],
      'RHC002QBA 로즈골드 블랙 여성 (33mm)': [280000, 650000],
      '로즈골드 블랙 남녀 커플 (RBA002QBA + RHC002QBA)': [500000, 1300000],
      '조각시계 — 조각메탈 (RIKG003ZEA)': [100000, 250000],
      '조각시계 — 조각가죽 (RLKG003ZEA)': [100000, 250000],
      'A405 실속 가죽 밴드 (남성)': [28000, 150000],
      'A406 실속 가죽 밴드 (여성)': [28000, 150000],
      'A405 실속 가죽 밴드 (남녀 페어)': [56000, 300000],
      '기타 · 상담 후 결정': [0, 0]
    };
    function fmt(n) { return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원'; }
    function buildOrder() {
      var model = modelSel.value;
      var qty = parseInt(qtySel.value, 10) || 1;
      var p = prices[model] || [0, 0];
      var total = p[0] * qty;
      if (model === '기타 · 상담 후 결정') unitPrice.textContent = '별도 협의';
      else unitPrice.textContent = fmt(p[0]) + (qty > 1 ? ' × ' + qty + ' = ' + fmt(total) : '') + ' (소비자가 ' + fmt(p[1]) + ')';

      var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
      var lines = [
        '[R-Watch 주문 문의]',
        '· 모델: ' + model,
        '· 수량: ' + qty + '개' + (qty >= 5 ? ' (단체 주문 — 별도 견적 요청)' : ''),
        '· 예상 금액: ' + (p[0] ? fmt(total) + ' (ROTC 특별가 기준, 배송·각인 조건은 상담 시 확정)' : '상담 후 결정'),
        '· 학군단/회: ' + (v('ord-unit') || '-'),
        '· 기수/구분: ' + (v('ord-gen') || '-'),
        '· 주문자: ' + (v('ord-name') || '-'),
        '· 연락처: ' + (v('ord-tel') || '-'),
        '· 각인 문구: ' + (v('ord-engrave') || '케이스백 각인 없음'),
        '· 요청 사항: ' + (v('ord-note') || '-')
      ];
      summary.value = lines.join('\n');
      if (tel) tel.href = 'tel:01085282436';
    }
    orderForm.addEventListener('input', buildOrder);
    orderForm.addEventListener('change', buildOrder);
    orderForm.addEventListener('submit', function (e) { e.preventDefault(); buildOrder(); });
    buildOrder();
    if (copyOrder) {
      copyOrder.addEventListener('click', function () {
        summary.select();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(summary.value).then(function () {
            copyOrder.textContent = '복사됨 ✓';
            setTimeout(function () { copyOrder.textContent = '문의 내용 복사'; }, 1800);
          });
        } else {
          try { document.execCommand('copy'); } catch (err) {}
        }
      });
    }
    // prefill from ?note= (from engraving page) or ?model=
    try {
      var qs = new URLSearchParams(location.search);
      if (qs.get('note')) { var en = document.getElementById('ord-engrave'); if (en) en.value = qs.get('note'); }
      if (qs.get('model') && modelSel.querySelector('option[value="' + qs.get('model').replace(/"/g, '') + '"]')) modelSel.value = qs.get('model');
      buildOrder();
    } catch (err) {}
  }

  applyBrand();
})();
