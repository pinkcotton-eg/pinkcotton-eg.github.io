/* آراء العملاء — كروت الصور + تكبير عند الدوس */
(function(){
  var rail = document.querySelector('[data-rv-rail]');
  var box  = document.querySelector('[data-rv-lightbox]');
  if(!rail || !box) return;
  var img = box.querySelector('img');

  function open(src, alt){
    img.src = src;
    img.alt = alt || '';
    box.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function close(){
    box.hidden = true;
    img.removeAttribute('src');
    document.body.style.overflow = '';
  }

  rail.addEventListener('click', function(e){
    var card = e.target.closest ? e.target.closest('.rv-card') : null;
    if(!card) return;
    var inner = card.querySelector('img');
    open(card.getAttribute('data-rv-full'), inner ? inner.alt : '');
  });
  box.addEventListener('click', close);
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && !box.hidden) close();
  });
})();
