/* Invite the signed-in buyer to review a delivered purchase once. */
function initializeDeliveryReview() {
  if (document.querySelector('.delivery-review-dialog')) return;
  const auth = window.EventBoxAuth, marketplace = window.EventBoxMarketplace;
  if (!auth || !marketplace) return;
  const read = key => { const value = auth.read(key, []); return Array.isArray(value) ? value : []; };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let active = null, rating = 0;
  const dialog = document.createElement('dialog'); dialog.className = 'delivery-review-dialog';
  dialog.setAttribute('aria-labelledby', 'deliveryReviewTitle'); document.body.append(dialog);
  function candidates(manual = false) {
    const user = auth.current(); if (user?.role !== 'Customer') return [];
    const reviews = read('reviews'), prompts = read('deliveryReviewPrompts');
    return marketplace.orders().filter(order => String(order.customerId || order.customer?.id) === String(user.id)).flatMap(order => (order.items || []).filter(item => {
      const owner = marketplace.ownerFor(item), providerId = owner?.id || item.shopOwnerId || item.providerId;
      const status = order.fulfillments?.[providerId]?.status || order.status;
      const productId = item.productId || item.id;
      return productId && ['Delivered', 'Completed'].includes(status) && !reviews.some(r => String(r.customerId) === String(user.id) && String(r.orderId) === String(order.id) && String(r.productId || r.targetId) === String(productId)) && (manual || !prompts.some(p => p.id === `${user.id}:${order.id}:${productId}`));
    }).map(item => ({ order, item, user, productId: item.productId || item.id })));
  }
  function dismiss() {
    if (active) { const rows = read('deliveryReviewPrompts'); rows.push({id:`${active.user.id}:${active.order.id}:${active.productId}`, dismissedAt:auth.now()}); auth.write('deliveryReviewPrompts', rows); }
    dialog.close(); active = null;
  }
  function show(orderId, manual = false) {
    if (dialog.open) return;
    active = candidates(manual).find(candidate => !orderId || String(candidate.order.id) === String(orderId)); if (!active) return;
    rating = 0;
    dialog.innerHTML = `<button class="delivery-close" type="button" aria-label="Close">×</button><div class="delivery-icon"><i class="fa-solid fa-box-open" aria-hidden="true"></i><span>✓</span></div><h2 id="deliveryReviewTitle">Your order has arrived!</h2><p class="delivery-subtitle">We hope it made your day a little brighter.</p><div class="delivery-order"><i class="fa-solid fa-gift" aria-hidden="true"></i><div><strong>${esc(active.order.orderNumber || active.order.id)}</strong><small>${esc(active.item.name || 'Your purchase')}</small></div><span>✓ Delivered</span></div><form><h3>How was your experience?</h3><div class="delivery-stars" role="group" aria-label="Rating">${[1,2,3,4,5].map(n => `<button type="button" data-rating="${n}" aria-label="${n} stars" aria-pressed="false">☆</button>`).join('')}</div><textarea name="comment" maxlength="1000" placeholder="Tell us about your order… (optional)" aria-label="Your review"></textarea><p class="delivery-feedback" role="status"></p><button type="submit" class="delivery-submit"><i class="fa-regular fa-paper-plane" aria-hidden="true"></i> Submit Review</button><button type="button" class="delivery-later">Maybe later</button></form><footer>Your review helps others choose with confidence.</footer>`;
    // Account pages use tall iframes. Center the modal in the visible part of
    // that frame, rather than halfway down its entire document.
    try {
      if (window.frameElement && window.parent !== window) {
        const bounds = window.frameElement.getBoundingClientRect();
        const visibleTop = Math.max(0, -bounds.top);
        const visibleBottom = Math.min(window.innerHeight, window.parent.innerHeight - bounds.top);
        const available = Math.max(180, visibleBottom - visibleTop);
        dialog.style.inset = 'auto 0 auto';
        dialog.style.top = `${visibleTop + available / 2}px`;
        dialog.style.transform = 'translateY(-50%)';
        dialog.style.margin = '0 auto';
        dialog.style.maxHeight = `${Math.max(160, available - 24)}px`;
      }
    } catch (_) { }
    dialog.showModal();
  }
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  dialog.addEventListener('click', event => {
    if (event.target.closest('.delivery-close, .delivery-later')) { dismiss(); return; }
    const button = event.target.closest('[data-rating]'); if (!button) return;
    rating = Number(button.dataset.rating);
    dialog.querySelectorAll('[data-rating]').forEach(star => { const selected = Number(star.dataset.rating) <= rating; star.textContent = selected ? '★' : '☆'; star.setAttribute('aria-pressed', String(selected)); });
  });
  dialog.addEventListener('submit', event => {
    event.preventDefault(); const feedback = dialog.querySelector('.delivery-feedback');
    if (!rating) { feedback.textContent = 'Please choose a rating.'; return; }
    const fresh = candidates(true).find(c => c.order.id === active?.order.id && String(c.productId) === String(active?.productId));
    if (!fresh || auth.current()?.id !== active.user.id) { feedback.textContent = 'This purchase is no longer available for review. Reload the page.'; return; }
    const {user, order, item, productId} = fresh, reviews = read('reviews'), owner = marketplace.ownerFor(item);
    reviews.push({id:auth.id('rev'), customerId:user.id, customerName:user.name, customerEmail:user.email, type:'Product', targetType:'Product', targetId:productId, productId, targetName:item.name || 'Product', orderId:order.id, providerId:owner?.id || item.shopOwnerId || item.providerId, providerName:owner?.businessName || item.providerName || '', rating, comment:dialog.querySelector('textarea').value.trim(), status:'Pending', createdAt:auth.now()});
    if (!auth.write('reviews', reviews)) { feedback.textContent = 'Could not save your review. Please try again.'; return; }
    auth.broadcast?.('reviews'); dialog.querySelector('form').innerHTML = '<p class="delivery-thanks" role="status">Thank you! Your review was submitted for approval.</p><button type="button" class="delivery-later">Done</button>';
  });
  const trackingButton = document.getElementById('orderFeedbackButton');
  function refreshButton() {
    if (!trackingButton) return;
    const id = new URLSearchParams(location.search).get('id');
    const eligible = candidates(true).some(candidate => String(candidate.order.id) === String(id));
    const user = auth.current();
    const reviewed = read('reviews').some(review => String(review.customerId) === String(user?.id) && String(review.orderId) === String(id));
    trackingButton.disabled = !eligible;
    trackingButton.textContent = eligible ? '★ Leave Feedback' : reviewed ? '✓ Feedback submitted' : 'Feedback available after delivery';
  }
  trackingButton?.addEventListener('click', () => show(new URLSearchParams(location.search).get('id'), true));
  const refresh = () => { refreshButton(); if (!trackingButton && window.top === window) show(); };
  window.addEventListener('elora:orders-page', refresh);
  window.addEventListener('focus', refresh);
  window.addEventListener('storage', refresh);
  window.addEventListener('eventbox:data-changed', refresh);
  dialog.addEventListener('close', refreshButton);
  refresh();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializeDeliveryReview);
else initializeDeliveryReview();
