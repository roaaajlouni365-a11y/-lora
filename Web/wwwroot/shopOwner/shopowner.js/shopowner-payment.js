/* Élora Shop Owner - pay for the selected subscription plan by card on Stripe's secure page.
   The plan, price and activation are decided on the server; nothing is activated until Stripe confirms. */
document.addEventListener('DOMContentLoaded', function () {
  const auth = EventBoxAuth, user = auth.requireRole('ShopOwner'); if (!user) return;
  const $ = id => document.getElementById(id), form = $('paymentForm'), button = $('payBtn'), feedback = $('paymentFeedback');
  let selection; try { selection = JSON.parse(sessionStorage.getItem('eb.pendingShopSubscription.v1')); } catch (_) {}
  const plans = auth.plans(), plan = Array.isArray(plans) ? plans.find(p => String(p.id) === String(selection?.planId) && p.status === 'Active') : null;

  // The old simulated payment controls are not used any more.
  ['demoMethod', 'demoOutcome'].forEach(id => { const el = $(id); if (!el) return; el.required = false; el.disabled = true; const wrap = el.closest('.form-group, .field, label') || el; wrap.hidden = true; });

  if (!plan || String(selection?.ownerId) !== String(user.id)) { feedback.textContent = 'Select an active plan from Subscription first.'; button.disabled = true; return; }
  $('paymentPlanName').textContent = plan.name;
  $('paymentPlanAmount').textContent = Number(plan.price).toFixed(2) + ' ' + (plan.currency || 'JOD');
  $('paymentPlanDuration').textContent = plan.durationDays + ' days';
  button.textContent = 'Pay by card';

  window.EventBoxPayments?.config && fetch('/shopOwner/api/payments/subscription-config', { credentials: 'same-origin' })
    .then(r => r.ok ? r.json() : null).then(cfg => {
      if (!cfg) return;
      if (!cfg.cardEnabled) { button.disabled = true; feedback.textContent = 'Card payment is not available yet.'; return; }
      if (cfg.currency && cfg.currency !== 'JOD') feedback.textContent = 'You will pay on Stripe\'s secure page. Charged in ' + cfg.currency + ': ' + Number(plan.price).toFixed(2) + ' JD ≈ ' + (Number(plan.price) * Number(cfg.jodRate || 1)).toFixed(2) + ' ' + cfg.currency + '.';
    }).catch(() => {});

  let busy = false;
  form.addEventListener('submit', async function (event) {
    event.preventDefault(); if (busy) return;
    if (String(auth.current()?.id) !== String(user.id)) { feedback.textContent = 'Your account changed. Reload before paying.'; return; }
    busy = true; button.disabled = true; feedback.textContent = 'Opening the secure payment page...';
    const res = await window.EventBoxPayments.startSubscriptionCheckout(plan.id);
    if (res.ok && res.url) { sessionStorage.removeItem('eb.pendingShopSubscription.v1'); location.href = res.url; return; }
    feedback.textContent = res.message || 'The payment page could not be opened. Please try again.';
    busy = false; button.disabled = false;
  });
});
