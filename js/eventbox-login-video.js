(function(){
 'use strict';
 const video=document.querySelector('.eb-login-film'),button=document.querySelector('.eb-login-film-toggle');
 if(!video||!button)return;
 function placeBrand(){const brand=document.querySelector('.image-content > .brand'),card=document.querySelector('.login-card');if(brand&&card){brand.classList.add('eb-login-brand');card.prepend(brand);}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',placeBrand,{once:true});else placeBrand();
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function sync(){button.textContent=video.paused?'Play video':'Pause video';button.setAttribute('aria-label',video.paused?'Play background video':'Pause background video');button.setAttribute('aria-pressed',String(!video.paused));}
 async function play(){try{await video.play();}catch(_){sync();}}
 button.addEventListener('click',()=>video.paused?play():video.pause());
 video.addEventListener('play',sync);video.addEventListener('pause',sync);
 video.addEventListener('error',()=>{button.hidden=true;});
 motion.addEventListener('change',()=>{if(motion.matches)video.pause();});
 video.muted=true;
 if(motion.matches){video.autoplay=false;video.pause();}else play();
 sync();
})();
