/* Home page: treatment menu, opening hours, "open now" badge, sticky booking bar. */
(function () {
  'use strict';

  var SPA = window.SPA;
  var R = window.RBS;
  var esc = R.escapeHtml;

  /* ---------- Treatment menu with category tabs ---------- */
  function renderServices() {
    var app = document.getElementById('services-app');
    if (!app) return;

    var tabs = SPA.categories.map(function (cat, i) {
      return '<button class="cat-tab" role="tab" id="tab-' + cat.id + '" aria-controls="panel-' + cat.id + '"' +
        ' aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' +
        '<svg class="icon" aria-hidden="true"><use href="#' + cat.icon + '"/></svg>' +
        '<span>' + esc(cat.name) + '</span></button>';
    }).join('');

    var panels = SPA.categories.map(function (cat, i) {
      var items = cat.services.map(function (s) {
        return '<article class="svc">' +
          '<div class="svc-main">' +
            '<h3 class="svc-name">' + esc(s.name) + '</h3>' +
            '<p class="svc-desc">' + esc(s.desc) + '</p>' +
            '<p class="svc-meta"><svg class="icon" aria-hidden="true"><use href="#i-clock"/></svg>' + R.formatDuration(s.mins) + '</p>' +
          '</div>' +
          '<div class="svc-side">' +
            '<span class="svc-price">' + R.formatPrice(s.price) + '</span>' +
            '<a class="btn btn-outline btn-sm" href="book.html?s=' + encodeURIComponent(s.id) + '" aria-label="Book ' + esc(s.name) + '">Book</a>' +
          '</div>' +
        '</article>';
      }).join('');
      return '<div class="cat-panel" role="tabpanel" id="panel-' + cat.id + '" aria-labelledby="tab-' + cat.id + '"' + (i === 0 ? '' : ' hidden') + '>' +
        '<p class="cat-intro">' + esc(cat.intro) + '</p>' +
        '<div class="svc-list">' + items + '</div>' +
      '</div>';
    }).join('');

    var note = SPA.samplePrices ? '<p class="sample-note">Sample prices for this preview. The final menu is coming soon.</p>' : '';

    app.innerHTML = '<div class="cat-tabs" role="tablist" aria-label="Treatment types">' + tabs + '</div>' + panels + note;

    var tabEls = Array.prototype.slice.call(app.querySelectorAll('.cat-tab'));
    function select(tab, focus) {
      tabEls.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabEls.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabEls[(i + 1) % tabEls.length];
        if (e.key === 'ArrowLeft') next = tabEls[(i - 1 + tabEls.length) % tabEls.length];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  }

  /* ---------- Opening hours ---------- */
  function renderHours() {
    var list = document.getElementById('hours-list');
    if (!list) return;
    var today = new Date().getDay();
    var order = [1, 2, 3, 4, 5, 6, 0]; // Monday first
    list.innerHTML = order.map(function (d) {
      var h = SPA.hours[d];
      var time = h ? R.formatTime(h[0]) + ' – ' + R.formatTime(h[1]) : 'Closed';
      var isToday = d === today;
      return '<li class="' + (isToday ? 'is-today' : '') + '">' +
        '<span>' + R.DAY_NAMES[d] + (isToday ? '<span class="today-chip">Today</span>' : '') + '</span>' +
        '<span class="' + (h ? '' : 'closed') + '">' + time + '</span></li>';
    }).join('');
  }

  function renderOpenStatus() {
    var el = document.getElementById('open-status');
    if (!el) return;
    var s = R.openStatus();
    el.querySelector('.txt').textContent = s.text;
    el.classList.toggle('is-open', s.open);
  }

  /* ---------- Header shadow + sticky booking bar ---------- */
  function setupScrollUi() {
    var header = document.querySelector('.site-header');
    var bar = document.getElementById('mobile-book');
    var ctas = document.getElementById('hero-ctas');

    function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (!bar || !ctas || !('IntersectionObserver' in window)) return;
    var footer = document.querySelector('.site-footer');
    var heroVisible = true, footerVisible = false;
    function update() {
      var show = !heroVisible && !footerVisible;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', String(!show));
      Array.prototype.forEach.call(bar.querySelectorAll('a'), function (a) { a.tabIndex = show ? 0 : -1; });
    }
    new IntersectionObserver(function (entries) {
      var e = entries[0];
      heroVisible = e.isIntersecting || e.boundingClientRect.top > 0;
      update();
    }).observe(ctas);
    if (footer) {
      new IntersectionObserver(function (entries) {
        footerVisible = entries[0].isIntersecting;
        update();
      }).observe(footer);
    }
  }

  /* ---------- Structured data for Google (built from data.js) ---------- */
  function priceRange() {
    var prices = [];
    SPA.categories.forEach(function (c) { c.services.forEach(function (s) { prices.push(s.price); }); });
    return R.formatPrice(Math.min.apply(null, prices)) + ' - ' + R.formatPrice(Math.max.apply(null, prices));
  }

  function addStructuredData() {
    var dayCodes = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    var hours = [];
    for (var d = 0; d < 7; d++) {
      if (SPA.hours[d]) hours.push(dayCodes[d] + ' ' + SPA.hours[d][0] + '-' + SPA.hours[d][1]);
    }
    var data = {
      '@context': 'https://schema.org',
      '@type': 'BeautySalon',
      name: SPA.name,
      telephone: '+' + SPA.phoneIntl,
      address: {
        '@type': 'PostalAddress',
        streetAddress: '69 Selma Avenue',
        addressLocality: 'Newlands, Pretoria',
        addressRegion: 'Gauteng',
        addressCountry: 'ZA'
      },
      openingHours: hours,
      priceRange: priceRange()
    };
    var s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(data);
    document.head.appendChild(s);
  }

  renderServices();
  renderHours();
  renderOpenStatus();
  setupScrollUi();
  addStructuredData();
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
