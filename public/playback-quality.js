/** Local playback policy, independent of the DOM. A warm-up and minimum sample
 * keep metadata loading, seeks and a single late frame from changing quality.
 * No timer, network request, persistent storage or telemetry is created here.
 */
export function createPlaybackQualityMonitor() {
  const warmupMs=750,windowMs=1800,minFrames=30,maxDroppedRatio=.15;
  let started=null,baseline=null;
  function reset() {started=null;baseline=null;}
  function sample({active,now,total,dropped}) {
    if(!active||!Number.isFinite(now)||!Number.isSafeInteger(total)||!Number.isSafeInteger(dropped)||total<0||dropped<0||dropped>total) {reset();return false;}
    if(started===null) started=now;
    if(now<started||baseline&&(now<baseline.now||total<baseline.total||dropped<baseline.dropped)) {reset();started=now;return false;}
    if(now-started<warmupMs) return false;
    if(!baseline) {baseline={now,total,dropped};return false;}
    const frames=total-baseline.total,late=dropped-baseline.dropped;
    if(late>frames) {reset();return false;}
    if(now-baseline.now<windowMs||frames<minFrames) return false;
    const shouldDowngrade=late/frames>maxDroppedRatio;
    baseline={now,total,dropped};
    return shouldDowngrade;
  }
  return {sample,reset};
}
