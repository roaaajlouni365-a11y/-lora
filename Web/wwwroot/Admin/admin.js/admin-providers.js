document.addEventListener('DOMContentLoaded',function(){
    const repo=window.EventBoxAdminProviders,$=id=>document.getElementById(id);
    const STATES=['All','Pending','Approved','Rejected'];
    const table=$('providersTable'),search=$('providerSearch'),filter=$('statusFilter');
    let arabic=false;try{arabic=localStorage.getItem('eb-lang')==='ar';}catch(_){}
    const t=(en,ar)=>arabic?ar:en;
    const WORDS={Pending:'قيد المراجعة',Approved:'مقبول',Rejected:'مرفوض',Suspended:'موقوف','Review Required':'يحتاج مراجعة',Gifts:'هدايا',Cakes:'كيك',Flowers:'ورد',Chocolate:'شوكولاتة'};
    const word=value=>arabic?WORDS[value]||value:value;
    let providers=[];
    // A list the administrator (or the link that led here) asked for stays; otherwise waiting applications come first.
    const asked=new URLSearchParams(location.search).get('status');
    let chosen=STATES.includes(asked);
    if(arabic)document.querySelectorAll('.providers-main [data-ar]').forEach(node=>{if(node.placeholder)node.placeholder=node.dataset.ar;else node.textContent=node.dataset.ar;});
    document.title=t('Shop Owners','أصحاب المتاجر')+' | Event Box';
    filter.replaceChildren();
    for(const value of STATES){const option=document.createElement('option');option.value=value;option.textContent=value;filter.appendChild(option);}
    filter.value=chosen?asked:'All';

    function status(row){return row.identityReviewRequired?'Review Required':row.accountApprovalStatus;}
    function inState(row,state){return state==='All'||status(row)===state;}
    function make(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!=null)node.textContent=text;return node;}
    function day(value){
        const date=new Date(value);
        if(!value)return t('Not submitted','لم يُقدَّم بعد');
        return Number.isNaN(date.getTime())?String(value):date.toLocaleDateString(arabic?'ar-JO-u-nu-latn':'en-GB',{day:'numeric',month:'short',year:'numeric'});
    }
    function shopName(p){
        const box=make('div','provider-name'),info=make('div'),missing=t('Not provided','غير متوفر');
        info.append(make('strong','',p.name||missing),make('span','',p.email||missing));
        box.append(make('div','provider-avatar',(p.name||'S').charAt(0).toUpperCase()),info);
        return box;
    }
    function badge(p){const state=status(p);return make('span','provider-status '+(state==='Approved'?'status-approved':['Rejected','Suspended'].includes(state)?'status-rejected':'status-pending'),word(state));}
    function openLink(p){
        const waiting=status(p)==='Pending'&&p.status==='Pending';
        const link=make('a','review-btn'+(waiting?' is-main':''),p.identityReviewRequired?t('Review identity','مراجعة الهوية'):waiting?t('Review application','مراجعة الطلب'):t('View','عرض'));
        link.href='admin-provider-details.html?id='+encodeURIComponent(p.id)+'&view=shop-owners';
        if(waiting){const arrow=make('i','fa-solid fa-arrow-right');arrow.setAttribute('aria-hidden','true');link.append(arrow);}
        return link;
    }

    /* The oldest waiting application, ready to open. */
    function renderNext(){
        const panel=$('nextApplication'),card=$('nextApplicationCard');if(!panel||!card)return;
        const waiting=providers.filter(p=>status(p)==='Pending'&&p.status==='Pending').sort((a,b)=>(Date.parse(a.date)||Infinity)-(Date.parse(b.date)||Infinity)||0);
        panel.hidden=!waiting.length;card.replaceChildren();
        if(!waiting.length)return;
        const p=waiting[0];
        const fact=(icon,label,value)=>{const box=make('div','shop-next-fact'),sign=make('i',icon),copy=make('span');sign.setAttribute('aria-hidden','true');if(label)copy.append(make('small','',label));copy.append(value);box.append(sign,copy);return box;};
        const state=make('div','shop-next-state');state.append(badge(p));
        card.append(shopName(p),fact('fa-solid fa-store','',word(p.businessType)||t('Not provided','غير متوفر')),fact('fa-regular fa-calendar',t('Submitted','تاريخ التقديم'),make('bdi','',day(p.date))),state,openLink(p));
        $('nextApplicationNote').replaceChildren(make('bdi','',waiting.length===1?t('One application is waiting for your decision.','يوجد طلب واحد بانتظار قرارك.'):t('Start with the oldest of '+waiting.length+' waiting applications.','ابدأ بأقدم طلب، وعدد الطلبات بانتظارك: '+waiting.length+'.')));
    }
    function render(){
        const term=search.value.trim().toLowerCase();
        const rows=providers.filter(p=>inState(p,filter.value)&&[p.name,p.ownerName,p.email,p.businessType,p.canonicalUserId,p.providerApplicationId,p.providerId].some(value=>String(value||'').toLowerCase().includes(term)));
        table.replaceChildren();
        for(const p of rows){
            const row=make('tr'),cells=[shopName(p),word(p.businessType)||t('Not provided','غير متوفر'),make('bdi','',day(p.date)),badge(p),openLink(p)].map(value=>{const cell=make('td');if(typeof value==='string')cell.textContent=value;else cell.appendChild(value);return cell;});
            if(p.accountApprovalStatus==='Approved'&&p.accountAccessStatus==='Suspended')cells[3].appendChild(make('small','',t(' · Store suspended',' · المتجر موقوف')));
            for(const cell of cells)row.appendChild(cell);
            table.appendChild(row);
        }
        if(!rows.length)emptyRow(term?t('No shop owners match your search.','لا توجد نتائج مطابقة لبحثك.'):filter.value==='Pending'?t('No applications are waiting for review.','لا توجد طلبات بانتظار المراجعة.'):t('No shop owners in this list.','لا يوجد أصحاب متاجر في هذه القائمة.'));
        document.querySelectorAll('.queue-tabs [data-state]').forEach(tab=>tab.setAttribute('aria-pressed',String(tab.dataset.state===filter.value)));
        const hint=$('queueHint');if(hint)hint.hidden=filter.value!=='Pending'||!rows.length;
    }
    function emptyRow(message){const row=make('tr','empty-row'),cell=make('td','',message);cell.colSpan=5;row.appendChild(cell);table.appendChild(row);}
    function refresh(){
        try{
            providers=repo.list({includeDrafts:false}).filter(p=>p.applicationStage!=='BusinessOnboarding'&&p.accountAccessStatus!=='Deleted'&&p.status!=='Draft');
            const counts=Object.fromEntries(STATES.map(state=>[state,providers.filter(p=>inState(p,state)).length]));
            for(const [id,state] of [['totalProviders','All'],['pendingProviders','Pending'],['approvedProviders','Approved'],['rejectedProviders','Rejected']])$(id).textContent=counts[state];
            document.querySelectorAll('.queue-tabs [data-count]').forEach(node=>{node.textContent='('+counts[node.dataset.count]+')';});
            if(!chosen)filter.value=counts.Pending?'Pending':'All';
            renderNext();render();
        }
        catch(error){table.replaceChildren();emptyRow(error.message);}
    }
    function choose(state){chosen=true;filter.value=state;render();}
    document.querySelectorAll('.queue-tabs [data-state]').forEach(tab=>tab.addEventListener('click',()=>choose(tab.dataset.state)));
    document.querySelectorAll('.provider-stats [data-state]').forEach(card=>card.addEventListener('click',()=>{choose(card.dataset.state);$('applicationQueue').scrollIntoView({block:'nearest'});}));
    search.addEventListener('input',render);filter.addEventListener('change',()=>{chosen=true;render();});
    $('logoutBtn').addEventListener('click',function(){EventBoxAuth.sessionData.removeItem('currentAdmin');location.href='admin-login.html';});
    window.addEventListener('eventbox:data-changed',refresh);window.addEventListener('storage',refresh);window.addEventListener('focus',refresh);
    refresh();
});
