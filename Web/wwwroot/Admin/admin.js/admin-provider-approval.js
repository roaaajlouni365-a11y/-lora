/* Canonical Shop Owner application views and explicit Admin decisions.
 * Reading never migrates records. Browser storage provides demo authorization only.
 */
(function (window) {
    'use strict';
    const identityFields = ['userId','shopOwnerId','ownerId','providerId','storeId','providerApplicationId'];
    const key = value => ['string','number'].includes(typeof value) ? String(value).trim() : '';
    const text = (...values) => values.map(key).find(Boolean) || '';
    function read(name) {
        let records;
        try { records = JSON.parse(localStorage.getItem(name) || '[]'); }
        catch (_) { throw Error('Saved provider/account data cannot be read. No records were changed.'); }
        if (!Array.isArray(records)) throw Error('Saved provider/account data needs review. No records were changed.');
        return records;
    }
    function verified(record, users) {
        const accounts = users.filter(u => u && u.role === 'ShopOwner'), claims = [];
        for (const field of identityFields) if (record[field] != null && record[field] !== '') {
            const value = key(record[field]);
            const matches = accounts.filter(u => [u.id,u.providerId,u.storeId,u.shopOwnerId,u.ownerId,u.providerApplicationId].some(v => key(v) === value));
            if (!value || matches.length !== 1) return null;
            claims.push(matches[0]);
        }
        if (key(record.id)) {
            const matches = accounts.filter(u => [u.id,u.providerId,u.providerApplicationId].some(v => key(v) === key(record.id)));
            if (matches.length > 1) return null;
            if (matches.length === 1) claims.push(matches[0]);
        }
        return claims.length && claims.every(u => key(u.id) === key(claims[0].id)) && users.filter(u => u && key(u.id) === key(claims[0].id)).length === 1 ? claims[0] : null;
    }
    function identityIssue(user,users){
        if(!key(user.id)||users.filter(u=>u&&key(u.id)===key(user.id)).length!==1)return 'Canonical account ID is missing or duplicated. Manual review is required.';
        for(const field of ['providerId','providerApplicationId'])if(user[field]!=null&&user[field]!==''){
            const value=key(user[field]);
            const matches=users.filter(u=>u&&u.role==='ShopOwner'&&[u.id,u.providerId,u.storeId,u.shopOwnerId,u.ownerId,u.providerApplicationId].some(v=>key(v)===value));
            if(!value||matches.length!==1)return 'Store/application identity is ambiguous. Manual review is required.';
        }
        return '';
    }
    function status(user) {
        if (user.deletedAt || user.accountAccessStatus === 'Deleted') return 'Deleted';
        if (user.accountAccessStatus === 'Suspended') return 'Suspended';
        if (user.applicationStage === 'BusinessOnboarding') return 'Draft';
        return user.accountApprovalStatus || 'Pending';
    }
    function documents(record, user) {
        const source = user.documents ?? user.supportingDocuments ?? record.documents ?? record.supportingDocuments;
        return Array.isArray(source) ? source.filter(d => d && typeof d === 'object').map(d => ({name:text(d.name,d.fileName,d.title),type:text(d.type,d.kind),url:text(d.url,d.dataUrl,d.fileUrl),submittedAt:text(d.submittedAt,d.uploadedAt)})).filter(d=>d.name||d.url) : [];
    }
    function history(record,user){
        const source=user||record;
        if(Array.isArray(source.applicationHistory))return source.applicationHistory;
        if(source.applicationHistory!=null)return [];
        if(source.reviewedAt||record.reviewedAt||source.rejectionReason||record.adminNote)return [{type:'Historical review fields',decision:source.accountApprovalStatus||record.status||'Not recorded',note:text(source.rejectionReason,record.adminNote),timestamp:source.reviewedAt||record.reviewedAt||null,actorId:source.reviewedBy||record.reviewedBy||null}];
        return [];
    }
    function project(record, user, reviewReason='') {
        const value = user || record;
        return {
            id:record.id ?? user?.id,
            name:text(user?.businessName,user?.shopName,record.name,record.businessName),
            ownerName:text(user?.name,record.ownerName),
            image:text(user?.shopImage,user?.businessImage,user?.logo,user?.profileImage),
            email:text(user?.businessEmail,user?.email,record.email),
            businessType:text(user?.businessCategory,user?.category,record.businessType,record.category),
            date:text(user?.applicationSubmittedAt,user?.onboardingCompletedAt,record.date,record.submittedAt),
            phone:text(user?.businessPhone,user?.phone,record.phone),
            location:text(user?.city,user?.location,record.location),
            description:text(user?.description,record.description),
            experience:text(user?.yearsInBusiness,record.experience),
            services:Array.isArray(user?.offerings)?user.offerings.join(', '):text(record.services),
            status:user?status(user):(record.status||'Pending'),
            accountApprovalStatus:user?.accountApprovalStatus,
            accountAccessStatus:user?.accountAccessStatus,
            canonicalUserId:user?.id,
            providerId:user?.providerId,
            providerApplicationId:user?.providerApplicationId || record.providerApplicationId,
            applicationStage:user?.applicationStage,
            identityVerified:Boolean(user) && !reviewReason,
            identityReviewRequired:!user || Boolean(reviewReason),
            reviewReason:reviewReason || (!user?'No unique canonical Shop Owner account matches the saved identifiers.':''),
            submittedIdentifiers:['id',...identityFields].filter(field=>key(record[field])).map(field=>field+': '+key(record[field])).join('; '),
            adminNote:text(user?.rejectionReason,record.adminNote),
            documents:documents(record,user||{}),
            productActivities:user?.accountApprovalStatus==='Approved' ? user.approvedProductCategories : user?.requestedProductCategories,
            decisionHistory:history(record,user),
            historyNeedsReview:value.applicationHistory!=null&&!Array.isArray(value.applicationHistory)
        };
    }
    function list(options={}) {
        const records=read('providers').filter(r=>r&&typeof r==='object'&&!Array.isArray(r)),users=read('eb.users.v1'),seen=new Set();
        const result=records.map(record=>{
            const user=verified(record,users);let reason='';
            if(user){seen.add(key(user.id));reason=identityIssue(user,users);if(records.filter(r=>key(verified(r,users)?.id)===key(user.id)).length>1)reason='Multiple historical provider records refer to this account. Manual review is required.';}
            if(records.filter(r=>key(r.id)===key(record.id)).length>1)reason='Provider record ID is duplicated. Manual review is required.';
            return project(record,user,reason);
        });
        for(const user of users.filter(u=>u&&u.role==='ShopOwner'))if(!seen.has(key(user.id)) && (options.includeDrafts || user.applicationStage!=='BusinessOnboarding')){
            result.push(project({},user,identityIssue(user,users)));
        }
        return result;
    }
    function decide(recordId,decision,note) {
        const auth=window.EventBoxAuth,admin=auth?.current(),session=auth?.read(auth.KEYS.session,null);
        if(!admin||admin.role!=='Admin'||admin.accountAccessStatus!=='Active'||admin.deletedAt||session?.role!=='Admin'||key(session.userId)!==key(admin.id))throw Error('An active Admin session is required.');
        if(!['Approved','Rejected','Suspended','Reactivated'].includes(decision))throw Error('Invalid provider decision.');
        if(decision==='Rejected'&&!key(note))throw Error('Enter a rejection reason before rejecting the application.');
        const records=read('providers'),users=read('eb.users.v1'),matches=records.filter(r=>r&&key(r.id)===key(recordId));
        if(matches.length>1)throw Error('Provider record ID is ambiguous. Manual identity review is required.');
        const raw=matches[0],candidates=users.filter(u=>u&&u.role==='ShopOwner'&&key(u.id)===key(recordId));
        const user=raw?verified(raw,users):(candidates.length===1?candidates[0]:null);
        if(!user||users.filter(u=>u&&key(u.id)===key(user.id)).length!==1)throw Error('Provider account identity cannot be verified. No decision was saved.');
        const issue=identityIssue(user,users);if(issue)throw Error(issue);
        if(records.filter(r=>r&&key(verified(r,users)?.id)===key(user.id)).length>1)throw Error('Multiple applications refer to this account. Manual review is required.');
        if(user.deletedAt||user.accountAccessStatus==='Deleted')throw Error('This account has been deleted.');
        if(['Approved','Rejected'].includes(decision)&&user.applicationStage==='BusinessOnboarding')throw Error('The owner must complete business onboarding before review.');
        if(user.applicationHistory!=null&&!Array.isArray(user.applicationHistory))throw Error('Existing application history needs review. It was not overwritten.');
        if(decision==='Reactivated'&&(user.accountAccessStatus!=='Suspended'||user.accountApprovalStatus!=='Approved'))throw Error('Only an approved, suspended shop can be explicitly reactivated.');
        if(decision==='Suspended'&&user.accountAccessStatus==='Suspended'||['Approved','Rejected'].includes(decision)&&user.accountApprovalStatus===decision)throw Error('This decision is already recorded. No duplicate decision was saved.');
        if(['Approved','Rejected'].includes(decision)&&user.accountApprovalStatus!=='Pending')throw Error('Only pending applications can be approved or rejected. Use store suspension or reactivation after approval.');
        const timestamp=new Date().toISOString(),patch={reviewedAt:timestamp,reviewedBy:admin.id};
        if(decision==='Suspended'||decision==='Reactivated')patch.accountAccessStatus=decision==='Suspended'?'Suspended':'Active';
        else Object.assign(patch,{accountApprovalStatus:decision,rejectionReason:decision==='Rejected'?key(note):null});
        const entry={id:auth.id('review'),type:'AdminDecision',before:{approvalStatus:user.accountApprovalStatus,accessStatus:user.accountAccessStatus,reviewedAt:user.reviewedAt,reviewedBy:user.reviewedBy,rejectionReason:user.rejectionReason,legacyReview:raw?{status:raw.status,adminNote:raw.adminNote,reviewedAt:raw.reviewedAt,reviewedBy:raw.reviewedBy}:undefined},decision,note:key(note),timestamp,actorId:admin.id,applicationId:user.providerApplicationId||null,approvalStatus:patch.accountApprovalStatus||user.accountApprovalStatus,accessStatus:patch.accountAccessStatus||user.accountAccessStatus};
        const next={...user,...patch,applicationHistory:[...(user.applicationHistory||[]),entry]};
        users[users.indexOf(user)]=next;
        try{localStorage.setItem('eb.users.v1',JSON.stringify(users));}catch(_){throw Error('The decision could not be saved. Browser storage may be full.');}
        const warnings=[];
        if(raw){Object.assign(raw,{status:status(next),accountApprovalStatus:next.accountApprovalStatus,approvalStatus:next.accountApprovalStatus,accountAccessStatus:next.accountAccessStatus,adminNote:key(note),reviewedAt:timestamp,reviewedBy:admin.id});try{localStorage.setItem('providers',JSON.stringify(records));}catch(_){warnings.push('The canonical decision was saved, but the legacy provider mirror could not be saved. This page displays the canonical decision.');}}
        const notify=auth.notifyOnce?auth.notifyOnce.bind(auth):auth.notify.bind(auth);
        if(!notify(user.id,'ShopOwner','PROVIDER_'+decision.toUpperCase(),'Provider application '+decision.toLowerCase(),key(note)||decision,user.providerApplicationId,entry.id))warnings.push('The decision was saved, but its in-app notification could not be saved.');
        window.dispatchEvent(new CustomEvent('eventbox:data-changed',{detail:'eb.users.v1'}));auth.broadcast?.('eb.users.v1');
        return {provider:project(raw||{},next),warning:warnings.join(' ')};
    }
    window.EventBoxAdminProviders={list,decide};
})(window);
