(function(){
  const frame=document.getElementById('appFrame');
  const ifr=document.getElementById('appIframe');
  const loader=frame.querySelector('.af-loader');
  ifr.src='app.html';
  ifr.addEventListener('load',()=>{ if(loader) loader.classList.add('hide'); });
  let isOpen=false;
  function openApp(){
    if(isOpen) return;
    isOpen=true; frame.classList.add('open'); document.body.classList.add('locked');
    if(loader) loader.classList.remove('hide');
    try{history.pushState({app:1},'');}catch(e){}
  }
  function closeApp(){if(!isOpen)return;isOpen=false;frame.classList.remove('open');document.body.classList.remove('locked');}
  document.querySelectorAll('[data-login]').forEach(b=>b.addEventListener('click',openApp));
  window.addEventListener('popstate',()=>{
    if(!isOpen) return;
    // আগে অ্যাপের ভেতরের পেজ/পপআপ বন্ধ হবে; কিছু না থাকলে তবেই অ্যাপ থেকে বের হবে
    let handled=false;
    try{ handled=!!(ifr.contentWindow.IUNav && ifr.contentWindow.IUNav.back()); }catch(e){}
    if(handled){ try{history.pushState({app:1},'');}catch(e){} } else closeApp();
  });
})();
