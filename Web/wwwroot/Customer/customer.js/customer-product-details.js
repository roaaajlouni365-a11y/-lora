// Event Box: shared demo product catalogue (frontend only).
document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const id = params.get("id") || "1";
  const read = (key) => { try { const a = JSON.parse(localStorage.getItem(key)); return Array.isArray(a) ? a : []; } catch { return []; } };
  const catalogue = EventBoxMarketplace.products();
  const product = [...catalogue].reverse().find(p => String(p.id ?? p.productId) === id);
  if (!product || product.archived===true || product.archivedAt || product.deletedAt || ['Archived','Deleted','Hidden','Inactive','Rejected','Draft','Pending'].includes(product.status)) {
    $("productName").textContent = "Product not found";
    $("addToCartBtn").disabled = true;
    return;
  }
  const category = product.category || product.categoryName || "Gifts";
  const images = {Gifts:"gifts",Cakes:"cakes",Flowers:"flowers",Venues:"venues",Photography:"photography",Events:"events"};
  const image = product.image || product.imageUrl || `../../Share/${images[category]||"gifts"}.png`;
  const name = product.name || product.productName || "Product";
  const price = Number(product.price ?? product.productPrice ?? 0);
  $("productName").textContent = name;
  $("productCategory").textContent = category;
  $("productDescription").textContent = product.description || "Available at Event Box.";
  $("productPrice").textContent = price.toFixed(2) + " JD";
  const holder = $("productImage");
  holder.textContent = "";
  const img = document.createElement("img");
  img.src = image;
  img.alt = name;
  img.style.cssText = "width:100%;height:100%;object-fit:cover;border-radius:inherit";
  img.onerror = () => { img.onerror = null; img.src = `../../Share/${images[category]||"gifts"}.png`; };
  holder.appendChild(img);
  // Availability uses the same rule as the cart (EventBoxTransactions.addToCart / server CartSync):
  // visible in the catalogue, not marked unavailable, and stockQuantity > 0.
  const stockOf = p => { const n = Number(p.stockQuantity ?? p.stock ?? (typeof p.inventory === "number" ? p.inventory : 0)); return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0; };
  const stockLeft = stockOf(product);
  const visible = typeof EventBoxMarketplace.catalogueVisible === "function" ? EventBoxMarketplace.catalogueVisible(product) : true;
  const available = visible && product.availability !== false && stockLeft > 0;
  // Out of stock is the more useful reason when stock is 0 (the server also marks it unavailable then).
  const statusText = !visible ? "Unavailable" : stockLeft <= 0 ? "Out of Stock" : product.availability === false ? "Unavailable" : stockLeft <= 5 ? `In Stock · only ${stockLeft} left` : "In Stock";
  const metaValue = label => [...document.querySelectorAll(".product-meta > div")].find(row => row.querySelector("span")?.textContent.trim() === label)?.querySelector("strong");
  const availabilityEl = metaValue("Availability");
  if (availabilityEl) {
    availabilityEl.textContent = statusText;
    availabilityEl.classList.add(available ? "is-in-stock" : "is-out-of-stock");
  }
  const providerEl = metaValue("Provider");
  if (providerEl) providerEl.textContent = product.providerName || product.shopName || product.storeName || EventBoxMarketplace.ownerFor?.(product)?.businessName || "Shop";
  // Message the shop that sells this product (customer <-> shop chat).
  { const owner = EventBoxMarketplace.ownerFor?.(product); const shopId = product.shopOwnerId || owner?.id;
    if (providerEl && shopId && window.EventBoxShopChat) { const b = document.createElement("button"); b.type = "button"; b.className = "eb-message-shop"; b.textContent = "Message shop";
      b.style.cssText = "margin-left:10px;padding:4px 12px;border-radius:999px;border:1px solid #700B12;background:#fff;color:#700B12;font:inherit;font-size:13px;font-weight:600;cursor:pointer";
      b.addEventListener("click", () => EventBoxShopChat.open({ shopId, shopName: providerEl.textContent }));
      providerEl.insertAdjacentElement("afterend", b); } }
  // The template's star rating is placeholder text; the real verified reviews are listed further down.
  { const fake = document.querySelector(".product-info > .rating"); if (fake) { fake.hidden = true; fake.style.display = "none"; } }
  const feedback = document.createElement("p");
  feedback.id = "cartFeedback";
  feedback.className = "cart-feedback";
  feedback.setAttribute("role", "status");
  feedback.setAttribute("aria-live", "polite");
  $("addToCartBtn").closest(".product-actions")?.after(feedback);
  const say = (text, kind) => { feedback.textContent = text; feedback.dataset.kind = kind || ""; };
  if (!available) {
    $("addToCartBtn").disabled = true;
    $("addToCartBtn").textContent = statusText;
    $("addToCartBtn").setAttribute("aria-disabled", "true");
    $("increaseQuantity").disabled = $("decreaseQuantity").disabled = true;
  }
  let quantity = 1;
  $("increaseQuantity").addEventListener("click", () => {
    if (quantity >= stockLeft) { say(`Only ${stockLeft} ${stockLeft === 1 ? "unit is" : "units are"} available.`, "error"); return; }
    quantity++; $("quantity").textContent = quantity; say("");
  });
  $("decreaseQuantity").addEventListener("click", () => { quantity = Math.max(1,quantity-1); $("quantity").textContent = quantity; say(""); });
  let variantSelect=null;
  if(Array.isArray(product.variants)&&product.variants.length){
    const field=document.createElement('div'),label=document.createElement('label');variantSelect=document.createElement('select');field.className='form-group';label.textContent='Product option';label.htmlFor='productVariant';variantSelect.id='productVariant';const blank=document.createElement('option');blank.value='';blank.textContent='Select an option';variantSelect.appendChild(blank);
    for(const variant of product.variants){const option=document.createElement('option');option.value=String(variant.id);option.textContent=variant.name||variant.label||String(variant.id);option.disabled=variant.available===false||Number(variant.stockQuantity??variant.stock)<=0;variantSelect.appendChild(option);}field.append(label,variantSelect);$('addToCartBtn').parentNode.insertBefore(field,$('addToCartBtn'));
  }
  const item = () => {const variant=variantSelect?product.variants.find(v=>String(v.id)===variantSelect.value):null;return {id:product.id??product.productId,productSourceKey:product.__source,name,category,price:Number(variant?.price??price),image,quantity,variantId:variant?.id||null,options:variant?{variantId:variant.id,label:variant.name||variant.label||String(variant.id)}:{},providerName:product.providerName||product.shopName||'Shop Owner'};};

  const heart=document.getElementById('productWishlistBtn');
  const refreshHeart=()=>{const u=EventBoxAuth.current();const saved=u&&EventBoxAuth.getWishlist(u.id).some(x=>String(x.id)===String(item().id));heart.classList.toggle('active',!!saved);heart.setAttribute('aria-pressed',String(!!saved));heart.textContent=saved?'♥':'♡';};
  function act(kind,value){if(!EventBoxAuth.customerLoggedIn()){EventBoxAuth.write('eb.pendingShopping',{kind,item:value,returnUrl:((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname)+location.search});location.href='customer-login.html';return;}const u=EventBoxAuth.current();if(kind==='cart'){if(!available){say('This product is not available right now.','error');return;}const button=$('addToCartBtn');button.disabled=true;const result=EventBoxTransactions.addToCart(value);button.disabled=false;say(result.ok?'Added to cart.':(result.message||'This product could not be added to your cart.'),result.ok?'success':'error');}else{let list=EventBoxAuth.getWishlist(u.id);if(list.some(x=>String(x.id)===String(value.id)))list=list.filter(x=>String(x.id)!==String(value.id));else list.push(value);EventBoxAuth.saveWishlist(u.id,list);refreshHeart();}}
  $('addToCartBtn').addEventListener('click',function(event){
    event.preventDefault();
    if (!window.EventBoxAuth || !EventBoxAuth.customerLoggedIn()) {
      if(window.EventBoxAuth) EventBoxAuth.write('eb.pendingShopping',{kind:'cart',item:item(),returnUrl:((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname)+location.search});
      location.assign('customer-login.html');
      return;
    }
    act('cart',item());
  });
  heart.addEventListener('click',()=>act('wishlist',item()));refreshHeart();
  initProductReviews(product);
});

