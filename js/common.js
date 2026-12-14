/* Shared helpers used by the home page and the booking page. */
(function () {
  'use strict';

  var SPA = window.SPA;
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* "09:30" -> 570 */
  function toMinutes(hhmm) {
    var p = hhmm.split(':');
    return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
  }

  /* 570 -> "09:30" */
  function fromMinutes(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }

  /* 570 -> "9:30 am" */
  function formatTime(m) {
    if (typeof m === 'string') m = toMinutes(m);
    var h = Math.floor(m / 60), min = m % 60;
    var suffix = h >= 12 ? 'pm' : 'am';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + pad(min) + ' ' + suffix;
  }

  /* 1200 -> "R1 200" */
  function formatPrice(n) {
    return 'R' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  /* 90 -> "1 h 30 min" */
  function formatDuration(mins) {
    var h = Math.floor(mins / 60), m = mins % 60;
    if (!h) return m + ' min';
    if (!m) return h + ' h';
    return h + ' h ' + m + ' min';
  }

  /* Date -> "2026-11-29" (local time) */
  function isoDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  /* "2026-11-29" -> Date at local midnight */
  function parseIso(s) {
    var p = s.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }

  /* Date -> "Saturday, 29 November" */
  function formatDateLong(d, withYear) {
    return DAY_NAMES[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + (withYear ? ' ' + d.getFullYear() : '');
  }

  function hoursFor(date) {
    var h = SPA.hours[date.getDay()];
    return h ? { open: toMinutes(h[0]), close: toMinutes(h[1]) } : null;
  }

  /* Text for the "open now" badge. */
  function openStatus(now) {
    now = now || new Date();
    var mins = now.getHours() * 60 + now.getMinutes();
    var today = hoursFor(now);
    if (today && mins >= today.open && mins < today.close) {
      return { open: true, text: 'Open now · until ' + formatTime(today.close) };
    }
    if (today && mins < today.open) {
      return { open: false, text: 'Opens today at ' + formatTime(today.open) };
    }
    for (var i = 1; i <= 7; i++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      var h = hoursFor(d);
      if (h) {
        var day = i === 1 ? 'tomorrow' : DAY_NAMES[d.getDay()];
        return { open: false, text: 'Closed · opens ' + day + ' at ' + formatTime(h.open) };
      }
    }
    return { open: false, text: 'Closed' };
  }

  function findService(id) {
    for (var c = 0; c < SPA.categories.length; c++) {
      var list = SPA.categories[c].services;
      for (var s = 0; s < list.length; s++) {
        if (list[s].id === id) return list[s];
      }
    }
    return null;
  }

  function whatsappUrl(text) {
    return 'https://wa.me/' + SPA.phoneIntl + (text ? '?text=' + encodeURIComponent(text) : '');
  }

  /* "?&body=" works on both Android and iPhone. */
  function smsUrl(text) {
    return 'sms:+' + SPA.phoneIntl + '?&body=' + encodeURIComponent(text);
  }

  /* Storage can be blocked (private mode, data saver), so never let it throw. */
  var store = {
    get: function (area, key) {
      try { var v = window[area].getItem(key); return v ? JSON.parse(v) : null; } catch (e) { return null; }
    },
    set: function (area, key, value) {
      try { window[area].setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
    },
    remove: function (area, key) {
      try { window[area].removeItem(key); } catch (e) { /* ignore */ }
    }
  };

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /*
   * Netlify's free plan adds a "Powered by Netlify" badge fixed to the
   * bottom-right corner, on top of everything. Measure it and lift our bottom
   * bars above it (CSS uses --host-badge-h), so it never covers Book, Next or
   * Send. If the badge is ever removed, the height goes back to 0.
   */
  function watchHostBadge() {
    var root = document.documentElement;
    var watched = null;
    function update() {
      var badge = document.getElementById('nl-badge-frame');
      var h = badge ? Math.ceil(badge.getBoundingClientRect().height) : 0;
      root.style.setProperty('--host-badge-h', h + 'px');
      if (badge && badge !== watched && 'ResizeObserver' in window) {
        watched = badge;
        new ResizeObserver(update).observe(badge);
      }
    }
    update();
    if ('MutationObserver' in window) new MutationObserver(update).observe(document.body, { childList: true });
    window.addEventListener('resize', update);
  }
  watchHostBadge();

  window.RBS = {
    DAY_NAMES: DAY_NAMES,
    MONTHS: MONTHS,
    pad: pad,
    toMinutes: toMinutes,
    fromMinutes: fromMinutes,
    formatTime: formatTime,
    formatPrice: formatPrice,
    formatDuration: formatDuration,
    formatDateLong: formatDateLong,
    isoDate: isoDate,
    parseIso: parseIso,
    hoursFor: hoursFor,
    openStatus: openStatus,
    findService: findService,
    whatsappUrl: whatsappUrl,
    smsUrl: smsUrl,
    store: store,
    escapeHtml: escapeHtml
  };
})();
