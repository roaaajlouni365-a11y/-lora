(function(){
 'use strict';
 const video=document.getElementById('eventboxDreamFilm'),toggle=document.getElementById('heroFilmToggle');
 if(!video||!toggle)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function sync(){toggle.textContent=video.paused?'▶':'Ⅱ';toggle.setAttribute('aria-label',video.paused?'Play celebration film':'Pause celebration film');toggle.setAttribute('aria-pressed',String(!video.paused));}
 async function play(){try{await video.play();}catch(_){sync();}}
 toggle.addEventListener('click',()=>video.paused?play():video.pause());
 video.addEventListener('play',sync);video.addEventListener('pause',sync);
 video.addEventListener('error',()=>{video.hidden=true;toggle.hidden=true;const note=document.createElement('p');note.className='hero-film-error';note.textContent='The film is unavailable. Explore our collections below.';video.parentElement.append(note);});
 motion.addEventListener('change',()=>{if(motion.matches)video.pause();});
 if(motion.matches){video.autoplay=false;video.pause();}else play();sync();
 // Reveal once; content remains visible when observers or JavaScript are unavailable.
 if('IntersectionObserver'in window&&!motion.matches){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('eb-reveal');observer.unobserve(entry.target);}}),{threshold:.12});document.querySelectorAll('.categories-section .section-header,.how-it-works-section,.featured-section .section-header').forEach(node=>observer.observe(node));}
})();
