// Change password for a signed-in user of any area. The server checks the current password.
// Markup: [data-change-password="Customer|shopOwner|EventCoordinator|Admin"] around the inputs #currentPassword,
// #newPassword and #confirmPassword, a [data-password-submit] button and a [data-password-message] line.
(function () {
  'use strict';
  const ROLE = { Customer: 'Customer', shopOwner: 'ShopOwner', EventCoordinator: 'EventCoordinator', Admin: 'Admin' };
  const AR = {
    'Please complete all password fields.': 'يرجى تعبئة جميع حقول كلمة المرور.',
    'New password and confirmation do not match.': 'كلمة المرور الجديدة وتأكيدها غير متطابقين.',
    'Password must be at least 8 characters and include an uppercase letter and a number.': 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل وتحتوي على حرف كبير ورقم.',
    'Your current password is incorrect.': 'كلمة المرور الحالية غير صحيحة.',
    'Choose a password that is different from the current one.': 'اختر كلمة مرور مختلفة عن الحالية.',
    'Too many attempts. Please wait a few minutes and try again.': 'محاولات كثيرة. يرجى الانتظار بضع دقائق ثم المحاولة مرة أخرى.',
    'Your session has expired. Please sign in again.': 'انتهت الجلسة. يرجى تسجيل الدخول مرة أخرى.',
    'The password could not be changed. Please try again.': 'تعذر تغيير كلمة المرور. يرجى المحاولة مرة أخرى.',
    'Your password has been changed. Other devices were signed out.': 'تم تغيير كلمة المرور وتسجيل الخروج من الأجهزة الأخرى.'
  };
  const FAILED = 'The password could not be changed. Please try again.';
  const cookie = name => {
    const hit = document.cookie.split('; ').find(c => c.startsWith(name + '='));
    return hit ? decodeURIComponent(hit.slice(name.length + 1)) : '';
  };

  async function send(area, currentPassword, newPassword) {
    const root = '/' + area + '/api/account/';
    try {
      const csrf = await fetch(root + 'csrf', { credentials: 'same-origin', cache: 'no-store' });
      if (csrf.status === 429) return { ok: false, message: 'Too many attempts. Please wait a few minutes and try again.' };
      const response = await fetch(root + 'change-password', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-XSRF-TOKEN': cookie('XSRF-TOKEN-' + ROLE[area]) },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      if (response.status === 429) return { ok: false, message: 'Too many attempts. Please wait a few minutes and try again.' };
      if (response.status === 401) return { ok: false, message: 'Your session has expired. Please sign in again.' };
      const data = await response.json().catch(() => null);
      return response.ok && data ? { ok: data.ok === true, message: data.message || FAILED } : { ok: false, message: FAILED };
    } catch (_) { return { ok: false, message: FAILED }; }
  }

  async function run(box) {
    if (box.dataset.busy) return;
    const field = id => box.querySelector('#' + id), out = box.querySelector('[data-password-message]'), button = box.querySelector('[data-password-submit]');
    const say = (message, state) => {
      out.dataset.state = state;
      out.textContent = localStorage.getItem('eb-lang') === 'ar' ? AR[message] || message : message;
    };
    const current = field('currentPassword').value, next = field('newPassword').value, confirm = field('confirmPassword').value;
    if (!current || !next || !confirm) return say('Please complete all password fields.', 'error');
    if (next.length < 8 || !/\p{Lu}/u.test(next) || !/\p{Nd}/u.test(next)) return say('Password must be at least 8 characters and include an uppercase letter and a number.', 'error');
    if (next !== confirm) return say('New password and confirmation do not match.', 'error');
    box.dataset.busy = '1'; button.disabled = true; out.textContent = '';
    const result = await send(box.dataset.changePassword, current, next);
    delete box.dataset.busy; button.disabled = false;
    if (result.ok) for (const id of ['currentPassword', 'newPassword', 'confirmPassword']) field(id).value = '';
    say(result.message, result.ok ? 'ok' : 'error');
  }

  document.addEventListener('click', event => {
    const button = event.target.closest?.('[data-password-submit]'), box = button?.closest('[data-change-password]');
    if (box) { event.preventDefault(); run(box); }
  });
  // Enter in a password field changes the password; it never submits a surrounding settings form.
  document.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || !event.target.matches?.('[data-change-password] input')) return;
    event.preventDefault(); run(event.target.closest('[data-change-password]'));
  });

  const style = document.createElement('style');
  style.textContent = '[data-password-message]{margin:12px 0;font-size:14px;font-weight:600;line-height:1.5}[data-password-message]:empty{display:none}' +
    '.settings-card[data-change-password]>[data-password-submit]{margin-top:16px}[data-password-message][data-state=error]{color:#B3261E!important}[data-password-message][data-state=ok]{color:#24704A!important}' +
    'html.eb-dark [data-password-message][data-state=error]{color:#FFB4AB!important}html.eb-dark [data-password-message][data-state=ok]{color:#8FD6B0!important}';
  document.head.append(style);
})();
