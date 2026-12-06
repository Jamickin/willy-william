/*
 * Booking flow: 1 treatments -> 2 day & time -> 3 details -> 4 review -> 5 sent.
 *
 * Bookings are sent to the spa as a ready-typed WhatsApp message (SMS as a
 * fallback). Progress is saved in sessionStorage so nothing is lost if the
 * phone reloads the page while the client is in WhatsApp, and the phone's
 * back button moves between steps instead of leaving the page.
 */
(function () {
  'use strict';

  var SPA = window.SPA;
  var R = window.RBS;
  var esc = R.escapeHtml;

  var KEY = 'rbs-booking';
  var CLIENT_KEY = 'rbs-client';
  var STEP_NAMES = ['', 'Choose treatments', 'Day and time', 'Your details', 'Check and send', 'Sent'];
  var SENT_MEMORY_MS = 2 * 60 * 60 * 1000; // keep showing "sent" for 2 hours after a reload

  var state = freshState();

  function freshState() {
    return {
      step: 1,
      items: [],
      cat: SPA.categories[0].id,
      date: null,      // "YYYY-MM-DD"
      time: null,      // minutes after midnight, e.g. 600 = 10:00
      name: '',
      phone: '',
      note: '',
      remember: true,
      ref: null,
      loggedRef: null,
      sentAt: null
    };
  }

  function save() { R.store.set('sessionStorage', KEY, state); }

  function $(id) { return document.getElementById(id); }

  /* ---------- Derived values ---------- */
  function selected() {
    return state.items.map(R.findService).filter(Boolean);
  }

  function totals() {
    var t = { count: 0, mins: 0, price: 0 };
    selected().forEach(function (s) { t.count++; t.mins += s.mins; t.price += s.price; });
    return t;
  }

  function categoryOf(serviceId) {
    for (var i = 0; i < SPA.categories.length; i++) {
      if (SPA.categories[i].services.some(function (s) { return s.id === serviceId; })) return SPA.categories[i].id;
    }
    return SPA.categories[0].id;
  }

  function slotsFor(date, mins) {
    var h = R.hoursFor(date);
    if (!h || !mins) return [];
    var now = new Date();
    var earliest = 0;
    if (R.isoDate(date) === R.isoDate(now)) {
      earliest = now.getHours() * 60 + now.getMinutes() + SPA.booking.minNotice;
    }
    var out = [];
    for (var t = h.open; t + mins <= h.close; t += SPA.booking.slotStep) {
      if (t >= earliest) out.push(t);
    }
    return out;
  }

  function upcomingDays(mins) {
    var now = new Date();
    var days = [];
    for (var i = 0; i < SPA.booking.daysAhead; i++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      days.push({ date: d, iso: R.isoDate(d), closed: !R.hoursFor(d), slots: slotsFor(d, mins) });
    }
    return days;
  }

  function timeIsValid() {
    if (!state.date || state.time == null) return false;
    return slotsFor(R.parseIso(state.date), totals().mins).indexOf(state.time) !== -1;
  }

  function normalizePhone(v) {
    var d = String(v || '').replace(/[^\d+]/g, '');
    if (d.indexOf('+27') === 0) d = '0' + d.slice(3);
    else if (d.indexOf('27') === 0 && d.length === 11) d = '0' + d.slice(2);
    return /^0\d{9}$/.test(d) ? d : null;
  }

  function formatPhone(d) {
    return d.length === 10 ? d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6) : d;
  }

  function detailsValid() {
    return state.name.trim().length > 1 && !!normalizePhone(state.phone);
  }

  function canEnter(step) {
    if (step <= 1) return true;
    if (step === 2) return state.items.length > 0;
    if (step === 3) return state.items.length > 0 && timeIsValid();
    if (step === 4) return canEnter(3) && detailsValid();
    if (step === 5) return canEnter(4) && !!state.ref && !!state.sentAt;
    return false;
  }

  function highestAllowed(step) {
    while (step > 1 && !canEnter(step)) step--;
    return step;
  }

  function shortDate(iso) {
    var d = R.parseIso(iso);
    return R.DAY_NAMES[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' ' + R.MONTHS[d.getMonth()].slice(0, 3);
  }

  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }

  /* ---------- The message the spa receives ---------- */
  function buildMessage(forSms) {
    var b = forSms ? '' : '*';
    var t = totals();
    var lines = ['Hi Resolute Beauty Spa! I would like to book an appointment.', ''];
    lines.push(b + 'Treatments' + b);
    selected().forEach(function (s) {
      lines.push('- ' + s.name + ' (' + R.formatDuration(s.mins) + ') ' + R.formatPrice(s.price));
    });
    lines.push('');
    lines.push(b + 'Date:' + b + ' ' + R.formatDateLong(R.parseIso(state.date), true));
    lines.push(b + 'Time:' + b + ' ' + R.formatTime(state.time) + ' (about ' + R.formatDuration(t.mins) + ')');
    lines.push(b + 'Total:' + b + ' ' + R.formatPrice(t.price));
    lines.push('');
    lines.push(b + 'Name:' + b + ' ' + state.name.trim());
    lines.push(b + 'Phone:' + b + ' ' + formatPhone(normalizePhone(state.phone) || state.phone));
    if (state.note.trim()) lines.push(b + 'Note:' + b + ' ' + state.note.trim());
    lines.push('');
    lines.push('Ref: ' + state.ref);
    return lines.join('\n').replace(/ /g, ' ');
  }

  function calendarUrl() {
    var d = R.parseIso(state.date);
    var start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, state.time);
    var end = new Date(start.getTime() + totals().mins * 60000);
    function stamp(x) {
      return x.getFullYear() + R.pad(x.getMonth() + 1) + R.pad(x.getDate()) + 'T' + R.pad(x.getHours()) + R.pad(x.getMinutes()) + '00';
    }
    var names = selected().map(function (s) { return s.name; }).join(', ');
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent('Resolute Beauty Spa: ' + names) +
      '&dates=' + stamp(start) + '/' + stamp(end) +
      '&ctz=Africa/Johannesburg' +
      '&location=' + encodeURIComponent(SPA.address) +
      '&details=' + encodeURIComponent('Booking ref ' + state.ref + '. Questions? WhatsApp ' + SPA.phoneDisplay + '.');
  }

  function makeRef() {
    var d = new Date();
    return 'RB' + R.pad(d.getDate()) + R.pad(d.getMonth() + 1) + '-' + Math.floor(1000 + Math.random() * 9000);
  }

  /* ---------- Booking log (Google Sheet, see scripts/bookings-sheet.gs) ---------- */
  // Fire-and-forget: it must never slow down or block opening WhatsApp.
  function logBooking(channel) {
    if (!SPA.bookingSheetUrl || state.loggedRef === state.ref) return;
    var t = totals();
    var body = JSON.stringify({
      ref: state.ref,
      name: state.name.trim(),
      phone: formatPhone(normalizePhone(state.phone) || state.phone),
      treatments: selected().map(function (s) { return s.name; }).join(', '),
      date: state.date,
      time: R.formatTime(state.time),
      duration: R.formatDuration(t.mins),
      total: R.formatPrice(t.price),
      note: state.note.trim(),
      channel: channel
    }).replace(/\u00a0/g, ' '); // plain spaces, so Sheets reads "10:00 am" as a time
    try {
      // sendBeacon survives the page going to the background when WhatsApp opens.
      var blob = new Blob([body], { type: 'text/plain' });
      if (!(navigator.sendBeacon && navigator.sendBeacon(SPA.bookingSheetUrl, blob))) {
        fetch(SPA.bookingSheetUrl, { method: 'POST', mode: 'no-cors', keepalive: true, body: body });
      }
      state.loggedRef = state.ref;
    } catch (e) { /* the WhatsApp message is still the booking */ }
  }

  /* ---------- Rendering ---------- */
  function renderChips() {
    var counts = {};
    selected().forEach(function (s) { var c = categoryOf(s.id); counts[c] = (counts[c] || 0) + 1; });
    $('cat-chips').innerHTML = SPA.categories.map(function (c) {
      return '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="' + (c.id === state.cat) + '">' +
        '<svg class="icon" aria-hidden="true"><use href="#' + c.icon + '"/></svg><span>' + esc(c.name) + '</span>' +
        (counts[c.id] ? '<span class="count"><span class="visually-hidden">, </span>' + counts[c.id] + '<span class="visually-hidden"> chosen</span></span>' : '') +
        '</button>';
    }).join('');
  }

  function renderOptions() {
    var cat = SPA.categories.filter(function (c) { return c.id === state.cat; })[0] || SPA.categories[0];
    var html = '<div class="opt-group"><h2><svg class="icon" aria-hidden="true"><use href="#' + cat.icon + '"/></svg>' + esc(cat.name) + '</h2>';
    html += cat.services.map(function (s) {
      var on = state.items.indexOf(s.id) !== -1;
      return '<button type="button" class="svc-opt" data-id="' + s.id + '" aria-pressed="' + on + '">' +
        '<span class="svc-main">' +
          '<span class="svc-name">' + esc(s.name) + '</span>' +
          '<span class="svc-desc">' + esc(s.desc) + '</span>' +
          '<span class="svc-opt-meta"><b>' + R.formatPrice(s.price) + '</b> &middot; ' + R.formatDuration(s.mins) + '</span>' +
        '</span>' +
        '<span class="tick" aria-hidden="true">' +
          '<svg class="icon i-plus"><use href="#i-plus"/></svg>' +
          '<svg class="icon i-check"><use href="#i-check"/></svg>' +
        '</span>' +
      '</button>';
    }).join('');
    html += '</div>';
    if (SPA.samplePrices) html += '<p class="sample-note">Sample prices for this preview.</p>';
    $('service-options').innerHTML = html;
  }

  function renderStep2() {
    var t = totals();
    $('duration-lead').textContent = 'Your visit takes about ' + R.formatDuration(t.mins).replace(/ /g, ' ') + '. Times shown are start times.';
    var days = upcomingDays(t.mins);

    // Keep the chosen day if it still works, otherwise pick the first open one.
    var chosen = days.filter(function (d) { return d.iso === state.date && d.slots.length; })[0];
    if (!chosen) {
      chosen = days.filter(function (d) { return d.slots.length; })[0] || null;
      state.date = chosen ? chosen.iso : null;
    }
    if (!timeIsValid()) state.time = null;

    $('days').innerHTML = days.map(function (d) {
      var label = d.closed ? 'Closed' : (d.slots.length ? R.MONTHS[d.date.getMonth()].slice(0, 3) : 'Full');
      var isToday = d.iso === R.isoDate(new Date());
      var wd = isToday ? 'Today' : R.DAY_NAMES[d.date.getDay()].slice(0, 3);
      return '<button type="button" class="day" data-date="' + d.iso + '" aria-pressed="' + (d.iso === state.date) + '"' +
        (d.slots.length ? '' : ' disabled') + ' aria-label="' + R.formatDateLong(d.date) + (d.slots.length ? '' : ', ' + label.toLowerCase()) + '">' +
        '<span class="day-wd">' + wd + '</span>' +
        '<span class="day-num">' + d.date.getDate() + '</span>' +
        '<span class="day-mon">' + label + '</span>' +
      '</button>';
    }).join('');

    renderTimes(chosen);
    save();
  }

  /* Make sure the chosen day is visible in the sideways-scrolling strip. */
  function revealChosenDay() {
    var strip = $('days');
    var sel = strip.querySelector('[aria-pressed="true"]');
    if (!sel) return;
    var left = sel.offsetLeft - strip.offsetLeft;
    if (left < strip.scrollLeft || left + sel.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollLeft = Math.max(0, left - 20);
    }
  }

  /* The category tabs stick just under the header, whatever its height. */
  function measureHeader() {
    var h = document.querySelector('.book-header').offsetHeight;
    document.documentElement.style.setProperty('--book-header-h', h + 'px');
  }

  function renderTimes(day) {
    var box = $('times');
    if (!day) {
      box.innerHTML = '<p class="empty-note">No open times in the next ' + SPA.booking.daysAhead + ' days for this combination. Please <a href="' + R.whatsappUrl() + '" target="_blank" rel="noopener">WhatsApp us</a> and we will fit you in.</p>';
      return;
    }
    var groups = [
      { name: 'Morning', test: function (m) { return m < 720; } },
      { name: 'Afternoon', test: function (m) { return m >= 720 && m < 1020; } },
      { name: 'Evening', test: function (m) { return m >= 1020; } }
    ];
    box.innerHTML = groups.map(function (g) {
      var slots = day.slots.filter(g.test);
      if (!slots.length) return '';
      return '<div class="time-group"><p class="time-group-name">' + g.name + '</p><div class="times">' +
        slots.map(function (m) {
          return '<button type="button" class="time" data-time="' + m + '" aria-pressed="' + (m === state.time) + '">' + R.formatTime(m) + '</button>';
        }).join('') +
      '</div></div>';
    }).join('');
  }

  function renderStep3() {
    $('f-name').value = state.name;
    $('f-phone').value = state.phone;
    $('f-note').value = state.note;
    $('f-remember').checked = state.remember;
  }

  function summaryCard() {
    var t = totals();
    var lines = selected().map(function (s) {
      return '<div class="review-line"><span>' + esc(s.name) + '<br><span class="muted">' + R.formatDuration(s.mins) + '</span></span><span>' + R.formatPrice(s.price) + '</span></div>';
    }).join('');
    return { lines: lines, total: R.formatPrice(t.price), mins: t.mins };
  }

  function renderReview() {
    if (!state.ref) { state.ref = makeRef(); save(); }
    var c = summaryCard();
    var d = R.parseIso(state.date);
    $('review').innerHTML =
      '<div class="review-card">' +
        '<div class="review-sec">' +
          '<div class="review-head"><h2>When</h2><button type="button" class="link-btn" data-go="2">Change</button></div>' +
          '<p class="review-big">' + R.formatDateLong(d) + '<br>' + R.formatTime(state.time) + '</p>' +
          '<p class="review-sub">About ' + R.formatDuration(c.mins) + ' at ' + esc(SPA.address) + '</p>' +
        '</div>' +
        '<div class="review-sec">' +
          '<div class="review-head"><h2>Treatments</h2><button type="button" class="link-btn" data-go="1">Change</button></div>' +
          c.lines +
          '<div class="review-total"><span>Total</span><strong>' + c.total + '</strong></div>' +
        '</div>' +
        '<div class="review-sec">' +
          '<div class="review-head"><h2>Your details</h2><button type="button" class="link-btn" data-go="3">Change</button></div>' +
          '<p>' + esc(state.name.trim()) + '<br><span class="muted">' + esc(formatPhone(normalizePhone(state.phone) || '')) + '</span></p>' +
          (state.note.trim() ? '<p class="review-sub">&ldquo;' + esc(state.note.trim()) + '&rdquo;</p>' : '') +
        '</div>' +
      '</div>';

    $('send-wa').href = R.whatsappUrl(buildMessage(false));
    $('send-sms').href = R.smsUrl(buildMessage(true));
  }

  function renderSuccess() {
    var c = summaryCard();
    $('success-ref').textContent = state.ref;
    $('success-summary').innerHTML =
      '<div class="review-card"><div class="review-sec">' +
        '<p class="review-big">' + R.formatDateLong(R.parseIso(state.date)) + ', ' + R.formatTime(state.time) + '</p>' +
      '</div><div class="review-sec">' + c.lines +
        '<div class="review-total"><span>Total</span><strong>' + c.total + '</strong></div>' +
      '</div></div>';
    $('gcal-link').href = calendarUrl();
    $('resend-wa').href = R.whatsappUrl(buildMessage(false));
  }

  function renderHeader() {
    var step = state.step;
    $('progress-wrap').hidden = step === 5;
    $('step-name').textContent = STEP_NAMES[step];
    $('step-count').textContent = 'Step ' + Math.min(step, 4) + ' of 4';
    Array.prototype.forEach.call(document.querySelectorAll('.progress span'), function (el, i) {
      el.classList.toggle('is-done', i < step);
    });
    $('back-btn').setAttribute('aria-label', step === 1 || step === 5 ? 'Back to home' : 'Back to ' + STEP_NAMES[step - 1].toLowerCase());
  }

  function renderBar() {
    var step = state.step, t = totals();
    var bar = $('action-bar'), next = $('next-btn'), send = $('send-wa'), summary = $('action-summary');
    bar.hidden = step === 5;
    send.hidden = step !== 4;
    next.hidden = step === 4;
    summary.hidden = step === 4;

    var top = '', bottom = '';
    if (step === 1) {
      top = t.count ? plural(t.count, 'treatment') + ' · ' + R.formatDuration(t.mins) : 'Tap a treatment to add it';
      bottom = R.formatPrice(t.price);
      next.disabled = !t.count;
    } else if (step === 2) {
      top = plural(t.count, 'treatment') + ' · ' + R.formatPrice(t.price);
      bottom = timeIsValid() ? shortDate(state.date) + ', ' + R.formatTime(state.time) : 'Choose a time';
      next.disabled = !timeIsValid();
    } else if (step === 3) {
      top = shortDate(state.date) + ', ' + R.formatTime(state.time);
      bottom = R.formatPrice(t.price);
      next.disabled = false;
    }
    $('sum-top').textContent = top;
    $('sum-bottom').textContent = bottom;
    $('next-label').textContent = step === 3 ? 'Review' : 'Next';
  }

  function render() {
    var step = state.step;
    Array.prototype.forEach.call(document.querySelectorAll('.book-step'), function (el) {
      el.hidden = Number(el.getAttribute('data-step')) !== step;
    });
    if (step === 1) { renderChips(); renderOptions(); }
    if (step === 2) { renderStep2(); revealChosenDay(); }
    if (step === 3) renderStep3();
    if (step === 4) renderReview();
    if (step === 5) renderSuccess();
    renderHeader();
    renderBar();
    measureHeader();
  }

  /* ---------- Navigation ---------- */
  function go(step, opts) {
    opts = opts || {};
    step = highestAllowed(step);
    state.step = step;
    save();
    render();
    if (!opts.fromHistory) history.pushState({ step: step }, '');
    if (!opts.initial) {
      window.scrollTo(0, 0);
      var h = document.querySelector('.book-step:not([hidden]) h1');
      if (h) { try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } }
    }
  }

  window.addEventListener('popstate', function (e) {
    var step = (e.state && e.state.step) || 1;
    go(step, { fromHistory: true });
  });

  /* ---------- Events ---------- */
  document.addEventListener('click', function (e) {
    var el;
    if ((el = e.target.closest('.chip'))) {
      state.cat = el.getAttribute('data-cat');
      save(); renderChips(); renderOptions();
      return;
    }
    if ((el = e.target.closest('.svc-opt'))) {
      var id = el.getAttribute('data-id');
      var i = state.items.indexOf(id);
      if (i === -1) state.items.push(id); else state.items.splice(i, 1);
      state.ref = null;
      save();
      el.setAttribute('aria-pressed', String(i === -1));
      renderChips(); renderBar();
      return;
    }
    if ((el = e.target.closest('.day'))) {
      state.date = el.getAttribute('data-date');
      state.time = null;
      state.ref = null;
      renderStep2(); renderBar();
      return;
    }
    if ((el = e.target.closest('.time'))) {
      state.time = Number(el.getAttribute('data-time'));
      state.ref = null;
      save();
      Array.prototype.forEach.call(document.querySelectorAll('.time'), function (b) { b.setAttribute('aria-pressed', String(b === el)); });
      renderBar();
      return;
    }
    if ((el = e.target.closest('[data-go]'))) {
      go(Number(el.getAttribute('data-go')));
    }
  });

  $('next-btn').addEventListener('click', function () {
    if (state.step === 3) { submitDetails(); return; }
    go(state.step + 1);
  });

  $('back-btn').addEventListener('click', function () {
    if (state.step === 1 || state.step === 5) { window.location.href = 'index.html'; return; }
    history.back();
  });

  /* Details form */
  ['f-name', 'f-phone', 'f-note'].forEach(function (id) {
    $(id).addEventListener('input', function () {
      state[id.slice(2)] = this.value;
      state.ref = null;
      this.closest('.field').classList.remove('has-error');
      save();
    });
  });
  $('f-remember').addEventListener('change', function () { state.remember = this.checked; save(); });
  $('details-form').addEventListener('submit', function (e) { e.preventDefault(); submitDetails(); });

  function submitDetails() {
    var nameOk = state.name.trim().length > 1;
    var phone = normalizePhone(state.phone);
    $('field-name').classList.toggle('has-error', !nameOk);
    $('field-phone').classList.toggle('has-error', !phone);
    $('f-name').setAttribute('aria-invalid', String(!nameOk));
    $('f-phone').setAttribute('aria-invalid', String(!phone));
    if (!nameOk) { $('f-name').focus(); return; }
    if (!phone) { $('f-phone').focus(); return; }

    state.phone = formatPhone(phone);
    if (state.remember) R.store.set('localStorage', CLIENT_KEY, { name: state.name.trim(), phone: state.phone });
    else R.store.remove('localStorage', CLIENT_KEY);
    go(4);
  }

  /* Send */
  $('send-wa').addEventListener('click', function () {
    state.sentAt = Date.now();
    logBooking('WhatsApp');
    save();
    // WhatsApp opens in a new tab/app; show the confirmation screen here.
    setTimeout(function () { go(5); }, 350);
  });
  $('send-sms').addEventListener('click', function () {
    state.sentAt = Date.now();
    logBooking('SMS');
    save();
    setTimeout(function () { go(5); }, 600);
  });

  $('book-another').addEventListener('click', function () {
    var keep = { name: state.name, phone: state.phone, remember: state.remember };
    state = freshState();
    state.name = keep.name; state.phone = keep.phone; state.remember = keep.remember;
    go(1);
  });

  /* ---------- Start ---------- */
  function navigationType() {
    try {
      var nav = performance.getEntriesByType('navigation')[0];
      if (nav && nav.type) return nav.type;
    } catch (e) { /* ignore */ }
    return 'navigate';
  }

  function init() {
    var saved = R.store.get('sessionStorage', KEY);
    if (saved && typeof saved === 'object') {
      var base = freshState();
      for (var k in base) if (Object.prototype.hasOwnProperty.call(saved, k)) base[k] = saved[k];
      base.items = (base.items || []).filter(function (id) { return !!R.findService(id); });
      state = base;
    }

    var navType = navigationType();
    var returning = navType === 'reload' || navType === 'back_forward';
    var start;

    if (state.step === 5) {
      var recent = state.sentAt && Date.now() - state.sentAt < SENT_MEMORY_MS;
      if (!(returning && recent)) {
        var keep = { name: state.name, phone: state.phone, remember: state.remember };
        state = freshState();
        state.name = keep.name; state.phone = keep.phone; state.remember = keep.remember;
      }
    }

    // Remembered client details
    var client = R.store.get('localStorage', CLIENT_KEY);
    if (client) {
      if (!state.name) state.name = client.name || '';
      if (!state.phone) state.phone = client.phone || '';
    }

    // Coming from a "Book" button on the home page: book.html?s=gel-overlay
    var sid = null;
    try { sid = new URLSearchParams(window.location.search).get('s'); } catch (e) { /* ignore */ }
    if (sid && R.findService(sid)) {
      state.items = [sid];
      state.cat = categoryOf(sid);
      state.time = null;
      state.ref = null;
      state.sentAt = null;
      start = 2;
    } else if (returning) {
      start = state.step;
    } else {
      start = state.step === 5 ? 5 : 1;
      if (state.items.length) state.cat = categoryOf(state.items[0]);
    }

    start = highestAllowed(start);

    if (returning && !sid && history.state && history.state.step) {
      // After a reload the browser still has our step history; just sync it.
      history.replaceState({ step: start }, '');
    } else {
      // Build history so the phone's back button walks back through the steps.
      history.replaceState({ step: 1 }, '', window.location.pathname);
      for (var s = 2; s <= start; s++) history.pushState({ step: s }, '');
    }
    go(start, { fromHistory: true, initial: true });
  }

  window.addEventListener('resize', measureHeader);
  init();
})();
