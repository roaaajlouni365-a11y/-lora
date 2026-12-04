import React, {useState,useLayoutEffect,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {motion,useReducedMotion} from 'framer-motion';

export function GlassyCarousel({categories}) {
 const [collection,setCollection]=useState(0),[activeIndex,setActiveIndex]=useState(0),[width,setWidth]=useState(1000);
 const region=useRef(null),pointer=useRef(null),suppressClick=useRef(false),reduced=useReducedMotion();
 const category=categories[collection],total=category.types.length;
 const move=delta=>setActiveIndex(index=>(index+delta+total)%total);
 useLayoutEffect(()=>{
  const fallback=document.getElementById('homeCategoryGrid');if(fallback)fallback.hidden=true;
  const observer=new ResizeObserver(([entry])=>setWidth(entry.contentRect.width));observer.observe(region.current);
  return()=>{observer.disconnect();if(fallback)fallback.hidden=false;};
 },[]);
 function choose(index){setCollection(index);setActiveIndex(0);}
 const distance=index=>{let offset=(index-activeIndex+total)%total;if(offset>total/2)offset-=total;return offset;};
 const href=type=>'customer-category-products.html?category='+encodeURIComponent(category.name)+(type?'&type='+encodeURIComponent(type):'');
 return <div className="eb-glassy" ref={region}>
  <div className="eb-collection-tabs" role="group" aria-label="Choose a category">
   {categories.map((item,index)=><button type="button" key={item.name} aria-pressed={index===collection} onClick={()=>choose(index)}>{item.name}</button>)}
  </div>
  <div className="eb-carousel-intro"><span>THE {category.name.toUpperCase()} EDIT</span><a href={href()}>Explore all {category.name.toLowerCase()} <span aria-hidden="true">↗</span></a></div>
  <div className="eb-carousel-stage" role="region" aria-roledescription="carousel" aria-label={category.name+' collections'} tabIndex={0}
   onKeyDown={event=>{if(event.target!==event.currentTarget)return;if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();move(event.key==='ArrowRight'?1:-1);}if(event.key==='Home'){event.preventDefault();setActiveIndex(0);}if(event.key==='End'){event.preventDefault();setActiveIndex(total-1);}}}
   onClickCapture={event=>{if(suppressClick.current){event.preventDefault();event.stopPropagation();suppressClick.current=false;}}}
   onPointerDown={event=>{suppressClick.current=false;pointer.current={x:event.clientX,y:event.clientY};}}
   onPointerUp={event=>{const start=pointer.current;pointer.current=null;if(start&&Math.abs(event.clientX-start.x)>45&&Math.abs(event.clientX-start.x)>Math.abs(event.clientY-start.y)){suppressClick.current=true;move(event.clientX<start.x?1:-1);}}}
   onPointerCancel={()=>{pointer.current=null;}}>
   {category.types.map((type,index)=>{
    const offset=distance(index),depth=Math.abs(offset),active=offset===0,visible=depth<=2,step=width<600?width*.40:Math.min(width*.225,255);
    return <motion.div key={category.name+type} className="eb-glass-card rounded-3xl overflow-hidden text-white" role="group" aria-roledescription="slide" aria-label={`${index+1} of ${total}: ${type}`} aria-hidden={!visible} inert={visible?undefined:true}
     initial={false} animate={{x:offset*step,y:depth*16,scale:active?1:depth===1?.85:.7,opacity:visible?(active?1:depth===1?.78:.48):0,rotateY:reduced?0:offset*-9}}
     transition={reduced?{duration:0}:{type:'spring',stiffness:210,damping:29,mass:.85}}
     style={{zIndex:50-depth*10,pointerEvents:visible?'auto':'none'}}>
     <img src={type==='Birthday Gifts'?'../../Share/birthdaygift.jpg':'../../Share/'+category.name.toLowerCase()+'.png'} alt="" draggable="false" loading={visible?'eager':'lazy'} style={{objectPosition:`${35+(index%3)*15}% center`}}/>
     <div className="eb-card-shade"/>
     {!active&&<div className="eb-card-frost backdrop-blur-md"/>}
     <div className="eb-card-copy"><span className="eb-card-eyebrow">{category.name} / {String(index+1).padStart(2,'0')}</span><h3>{type}</h3><p>A little thought. A lasting memory.</p>
      {active?<a href={href(type)} className="eb-card-cta">Discover collection <span aria-hidden="true">↗</span></a>:<button type="button" tabIndex={-1} className="eb-card-select" onClick={()=>setActiveIndex(index)} aria-label={'Show '+type}/>}
     </div>
    </motion.div>;
   })}
  </div>
  <div className="eb-carousel-controls"><button type="button" className="eb-carousel-arrow" onClick={()=>move(-1)} aria-label="Previous collection">←</button>
   <div className="eb-carousel-dots" role="group" aria-label="Select a collection">{category.types.map((type,index)=><button type="button" key={type} aria-label={type} aria-current={index===activeIndex?'true':undefined} onClick={()=>setActiveIndex(index)}/>)}</div>
   <button type="button" className="eb-carousel-arrow" onClick={()=>move(1)} aria-label="Next collection">→</button>
  </div>
  <p className="eb-carousel-status" aria-live="polite" aria-atomic="true">{String(activeIndex+1).padStart(2,'0')} <span>/ {String(total).padStart(2,'0')} — {category.types[activeIndex]}</span></p>
 </div>;
}
function mount(){const host=document.getElementById('homeGlassyCarousel'),categories=window.EventBoxHomeCategories;if(host&&categories?.length)createRoot(host).render(<GlassyCarousel categories={categories}/>);}
if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
