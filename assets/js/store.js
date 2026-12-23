/* PinkCotton — v1 storefront logic.
   ============================================================
   PLACEHOLDER WHATSAPP NUMBER — change this ONE line only.
   Write it in international form, digits only, no + and no spaces.
   Example for an Egyptian number 010 1234 5678 -> "201012345678"
   ============================================================ */
window.PINKCOTTON = {
  brand: 'PinkCotton',
  whatsapp: '201286250265',   // PinkCotton brand number (wa.me form: country code + number, digits only)
  currency: 'جنيه',
  deposit: '٥٠٪ ديبوزيت عند تأكيد الطلب، والباقي كاش عند الاستلام'
};

(function () {
  var CFG = window.PINKCOTTON;
  /* سطر الدفع الافتراضي وقت التحميل — بنقارن بيه عشان نعرف إذا كان الأدمن غيّره. */
  var DEFAULT_DEPOSIT = String(CFG.deposit || '');
  /* طبقة اللغة: عربي افتراضي، إنجليزي بالتبديل. لو الملف مش محمّل بنرجع للنص زي ما هو. */
  var I = window.PC_I18N || {
    isEN: false, t: function (k) { return k; },
    name: function (p) { return p && p.name; }, catName: function (c) { return c && c.name; },
    optLabel: function (v) { return v; }, optTitle: function (v) { return v; }, sizeLabel: function (v) { return v; },
    fabric: function (v) { return v; }, badge: function (v) { return v; }, contents: function () { return ''; },
    desc: function (v) { return v; }, money: function (n) { return String(n); },
    currency: function () { return CFG.currency; }, href: function (h) { return h; }, localizeLinks: function () {}
  };
  function cur() { return I.currency(); }
  function depositNote() { return (I.isEN || !CFG.deposit) ? I.t('deposit') : CFG.deposit; }
  /* التوكن اللي بيمشي في اللينك: 'd50' = سطر الدفع الافتراضي (بيترجم وقت العرض)،
     'c:' + نص = سطر مخصص من الإعدادات (بيتعرض زي ما هو). */
  function depositToken() {
    var d = String(CFG.deposit || '');
    if (!d || d === DEFAULT_DEPOSIT) return 'd50';
    return 'c:' + d;
  }
  var PRODUCTS = window.PINKCOTTON_PRODUCTS || [];
  var CATS = window.PINKCOTTON_CATEGORIES || [];
  var IMG = 'assets/img/';

  /* photos come from the JSON file as "products/x.jpg" and from the database
     either the same way or as a full storage URL. Both render. */
  function imgSrc(v) {
    v = String(v || '');
    return /^https?:\/\//.test(v) ? v : IMG + v;
  }

  function money(n) { return n.toLocaleString('en-US'); }

  /* المنتج ممكن يكون فيه اختيار تاني غير المقاس (استيك للملاية، وش قطن/قطيفة للحاف والكافر).
     سعر السطر = سعر المقاس + زيادة الاختيار. */
  function optOf(p, i) { return (p.opts && p.opts[i]) || null; }
  function linePrice(p, sizeIdx, optIdx) {
    var s = p.sizes[sizeIdx] || p.sizes[0];
    var o = optOf(p, optIdx);
    /* الاختيار ممكن يكون سعر نهائي (abs) زي ملاية واحدة بـ400،
       أو سعر لكل مقاس بالترتيب (absBySize) زي لحاف كبير/صغير،
       أو زيادة على سعر المقاس (add) زي الاستيك +50. */
    if (o && o.absBySize && o.absBySize.length) {
      var v = o.absBySize[sizeIdx];
      if (v == null) v = o.absBySize[o.absBySize.length - 1];
      return v;
    }
    if (o && o.abs != null) return o.abs;
    return s.price + (o ? o.add : 0);
  }
  /* أقل سعر مقاس، عشان الكارت يقول «من» الرقم الصح */
  function minSizePrice(p) {
    var vals = (p.sizes || []).map(function (x) { return x.price; })
      .filter(function (v) { return typeof v === 'number' && isFinite(v) && v > 0; });
    if (vals.length) return Math.min.apply(null, vals);
    return p.sizes && p.sizes[0] ? p.sizes[0].price : 0;
  }
  function priceHTML(p, sizeIdx, optIdx) {
    if (p.onRequest) return '<span class="ask">' + I.t('askPrice') + '</span>';
    return money(linePrice(p, sizeIdx, optIdx)) + ' <small>' + cur() + '</small>';
  }
  function lineLabel(p, sizeIdx, optIdx) {
    var s = p.sizes[sizeIdx] || p.sizes[0];
    var o = optOf(p, optIdx);
    return I.sizeLabel(s.label) + (o ? ' — ' + I.optLabel(o.label) : '');
  }

  function waLink(product, size) {
    var msg = I.t('orderHead') + '\n'
      + '• ' + I.name(product) + '\n'
      + '• ' + I.t('sizeLbl') + I.sizeLabel(size.label) + '\n'
      + '• ' + I.t('priceLbl') + money(size.price) + ' ' + cur() + '\n'
      + '• ' + I.t('orderPay') + depositNote();
    return 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(msg);
  }
  window.pinkcottonWaLink = waLink;

  var WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-.9 1.2-.2.2-.4.2-.7.1-.3-.2-1.2-.5-2.3-1.5-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 1.9 3 4.6 4.1 2.3 1 2.7.8 3.2.7.5 0 1.6-.6 1.8-1.3.2-.6.2-1.2.2-1.3-.1-.2-.3-.2-.6-.4z"/><path d="M12 2.2A9.7 9.7 0 0 0 3.6 16.9L2.2 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.6a7.9 7.9 0 0 1-4-1.1l-.3-.2-3 .8.8-2.9-.2-.3a7.9 7.9 0 1 1 6.7 3.7z"/></svg>';

  function contentsOf(p) {
    return I.contents(p.code);
  }

  function card(p) {
    var nm = I.name(p);
    var sizes = p.sizes.map(function (s, i) {
      return '<button type="button" class="size" data-size="' + i + '" aria-pressed="' + (i === 0) + '">' + I.sizeLabel(s.label) + '</button>';
    }).join('');
    var link = I.href('product.html?id=' + encodeURIComponent(p.id));
    return '<article class="card" data-product="' + p.id + '">'
      + '<a class="card-media" href="' + link + '" aria-label="' + I.t('viewPhotos') + nm + '">'
      + '<img src="' + imgSrc(p.image) + '" alt="' + nm + '" loading="lazy" width="600" height="750">'
      + (p.badge ? '<span class="badge">' + I.badge(p.badge) + '</span>' : '') + '</a>'
      + '<div class="card-body">'
      + '<span class="card-label">' + I.fabric(p.label) + '</span>'
      + '<h3 class="card-name"><a class="name-btn" href="' + link + '">' + nm + '</a></h3>'
      + (contentsOf(p) ? '<p class="card-contents">' + contentsOf(p) + '</p>' : '')
      + (p.code ? '<span class="pcode">' + p.code + '</span>' : '')
      + '<div class="card-sizes">' + sizes + '</div>'
      + '<div class="price">' + priceHTML(p, 0, 0) + '</div>'
      + '<div class="card-buy">'
      + '<div class="qty qty-block" data-qty><button type="button" data-qty-plus aria-label="' + I.t('qtyPlus') + '">+</button><span data-qty-val>1</span><button type="button" data-qty-minus aria-label="' + I.t('qtyMinus') + '">−</button></div>'
      + '<button type="button" class="add" data-add>' + I.t('add') + '</button>'
      + '</div>'
      + '</div></article>';
  }

  function mountGrid(el) {
    var cat = el.getAttribute('data-cat') || 'all';
    var limit = parseInt(el.getAttribute('data-limit') || '0', 10);
    var list = PRODUCTS.filter(function (p) {
      if (cat === 'best') return !!p.best;
      if (cat === 'all') return !!p.primary;
      return p.cat === cat;
    });
    if (limit) list = list.slice(0, limit);
    el.innerHTML = list.length ? list.map(card).join('') : '<p class="empty">' + I.t('noProducts') + '</p>';
    el.setAttribute('data-count', list.length);
  }

  function mountCats(el) {
    el.innerHTML = CATS.map(function (c) {
      return '<a class="cattile" href="' + I.href('shop.html#cat-' + c.id) + '"><img src="' + imgSrc(c.image) + '" alt="" loading="lazy" width="300" height="400"><span>' + I.catName(c) + '</span></a>';
    }).join('');
  }

  function mountRail(el) {
    var list = PRODUCTS.filter(function (p) { return /\.jpg$/.test(p.image); }).slice(0, 8);
    el.innerHTML = list.map(function (p) {
      var nm = I.name(p);
      return '<a class="mini" href="' + I.href('product.html?id=' + encodeURIComponent(p.id)) + '">'
        + '<span class="mini-img"><img src="' + imgSrc(p.image) + '" alt="' + nm + '" loading="lazy" width="300" height="375"></span>'
        + '<b>' + nm + '</b><span>' + (p.onRequest ? I.t('askPrice') : I.t('from') + money(minSizePrice(p)) + ' ' + cur()) + '</span></a>';
    }).join('');
  }

  function setSize(article, index) {
    var p = PRODUCTS.filter(function (x) { return x.id === article.getAttribute('data-product'); })[0];
    if (!p) return;
    article.querySelectorAll('.size').forEach(function (b) {
      b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-size')) === index));
    });
    article.querySelector('.price').innerHTML = priceHTML(p, index, 0);
    article.setAttribute('data-size-index', index);
  }

  /* ---------- product page: cover + gallery of the same set ---------- */
  function renderProductPage(root) {
    var id = (location.search.match(/[?&]id=([^&]+)/) || [])[1];
    var p = PRODUCTS.filter(function (x) { return x.id === decodeURIComponent(id || ''); })[0];
    if (!p) {
      root.innerHTML = '<p class="empty">' + I.t('productMissing') + ' <a class="sec-link" href="' + I.href('shop.html') + '">' + I.t('backToProducts') + '</a></p>';
      return;
    }
    document.title = I.name(p) + ' | PinkCotton';
    var gal = p.gallery && p.gallery.length ? p.gallery : [p.image];
    root.setAttribute('data-pdp', p.id);
    root.innerHTML = '<a class="pdp-back" href="' + I.href('shop.html') + '">' + I.t('allProductsBack') + '</a>'
      + '<div class="pdp-grid">'
      + '<div class="pdp-gal"><div class="pdp-track" data-pdp-track>' + gal.map(function (g) {
          return '<figure><img src="' + imgSrc(g) + '" alt="' + I.name(p) + '" width="820" height="820"></figure>';
        }).join('') + '</div>'
      + (gal.length > 1 ? '<div class="pdp-dots" data-pdp-dots>' + gal.map(function (_, n) {
          return '<i class="' + (n === 0 ? 'on' : '') + '"></i>';
        }).join('') + '</div>' : '') + '</div>'
      + '<div class="pdp-info">'
      + '<span class="card-label">' + I.fabric(p.label) + '</span>'
      + '<h1 class="pdp-name">' + I.name(p) + '</h1>'
      + (contentsOf(p) ? '<p class="pdp-contents">' + contentsOf(p) + '</p>' : '')
      + (p.code ? '<span class="pcode pcode-lg">' + p.code + '</span>' : '')
      + (p.desc ? '<p class="pdp-desc">' + I.desc(p.desc) + '</p>' : '')
      + (p.sizes.length > 1 ? '<div class="card-sizes">' + p.sizes.map(function (s, n) {
          return '<button type="button" class="size" data-pdp-size="' + n + '" aria-pressed="' + (n === 0) + '">' + I.sizeLabel(s.label) + '</button>';
        }).join('') + '</div>' : '')
      + (p.opts && p.opts.length > 1 ? '<div class="pdp-opt"><span class="pdp-opt-label">' + (p.optsTitle ? I.optTitle(p.optsTitle) : I.t('option')) + '</span><div class="card-sizes">' + p.opts.map(function (o, n) {
          return '<button type="button" class="size" data-pdp-opt="' + n + '" aria-pressed="' + (n === 0) + '">' + I.optLabel(o.label) + '</button>';
        }).join('') + '</div></div>' : '')
      + '<div class="pdp-buy"><span class="price" data-pdp-price></span>'
      + '<div class="qty qty-lg" data-qty><button type="button" data-qty-minus aria-label="' + I.t('qtyMinus') + '">−</button><span data-qty-val>1</span><button type="button" data-qty-plus aria-label="' + I.t('qtyPlus') + '">+</button></div></div>'
      + '<button type="button" class="add add-lg" data-add>' + I.t('add') + '</button>'
      + '<p class="pdp-note">' + (p.onRequest ? I.t('pdpNoteAsk') : I.t('pdpNote')) + '</p>'
      + '</div></div>'
      + (function () {
          var sibs = PRODUCTS.filter(function (x) { return x.set === p.set && x.id !== p.id; });
          if (!sibs.length) return '';
          return '<div class="pdp-sibs"><h3>' + I.t('samePrint') + '</h3><ul>' + sibs.map(function (x) {
            return '<li><a href="' + I.href('product.html?id=' + x.id) + '">' + I.name(x) + '</a></li>';
          }).join('') + '</ul></div>';
        })();

    var current = 0;
    var currentOpt = 0;
    function paint() {
      root.querySelector('[data-pdp-price]').innerHTML = priceHTML(p, current, currentOpt);
      root.querySelectorAll('[data-pdp-size]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-pdp-size')) === current));
      });
      /* لو كل الاختيارات بنفس السعر (زي الألوان)، نكتب الاسم بس بدل ما نكرر السعر ١٩ مرة */
      var samePrice = (p.opts || []).every(function (_, k) {
        return linePrice(p, current, k) === linePrice(p, current, 0);
      });
      root.querySelectorAll('[data-pdp-opt]').forEach(function (b) {
        var n = Number(b.getAttribute('data-pdp-opt'));
        var o = p.opts[n] || { label: '', add: 0 };
        b.setAttribute('aria-pressed', String(n === currentOpt));
        /* السعر النهائي لكل اختيار، مش الزيادة بس — عشان الاختيار يبقى واضح */
        b.textContent = p.onRequest || samePrice
          ? I.optLabel(o.label)
          : I.optLabel(o.label) + ' — ' + money(linePrice(p, current, n)) + ' ' + cur();
      });
    }
    paint();
    if (root.__pcPdp) root.removeEventListener('click', root.__pcPdp);
    root.__pcPdp = function (e) {
      var b = e.target.closest('[data-pdp-size]');
      if (b) { current = Number(b.getAttribute('data-pdp-size')); paint(); return; }
      var o = e.target.closest('[data-pdp-opt]');
      if (o) { currentOpt = Number(o.getAttribute('data-pdp-opt')); paint(); }
    };
    root.addEventListener('click', root.__pcPdp);
    var track = root.querySelector('[data-pdp-track]');
    var dots = root.querySelector('[data-pdp-dots]');
    if (track && dots) {
      track.addEventListener('scroll', function () {
        if (!track.clientWidth) return;
        var i = Math.round(Math.abs(track.scrollLeft) / track.clientWidth);
        dots.querySelectorAll('i').forEach(function (d, n) { d.className = n === i ? 'on' : ''; });
      });
    }
  }


  /* ---------- cart (localStorage, no accounts, no server) ---------- */
  var CART_KEY = 'pinkcotton_cart_v1';
  var cartRoot = null;

  function readCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      return Array.isArray(raw) ? raw.filter(function (l) { return findProduct(l.id); }) : [];
    } catch (e) { return []; }
  }
  /* طلبات الزبون على الجهاز: كل طلب بيضاف للستة اللي في orders.html.
     مفيش حساب ومفيش سيرفر، فالقائمة دي على الموبايل ده بس. */
  var ORDERS_KEY = 'pinkcotton_orders_v1';
  var DONE_KEY = 'pinkcotton_done_v1';
  var DONE_WINDOW = 6 * 60 * 60 * 1000;
  var ORDERS_MAX = 30;

  function readOrders() {
    try {
      var v = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
      return Array.isArray(v) ? v.filter(function (o) { return o && o.link && o.at; }) : [];
    } catch (e) { return []; }
  }
  function addOrder(entry) {
    var list = readOrders();
    list.unshift(entry);
    if (list.length > ORDERS_MAX) list = list.slice(0, ORDERS_MAX);
    try { localStorage.setItem(ORDERS_KEY, JSON.stringify(list)); } catch (e) {}
  }
  /* طلب مستني تأكيد الزبون إنه بعته من واتساب */
  var PENDING_KEY = 'pinkcotton_pending_v1';

  function readPending() {
    try {
      var v = JSON.parse(localStorage.getItem(PENDING_KEY) || 'null');
      return (v && v.link) ? v : null;
    } catch (e) { return null; }
  }
  function writePending(entry) {
    try { localStorage.setItem(PENDING_KEY, JSON.stringify(entry)); } catch (e) {}
  }
  function clearPending() { try { localStorage.removeItem(PENDING_KEY); } catch (e) {} }

  function doneAt() {
    var t = Number(localStorage.getItem(DONE_KEY) || 0);
    return (t && Date.now() - t < DONE_WINDOW) ? t : 0;
  }
  function setDone() { try { localStorage.setItem(DONE_KEY, String(Date.now())); } catch (e) {} }
  function clearDone() { try { localStorage.removeItem(DONE_KEY); } catch (e) {} }

  function writeCart(items) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch (e) {}
    paintCount();
    if (cartRoot) renderCart();
  }
  function findProduct(id) {
    return PRODUCTS.filter(function (p) { return p.id === id; })[0];
  }
  function lineKey(id, size, opt) { return id + '|' + size + '|' + (opt || 0); }
  function addLine(id, size, qty, opt) {
    opt = opt || 0;
    /* أي إضافة بعد طلب مكتمل = طلب جديد: شاشة «تم الطلب» ولينك الملخص
       بتتشال خالص، والسلة بتبدأ من الأول. */
    clearDone();
    clearPending();
    var items = readCart();
    var hit = items.filter(function (l) { return l.id === id && l.size === size && (l.opt || 0) === opt; })[0];
    if (hit) { hit.qty = Math.min(99, hit.qty + qty); }
    else { items.push({ id: id, size: size, opt: opt, qty: Math.max(1, Math.min(99, qty)) }); }
    writeCart(items);
  }
  function setQty(id, size, opt, qty) {
    opt = opt || 0;
    clearPending();
    var items = readCart();
    items.forEach(function (l) {
      if (l.id === id && l.size === size && (l.opt || 0) === opt) l.qty = Math.max(0, Math.min(99, qty));
    });
    writeCart(items.filter(function (l) { return l.qty > 0; }));
  }
  function removeLine(id, size, opt) {
    opt = opt || 0;
    clearPending();
    writeCart(readCart().filter(function (l) { return !(l.id === id && l.size === size && (l.opt || 0) === opt); }));
  }
  function cartCount() {
    return readCart().reduce(function (n, l) { return n + l.qty; }, 0);
  }
  function cartTotal() {
    return readCart().reduce(function (n, l) {
      var p = findProduct(l.id);
      if (!p || p.onRequest) return n;
      return n + linePrice(p, l.size, l.opt) * l.qty;
    }, 0);
  }
  function cartHasAsk() {
    return readCart().some(function (l) { var p = findProduct(l.id); return p && p.onRequest; });
  }
  function paintCount() {
    var n = cartCount();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = n;
      el.classList.toggle('on', n > 0);
      el.setAttribute('data-count', n);
    });
    document.querySelectorAll('[data-cart-link]').forEach(function (el) {
      el.setAttribute('aria-label', I.t('cartAria', { n: n }));
    });
  }

  /* ---------- رابط الطلب ----------
     السلة بتتحول لرابط فيه كل حاجة: اسم المنتج، صورته، كوده، المقاس،
     الاختيار، الكمية، سعر السطر، التاريخ، رقم الواتساب وسطر الدفع.
     order.html بتقراه من الهاش وترسم الطلب من غير أي طلب على الداتابيز. */
  function b64url(str) {
    return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function orderPayload() {
    var items = readCart();
    var d = new Date();
    var day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    var head = ['2', day, CFG.whatsapp, depositToken()].join('|');
    var rows = items.map(function (l) {
      var p = findProduct(l.id);
      var s = p.sizes[l.size] || p.sizes[0];
      var o = (p.opts && p.opts[l.opt || 0]) || null;
      var unit = p.onRequest ? 'x' : String(linePrice(p, l.size, l.opt || 0));
      return [p.code || '', I.name(p), p.image || '', I.sizeLabel(s.label), o ? I.optLabel(o.label) : '', String(l.qty), unit].join('~');
    });
    return head + '|' + rows.join('|');
  }

  function orderUrl() {
    var base = location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '');
    return base + 'order.html' + (I.isEN ? '?lang=en' : '') + '#o=' + b64url(orderPayload());
  }
  window.pinkcottonOrderUrl = orderUrl;

  /* order message: one WhatsApp message for the whole cart */
  function buildOrderMessage() {
    var items = readCart();
    var total = cartTotal();
    if (!items.length) return I.t('inquiry');
    var head = I.t('orderHead');
    var ask = cartHasAsk();
    var totalTxt = total > 0 ? money(total) + ' ' + cur() : '';
    if (ask && totalTxt) totalTxt += I.t('askTotalNote');
    if (ask && !totalTxt) totalTxt = I.t('askPrice');
    var tail = I.t('orderTotal') + totalTxt + '\n'
      + I.t('orderPay') + depositNote();
    function lineFull(l) {
      var p = findProduct(l.id);
      var price = p.onRequest ? I.t('askPrice') : money(linePrice(p, l.size, l.opt) * l.qty) + ' ' + cur();
      return '• ' + I.name(p) + (p.code ? ' [' + p.code + ']' : '') + I.t('orderSize') + lineLabel(p, l.size, l.opt) + ' × ' + l.qty + ' = ' + price;
    }
    function lineShort(l) {
      var p = findProduct(l.id);
      var nm = I.name(p);
      var short = nm.indexOf('—') > -1 ? nm.split('—').pop().trim() : nm;
      return '• ' + short + (p.code ? ' [' + p.code + ']' : '') + ' ' + lineLabel(p, l.size, l.opt) + ' × ' + l.qty;
    }
    var link = I.t('orderLink') + orderUrl();
    function fit(text) { return encodeURIComponent(text).length <= 3000; }
    var full = head + '\n' + items.map(lineFull).join('\n') + '\n' + tail + '\n' + link;
    if (fit(full)) return full;
    var short = head + '\n' + items.map(lineShort).join('\n') + '\n' + tail + '\n' + link;
    if (fit(short)) return short;
    return head + '\n' + I.t('orderCount', { n: items.length }) + totalTxt + '\n'
      + I.t('orderPay') + depositNote() + '\n' + link;
  }
  function cartWaUrl() {
    return 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(buildOrderMessage());
  }
  window.pinkcottonCart = { read: readCart, add: addLine, setQty: setQty, remove: removeLine, total: cartTotal, count: cartCount, message: buildOrderMessage, url: cartWaUrl };

  function toast(msg) {
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = msg;
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('out'); }, 1800);
    setTimeout(function () { el.remove(); }, 2300);
  }

  /* ---------- cart page ---------- */
  function renderCart() {
    var items = readCart();
    if (!items.length) {
      if (doneAt()) {
        cartRoot.innerHTML = '<div class="cart-done">'
          + '<div class="done-ico">✓</div>'
          + '<h1>' + I.t('orderDone') + '</h1>'
          + '<p>' + I.t('orderDoneText') + '</p>'
          + '<a class="btn btn-primary" href="' + I.href('orders.html') + '">' + I.t('myOrders') + '</a>'
          + '<a class="cart-continue" href="' + I.href('shop.html') + '">' + I.t('backShop') + '</a>'
          + '</div>';
        return;
      }
      cartRoot.innerHTML = '<div class="cart-empty"><div class="cart-empty-ico">🛍️</div>'
        + '<h1>' + I.t('cartEmptyTitle') + '</h1><p>' + I.t('cartEmptyText') + '</p>'
        + '<a class="btn btn-primary" href="' + I.href('shop.html') + '">' + I.t('browse') + '</a>'
        + '<a class="cart-mine" href="' + I.href('orders.html') + '">' + I.t('myOrders') + '</a></div>';
      return;
    }
    var total = cartTotal();
    var n = cartCount();
    cartRoot.innerHTML = '<h1 class="cart-title">' + I.t('cartTitle') + ' <small>' + I.t(n === 1 ? 'item1' : 'itemN', { n: n }) + '</small></h1>'
      + '<div class="cart-lines">' + items.map(function (l) {
        var p = findProduct(l.id);
        var link = I.href('product.html?id=' + encodeURIComponent(p.id));
        return '<div class="cart-line" data-line="' + lineKey(l.id, l.size, l.opt) + '">'
          + '<a class="cart-thumb" href="' + link + '"><img src="' + imgSrc(p.image) + '" alt="' + I.name(p) + '" width="160" height="200"></a>'
          + '<div class="cart-info">'
          + '<a class="cart-name" href="' + link + '">' + I.name(p) + '</a>'
          + '<span class="cart-size">' + I.t('size') + lineLabel(p, l.size, l.opt) + '</span>'
          + '<div class="cart-row">'
          + '<div class="qty" data-qty><button type="button" data-qty-plus aria-label="' + I.t('qtyPlus') + '">+</button><span data-qty-val>' + l.qty + '</span><button type="button" data-qty-minus aria-label="' + I.t('qtyMinus') + '">−</button></div>'
          + '<span class="cart-line-total">' + (p.onRequest ? I.t('askPrice') : money(linePrice(p, l.size, l.opt) * l.qty) + ' ' + cur()) + '</span>'
          + '</div>'
          + '<button type="button" class="cart-remove" data-remove>' + I.t('remove') + '</button>'
          + '</div></div>';
      }).join('') + '</div>'
      + '<div class="cart-foot"><div class="cart-sum"><span>' + I.t('total') + '</span><b>' + (total > 0 ? money(total) + ' ' + cur() : I.t('askPrice')) + '</b></div>'
      + (cartHasAsk() ? '<p class="cart-ask-note">' + I.t('askNote') + '</p>' : '')
      + (readPending()
        ? '<div class="cart-pending">'
          + '<b>' + I.t('waOpened') + '</b>'
          + '<p>' + I.t('waOpenedText') + '</p>'
          + '<button type="button" class="btn btn-primary" data-order-confirm>' + I.t('sentIt') + '</button>'
          + '<button type="button" class="cart-cancel" data-order-cancel>' + I.t('wentBack') + '</button>'
          + '</div>'
        : '<a class="order cart-order" href="' + cartWaUrl() + '" target="_blank" rel="noopener" data-send-order>' + WA_ICON + ' ' + I.t('sendOrder') + '</a>')
      + '<a class="cart-continue" href="' + I.href('shop.html') + '">' + I.t('continue') + '</a>'
      + '<a class="cart-mine" href="' + I.href('orders.html') + '">' + I.t('myOrders') + '</a></div>';
  }

  /* بعد الإرسال: السلة تتفرغ والعداد ينزل صفر في نفس اللحظة.
     لو المتصفح رفض يفتح واتساب (بيرجع null) بنسيب السلة زي ما هي. */
  document.addEventListener('click', function (e) {
    var send = e.target.closest('[data-send-order]');
    if (send) {
      if (send.getAttribute('data-busy')) { e.preventDefault(); return; }
      var url = cartWaUrl();
      var win = null;
      try { win = window.open(url, '_blank'); } catch (err) { win = null; }
      if (!win) {
        e.preventDefault();
        toast(I.t('popupBlocked'));
        return;
      }
      e.preventDefault();
      try { win.opener = null; } catch (err) {}
      send.setAttribute('data-busy', '1');
      var lines = readCart();
      var first = lines.length ? findProduct(lines[0].id) : null;
      writePending({
        at: Date.now(),
        link: orderUrl(),
        pieces: lines.reduce(function (n, l) { return n + (l.qty || 0); }, 0),
        total: cartTotal(),
        title: first ? first.name : '',
        more: Math.max(0, lines.length - 1)
      });
      renderCart();
      return;
    }
    var confirmOrder = e.target.closest('[data-order-confirm]');
    if (confirmOrder) {
      var pending = readPending();
      if (pending) {
        addOrder(pending);
        clearPending();
        setDone();
        writeCart([]);
        paintCount();
        renderCart();
        window.scrollTo(0, 0);
      }
      return;
    }
    var cancelOrder = e.target.closest('[data-order-cancel]');
    if (cancelOrder) {
      clearPending();
      renderCart();
      return;
    }
    var add = e.target.closest('[data-add]');
    if (add) {
      var box = add.closest('[data-product]') || add.closest('[data-pdp]');
      var id = box.getAttribute('data-product') || box.getAttribute('data-pdp');
      var sizeEl = box.querySelector('[aria-pressed="true"][data-size], [aria-pressed="true"][data-pdp-size]');
      var optEl = box.querySelector('[aria-pressed="true"][data-pdp-opt]');
      var qtyEl = box.querySelector('[data-qty-val]');
      var size = sizeEl ? Number(sizeEl.getAttribute('data-size') !== null ? sizeEl.getAttribute('data-size') : sizeEl.getAttribute('data-pdp-size')) : 0;
      var opt = optEl ? Number(optEl.getAttribute('data-pdp-opt')) : 0;
      addLine(id, size, qtyEl ? Number(qtyEl.textContent) || 1 : 1, opt);
      toast(I.t('added', { cart: I.href('cart.html') }));
      return;
    }
    var plus = e.target.closest('[data-qty-plus]');
    var minus = e.target.closest('[data-qty-minus]');
    if (plus || minus) {
      var q = (plus || minus).closest('[data-qty]');
      var val = q.querySelector('[data-qty-val]');
      var n = Math.max(1, Math.min(99, (Number(val.textContent) || 1) + (plus ? 1 : -1)));
      var line = (plus || minus).closest('[data-line]');
      if (line) {
        var parts = line.getAttribute('data-line').split('|');
        setQty(parts[0], Number(parts[1]), Number(parts[2] || 0), n);
      } else {
        val.textContent = n;
      }
      return;
    }
    var rm = e.target.closest('[data-remove]');
    if (rm) {
      var row = rm.closest('[data-line]');
      var pr = row.getAttribute('data-line').split('|');
      removeLine(pr[0], Number(pr[1]), Number(pr[2] || 0));
    }
  });

  document.addEventListener('click', function (e) {
    var sizeBtn = e.target.closest('.size');
    if (sizeBtn && !sizeBtn.hasAttribute('data-pdp-size')) {
      setSize(sizeBtn.closest('.card'), Number(sizeBtn.getAttribute('data-size')));
      return;
    }
    var order = e.target.closest('[data-order]');
    if (order) {
      var article = order.closest('.card');
      var p = PRODUCTS.filter(function (x) { return x.id === article.getAttribute('data-product'); })[0];
      var idx = Number(article.getAttribute('data-size-index') || 0);
      var url = waLink(p, p.sizes[idx]);
      order.setAttribute('data-last-link', url);
      window.open(url, '_blank', 'noopener');
    }
  });

  function initShopFilters() {
    var bar = document.querySelector('[data-filters]');
    var grid = document.querySelector('[data-grid="shop"]');
    if (!bar || !grid) return;
    var chips = [{ id: 'all', name: I.t('allProducts') }].concat(CATS);
    function paintChips(current) {
      bar.innerHTML = chips.map(function (c) {
        return '<button type="button" class="chip" data-filter="' + c.id + '" aria-pressed="' + (c.id === current) + '">' + (c.id === 'all' ? c.name : I.catName(c)) + '</button>';
      }).join('');
    }
    if (bar.getAttribute('data-init')) {
      var on = bar.querySelector('.chip[aria-pressed="true"]');
      var keep = on ? on.getAttribute('data-filter') : 'all';
      if (!chips.some(function (c) { return c.id === keep; })) keep = 'all';
      paintChips(keep);
      grid.setAttribute('data-cat', keep);
      mountGrid(grid);
      return;
    }
    bar.setAttribute('data-init', '1');
    paintChips('all');
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      bar.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      grid.setAttribute('data-cat', b.getAttribute('data-filter'));
      mountGrid(grid);
      history.replaceState(null, '', (b.getAttribute('data-filter') === 'all' ? location.pathname + location.search : location.pathname + location.search + '#cat-' + b.getAttribute('data-filter')));
    });
    var hash = (location.hash || '').replace('#cat-', '');
    if (hash && chips.some(function (c) { return c.id === hash; })) {
      var target = bar.querySelector('[data-filter="' + hash + '"]');
      if (target) target.click();
    }
  }

  function boot() {
    document.querySelectorAll('[data-cats]').forEach(mountCats);
    document.querySelectorAll('[data-rail]').forEach(mountRail);
    document.querySelectorAll('[data-grid]').forEach(function (el) {
      if (el.getAttribute('data-grid') !== 'shop') mountGrid(el);
    });
    initShopFilters();
    var shopGrid = document.querySelector('[data-grid="shop"]');
    if (shopGrid) mountGrid(shopGrid);
    document.querySelectorAll('[data-wa-plain]').forEach(function (a) {
      var msg = (I.isEN && a.getAttribute('data-wa-en')) || a.getAttribute('data-wa-plain') || I.t('inquiry');
      a.setAttribute('href', 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(msg));
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });
    var pageRoot = document.querySelector('[data-product-page]');
    if (pageRoot) renderProductPage(pageRoot);
    cartRoot = document.querySelector('[data-cart-page]');
    if (cartRoot) renderCart();
    paintCount();
    I.localizeLinks(document);
  }

  function paintBrand() {
    document.querySelectorAll('.brand-name').forEach(function (el) { el.textContent = CFG.brand; });
    document.querySelectorAll('.brand-tag').forEach(function (el) {
      if (I.isEN) { el.textContent = I.t('tagline'); return; }
      if (CFG.tagline) el.textContent = CFG.tagline;
    });
    document.querySelectorAll('[data-delivery-note]').forEach(function (el) {
      if (I.isEN) { el.textContent = I.t('deliveryNote'); return; }
      if (CFG.delivery) el.textContent = CFG.delivery;
    });
  }

  /* بنعرض الملف المحلي على طول، وبعدين لو الداتابيز ردّت بنستبدل البيانات
     ونعيد الرسم. كده الزبون مش بيشوف متجر فاضي ولا رسالة خطأ لو Supabase
     اتأخرت أو وقعت — الصفحة بتفضل زي ما هي بالكتالوج المحلي. */
  function refresh() {
    paintBrand();
    document.querySelectorAll('[data-cats]').forEach(mountCats);
    document.querySelectorAll('[data-rail]').forEach(mountRail);
    document.querySelectorAll('[data-grid]').forEach(function (el) {
      if (el.getAttribute('data-grid') !== 'shop') mountGrid(el);
    });
    initShopFilters();
    document.querySelectorAll('[data-wa-plain]').forEach(function (a) {
      var msg = (I.isEN && a.getAttribute('data-wa-en')) || a.getAttribute('data-wa-plain') || I.t('inquiry');
      a.setAttribute('href', 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(msg));
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });
    var pageRoot = document.querySelector('[data-product-page]');
    if (pageRoot) renderProductPage(pageRoot);
    if (cartRoot) renderCart();
    paintCount();
    I.localizeLinks(document);
  }

  function start() {
    boot();
    var pending = window.PINKCOTTON_REMOTE ? window.PINKCOTTON_REMOTE() : null;
    if (!pending) return;
    pending.then(function (d) {
      if (!d || !d.products || !d.products.length) return;
      PRODUCTS = d.products;
      if (d.categories && d.categories.length) CATS = d.categories;
      var s = d.settings || {};
      if (s.shop_name) CFG.brand = s.shop_name;
      if (s.whatsapp_number) CFG.whatsapp = String(s.whatsapp_number).replace(/\D/g, '');
      if (s.deposit_note) CFG.deposit = s.deposit_note;
      if (s.delivery_note) CFG.delivery = s.delivery_note;
      if (s.shop_tagline) CFG.tagline = s.shop_tagline;
      window.PINKCOTTON_LIVE = true;
      refresh();
    }).catch(function () { /* الملف المحلي شغال، مفيش حاجة نعملها */ });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
