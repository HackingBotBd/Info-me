'use strict';
// ============ USER LISTENER ============
function attachUserListener() {
  if (userUnsub) userUnsub();
  if (!CURRENT_USER_KEY) return;
  userUnsub = onValue(ref(db, 'users/' + CURRENT_USER_KEY), s => {
    const d = s.val();
    if (!d) return;
    user = d;
    if (isBanned(d)) { showBanned(); return; }
    if (d.activeDevice && d.activeDevice !== DEVICE_ID) {
      localStorage.removeItem('info_uddokta_user');
      CURRENT_USER_KEY = '';
      if (userUnsub) { userUnsub(); userUnsub = null; }
      user = {}; ME = {};
      refreshAuthUI();
      renderOrders();
      switchBottomTab('home');
      showToast('অন্য ডিভাইসে লগইন হয়েছে! এখান থেকে লগআউট।');
      return;
    }
    ME = d;
    const bal = Number(d.balance || 0).toFixed(2);
    ['mainBalance','profileBalance','depBal'].forEach(i => $(i).innerText = bal);
    $('profileName').innerText = d.name || 'ইউজার';
    $('profilePhone').innerText = d.phone || 'ফোন নেই';
    $('profileId').innerText = CURRENT_USER_KEY.toUpperCase();
    setAvatar(d);
    refreshAuthUI();
  });
}

function attachUserDependentListeners() {
  if (userDepAttached) return;
  userDepAttached = true;
  onValue(ref(db, 'orders'), s => {
    const data = s.val();
    if (!CURRENT_USER_KEY) { myOrders = []; renderOrders(); return; }
    myOrders = data ? Object.entries(data).map(([id, v]) => ({ id, ...v })).filter(o => o.userKey === CURRENT_USER_KEY).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)) : [];
    renderOrders();
  });
  onValue(ref(db, 'money_requests'), s => {
    const d = s.val();
    if (!CURRENT_USER_KEY) { $('depositHistory').innerHTML = '<p class="text-gray-400 text-sm text-center py-4">কোনো ডিপোজিট নেই</p>'; return; }
    const list = d ? Object.values(d).filter(r => r.userKey === CURRENT_USER_KEY).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)).slice(0, 8) : [];
    $('depositHistory').innerHTML = list.length ? list.map(r => {
      const ok = r.status === 'approved' || r.status === 'completed', bad = r.status === 'rejected';
      return `<div class="card p-3 flex items-center justify-between"><div><p class="font-bold">${TK}${esc(r.amount)} <span class="text-xs font-medium text-gray-500">${esc(r.method || '')}</span></p><p class="text-[11px] text-gray-400">${esc(r.trxId || '')} · ${r.timestamp ? new Date(r.timestamp).toLocaleDateString('bn-BD') : ''}</p></div><span class="stamp ${ok ? 'st-done' : bad ? 'st-bad' : 'st-wait'}">${ok ? 'সফল' : bad ? 'বাতিল' : 'পেন্ডিং'}</span></div>`;
    }).join('') : '<p class="text-gray-400 text-sm text-center py-4">কোনো ডিপোজিট নেই</p>';
  });
}

