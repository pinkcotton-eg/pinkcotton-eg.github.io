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
    return s.price + (o ? o.add : 0);
  }
  function priceHTML(p, sizeIdx, optIdx) {
    if (p.onRequest) return '<span class="ask">السعر على الواتساب</span>';
    return money(linePrice(p, sizeIdx, optIdx)) + ' <small>' + CFG.currency + '</small>';
  }
  function lineLabel(p, sizeIdx, optIdx) {
    var s = p.sizes[sizeIdx] || p.sizes[0];
    var o = optOf(p, optIdx);
    return s.label + (o ? ' — ' + o.label : '');
  }

  function waLink(product, size) {
    var msg = 'مرحباً ' + CFG.brand + '، عايز أطلب:\n'
      + '• ' + product.name + '\n'
      + '• المقاس: ' + size.label + '\n'
      + '• السعر: ' + money(size.price) + ' ' + CFG.currency + '\n'
      + '• الدفع: ' + CFG.deposit;
    return 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(msg);
  }
  window.pinkcottonWaLink = waLink;

  var WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-.9 1.2-.2.2-.4.2-.7.1-.3-.2-1.2-.5-2.3-1.5-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 1.9 3 4.6 4.1 2.3 1 2.7.8 3.2.7.5 0 1.6-.6 1.8-1.3.2-.6.2-1.2.2-1.3-.1-.2-.3-.2-.6-.4z"/><path d="M12 2.2A9.7 9.7 0 0 0 3.6 16.9L2.2 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.6a7.9 7.9 0 0 1-4-1.1l-.3-.2-3 .8.8-2.9-.2-.3a7.9 7.9 0 1 1 6.7 3.7z"/></svg>';

  function card(p) {
    var sizes = p.sizes.map(function (s, i) {
      return '<button type="button" class="size" data-size="' + i + '" aria-pressed="' + (i === 0) + '">' + s.label + '</button>';
    }).join('');
    var link = 'product.html?id=' + encodeURIComponent(p.id);
    return '<article class="card" data-product="' + p.id + '">'
      + '<a class="card-media" href="' + link + '" aria-label="شوف صور ' + p.name + '">'
      + '<img src="' + imgSrc(p.image) + '" alt="' + p.name + '" loading="lazy" width="600" height="750">'
      + (p.badge ? '<span class="badge">' + p.badge + '</span>' : '') + '</a>'
      + '<div class="card-body">'
      + '<span class="card-label">' + p.label + '</span>'
      + '<h3 class="card-name"><a class="name-btn" href="' + link + '">' + p.name + '</a></h3>'
      + (p.code ? '<span class="pcode">' + p.code + '</span>' : '')
      + '<div class="card-sizes">' + sizes + '</div>'
      + '<div class="price">' + priceHTML(p, 0, 0) + '</div>'
      + '<div class="card-buy">'
      + '<div class="qty qty-block" data-qty><button type="button" data-qty-plus aria-label="زود">+</button><span data-qty-val>1</span><button type="button" data-qty-minus aria-label="قلل">−</button></div>'
      + '<button type="button" class="add" data-add>أضف للسلة</button>'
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
    el.innerHTML = list.length ? list.map(card).join('') : '<p class="empty">مفيش منتجات في القسم ده دلوقتي.</p>';
    el.setAttribute('data-count', list.length);
  }

  function mountCats(el) {
    el.innerHTML = CATS.map(function (c) {
      return '<a class="cattile" href="shop.html#cat-' + c.id + '"><img src="' + imgSrc(c.image) + '" alt="" loading="lazy" width="300" height="400"><span>' + c.name + '</span></a>';
    }).join('');
  }

  function mountRail(el) {
    var list = PRODUCTS.filter(function (p) { return /\.jpg$/.test(p.image); }).slice(0, 8);
    el.innerHTML = list.map(function (p) {
      return '<a class="mini" href="product.html?id=' + encodeURIComponent(p.id) + '">'
        + '<span class="mini-img"><img src="' + imgSrc(p.image) + '" alt="' + p.name + '" loading="lazy" width="300" height="375"></span>'
        + '<b>' + p.name + '</b><span>' + (p.onRequest ? 'السعر على الواتساب' : 'من ' + money(p.sizes[0].price) + ' ' + CFG.currency) + '</span></a>';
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
      root.innerHTML = '<p class="empty">المنتج مش موجود. <a class="sec-link" href="shop.html">ارجع للمنتجات ←</a></p>';
      return;
    }
    document.title = p.name + ' | PinkCotton';
    var gal = p.gallery && p.gallery.length ? p.gallery : [p.image];
    root.setAttribute('data-pdp', p.id);
    root.innerHTML = '<a class="pdp-back" href="shop.html">→ كل المنتجات</a>'
      + '<div class="pdp-grid">'
      + '<div class="pdp-gal"><div class="pdp-track" data-pdp-track>' + gal.map(function (g) {
          return '<figure><img src="' + imgSrc(g) + '" alt="' + p.name + '" width="820" height="820"></figure>';
        }).join('') + '</div>'
      + (gal.length > 1 ? '<div class="pdp-dots" data-pdp-dots>' + gal.map(function (_, n) {
          return '<i class="' + (n === 0 ? 'on' : '') + '"></i>';
        }).join('') + '</div>' : '') + '</div>'
      + '<div class="pdp-info">'
      + '<span class="card-label">' + p.label + '</span>'
      + '<h1 class="pdp-name">' + p.name + '</h1>'
      + (p.code ? '<span class="pcode pcode-lg">' + p.code + '</span>' : '')
      + '<div class="card-sizes">' + p.sizes.map(function (s, n) {
          return '<button type="button" class="size" data-pdp-size="' + n + '" aria-pressed="' + (n === 0) + '">' + s.label + '</button>';
        }).join('') + '</div>'
      + (p.opts ? '<div class="pdp-opt"><span class="pdp-opt-label">' + (p.optsTitle || 'اختيار') + '</span><div class="card-sizes">' + p.opts.map(function (o, n) {
          return '<button type="button" class="size" data-pdp-opt="' + n + '" aria-pressed="' + (n === 0) + '">' + o.label + '</button>';
        }).join('') + '</div></div>' : '')
      + '<div class="pdp-buy"><span class="price" data-pdp-price></span>'
      + '<div class="qty qty-lg" data-qty><button type="button" data-qty-minus aria-label="قلل">−</button><span data-qty-val>1</span><button type="button" data-qty-plus aria-label="زود">+</button></div></div>'
      + '<button type="button" class="add add-lg" data-add>أضف للسلة</button>'
      + '<p class="pdp-note">' + (p.onRequest
          ? 'السعر بيتبعتلك على واتساب. ضيف اللي تحبه في السلة، وبعدين ابعت الطلب كله مرة واحدة.'
          : 'السعر بالجنيه. ضيف اللي تحبه في السلة، وبعدين ابعت الطلب كله على واتساب مرة واحدة.') + '</p>'
      + '</div></div>'
      + (function () {
          var sibs = PRODUCTS.filter(function (x) { return x.set === p.set && x.id !== p.id; });
          if (!sibs.length) return '';
          return '<div class="pdp-sibs"><h3>نفس النقشة في أقسام تانية</h3><ul>' + sibs.map(function (x) {
            return '<li><a href="product.html?id=' + x.id + '">' + x.name + '</a></li>';
          }).join('') + '</ul></div>';
        })();

    var current = 0;
    var currentOpt = 0;
    function paint() {
      root.querySelector('[data-pdp-price]').innerHTML = priceHTML(p, current, currentOpt);
      root.querySelectorAll('[data-pdp-size]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-pdp-size')) === current));
      });
      root.querySelectorAll('[data-pdp-opt]').forEach(function (b) {
        var n = Number(b.getAttribute('data-pdp-opt'));
        var o = p.opts[n] || { label: '', add: 0 };
        b.setAttribute('aria-pressed', String(n === currentOpt));
        /* السعر النهائي لكل اختيار، مش الزيادة بس — عشان الاختيار يبقى واضح */
        b.textContent = p.onRequest
          ? o.label
          : o.label + ' — ' + money(p.sizes[current].price + o.add) + ' ' + CFG.currency;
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
    var items = readCart();
    var hit = items.filter(function (l) { return l.id === id && l.size === size && (l.opt || 0) === opt; })[0];
    if (hit) { hit.qty = Math.min(99, hit.qty + qty); }
    else { items.push({ id: id, size: size, opt: opt, qty: Math.max(1, Math.min(99, qty)) }); }
    writeCart(items);
  }
  function setQty(id, size, opt, qty) {
    opt = opt || 0;
    var items = readCart();
    items.forEach(function (l) {
      if (l.id === id && l.size === size && (l.opt || 0) === opt) l.qty = Math.max(0, Math.min(99, qty));
    });
    writeCart(items.filter(function (l) { return l.qty > 0; }));
  }
  function removeLine(id, size, opt) {
    opt = opt || 0;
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
      el.setAttribute('aria-label', 'السلة — ' + n + ' قطعة');
    });
  }

  /* order message: one WhatsApp message for the whole cart */
  function buildOrderMessage() {
    var items = readCart();
    var total = cartTotal();
    if (!items.length) return 'مرحباً ' + CFG.brand + '، عايز أستفسر عن المنتجات.';
    var head = 'مرحباً ' + CFG.brand + '، عايز أطلب:';
    var ask = cartHasAsk();
    var totalTxt = total > 0 ? money(total) + ' ' + CFG.currency : '';
    if (ask && totalTxt) totalTxt += ' (غير شامل الأصناف اللي سعرها على الواتساب)';
    if (ask && !totalTxt) totalTxt = 'السعر على الواتساب';
    var tail = 'الإجمالي: ' + totalTxt + '\n'
      + 'الدفع: ' + CFG.deposit;
    function lineFull(l) {
      var p = findProduct(l.id);
      var price = p.onRequest ? 'السعر على الواتساب' : money(linePrice(p, l.size, l.opt) * l.qty) + ' ' + CFG.currency;
      return '• ' + p.name + (p.code ? ' [' + p.code + ']' : '') + ' — مقاس ' + lineLabel(p, l.size, l.opt) + ' × ' + l.qty + ' = ' + price;
    }
    function lineShort(l) {
      var p = findProduct(l.id);
      var short = p.name.indexOf('—') > -1 ? p.name.split('—').pop().trim() : p.name;
      return '• ' + short + (p.code ? ' [' + p.code + ']' : '') + ' ' + lineLabel(p, l.size, l.opt) + ' × ' + l.qty;
    }
    var full = head + '\n' + items.map(lineFull).join('\n') + '\n' + tail;
    if (encodeURIComponent(full).length <= 3000) return full;
    var short = head + '\n' + items.map(lineShort).join('\n') + '\n' + tail;
    if (encodeURIComponent(short).length <= 3000) return short;
    return head + '\n' + items.length + ' أصناف، إجمالي ' + totalTxt + '\n'
      + 'التفاصيل في السلة على الموقع\nالدفع: ' + CFG.deposit;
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
      cartRoot.innerHTML = '<div class="cart-empty"><div class="cart-empty-ico">🛍️</div>'
        + '<h1>السلة فاضية</h1><p>ضيف أي طقم يعجبك، وبعدين ابعت الطلب كله على واتساب مرة واحدة.</p>'
        + '<a class="btn btn-primary" href="shop.html">اتفرج على المنتجات</a></div>';
      return;
    }
    var total = cartTotal();
    cartRoot.innerHTML = '<h1 class="cart-title">السلة <small>' + cartCount() + ' قطعة</small></h1>'
      + '<div class="cart-lines">' + items.map(function (l) {
        var p = findProduct(l.id);
        return '<div class="cart-line" data-line="' + lineKey(l.id, l.size, l.opt) + '">'
          + '<a class="cart-thumb" href="product.html?id=' + encodeURIComponent(p.id) + '"><img src="' + imgSrc(p.image) + '" alt="' + p.name + '" width="160" height="200"></a>'
          + '<div class="cart-info">'
          + '<a class="cart-name" href="product.html?id=' + encodeURIComponent(p.id) + '">' + p.name + '</a>'
          + '<span class="cart-size">مقاس ' + lineLabel(p, l.size, l.opt) + '</span>'
          + '<div class="cart-row">'
          + '<div class="qty" data-qty><button type="button" data-qty-plus aria-label="زود">+</button><span data-qty-val>' + l.qty + '</span><button type="button" data-qty-minus aria-label="قلل">−</button></div>'
          + '<span class="cart-line-total">' + (p.onRequest ? 'السعر على الواتساب' : money(linePrice(p, l.size, l.opt) * l.qty) + ' ' + CFG.currency) + '</span>'
          + '</div>'
          + '<button type="button" class="cart-remove" data-remove>امسح من السلة</button>'
          + '</div></div>';
      }).join('') + '</div>'
      + '<div class="cart-foot"><div class="cart-sum"><span>الإجمالي</span><b>' + (total > 0 ? money(total) + ' ' + CFG.currency : 'السعر على الواتساب') + '</b></div>'
      + (cartHasAsk() ? '<p class="cart-ask-note">فيه أصناف سعرها على الواتساب، وهنبعتلك سعرها في نفس المحادثة.</p>' : '')
      + '<button type="button" class="order cart-order" data-order-save>' + WA_ICON + ' احفظ صورة الطلب وابعتها على واتساب</button>'
      + '<p class="order-after" data-order-after hidden></p>'
      + '<button type="button" class="cart-share" data-order-share>أو ابعت الصورة الأول من خلال المشاركة</button>'
      + '<p class="pdp-note">الزرار بيحفظ صورة الطلب في صور الموبايل، وبعدين يفتح واتساب على رقم المتجر برسالة فيها كل الأصناف والمقاسات والإجمالي. بنأكد المقاس واللون والدفع معاك على واتساب.</p>'
      + '<a class="cart-continue" href="shop.html">→ كمّل تسوق</a></div>';
  }

  /* الزرار الأساسي: يحفظ صورة الطلب على الموبايل، وبعدين يفتح واتساب
     على رقم المتجر بالرسالة كاملة. الصورة مش ممكن تتبعت لوحدها لرقم
     من صفحة ويب، فالزبون بيرفقها من الصور في نفس المحادثة. */
  function isPhone() {
    return /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  }

  function orderNote(msg, bad) {
    var el = cartRoot && cartRoot.querySelector('[data-order-after]');
    if (!el) return;
    el.hidden = false;
    el.className = 'order-after' + (bad ? ' bad' : '');
    el.textContent = msg;
  }

  function saveOrderThenWhatsApp(btn) {
    var url = cartWaUrl();
    var api = window.pinkcottonOrderImage;
    var label = btn.innerHTML;
    function openWa() {
      if (isPhone()) {
        window.location.href = url;
      } else {
        var a = document.createElement('a');
        a.href = url; a.target = '_blank'; a.rel = 'noopener';
        document.body.appendChild(a); a.click(); a.remove();
      }
    }
    if (!api || !api.build) {
      openWa();
      orderNote('الطلب مفتوح في واتساب على رقم المتجر بالتفاصيل كاملة.');
      return;
    }
    btn.disabled = true;
    btn.innerHTML = 'بنجهز صورة الطلب…';
    api.build().then(function (blob) {
      var fileUrl = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = fileUrl; a.download = 'pinkcotton-order.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(fileUrl); }, 8000);
      openWa();
      orderNote(/iPad|iPhone|iPod/i.test(navigator.userAgent || '')
        ? 'الصورة اتحفظت. في واتساب، اضغط المشبك وارفقها من الصور في نفس المحادثة. لو فتحت في تاب لوحدها، اضغط عليها مطوّل واختار «حفظ في الصور».'
        : 'الصورة اتحفظت في صور الموبايل. في نفس محادثة واتساب، اضغط المشبك وارفقها من الصور.');
    }).catch(function () {
      openWa();
      orderNote('مقدرناش نجهز الصورة، بس الطلب نفسه مفتوح في واتساب بالتفاصيل كاملة.', true);
    }).then(function () {
      btn.disabled = false;
      btn.innerHTML = label;
    });
  }

  document.addEventListener('click', function (e) {
    var save = e.target.closest('[data-order-save]');
    if (save) { e.preventDefault(); saveOrderThenWhatsApp(save); return; }
    var share = e.target.closest('[data-order-share]');
    if (share) {
      e.preventDefault();
      if (window.pinkcottonOrderImage && window.pinkcottonOrderImage.send) window.pinkcottonOrderImage.send();
      else orderNote('المشاركة مش متاحة على المتصفح ده. استخدم الزرار اللي فوق.', true);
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
      toast('اتضاف للسلة ✓ <a href="cart.html">شوف السلة</a>');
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
    var chips = [{ id: 'all', name: 'كل المنتجات' }].concat(CATS);
    function paintChips(current) {
      bar.innerHTML = chips.map(function (c) {
        return '<button type="button" class="chip" data-filter="' + c.id + '" aria-pressed="' + (c.id === current) + '">' + c.name + '</button>';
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
      history.replaceState(null, '', b.getAttribute('data-filter') === 'all' ? location.pathname : '#cat-' + b.getAttribute('data-filter'));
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
      var msg = a.getAttribute('data-wa-plain') || ('مرحباً ' + CFG.brand + '، عايز أستفسر عن المنتجات.');
      a.setAttribute('href', 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(msg));
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });
    var pageRoot = document.querySelector('[data-product-page]');
    if (pageRoot) renderProductPage(pageRoot);
    cartRoot = document.querySelector('[data-cart-page]');
    if (cartRoot) renderCart();
    paintCount();
  }

  function paintBrand() {
    document.querySelectorAll('.brand-name').forEach(function (el) { el.textContent = CFG.brand; });
    document.querySelectorAll('.brand-tag').forEach(function (el) { if (CFG.tagline) el.textContent = CFG.tagline; });
    document.querySelectorAll('[data-delivery-note]').forEach(function (el) { if (CFG.delivery) el.textContent = CFG.delivery; });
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
      var msg = a.getAttribute('data-wa-plain') || ('مرحباً ' + CFG.brand + '، عايز أستفسر عن المنتجات.');
      a.setAttribute('href', 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(msg));
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });
    var pageRoot = document.querySelector('[data-product-page]');
    if (pageRoot) renderProductPage(pageRoot);
    if (cartRoot) renderCart();
    paintCount();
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
