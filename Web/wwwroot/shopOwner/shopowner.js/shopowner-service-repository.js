/* Studio forms use the shared marketplace and preserve original source keys. */
(function(window){
 'use strict';
 const market=()=>window.EventBoxMarketplace;
 function owner(){const u=window.EventBoxAuth?.current();if(!u||u.role!=='ShopOwner'||u.accountApprovalStatus!=='Approved'||u.accountAccessStatus!=='Active'||u.deletedAt)throw Error('An active approved Shop Owner is required.');return u;}
 function belongs(s,u=owner()){return String(market().ownerFor(s)?.id)===String(u.id);}
 function list(){owner();return market().services().filter(s=>!s.archivedAt&&!['Archived','Deleted'].includes(s.status));}
 function get(id){const rows=list().filter(s=>String(s.id)===String(id)&&belongs(s));if(rows.length!==1)throw Error('Service not found or identity needs review.');return rows[0];}
 function publish(){const u=owner();try{const host=window.top;if(host!==window&&host?.EventBoxAuth?.current()?.role==='ShopOwner'&&host.EventBoxAuth.current().id===u.id&&host.EloraServerState?.accept){host.EloraServerState.accept({shopServices:JSON.parse(localStorage.getItem('shopServices')||'[]')});host.dispatchEvent(new host.CustomEvent('eventbox:shop-services-changed'));}}catch(error){console.warn('Saved services could not refresh their parent view.',error);}window.dispatchEvent(new CustomEvent('eventbox:shop-services-changed'));}
 function upsert(fields,id){owner();const old=id?get(id):null;const saved=market().saveService(old?.id??null,fields,old?.__source);publish();return saved;}
 function remove(id){const old=get(id);const saved=market().saveService(old.id,{status:'Archived'},old.__source);publish();return saved;}
 function save(next){const u=owner(),previous=list(),ids=new Set();if(!Array.isArray(next))throw Error('Invalid service data.');for(const s of next){if(!s.id||ids.has(String(s.id))||!belongs(s,u))throw Error('Service identity or ownership needs review.');ids.add(String(s.id));get(s.id);}market().saveServiceViews(next,u.id);for(const s of previous)if(!ids.has(String(s.id)))remove(s.id);}
 window.EventBoxShopServices=Object.freeze({owner,belongs,list,get,save,upsert,remove});
})(window);
