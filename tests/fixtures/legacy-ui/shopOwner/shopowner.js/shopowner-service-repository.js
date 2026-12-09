/* Studio forms use the shared marketplace and preserve original source keys. */
(function(window){
 'use strict';
 const market=()=>window.EventBoxMarketplace;
 function owner(){const u=window.EventBoxAuth?.current();if(!u||u.role!=='ShopOwner'||u.accountApprovalStatus!=='Approved'||u.accountAccessStatus!=='Active'||u.deletedAt)throw Error('An active approved Shop Owner is required.');return u;}
 function belongs(s,u=owner()){return String(market().ownerFor(s)?.id)===String(u.id);}
 function list(){owner();return market().services().filter(s=>!s.archivedAt&&!['Archived','Deleted'].includes(s.status));}
 function get(id){const rows=list().filter(s=>String(s.id)===String(id)&&belongs(s));if(rows.length!==1)throw Error('Service not found or identity needs review.');return rows[0];}
 function upsert(fields,id){owner();const old=id?get(id):null;return market().saveService(old?.id??null,fields,old?.__source);}
 function remove(id){const old=get(id);return market().saveService(old.id,{status:'Archived'},old.__source);}
 function save(next){const u=owner(),previous=list(),ids=new Set();if(!Array.isArray(next))throw Error('Invalid service data.');for(const s of next){if(!s.id||ids.has(String(s.id))||!belongs(s,u))throw Error('Service identity or ownership needs review.');ids.add(String(s.id));get(s.id);}market().saveServiceViews(next,u.id);for(const s of previous)if(!ids.has(String(s.id)))remove(s.id);}
 window.EventBoxShopServices=Object.freeze({owner,belongs,list,get,save,upsert,remove});
})(window);
