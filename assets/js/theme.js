/* الوضع الليلي: التبديل + حفظ الاختيار */
(function(){
  var K='pc-theme', root=document.documentElement;
  function stored(){ try{ return localStorage.getItem(K); }catch(e){ return null; } }
  function cur(){ return root.getAttribute('data-theme')==='dark' ? 'dark' : 'light'; }
  function sync(){
    var dark = cur()==='dark';
    var I = window.PC_I18N;
    var label = dark ? (I ? I.t('themeLight') : 'الوضع النهاري') : (I ? I.t('themeDark') : 'الوضع الليلي');
    var m = document.querySelector('meta[name="theme-color"]');
    if(m) m.setAttribute('content', dark ? '#120e11' : '#cd9a90');
    var bs = document.querySelectorAll('[data-theme-btn]');
    for(var i=0;i<bs.length;i++){
      bs[i].setAttribute('aria-pressed', dark?'true':'false');
      bs[i].setAttribute('aria-label', label);
      bs[i].setAttribute('title', label);
    }
  }
  function set(t, keep){
    root.setAttribute('data-theme', t);
    if(keep){ try{ localStorage.setItem(K, t); }catch(e){} }
    sync();
  }
  document.addEventListener('click', function(e){
    var el = e.target;
    while(el && el !== document.body && !(el.getAttribute && el.getAttribute('data-theme-btn')!==null)) el = el.parentNode;
    if(!el || el===document.body) return;
    e.preventDefault();
    set(cur()==='dark' ? 'light' : 'dark', true);
  });
  if(window.matchMedia){
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var h = function(){ if(!stored()) set(mq.matches?'dark':'light', false); };
    if(mq.addEventListener) mq.addEventListener('change', h);
    else if(mq.addListener) mq.addListener(h);
  }
  sync();
})();
