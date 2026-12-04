document.addEventListener('DOMContentLoaded',function(){
    const repo=window.EventBoxAdminProviders,$=id=>document.getElementById(id),query=new URLSearchParams(location.search),recordId=query.get('id');
    let currentProvider;
    function put(id,value){const element=$(id);if(element)element.textContent=value==null||value===''?'Not provided':String(value);}
    function showButton(id,visible){const button=$(id);if(button){button.hidden=!visible;button.disabled=!visible;button.style.display=visible?'':'none';}}
    function renderDocuments(provider){
        const list=$('applicationDocuments');if(!list)return;list.replaceChildren();
        if(!provider.documents.length){const message=document.createElement('p');message.textContent='No supporting documents were provided.';list.appendChild(message);return;}
        for(const doc of provider.documents){
            const row=document.createElement('div');row.className='document-item';const info=document.createElement('div'),name=document.createElement('strong'),state=document.createElement('span');name.textContent=doc.name||doc.type||'Document';state.className='document-status';state.textContent=doc.url?'Provided — not verified':'Reference provided; file unavailable';info.appendChild(name);row.append(info,state);
            if(doc.url){try{const url=new URL(doc.url,location.href);if(['http:','https:'].includes(url.protocol)){const link=document.createElement('a');link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open document';row.appendChild(link);}}catch(_){}}
            list.appendChild(row);
        }
    }
    function renderHistory(provider){
        const list=$('applicationHistory');if(!list)return;list.replaceChildren();
        if(provider.historyNeedsReview){list.textContent='Historical decision data needs manual review; it has not been overwritten.';return;}
        if(!provider.decisionHistory.length){list.textContent='No recorded decision history is available.';return;}
        for(const entry of provider.decisionHistory){const row=document.createElement('div'),title=document.createElement('strong'),detail=document.createElement('p');row.className='description-box';title.textContent=entry.decision||entry.type||'Recorded event';const timestamp=entry.timestamp&&Number.isFinite(Date.parse(entry.timestamp))?new Date(entry.timestamp).toLocaleString():'Date not provided';detail.textContent=timestamp+' · '+(entry.actorId||'Actor not recorded')+(entry.note?' · '+entry.note:'');const prior=entry.before?.rejectionReason||entry.before?.legacyReview?.adminNote;if(prior){const previous=document.createElement('p');previous.textContent='Previous stored review note: '+prior;row.appendChild(previous);}row.append(title,detail);list.appendChild(row);}
    }
    function render(provider){
        if(!provider){put('providerName','Shop Owner not found or identifier is ambiguous');$('decisionCard').style.display='none';return;}
        put('providerName',provider.name);put('providerEmail',provider.email);put('providerAvatar',(provider.name||'S').charAt(0).toUpperCase());put('businessType',provider.businessType);put('applicationDate',provider.date||'Not submitted');put('providerPhone',provider.phone);put('providerLocation',provider.location);put('businessDescription',provider.description);put('businessExperience',provider.experience);put('businessServices',provider.services);
        put('storedIdentityReferences',provider.submittedIdentifiers||'No legacy identity references');put('canonicalOwnerId',provider.canonicalUserId);put('canonicalStoreId',provider.providerId);put('applicationReference',provider.providerApplicationId);put('shopOwnerName',provider.ownerName);put('approvalState',provider.accountApprovalStatus);put('accessState',provider.accountAccessStatus);
        const blocked=provider.identityReviewRequired||provider.historyNeedsReview||provider.status==='Deleted';
        put('providerStatus',provider.identityReviewRequired?'Identity review required':provider.status);
        $('providerStatus').className='provider-status '+(provider.status==='Approved'?'status-approved':['Rejected','Suspended'].includes(provider.status)?'status-rejected':'status-pending');
        const message=$('identityReviewMessage');if(message){message.hidden=!blocked;message.textContent=provider.reviewReason||(provider.historyNeedsReview?'History requires manual review. No decision can overwrite it.':'Deleted accounts cannot be reviewed.');}
        $('decisionCard').style.display='block';
        showButton('approveBtn',!blocked&&provider.applicationStage!=='BusinessOnboarding'&&provider.accountApprovalStatus!=='Approved');
        showButton('rejectBtn',!blocked&&provider.applicationStage!=='BusinessOnboarding'&&provider.accountApprovalStatus!=='Rejected');
        showButton('suspendProviderBtn',!blocked&&provider.accountApprovalStatus==='Approved'&&provider.accountAccessStatus==='Active');
        showButton('reactivateProviderBtn',!blocked&&provider.accountApprovalStatus==='Approved'&&provider.accountAccessStatus==='Suspended');
        $('reviewResultCard').classList.add('show');put('reviewDecision',provider.accountApprovalStatus||provider.status);put('reviewNote',provider.adminNote||'No note added.');
        renderDocuments(provider);renderHistory(provider);
    }
    function refresh(){try{const matches=repo.list({includeDrafts:true}).filter(p=>(String(p.id)===String(recordId)||String(p.canonicalUserId)===String(recordId)));currentProvider=matches.length===1?matches[0]:null;render(currentProvider);}catch(error){put('providerName',error.message);$('decisionCard').style.display='none';}}
    function decide(decision){if(!currentProvider)return;if(!confirm('Record '+decision.toLowerCase()+' for this account?'))return;try{const result=repo.decide(currentProvider.id,decision,$('adminNote').value.trim());refresh();alert(result.warning||('Decision recorded: '+decision));}catch(error){alert(error.message);}}
    for(const [id,decision] of [['approveBtn','Approved'],['rejectBtn','Rejected'],['suspendProviderBtn','Suspended'],['reactivateProviderBtn','Reactivated']])$(id)?.addEventListener('click',()=>decide(decision));
    $('logoutBtn').addEventListener('click',function(){EventBoxAuth.sessionData.removeItem('currentAdmin');location.href='admin-login.html';});
    window.addEventListener('eventbox:data-changed',refresh);window.addEventListener('storage',refresh);window.addEventListener('focus',refresh);
    refresh();
});
