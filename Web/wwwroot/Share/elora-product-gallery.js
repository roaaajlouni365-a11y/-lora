(function(){
 'use strict';
 function sources(product){
  const values=[product.image||product.imageUrl,...(Array.isArray(product.images)?product.images:[]).map(p=>typeof p==='string'?p:p?.url||p?.src)];
  return [...new Set(values.map(value=>{
   if(typeof value!=='string')return '';
   const legacy=value.match(/<img\b[^>]*src\s*=\s*["']([^"']+)["']/i);const raw=legacy?legacy[1]:value;
   if(!/^(https?:|\/|\.\.?\/|data:image\/(?:png|jpeg|webp);base64,)/i.test(raw))return '';
   try{return new URL(raw,location.href).href;}catch(_){return '';}
  }).filter(Boolean))];
 }
 function mount(host,product){
  if(!host)return;
  host.replaceChildren();host.classList.add('el-product-gallery');
  const photos=sources(product),name=product.name||'Product';let index=0;
  if(!photos.length){const empty=document.createElement('p');empty.className='el-gallery-empty';empty.textContent='No product photo uploaded.';host.append(empty);return;}
  const stage=document.createElement('div');stage.className='el-gallery-stage';
  const zoom=document.createElement('button');zoom.type='button';zoom.className='el-gallery-zoom';zoom.setAttribute('aria-label','Enlarge '+name+' photo');
  const image=document.createElement('img');image.alt=name;image.decoding='async';zoom.append(image);stage.append(zoom);host.append(stage);
  const thumbs=document.createElement('div');thumbs.className='el-gallery-thumbnails';thumbs.setAttribute('role','group');thumbs.setAttribute('aria-label','Product photos');
  const status=document.createElement('span');status.className='el-gallery-status';status.setAttribute('aria-live','polite');host.append(status);
  function show(next){index=(next+photos.length)%photos.length;image.src=photos[index];status.textContent='Photo '+(index+1)+' of '+photos.length;thumbs.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));}
  function arrow(target,delta){const button=document.createElement('button');button.type='button';button.className='el-gallery-arrow '+(delta<0?'is-prev':'is-next');button.textContent=delta<0?'‹':'›';button.setAttribute('aria-label',delta<0?'Previous photo':'Next photo');button.onclick=()=>show(index+delta);target.append(button);}
  if(photos.length>1){arrow(stage,-1);arrow(stage,1);photos.forEach((src,i)=>{const button=document.createElement('button');button.type='button';button.setAttribute('aria-label','View photo '+(i+1));button.onclick=()=>show(i);const thumb=document.createElement('img');thumb.src=src;thumb.alt='';thumb.loading='lazy';button.append(thumb);thumbs.append(button);});host.append(thumbs);}
  image.onerror=()=>{status.textContent='This product photo could not be loaded.';};
  zoom.onclick=()=>{
   const dialog=document.createElement('dialog');dialog.className='el-gallery-lightbox';dialog.setAttribute('aria-label',name+' enlarged photo');
   const close=document.createElement('button');close.type='button';close.className='el-gallery-close';close.textContent='×';close.setAttribute('aria-label','Close enlarged photo');close.onclick=()=>dialog.close();
   const large=document.createElement('img');large.src=photos[index];large.alt=name;dialog.append(close,large);
   function step(delta){show(index+delta);large.src=photos[index];}
   if(photos.length>1){for(const delta of [-1,1]){const button=document.createElement('button');button.type='button';button.className='el-gallery-arrow '+(delta<0?'is-prev':'is-next');button.textContent=delta<0?'‹':'›';button.setAttribute('aria-label',delta<0?'Previous photo':'Next photo');button.onclick=()=>step(delta);dialog.append(button);}}
   dialog.onkeydown=event=>{if(photos.length>1&&['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();step(event.key==='ArrowLeft'?-1:1);}};
   dialog.onclick=event=>{if(event.target===dialog)dialog.close();};dialog.onclose=()=>{dialog.remove();zoom.focus();};document.body.append(dialog);dialog.showModal();close.focus();
  };
  show(0);
 }
 window.EloraProductGallery={sources,mount};
})();
