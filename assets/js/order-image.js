/* PinkCotton — صورة الطلب.
   بترسم ملخص السلة كارت زي الفاتورة، وبعدين:
   1) لو المتصفح بيدعم مشاركة الملفات (Web Share Level 2) بنبعت النص + الصورة مع بعض.
   2) لو مش بيدعمها، بنفتح واتساب بالنص وبنعرض الصورة بزر تحميل يرفقها بضغطة. */
(function () {
  var CFG = window.PINKCOTTON || {};
  var IMG = 'assets/img/';
  var LOGO = IMG + 'logo.png';
  var CUR = CFG.currency || 'جنيه';

  var C = {
    plum: '#43262a',
    cream: '#fbf6ef',
    card: '#ffffff',
    pink: '#cd9a90',
    gold: '#dbc69c',
    rose: '#a75f56',
    ink: '#3b2a30',
    ink2: '#7c606a',
    line: '#efdbd4'
  };

  function money(n) { return n.toLocaleString('en-US'); }

  /* الصور بتتحمّل عن طريق blob URL الأول، لأن صورة من أصل تاني أو بعد redirect
     بتلوّث الكانفس وتمنع تصدير الصورة. لو الـ fetch فشل بنرجع للتحميل المباشر. */
  function loadImage(src) {
    return new Promise(function (res) {
      function direct() {
        var im = new Image();
        im.onload = function () { res(im); };
        im.onerror = function () { res(null); };
        im.src = src;
      }
      if (!src) return res(null);
      if (window.fetch && window.URL && URL.createObjectURL) {
        fetch(src, { credentials: 'same-origin' })
          .then(function (r) { if (!r.ok) throw new Error('bad'); return r.blob(); })
          .then(function (b) {
            var u = URL.createObjectURL(b);
            var im = new Image();
            im.onload = function () { res(im); };
            im.onerror = function () { res(null); };
            im.src = u;
          })
          .catch(direct);
      } else {
        direct();
      }
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCover(ctx, img, x, y, w, h, r) {
    ctx.save();
    roundRect(ctx, x, y, w, h, r);
    ctx.clip();
    if (img) {
      var s = Math.max(w / img.width, h / img.height);
      var dw = img.width * s, dh = img.height * s;
      ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = '#f7e6e1';
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
  }

  function wrap(ctx, text, maxWidth, maxLines) {
    var words = String(text).split(' ');
    var lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var test = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && cur) {
        lines.push(cur);
        cur = words[i];
        if (lines.length === maxLines) break;
      } else {
        cur = test;
      }
    }
    if (lines.length < maxLines && cur) lines.push(cur);
    if (lines.length === maxLines) {
      var last = lines[maxLines - 1];
      while (ctx.measureText(last + '…').width > maxWidth && last.length > 4) last = last.slice(0, -1);
      if (last !== lines[maxLines - 1]) lines[maxLines - 1] = last + '…';
    }
    return lines;
  }

  /* lines: [{name, thumb, label, qty, price, onRequest}] */
  function renderCard(items, total, hasAsk, withPhotos) {
    var W = 1080;
    var pad = 44;
    var rowH = 168;
    var headH = 340;
    var bodyTop = headH;
    var bodyH = items.length * rowH + 40;
    var totalH = 190;
    var footH = 120;
    var H = headH + bodyH + totalH + footH + pad;

    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';

    ctx.fillStyle = C.cream;
    ctx.fillRect(0, 0, W, H);

    /* header */
    ctx.fillStyle = C.plum;
    ctx.fillRect(0, 0, W, headH - 40);
    var logo = renderCard._logo;
    if (logo) {
      var lw = 132, lh = lw * (logo.height / logo.width);
      ctx.drawImage(logo, (W - lw) / 2, 34, lw, lh);
    }
    ctx.fillStyle = '#f7e6e1';
    ctx.font = '700 46px Almarai, Tahoma, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ملخص الطلب', W / 2, headH - 112);
    ctx.font = '400 28px Almarai, Tahoma, Arial, sans-serif';
    ctx.fillStyle = '#d9bdb4';
    var d = new Date();
    var dateTxt = d.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
    ctx.fillText(dateTxt, W / 2, headH - 58);

    /* items card */
    var cardY = bodyTop - 16;
    ctx.save();
    ctx.shadowColor = 'rgba(67,38,42,.10)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = C.card;
    roundRect(ctx, pad, cardY, W - pad * 2, bodyH, 26);
    ctx.fill();
    ctx.restore();

    var y = cardY + 30;
    items.forEach(function (it, idx) {
      var rowY = y + idx * rowH;
      var thumbW = 110, thumbH = 132;
      var hasPhoto = (withPhotos === false) ? false : !!it.img;
      if (hasPhoto) drawCover(ctx, it.img, W - pad - 24 - thumbW, rowY + 8, thumbW, thumbH, 14);

      var textRight = hasPhoto ? W - pad - 24 - thumbW - 22 : W - pad - 24;
      var textLeft = pad + 28;
      ctx.textAlign = 'right';
      ctx.fillStyle = C.ink;
      ctx.font = (hasPhoto ? '700 34px' : '700 38px') + ' Almarai, Tahoma, Arial, sans-serif';
      var nameLines = wrap(ctx, it.name, textRight - textLeft, 2);
      nameLines.forEach(function (ln, i) {
        ctx.fillText(ln, textRight, rowY + 44 + i * 42);
      });

      if (it.code) {
        if (hasPhoto) {
          ctx.textAlign = 'left';
          ctx.fillStyle = '#a08a8e';
          ctx.font = '700 22px Almarai, Tahoma, Arial, sans-serif';
          ctx.fillText(it.code, textLeft, rowY + 44);
          ctx.textAlign = 'right';
        } else {
          ctx.fillStyle = '#a08a8e';
          ctx.font = '700 26px Almarai, Tahoma, Arial, sans-serif';
          ctx.fillText(it.code, textRight, rowY + 44 + nameLines.length * 42 + 44);
        }
      }
      ctx.fillStyle = C.ink2;
      ctx.font = '400 26px Almarai, Tahoma, Arial, sans-serif';
      var sub = 'مقاس ' + it.label + '  •  الكمية ' + it.qty;
      ctx.fillText(sub, textRight, rowY + 44 + nameLines.length * 42 + 8);

      ctx.fillStyle = it.onRequest ? C.rose : C.ink;
      ctx.font = '700 30px Almarai, Tahoma, Arial, sans-serif';
      var priceTxt = it.onRequest ? 'السعر على الواتساب' : money(it.price * it.qty) + ' ' + CUR;
      ctx.fillText(priceTxt, textRight, rowY + 44 + nameLines.length * 42 + 52);

      if (idx < items.length - 1) {
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad + 24, rowY + rowH - 12);
        ctx.lineTo(W - pad - 24, rowY + rowH - 12);
        ctx.stroke();
      }
    });

    /* total */
    var tY = cardY + bodyH + 34;
    ctx.textAlign = 'right';
    ctx.fillStyle = C.ink2;
    ctx.font = '700 30px Almarai, Tahoma, Arial, sans-serif';
    ctx.fillText('الإجمالي', W - pad - 8, tY + 44);
    ctx.fillStyle = C.rose;
    ctx.font = '800 52px Almarai, Tahoma, Arial, sans-serif';
    ctx.fillText(total > 0 ? money(total) + ' ' + CUR : 'السعر على الواتساب', W - pad - 8, tY + 104);
    if (hasAsk && total > 0) {
      ctx.fillStyle = C.ink2;
      ctx.font = '400 24px Almarai, Tahoma, Arial, sans-serif';
      ctx.fillText('غير شامل الأصناف اللي سعرها على الواتساب', W - pad - 8, tY + 146);
    }

    /* footer */
    ctx.textAlign = 'center';
    ctx.fillStyle = C.plum;
    ctx.font = '700 30px Almarai, Tahoma, Arial, sans-serif';
    ctx.fillText('PinkCotton • مفروشات قطن للمنزل', W / 2, H - 58);
    ctx.fillStyle = C.ink2;
    ctx.font = '400 24px Almarai, Tahoma, Arial, sans-serif';
    ctx.fillText('بنأكد المقاس واللون والسعر على واتساب قبل التجهيز', W / 2, H - 20);

    return canvas;
  }

  function collect() {
    var items = (window.pinkcottonCart ? window.pinkcottonCart.read() : []) || [];
    var PRODUCTS = window.PINKCOTTON_PRODUCTS || [];
    var find = function (id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; };
    return items.map(function (l) {
      var p = find(l.id);
      if (!p) return null;
      var s = p.sizes[l.size] || p.sizes[0];
      var o = p.opts ? p.opts[l.opt || 0] : null;
      return {
        name: p.name,
        code: p.code || '',
        thumb: /^https?:\/\//.test(p.image || '') ? p.image : IMG + p.image,
        label: s.label + (o ? ' — ' + o.label : ''),
        qty: l.qty,
        price: s.price + (o ? o.add : 0),
        onRequest: !!p.onRequest
      };
    }).filter(Boolean);
  }

  function build(payload) {
    payload = payload || {};
    if (payload.currency) CUR = payload.currency;
    var items = payload.items || collect();
    var total = payload.total != null ? payload.total : (window.pinkcottonCart ? window.pinkcottonCart.total() : 0);
    var hasAsk = payload.hasAsk != null ? payload.hasAsk : items.some(function (i) { return i.onRequest; });
    var logoP = loadImage(payload.logo || LOGO).then(function (im) { renderCard._logo = im; });
    var thumbs = items.map(function (i) { return loadImage(i.thumb).then(function (im) { i.img = im; }); });
    var fonts = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    return Promise.all([logoP, fonts].concat(thumbs)).then(function () {
      function exportCanvas(withPhotos) {
        var canvas = renderCard(items, total, hasAsk, withPhotos);
        return new Promise(function (res, rej) {
          try {
            canvas.toBlob(function (b) { b ? res(b) : rej(new Error('no blob')); }, 'image/png');
          } catch (e) { rej(e); }
        });
      }
      return exportCanvas(true).catch(function () {
        /* الكانفس اتلوّث: بنرسم نفس الملخص بدون صور بدل ما الطلب كله يفشل */
        items.forEach(function (i) { i.img = null; });
        return exportCanvas(false);
      });
    });
  }

  function fileName() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return 'pinkcotton-order-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + '.png';
  }

  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function canShareFiles(file) {
    try {
      return !!(file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] }));
    } catch (e) { return false; }
  }

  function shareFiles(file, text) {
    return navigator.share({ files: [file], text: text, title: 'PinkCotton order' });
  }

  function showFallback(blob, url, text, file) {
    var box = document.querySelector('[data-order-modal]');
    if (!box) {
      box = document.createElement('div');
      box.className = 'order-modal';
      box.setAttribute('data-order-modal', '');
      document.body.appendChild(box);
    }
    var imgUrl = URL.createObjectURL(blob);
    var shareable = canShareFiles(file);
    var lead = shareable
      ? 'المتصفح ده يقدر يبعت الصورة والرسالة مع بعض.'
      : 'واتساب مش بياخد صورة من خلال لينك، فاحفظ الصورة الأول وارفقها في نفس المحادثة.';
    var hint = shareable ? '' : (isIOS()
      ? 'لو الصورة فتحت في تاب لوحدها، اضغط عليها مطوّل واختار «حفظ في الصور».'
      : 'الصورة بتتحفظ في صور الجهاز أو في التنزيلات، وارفقها من زرار المشبك جوه واتساب.');
    box.innerHTML = '<div class="om-card">'
      + '<h3>صورة الطلب جاهزة</h3>'
      + '<p class="om-lead">' + lead + '</p>'
      + '<img class="om-img" src="' + imgUrl + '" alt="ملخص الطلب">'
      + (shareable ? '<button type="button" class="om-share" data-om-share>ابعت الصورة مع الطلب</button>' : '')
      + '<a class="om-save" download="' + fileName() + '" href="' + imgUrl + '">احفظ الصورة</a>'
      + (hint ? '<p class="om-hint">' + hint + '</p>' : '')
      + '<a class="om-wa" href="' + url + '" target="_blank" rel="noopener">افتح واتساب بالطلب</a>'
      + '<button type="button" class="om-close" data-om-close>اقفل</button>'
      + '</div>';
    box.classList.add('on');
    box.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-om-close') || e.target === box) { box.classList.remove('on'); return; }
      if (e.target.hasAttribute('data-om-share')) {
        shareFiles(file, text).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          var l = box.querySelector('.om-lead');
          if (l) l.textContent = 'المشاركة ما اشتغلتش على المتصفح ده. احفظ الصورة وارفقها في المحادثة.';
        });
      }
    });
  }

  function send(payload) {
    payload = payload || {};
    var url = payload.url || (window.pinkcottonCart && window.pinkcottonCart.url());
    var text = payload.text || (window.pinkcottonCart && window.pinkcottonCart.message());
    return build(payload).then(function (blob) {
      var file = null;
      try { file = new File([blob], fileName(), { type: 'image/png' }); } catch (e) { file = null; }
      if (canShareFiles(file)) {
        return shareFiles(file, text)
          .then(function () { return 'shared'; })
          .catch(function (err) {
            if (err && err.name === 'AbortError') return 'cancelled';
            window.open(url, '_blank', 'noopener');
            showFallback(blob, url, text, file);
            return 'fallback';
          });
      }
      window.open(url, '_blank', 'noopener');
      showFallback(blob, url, text, file);
      return 'fallback';
    });
  }

  window.pinkcottonOrderImage = { build: build, send: send, collect: collect, fallback: showFallback };
})();
