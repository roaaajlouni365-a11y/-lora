// Canonical customer cart. Package components remain real products for stock and shop fulfillment.
(function () {
  const auth = window.EventBoxAuth;
  const user = auth.customerLoggedIn() ? auth.current() : null;
  if (!user) { auth.requireCustomer('customer-cart.html'); return; }
  const $ = id => document.getElementById(id);
  const container = $('cartItems');
  const lineKey = item => JSON.stringify([String(item.id), item.variantId || null, item.options || {}, item.customization || {}, item.productSourceKey || null]);
  const text = (tag, value, className) => { const element = document.createElement(tag); element.textContent = String(value); if (className) element.className = className; return element; };
  const button = (label, action, item, className) => { const element = text('button', label, className); element.type = 'button'; element.dataset.action = action; element.dataset.line = lineKey(item); return element; };
  function current() {
    if (!auth.customerLoggedIn() || String(auth.current()?.id) !== String(user.id)) { alert('Your account changed. Reload the cart.'); return false; }
    return true;
  }
  function render() {
    if (!current()) return;
    const cart = auth.getCart(user.id);
    container.replaceChildren();
    let count = 0, subtotal = 0;
    const shownPackages = new Set();
    for (const item of cart) {
      const packageId = item.options?.packageId;
      if (packageId && !shownPackages.has(packageId)) {
        shownPackages.add(packageId);
        const heading = document.createElement('div');
        heading.className = 'cart-package-heading';
        heading.append(text('strong', item.options.packageName || 'Ready Package'), text('span', 'Your selected products'));
        container.append(heading);
        count += Number(item.quantity) || 0;
      } else if (!packageId) count += Number(item.quantity) || 0;
      const row = document.createElement('div'); row.className = 'cart-item';
      if (packageId) row.classList.add('cart-package-item');
      const box = document.createElement('div'); box.className = 'cart-item-image';
      if (typeof item.image === 'string') { const image = document.createElement('img'); image.src = item.image; image.alt = item.name || 'Product'; image.style.cssText = 'width:100%;height:100%;object-fit:cover'; box.append(image); }
      const info = document.createElement('div'); info.className = 'cart-item-info';
      info.append(text('h3', item.name || 'Product'));
      if (packageId) info.append(text('small', `${item.options.packagePart || 'Package item'}${item.options.variantName ? ' · ' + item.options.variantName : ''}${item.options.preferredColor ? ' · Preferred color: ' + item.options.preferredColor + ' (request)' : ''}`, 'cart-package-part'));
      info.append(text('div', Number(item.price).toFixed(2) + ' JD', 'cart-item-price'));
      const controls = document.createElement('div'); controls.className = 'cart-quantity';
      controls.append(button('−', 'decrease', item, 'decrease-btn'), text('span', item.quantity), button('+', 'increase', item, 'increase-btn'));
      info.append(controls);
      const actions = document.createElement('div'); actions.className = 'cart-item-actions';
      actions.append(text('strong', (Number(item.price) * Number(item.quantity)).toFixed(2) + ' JD', 'item-total'), button(packageId ? 'Remove package' : 'Remove', 'remove', item, 'remove-btn'));
      row.append(box, info, actions); container.append(row);
      subtotal += (Number(item.price) || 0) * (Number(item.quantity) || 0);
    }
    $('emptyCart').style.display = cart.length ? 'none' : 'block';
    $('cartItemCount').textContent = count + (count === 1 ? ' Item' : ' Items');
    $('checkoutBtn').disabled = !cart.length;
    const delivery = cart.length ? 3 : 0;
    $('subtotal').textContent = subtotal.toFixed(2) + ' JD';
    $('delivery').textContent = delivery.toFixed(2) + ' JD';
    $('total').textContent = (subtotal + delivery).toFixed(2) + ' JD';
  }
  container.addEventListener('click', event => {
    const control = event.target.closest('button[data-action]');
    if (!control || !current()) return;
    const cart = auth.getCart(user.id);
    const indices = cart.flatMap((item, index) => lineKey(item) === control.dataset.line ? [index] : []);
    if (indices.length !== 1) { alert('The cart changed. Refresh before editing this line.'); render(); return; }
    const item = cart[indices[0]];
    const group = item.options?.packageId ? cart.filter(line => line.options?.packageId === item.options.packageId) : [item];
    if (control.dataset.action === 'remove') {
      const remaining = cart.filter(line => !group.includes(line));
      if (auth.saveCart(user.id, remaining)) render();
      return;
    }
    const next = Number(item.quantity) + (control.dataset.action === 'increase' ? 1 : -1);
    if (next < 1) return;
    if (control.dataset.action === 'increase') {
      const proposed = cart.map(line => group.includes(line) ? { ...line, quantity: next } : line);
      for (const line of group) {
        const candidate = proposed[cart.indexOf(line)];
        const result = EventBoxTransactions.validateCartQuantity(candidate, next, proposed);
        if (!result.ok) { alert(result.message); return; }
      }
    }
    group.forEach(line => { line.quantity = next; });
    if (auth.saveCart(user.id, cart)) render();
  });
  $('checkoutBtn').addEventListener('click', () => { if (current() && auth.getCart(user.id).length) location.href = 'customer-checkout.html'; });
  for (const event of ['storage', 'eventbox:data-changed', 'focus']) window.addEventListener(event, render);
  render();
})();
