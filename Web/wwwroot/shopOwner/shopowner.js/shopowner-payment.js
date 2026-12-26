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
  $('selectedPlanName').textContent=plan.name;
  $('selectedPlanDescription').textContent=plan.description||'Your selected subscription plan.';
  const benefits=Array.isArray(plan.benefits)?plan.benefits:[];
  $('planBenefitsCard').hidden=!benefits.length;
  benefits.forEach(benefit=>{const li=document.createElement('li'),icon=document.createElement('i');icon.className='fa-solid fa-check';icon.setAttribute('aria-hidden','true');li.append(icon,document.createTextNode(String(benefit)));$('paymentPlanBenefits').append(li);});
  const payLabel='Pay '+Number(plan.price).toFixed(2)+' '+(plan.currency||'JOD');
  button.textContent=payLabel;

  fetch('/shopOwner/api/payments/subscription-config', { credentials: 'same-origin' })
    .then(r => r.ok ? r.json() : null).then(cfg => {
      if (!cfg) {feedback.textContent='Payment availability could not be verified. Please reload.';return;}
      if (!cfg.cardEnabled) { button.disabled = true; feedback.textContent = 'Card payment is not available yet.'; return; }
      button.disabled=false;
      if (cfg.currency && cfg.currency !== 'JOD') feedback.textContent = 'You will pay on Stripe\'s secure page. Charged in ' + cfg.currency + ': ' + Number(plan.price).toFixed(2) + ' JOD ≈ ' + (Number(plan.price) * Number(cfg.jodRate || 1)).toFixed(2) + ' ' + cfg.currency + '.';
    }).catch(() => {feedback.textContent='Payment availability could not be verified. Please reload.';});

  let busy = false;
  form.addEventListener('submit', async function (event) {
    event.preventDefault(); if (busy) return;
    if (String(auth.current()?.id) !== String(user.id)) { feedback.textContent = 'Your account changed. Reload before paying.'; return; }
    busy = true; button.disabled = true; feedback.textContent = 'Opening the secure payment page...';
    let res;try{res=await window.EventBoxPayments.startSubscriptionCheckout(plan.id);}catch(error){res={ok:false,message:'The secure payment page could not be reached. Please try again.'};}
    if (res.ok && res.url) { sessionStorage.removeItem('eb.pendingShopSubscription.v1'); location.href = res.url; return; }
    feedback.textContent = res.message || 'The payment page could not be opened. Please try again.';
    busy = false; button.disabled = false;
  });
});
