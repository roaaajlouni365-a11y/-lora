/* About: plays the film quietly, shows the name on its closing cream, then starts again. */
(function(){
'use strict';
const page=document.querySelector('.af');if(!page)return;
const arabic=localStorage.getItem('eb-lang')==='ar';
// The page carries its own Arabic, so it does not wait for the translation service.
if(arabic){
 document.documentElement.dir='rtl';document.documentElement.lang='ar';document.title='إيلورا | من نحن';document.querySelector('title').classList.add('notranslate');
 page.querySelectorAll('[data-ar]').forEach(node=>{node.textContent=node.dataset.ar;node.lang='ar';node.classList.add('notranslate');node.setAttribute('translate','no');});
 page.querySelectorAll('[data-ar-label]').forEach(node=>node.setAttribute('aria-label',node.dataset.arLabel));
}
const film=page.querySelector('.af-film'),video=film.querySelector('video'),play=film.querySelector('.af-play'),sound=film.querySelector('.af-sound');
const CLOSING=8.65,HOLD=2200; // seconds at which the picture has faded to cream; pause on the name before starting again
let wanted=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,again=0;

function start(){clearTimeout(again);video.play().catch(()=>{if(video.paused&&!video.ended){wanted=false;reflect();}});}
function reflect(){play.setAttribute('aria-pressed',String(wanted));sound.setAttribute('aria-pressed',String(!video.muted));}
function restart(){video.currentTime=0;film.classList.remove('is-closing');start();}
function sync(){
 clearTimeout(again);
 if(!wanted||!visible){video.pause();return;}
 if(video.ended)again=setTimeout(restart,HOLD);else start();
}
video.addEventListener('timeupdate',()=>film.classList.toggle('is-closing',video.currentTime>=CLOSING));
video.addEventListener('ended',sync);
play.addEventListener('click',()=>{wanted=!wanted;reflect();if(wanted&&video.ended)restart();else sync();});
sound.addEventListener('click',()=>{video.muted=!video.muted;reflect();});
// No need to keep decoding while the visitor reads below.
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:.05}).observe(film);
reflect();
})();
