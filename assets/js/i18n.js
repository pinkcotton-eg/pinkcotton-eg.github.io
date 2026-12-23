/* PinkCotton — طبقة اللغة: عربي افتراضي + تبديل إنجليزي.
   ============================================================
   اللغة بتتحدد من اللينك (?lang=en) الأول، وبعدين من localStorage،
   والافتراضي عربي. كل نص إنجليزي في الموقع موجود هنا أو في
   data-i18n على العنصر نفسه في الـHTML.
   ============================================================ */
window.PC_I18N = (function () {
  var LS = 'pc-lang';
  var AR = 'ar', EN = 'en';

  function urlLang() {
    try {
      var m = String(location.search || '').match(/[?&]lang=(ar|en)(&|$)/);
      return m ? m[1] : null;
    } catch (e) { return null; }
  }
  function stored() { try { return localStorage.getItem(LS); } catch (e) { return null; } }

  var u = urlLang();
  var lang = u || stored() || AR;
  if (lang !== EN) lang = AR;
  if (u) { try { localStorage.setItem(LS, u); } catch (e) {} }

  var isEN = lang === EN;

  /* ---------- أسماء المنتجات بالإنجليزي ----------
     الاسم العربي دايمًا بالشكل: «النوع — النقشة». بنترجم النوع والنقشة،
     والمنتجات اللي اسمهاش على الشكل ده ليها سطر صريح في IRREGULAR. */
  var TYPES = {
    'ملاية سرير مطبوعة كريسماس': 'Christmas Printed Bed Sheet',
    'ملاية سرير مطبوعة': 'Printed Bed Sheet',
    'طقم 2 ملاية أطفال': 'Kids Sheet Set of 2',
    'لحاف قطن كريسماس': 'Christmas Cotton Quilt',
    'لحاف قطن مطبوع': 'Printed Cotton Quilt',
    'لحاف أطفال': 'Kids Quilt',
    'كوفرتة سرير كريسماس': 'Christmas Quilted Bed Cover',
    'كوفرتة سرير مطبوع': 'Printed Quilted Bed Cover',
    'كوفرتة أطفال': 'Kids Quilted Bed Cover',
    'دفية قطن كريسماس': 'Christmas Cotton Coverlet',
    'دفية قطن مطبوع': 'Printed Cotton Coverlet',
    'كافر لحاف قطن كريسماس': 'Christmas Cotton Duvet Cover',
    'كافر لحاف قطن مطبوع': 'Printed Cotton Duvet Cover'
  };

  var PRINTS = {
    'ورد أحمر': 'Red Floral',
    'ورد أحمر كبير': 'Large Red Roses',
    'ورد بلدي': 'Damask Rose',
    'ورد موڤ': 'Mauve Floral',
    'ورد كحلي': 'Navy Floral',
    'ورد أزرق': 'Blue Floral',
    'ورد ملون': 'Mixed Floral',
    'ورد صغير وردي': 'Small Pink Floral',
    'ورد بنفسجي ومسطردة': 'Purple & Mustard Floral',
    'تيوليب وردي': 'Pink Tulip',
    'تيوليب ملون': 'Mixed Tulips',
    'تيوليب بنفسجي': 'Purple Tulip',
    'تيوليب كحلي': 'Navy Tulip',
    'توليب أخضر وورد': 'Green & Rose Tulip',
    'ليلك': 'Lilac',
    'أوراق بيج': 'Beige Leaves',
    'موڤ': 'Mauve',
    'فيونكات': 'Bows',
    'فيونكات سودا': 'Black Bows',
    'فيونكات أسود': 'Black Bows',
    'فيونكات وورد': 'Bows & Roses',
    'فيونكات سماوي': 'Aqua Bows',
    'بلاش': 'Blush',
    'قلوب حمرا': 'Red Hearts',
    'قلوب حمرا مفرّغة': 'Red Outline Hearts',
    'قلوب رمادي': 'Grey Hearts',
    'قلوب سودا وبيج': 'Black & Beige Hearts',
    'خطوط وقلوب': 'Stripes & Hearts',
    'خطوط وتيوليب': 'Stripes & Tulips',
    'خطوط بنبي وورد': 'Wine Stripes & Roses',
    'خطوط ورد صغير': 'Stripes & Small Roses',
    'ورق أزرق': 'Blue Leaves',
    'ديزي ليلك': 'Lilac Daisies',
    'ديزي سيچ': 'Sage Daisies',
    'غصون وردي': 'Pink Sprigs',
    'كاروهات وردي': 'Pink Gingham',
    'كاروهات وقلوب': 'Gingham & Hearts',
    'زهور بنفسجي صغير': 'Small Purple Blooms',
    'أستر بنفسجي': 'Purple Asters',
    'باقة ورد أخضر وبنفسجي': 'Green & Purple Bouquet',
    'وجوه لاين آرت': 'Line Art Faces',
    'غزلان': 'Reindeer',
    'شجر': 'Trees',
    'أحمر وتلج': 'Red & Snow',
    'بابا نويل بيج': 'Beige Santa',
    'Merry Christmas': 'Merry Christmas',
    'أخضر ببابا نويل': 'Green Santa',
    'رسومات أحمر': 'Red Characters',
    'رسومات أخضر': 'Green Characters',
    'حيتان وخطوط': 'Whales & Stripes',
    'كلاب صغيرة': 'Little Dogs',
    'ستيتش أزرق': 'Blue Stitch',
    'ستيتش أبيض': 'White Stitch',
    'ستيتش وأنجل': 'Stitch & Angel',
    'صواريخ': 'Rockets',
    'حيوانات السفاري': 'Safari Animals',
    'جِراء': 'Puppies',
    'مونستر': 'Monsters',
    'فيات': 'Fairies',
    'جيمر': 'Gamer',
    'تيجان': 'Crowns',
    'حيتان': 'Whales',
    'سحاب وقوس': 'Clouds & Rainbow',
    'سحاب وقوس قزح': 'Clouds & Rainbow',
    'دباديب': 'Teddy Bears',
    'كورة': 'Football',
    'أرنبة سماوي على ورد': 'Sky-Blue Bunny on Pink',
    'توي ستوري': 'Toy Story',
    'فرقة الغابة': 'Forest Band',
    'أرنبة الحلم': 'Dream Bunny'
  };

  var IRREGULAR = {
    'كوفرتة شراشيب سادة': 'Plain Fringed Cover',
    'دفية مخمل كحلي': 'Velvet Coverlet — Navy',
    'دفية مخمل نبيتي': 'Velvet Coverlet — Burgundy',
    'دفية فرو رمادي': 'Fleece Coverlet — Grey',
    'دفية فرو وردي': 'Fleece Coverlet — Pink',
    'دفية فرو بيج': 'Fleece Coverlet — Beige'
  };

  function trim(s) { return String(s == null ? '' : s).trim(); }

  function nameEN(ar) {
    var s = trim(ar);
    if (!s) return s;
    if (IRREGULAR[s]) return IRREGULAR[s];
    var i = s.indexOf('—');
    if (i > -1) {
      var type = TYPES[trim(s.slice(0, i))];
      var print = PRINTS[trim(s.slice(i + 1))];
      if (type && print) return type + ' — ' + print;
    }
    return s;
  }

  var CATS = {
    bed: 'Bed Sheets',
    kids: 'Kids',
    quilt: 'Quilts',
    duvet: 'Quilted Covers',
    coverlet: 'Coverlets',
    kafer: 'Duvet Covers',
    'kuvertat-sharashib': 'Plain Fringed Covers'
  };

  var FABRIC = { 'قطن': 'Cotton', 'مخمل': 'Velvet', 'فرو': 'Fleece' };

  var BADGE = {
    'الأكثر مبيعًا': 'Best seller',
    'الأكثر مبيعاً': 'Best seller',
    'الاكثر مبيعاً': 'Best seller',
    'الأكثر مبيعًا- مرشحة بشدة': 'Best seller',
    'وصل حديثًا': 'New in',
    'وصل حديثآ': 'New in',
    'كريسماس': 'Christmas'
  };

  var OPT_TITLE = { 'الاستيك': 'Elastic', 'النوع': 'Type', 'الوش': 'Facing', 'اللون': 'Colour' };

  var OPTS = {
    'من غير استيك': 'No elastic',
    'استيك على الجوانب': 'Elastic on the sides',
    'استيك دايرة مايدور': 'All-round elastic',
    'طقم من ملايتين': 'Set of two sheets',
    'ملاية واحدة': 'Single sheet',
    'ملاية واحدة بأستيك': 'Single fitted sheet',
    'وشين قطن': 'Cotton both sides',
    'وش قطن وش قطيفة': 'Cotton one side, fleece the other',
    'أزرق باهت': 'Dusty blue',
    'روز غامق': 'Deep rose',
    'أوف وايت': 'Off-white',
    'بنفسجي': 'Purple',
    'أزرق رمادي': 'Blue-grey',
    'بيج': 'Beige',
    'بترولي': 'Petrol',
    'موف': 'Mauve',
    'رمادي': 'Grey',
    'أسود': 'Black',
    'كراميل': 'Caramel',
    'تركواز': 'Turquoise',
    'أخضر غامق': 'Dark green',
    'وردي': 'Pink',
    'لبني فاتح': 'Light blue',
    'سماوي': 'Sky blue',
    'بمبي فاتح': 'Light pink',
    'أزرق': 'Blue',
    'أصفر خردلي': 'Mustard yellow'
  };

  var SIZES = {
    'لحاف كبير': 'Large quilt',
    'لحاف صغير': 'Small quilt',
    'مقاس كبير': 'Large',
    'مقاس صغير': 'Small',
    'مقاس واحد': 'One size'
  };

  var CONTENTS = {
    'PC-SH-': 'Bed sheet, 2 pillowcases and 1 long pillow cover',
    'PC-KD-': '2 sheets, 2 pillowcases and 2 long pillow covers'
  };

  var DESC = {
    'الطقم كامل بـ700 جنيه. الملاية الواحدة 350، وبأستيك 410. النقشة متوفرة كمان كوفرتة أو لحفة.':
      'The full set is 700 EGP: one sheet 350, or 410 with elastic. The same print also comes as a quilted cover or a quilt.',
    'كوفرتة شراشيب سادة بـ650 جنيه. اختار اللون اللي يعجبك. حسب المتاح، يتم التأكيد على الواتساب.':
      'Plain fringed cover for 650 EGP. Pick the colour you like; availability is confirmed on WhatsApp.',
    'النقشة دي متوفرة كمان كوفرتة أو لحفة':
      'This print also comes as a quilted cover or a quilt.',
    'لحاف أطفال بالمقاس الصغير. وشين قطن بـ1000 جنيه، أو وش قطن وش قطيفة بـ1400 جنيه. نفس النقشة موجودة كمان في ملايات الأطفال.':
      'Kids quilt in the small size: cotton on both sides for 1,000 EGP, or cotton on one side and fleece on the other for 1,400 EGP. The same print is also available in kids sheets.',
    'كوفرتة أطفال بالمقاس الصغير بـ1100 جنيه. النقشة متوفرة كمان في ملايات الأطفال.':
      'Kids quilted cover in the small size for 1,100 EGP. The print is also available in kids sheets.'
  };

  /* ---------- نصوص الواجهة ---------- */
  var S = {
    en: {
      'add': 'Add to cart',
      'added': 'Added to cart ✓ <a href="{cart}">View cart</a>',
      'qtyPlus': 'Increase quantity',
      'qtyMinus': 'Decrease quantity',
      'viewPhotos': 'View photos of ',
      'askPrice': 'Price on WhatsApp',
      'from': 'From ',
      'noProducts': 'No products in this category yet.',
      'productMissing': 'This product is not available.',
      'backToProducts': 'Back to products →',
      'allProductsBack': '← All products',
      'pdpNoteAsk': 'The price is sent to you on WhatsApp. Add what you like to the cart, then send the whole order at once.',
      'pdpNote': 'Prices are in Egyptian pounds. Add what you like to the cart, then send the whole order on WhatsApp at once.',
      'samePrint': 'Same print in other categories',
      'option': 'Option',
      'cartEmptyTitle': 'Your cart is empty',
      'cartEmptyText': 'Add any set you like, then send the whole order on WhatsApp at once.',
      'browse': 'Browse products',
      'myOrders': 'My orders',
      'cartTitle': 'Cart',
      'item1': '1 item',
      'itemN': '{n} items',
      'size': 'Size: ',
      'remove': 'Remove from cart',
      'total': 'Total',
      'askNote': 'Some items are priced on WhatsApp. We will send their price in the same chat.',
      'waOpened': 'WhatsApp opened',
      'waOpenedText': 'You still need to tap Send in WhatsApp so the order reaches us.',
      'sentIt': 'I sent the order',
      'wentBack': 'I went back without sending — return to cart',
      'sendOrder': 'Send the order on WhatsApp',
      'continue': '← Continue shopping',
      'orderDone': 'Order sent',
      'orderDoneText': 'Your order was sent on WhatsApp. You can find it in "My orders".',
      'backShop': '← Back to products',
      'cartAria': 'Cart — {n} items',
      'popupBlocked': 'We could not open WhatsApp. Your cart is unchanged, please try again.',
      'themeDark': 'Dark mode',
      'themeLight': 'Light mode',
      'langBtn': 'ع',
      'langAria': 'التبديل إلى العربية',
      'photo': 'Photo {n}',
      'currency': 'EGP',
      'deposit': '50% deposit when the order is confirmed, the rest in cash on delivery',
      'inquiry': 'Hello PinkCotton, I would like to ask about your products.',
      'askSizes': 'Hello PinkCotton, I would like to know what is available and the sizes.',
      'orderHead': 'Hello PinkCotton, I would like to order:',
      'orderTotal': 'Total: ',
      'orderPay': 'Payment: ',
      'orderLink': 'Order with photos: ',
      'orderSize': ' — ',
      'askShort': 'price on WhatsApp',
      'askTotalNote': ' (does not include items priced on WhatsApp)',
      'orderCount': '{n} items, total ',
      'loading': 'Loading…',
      'noOrders': 'No orders yet',
      'noOrdersText': 'As soon as you send an order on WhatsApp, it will appear here with its photo and price.',
      'more1': ' · and 1 more item',
      'moreN': ' · and {n} more items',
      'onWa': 'On WhatsApp',
      'summary': 'Order summary',
      'date': 'Date: ',
      'noPhoto': 'No photo',
      'badTitle': 'This order link is not valid',
      'badText': 'The link is incomplete or has changed. Please send the order again from the cart on the site.',
      'goProducts': 'Go to products',
      'allProducts': 'All products',
      'tagline': 'Cotton home linens',
      'deliveryNote': 'We reply on WhatsApp to confirm the size, colour and delivery time.',
      'sizeLbl': 'Size: ',
      'priceLbl': 'Price: ',
      'summaryLegal': 'This order summary opens from the link inside the WhatsApp message, and is confirmed with you before we prepare it.'
    },
    ar: {
      'add': 'أضف للسلة',
      'added': 'اتضاف للسلة ✓ <a href="{cart}">شوف السلة</a>',
      'qtyPlus': 'زود',
      'qtyMinus': 'قلل',
      'viewPhotos': 'شوف صور ',
      'askPrice': 'السعر على الواتساب',
      'from': 'من ',
      'noProducts': 'مفيش منتجات في القسم ده دلوقتي.',
      'productMissing': 'المنتج مش موجود.',
      'backToProducts': 'ارجع للمنتجات ←',
      'allProductsBack': '→ كل المنتجات',
      'pdpNoteAsk': 'السعر بيتبعتلك على واتساب. ضيف اللي تحبه في السلة، وبعدين ابعت الطلب كله مرة واحدة.',
      'pdpNote': 'السعر بالجنيه. ضيف اللي تحبه في السلة، وبعدين ابعت الطلب كله على واتساب مرة واحدة.',
      'samePrint': 'نفس النقشة في أقسام تانية',
      'option': 'اختيار',
      'cartEmptyTitle': 'السلة فاضية',
      'cartEmptyText': 'ضيف أي طقم يعجبك، وبعدين ابعت الطلب كله على واتساب مرة واحدة.',
      'browse': 'اتفرج على المنتجات',
      'myOrders': 'طلباتي',
      'cartTitle': 'السلة',
      'item1': 'قطعة واحدة',
      'itemN': '{n} قطعة',
      'size': 'مقاس ',
      'remove': 'امسح من السلة',
      'total': 'الإجمالي',
      'askNote': 'فيه أصناف سعرها على الواتساب، وهنبعتلك سعرها في نفس المحادثة.',
      'waOpened': 'واتساب اتفتح',
      'waOpenedText': 'لسه محتاج تضغط «إرسال» جوه واتساب عشان الطلب يوصلنا.',
      'sentIt': 'أنا بعت الطلب',
      'wentBack': 'رجعت ومبعتش — رجعني للسلة',
      'sendOrder': 'ابعت الطلب على واتساب',
      'continue': '→ كمّل تسوق',
      'orderDone': 'تم الطلب',
      'orderDoneText': 'الطلب اتبعت على واتساب. تقدر تلاقيه في «طلباتي».',
      'backShop': '→ روح للمنتجات',
      'cartAria': 'السلة — {n} قطعة',
      'popupBlocked': 'مقدرناش نفتح واتساب. السلة زي ما هي، جرب تاني.',
      'themeDark': 'الوضع الليلي',
      'themeLight': 'الوضع النهاري',
      'langBtn': 'EN',
      'langAria': 'Switch to English',
      'photo': 'صورة {n}',
      'currency': 'جنيه',
      'deposit': '٥٠٪ ديبوزيت عند تأكيد الطلب، والباقي كاش عند الاستلام',
      'inquiry': 'مرحباً PinkCotton، عايز أستفسر عن المنتجات.',
      'askSizes': 'مرحباً PinkCotton، عايز أعرف المتاح والمقاسات.',
      'orderHead': 'مرحباً PinkCotton، عايز أطلب:',
      'orderTotal': 'الإجمالي: ',
      'orderPay': 'الدفع: ',
      'orderLink': 'الطلب بالصور: ',
      'orderSize': ' — مقاس ',
      'askShort': 'السعر على الواتساب',
      'askTotalNote': ' (غير شامل الأصناف اللي سعرها على الواتساب)',
      'orderCount': '{n} أصناف، إجمالي ',
      'loading': 'بيتم التحميل…',
      'noOrders': 'مفيش طلبات لسه',
      'noOrdersText': 'أول ما تبعت طلب على واتساب، هتلاقيه هنا بصوره وسعره.',
      'more1': ' · وصنف تاني',
      'moreN': ' · و{n} أصناف',
      'onWa': 'على الواتساب',
      'summary': 'ملخص الطلب',
      'date': 'التاريخ: ',
      'noPhoto': 'مفيش صورة',
      'badTitle': 'الطلب مش مظبوط',
      'badText': 'اللينك ناقص أو اتغيّر. ابعت الطلب تاني من السلة على الموقع.',
      'goProducts': 'روح للمنتجات',
      'allProducts': 'كل المنتجات',
      'tagline': 'مفروشات قطن للمنزل',
      'deliveryNote': 'بنرد عليك على واتساب نأكد المقاس واللون وميعاد التوصيل.',
      'sizeLbl': 'المقاس: ',
      'priceLbl': 'السعر: ',
      'summaryLegal': 'ملخص الطلب ده بيتفتح من اللينك اللي جوه رسالة الواتساب، وبيتأكد معاك قبل التنفيذ.'
    }
  };

  function t(key, vars) {
    var table = S[lang] || S.ar;
    var s = table[key];
    if (s == null) s = S.ar[key];
    if (s == null) return key;
    if (vars) {
      for (var k in vars) if (Object.prototype.hasOwnProperty.call(vars, k)) {
        s = s.split('{' + k + '}').join(String(vars[k]));
      }
    }
    return s;
  }

  function name(p) {
    if (!p) return '';
    var ar = p.name != null ? p.name : p;
    return isEN ? nameEN(ar) : String(ar);
  }
  function catName(c) {
    if (!c) return '';
    if (!isEN) return c.name;
    return CATS[c.id] || nameEN(c.name);
  }
  function optLabel(s) {
    s = trim(s);
    if (!isEN) return s;
    return OPTS[s] || s;
  }
  function optTitle(s) {
    s = trim(s);
    if (!isEN) return s;
    return OPT_TITLE[s] || s;
  }
  /* المقاس بيظهر دايمًا إنه مقاس سرير: «سرير 160×200» / "Bed 160×200".
     المقاسات اللي مش أرقام (لحاف كبير، مقاس واحد) بتفضل زي ما هي. */
  function isBedSize(s) { return /\d\s*[×x]\s*\d/.test(s); }
  function sizeLabel(s) {
    s = trim(s);
    if (!s) return s;
    var core = isEN ? (SIZES[s] || s) : s;
    if (!isBedSize(core)) return core;
    return (isEN ? 'Bed ' : 'سرير ') + core;
  }
  function fabric(s) {
    s = trim(s);
    if (!isEN) return s;
    return FABRIC[s] || s;
  }
  function badge(s) {
    s = trim(s);
    if (!s) return '';
    if (!isEN) return s;
    if (BADGE[s]) return BADGE[s];
    if (/^ال[أا]كثر/.test(s)) return 'Best seller';
    if (/^وصل/.test(s)) return 'New in';
    if (s.indexOf('كريسماس') > -1) return 'Christmas';
    return s;
  }
  function contents(code) {
    var m = window.PINKCOTTON_CONTENTS || {};
    var ar = m[String(code || '').slice(0, 6)] || '';
    if (!isEN || !ar) return ar;
    return CONTENTS[String(code || '').slice(0, 6)] || ar;
  }
  function desc(s) {
    s = trim(s);
    if (!isEN || !s) return s;
    return DESC[s] || DESC[s.replace(/\.$/, '')] || s;
  }
  function money(n) { return Number(n).toLocaleString('en-US'); }

  /* ---------- ترجمة النصوص الثابتة في الصفحة ---------- */
  function applyStatic() {
    if (!isEN) return;
    var els = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < els.length; i++) els[i].textContent = els[i].getAttribute('data-i18n');
    var htmls = document.querySelectorAll('[data-i18n-html]');
    for (var j = 0; j < htmls.length; j++) htmls[j].innerHTML = htmls[j].getAttribute('data-i18n-html');
    var arias = document.querySelectorAll('[data-i18n-aria]');
    for (var k = 0; k < arias.length; k++) arias[k].setAttribute('aria-label', arias[k].getAttribute('data-i18n-aria'));
    var titles = document.querySelectorAll('[data-i18n-title]');
    for (var n = 0; n < titles.length; n++) titles[n].setAttribute('title', titles[n].getAttribute('data-i18n-title'));
    var alts = document.querySelectorAll('[data-i18n-alt]');
    for (var m = 0; m < alts.length; m++) alts[m].setAttribute('alt', alts[m].getAttribute('data-i18n-alt'));
    var root = document.documentElement;
    var title = root.getAttribute('data-title-en');
    if (title) document.title = title;
    var d = root.getAttribute('data-desc-en');
    if (d) {
      var md = document.querySelector('meta[name="description"]');
      if (md) md.setAttribute('content', d);
    }
  }

  /* ---------- اللينكات: نحافظ على اللغة في العنوان ---------- */
  function localizeHref(href) {
    if (!isEN) return href;
    if (!href) return href;
    if (/^(https?:|mailto:|tel:|javascript:|#)/i.test(href)) return href;
    if (/[?&]lang=/.test(href)) return href;
    var hash = '';
    var h = href.indexOf('#');
    if (h > -1) { hash = href.slice(h); href = href.slice(0, h); }
    if (!/\.html($|\?)/.test(href)) return href + hash;
    var sep = href.indexOf('?') > -1 ? '&' : '?';
    return href + sep + 'lang=en' + hash;
  }
  function href(url) { return localizeHref(url); }
  function localizeLinks(root) {
    if (!isEN) return;
    var els = (root || document).querySelectorAll('a[href]');
    for (var i = 0; i < els.length; i++) {
      var a = els[i];
      if (a.hasAttribute('data-nolang')) continue;
      var cur = a.getAttribute('href');
      var next = localizeHref(cur);
      if (next !== cur) a.setAttribute('href', next);
    }
  }

  /* ---------- زرار اللغة ---------- */
  function switchTo(target) {
    try { localStorage.setItem(LS, target); } catch (e) {}
    var url = location.href.split('#')[0];
    url = url.replace(/([?&])lang=(ar|en)(&|$)/, function (m, p1, p2, p3) { return p3 === '&' ? p1 : (p1 === '?' ? '?' : ''); });
    url = url.replace(/[?&]$/, '');
    var hash = location.hash || '';
    if (target === EN) {
      url += (url.indexOf('?') > -1 ? '&' : '?') + 'lang=en';
    }
    location.href = url + hash;
  }
  function mountToggle() {
    var btns = document.querySelectorAll('[data-lang-btn]');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      b.textContent = t('langBtn');
      b.setAttribute('aria-label', t('langAria'));
      b.setAttribute('title', t('langAria'));
      b.setAttribute('data-lang', lang);
      if (b.__pcLang) continue;
      b.__pcLang = true;
      b.addEventListener('click', function (e) {
        e.preventDefault();
        switchTo(isEN ? AR : EN);
      });
    }
  }

  function apply() {
    applyStatic();
    mountToggle();
    localizeLinks(document);
  }

  window.PC_I18N = {
    lang: lang,
    isEN: isEN,
    dir: isEN ? 'ltr' : 'rtl',
    t: t,
    tAr: function (k) { return S.ar[k] == null ? k : S.ar[k]; },
    name: name,
    catName: catName,
    optLabel: optLabel,
    optTitle: optTitle,
    sizeLabel: sizeLabel,
    fabric: fabric,
    badge: badge,
    contents: contents,
    desc: desc,
    money: money,
    currency: function () { return t('currency'); },
    href: href,
    localizeLinks: localizeLinks,
    apply: apply,
    switchTo: switchTo
  };

  apply();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  return window.PC_I18N;
})();
