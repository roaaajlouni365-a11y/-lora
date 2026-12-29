// Edit form of the Subscription Details window. The server decides what is allowed and saves it; payment status is never editable.
document.addEventListener('DOMContentLoaded', () => {
  const id = new URLSearchParams(location.search).get('id'), hero = document.querySelector('.subscription-hero');
  const record = () => window.EventBoxMarketplace?.subscriptions().find(s => String(s.id) === String(id));
  if (!id || !hero || !record()) return;
  const t = (en, ar) => localStorage.getItem('eb-lang') === 'ar' ? ar : en;
  const url = '/Admin/api/subscriptions/' + encodeURIComponent(id);
  const messages = {
    'Choose an end date.': 'اختر تاريخ الانتهاء.',
    'Nothing was changed.': 'لم يتغيّر شيء.',
    'The end date must be in the future and after the start date.': 'يجب أن يكون تاريخ الانتهاء في المستقبل وبعد تاريخ البداية.',
    'The end date can be up to 5 years ahead.': 'يمكن أن يكون تاريخ الانتهاء خلال 5 سنوات كحد أقصى.',
    'This account already has another active subscription. Edit that one instead.': 'لدى هذا الحساب اشتراك فعّال آخر. عدّل ذلك الاشتراك.',
    'This subscription changed while you were editing it. Reload and try again.': 'تغيّر هذا الاشتراك أثناء التعديل. أعد تحميل الصفحة وحاول مرة أخرى.',
    'This subscription has already ended.': 'انتهى هذا الاشتراك بالفعل.',
    'This subscription has not been paid, so it can\'t be activated. It becomes active when the payment is confirmed.': 'هذا الاشتراك غير مدفوع، لذلك لا يمكن تفعيله. يصبح فعّالًا عند تأكيد الدفع.',
    'Subscription not found.': 'الاشتراك غير موجود.'
  };
  const say = text => messages[text] ? t(text, messages[text]) : text;
  const two = n => String(n).padStart(2, '0');
  const day = value => { const d = new Date(value); return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };

  const open = document.createElement('button');
  open.type = 'button'; open.className = 'edit-btn'; open.id = 'editSubscriptionBtn';
  open.textContent = t('Edit subscription', 'تعديل الاشتراك');
  hero.append(open);

  const dialog = document.createElement('dialog');
  dialog.className = 'sub-edit'; dialog.setAttribute('aria-labelledby', 'subEditTitle');
  dialog.dir = t('ltr', 'rtl');
  dialog.innerHTML = `<form novalidate>
    <h2 id="subEditTitle">${t('Edit subscription', 'تعديل الاشتراك')}</h2>
    <label for="subEditStatus">${t('Status', 'الحالة')}</label>
    <select id="subEditStatus"><option value="Active">${t('Active', 'فعّال')}</option><option value="Cancelled">${t('Cancelled', 'ملغي')}</option></select>
    <p class="sub-edit-hint" data-status-hint></p>
    <div data-end><label for="subEditEnd">${t('End date', 'تاريخ الانتهاء')}</label><input id="subEditEnd" type="date"></div>
    <label for="subEditNote">${t('Internal note (only admins see it)', 'ملاحظة داخلية (يراها المشرفون فقط)')}</label>
    <textarea id="subEditNote" rows="3" maxlength="300"></textarea>
    <p role="alert" class="sub-edit-error"></p>
    <div class="sub-edit-actions"><button type="submit" class="sub-edit-save"></button><button type="button" class="sub-edit-close">${t('Back', 'رجوع')}</button></div>
  </form>`;
  document.body.append(dialog);
  const $ = s => dialog.querySelector(s), status = $('#subEditStatus'), end = $('#subEditEnd'), note = $('#subEditNote'), error = $('[role=alert]'), save = $('.sub-edit-save');
  let seen;

  function sync() {
    const cancel = status.value === 'Cancelled', was = seen.status === 'Cancelled';
    $('[data-end]').hidden = cancel;
    $('[data-status-hint]').textContent = cancel && !was
      ? t('The plan stops now and the account owner is notified. No money is refunded.', 'يتوقف الاشتراك الآن ويصل إشعار لصاحب الحساب. لا يتم إرجاع أي مبلغ.')
      : seen.status === 'Pending' ? t('This subscription is waiting for payment, so it can only be cancelled.', 'هذا الاشتراك بانتظار الدفع، لذلك يمكن إلغاؤه فقط.') : '';
    save.textContent = cancel && !was ? t('Cancel subscription', 'إلغاء الاشتراك') : t('Save changes', 'حفظ التغييرات');
  }
  open.addEventListener('click', () => {
    seen = record();
    if (!seen) return;
    const pending = seen.status === 'Pending';
    status.options[0].disabled = pending;
    status.value = pending || seen.status === 'Cancelled' ? 'Cancelled' : 'Active';
    end.value = day(seen.endDate); end.min = day(Date.now()); note.value = ''; error.textContent = ''; save.disabled = false;
    sync(); dialog.showModal();
  });
  status.addEventListener('change', sync);
  $('.sub-edit-close').addEventListener('click', () => dialog.close());

  // The chosen day keeps the original time of day, so an untouched date is sent back exactly as it was.
  function endsAt() {
    if (!end.value) return null;
    const original = new Date(seen.endDate);
    if (end.value === day(original)) return original.toISOString();
    const [y, m, d] = end.value.split('-').map(Number);
    const at = Number.isNaN(original.getTime()) ? new Date(y, m - 1, d, 23, 59, 59) : new Date(y, m - 1, d, original.getHours(), original.getMinutes(), original.getSeconds());
    return Number.isNaN(at.getTime()) ? null : at.toISOString();
  }
  // The page behind the window (the list) shows the new values too. If this fails, the change is still saved.
  async function refreshList() {
    try {
      if (parent === window || !parent.EloraServerState) return;
      const response = await fetch('/Admin/api/state/refresh?keys=shopSubscriptions,coordinatorSubscriptions,customerSubscription', { credentials: 'same-origin', cache: 'no-store' });
      parent.EloraServerState.accept((await response.json()).keys);
      parent.dispatchEvent(new parent.CustomEvent('eventbox:data-changed', { detail: 'coordinatorSubscriptions' }));
    } catch (_) {}
  }
  dialog.querySelector('form').addEventListener('submit', async event => {
    event.preventDefault();
    if (save.disabled) return;
    save.disabled = true; error.textContent = '';
    const failed = t('The change could not be saved. Please try again.', 'تعذّر حفظ التعديل. حاول مرة أخرى.');
    try {
      const cookie = document.cookie.split('; ').find(c => c.startsWith('XSRF-TOKEN-Admin='));
      const response = await fetch(url, {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-XSRF-TOKEN': cookie ? decodeURIComponent(cookie.slice(cookie.indexOf('=') + 1)) : '' },
        body: JSON.stringify({ status: status.value, endsAt: status.value === 'Active' ? endsAt() : null, note: note.value, seenStatus: seen.status, seenEndsAt: seen.endDate || null })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw Error(result.message ? say(result.message) : failed);
      await refreshList();
      // The window has its own address, so it is opened again rather than reloaded.
      location.replace(EventBoxPopup.url('admin-subscription-details.html?id=' + encodeURIComponent(id)));
    } catch (problem) { error.textContent = problem instanceof TypeError ? failed : problem.message; save.disabled = false; }
  });

  fetch(url + '/note', { credentials: 'same-origin', cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(last => {
    const shown = document.getElementById('adminNoteDisplay');
    if (last?.note && shown) shown.textContent = last.note + (last.by ? ` (${last.by}, ${new Date(last.at).toLocaleDateString('en-GB')})` : '');
  }).catch(() => {});
});
