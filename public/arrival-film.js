import {label} from './locale-label.js';
import {createPlaybackQualityMonitor} from './playback-quality.js';
import {interiorStart,interiorChapters} from './film-timeline.js';

/** A pre-rendered film avoids running the architectural scene on visitors' GPUs.
 * Playback intent survives visibility pauses, but never overrides a user pause.
 */
export function mountArrivalFilm(root) {
  const video=root.querySelector('[data-arrival-film]');
  const toggle=root.querySelector('[data-film-toggle]');
  const title=root.querySelector('[data-arrival-title]');
  const caption=root.querySelector('[data-chapter]');
  const quality=root.querySelector('[data-film-quality]');
  const qualityStatus=root.querySelector('[data-quality-status]');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const connection=navigator.connection;
  const lifecycle=new AbortController();
  const signal=lifecycle.signal;
  let visible=false,disposed=false,failed=false;
  let wanted=!motion.matches&&!connection?.saveData;
  let attempt=0;
  let resumeTime=0,highFailed=false,autoLimited=false;
  const playbackQuality=createPlaybackQualityMonitor();
  const qualityTimers=new Set();
  video.muted=true;
  root.dataset.filmStage='render';

  function updateStage() {
    const time=video.currentTime;
    root.dataset.filmStage=failed?'render':time<3.8?'plan':time>=interiorStart?'interior':'render';
    const chapter=failed?null:[...interiorChapters].reverse().find(value=>time>=value.start);
    const text=label(chapter?.label||'تصوّر معماري ثلاثي الأبعاد');
    if(caption&&caption.textContent!==text)caption.textContent=text;
  }

  function showActions() {title.hidden=false;root.classList.add('scene-ready');}
  function updateButton() {
    const playing=!video.paused&&!video.ended;
    toggle.textContent=label(playing?'إيقاف المقدمة مؤقتًا':video.ended?'إعادة تشغيل المقدمة':'تشغيل المقدمة');
    root.dataset.playback=failed?'unavailable':playing?'playing':'paused';
  }
  function fallback() {
    if(video.dataset.rendition==='4k'&&!highFailed) {
      highFailed=true;resumeTime=video.currentTime;attempt++;
      video.pause();video.removeAttribute('src');video.load();
      quality.value='hd';
      qualityStatus.textContent=label('تعذّر تشغيل 4K. تم استخدام HD.');
      reconcile();
      return;
    }
    failed=true;wanted=false;attempt++;
    quality.disabled=true;
    updateStage();
    video.pause();video.hidden=true;toggle.hidden=true;
    showActions();updateButton();
  }
  async function chooseSource() {
    const highCodec=!!video.canPlayType('video/webm; codecs="vp09.00.51.08"');
    let high=quality.value==='4k'&&highCodec&&!highFailed;
    // The original 4K source is opt-in on phones. Large screens may select it
    // automatically only when the decoder reports smooth 4K60 playback.
    if(quality.value==='auto'&&highCodec&&!highFailed&&!autoLimited&&!connection?.saveData&&innerWidth*(devicePixelRatio||1)>=2560&&(!connection||!connection.downlink||connection.downlink>=5)&&navigator.mediaCapabilities?.decodingInfo) {
      let timer;
      try {
        const result=await Promise.race([
          navigator.mediaCapabilities.decodingInfo({type:'file',video:{contentType:'video/webm; codecs="vp09.00.51.08"',width:3840,height:2160,bitrate:3400000,framerate:60}}),
          new Promise(resolve=>{timer=setTimeout(()=>resolve(null),1500);qualityTimers.add(timer);}),
        ]);
        high=!!result?.supported&&!!result?.smooth;
      } catch {high=false;}
      finally {clearTimeout(timer);qualityTimers.delete(timer);}
    }
    return high?{url:video.getAttribute('data-src-4k'),codec:'video/webm; codecs="vp09.00.51.08"',name:'4k'}:
      {url:video.dataset.src,codec:'video/webm; codecs="vp9"',name:'hd'};
  }
  async function reconcile() {
    const token=++attempt;
    if(disposed||!visible||document.hidden||!wanted||failed) {playbackQuality.reset();video.pause();updateButton();return;}
    if(!video.getAttribute('src')) {
      const source=await chooseSource();
      if(token!==attempt||disposed||!visible||document.hidden||!wanted) return;
      if(!video.canPlayType(source.codec)) {fallback();return;}
      video.dataset.rendition=source.name;
      video.src=source.url;
    }
    try {
      await video.play();
      // A delayed play promise must not restart a hidden or disposed element.
      if(disposed||!visible||document.hidden||!wanted) video.pause();
    } catch(error) {
      if(token!==attempt||disposed) return;
      if(error.name==='NotSupportedError') {fallback();return;}
      wanted=false;showActions();
    }
    updateButton();
  }
  toggle.addEventListener('click',()=>{
    if(wanted&&!video.ended) {wanted=false;attempt++;video.pause();showActions();}
    else {
      if(video.ended) video.currentTime=0;
      wanted=true;title.hidden=true;root.classList.remove('scene-ready');
      reconcile();
    }
    updateButton();
  },{signal});
  quality.addEventListener('change',()=>{
    resumeTime=video.currentTime;highFailed=false;autoLimited=false;playbackQuality.reset();attempt++;
    qualityStatus.textContent='';video.pause();video.removeAttribute('src');video.load();
    reconcile();
  },{signal});
  video.addEventListener('loadedmetadata',()=>{
    playbackQuality.reset();
    if(resumeTime>0){video.currentTime=Math.min(resumeTime,Math.max(0,video.duration-.05));resumeTime=0;}
  },{signal});
  video.addEventListener('loadeddata',()=>{root.classList.add('film-loaded');updateStage();},{signal});
  video.addEventListener('timeupdate',updateStage,{signal});
  video.addEventListener('play',()=>{playbackQuality.reset();updateButton();},{signal});
  video.addEventListener('pause',()=>{playbackQuality.reset();updateButton();},{signal});
  video.addEventListener('seeking',()=>playbackQuality.reset(),{signal});
  video.addEventListener('timeupdate',()=>{
    const active=quality.value==='auto'&&video.dataset.rendition==='4k'&&!autoLimited&&!disposed&&visible&&!document.hidden&&wanted&&!failed&&!video.paused&&!video.ended&&!video.seeking;
    if(!active||typeof video.getVideoPlaybackQuality!=='function') {playbackQuality.reset();return;}
    let counters;
    try {counters=video.getVideoPlaybackQuality();} catch {playbackQuality.reset();return;}
    if(!playbackQuality.sample({active,now:performance.now(),total:counters?.totalVideoFrames,dropped:counters?.droppedVideoFrames})) return;
    // Keep Auto selected, preserve position and switch only once per selection.
    // Explicit manual 4K never enters this branch.
    autoLimited=true;resumeTime=video.currentTime;attempt++;
    playbackQuality.reset();video.pause();video.removeAttribute('src');video.load();
    qualityStatus.textContent=label('تم استخدام HD لتشغيل أكثر سلاسة.');
    reconcile();
  },{signal});
  video.addEventListener('ended',()=>{wanted=false;showActions();updateButton();},{signal});
  video.addEventListener('error',fallback,{signal});
  const preferenceChanged=()=>{
    if(motion.matches||connection?.saveData) {wanted=false;showActions();}
    reconcile();
  };
  motion.addEventListener('change',preferenceChanged,{signal});
  connection?.addEventListener('change',preferenceChanged,{signal});
  document.addEventListener('visibilitychange',reconcile,{signal});
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;reconcile();});
  observer.observe(root);
  window.addEventListener('pageshow',reconcile,{signal});
  window.addEventListener('pagehide',event=>{
    playbackQuality.reset();
    attempt++;video.pause();
    if(event.persisted) return;
    disposed=true;lifecycle.abort();observer.disconnect();
    for(const timer of qualityTimers)clearTimeout(timer);
    qualityTimers.clear();
    video.removeAttribute('src');video.load();
  },{signal});
  if(!video.dataset.src) {fallback();return;}
  if(!wanted) showActions();
  else title.hidden=true;
  toggle.disabled=false;
  quality.querySelector('[value="4k"]').disabled=!video.canPlayType('video/webm; codecs="vp09.00.51.08"');
  updateButton();
}
