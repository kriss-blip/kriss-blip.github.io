/* ==========================================================================
   KRISS SERVICE - runtime layer ("PlayStation Service Pro")
   Runs after the built pages hydrate and restyles the home page into the new
   structure: hero + trust bar, a standalone tracking widget, steps, proof of
   work, a store card and a cleaner footer. It never touches the order form
   logic, the tracking page or the language provider.
   Content sources: the shop's own photos under /img/, /content/reviews.json,
   and orders already saved on this device (localStorage "kriss_orders_v1").
   ========================================================================== */
(function () {
  'use strict';

  var WA = 'https://wa.me/201550023040';
  var STORE = 'https://kriss-store.com/';
  var MAP_URL = 'https://maps.app.goo.gl/1DKwQ2rB4b3cJ3EAA';

  /* ---------- logo mark: a geometric K with a signal wave ---------- */
  var LOGO_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.7" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M7 4v16"/>' +
    '<path d="M17.4 4.2 10.2 12.1 17.4 19.9"/>' +
    '<path d="M18.5 8.7a4.7 4.7 0 0 1 0 7.1" stroke-width="1.8" opacity=".9"/>' +
    '</svg>';

  /* ---------- proof of work: real photos from the shop ---------- */
  var PROOF = [
    {
      src: '/img/work-charging-port.jpg',
      tag: 'after',
      tagLabel: { ar: 'بعد الإصلاح', en: 'After repair' },
      fault: { ar: 'سوكت الشحن', en: 'Charging socket' },
      device: 'DualSense · PS5',
      note: {
        ar: 'سوكت شحن جديد متوصل على البوردة سلك بسلك.',
        en: 'A new charging socket wired to the board.'
      }
    },
    {
      src: '/img/repair-analog.jpg',
      tag: 'after',
      tagLabel: { ar: 'بعد الإصلاح', en: 'After repair' },
      fault: { ar: 'الأنالوج', en: 'Analog stick' },
      device: 'DualShock 4 · PS4',
      note: {
        ar: 'لوحة DualShock 4 بموديولي أنالوج جداد.',
        en: 'A DualShock 4 board with new analog modules.'
      }
    },
    {
      src: '/img/work-heatsink-dust.jpg',
      tag: 'before',
      tagLabel: { ar: 'قبل التنظيف', en: 'Before cleaning' },
      fault: { ar: 'التبريد', en: 'Cooling' },
      device: 'PS5',
      note: {
        ar: 'تبريد الجهاز قبل التنظيف — التراب المتراكم بيرفع الحرارة والصوت.',
        en: 'The heatsink before cleaning; dust build-up raises heat and noise.'
      }
    },
    {
      src: '/img/work-console-board.jpg',
      tag: 'work',
      tagLabel: { ar: 'تحت الإصلاح', en: 'In repair' },
      fault: { ar: 'بوردة الجهاز', en: 'Console board' },
      device: 'PS5',
      note: {
        ar: 'بوردة جهاز مفتوحة على طاولة الشغل وقت الفحص.',
        en: 'A console board open on the bench during inspection.'
      }
    },
    {
      src: '/img/controllers-pair.jpg',
      tag: 'part',
      tagLabel: { ar: 'بدائل', en: 'Spares' },
      fault: { ar: 'دراعات بديلة', en: 'Spare controllers' },
      device: 'DualSense · PS5',
      note: {
        ar: 'بدائل بتتفحص قبل ما تطلع، وتشتغل عندك لحد ما الأصلية ترجع.',
        en: 'Spares checked before they go out, working until the originals return.'
      }
    },
    {
      src: '/img/ps4-dualshock.jpg',
      tag: 'part',
      tagLabel: { ar: 'فحص', en: 'Inspection' },
      fault: { ar: 'فحص دراع', en: 'Controller check' },
      device: 'DualShock 4 · PS4',
      note: {
        ar: 'دراع داخل للفحص — الفحص مجاني، ومش بتدفع غير لما يتصلح.',
        en: 'A controller in for inspection; it is free, you pay only for a repair.'
      }
    }
  ];

  /* ---------- order stages, same five the site already uses ---------- */
  var STAGES = [
    { key: 'new', ar: 'تم الاستلام', en: 'Received' },
    { key: 'picking_up', ar: 'في الطريق للاستلام', en: 'On the way' },
    { key: 'in_repair', ar: 'تحت الصيانة', en: 'In repair' },
    { key: 'ready', ar: 'جاهز للتسليم', en: 'Ready' },
    { key: 'delivered', ar: 'تم التسليم', en: 'Delivered' }
  ];
  var BADGE = {
    new: { ar: 'تم الاستلام', en: 'Received', cls: 'kx-badge--blue' },
    picking_up: { ar: 'في الطريق للاستلام', en: 'On the way', cls: 'kx-badge--blue' },
    in_repair: { ar: 'تحت الصيانة', en: 'In repair', cls: 'kx-badge--amber' },
    ready: { ar: 'جاهز للتسليم', en: 'Ready', cls: 'kx-badge--green' },
    delivered: { ar: 'تم التسليم', en: 'Delivered', cls: 'kx-badge--green' }
  };

  var T = {
    heroBadge: { ar: 'B2B & B2C · شبرا مصر والقاهرة', en: 'B2B & B2C · Shubra Masr & Cairo' },
    heroTitle: { ar: 'بدائل فورية، وضمان 10 أيام.', en: 'Instant spares. A 10-day warranty.' },
    heroSub: {
      ar: 'صيانة دراعات وأجهزة PlayStation للمحلات والأفراد في القاهرة.',
      en: 'PlayStation controller and console repair for shops and individuals in Cairo.'
    },
    heroCaption: { ar: 'ورشة KRISS · شبرا مصر', en: 'KRISS workshop · Shubra Masr' },
    trust: [
      { ar: 'فحص مجاني', en: 'Free inspection' },
      { ar: 'بدائل شغالة للمحلات', en: 'Spares for shops' },
      { ar: 'ضمان 10 أيام', en: '10-day warranty' },
      { ar: 'تتبع برقم وQR', en: 'QR tracking' }
    ],
    trackEyebrow: { ar: 'تتبع الطلب', en: 'Order tracking' },
    trackTitle: { ar: 'اعرف طلبك وصل فين.', en: 'See where your order is.' },
    trackSub: {
      ar: 'اكتب رقم الطلب اللي وصلك وقت الإرسال، ونقلك على صفحة الحالة.',
      en: 'Type the order number you got when you sent it, and we take you to its status page.'
    },
    trackPlaceholder: 'KR-2026-0015',
    trackButton: { ar: 'اعرض الحالة', en: 'Show status' },
    trackHint: {
      ar: 'مثال: KR-2026-0015 · أو امسح الـQR اللي في رسالة الطلب',
      en: 'Example: KR-2026-0015 · or scan the QR in your order message'
    },
    trackDemo: { ar: 'مثال توضيحي — مش طلب حقيقي', en: 'Demo example — not a real order' },
    trackReal: { ar: 'آخر طلب من الجهاز ده', en: 'Your latest order on this device' },
    trackSpares: { ar: 'بدائل شغالة عند المحل', en: 'Spares with the shop' },
    trackNote: {
      ar: 'التتبع بيلاقي الطلبات اللي اتبعتت من الجهاز ده. لو بعتّ من جهاز تاني، ابعتلنا رقم الطلب على واتساب.',
      en: 'Tracking finds orders sent from this device. If you ordered elsewhere, send us the number on WhatsApp.'
    },
    proofEyebrow: { ar: 'من الورشة', en: 'Proof of work' },
    proofTitle: { ar: 'شغل حقيقي من طاولة الورشة.', en: 'Real work from the bench.' },
    proofSub: {
      ar: 'مدة الإصلاح بتتحدد وقت تأكيد الطلب، والبدائل معاك من أول يوم. اضغط على أي صورة تكبّرها.',
      en: 'Repair time is set when the order is confirmed, and spares cover you from day one. Tap any photo to enlarge it.'
    },
    storeEyebrow: { ar: 'من نفس المحل', en: 'Same shop' },
    storeTitle: { ar: 'KRISS STORE — أجهزة وألعاب وإكسسوارات.', en: 'KRISS STORE — consoles, games and accessories.' },
    storeBody: {
      ar: 'أجهزة PS4 وPS5، تحميل ألعاب، وإكسسوارات — من نفس المحل في شبرا مصر.',
      en: 'PS4 and PS5 consoles, game downloads and accessories — from the same shop in Shubra Masr.'
    },
    storeCta: { ar: 'زور المتجر', en: 'Visit the store' },
    reviewsEyebrow: { ar: 'آراء العملاء', en: 'Customer words' },
    reviewsTitle: { ar: 'اللي اتعامل معانا بيقول إيه.', en: 'What the people we work with say.' },
    galleryEyebrow: { ar: 'صور المحل', en: 'The shop' }
  };

  function lang() {
    return document.documentElement.lang === 'en' ? 'en' : 'ar';
  }
  function t(key) {
    var v = T[key];
    return v ? v[lang()] : '';
  }
  function pick(obj) {
    return obj ? obj[lang()] || obj.ar : '';
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function svgIcon(paths, extra) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', extra || '1.9');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    s.innerHTML = paths;
    return s;
  }

  /* ---------- lightbox ---------- */
  var lb = null;
  function closeLb() {
    if (!lb) return;
    lb.remove();
    lb = null;
    document.body.classList.remove('kx-locked');
    document.removeEventListener('keydown', onKey);
  }
  function onKey(e) {
    if (e.key === 'Escape') closeLb();
  }
  function openLb(item) {
    closeLb();
    lb = el('div', 'kx-lb');
    var box = el('div');
    var img = el('img');
    img.src = item.src;
    img.alt = item.alt || '';
    box.appendChild(img);
    if (item.caption) box.appendChild(el('p', null, item.caption));
    var btn = el('button', null, '×');
    btn.setAttribute('aria-label', lang() === 'en' ? 'Close' : 'إغلاق');
    btn.addEventListener('click', closeLb);
    lb.appendChild(box);
    lb.appendChild(btn);
    lb.addEventListener('click', function (e) {
      if (e.target === lb) closeLb();
    });
    document.addEventListener('keydown', onKey);
    document.body.classList.add('kx-locked');
    document.body.appendChild(lb);
  }

  /* ---------- logo ---------- */
  function applyLogo() {
    var marks = [].slice.call(document.querySelectorAll('header a[aria-label="KRISS SERVICE"] span.grid, footer span.flex > span.grid'));
    marks.forEach(function (m) {
      if (m.getAttribute('data-kx-logo') === '1') return;
      m.className = 'kx-logo-mark';
      m.innerHTML = LOGO_SVG;
      m.setAttribute('data-kx-logo', '1');
    });
    var texts = [].slice.call(document.querySelectorAll('header a[aria-label="KRISS SERVICE"] span.leading-none, footer span.flex > span.leading-none'));
    texts.forEach(function (w) {
      w.className = 'kx-logo-text';
    });
  }

  /* ---------- hero ---------- */
  function hero() {
    var sec = document.querySelector('main > section');
    if (!sec) return;
    sec.classList.add('kx-hero');
    var grid = sec.querySelector(':scope > div:nth-of-type(2)') || sec.querySelector('div.grid');
    if (grid) grid.classList.add('kx-hero-grid');

    // badge
    var badge = sec.querySelector('span.chip, .kx-hero-badge');
    if (badge) {
      badge.className = 'kx-hero-badge';
      badge.innerHTML = '<span class="kx-dot"></span>';
      badge.appendChild(document.createTextNode(t('heroBadge')));
    }

    // headline + subline
    var h1 = sec.querySelector('h1');
    if (h1) h1.textContent = t('heroTitle');
    var sub = h1 && h1.parentNode.querySelector('p');
    if (sub) {
      sub.className = 'kx-subline';
      sub.textContent = t('heroSub');
    }

    // CTA row
    var actions = sec.querySelector('a.btn-primary');
    if (actions && actions.parentNode) actions.parentNode.classList.add('kx-hero-actions');

    // the old chip row becomes the trust bar (rebuilt in the current language)
    var chipRow = null;
    [].slice.call(sec.querySelectorAll('div')).some(function (d) {
      if (d.children.length >= 3 && d.querySelector('span.chip') && !d.querySelector('a')) {
        chipRow = d;
        return true;
      }
    });
    if (chipRow) {
      chipRow.style.display = 'none';
      chipRow.setAttribute('data-kx-hidden', '1');
    }
    var icons = [
      '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
      '<path d="M4 7h16v10H4z"/><path d="M9 17v2M15 17v2"/>',
      '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
      '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><path d="M14 14h2v2h-2zM18 18h2v2h-2z"/>'
    ];
    var bar = sec.querySelector('.kx-trust');
    if (bar) bar.innerHTML = '';
    else {
      bar = el('div', 'kx-trust');
      if (chipRow && chipRow.parentNode) chipRow.parentNode.insertBefore(bar, chipRow.nextSibling);
      else {
        var anchor = sec.querySelector('.kx-hero-actions');
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor.nextSibling);
        else sec.appendChild(bar);
      }
    }
    T.trust.forEach(function (item, i) {
      var row = el('div', 'kx-trust-item');
      row.appendChild(svgIcon(icons[i]));
      row.appendChild(el('span', null, pick(item)));
      bar.appendChild(row);
    });

    // hero photo frame
    var img = sec.querySelector('img');
    if (img && !img.getAttribute('data-kx-framed')) {
      var frame = el('div', 'kx-hero-frame');
      img.parentNode.insertBefore(frame, img);
      img.className = '';
      frame.appendChild(img);
      frame.appendChild(el('span', 'kx-hero-caption', t('heroCaption')));
      img.setAttribute('data-kx-framed', '1');
    }
    var cap = sec.querySelector('.kx-hero-caption');
    if (cap) cap.textContent = t('heroCaption');

    // the tracking card leaves the hero
    var card = sec.querySelector('div.card');
    if (card) {
      card.style.display = 'none';
      card.setAttribute('data-kx-hidden', '1');
    }
  }

  /* ---------- last order saved on this device ---------- */
  function lastOrder() {
    try {
      var raw = window.localStorage.getItem('kriss_orders_v1');
      if (!raw) return null;
      var list = JSON.parse(raw);
      if (!list || !list.length) return null;
      var o = list[list.length - 1];
      if (!o) return null;
      return {
        no: o.id || o.orderNo || o.number || o.code || '',
        status: BADGE[o.status] ? o.status : 'new',
        spares: o.sparesLeft != null ? o.sparesLeft : o.spares != null ? o.spares : null
      };
    } catch (e) {
      return null;
    }
  }

  /* ---------- standalone tracking section ---------- */
  function trackSection() {
    var main = document.querySelector('main');
    if (!main) return;
    var real = lastOrder();
    var no = real && real.no ? real.no : 'KR-2026-0015';
    var status = real ? real.status : 'in_repair';
    var idx = STAGES.map(function (s) { return s.key; }).indexOf(status);
    if (idx < 0) idx = 0;
    var pct = ((idx + 1) / STAGES.length) * 100;

    var sec = el('section', 'kx-track');
    sec.id = 'kx-track';
    var wrap = el('div', 'container-x kx-track-grid');

    /* left: the lookup form */
    var left = el('div');
    left.appendChild(el('p', 'eyebrow', t('trackEyebrow')));
    left.appendChild(el('h2', 'h2', t('trackTitle')));
    left.appendChild(el('p', 'muted', t('trackSub')));
    var form = el('form', 'kx-track-form');
    var input = el('input', 'input');
    input.type = 'text';
    input.dir = 'ltr';
    input.placeholder = 'KR-2026-0015';
    input.setAttribute('aria-label', 'KR-2026-0015');
    input.autocomplete = 'off';
    input.spellcheck = false;
    var btn = el('button', 'btn-primary', t('trackButton'));
    btn.type = 'submit';
    form.appendChild(input);
    form.appendChild(btn);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = (input.value || '').trim().toUpperCase();
      if (!v) {
        input.focus();
        return;
      }
      window.location.href = '/track/?o=' + encodeURIComponent(v);
    });
    left.appendChild(form);
    left.appendChild(el('p', 'kx-track-hint', t('trackHint')));

    /* right: the status card */
    var card = el('div', 'kx-track-card');
    var head = el('div', 'kx-track-head');
    var meta = el('div');
    meta.appendChild(el('p', 'kx-track-label', lang() === 'en' ? 'Order' : 'طلب'));
    meta.appendChild(el('p', 'kx-track-no', no));
    if (real && real.spares != null) {
      meta.appendChild(el('p', 'kx-track-meta', t('trackSpares') + ': ' + real.spares));
    }
    head.appendChild(meta);
    var badge = el('span', 'kx-badge ' + (BADGE[status] ? BADGE[status].cls : 'kx-badge--blue'));
    badge.appendChild(el('span', 'kx-badge-dot'));
    badge.appendChild(document.createTextNode(BADGE[status] ? pick(BADGE[status]) : ''));
    head.appendChild(badge);
    card.appendChild(head);

    var prog = el('div', 'kx-progress');
    var rail = el('div', 'kx-progress-rail');
    var fill = el('div', 'kx-progress-fill');
    fill.style.setProperty('--kx-p', pct + '%');
    rail.appendChild(fill);
    prog.appendChild(rail);
    var ol = el('ol', 'kx-stages');
    STAGES.forEach(function (s, i) {
      var li = el('li', 'kx-stage');
      li.setAttribute('data-state', s.key);
      if (i < idx) li.classList.add('is-done');
      if (i === idx) li.classList.add('is-current');
      var dot = el('span', 'kx-stage-dot', i < idx ? '✓' : String(i + 1));
      li.appendChild(dot);
      li.appendChild(el('span', 'kx-stage-label', pick(s)));
      ol.appendChild(li);
    });
    prog.appendChild(ol);
    card.appendChild(prog);

    var note = el('p', 'kx-demo');
    note.appendChild(svgIcon('<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/>', '1.8'));
    note.appendChild(document.createTextNode(real ? t('trackReal') : t('trackDemo')));
    card.appendChild(note);
    card.appendChild(el('p', 'kx-track-note', t('trackNote')));

    wrap.appendChild(left);
    wrap.appendChild(card);
    sec.appendChild(wrap);

    var heroSec = document.querySelector('main > section');
    if (heroSec && heroSec.parentNode) heroSec.parentNode.insertBefore(sec, heroSec.nextSibling);
    else main.insertBefore(sec, main.firstChild);
  }

  /* ---------- steps + features classes ---------- */
  function markSections() {
    var secs = [].slice.call(document.querySelectorAll('main > section'));
    secs.forEach(function (s, i) {
      var txt = s.textContent || '';
      if (/تلات خطوات|Three steps|3 steps/i.test(txt)) {
        s.classList.add('kx-steps');
        var grid = s.querySelector('div.grid');
        if (grid) {
          grid.classList.add('kx-steps-grid');
          [].slice.call(grid.children).forEach(function (c) { c.classList.add('kx-step'); });
        }
      }
      if (/نفس الخدمة|Same service/i.test(txt)) s.classList.add('kx-features');
      if (/جاهز تبدأ|Ready to start/i.test(txt)) {
        s.classList.add('kx-cta');
        var band = s.querySelector('div');
        if (band) band.classList.add('kx-cta-band');
      }
      if (i === 1 && s.className.indexOf('border-y') > -1) {
        // the thin strip repeats the hero trust bar - drop it
        s.style.display = 'none';
        s.setAttribute('data-kx-hidden', '1');
      }
    });
  }

  /* ---------- proof of work ---------- */
  function proofSection() {
    var sec = el('section', 'kx-proof-sec');
    sec.id = 'kx-proof';
    var wrap = el('div', 'container-x');
    wrap.appendChild(el('p', 'eyebrow', t('proofEyebrow')));
    wrap.appendChild(el('h2', 'h2', t('proofTitle')));
    wrap.appendChild(el('p', 'muted kx-proof-sub', t('proofSub')));
    var grid = el('div', 'kx-proof-grid');
    PROOF.forEach(function (item) {
      var art = el('article', 'kx-proof');
      var media = el('div', 'kx-proof-media');
      var img = el('img');
      img.src = item.src;
      img.alt = pick(item.fault) + ' — ' + item.device;
      img.loading = 'lazy';
      img.decoding = 'async';
      media.appendChild(img);
      media.appendChild(el('span', 'kx-proof-tag kx-proof-tag--' + item.tag, pick(item.tagLabel)));
      var body = el('div', 'kx-proof-body');
      body.appendChild(el('p', 'kx-proof-fault', pick(item.fault)));
      body.appendChild(el('h3', null, item.device));
      body.appendChild(el('p', 'kx-proof-note', pick(item.note)));
      art.appendChild(media);
      art.appendChild(body);
      art.setAttribute('role', 'button');
      art.setAttribute('tabindex', '0');
      var open = function () {
        openLb({ src: item.src, alt: img.alt, caption: pick(item.fault) + ' — ' + item.device });
      };
      art.addEventListener('click', open);
      art.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
      grid.appendChild(art);
    });
    wrap.appendChild(grid);
    sec.appendChild(wrap);
    return sec;
  }

  /* ---------- store card ---------- */
  function storeSection() {
    var sec = el('section', 'kx-store');
    sec.id = 'kx-store';
    var wrap = el('div', 'container-x');
    var card = el('div', 'kx-store-card');
    var copy = el('div');
    copy.appendChild(el('p', 'kx-store-eyebrow', t('storeEyebrow')));
    copy.appendChild(el('h2', null, t('storeTitle')));
    copy.appendChild(el('p', null, t('storeBody')));
    card.appendChild(copy);
    var a = el('a', 'btn-primary', t('storeCta'));
    a.href = STORE;
    a.target = '_blank';
    a.rel = 'noreferrer';
    card.appendChild(a);
    wrap.appendChild(card);
    sec.appendChild(wrap);
    return sec;
  }

  /* ---------- reviews ---------- */
  function buildReviews(list) {
    var sec = el('section', 'kx-proof-sec');
    sec.id = 'kx-reviews';
    var wrap = el('div', 'container-x');
    wrap.appendChild(el('p', 'eyebrow', t('reviewsEyebrow')));
    wrap.appendChild(el('h2', 'h2', t('reviewsTitle')));
    var grid = el('div', 'kx-reviews');
    list.forEach(function (r) {
      var card = el('article', 'kx-review');
      card.appendChild(el('p', null, lang() === 'en' && r.text_en ? r.text_en : r.text));
      var name = lang() === 'en' && r.name_en ? r.name_en : r.name;
      var meta = lang() === 'en' && r.meta_en ? r.meta_en : r.meta;
      if (name || meta) {
        var f = el('footer', null, name || '');
        if (meta) f.appendChild(el('span', null, ' · ' + meta));
        card.appendChild(f);
      }
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    sec.appendChild(wrap);
    return sec;
  }

  function reviews() {
    return fetch('/content/reviews.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        var list = (data && data.reviews) || [];
        list = list.filter(function (r) { return r && typeof r.text === 'string' && r.text.trim(); });
        if (!list.length) return;
        var cta = ctaSection();
        var sec = buildReviews(list);
        if (cta && cta.parentNode) cta.parentNode.insertBefore(sec, cta);
      })
      .catch(function () {});
  }

  function ctaSection() {
    return [].slice.call(document.querySelectorAll('main > section')).filter(function (s) {
      return /جاهز تبدأ|Ready to start/.test(s.textContent || '');
    })[0];
  }

  /* ---------- structured data ---------- */
  function jsonld() {
    var origin = location.origin;
    var business = {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: 'KRISS SERVICE',
      description: 'صيانة دراعات وأجهزة PlayStation للمحلات والأفراد في القاهرة.',
      url: origin + '/',
      image: origin + '/img/hero-shop.jpg',
      telephone: '+201554348292',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'شبرا مصر، مترو سانت تريز، بجوار مونچيني',
        addressLocality: 'شبرا مصر',
        addressRegion: 'القاهرة',
        addressCountry: 'EG'
      },
      areaServed: { '@type': 'City', name: 'القاهرة' },
      sameAs: ['https://www.facebook.com/groups/282943693151933/']
    };
    var blocks = [business];
    if (location.pathname.indexOf('/faq') === 0) {
      var qa = [
        ['الصيانة بتاخد قد إيه؟', 'مهما خدت وقت، شغلك مش بيقف - البدائل معاك من أول يوم لحد ما الأصلية ترجع. وبنبلغك بالمدة المتوقعة وقت تأكيد الطلب.'],
        ['الفحص بكام؟', 'الفحص مجاني. مش بتدفع غير لما تتصلح.'],
        ['الضمان؟', '10 أيام على نفس العطل.'],
        ['بتغطوا محافظات إيه؟', 'القاهرة حاليًا، وبنوسع لباقي المحافظات قريب.'],
        ['البديل بيشتغل بنفس كفاءة الأصلي؟', 'أيوه. البدائل بتتفحص قبل التسليم وبتشتغل على نفس الأجهزة.'],
        ['لو الدراع ما اتصلحش؟', 'بنبلغك قبل ما نعمل أي حاجة.']
      ];
      blocks.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: qa.map(function (x) {
          return {
            '@type': 'Question',
            name: x[0],
            acceptedAnswer: { '@type': 'Answer', text: x[1] }
          };
        })
      });
    }
    blocks.forEach(function (b, i) {
      var s = document.getElementById('kx-ld-' + i);
      if (!s) {
        s = document.createElement('script');
        s.type = 'application/ld+json';
        s.id = 'kx-ld-' + i;
        document.head.appendChild(s);
      }
      s.textContent = JSON.stringify(b);
    });
  }

  /* ---------- store links in the header and footer ---------- */
  function storeLinks() {
    var label = lang() === 'en' ? 'Store' : 'المتجر';
    [].slice.call(document.querySelectorAll('header a[href^="/contact"]')).forEach(function (c) {
      var item = c.parentNode.tagName === 'LI' ? c.parentNode : c;
      var box = item.parentNode;
      var a = box.querySelector('[data-kx-store]');
      if (!a) {
        a = el('a', c.className);
        a.href = STORE;
        a.setAttribute('data-kx-store', '1');
        box.insertBefore(a, item.nextSibling);
      }
      if (a.textContent !== label) a.textContent = label;
    });
    var first = document.querySelector('footer ul a[href^="/how-it-works"]');
    if (first) {
      var list = first.closest('ul');
      var link = list.querySelector('[data-kx-store]');
      if (!link) {
        var li = el('li');
        link = el('a', 'hover:text-neon');
        link.href = STORE;
        link.setAttribute('data-kx-store', '1');
        li.appendChild(link);
        list.appendChild(li);
      }
      var text = lang() === 'en' ? 'KRISS STORE: consoles and accessories' : 'متجر KRISS STORE: أجهزة وإكسسوارات';
      if (link.textContent !== text) link.textContent = text;
    }
  }

  /* ---------- page hooks ---------- */
  function clean() {
    [].slice.call(document.querySelectorAll('[data-kx-map]')).forEach(function (n) { n.remove(); });
    [].slice.call(document.querySelectorAll('[data-kx-shots]')).forEach(function (n) { n.remove(); });
    ['kx-track', 'kx-proof', 'kx-store', 'kx-reviews'].forEach(function (id) {
      var n = document.getElementById(id);
      if (n) n.remove();
    });
    closeLb();
    [].slice.call(document.querySelectorAll('[data-kx-hidden]')).forEach(function (n) {
      n.style.display = '';
      n.removeAttribute('data-kx-hidden');
    });
  }

  function home() {
    var main = document.querySelector('main');
    if (!main) return;
    hero();
    markSections();
    trackSection();

    var cta = ctaSection();
    var proof = proofSection();
    var store = storeSection();
    if (cta && cta.parentNode) {
      cta.parentNode.insertBefore(proof, cta);
      cta.parentNode.insertBefore(store, cta);
    } else {
      main.appendChild(proof);
      main.appendChild(store);
    }
    // the lone decorative photo strip is replaced by the proof grid
    [].slice.call(main.querySelectorAll('section')).forEach(function (s) {
      var imgs = s.querySelectorAll('img');
      if (imgs.length === 1 && s.className.indexOf('pb-4') > -1) {
        s.style.display = 'none';
        s.setAttribute('data-kx-hidden', '1');
      }
    });
    return true;
  }

  function trackNote() {
    var main = document.querySelector('main');
    if (!main) return;
    var btn = main.querySelector('button');
    if (!btn) return;
    var box = el('div', 'kx-track');
    box.id = 'kx-track-note';
    box.style.paddingTop = '0';
    var wrap = el('div', 'container-x');
    var card = el('div', 'kx-track-card');
    card.appendChild(el('p', 'kx-track-note', t('trackNote')));
    var a = el('a', 'btn-primary', lang() === 'en' ? 'Message us on WhatsApp' : 'كلمنا على واتساب');
    a.href = WA;
    a.target = '_blank';
    a.rel = 'noreferrer';
    a.style.marginTop = '0.9rem';
    a.style.display = 'inline-flex';
    card.appendChild(a);
    wrap.appendChild(card);
    box.appendChild(wrap);
    var host = btn.closest('div').parentNode;
    host.parentNode.insertBefore(box, host.nextSibling);
  }

  /* ---------- «الموقع على الخريطة» next to the address ---------- */
  function mapPin(cls) {
    var svg = svgIcon(
      '<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
      '1.8'
    );
    svg.setAttribute('class', cls);
    return svg;
  }

  function mapLinks() {
    var label = lang() === 'en' ? 'Open in Maps' : 'الموقع على الخريطة';
    // footer: the plain address line gets a tappable chip
    [].slice.call(document.querySelectorAll('footer ul li')).forEach(function (li) {
      if (li.querySelector('a')) return;
      var txt = li.textContent || '';
      if (txt.indexOf('شبرا مصر') === -1 && txt.indexOf('Shubra') === -1) return;
      if (li.querySelector('[data-kx-map]')) return;
      var a = el('a', 'kx-maplink');
      a.href = MAP_URL;
      a.target = '_blank';
      a.rel = 'noreferrer';
      a.setAttribute('data-kx-map', '1');
      a.appendChild(mapPin('kx-map-pin'));
      a.appendChild(el('span', null, label));
      li.appendChild(a);
    });
    // contact page: the address card is already the link, so name it
    var card = document.querySelector('main a[href*="maps.app.goo.gl"]');
    if (card && card.getAttribute('href') !== MAP_URL) card.setAttribute('href', MAP_URL);
    if (card && !card.querySelector('[data-kx-map]')) {
      var host = card.querySelector('p.font-semibold') || card.querySelector('div');
      if (host && host.parentNode) {
        var note = el('span', 'kx-mapnote');
        note.setAttribute('data-kx-map', '1');
        note.appendChild(mapPin('kx-map-pin'));
        note.appendChild(el('span', null, label));
        host.parentNode.appendChild(note);
      }
    }
  }

  /* ---------- device photos on the pickup form ---------- */
  var PHOTO_API = '/api/photos';
  var PHOTO_KEY = 'zS-Emc03X9Zs686a_O57YRgR6PisLEvT';
  var PHOTO_MAX = 6;
  var PHOTO_EDGE = 1600;
  var PHOTO_Q = 0.82;
  var shots = [];
  var shotRefId = '';
  var shotWired = false;
  var shotWaUrl = '';

  function shotsLang(ar, en) { return lang() === 'en' ? en : ar; }

  function shotRef() {
    if (shotRefId) return shotRefId;
    var raw = '';
    try { if (window.crypto && crypto.randomUUID) raw = crypto.randomUUID().replace(/-/g, ''); } catch (e) {}
    if (!raw) raw = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    shotRefId = 'k' + raw.replace(/[^A-Za-z0-9]/g, '').slice(0, 28);
    return shotRefId;
  }

  function shotLink() { return location.origin + '/p/' + shotRef(); }

  function shotCount(state) {
    var n = 0;
    for (var i = 0; i < shots.length; i++) if (!state || shots[i].state === state) n++;
    return n;
  }

  function shotKb() {
    var t = 0;
    for (var i = 0; i < shots.length; i++) t += shots[i].size || 0;
    return Math.max(1, Math.round(t / 1024));
  }

  /* every photo is re-drawn through a canvas: this caps the size and drops
     EXIF (including GPS) before anything leaves the phone */
  function compressShot(file, idx) {
    return new Promise(function (resolve) {
      if (!file || !/^image\//.test(file.type || '')) return resolve(null);
      var url = URL.createObjectURL(file);
      var img = new Image();
      var done = false;
      function finish(blob) {
        if (done) return;
        done = true;
        URL.revokeObjectURL(url);
        resolve(blob && blob.size > 3000 ? { idx: idx, blob: blob, size: blob.size, state: 'new' } : null);
      }
      img.onload = function () {
        try {
          var w = img.naturalWidth || img.width || 0;
          var h = img.naturalHeight || img.height || 0;
          if (!w || !h) return finish(null);
          var s = Math.min(1, PHOTO_EDGE / Math.max(w, h));
          var cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(w * s));
          cv.height = Math.max(1, Math.round(h * s));
          var ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
          if (!cv.toBlob) return finish(null);
          cv.toBlob(function (blob) { finish(blob); }, 'image/jpeg', PHOTO_Q);
        } catch (e) { finish(null); }
      };
      img.onerror = function () { finish(null); };
      img.src = url;
    });
  }

  function uploadShot(shot, attempt) {
    attempt = attempt || 0;
    shot.state = 'up';
    shotNote();
    var fd = new FormData();
    fd.append('ref', shot.ref || shotRef());
    fd.append('idx', String(shot.idx));
    fd.append('file', shot.blob, 'photo-' + shot.idx + '.jpg');
    // a phone that backgrounds the page can leave a request hanging forever:
    // give it 45s, then treat it as a failure and let the retry take over
    var ctl = null;
    var killer = null;
    try {
      if (window.AbortController) {
        ctl = new AbortController();
        killer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 45000);
      }
    } catch (e) {}
    function clearKiller() { if (killer) { clearTimeout(killer); killer = null; } }
    return fetch(PHOTO_API + '/upload', {
      method: 'POST',
      headers: { 'x-photo-key': PHOTO_KEY },
      body: fd,
      credentials: 'omit',
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      clearKiller();
      if (r.ok) { shot.state = 'ok'; return true; }
      if (r.status >= 400 && r.status < 500) { shot.state = 'fail'; return false; }
      throw new Error('http ' + r.status);
    }).catch(function () {
      clearKiller();
      if (attempt < 1) {
        return new Promise(function (res) { setTimeout(res, 1600); })
          .then(function () { return uploadShot(shot, attempt + 1); });
      }
      shot.state = 'fail';
      return false;
    }).then(function (ok) {
      shotNote();
      shotCard();
      return ok;
    });
  }

  function uploadShots(list) {
    var i = 0;
    function step() {
      if (i >= list.length) { shotNote(); shotCard(); return; }
      uploadShot(list[i++]).then(step);
    }
    step();
  }

  function shotNote() {
    var host = document.querySelector('[data-kx-shots="host"]');
    if (!host) return;
    var box = host.querySelector('[data-kx-shots="note"]');
    if (!box) {
      box = el('p', 'kx-shots-note');
      box.setAttribute('data-kx-shots', 'note');
      host.appendChild(box);
    }
    if (!shots.length) { box.style.display = 'none'; return; }
    box.style.display = '';
    var up = shotCount('up'), bad = shotCount('fail'), good = shotCount('ok');
    var text;
    if (up) text = shotsLang('بنرفع الصور... (' + up + ' فاضل)', 'Uploading... (' + up + ' left)');
    else if (bad) text = shotsLang('في ' + bad + ' صور مش اترفعت — هتتبعت في محادثة واتساب', bad + ' photo(s) did not upload - send them in the WhatsApp chat');
    else if (good) text = shotsLang(good + ' صور جاهزة (' + shotKb() + ' ك.ب) — هتوصل مع الطلب', good + ' photos ready (' + shotKb() + ' KB) - they go with the order');
    else text = shotsLang(shots.length + ' صور مختارة (' + shotKb() + ' ك.ب)', shots.length + ' photos chosen (' + shotKb() + ' KB)');
    box.textContent = '';
    box.appendChild(el('span', 'kx-shots-dot', bad ? '!' : good ? '\u2713' : '\u2191'));
    box.appendChild(el('span', null, text));
    // the form's own bare count line is now redundant next to ours
    var countRe = lang() === 'en' ? /^\d+\s*photo\(s\) selected$/ : /^\d+\s*صورة مختارة$/;
    [].slice.call(document.querySelectorAll('main p')).forEach(function (p) {
      if (countRe.test((p.textContent || '').trim())) p.style.display = 'none';
    });
  }

  function shotCard() {
    if (!shots.length) return;
    var main = document.querySelector('main');
    if (!main) return;
    var title = shotsLang('تم إرسال الطلب', 'Order sent');
    var found = null;
    var nodes = main.querySelectorAll('h1,h2,h3,p,span,div');
    for (var i = 0; i < nodes.length; i++) {
      if ((nodes[i].textContent || '').trim() === title && nodes[i].children.length === 0) { found = nodes[i]; break; }
    }
    if (!found) return;
    var host = found.closest('.card') || found.parentElement;
    if (!host) return;
    var good = shotCount('ok'), bad = shotCount('fail'), up = shotCount('up');
    var box = host.querySelector('[data-kx-shots="card"]');
    if (!box) {
      box = el('div', 'kx-shots-card');
      box.setAttribute('data-kx-shots', 'card');
      host.appendChild(box);
    }
    box.textContent = '';
    var head = el('div', 'kx-shots-head');
    head.appendChild(el('span', null, shotsLang('صور الدراعات', 'Controller photos')));
    head.appendChild(el('span', 'kx-shots-count', String(shots.length)));
    box.appendChild(head);
    var thumbs = el('div', 'kx-shots-thumbs');
    shots.forEach(function (s) {
      if (!s.url) { try { s.url = URL.createObjectURL(s.blob); } catch (e) { s.url = ''; } }
      var im = document.createElement('img');
      im.className = 'kx-shots-thumb' + (s.state === 'fail' ? ' is-bad' : '');
      im.alt = shotsLang('صورة ' + s.idx, 'Photo ' + s.idx);
      im.src = s.url;
      thumbs.appendChild(im);
    });
    box.appendChild(thumbs);
    var line = el('p', 'kx-shots-line');
    if (up) line.textContent = shotsLang('لسه بنرفع ' + up + ' صور...', 'Still uploading ' + up + ' photo(s)...');
    else if (bad) line.textContent = shotsLang(bad + ' صور مش اترفعت. ابعتها في نفس محادثة واتساب عشان الفحص يبقى أسرع.', bad + ' photo(s) did not upload. Send them in the same WhatsApp chat so the inspection is faster.');
    else line.textContent = shotsLang(good + ' صور وصلت مع الطلب. هتلاقيها على اللينك اللي في الرسالة.', good + ' photo(s) reached us with the order. They are on the link inside the message.');
    box.appendChild(line);
    var row = el('div', 'kx-shots-row');
    if (good || up) {
      var a = el('a', 'kx-shots-link', shotsLang('افتح صفحة الصور', 'Open the photos page'));
      a.href = shotLink();
      a.target = '_blank';
      a.rel = 'noreferrer';
      row.appendChild(a);
    }
    if (bad) {
      var b = el('button', 'kx-shots-retry', shotsLang('حاول ترفع تاني', 'Upload again'));
      b.type = 'button';
      b.onclick = function () {
        var again = shots.filter(function (s) { return s.state === 'fail'; });
        again.forEach(function (s) { s.state = 'new'; });
        uploadShots(again);
      };
      row.appendChild(b);
    }
    if (row.children.length) box.appendChild(row);
    if (shotWaUrl) {
      [].slice.call(document.querySelectorAll('main a[href*="wa.me"]')).forEach(function (a) {
        if (a.getAttribute('href') !== shotWaUrl) a.setAttribute('href', shotWaUrl);
      });
    }
  }

  function bindShots(orderNo, phone) {
    if (!shots.length || !orderNo) return;
    try {
      fetch(PHOTO_API + '/bind', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-photo-key': PHOTO_KEY },
        body: JSON.stringify({ ref: shotRef(), order_no: String(orderNo), phone: String(phone || '') }),
        credentials: 'omit',
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  function photosHook() {
    var input = document.querySelector('main input[type="file"]');
    if (input && !document.querySelector('[data-kx-shots="host"]')) {
      var box = input.closest('button') || input.parentElement;
      if (box && box.parentElement) {
        var host = el('div', 'kx-shots-host');
        host.setAttribute('data-kx-shots', 'host');
        box.parentElement.insertBefore(host, box.nextSibling);
      }
    }
    if (shots.length) { shotNote(); shotCard(); }
    if (shotWired) return;
    shotWired = true;

    // the picker only exists once step 4 renders, so keep an eye on the form
    if (window.MutationObserver && !photosHook.__obs) {
      photosHook.__obs = new MutationObserver(function () {
        if (photosHook.__t) return;
        photosHook.__t = setTimeout(function () {
          photosHook.__t = null;
          if (!document.querySelector('[data-kx-shots="host"]')) photosHook();
        }, 250);
      });
      var m = document.querySelector('main');
      if (m) photosHook.__obs.observe(m, { childList: true, subtree: true });
    }

    document.addEventListener('change', function (e) {
      var t = e.target;
      if (!t || t.type !== 'file' || String(t.accept || '').indexOf('image') === -1) return;
      if (!document.querySelector('[data-kx-shots="host"]')) photosHook();
      var picked = [].slice.call(t.files || []).slice(0, PHOTO_MAX);
      if (!picked.length) return;
      // a new pick starts a new set: its own ref, so nothing from an older
      // selection can end up on this order
      shots = [];
      shotRefId = '';
      shotWaUrl = '';
      var jobs = picked.map(function (f, i) { return compressShot(f, i + 1); });
      Promise.all(jobs).then(function (list) {
        var setId = shotRef();
        shots = list.filter(Boolean).map(function (s) { s.ref = setId; return s; });
        if (shots.length < picked.length) {
          // some file could not be read on this phone: renumber what survived
          shots.forEach(function (s, i) { s.idx = i + 1; });
        }
        shotNote();
        uploadShots(shots);
      });
    }, true);

    // the order itself: catch the intake POST to tie the photos to its number
    if (window.fetch && !window.fetch.__kx) {
      var realFetch = window.fetch;
      var wrapped = function (input, init) {
        var p = realFetch.apply(this, arguments);
        try {
          var url = typeof input === 'string' ? input : (input && input.url) || '';
          if (url.indexOf('/api/intake') > -1 && init && init.body && shots.length) {
            var body = null;
            try { body = JSON.parse(init.body); } catch (e2) {}
            if (body && body.order_no) {
              bindShots(body.order_no, body.phone);
              setTimeout(shotCard, 500);
              setTimeout(shotCard, 1500);
              setTimeout(shotCard, 3000);
            }
          }
        } catch (e3) {}
        return p;
      };
      wrapped.__kx = true;
      window.fetch = wrapped;
    }

    // the WhatsApp message the app opens gets one extra line pointing at the photos
    if (!window.open.__kx) {
      var realOpen = window.open;
      var openWrapped = function (url) {
        var args = [].slice.call(arguments);
        try {
          if (typeof url === 'string' && url.indexOf('wa.me') > -1 && shots.length) {
            var good = shotCount('ok');
            var line = good
              ? shotsLang('صور الدراعات: ' + good + ' - ' + shotLink(), 'Controller photos: ' + good + ' - ' + shotLink())
              : shotsLang('صور الدراعات: ' + shots.length + ' - هتتبعت في المحادثة دي', 'Controller photos: ' + shots.length + ' - sending in this chat');
            var m = url.match(/([?&]text=)([^&]*)/);
            if (m) {
              var txt = m[2];
              try { txt = decodeURIComponent(txt); } catch (e4) {}
              args[0] = url.replace(m[0], m[1] + encodeURIComponent(txt + '\n' + line));
              shotWaUrl = args[0];
            }
            setTimeout(shotCard, 900);
            setTimeout(shotCard, 2200);
          }
        } catch (e5) {}
        return realOpen.apply(window, args);
      };
      openWrapped.__kx = true;
      window.open = openWrapped;
    }
  }

  function langSwitch() {
    var b = document.querySelector('header button[aria-label="Switch language"]');
    if (!b) return;
    var want = lang() === 'en' ? 'AR' : 'EN';
    if ((b.textContent || '').trim() !== want) b.textContent = want;
    b.setAttribute('title', lang() === 'en' ? 'Switch to Arabic' : 'التبديل للإنجليزي');
  }

  function themeColor() {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', '#090d16');
  }

  function refresh() {
    clean();
    themeColor();
    mapLinks();
    langSwitch();
    applyLogo();
    jsonld();
    storeLinks();
    var path = location.pathname.replace(/\/index\.html$/, '/');
    if (path === '/' || path === '/index.html') {
      home();
      reviews();
    } else if (path.indexOf('/track') === 0) {
      trackNote();
    } else if (path.indexOf('/request') === 0) {
      photosHook();
    }
    var nav = document.querySelector('main nav');
    if (nav) nav.classList.add('kx-sticky');
  }

  /* ---------- run after hydration, and again on route / language change ---------- */
  var timer = null;
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(refresh, 140);
  }

  function boot() {
    schedule();
    var header = document.querySelector('header');
    if (header) new MutationObserver(storeLinks).observe(header, { childList: true, subtree: true });
    ['pushState', 'replaceState'].forEach(function (m) {
      var orig = history[m];
      if (!orig || orig.__kx) return;
      var wrapped = function () {
        var r = orig.apply(this, arguments);
        schedule();
        return r;
      };
      wrapped.__kx = true;
      history[m] = wrapped;
    });
    window.addEventListener('popstate', schedule);
    new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        if (records[i].attributeName === 'lang' || records[i].attributeName === 'dir') {
          schedule();
          return;
        }
      }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
  }

  if (document.readyState === 'complete') setTimeout(boot, 300);
  else window.addEventListener('load', function () { setTimeout(boot, 300); });
})();