function initProductReviews(product) {
  const host = document.querySelector('.product-page');
  if (!host) return;
  const auth = window.EventBoxAuth;
  const productId = String(product.id ?? product.productId);
  const source = product.__source || '';
  const read = key => { try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; } catch (_) { return []; } };
  const sameProduct = item => String(item.productId ?? item.id ?? '') === productId && (!item.productSourceKey || !source || item.productSourceKey === source);
  const customer = () => auth.customerLoggedIn() ? auth.current() : null;
  const deliveredOrders = () => {
    const user = customer();
    if (!user) return [];
    return (window.EventBoxMarketplace?.orders() || []).filter(order => {
      if (String(order.customerId) !== String(user.id)) return false;
      return (order.items || []).some(item => {
        if (!sameProduct(item)) return false;
        const ownerId = item.shopOwnerId || window.EventBoxMarketplace?.ownerFor(item)?.id;
        const status = ownerId && order.fulfillments?.[ownerId]?.status || order.status;
        return ['Delivered', 'Completed'].includes(status);
      });
    });
  };
  const section = document.createElement('section');
  section.className = 'product-reviews';
  section.innerHTML = '<div class="product-reviews-head"><div><span class="product-reviews-eyebrow">CUSTOMER EXPERIENCES</span><h2>Reviews from buyers</h2><p id="productReviewSummary"></p></div></div><div id="productReviewList" class="product-review-list"></div><div id="productReviewAction" class="product-review-action"></div>';
  host.append(section);
  const summary = section.querySelector('#productReviewSummary');
  const list = section.querySelector('#productReviewList');
  const action = section.querySelector('#productReviewAction');
  function render() {
    const all = read('reviews');
    const savedOrders = read('eb.orders');
    const visible = all.filter(review => {
      if (review.isDemo || String(review.type || review.targetType) !== 'Product' || String(review.productId ?? review.targetId ?? '') !== productId || !['Published', 'Approved'].includes(String(review.status || 'Published'))) return false;
      const order = savedOrders.find(row => String(row.id) === String(review.orderId) && String(row.customerId) === String(review.customerId));
      const item = order?.items?.find(sameProduct);
      if (!item) return false;
      const ownerId = item.shopOwnerId || window.EventBoxMarketplace?.ownerFor(item)?.id;
      return ['Delivered', 'Completed'].includes(ownerId && order.fulfillments?.[ownerId]?.status || order.status);
    }).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    const average = visible.length ? visible.reduce((sum, review) => sum + Number(review.rating || 0), 0) / visible.length : 0;
    summary.textContent = visible.length ? `${average.toFixed(1)} / 5 · ${visible.length} verified ${visible.length === 1 ? 'review' : 'reviews'}` : 'No buyer reviews yet.';
    list.replaceChildren();
    visible.forEach(review => {
      const card = document.createElement('article'); card.className = 'product-review-card';
      const top = document.createElement('div'); top.className = 'product-review-top';
      const author = document.createElement('strong'); author.textContent = review.customerName || 'EventBox customer';
      const stars = document.createElement('span'); stars.className = 'product-review-stars'; const score = Math.max(0, Math.min(5, Math.floor(Number(review.rating) || 0))); stars.textContent = '★'.repeat(score) + '☆'.repeat(5 - score);
      const comment = document.createElement('p'); comment.textContent = review.comment || '';
      const date = document.createElement('small'); const parsed = new Date(review.createdAt); date.textContent = Number.isNaN(parsed.getTime()) ? 'Verified purchase' : `Verified purchase · ${parsed.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`;
      top.append(author, stars); card.append(top, comment, date);
      if (review.providerReply) { const reply = document.createElement('p'); reply.className = 'product-review-reply'; reply.textContent = `Shop reply: ${review.providerReply}`; card.append(reply); }
      list.append(card);
    });
    action.replaceChildren();
    const user = customer();
    if (!user) { const message = document.createElement('p'); message.textContent = 'Sign in to review a product after it has been delivered to you.'; action.append(message); return; }
    const orders = deliveredOrders();
    const eligible = orders.find(order => !all.some(review => !review.isDemo && String(review.customerId) === String(user.id) && String(review.orderId) === String(order.id) && String(review.productId ?? review.targetId) === productId));
    if (!eligible) { const message = document.createElement('p'); message.textContent = orders.length ? 'You have already reviewed your delivered purchase.' : 'You can leave feedback after this product has been delivered to you.'; action.append(message); return; }
    const form = document.createElement('form'); form.className = 'product-review-form';
    form.innerHTML = '<h3>Review your purchase</h3><label>Rating <select name="rating" required><option value="">Choose a rating</option><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select></label><label>Your feedback <textarea name="comment" required minlength="5" maxlength="1000" rows="3" placeholder="How was the product you received?"></textarea></label><button type="submit">Submit review</button><p class="product-review-feedback" role="status"></p>';
    form.addEventListener('submit', event => {
      event.preventDefault();
      const current = customer();
      const freshOrder = deliveredOrders().find(order => String(order.id) === String(eligible.id));
      const reviews = read('reviews');
      const duplicate = reviews.some(review => !review.isDemo && String(review.customerId) === String(current?.id) && String(review.orderId) === String(eligible.id) && String(review.productId ?? review.targetId) === productId);
      const rating = Number(form.elements.rating.value);
      const comment = form.elements.comment.value.trim();
      const feedback = form.querySelector('.product-review-feedback');
      if (!current || !freshOrder || duplicate) { feedback.textContent = 'This purchase is no longer eligible for a review. Please reload.'; return; }
      if (!Number.isInteger(rating) || rating < 1 || rating > 5 || comment.length < 5 || comment.length > 1000) { feedback.textContent = 'Choose a rating and write at least five characters.'; return; }
      reviews.push({ id: auth.id('rev'), customerId: current.id, customerEmail: current.email || '', customerName: current.name || 'EventBox customer', type: 'Product', targetType: 'Product', targetId: productId, targetName: product.name || product.productName || 'Product', productId, productSourceKey: source, orderId: freshOrder.id, providerId: product.providerId || product.shopOwnerId || null, providerName: product.providerName || '', rating, comment, status: 'Pending', createdAt: new Date().toISOString(), updatedAt: null });
      try { localStorage.setItem('reviews', JSON.stringify(reviews)); render(); const note = document.createElement('p'); note.className = 'product-review-feedback'; note.textContent = 'Thank you. Your review was submitted for approval.'; action.append(note); }
      catch (_) { feedback.textContent = 'Your review could not be saved. Please try again.'; }
    });
    action.append(form);
  }
  window.addEventListener('storage', event => { if (!event.key || event.key === 'reviews' || event.key === 'eb.orders') render(); });
  render();
}

