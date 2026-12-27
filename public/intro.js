import {label} from './locale-label.js';
import {mountArrivalFilm} from './arrival-film.js';

export function mountIntro(root) {
if(!root||root.dataset.mounted)return;
root.dataset.mounted='true';
if(root?.dataset.intro==='arrival') mountArrivalFilm(root);
else if(root) {
  const intro=root.dataset.intro==='arrival';
  let canvas=root.querySelector('[data-canvas]');
  let sceneHandle=null, generation=0, active=true;
  const labels=root.querySelector('[data-labels]');
  const title=root.querySelector('[data-arrival-title]');
  const replay=root.querySelector('[data-intro-replay]');
  const chapter=root.querySelector('[data-chapter]');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  function completed() {
    if(title) title.hidden=false;
    if(replay) replay.hidden=false;
    if(labels) labels.hidden=false;
    if(chapter) chapter.textContent='';
    root.classList.add('scene-ready');
  }
  function unavailable() {
    canvas.hidden=true;
    if(labels) labels.hidden=true;
    root.classList.add('scene-unavailable');
    if(intro) {
      completed();
      replay.hidden=true;
    } else canvas.closest('.tour-frame').hidden=true;
  }
  const lifecycle=new AbortController();
  const entrance=intro?title:root.querySelector('.studio-copy');
  let entranceMotion=null, entrancePlayed=false;
  const entranceObserver=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting) {
      entranceMotion?.cancel();
      return;
    }
    if(entrancePlayed||motion.matches) return;
    entrancePlayed=true;
    entranceMotion=entrance.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],
      {duration:220,easing:'cubic-bezier(.23,1,.32,1)'});
  });
  if(entrance) entranceObserver.observe(entrance);
  motion.addEventListener('change',()=>{if(motion.matches) entranceMotion?.cancel();},{signal:lifecycle.signal});
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState!=='visible') entranceMotion?.cancel();
  },{signal:lifecycle.signal});
  function loadScene() {
    const request=++generation;
    import('./tour-scene.js').then(({makeTour})=>{
      if(lifecycle.signal.aborted||!active||request!==generation) return;
      const scene=sceneHandle=makeTour(canvas,labels?[...labels.children]:[],{
        chapter:value=>{if(chapter) chapter.textContent=label(value);},
        overview:completed,entered:()=>{},unavailable,
      });
      if(intro&&!motion.matches) scene.start();
      else scene.overview();
      replay?.addEventListener('click',()=>{
        if(motion.matches||canvas.hidden) return;
        title.hidden=true;replay.hidden=true;
        root.classList.remove('scene-ready');
        scene.start();
      },{signal:lifecycle.signal});
      if(motion.matches&&replay) replay.hidden=true;
    }).catch(()=>{if(!lifecycle.signal.aborted) unavailable();});
  }
  root.addEventListener('lyra-flow-active',event=>{
    active=event.detail.active;generation++;
    if(!active){sceneHandle?.dispose();sceneHandle=null;entranceMotion?.cancel();}
    else if(!sceneHandle){const fresh=canvas.cloneNode();canvas.replaceWith(fresh);canvas=fresh;loadScene();}
  });
  const loadObserver=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting) return;
    loadObserver.disconnect();
    loadScene();
  });
  loadObserver.observe(canvas);
  window.addEventListener('pagehide',event=>{
    entranceMotion?.cancel();
    if(event.persisted) return;
    lifecycle.abort();
    loadObserver.disconnect();
    entranceObserver.disconnect();
  },{signal:lifecycle.signal});
}

}
