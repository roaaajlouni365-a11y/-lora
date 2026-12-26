// Refund button for card orders that were paid and then cancelled or rejected. The server sends the refund through Stripe.
document.addEventListener('DOMContentLoaded', () => {
  const table = document.getElementById('ordersTableBody');
  if (!table) return;
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby', 'refundTitle');
  dialog.style.cssText = 'margin:auto;padding:24px;border:1px solid #E5D5CE;border-radius:16px;max-width:480px;width:calc(100% - 32px);background:var(--card-bg,#FAF0EB);color:var(--text,#4B0000)';
  dialog.innerHTML = '<h2 id="refundTitle">Refund this payment?</h2><p data-amount></p><p>The full amount goes back to the customer\'s card. This cannot be undone.</p><p role="alert"></p><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><button type="button" data-send>Send refund</button><button type="button" data-close>Keep payment</button></div>';
  for (const b of dialog.querySelectorAll('button')) b.style.cssText = 'padding:10px 18px;border-radius:10px;border:1px solid #700B12;font:inherit;font-weight:600;cursor:pointer;' + (b.hasAttribute('data-send') ? 'background:#700B12;color:#fff' : 'background:transparent;color:inherit');
  for (const p of dialog.querySelectorAll('p')) p.style.margin = '10px 0 0';
  document.body.append(dialog);
  const send = dialog.querySelector('[data-send]'), message = dialog.querySelector('[role=alert]');
  let orderId;
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  function decorate() {
    const orders = window.EventBoxMarketplace?.orders() || [];
    for (const row of table.querySelectorAll('tr')) {
      if (row.querySelector('[data-refund]')) continue;
      const id = row.querySelector('.status-btn')?.dataset.id, order = orders.find(o => String(o.id) === id);
      if (order?.paymentMethod !== 'Card' || order.paymentStatus !== 'Paid' || !['Cancelled', 'Rejected'].includes(order.status)) continue;
      const button = document.createElement('button');
      button.type = 'button'; button.dataset.refund = id; button.className = 'action-btn'; button.title = 'Refund payment';
      button.setAttribute('aria-label', 'Refund payment');
      button.innerHTML = '<i class="fa-solid fa-rotate-left" aria-hidden="true"></i>';
      button.onclick = () => {
        orderId = id; message.textContent = ''; send.disabled = false;
        dialog.querySelector('[data-amount]').textContent = `${order.orderNumber} · ${Number(order.total).toFixed(2)} JOD`;
        dialog.showModal();
      };
      row.querySelector('.actions')?.append(button);
    }
  }
  new MutationObserver(decorate).observe(table, { childList: true });
  decorate();
  send.onclick = async () => {
    send.disabled = true;
    const cookie = document.cookie.split('; ').find(c => c.startsWith('XSRF-TOKEN-Admin='));
    try {
      const response = await fetch('/Admin/api/orders/' + encodeURIComponent(orderId) + '/refund', { method: 'POST', credentials: 'same-origin', headers: { 'X-XSRF-TOKEN': cookie ? decodeURIComponent(cookie.slice(cookie.indexOf('=') + 1)) : '' } });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw Error(result.message || 'The refund could not be sent. Please try again.');
      location.reload();
    } catch (error) { message.textContent = error.message; send.disabled = false; }
  };
});
