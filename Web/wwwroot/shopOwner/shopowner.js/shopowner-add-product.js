document.addEventListener('DOMContentLoaded',function(){
if(window.EventBoxCategories)window.EventBoxCategories.migrateProductRecords();
const productForm=document.getElementById('productForm');
const productName=document.getElementById('productName');
const productCategory=document.getElementById('productCategory');
const productPrice=document.getElementById('productPrice');
const productStock=document.getElementById('productStock');
const productImage=document.getElementById('productImage');
const productDescription=document.getElementById('productDescription');
const imagePreview=document.getElementById('imagePreview');
const previewImageLarge=document.getElementById('previewImageLarge');
const previewCategory=document.getElementById('previewCategory');
const previewName=document.getElementById('previewName');
const previewDescription=document.getElementById('previewDescription');
const previewPrice=document.getElementById('previewPrice');
const productOccasions=document.getElementById('productOccasions');
const chosenOccasions=()=>productOccasions?[...productOccasions.selectedOptions].map(option=>option.value):[];
const pageTitle=document.getElementById('pageTitle');
const saveProductBtn=document.getElementById('saveProductBtn');
const logoutBtn=document.getElementById('logoutBtn');
const repo=window.EventBoxShopProducts;
function inlineMessage(message){
    let node=document.getElementById('productFormFeedback');
    if(!node){node=document.createElement('p');node.id='productFormFeedback';node.className='elora-image-feedback is-error';node.setAttribute('role','status');productForm.prepend(node);}
    node.textContent=message;node.hidden=!message;
}
let ownerId;
try{ownerId=repo.account().id;}catch(error){inlineMessage(error.message);saveProductBtn.disabled=true;return;}
const approvedCategories=repo.allowedCategories(ownerId);
window.EventBoxCategories.populateSelect(productCategory,false,approvedCategories);
if(approvedCategories.length===1){productCategory.value=approvedCategories[0];productCategory.disabled=true;}
if(!approvedCategories.length){inlineMessage('No product categories are approved for this shop. Contact support for review.');saveProductBtn.disabled=true;return;}
let initialFields=null;
let imageChanged=false;
let imageLoading=false;
let saving=false;
const urlParams=new URLSearchParams(window.location.search);
const editProductId=urlParams.get('id');
let editingProduct=null;
let selectedImage='🎁';
let productPhotos=[];
if(editProductId){
    try{editingProduct=repo.get(editProductId,ownerId);}
    catch(error){inlineMessage(error.message);saveProductBtn.disabled=true;return;}
}

function displayPreviewImage(value){
    const raw=typeof value==='string'?value:'';
    const legacy=raw.match(/<img\b[^>]*src\s*=\s*["']([^"']+)["']/i);
    const src=legacy?legacy[1]:raw;
    [imagePreview,previewImageLarge].filter(Boolean).forEach(target=>{
        target.replaceChildren();
        if(legacy||/^(?:https?:|data:image\/|blob:|\.?\.?\/)|\.(png|jpe?g|gif|webp|svg)(?:[?#]|$)/i.test(src)){
            const image=document.createElement('img');image.src=src;image.alt='Product preview';target.appendChild(image);
        }else if(!raw||raw==='🎁'){target.innerHTML='<i class="fa-solid fa-gift" aria-hidden="true"></i>';}else target.textContent=raw;
    });
}
function updatePreview(){
    previewName.textContent=productName.value.trim()||'Product Name';
    previewCategory.textContent=productCategory.value||'Category';
    previewDescription.textContent=productDescription.value.trim()||'Product description will appear here...';
    previewPrice.textContent=(Number(productPrice.value)||0).toFixed(2)+' JOD';
    displayPreviewImage(selectedImage);
}

const productTabs=Array.from(document.querySelectorAll('[data-product-tab]'));
const productPanels=Array.from(document.querySelectorAll('[data-product-panel]'));
function activateProductTab(name,focus=false){
    productTabs.forEach(tab=>{
        const active=tab.dataset.productTab===name;
        tab.classList.toggle('is-active',active);
        tab.setAttribute('aria-selected',String(active));
        tab.tabIndex=active?0:-1;
        if(active&&focus)tab.focus();
    });
    productPanels.forEach(panel=>{
        const active=panel.dataset.productPanel===name;
        panel.hidden=!active;
        panel.classList.toggle('is-active',active);
    });
}
productTabs.forEach((tab,index)=>{
    tab.addEventListener('click',()=>activateProductTab(tab.dataset.productTab));
    tab.addEventListener('keydown',event=>{
        if(!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;
        event.preventDefault();
        const next=event.key==='Home'?0:event.key==='End'?productTabs.length-1:
            (index+(event.key==='ArrowRight'?1:-1)+productTabs.length)%productTabs.length;
        activateProductTab(productTabs[next].dataset.productTab,true);
    });
});
activateProductTab('details');

if(editingProduct){
    pageTitle.textContent='Edit Product';
    saveProductBtn.querySelector('span').textContent='Update Product';
    productName.value=editingProduct.name??editingProduct.productName??'';
    const existingCategory=editingProduct.category??editingProduct.categoryName??'Gifts';
    if(!Array.from(productCategory.options).some(option=>option.value===String(existingCategory))){const legacyOption=new Option(existingCategory,existingCategory);legacyOption.disabled=true;productCategory.add(legacyOption);productCategory.disabled=true;}
    productCategory.value=editingProduct.category??editingProduct.categoryName??'Gifts';
    productPrice.value=editingProduct.price??editingProduct.productPrice??'';
    productStock.value=repo.stock(editingProduct)??'';
    productDescription.value=editingProduct.description||'';
    if(productOccasions)for(const option of productOccasions.options)option.selected=(editingProduct.occasions||[]).includes(option.value);
    selectedImage=editingProduct.image??editingProduct.imageUrl??'🎁';
    productPhotos=[...new Set([selectedImage,...(editingProduct.images||[]).map(photo=>typeof photo==='string'?photo:photo?.url||photo?.src)].filter(photo=>photo&&photo!=='🎁'))];
    updatePreview();
}

// One button per occasion instead of a Ctrl+click list. The list stays hidden and keeps the values.
if(productOccasions){
    const choices=document.createElement('div');choices.className='ap-occasions';choices.setAttribute('role','group');
    choices.setAttribute('aria-labelledby','productOccasionsLabel');choices.setAttribute('aria-describedby','productOccasionsHelp');
    for(const option of productOccasions.options){
        const choice=document.createElement('label');choice.className='ap-occasion';
        const box=document.createElement('input');box.type='checkbox';box.checked=option.selected;
        box.addEventListener('change',()=>{option.selected=box.checked;});
        const text=document.createElement('span');text.textContent=option.textContent;
        choice.append(box,text);choices.append(choice);
    }
    productOccasions.hidden=true;productOccasions.style.setProperty('display','none','important');productOccasions.after(choices);
}

productImage.multiple=true;
const gallery=document.createElement('div');gallery.className='owner-product-gallery';gallery.setAttribute('aria-label','Product photos');productImage.after(gallery);
const galleryHelp=document.createElement('p');galleryHelp.className='owner-gallery-help';galleryHelp.textContent='Up to 6 photos · First photo is the main image · Drag photos to reorder, or use the arrow buttons.';gallery.before(galleryHelp);
const dropzone=document.getElementById('imageDropzone');
const dropDescription=dropzone?.querySelector('span');if(dropDescription)dropDescription.textContent='Drag and drop photos here, or click to browse (up to 6).';
function changedPhotos(){imageChanged=true;selectedImage=productPhotos[0]||'🎁';renderGallery();updatePreview();}
function movePhoto(from,to){if(imageLoading||from===to||to<0||to>=productPhotos.length)return;const [photo]=productPhotos.splice(from,1);productPhotos.splice(to,0,photo);changedPhotos();}
function renderGallery(){
 gallery.replaceChildren();
 productPhotos.forEach((photo,index)=>{
  const tile=document.createElement('div');tile.className='owner-gallery-photo';tile.draggable=!imageLoading;tile.dataset.index=index;
  const image=document.createElement('img');const legacy=photo.match(/<img\b[^>]*src\s*=\s*["']([^"']+)["']/i);image.src=legacy?legacy[1]:photo;image.alt='Product photo '+(index+1);tile.append(image);
  const actions=document.createElement('div');actions.className='owner-gallery-actions';
  function action(label,title,handler,disabled=false){const button=document.createElement('button');button.type='button';button.textContent=label;button.setAttribute('aria-label',title);button.title=title;button.disabled=imageLoading||disabled;button.onclick=handler;actions.append(button);}
  action(index===0?'★ Main':'Set main','Use photo '+(index+1)+' as main image',()=>movePhoto(index,0),index===0);
  action('←','Move photo '+(index+1)+' earlier',()=>movePhoto(index,index-1),index===0);
  action('→','Move photo '+(index+1)+' later',()=>movePhoto(index,index+1),index===productPhotos.length-1);
  action('×','Remove photo '+(index+1),()=>{productPhotos.splice(index,1);changedPhotos();});tile.append(actions);
  tile.addEventListener('dragstart',event=>{event.dataTransfer.setData('application/x-elora-photo',String(index));event.dataTransfer.effectAllowed='move';});
  tile.addEventListener('dragover',event=>{if([...event.dataTransfer.types].includes('application/x-elora-photo'))event.preventDefault();});
  tile.addEventListener('drop',event=>{event.preventDefault();const value=event.dataTransfer.getData('application/x-elora-photo');if(value!==''&&Number.isInteger(Number(value)))movePhoto(Number(value),index);});
  gallery.append(tile);
 });
 galleryHelp.textContent=productPhotos.length+' / 6 photos · First photo is the main image. Drag to reorder or use the arrow buttons.';
}
renderGallery();

productName.addEventListener('input',updatePreview);
productCategory.addEventListener('change',updatePreview);
productPrice.addEventListener('input',updatePreview);
productDescription.addEventListener('input',updatePreview);

productImage.addEventListener('change',async function(){
    const files=Array.from(productImage.files||[]);
    if(!files.length)return;
    if(imageLoading)return;
    if(productPhotos.length+files.length>6){inlineMessage('A product can have up to 6 photos. Remove a photo before adding more.');productImage.value='';return;}
    imageLoading=true;productImage.disabled=true;saveProductBtn.disabled=true;
    renderGallery();
    window.EloraProductImages.feedback(productImage,'Preparing photos…',false);
    try{
        const prepared=[];
        for(const file of files)prepared.push(await window.EloraProductImages.prepare(file));
        productPhotos=[...new Set([...productPhotos,...prepared])];changedPhotos();inlineMessage('');
        window.EloraProductImages.feedback(productImage,'Photos ready. Save the product to apply your changes.',false);
    }catch(error){inlineMessage(error.message);}
    finally{imageLoading=false;productImage.disabled=false;saveProductBtn.disabled=false;productImage.value='';renderGallery();}
});

initialFields={name:productName.value,category:productCategory.value,price:productPrice.value,stock:productStock.value,description:productDescription.value,occasions:chosenOccasions().join('|')};
productForm.addEventListener('submit',function(event){
    event.preventDefault();
    if(saving)return;
    if(imageLoading){inlineMessage('Wait for the selected image to finish loading.');return;}
    const fields={name:productName.value.trim(),category:productCategory.value,price:Number(productPrice.value),description:productDescription.value.trim()};
    if(!fields.name||!fields.category||!fields.description){activateProductTab('details');inlineMessage('Complete the product name, category, and description first.');return;}
    if(productPrice.value.trim()===''||productStock.value.trim()===''){activateProductTab('inventory');inlineMessage('Enter the product price and available quantity.');return;}
    if(!Number.isFinite(fields.price)||fields.price<0||!Number.isSafeInteger(Number(productStock.value))||Number(productStock.value)<0||Number(productStock.value)>1000000){activateProductTab('inventory');inlineMessage('Enter a valid non-negative price and whole-number stock from 0 to 1,000,000.');return;}
    saving=true;saveProductBtn.disabled=true;
    try{
        if(editProductId){
            const patch={};
            for(const field of ['name','category','price','description']){
                const value=field==='price'?productPrice.value:fields[field];
                if(String(value)!==String(initialFields[field]))patch[field]=fields[field];
            }
            if(chosenOccasions().join('|')!==initialFields.occasions)patch.occasions=chosenOccasions();
            if(imageChanged){patch.image=productPhotos[0]||'';patch.images=[...productPhotos];}
            const stockChanged=String(productStock.value)!==String(initialFields.stock);
            repo.update(editProductId,patch,stockChanged?{stock:productStock.value,reason:'Product editor stock adjustment'}:{},ownerId);
        }else repo.create({...fields,...(chosenOccasions().length?{occasions:chosenOccasions()}:{}),image:productPhotos[0]||'',images:[...productPhotos]},productStock.value,ownerId);
        if(window.top!==window){
            try{
                const closeButton=window.top.document.querySelector('#eventboxPageDialog.is-open .eb-dialog-close');
                if(closeButton){closeButton.click();return;}
            }catch(_){/* Fall back to the products page if embedded cross-origin. */}
        }
        location.href='shopowner-products.html';
    }catch(error){saving=false;saveProductBtn.disabled=false;inlineMessage(error.message);}
});

logoutBtn.addEventListener('click',function(){
    EventBoxAuth.sessionData.removeItem('currentShopOwner');
    window.location.href='shopowner-login.html';
});
if(!editingProduct)updatePreview();
});

(function(){
    const zone=document.getElementById('imageDropzone');
    const input=document.getElementById('productImage');
    if(!zone||!input)return;
    ['dragenter','dragover'].forEach(type=>zone.addEventListener(type,event=>{event.preventDefault();zone.classList.add('is-dragging');}));
    ['dragleave','drop'].forEach(type=>zone.addEventListener(type,()=>zone.classList.remove('is-dragging')));
    zone.addEventListener('drop',event=>{
        event.preventDefault();
        const files=event.dataTransfer&&event.dataTransfer.files;
        if(!files||!files.length)return;
        const transfer=new DataTransfer();Array.from(files).forEach(file=>transfer.items.add(file));
        input.files=transfer.files;
        input.dispatchEvent(new Event('change',{bubbles:true}));
    });
})();
