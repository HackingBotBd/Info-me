'use strict';
// ============ PUBLIC LISTENERS ============
function attachPublicListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  $('stickyLogo').src = DEFAULT_LOGO;

  onValue(ref(db, 'settings'), s => {
    const d = s.val() || {};
    const type = d.supportType || 'whatsapp';
    const val = (d.supportValue || '').trim();
    const isTg = type === 'telegram';
    let href = '#';
    if (val) href = isTg ? ('https://t.me/' + val.replace(/^@/, '')) : ('https://wa.me/' + val.replace(/\D/g, ''));
    const iconHtml = isTg ? '<i class="fa-brands fa-telegram"></i>' : '<i class="fa-brands fa-whatsapp"></i>';
    $('supportLink').href = href;
    $('supportIcon').innerHTML = iconHtml;
    $('supportLabel').innerText = isTg ? 'Telegram সাপোর্ট' : 'WhatsApp সাপোর্ট';
    $('whatsappBtn').href = href;
    $('whatsappBtn').innerHTML = isTg ? '<i class="fa-brands fa-telegram"></i>' : '<i class="fa-brands fa-whatsapp"></i>';
    $('whatsappBtn').style.background = isTg ? '#0088cc' : '#25D366';

    const appName = (d.appName || '').trim() || 'INFO-UDDOKTA';
    $('stickyName').innerText = appName;
    $('loginBrandName').innerText = appName;
    $('logoutBrandName').innerText = appName;
    const logo = (d.logo || '').trim();
    $('stickyLogo').src = logo || DEFAULT_LOGO;
    $('loginLogoWrap').innerHTML = `<img src="${esc(logo || DEFAULT_AUTH_LOGO)}" alt="App Logo">`;
    try { localStorage.setItem('iu_brand', JSON.stringify({ appName, logo })); } catch (e) {}
    splashMark('s');
  }, () => splashMark('s'));

  onValue(ref(db, 'settings/notice'), s => {
    const v = s.val();
    $('noticeText').innerText = (v && String(v).trim()) ? v : 'স্বাগতম! আমাদের সব সার্ভিস ২৪ ঘণ্টা চালু আছে।';
  });

  onValue(ref(db, 'settings/registration'), s => {
    const d = s.val() || {};
    regCfg = { open: d.open !== false, fee: Number(d.fee) || 0, note: d.note || '', closedMessage: d.closedMessage || '' };
    if (!$('loginPage').classList.contains('hidden') && !$('regForm').classList.contains('hidden')) renderRegister();
  });
  onValue(ref(db, 'settings/regPayments'), s => {
    regPayMethods = s.val() || {};
    if (!$('loginPage').classList.contains('hidden') && !$('regForm').classList.contains('hidden')) renderRegister();
  });

  onValue(ref(db, 'settings/serviceHours'), s => {
    const v = s.val();
    HOURS = v ? { enabled: false, start: '10:00', end: '22:00', message: '', ...v } : { enabled: false, start: '10:00', end: '22:00', message: '' };
    updateHours();
  });
  onValue(ref(db, '.info/serverTimeOffset'), s => { SRV_OFF = Number(s.val()) || 0; updateHours(); });

  onValue(ref(db, 'settings/texts'), s => {
    TEXTS = s.val() || {};
    try { localStorage.setItem('iu_texts', JSON.stringify(TEXTS)); } catch (e) {}
    applyTexts();
  });

  onValue(ref(db, 'banners'), s => { bannersData = s.val() || {}; rebuildSlider(); });
  onValue(ref(db, 'settings/banner'), s => { singleBanner = s.val() || ''; rebuildSlider(); });

  onValue(ref(db, 'settings/payments'), s => {
    payMethods = s.val() || {};
    if (!payMethods || Object.keys(payMethods).length === 0) payMethods = DEFAULT_PAY;
    if (!payMethods[selMethod]) selMethod = Object.keys(payMethods)[0];
    renderPay();
    if (!$('loginPage').classList.contains('hidden') && !$('regForm').classList.contains('hidden')) renderRegister();
  });

  onValue(ref(db, 'services'), s => {
    servicesMap = s.val() || {};
    try { localStorage.setItem('iu_services', JSON.stringify(servicesMap)); } catch (e) {}
    renderServices();
    if (selService && selService.key && servicesMap[selService.key]) {
      selService = { key: selService.key, ...servicesMap[selService.key] };
      if (!$('orderModal').classList.contains('hidden')) {
        const serviceOff = selService.enabled === false;
        $('serviceClosedNotice').classList.toggle('show', serviceOff);
        $('serviceClosedNotice').innerHTML = serviceOff ? 'SERVICE CLOSED' : '';
        refreshOrderBtn();
      }
    }
    if (!$('drawer').classList.contains('hidden')) renderMenu(); splashMark('v');
  }, () => splashMark('v'));
  const menuSrc = {};
  const rebuildMenu = () => {
    customMenu = Object.entries(menuSrc).flatMap(([n, o]) => Object.entries(o || {}).map(([id, v]) => (v && typeof v === 'object') ? { ...v, id: n + '/' + id, title: v.title || v.name || v.label || '', text: v.text || v.content || v.description || '', url: v.url || v.link || '', image: v.image || v.img || v.photo || v.icon_url || '' } : null).filter(Boolean)).filter(m => m.title).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  };
  ['menu', 'menus', 'menuButtons', 'menu_buttons', 'customMenu'].forEach(n => onValue(ref(db, n), s => { menuSrc[n] = s.val() || {}; rebuildMenu(); }));
}

let searchQ = '';
function renderServices() {
  const box = $('servicesContainer');
  const keys = Object.keys(servicesMap).filter(k => !searchQ || String(servicesMap[k].title || '').toLowerCase().includes(searchQ));
  if (!keys.length) { box.innerHTML = '<p class="text-gray-400 text-sm py-4 col-span-2">কোনো সার্ভিস পাওয়া যায়নি।</p>'; return; }
  box.innerHTML = keys.map(k => {
    const s = servicesMap[k] || {};
    const off = s.enabled === false;
    return `<div class="svc cursor-pointer ${off ? 'is-closed' : ''}" data-key="${esc(k)}" aria-label="${off ? 'SERVICE CLOSED' : 'সার্ভিস চালু'}">
      <img src="${esc(s.image || 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAACADs=')}" alt="">
      <span class="tag disp">${TK}${(Number(s.price) || 0).toFixed(0)}</span>
      ${off ? '<span class="svc-off-badge">SERVICE CLOSED</span>' : ''}
      <div class="p-3 pr-12 min-h-[64px]"><h4 class="font-semibold text-sm leading-snug line-clamp-2">${esc(s.title || 'সার্ভিস')}</h4></div>
      <span class="go"><i class="fa-solid fa-arrow-right"></i></span>
    </div>`;
  }).join('');
}
