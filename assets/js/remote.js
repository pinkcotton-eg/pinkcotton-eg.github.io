/* PinkCotton — live catalogue from the database (Supabase), with the JSON file as fallback.
   ============================================================
   The storefront calls window.PINKCOTTON_REMOTE(). If the database answers,
   products, categories and settings come from there, so every edit in admin.html
   shows up on the site. If it does not answer (offline, error, slower than the
   timeout), store.js keeps the catalogue in data.js.
   ============================================================ */
(function () {
  var URL = 'https://pbhwzkqjfgedulffrttc.supabase.co';
  var KEY = 'sb_publishable_xjdQzYHnrc7dNxkWASek-A_e5hF_SJa';
  var TIMEOUT = 2000;   /* بعد ثانيتين بنعرض الملف المحلي بدل ما نستنى */
  var HEAD = { apikey: KEY, Authorization: 'Bearer ' + KEY };

  /* legacy category id used by the site -> database slug */
  var CAT_BY_SLUG = {
    'malayat': 'bed',
    'atfal': 'kids',
    'lahaf': 'quilt',
    'kuvertat': 'duvet',
    'duviyat': 'coverlet',
    'kafer-lehaf': 'kafer'
  };
  var OPT_TITLE = { bed: 'الاستيك', kids: 'النوع', quilt: 'الوش', duvet: 'الوش', coverlet: 'الوش', kafer: 'الوش', 'kuvertat-sharashib': 'اللون' };

  function get(path) {
    return fetch(URL + '/rest/v1/' + path, { headers: HEAD }).then(function (r) {
      if (!r.ok) throw new Error('db ' + r.status);
      return r.json();
    });
  }

  /* photo paths in the database may be relative to the site root
     ("assets/img/products/p01.jpg") or full URLs once a photo is uploaded
     to storage. Both have to work. */
  function photo(v) {
    if (!v) return '';
    v = String(v);
    if (/^https?:\/\//.test(v)) return v;
    return v.replace(/^\.?\//, '').replace(/^assets\/img\//, '');
  }

  function optLine(s) {
    s = String(s);
    /* "ملاية واحدة = 400" سعر نهائي، "وشين قطن = 1100/1000" سعر لكل مقاس
       بالترتيب (كبير/صغير)، و"استيك + 50" زيادة على سعر المقاس */
    var a = s.match(/^(.*?)\s*=\s*([\d\/]+)\s*$/);
    if (a) {
      var parts = a[2].split('/').map(function (x) { return parseInt(x, 10); });
      if (parts.length > 1) return { label: a[1].trim(), absBySize: parts };
      return { label: a[1].trim(), abs: parts[0] };
    }
    var m = s.match(/^(.*?)\s*\+\s*(\d+)\s*$/);
    if (m) return { label: m[1].trim(), add: parseInt(m[2], 10) };
    return { label: s.trim(), add: 0 };
  }

  function setOf(slug) {
    var legacy = window.PINKCOTTON_PRODUCTS || [];
    for (var i = 0; i < legacy.length; i++) if (legacy[i].id === slug) return legacy[i].set || slug;
    return slug;
  }

  function mapCategory(c) {
    var id = CAT_BY_SLUG[c.slug] || c.slug;
    var img = photo(c.cover_photo);
    return { id: id, name: c.name_ar, image: img, gallery: img ? [img] : [] };
  }

  function mapProduct(p) {
    var cat = p._catId || 'bed';
    var photos = (p.photos || []).map(photo).filter(Boolean);
    var price = Number(p.price) || 0;
    return {
      id: p.slug,
      code: p.code,
      cat: cat,
      set: setOf(p.slug),
      name: p.name_ar,
      label: p.fabric_label || 'قطن',
      image: photos[0] || '',
      badge: p.badge || null,
      best: p.badge === 'الأكثر مبيعًا',
      primary: !!p.is_featured,
      onRequest: !!p.price_on_request,
      sort: p.sort_order == null ? 0 : p.sort_order,
      /* المقاس ممكن يحمل سعره: "160×200=600". لو مفيش سعر جنبه، ياخد سعر المنتج. */
      sizes: (p.sizes || []).map(function (s) {
        var m = String(s).match(/^(.*?)\s*=\s*(\d+)\s*$/);
        if (m) return { label: m[1].trim(), price: parseInt(m[2], 10) };
        return { label: String(s), price: price };
      }),
      optsTitle: OPT_TITLE[cat] || 'الاختيار',
      opts: (p.elastic_options || []).map(optLine),
      gallery: photos,
      desc: p.description_ar || ''
    };
  }

  window.PINKCOTTON_REMOTE = function () {
    var all = Promise.all([
      get('products?select=*&is_hidden=eq.false&order=sort_order.asc,code.asc'),
      get('categories?select=*&is_hidden=eq.false&order=sort_order.asc'),
      get('site_settings?select=key,value')
    ]).then(function (res) {
      var cats = res[1].map(mapCategory);
      var keep = {};
      cats.forEach(function (c) { keep[c.id] = true; });
      var slugToLegacy = {};
      res[1].forEach(function (c) { slugToLegacy[c.id] = CAT_BY_SLUG[c.slug] || c.slug; });

      var products = res[0].map(function (row) {
        row._catId = slugToLegacy[row.category_id] || 'bed';
        return mapProduct(row);
      }).filter(function (p) { return keep[p.cat]; });

      /* ترتيب المتجر: ترتيب الأقسام الأول (ملايات، أطفال، لحف...)
         وبعدين ترتيب المنتج جوه قسمه. ترتيب الظهور في اللوحة بيكتب
         sort_order، فالتغيير بيظهر على الموقع من غير أي كود. */
      var catOrder = {};
      cats.forEach(function (c, i) { catOrder[c.id] = i; });
      products.sort(function (a, b) {
        var ca = catOrder[a.cat] == null ? 99 : catOrder[a.cat];
        var cb = catOrder[b.cat] == null ? 99 : catOrder[b.cat];
        if (ca !== cb) return ca - cb;
        if (a.sort !== b.sort) return a.sort - b.sort;
        return String(a.code).localeCompare(String(b.code));
      });

      var settings = {};
      res[2].forEach(function (r) { settings[r.key] = r.value; });

      /* رد ناقص أو فاضي = فشل، نرجع للملف المحلي بدل متجر فاضي */
      if (!products.length) throw new Error('db empty');
      if (!cats.length) throw new Error('db no categories');

      return { products: products, categories: cats, settings: settings };
    });

    var slow = new Promise(function (_, reject) {
      setTimeout(function () { reject(new Error('db timeout')); }, TIMEOUT);
    });

    return Promise.race([all, slow]);
  };
})();
