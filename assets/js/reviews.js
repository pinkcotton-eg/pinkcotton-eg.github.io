/* آراء العملاء: سلايدر + عرض الصورة بالحجم الكامل */
(function(){
  var rail = document.querySelector('[data-rv-rail]');
  if(!rail) return;
  var cards = [].slice.call(rail.querySelectorAll('.rv-card'));
  var dotsWrap = document.querySelector('[data-rv-dots]');
  var box = document.querySelector('[data-rv-lightbox]');
  var lbImg = box ? box.querySelector('img') : null;
  var dots = [];

  function idx(){
    var rr = rail.getBoundingClientRect(), mid = rr.left + rr.width / 2, best = 0, bd = 1e9;
    for(var i=0;i<cards.length;i++){
      var r = cards[i].getBoundingClientRect(), c = r.left + r.width / 2, d = Math.abs(c - mid);
      if(d < bd){ bd = d; best = i; }
    }
    return best;
  }
  function sync(){
    var i = idx();
    for(var j=0;j<dots.length;j++) dots[j].classList.toggle('on', j === i);
  }
  function go(i){
    i = Math.max(0, Math.min(cards.length - 1, i));
    var rr = rail.getBoundingClientRect(), cr = cards[i].getBoundingClientRect();
    rail.scrollLeft += (cr.left + cr.width / 2) - (rr.left + rr.width / 2);
  }
  if(dotsWrap){
    cards.forEach(function(c, i){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'rv-dot';
      b.setAttribute('aria-label', window.PC_I18N ? window.PC_I18N.t('photo', { n: i + 1 }) : ('صورة ' + (i + 1)));
      b.addEventListener('click', function(){ go(i); });
      dotsWrap.appendChild(b); dots.push(b);
    });
  }
  var raf = 0;
  rail.addEventListener('scroll', function(){
    if(raf) return;
    raf = window.requestAnimationFrame(function(){ raf = 0; sync(); });
  }, {passive:true});
  window.addEventListener('resize', sync);
  sync();

  var next = document.querySelector('[data-rv-next]');
  var prev = document.querySelector('[data-rv-prev]');
  if(next) next.addEventListener('click', function(){ go(idx() + 1); });
  if(prev) prev.addEventListener('click', function(){ go(idx() - 1); });

  if(!box || !lbImg) return;
  function open(src){
    lbImg.src = src;
    box.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function close(){
    box.hidden = true;
    document.body.style.overflow = '';
  }
  cards.forEach(function(c){
    c.addEventListener('click', function(){ open(c.getAttribute('data-rv-full')); });
  });
  box.addEventListener('click', close);
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && !box.hidden) close(); });
})();
