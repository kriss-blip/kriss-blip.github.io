/* ==========================================================================
   KRISS SERVICE - polish layer (runtime)
   Adds the gallery, the reviews block, structured data and a few honest
   notes on top of the built pages. It never touches the order form logic.
   Content sources:
     - gallery photos: /img/*.jpg  (the shop's own photos, already on the site)
     - reviews:        /content/reviews.json  (empty until real reviews exist)
   ========================================================================== */
(function () {
  'use strict';

  var WA = 'https://wa.me/201550023040';
  var GALLERY = [
    { src: '/img/work-charging-port.jpg', alt: 'سوكت شحن متوصل على البوردة سلك بسلك',
      ar: 'سوكت شحن متوصل على البوردة سلك بسلك.', en: 'A charging socket wired to the board.' },
    { src: '/img/work-console-board.jpg', alt: 'بوردة جهاز مفتوحة على طاولة الشغل',
      ar: 'بوردة جهاز مفتوحة على طاولة الشغل.', en: 'A console board open on the bench.' },
    { src: '/img/work-heatsink-dust.jpg', alt: 'تبريد الجهاز قبل التنظيف، مليان تراب',
      ar: 'تبريد الجهاز قبل التنظيف.', en: 'A console heatsink before cleaning.' },
    { src: '/img/hero-shop.jpg', alt: 'واجهة محل KRISS STORE بعلامة PS5', featured: true,
      ar: 'واجهة المحل في شبرا مصر', en: 'Our shop in Shubra Masr' },
    { src: '/img/repair-analog.jpg', alt: 'لوحة دراع DualShock 4 بعد تغيير موديولي الأنالوج',
      ar: 'لوحة دراع DualShock 4 بموديولي أنالوج جداد', en: 'A DualShock 4 board with new analog modules' },
    { src: '/img/controllers-pair.jpg', alt: 'دراعين DualSense جانب بعض على طاولة',
      ar: 'دراعين DualSense', en: 'Two DualSense controllers' },
    { src: '/img/ps5-console.jpg', alt: 'بلايستيشن 5 مع دراع DualSense',
      ar: 'جهاز PS5 ودراعه', en: 'A PS5 and its controller' },
    { src: '/img/ps4-dualshock.jpg', alt: 'دراع DualShock 4 لـ PlayStation 4',
      ar: 'دراع DualShock 4', en: 'A DualShock 4 controller' },
    { src: '/img/pricing-banner.jpg', alt: 'بلايستيشن 5 مع دراع DualSense',
      ar: 'دراع DualSense وجهاز PS5', en: 'A DualSense and a PS5' }
  ];

  var T = {
    galleryEyebrow: { ar: 'من الورشة', en: 'From the workshop' },
    galleryTitle: { ar: 'صور من المحل والورشة.', en: 'Photos from the shop and the bench.' },
    gallerySub: { ar: 'اضغط على أي صورة تكبّرها.', en: 'Tap any photo to enlarge it.' },
    reviewsEyebrow: { ar: 'آراء العملاء', en: 'Customer words' },
    reviewsTitle: { ar: 'اللي اتعامل معانا بيقول إيه.', en: 'What the people we work with say.' },
    trackNote: {
      ar: 'التتبع بيلاقي الطلبات اللي اتبعتت من الجهاز ده. لو بعتّ من جهاز تاني أو محتاج تحديث لحالة الطلب، كلمنا على واتساب وبنرد عليك برقم الطلب.',
      en: 'Tracking finds orders sent from this device. If you ordered from another device, or you want an update, message us on WhatsApp with your order number.'
    },
    trackCta: { ar: 'كلمنا على واتساب', en: 'Message us on WhatsApp' }
  };

  function lang() {
    return document.documentElement.lang === 'en' ? 'en' : 'ar';
  }
  function t(key) {
    var v = T[key];
    return v ? v[lang()] : '';
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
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

  /* ---------- gallery ---------- */
  function buildGallery() {
    var sec = el('section', 'kx-sec');
    sec.id = 'kx-gallery';
    var wrap = el('div', 'container-x');
    wrap.appendChild(el('p', 'eyebrow', t('galleryEyebrow')));
    wrap.appendChild(el('h2', 'h2 mt-3', t('galleryTitle')));
    wrap.appendChild(el('p', 'muted mt-3 max-w-2xl', t('gallerySub')));
    var grid = el('div', 'kx-gallery');
    GALLERY.forEach(function (item) {
      var fig = el('figure', item.featured ? 'kx-shot kx-shot--wide' : 'kx-shot');
      var img = el('img');
      img.src = item.src;
      img.alt = item.alt;
      img.loading = 'lazy';
      img.decoding = 'async';
      fig.appendChild(img);
      fig.appendChild(el('figcaption', null, lang() === 'en' ? item.en : item.ar));
      fig.setAttribute('role', 'button');
      fig.setAttribute('tabindex', '0');
      var open = function () {
        openLb({ src: item.src, alt: item.alt, caption: lang() === 'en' ? item.en : item.ar });
      };
      fig.addEventListener('click', open);
      fig.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
      grid.appendChild(fig);
    });
    wrap.appendChild(grid);
    sec.appendChild(wrap);
    return sec;
  }

  /* ---------- reviews ---------- */
  function buildReviews(list) {
    var sec = el('section', 'kx-sec kx-sec-alt');
    sec.id = 'kx-reviews';
    var wrap = el('div', 'container-x');
    wrap.appendChild(el('p', 'eyebrow', t('reviewsEyebrow')));
    wrap.appendChild(el('h2', 'h2 mt-3', t('reviewsTitle')));
    var grid = el('div', 'kx-reviews');
    list.forEach(function (r) {
      var card = el('article', 'kx-review');
      var p = el('p', null, lang() === 'en' && r.text_en ? r.text_en : r.text);
      card.appendChild(p);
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

  /* ---------- link to the shop's store (header, mobile menu, footer) ---------- */
  var STORE = 'https://kriss-store.com/';
  function storeLinks() {
    var label = lang() === 'en' ? 'Store' : 'المتجر';
    // every header list that holds the contact link: desktop nav, and the mobile menu when open
    [].slice.call(document.querySelectorAll('header a[href^="/contact"]')).forEach(function (c) {
      var item = c.parentNode.tagName === 'LI' ? c.parentNode : c;
      var box = item.parentNode;
      var a = box.querySelector('[data-kx-store]');
      if (!a) {
        a = el('a', c.className.replace('bg-white/10', '').replace('text-neon', 'text-white/70 hover:text-white'));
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
    ['kx-gallery', 'kx-reviews', 'kx-track-note'].forEach(function (id) {
      var n = document.getElementById(id);
      if (n) n.remove();
    });
    closeLb();
    var hidden = document.querySelector('[data-kx-hidden]');
    if (hidden) {
      hidden.style.display = '';
      hidden.removeAttribute('data-kx-hidden');
    }
  }

  function home() {
    var main = document.querySelector('main');
    if (!main) return;
    var sections = [].slice.call(main.querySelectorAll('section'));
    var cta = sections.filter(function (s) {
      return /جاهز تبدأ|Ready to start/.test(s.textContent || '');
    })[0];

    // The lone decorative photo strip is replaced by the gallery.
    sections.forEach(function (s) {
      var imgs = s.querySelectorAll('img');
      if (imgs.length === 1 && s.className.indexOf('pb-4') > -1) {
        s.style.display = 'none';
        s.setAttribute('data-kx-hidden', '1');
      }
    });

    var gallery = buildGallery();
    if (cta && cta.parentNode) cta.parentNode.insertBefore(gallery, cta);
    else main.appendChild(gallery);

    return gallery;
  }

  function reviews() {
    return fetch('/content/reviews.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        var list = (data && data.reviews) || [];
        list = list.filter(function (r) { return r && typeof r.text === 'string' && r.text.trim(); });
        if (!list.length) return;
        var main = document.querySelector('main');
        if (!main) return;
        var cta = [].slice.call(main.querySelectorAll('section')).filter(function (s) {
          return /جاهز تبدأ|Ready to start/.test(s.textContent || '');
        })[0];
        var sec = buildReviews(list);
        if (cta && cta.parentNode) cta.parentNode.insertBefore(sec, cta);
        else main.appendChild(sec);
      })
      .catch(function () {});
  }

  function trackNote() {
    var main = document.querySelector('main');
    if (!main) return;
    var btn = main.querySelector('button');
    if (!btn) return;
    var box = el('div', 'kx-sec');
    box.id = 'kx-track-note';
    box.style.paddingTop = '0';
    var wrap = el('div', 'container-x');
    var card = el('div', 'card p-5');
    card.appendChild(el('p', 'muted', t('trackNote')));
    var a = el('a', 'btn-primary mt-4', t('trackCta'));
    a.href = WA;
    a.target = '_blank';
    a.rel = 'noreferrer';
    card.appendChild(a);
    wrap.appendChild(card);
    box.appendChild(wrap);
    var host = btn.closest('div').parentNode;
    host.parentNode.insertBefore(box, host.nextSibling);
  }

  function refresh() {
    clean();
    jsonld();
    storeLinks();
    var path = location.pathname.replace(/\/index\.html$/, '/');
    if (path === '/' || path === '/index.html') {
      home();
      reviews();
    } else if (path.indexOf('/track') === 0) {
      trackNote();
    }
    // pricing sticky nav marker
    var nav = document.querySelector('main nav');
    if (nav) nav.classList.add('kx-sticky');
  }

  /* ---------- run after hydration, and again on route / language change ---------- */
  var timer = null;
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(refresh, 120);
  }

  function boot() {
    schedule();
    // the mobile menu is rendered only when opened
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
