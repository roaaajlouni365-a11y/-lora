/* Canonical eb.orders adapter. No samples, migrations, or writes during reads.
 * Authorization here is a frontend demo boundary, not backend security.
 */
(function (window) {
    'use strict';
    const KEY='eb.orders', fields=['providerId','shopOwnerId','ownerId','storeId'];
    const scalar=v=>['string','number'].includes(typeof v)?String(v).trim():'';
    const text=(...values)=>values.map(scalar).find(Boolean)||'Not provided';
    // The shop delivers to a city and an area, not only to the street line.
    const fullAddress=(delivery,order)=>{const parts=[];for(const part of [[delivery.address,delivery.addressLine,order.address].map(scalar).find(Boolean),scalar(delivery.area),scalar(delivery.city)])if(part&&!parts.join(', ').toLowerCase().includes(part.toLowerCase()))parts.push(part);return parts.join(', ')||'Not provided';};
    const canonical=s=>({Processing:'Preparing',Completed:'Delivered'})[s]||s||'Pending';
    const states=['Pending','Confirmed','Preparing','Ready','Out for Delivery','Delivered','Rejected','Cancelled'];
    function fail(message){throw Error(message);}
    function read(){let records;try{records=JSON.parse(localStorage.getItem(KEY)||'[]');}catch(_){fail('Saved orders cannot be read. No records were changed.');}if(!Array.isArray(records))fail('Saved orders need review. No records were changed.');return records;}
    function ownerFor(item){
        if(!item||typeof item!=='object')return null;
        const claims=fields.filter(k=>item[k]!=null&&item[k]!=='').map(k=>scalar(item[k]));
        if(!claims.length||claims.some(v=>!v))return null;
        const users=EventBoxAuth.users().filter(u=>u.role==='ShopOwner');let owner;
        for(const claim of claims){const matches=users.filter(u=>[u.id,...fields.map(k=>u[k])].some(v=>scalar(v)===claim));if(matches.length!==1||owner&&scalar(owner.id)!==scalar(matches[0].id))return null;owner=matches[0];}
        return owner;
    }
    function date(value){const raw=scalar(value),time=raw?Date.parse(raw):NaN;return Number.isFinite(time)?new Date(time).toLocaleString('en-GB'):'Not provided';}
    function fulfillment(order,owner){const saved=order.fulfillments?.[owner.id];return saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{status:canonical(order.status),history:Array.isArray(order.statusHistory)?order.statusHistory.filter(entry=>entry&&(!entry.providerId||scalar(ownerFor({providerId:entry.providerId})?.id)===scalar(owner.id))):[]};}
    function project(order,owner){
        const items=(Array.isArray(order.items)?order.items:[]).filter(item=>scalar(ownerFor(item)?.id)===scalar(owner.id));if(!items.length)return null;
        const f=fulfillment(order,owner), customer=order.customer&&typeof order.customer==='object'?order.customer:{}, delivery=order.delivery&&typeof order.delivery==='object'?order.delivery:{};
        const total=items.reduce((sum,item)=>sum+(Number.isFinite(Number(item.price))?Number(item.price):0)*(Number.isFinite(Number(item.quantity))?Number(item.quantity):0),0);
        // Deliberately return a store-only projection, never the complete order or other fulfillments.
        return {id:order.id,orderNumber:text(order.orderNumber,order.id),customerName:text(delivery.fullName,customer.fullName,customer.name,order.customerName,typeof order.customer==='string'?order.customer:''),phone:text(delivery.phone,customer.phone,order.customerPhone,order.phone),email:text(delivery.email,customer.email,order.customerEmail,order.email),address:fullAddress(delivery,order),date:order.createdAt||order.date||order.orderDate||null,payment:text(order.paymentStatus,order.payment?.status),paymentMethod:text(order.paymentMethod),notes:text(order.notes,delivery.notes),items:items.map(item=>({...item,name:text(item.name,item.productName),price:Number.isFinite(Number(item.price))?Number(item.price):0,quantity:Number.isFinite(Number(item.quantity))?Number(item.quantity):0})),total,subtotal:total,deliveryFee:0,status:canonical(f.status),tracking:(Array.isArray(f.history)?f.history:[]).map(entry=>({...entry,status:text(entry.status),note:text(entry.reason,entry.note),date:entry.timestamp||entry.date})),history:Array.isArray(f.history)?f.history:[]};
    }
    function list(expectedOwner){const owner=EventBoxShopProducts.account(expectedOwner),records=read();return records.filter(o=>o&&scalar(o.id)&&records.filter(x=>scalar(x?.id)===scalar(o.id)).length===1).map(o=>project(o,owner)).filter(Boolean).sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0));}
    function next(status){return ({Pending:['Confirmed','Rejected'],Confirmed:['Preparing'],Preparing:['Ready'],Ready:['Out for Delivery','Delivered'],'Out for Delivery':['Delivered']})[canonical(status)]||[];}
    function aggregate(order){
        const statuses=(order.items||[]).map(item=>{const owner=ownerFor(item);return owner?canonical(fulfillment(order,owner).status):'Pending';});
        const active=statuses.filter(s=>!['Rejected','Cancelled'].includes(s));
        if(!active.length)return statuses.every(s=>s==='Rejected')?'Rejected':'Cancelled';
        const stages=states.slice(0,6);return active.reduce((a,b)=>stages.indexOf(a)<=stages.indexOf(b)?a:b,'Delivered');
    }
    function arabicMessage(message){
        let arabic=false;try{arabic=localStorage.getItem('eb-lang')==='ar';}catch(_){}
        return arabic&&({"This order is waiting for the customer's card payment. It can be accepted after it is paid.":'هذا الطلب بانتظار دفع العميل بالبطاقة. يمكنك قبوله بعد إتمام الدفع.','Invalid order status transition.':'لا يمكن تغيير الطلب إلى هذه الحالة.','A rejection or cancellation reason is required.':'سبب الرفض أو الإلغاء مطلوب.'})[message]||message;
    }
    function transition(id,status,reason,expectedOwner){const owner=EventBoxShopProducts.account(expectedOwner);if(!window.EventBoxTransactions)fail('Order data module unavailable. Reload this page.');try{EventBoxTransactions.transitionFulfillment(id,owner.id,status,reason);}catch(error){fail(arabicMessage(error.message));}return list(owner.id).find(order=>scalar(order.id)===scalar(id));}

    function options(select,status,includeCurrent=true){select.replaceChildren();for(const value of [...(includeCurrent?[status]:[]),...next(status)]){const option=document.createElement('option');option.value=value;option.textContent=value;select.appendChild(option);}select.value=status;}
    window.EventBoxShopOrders={list,transition,next,options,date,text,states};
})(window);
