'use strict';
// ===== ব্যাক বাটন: আগে ওপরের পেজ/পপআপ বন্ধ হবে, অ্যাপ থেকে বের হবে না =====
(function () {
  const el = id => document.getElementById(id);
  const hid = id => { const e = el(id); return !e || e.classList.contains('hidden'); };

  // কিছু বন্ধ করলে true, বন্ধ করার মতো কিছু না থাকলে false
  function closeTop() {
    if (el('logoutModal') && el('logoutModal').classList.contains('show')) { closeLogoutModal(); return true; }
    if (el('viewer') && el('viewer').classList.contains('show')) { closeViewer(); return true; }
    for (const id of ['orderModal', 'infoSheet', 'editModal']) if (!hid(id)) { closeSheet(id); return true; }
    if (!hid('depositPage')) { closeDeposit(); return true; }
    if (!hid('loginPage')) { hideLoginPage(); return true; }
    if (!hid('drawer')) { closeSheet('drawer'); return true; }
    if (!hid('bannedScreen')) return false;
    if (hid('homeTab')) { switchBottomTab('home'); return true; }
    return false;
  }
  window.IUNav = { back: closeTop };

  // অ্যাপ সরাসরি (iframe ছাড়া) খুললে নিজেই হিস্ট্রি সামলাবে
  if (window.parent !== window) return;
  let armed = false, t;
  try { history.replaceState({ iu: 'base' }, ''); } catch (e) {}
  addEventListener('pointerdown', () => { try { history.pushState({ iu: 'app' }, ''); } catch (e) {} }, { once: true });
  addEventListener('popstate', () => {
    if (closeTop()) { try { history.pushState({ iu: 'app' }, ''); } catch (e) {} return; }
    if (armed) { history.back(); return; }
    armed = true; clearTimeout(t); t = setTimeout(() => armed = false, 2000);
    showToast('বের হতে আবার ব্যাক চাপুন');
    try { history.pushState({ iu: 'app' }, ''); } catch (e) {}
  });
})();
