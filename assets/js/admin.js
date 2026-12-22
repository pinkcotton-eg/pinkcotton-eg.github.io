/* PinkCotton — لوحة التحكم.
   بتشتغل على Supabase مباشرة: تسجيل دخول بالإيميل والباسورد، قراءة وكتابة في
   products و categories و site_settings، ورفع الصور على bucket اسمه product-photos.
   المفتاح اللي تحت مفتاح عام (publishable) ومكتوب إنه يبقى في المتصفح؛
   كل كتابة بتحتاج جلسة المستخدم نفسه. */
(function () {
  var SUPABASE = 'https://pbhwzkqjfgedulffrttc.supabase.co';
  var KEY = 'sb_publishable_xjdQzYHnrc7dNxkWASek-A_e5hF_SJa';
  var BUCKET = 'product-photos';
  var PREFIX = { malayat: 'SH', atfal: 'KD', lahaf: 'LH', kuvertat: 'KF', duviyat: 'DF', 'kafer-lehaf': 'KL' };
  var TOKEN_KEY = 'pc_admin_session';

  var state = { token: null, products: [], cats: [], settings: [], tab: 'products', q: '', editing: null };

  var app = document.getElementById('app');
  var hdr = document.getElementById('hdr');

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function money(n) { return n == null ? '' : Number(n).toLocaleString('en-US'); }

  function session() {
    try { return JSON.parse(sessionStorage.getItem(TOKEN_KEY) || 'null'); } catch (e) { return null; }
  }
  function setSession(s) {
    if (s) sessionStorage.setItem(TOKEN_KEY, JSON.stringify(s));
    else sessionStorage.removeItem(TOKEN_KEY);
    state.token = s ? s.access_token : null;
  }

  function api(path, opts) {
    opts = opts || {};
    var headers = { apikey: KEY, Authorization: 'Bearer ' + (state.token || KEY) };
    if (opts.body && !(opts.body instanceof Blob)) headers['Content-Type'] = 'application/json';
    if (opts.headers) for (var k in opts.headers) headers[k] = opts.headers[k];
    return fetch(SUPABASE + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body && !(opts.body instanceof Blob) ? JSON.stringify(opts.body) : opts.body
    }).then(function (r) {
      if (r.status === 401) { setSession(null); throw new Error('انتهت الجلسة، سجّل الدخول تاني.'); }
      var ct = r.headers.get('content-type') || '';
      return (ct.indexOf('json') > -1 ? r.json() : r.text()).then(function (body) {
        if (!r.ok) {
          var msg = (body && (body.message || body.error_description || body.error)) || ('HTTP ' + r.status);
          throw new Error(msg);
        }
        return body;
      });
    });
  }

  function signIn(email, password) {
    return fetch(SUPABASE + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: String(email == null ? '' : email).trim(),
        password: String(password == null ? '' : password).trim()
      })
    }).then(function (r) {
      return r.json().then(function (b) {
        if (!r.ok) throw new Error(b.error_description || b.msg || b.message || 'بيانات الدخول مش مظبوطة.');
        setSession(b);
        return b;
      });
    });
  }

  function loadAll() {
    return Promise.all([
      api('/rest/v1/products?select=*&order=sort_order.asc'),
      api('/rest/v1/categories?select=*&order=sort_order.asc'),
      api('/rest/v1/site_settings?select=key,value')
    ]).then(function (res) {
      state.products = res[0] || [];
      state.cats = res[1] || [];
      state.settings = res[2] || [];
      sortProducts();
    });
  }

  /* نفس ترتيب المتجر: الأقسام بترتيبها، وبعدين المنتج جوه قسمه */
  function sortProducts() {
    var order = {};
    state.cats.forEach(function (c, i) { order[c.id] = i; });
    state.products.sort(function (a, b) {
      var ca = order[a.category_id] == null ? 99 : order[a.category_id];
      var cb = order[b.category_id] == null ? 99 : order[b.category_id];
      if (ca !== cb) return ca - cb;
      var sa = a.sort_order == null ? 99 : a.sort_order;
      var sb = b.sort_order == null ? 99 : b.sort_order;
      if (sa !== sb) return sa - sb;
      return String(a.code).localeCompare(String(b.code));
    });
  }

  function catName(id) {
    var c = state.cats.filter(function (x) { return x.id === id; })[0];
    return c ? c.name_ar : '—';
  }
  function catSlug(id) {
    var c = state.cats.filter(function (x) { return x.id === id; })[0];
    return c ? c.slug : '';
  }
  function nextCode(catId) {
    var slug = catSlug(catId);
    var pre = PREFIX[slug] || 'XX';
    var max = 100;
    state.products.forEach(function (p) {
      var m = /^PC-[A-Z]{2}-(\d{3,})$/.exec(p.code || '');
      if (m && (p.code || '').indexOf('PC-' + pre + '-') === 0) max = Math.max(max, parseInt(m[1], 10));
    });
    return 'PC-' + pre + '-' + String(max + 1).padStart(3, '0');
  }
  function photoUrl(p) {
    if (!p) return '';
    if (/^https?:\/\//.test(p)) return p;
    return p;
  }
  var FAIL = 'محفظناش، جرب تاني — ';
  /* السيرفر بيرد بالإنجليزي. بنقوله بالعربي في الحالات المعروفة،
     وأي سبب تاني بيظهر زي ما هو عشان يوصلك. */
  function humanize(msg) {
    var m = String(msg || '');
    if (/row-level security|permission denied|insufficient/i.test(m)) return 'السيرفر رفض العملية (صلاحيات). اعمل خروج وادخل تاني، ولو كرر ابعتلي.';
    if (/jwt|token|expired|session/i.test(m)) return 'الجلسة خلصت، اعمل خروج وادخل تاني.';
    if (/duplicate key|already exists/i.test(m)) return 'في سجل بنفس الكود موجود بالفعل.';
    if (/invalid input syntax|violates not-null|null value|payload/i.test(m)) return 'البيانات مش مكتملة أو فيها قيمة غلط.';
    if (/Failed to fetch|NetworkError|timeout/i.test(m)) return 'مفيش اتصال بالسيرفر، اتأكد من النت وجرب تاني.';
    return m || 'مفيش رد من السيرفر';
  }
  function fail(err, what) {
    toast((what || FAIL) + humanize(err && err.message), true);
  }

  function toast(msg, bad) {
    var el = document.createElement('div');
    el.className = bad ? 'err' : 'ok';
    el.textContent = msg;
    el.style.position = 'fixed';
    el.style.bottom = '78px';
    el.style.right = '14px';
    el.style.left = '14px';
    el.style.zIndex = '80';
    el.style.maxWidth = '640px';
    el.style.margin = '0 auto';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 3200);
  }

  /* ---------- login ---------- */
  function renderLogin(msg) {
    hdr.hidden = true;
    app.innerHTML = '<div class="login"><div class="card">'
      + '<h2 style="margin:0 0 6px;font-size:19px">دخول لوحة التحكم</h2>'
      + '<p class="small" style="margin:0 0 6px">بإيميل المتجر والباسورد بس. مفيش حاجة بتتخزن على الموبايل.</p>'
      + (msg ? '<div class="err">' + esc(msg) + '</div>' : '')
      + '<label for="em">الإيميل</label><input id="em" type="email" autocomplete="username" inputmode="email" dir="ltr">'
      + '<label for="pw">الباسورد</label><input id="pw" type="password" autocomplete="current-password" dir="ltr">'
      + '<button class="btn dark" id="go" style="margin-top:16px">دخول</button>'
      + '<p class="hint">لو نسيت الباسورد، قوله لمين بيدير الموقع وهو يعمل واحد جديد.</p>'
      + '</div></div>';
    var go = document.getElementById('go');
    function submit() {
      var em = document.getElementById('em').value.trim();
      /* اللصق على الموبايل بيجيب مسافة أو سطر جديد في الآخر،
         وسوبابيز بترفض الباسورد بسببها. بنشيلها زي الإيميل. */
      var pw = document.getElementById('pw').value.trim();
      if (!em || !pw) return renderLogin('اكتب الإيميل والباسورد.');
      go.disabled = true; go.textContent = 'بيحاول يدخل…';
      signIn(em, pw).then(function () {
        return loadAll().then(boot);
      }).catch(function (e) { renderLogin(e.message); });
    }
    go.addEventListener('click', submit);
    document.getElementById('pw').addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
  }

  document.getElementById('signout').addEventListener('click', function () {
    setSession(null);
    renderLogin('');
  });

  /* ---------- shell ---------- */
  function boot() {
    hdr.hidden = false;
    renderShell();
  }

  function renderShell() {
    app.innerHTML = '<div class="wrap">'
      + '<div class="tabs">'
      + '<button type="button" data-tab="products" class="' + (state.tab === 'products' ? 'on' : '') + '">المنتجات</button>'
      + '<button type="button" data-tab="cats" class="' + (state.tab === 'cats' ? 'on' : '') + '">الأقسام</button>'
      + '<button type="button" data-tab="settings" class="' + (state.tab === 'settings' ? 'on' : '') + '">إعدادات المتجر</button>'
      + '</div><p class="failhint">لو الحفظ فشل، مش هيطلع لك «اتحفظ». هتلاقي رسالة حمرا فيها «محفظناش، جرب تاني» والسبب. جرب تاني، ولو الرسالة رجعت تاني ابعت صورة الشاشة.</p><div id="pane"></div></div>'
      + '<div class="sticky-add" id="addbar" hidden><button class="btn" id="addbtn">+ ضيف منتج جديد</button></div>';
    document.querySelectorAll('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.tab = b.getAttribute('data-tab');
        renderShell();
      });
    });
    var addbar = document.getElementById('addbar');
    if (state.tab === 'products') {
      addbar.hidden = false;
      document.getElementById('addbtn').addEventListener('click', function () { openEditor(null); });
      renderProducts();
    } else if (state.tab === 'cats') {
      renderCats();
    } else {
      renderSettings();
    }
  }

  /* ---------- products ---------- */
  function renderProducts() {
    var q = state.q.trim();
    var list = state.products.filter(function (p) {
      if (!q) return true;
      var hay = [p.name_ar, p.code, catName(p.category_id)].join(' ').toLowerCase();
      return hay.indexOf(q.toLowerCase()) > -1;
    });
    var pane = document.getElementById('pane');
    pane.innerHTML = '<div class="card" style="padding:10px">'
      + '<input id="q" type="search" placeholder="دور بالاسم أو الكود أو القسم" value="' + esc(state.q) + '">'
      + '</div>'
      + '<p class="small" style="margin:0 4px 10px">' + list.length + ' من ' + state.products.length + ' منتج</p>'
      + (list.length ? '' : '<div class="card">مفيش نتايج.</div>')
      + list.map(function (p) {
        var ph = (p.photos && p.photos[0]) || '';
        return '<div class="pitem" data-open="' + esc(p.id) + '">'
          + '<img src="' + esc(photoUrl(ph)) + '" alt="">'
          + '<div class="grow"><div class="nm">' + esc(p.name_ar) + '</div>'
          + '<div class="mt"><span class="pcode">' + esc(p.code) + '</span>'
          + '<span>' + esc(catName(p.category_id)) + '</span>'
          + '<span>' + (p.price_on_request ? 'السعر على الواتساب' : money(p.price) + ' جنيه') + '</span>'
          + (p.is_hidden ? '<span class="pill">مخفي</span>' : '')
          + (p.is_featured ? '<span class="pill">في كل المنتجات</span>' : '')
          + (p.badge ? '<span class="pill">' + esc(p.badge) + '</span>' : '')
          + '</div></div></div>';
      }).join('');
    var qi = document.getElementById('q');
    qi.addEventListener('input', function () {
      state.q = qi.value;
      renderProducts();
      var n = document.getElementById('q');
      if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); }
    });
    pane.querySelectorAll('[data-open]').forEach(function (el) {
      el.addEventListener('click', function () { openEditor(el.getAttribute('data-open')); });
    });
  }

  function openEditor(id) {
    var p = id ? state.products.filter(function (x) { return x.id === id; })[0] : null;
    state.editing = p;
    var isNew = !p;
    var sizes = p ? (p.sizes || []).join('، ') : '';
    var opts = p ? (p.elastic_options || []).join('، ') : '';
    var photos = p ? (p.photos || []).slice() : [];
    var sheet = document.createElement('div');
    sheet.className = 'sheet on';
    sheet.innerHTML = '<div class="sheet-in">'
      + '<div class="row"><h2 class="grow">' + (isNew ? 'منتج جديد' : 'تعديل منتج') + '</h2>'
      + '<button class="btn small ghost" data-close>اقفل</button></div>'
      + (isNew ? '<p class="hint">الكود هيتحدد لوحده: <b id="newcode">' + esc(nextCode(state.cats[0] && state.cats[0].id)) + '</b></p>' : '<p class="hint">الكود <b class="pcode">' + esc(p.code) + '</b> — الكود مش بيتغير ولا بيتعاد استخدامه.</p>')
      + '<label>اسم المنتج</label><input id="f-name" value="' + esc(p ? p.name_ar : '') + '">'
      + '<label>القسم</label><select id="f-cat">' + state.cats.map(function (c) {
          return '<option value="' + esc(c.id) + '"' + (p && p.category_id === c.id ? ' selected' : '') + '>' + esc(c.name_ar) + '</option>';
        }).join('') + '</select>'
      + '<div class="row" style="gap:12px"><div class="grow"><label>السعر (جنيه)</label><input id="f-price" inputmode="numeric" dir="ltr" value="' + esc(p && p.price != null ? p.price : '') + '"></div></div>'
      + '<div class="switch"><input type="checkbox" id="f-ask"' + (p && p.price_on_request ? ' checked' : '') + '><label for="f-ask" style="margin:0">السعر على الواتساب (من غير رقم)</label></div>'
      + '<label>المقاسات (افصل بينهم بفاصلة) — وحط =السعر لو المقاس ليه سعر مختلف</label><input id="f-sizes" dir="ltr" value="' + esc(sizes) + '" placeholder="160×200=600، 180×200=600، 200×200=660">'
      + '<label>الاختيارات — +الزيادة على سعر المقاس، أو =السعر النهائي، أو =سعر لكل مقاس بالترتيب (1100/1000)</label><input id="f-opts" value="' + esc(opts) + '" placeholder="من غير استيك، استيك على الجوانب +30، ملاية واحدة = 400">'
      + '<label>الصور</label><label class="pick"><input id="f-file" type="file" accept="image/*" multiple hidden><span>اختار صور من الجوال</span></label>'
      + '<div class="thumbs" id="thumbs"></div>'
      + '<label>الشارة (اختياري)</label><input id="f-badge" value="' + esc(p && p.badge ? p.badge : '') + '" placeholder="الأكثر مبيعًا / وصل حديثًا / كريسماس">'
      + '<label>ترتيب الظهور</label><input id="f-sort" inputmode="numeric" dir="ltr" value="' + esc(p && p.sort_order != null ? p.sort_order : 99) + '">'
      + '<div class="switch"><input type="checkbox" id="f-feat"' + (p && p.is_featured ? ' checked' : '') + '><label for="f-feat" style="margin:0">يظهر في «كل المنتجات»</label></div>'
      + '<div class="switch"><input type="checkbox" id="f-hide"' + (p && p.is_hidden ? ' checked' : '') + '><label for="f-hide" style="margin:0">مخفي من الموقع</label></div>'
      + '<button class="btn" id="f-save" style="margin-top:18px">حفظ</button>'
      + (isNew ? '' : '<button class="btn ghost" id="f-del" style="margin-top:10px;color:#8c2f22">امسح المنتج</button>')
      + '<div id="f-msg"></div>'
      + '</div>';
    document.body.appendChild(sheet);
    sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.remove(); });
    sheet.querySelector('[data-close]').addEventListener('click', function () { sheet.remove(); });

    var thumbs = sheet.querySelector('#thumbs');
    function drawThumbs() {
      thumbs.innerHTML = photos.map(function (u, i) {
        return '<div class="t"><img src="' + esc(photoUrl(u)) + '" alt=""><button type="button" data-rm="' + i + '">×</button></div>';
      }).join('');
      thumbs.querySelectorAll('[data-rm]').forEach(function (b) {
        b.addEventListener('click', function () {
          photos.splice(parseInt(b.getAttribute('data-rm'), 10), 1);
          drawThumbs();
        });
      });
    }
    drawThumbs();

    var catSel = sheet.querySelector('#f-cat');
    if (isNew) {
      catSel.addEventListener('change', function () {
        sheet.querySelector('#newcode').textContent = nextCode(catSel.value);
      });
    }

    sheet.querySelector('#f-file').addEventListener('change', function (e) {
      var files = Array.prototype.slice.call(e.target.files || []);
      if (!files.length) return;
      var msg = sheet.querySelector('#f-msg');
      msg.className = 'hint'; msg.textContent = 'بيرفع ' + files.length + ' صورة…';
      var code = isNew ? sheet.querySelector('#newcode').textContent : p.code;
      var chain = Promise.resolve();
      files.forEach(function (f, i) {
        chain = chain.then(function () {
          var ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
          var path = code + '/' + Date.now() + '-' + i + '.' + ext;
          return fetch(SUPABASE + '/storage/v1/object/' + BUCKET + '/' + encodeURI(path), {
            method: 'POST',
            headers: { apikey: KEY, Authorization: 'Bearer ' + state.token, 'Content-Type': f.type || 'image/jpeg', 'x-upsert': 'true' },
            body: f
          }).then(function (r) {
            if (!r.ok) return r.text().then(function (t) { throw new Error('فشل رفع الصورة: ' + t.slice(0, 120)); });
            photos.push(SUPABASE + '/storage/v1/object/public/' + BUCKET + '/' + path);
            drawThumbs();
          });
        });
      });
      chain.then(function () {
        msg.className = 'ok'; msg.textContent = 'اترفعت ' + files.length + ' صورة. اضغط حفظ.';
        e.target.value = '';
      }).catch(function (err) { msg.className = 'err'; msg.textContent = 'مقدرناش نرفع الصور، جرب تاني — ' + ((err && err.message) || 'مفيش رد من السيرفر'); });
    });

    sheet.querySelector('#f-save').addEventListener('click', function () {
      var btn = this;
      var ask = sheet.querySelector('#f-ask').checked;
      var priceRaw = sheet.querySelector('#f-price').value.trim();
      var body = {
        name_ar: sheet.querySelector('#f-name').value.trim(),
        category_id: catSel.value,
        price: ask ? null : (priceRaw ? Number(priceRaw) : null),
        price_on_request: ask,
        sizes: sheet.querySelector('#f-sizes').value.split(/[،,]/).map(function (s) { return s.trim(); }).filter(Boolean),
        elastic_options: sheet.querySelector('#f-opts').value.split(/[،,]/).map(function (s) { return s.trim(); }).filter(Boolean),
        photos: photos,
        badge: sheet.querySelector('#f-badge').value.trim() || null,
        sort_order: parseInt(sheet.querySelector('#f-sort').value, 10) || 99,
        is_featured: sheet.querySelector('#f-feat').checked,
        is_hidden: sheet.querySelector('#f-hide').checked,
        description_ar: p ? p.description_ar : null,
        fabric_label: p ? p.fabric_label : 'قطن'
      };
      if (!body.name_ar) { toast('اكتب اسم المنتج', true); return; }
      if (!ask && !priceRaw) { toast('اكتب السعر أو علّم «السعر على الواتساب»', true); return; }
      btn.disabled = true; btn.textContent = 'بيحفظ…';
      var req = isNew
        ? api('/rest/v1/products', {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: [Object.assign({ code: sheet.querySelector('#newcode').textContent, slug: 'p-' + sheet.querySelector('#newcode').textContent.toLowerCase() }, body)]
          })
        : api('/rest/v1/products?id=eq.' + encodeURIComponent(p.id), {
            method: 'PATCH',
            headers: { Prefer: 'return=representation' },
            body: body
          });
      req.then(function (rows) {
        var saved = (rows && rows[0]) || null;
        if (isNew && saved) state.products.push(saved);
        else if (saved) {
          state.products = state.products.map(function (x) { return x.id === saved.id ? saved : x; });
        }
        return api('/rest/v1/products?select=*&order=sort_order.asc').then(function (all) {
          state.products = all || state.products;
          sortProducts();
          sheet.remove();
          renderProducts();
          toast(isNew ? 'اتضاف المنتج ' + (saved ? saved.code : '') : 'اتحفظ التعديل');
        });
      }).catch(function (err) {
        btn.disabled = false; btn.textContent = 'حفظ';
        fail(err);
      });
    });

    if (!isNew) {
      sheet.querySelector('#f-del').addEventListener('click', function () {
        if (!confirm('تمسح «' + p.name_ar + '» نهائي؟')) return;
        api('/rest/v1/products?id=eq.' + encodeURIComponent(p.id), { method: 'DELETE' }).then(function () {
          state.products = state.products.filter(function (x) { return x.id !== p.id; });
          sheet.remove(); renderProducts(); toast('اتمسح');
        }).catch(function (err) { fail(err); btn.disabled = false; btn.textContent = 'حفظ'; });
      });
    }
  }

  /* ---------- categories ---------- */
  function renderCats() {
    var pane = document.getElementById('pane');
    pane.innerHTML = state.cats.map(function (c) {
      return '<div class="card">'
        + '<div class="row"><div class="grow"><b>' + esc(c.name_ar) + '</b> <span class="pcode">' + esc(c.slug) + '</span></div></div>'
        + '<label>الاسم</label><input data-cname="' + esc(c.id) + '" value="' + esc(c.name_ar) + '">'
        + '<label>ترتيب الظهور</label><input data-csort="' + esc(c.id) + '" inputmode="numeric" dir="ltr" value="' + esc(c.sort_order) + '">'
        + '<label>صورة القسم</label><label class="pick"><input data-cfile="' + esc(c.id) + '" type="file" accept="image/*" hidden><span>اختار صورة القسم</span></label>'
        + (photoUrl(c.cover_photo)
            ? '<div class="thumbs"><div class="t"><img src="' + esc(photoUrl(c.cover_photo)) + '" alt=""></div></div>'
            : '<div class="thumbs"><div class="t empty">مفيش صورة للقسم</div></div>')
        + '<div class="switch"><input type="checkbox" data-chide="' + esc(c.id) + '"' + (c.is_hidden ? ' checked' : '') + '><label style="margin:0">مخفي</label></div>'
        + '<button class="btn small" data-csave="' + esc(c.id) + '" style="margin-top:12px">حفظ القسم</button>'
        + '</div>';
    }).join('') || '<div class="card">مفيش أقسام.</div>';

    pane.querySelectorAll('[data-cfile]').forEach(function (inp) {
      inp.addEventListener('change', function (e) {
        var f = (e.target.files || [])[0];
        if (!f) return;
        var id = inp.getAttribute('data-cfile');
        var c = state.cats.filter(function (x) { return x.id === id; })[0];
        var ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
        var path = 'categories/' + c.slug + '-' + Date.now() + '.' + ext;
        toast('بيرفع صورة القسم…');
        fetch(SUPABASE + '/storage/v1/object/' + BUCKET + '/' + encodeURI(path), {
          method: 'POST',
          headers: { apikey: KEY, Authorization: 'Bearer ' + state.token, 'Content-Type': f.type || 'image/jpeg', 'x-upsert': 'true' },
          body: f
        }).then(function (r) {
          if (!r.ok) return r.text().then(function (t) { throw new Error(t.slice(0, 120)); });
          var url = SUPABASE + '/storage/v1/object/public/' + BUCKET + '/' + path;
          return api('/rest/v1/categories?id=eq.' + encodeURIComponent(id), { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: { cover_photo: url } })
            .then(function () {
              c.cover_photo = url;
              renderCats();
              toast('اتحفظت صورة القسم');
            });
        }).catch(function (err) { fail(err, 'مقدرناش نرفع الصورة، جرب تاني — '); });
      });
    });

    pane.querySelectorAll('[data-csave]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-csave');
        var body = {
          name_ar: pane.querySelector('[data-cname="' + id + '"]').value.trim(),
          sort_order: parseInt(pane.querySelector('[data-csort="' + id + '"]').value, 10) || 0,
          is_hidden: pane.querySelector('[data-chide="' + id + '"]').checked
        };
        api('/rest/v1/categories?id=eq.' + encodeURIComponent(id), { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: body })
          .then(function (rows) {
            state.cats = state.cats.map(function (c) { return c.id === id ? (rows[0] || c) : c; });
            renderCats();
            toast('اتحفظ القسم');
          }).catch(function (err) { fail(err); });
      });
    });
  }

  /* ---------- settings ---------- */
  var SETTING_LABELS = {
    shop_name: 'اسم المتجر',
    shop_tagline: 'السطر تحت الاسم',
    whatsapp_number: 'رقم الواتساب (بصيغة دولية، أرقام بس)',
    deposit_note: 'سطر الدفع في رسالة الواتساب',
    delivery_note: 'سطر التوصيل'
  };
  function renderSettings() {
    var pane = document.getElementById('pane');
    var known = Object.keys(SETTING_LABELS);
    var rows = state.settings.slice().sort(function (a, b) {
      var ia = known.indexOf(a.key), ib = known.indexOf(b.key);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    pane.innerHTML = '<div class="card">'
      + rows.map(function (s) {
          var long = (s.key === 'deposit_note' || s.key === 'delivery_note' || s.key === 'shop_tagline');
          return '<label>' + esc(SETTING_LABELS[s.key] || s.key) + '</label>'
            + (long
              ? '<textarea data-sk="' + esc(s.key) + '">' + esc(s.value) + '</textarea>'
              : '<input data-sk="' + esc(s.key) + '" dir="' + (s.key === 'whatsapp_number' ? 'ltr' : 'rtl') + '" value="' + esc(s.value) + '">');
        }).join('')
      + '<button class="btn" id="ssave" style="margin-top:16px">حفظ الإعدادات</button>'
      + '<p class="hint">رقم الواتساب بصيغة دولية من غير + ولا مسافات، مثال 201012345678.</p>'
      + '</div>';
    document.getElementById('ssave').addEventListener('click', function () {
      var btn = this;
      btn.disabled = true; btn.textContent = 'بيحفظ…';
      var inputs = pane.querySelectorAll('[data-sk]');
      var chain = Promise.resolve();
      inputs.forEach(function (inp) {
        var k = inp.getAttribute('data-sk');
        chain = chain.then(function () {
          return api('/rest/v1/site_settings?key=eq.' + encodeURIComponent(k), { method: 'PATCH', body: { value: inp.value } })
            .then(function (rows) {
              if (rows && rows.length) return;
              return api('/rest/v1/site_settings', { method: 'POST', body: [{ key: k, value: inp.value }] });
            });
        });
      });
      chain.then(function () {
        return api('/rest/v1/site_settings?select=key,value').then(function (all) {
          state.settings = all || state.settings;
          btn.disabled = false; btn.textContent = 'حفظ الإعدادات';
          renderSettings();
          toast('اتحفظت الإعدادات');
        });
      }).catch(function (err) {
        btn.disabled = false; btn.textContent = 'حفظ الإعدادات';
        fail(err);
      });
    });
  }

  /* ---------- start ---------- */
  var s = session();
  if (s && s.access_token) {
    state.token = s.access_token;
    loadAll().then(boot).catch(function () { setSession(null); renderLogin(''); });
  } else {
    renderLogin('');
  }
})();