function renderOrders() {
  const done = myOrders.filter(o => o.status === 'completed').length;
  $('totalOrders').innerText = myOrders.length; $('stOrders').innerText = myOrders.length; $('stDone').innerText = done;
  $('processingOrders').innerText = myOrders.filter(o => o.status === 'processing' || o.status === 'pending').length;
  $('stSpent').innerHTML = TK + myOrders.filter(o => o.status !== 'cancelled').reduce((a, o) => a + (Number(o.price) || 0), 0);
  const box = $('userOrdersList');
  if (!myOrders.length) {
    box.innerHTML = CURRENT_USER_KEY
      ? '<p class="text-gray-400 text-sm text-center py-8">এখনো কোনো অর্ডার নেই</p>'
      : '<p class="text-gray-400 text-sm text-center py-8">অর্ডার দেখতে Login..!</p>';
    return;
  }
  box.innerHTML = myOrders.map(o => {
    const dn = o.status === 'completed';
    const files = Object.values(o.deliveries || {}).filter(f => f && (f.url || f.data || f.note));
    let fieldsHtml = '';
    if (o.fieldsData && typeof o.fieldsData === 'object') {
      fieldsHtml = Object.entries(o.fieldsData).map(([k, v]) => `<p class="text-xs text-gray-600">${esc(k)}: <b>${esc(v)}</b></p>`).join('');
    } else if (o.inputData) {
      fieldsHtml = `<p class="text-xs text-gray-500 truncate">তথ্য: ${esc(o.inputData)}</p>`;
    }
    return `<div class="card p-4">
      <div class="flex justify-between gap-3">
        <div class="min-w-0"><p class="font-semibold text-sm">${esc(o.serviceTitle || 'সার্ভিস')}</p>
          ${fieldsHtml}
          <p class="text-[11px] text-gray-400">${o.timestamp ? new Date(o.timestamp).toLocaleString('bn-BD') : ''}</p>
          <p class="disp font-bold mt-1">${TK}${esc(o.price || 0)}</p></div>
        <span class="stamp self-start ${dn ? 'st-done' : (o.status === 'cancelled' ? 'st-bad' : 'st-wait')}">${dn ? 'সম্পন্ন' : o.status === 'cancelled' ? 'বাতিল · টাকা ফেরত' : (o.status === 'processing' ? 'প্রসেসিং' : 'পেন্ডিং')}</span>
      </div>
      ${files.length ? `<div class="mt-3 pt-3 border-t space-y-2" style="border-color:var(--line)"><p class="lbl">Delivered files (ছবিতে ট্যাপ করে বড় দেখুন)</p>` + files.map((f, i) => {
        const src = f.url || f.data;
        if (!src) return `<div class="note-box"><div class="nb-top"><span><i class="fa-solid fa-file-lines mr-1"></i>অ্যাডমিনের বার্তা</span><button class="btn-sm" data-cpnote="${esc(f.note)}"><i class="fa-regular fa-copy mr-1"></i>Copy All</button></div><p>${esc(f.note)}</p></div>`;
        const isImg = String(src).startsWith('data:image') || /\.(jpe?g|png|gif|webp)(\?|$)/i.test(String(src)) || /\.(jpe?g|png|gif|webp)$/i.test(f.name || '') || String(src).includes('image');
        return `
        <div class="flex items-center gap-3 deliver-item" data-url="${esc(src)}" data-name="${esc(engName(f.name, o, i))}">
          ${isImg ? `<img src="${esc(src)}" alt="" loading="lazy">` : `<div class="doc"><i class="fa-solid ${String(src).startsWith('data:application/pdf') || /\.pdf/i.test(f.name || '') ? 'fa-file-pdf' : 'fa-file'}" style="${String(src).startsWith('data:application/pdf') || /\.pdf/i.test(f.name || '') ? 'color:#dc2626' : ''}"></i></div>`}
          <div class="flex-1 min-w-0"><p class="text-sm font-semibold truncate">${esc(f.name || 'File ' + (i + 1))}</p><p class="text-xs text-gray-500 line-clamp-2">${esc(f.note || '')}</p></div>
          <div class="flex flex-col gap-1.5 items-stretch">
            <button class="btn-sm" data-dl="${esc(src)}" data-name="${esc(engName(f.name, o, i))}"><i class="fa-solid fa-download mr-1"></i>${isImg ? 'HD' : 'Download'}</button>
            ${isImg ? `<button class="btn-sm pdfb" data-pdf="${esc(src)}" data-name="${esc(engName(f.name, o, i))}"><i class="fa-solid fa-file-pdf mr-1"></i>PDF</button>` : ''}
            ${f.note ? `<button class="btn-sm" data-cpnote="${esc(f.note)}"><i class="fa-regular fa-copy"></i></button>` : ''}
          </div>
        </div>`;
      }).join('') + `</div>` : ''}
    </div>`;
  }).join('');
}
