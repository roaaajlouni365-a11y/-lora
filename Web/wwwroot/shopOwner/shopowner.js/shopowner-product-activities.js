document.addEventListener('DOMContentLoaded',()=>{
    const container=document.getElementById('additionalProductActivities'),primary=document.getElementById('businessCategory'),registry=window.EventBoxCategories;
    if(!container||!primary||!registry)return;
    const owner=window.EventBoxAuth?.current(),selected=new Set(owner?.requestedProductCategories||[]);
    const inputs=[];
    for(const category of registry.productCategories){
        const label=document.createElement('label'),input=document.createElement('input'),text=document.createElement('span');
        input.type='checkbox';input.name='additionalProductCategory';input.value=category.name;input.checked=selected.has(category.name);text.textContent=document.documentElement.lang.startsWith('ar')&&category.nameAr?category.nameAr:category.name;
        label.append(input,text);container.append(label);inputs.push(input);
    }
    let previousPrimary=null;
    function update(){const current=registry.normalizeProductCategory(primary.value);for(const input of inputs){if(input.value===previousPrimary)input.checked=false;input.disabled=input.value===current;if(input.disabled)input.checked=true;}previousPrimary=current;}
    primary.addEventListener('change',update);update();
});
