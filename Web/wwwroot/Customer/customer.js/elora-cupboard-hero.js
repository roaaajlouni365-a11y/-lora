(()=>{'use strict';
const stage=document.querySelector('main>section.el-story');if(!stage)return;
const src='/Share/hero-media/elora-brand-film-9.mp4';
stage.className='el-story el-video-hero';stage.removeAttribute('aria-labelledby');stage.setAttribute('aria-label','Élora brand film');
let video=stage.querySelector('.el-hero-film'),button=stage.querySelector('.el-hero-playback');
if(!video||!button){
 video=document.createElement('video');video.className='el-hero-film';video.autoplay=true;video.muted=true;video.loop=true;video.playsInline=true;video.preload='auto';
 button=document.createElement('button');button.className='el-hero-playback';button.type='button';stage.replaceChildren(video,button);
}
video.removeAttribute('poster');video.muted=true;video.playsInline=true;
if(video.getAttribute('src')!==src&&video.querySelector('source')?.getAttribute('src')!==src){
 video.removeAttribute('src');video.replaceChildren();video.src=src;video.load();
}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function sync(){const paused=video.paused;button.textContent=paused?'▶':'Ⅱ';button.setAttribute('aria-label',paused?'Play background video':'Pause background video');}
function play(){const p=video.play();if(p&&p.catch)p.catch(sync);}
button.addEventListener('click',()=>{if(video.paused)play();else video.pause();});
video.addEventListener('play',sync);video.addEventListener('pause',sync);video.addEventListener('error',()=>{button.hidden=true;});
motion.addEventListener?.('change',()=>{if(motion.matches)video.pause();else play();});
if(motion.matches){video.autoplay=false;video.pause();}else play();sync();
})();