(function(){
  'use strict';
  const params=new URLSearchParams(location.search),requested=params.get('ebTarget');
  let target;
  try{target=requested?new URL(requested,location.href):new URL(location.href);}catch(_){document.body.textContent='This Event Box view could not be loaded.';return;}
  const filename=target.pathname.split('/').pop().toLowerCase();
  const allowed=new Set(['admin-booking-details.html','admin-customer-details.html','admin-order-details.html','admin-product-details.html','admin-provider-details.html','admin-service-details.html','admin-subscription-details.html','shopowner-booking-details.html','shopowner-customer-details.html','shopowner-order-details.html','shopowner-product-details.html','shopowner-review-details.html','shopowner-service-details.html','customer-booking-details.html','customer-order-details.html','customer-product-details.html','customer-provider-details.html','admin-add-product.html','admin-add-provider.html','admin-add-service.html','shopowner-add-product.html','shopowner-add-service.html','admin-send-notification.html']);
  if(target.origin!==location.origin||!allowed.has(filename)){document.body.textContent='This Event Box view is unavailable.';return;}
  target.searchParams.delete('ebTarget');target.searchParams.set('ebPopup','1');
  try{history.replaceState({eventboxPopup:true},'',target.pathname+target.search+target.hash);}catch(_){ }
  const source=window.EventBoxPopupTemplates?.[filename];
  Promise.resolve().then(()=>{if(!source)throw Error('page template unavailable');return source;}).then(source=>{
    const parsed=new DOMParser().parseFromString(source,'text/html'),base=parsed.createElement('base');base.href=new URL('./',target).href;parsed.head.prepend(base);
    const themeScript=parsed.createElement('script');themeScript.src='/Share/elora-theme.js?v=midnight-2';parsed.head.insertBefore(themeScript,base.nextSibling);
    const numberScript=parsed.createElement('script');numberScript.src='/Share/elora-number-fields.js?v=1';themeScript.after(numberScript);
    const themeStyle=parsed.createElement('link');themeStyle.rel='stylesheet';themeStyle.href='/Share/elora-dark-theme.css?v=midnight-7';parsed.head.append(themeStyle);

    if(['admin-add-product.html','admin-product-details.html','shopowner-add-product.html'].includes(filename)){
      const ownerImage=parsed.getElementById('productImage');
      if(ownerImage){
        ownerImage.accept='.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';
        const hint=parsed.querySelector('#imageDropzone small');if(hint)hint.textContent='JPG, JPEG, PNG, WebP · Max 10 MB · Optimized to 1600 px';
        for(const label of parsed.querySelectorAll('.ap-label'))if(label.textContent.startsWith('Product Image'))label.textContent='Product Image (optional, up to 10 MB)';
      }
      const uploadCss=parsed.createElement('link');uploadCss.rel='stylesheet';uploadCss.href='/Share/elora-product-images.css?v=1';parsed.head.appendChild(uploadCss);
      const uploads=parsed.createElement('script');uploads.src='/Share/elora-product-images.js?v=1';parsed.head.appendChild(uploads);
      for(const script of parsed.querySelectorAll('script[src]')){
        if(/(?:admin-(?:add-product|product-details)|shopowner-add-product|eventbox-categories|eventbox-core|eventbox-marketplace|eventbox-server-bridge|shopowner-product-repository)\.js/.test(script.getAttribute('src')))script.setAttribute('src',script.getAttribute('src').split('?')[0]+'?v=approved-activities-2');
      }
    }
    if(filename==='shopowner-customer-details.html')for(const script of parsed.querySelectorAll('script[src$="shopowner-customer-details.js"]'))script.setAttribute('src',script.getAttribute('src')+'?v=3');
    const css=parsed.createElement('style');css.textContent='html,body{min-height:100%;overflow-x:hidden!important}body{padding:12px!important}body>.eventbox-popup-loading{display:none!important}body .dashboard-layout{display:block!important;grid-template-columns:minmax(0,1fr)!important;min-height:0!important;height:auto!important}body .dashboard-layout>.sidebar,body .sidebar,body .sidebar-menu,body .sidebar-nav,body nav.sidebar-menu,body aside.sidebar,body>nav,body>.sidebar,body>.sidebar-menu,body>.top-header,body>.topbar,body>.public-head,body>.main-header,body>.navbar,body>header.site-header{display:none!important}body .dashboard-layout>.main-content,body .main-content,main.main-content,main.main,main.content,main,.main-content,.main-container,.content-wrapper{margin:0!important;margin-left:0!important;margin-right:0!important;width:100%!important;min-width:0!important;max-width:none!important;padding:12px!important}';parsed.head.appendChild(css);
    if(['customer-provider-details.html','shopowner-add-service.html','shopowner-service-details.html'].includes(filename))for(const script of parsed.querySelectorAll('script[src]'))if(/(customer-provider-details|eventbox-brand|eventbox-core|shopowner-add-service|shopowner-service-repository|shopowner-shell)\.js/.test(script.getAttribute('src')))script.setAttribute('src',script.getAttribute('src').split('?')[0]+'?v=shop-service-inquiries-2');
    const ownerPopup=parsed.createElement('style');ownerPopup.textContent='html body.shopowner-shell .sidebar{display:none!important;visibility:hidden!important}html body.shopowner-shell>main,html body.shopowner-shell>.dashboard-layout>main{margin:0!important;margin-left:0!important;width:100%!important;padding:12px!important}';parsed.head.appendChild(ownerPopup);
    const routes=parsed.createElement('script');routes.textContent="document.addEventListener('click',function(e){var a=e.target.closest('a[href]');if(!a||a.target==='_blank'||a.hasAttribute('download')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;try{var u=new URL(a.href,document.baseURI);if(window.EventBoxPopup&&window.EventBoxPopup.url(u.href)!==u.href){e.preventDefault();location.href=window.EventBoxPopup.url(u.href);}}catch(_){}} ,true);";parsed.body.appendChild(routes);
    if(filename.startsWith('shopowner-')){parsed.documentElement.classList.add('elora-owner-theme');const palette=parsed.createElement('link');palette.rel='stylesheet';palette.href='/shopOwner/shopowner.css/shopowner-palette.css?v=2';parsed.head.appendChild(palette);}
    document.open();document.write('<!doctype html>'+parsed.documentElement.outerHTML);document.close();
  }).catch(()=>{document.body.innerHTML='<main style="font:16px system-ui;padding:28px"><h1>Could not open this view</h1><p>Reload the page and try again.</p></main>';});
})();
