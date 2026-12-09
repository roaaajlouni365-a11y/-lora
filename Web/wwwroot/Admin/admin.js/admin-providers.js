document.addEventListener('DOMContentLoaded',function(){
    const repo=window.EventBoxAdminProviders,$=id=>document.getElementById(id);
    const query=new URLSearchParams(location.search),shops=true;
    const table=$('providersTable'),search=$('providerSearch'),filter=$('statusFilter');
    let providers=[];
    const label=shops?'Shop Owners':'Shop Owners';
    if(shops){document.title='Shop Owners | Event Box';const heading=document.querySelector('main h1'),description=document.querySelector('.providers-header p');if(heading)heading.textContent=label;if(description)description.textContent='Review submitted shop applications and manage approved stores.';const totalLabel=document.querySelector('.provider-stats .stat-card span');if(totalLabel)totalLabel.textContent='Total Shop Owners';}
    filter.replaceChildren();
    for(const value of ['All','Pending','Approved','Rejected']){const option=document.createElement('option');option.value=value;option.textContent=value==='All'?'All Statuses':value;filter.appendChild(option);}
    filter.value=query.get('status')||'All';
    if(!['All','Pending','Approved','Rejected'].includes(filter.value))filter.value='All';
    function status(row){return row.identityReviewRequired?'Review Required':row.accountApprovalStatus;}
    function render(){
        const term=search.value.trim().toLowerCase();
        const rows=providers.filter(p=>(filter.value==='All'||status(p)===filter.value)&&[p.name,p.ownerName,p.email,p.businessType,p.canonicalUserId,p.providerApplicationId,p.providerId].some(value=>String(value||'').toLowerCase().includes(term)));
        table.replaceChildren();
        for(const p of rows){
            const row=document.createElement('tr');
            const nameCell=document.createElement('td'),box=document.createElement('div'),avatar=document.createElement('div'),info=document.createElement('div'),name=document.createElement('strong'),email=document.createElement('span');
            box.className='provider-name';avatar.className='provider-avatar';avatar.textContent=(p.name||'S').charAt(0).toUpperCase();name.textContent=p.name||'Not provided';email.textContent=p.email||'Not provided';info.append(name,email);box.append(avatar,info);nameCell.appendChild(box);row.appendChild(nameCell);
            for(const value of [p.businessType||'Not provided',p.date||'Not submitted']){const cell=document.createElement('td');cell.textContent=value;row.appendChild(cell);}
            const state=document.createElement('td'),badge=document.createElement('span');badge.className='provider-status '+(status(p)==='Approved'?'status-approved':['Rejected','Suspended'].includes(status(p))?'status-rejected':'status-pending');badge.textContent=status(p);state.appendChild(badge);if(p.accountApprovalStatus==='Approved'&&p.accountAccessStatus==='Suspended'){const access=document.createElement('small');access.textContent=' · Store suspended';state.appendChild(access);}row.appendChild(state);
            const action=document.createElement('td'),link=document.createElement('a');link.className='review-btn';link.textContent=p.identityReviewRequired?'Review identity':p.status==='Pending'?'Review':'View';link.href='admin-provider-details.html?id='+encodeURIComponent(p.id)+(shops?'&view=shop-owners':'');action.appendChild(link);row.appendChild(action);table.appendChild(row);
        }
        if(!rows.length){const row=document.createElement('tr'),cell=document.createElement('td');row.className='empty-row';cell.colSpan=5;cell.textContent='No '+label.toLowerCase()+' match this filter.';row.appendChild(cell);table.appendChild(row);}
    }
    function refresh(){
        try{providers=repo.list({includeDrafts:false}).filter(p=>p.applicationStage!=='BusinessOnboarding'&&p.accountAccessStatus!=='Deleted'&&p.status!=='Draft');$('totalProviders').textContent=providers.length;for(const [id,state] of [['pendingProviders','Pending'],['approvedProviders','Approved'],['rejectedProviders','Rejected']])$(id).textContent=providers.filter(p=>!p.identityReviewRequired&&status(p)===state).length;render();}
        catch(error){table.replaceChildren();const row=document.createElement('tr'),cell=document.createElement('td');cell.colSpan=5;cell.textContent=error.message;row.appendChild(cell);table.appendChild(row);}
    }
    search.addEventListener('input',render);filter.addEventListener('change',render);
    $('logoutBtn').addEventListener('click',function(){EventBoxAuth.sessionData.removeItem('currentAdmin');location.href='admin-login.html';});
    window.addEventListener('eventbox:data-changed',refresh);window.addEventListener('storage',refresh);window.addEventListener('focus',refresh);
    refresh();
});
