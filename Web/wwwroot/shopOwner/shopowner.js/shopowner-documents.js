document.addEventListener('DOMContentLoaded',()=>{
    const input=document.getElementById('businessDocuments'),list=document.getElementById('businessDocumentList'),message=document.getElementById('businessDocumentMessage'),retry=document.getElementById('retryBusinessDocuments'),form=document.getElementById('onboardingForm');
    if(!input||!form)return;
    const ar=()=>document.documentElement.lang.startsWith('ar'),t=(en,arabic)=>ar()?arabic:en;
    let rows=[],busy=false,ready=false,canEdit=false;
    function feedback(text,error=false){message.textContent=text;message.classList.toggle('error',error);}
    async function request(path='',options={}){
        const token=document.cookie.split('; ').find(v=>v.startsWith('XSRF-TOKEN-ShopOwner='));
        const response=await fetch('/shopOwner/api/provider-documents'+path,{credentials:'same-origin',cache:'no-store',...options,headers:{...(token?{'X-XSRF-TOKEN':decodeURIComponent(token.split('=').slice(1).join('='))}:{}),...options.headers}});
        const data=await response.json().catch(()=>({}));
        if(!response.ok)throw Error(data.message||t('Documents could not be loaded or saved. Please retry.','تعذّر تحميل المستندات أو حفظها. حاولي مرة أخرى.'));
        return data;
    }
    function paint(){
        input.disabled=busy||!ready||!canEdit;
        list.replaceChildren();
        for(const row of rows){
            const item=document.createElement('li'),link=document.createElement('a'),size=document.createElement('small');
            link.textContent=row.name;link.href=row.url;link.target='_blank';link.rel='noopener';size.textContent=' · '+(row.size/1024/1024).toFixed(2)+' MB';item.append(link,size);
            if(canEdit){const remove=document.createElement('button');remove.type='button';remove.textContent=t('Remove','حذف');remove.disabled=busy;let confirmed=false;
                remove.onclick=async()=>{if(!confirmed){confirmed=true;remove.textContent=t('Confirm removal','تأكيد الحذف');return;}busy=true;paint();try{await request('/'+row.id,{method:'DELETE'});rows=rows.filter(v=>v.id!==row.id);feedback(t('Document removed.','تم حذف المستند.'));}catch(error){feedback(error.message,true);}finally{busy=false;paint();}};item.append(remove);}
            list.append(item);
        }
    }
    async function load(){ready=false;retry.hidden=true;paint();feedback(t('Loading documents…','جارٍ تحميل المستندات…'));try{const data=await request();rows=data.documents;canEdit=data.canEdit;ready=true;feedback(t('Documents are saved securely with your application.','المستندات محفوظة بأمان مع طلبك.'));}catch(error){feedback(error.message,true);retry.hidden=false;}paint();}
    retry.onclick=load;
    input.onchange=async()=>{
        const files=Array.from(input.files||[]);if(!files.length||busy)return;
        if(rows.length+files.length>5){feedback(t('You can attach up to five documents.','يمكنك إرفاق خمسة مستندات كحد أقصى.'),true);input.value='';return;}
        for(const file of files){const ext=file.name.split('.').pop().toLowerCase(),types={pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp'};
            if(!types[ext]||file.type!==types[ext]||!file.size||file.size>10485760){feedback(t('Choose PDF, JPG, JPEG, PNG or WebP files up to 10 MB each.','اختاري PDF أو JPG أو JPEG أو PNG أو WebP، بحد 10 ميجابايت لكل ملف.'),true);input.value='';return;}
        }
        busy=true;paint();feedback(t('Uploading securely…','جارٍ الرفع بأمان…'));
        try{for(const file of files){const data=new FormData();data.append('file',file);const result=await request('',{method:'POST',body:data});rows.push(result.document);paint();}feedback(t('Documents uploaded and saved.','تم رفع المستندات وحفظها.'));}
        catch(error){feedback(error.message,true);}finally{busy=false;input.value='';paint();}
    };
    form.addEventListener('submit',event=>{if(busy||!ready){event.preventDefault();event.stopImmediatePropagation();form.querySelector('[data-back="2"]')?.click();feedback(t('Wait for document loading or uploading to finish before submitting.','انتظري اكتمال تحميل أو رفع المستندات قبل إرسال الطلب.'),true);}},true);
    form.addEventListener('click',event=>{if((busy||!ready)&&event.target.closest('[data-next="3"]')){event.preventDefault();event.stopImmediatePropagation();feedback(t('Wait for document loading or uploading to finish.','انتظري اكتمال تحميل أو رفع المستندات.'),true);}},true);
    load();
});
