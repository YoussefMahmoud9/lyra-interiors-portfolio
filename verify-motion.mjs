import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as three from './public/three.module.min.js';
import * as catalog from './public/design-catalog.js';
const noOp=()=>{};
const context=new Proxy({createImageData:(width,height)=>({data:new Uint8ClampedArray(width*height*4)})},{
  get:(target,key)=>target[key]||noOp,
});
const events={addEventListener:noOp,removeEventListener:noOp};
globalThis.document={...events,visibilityState:'visible',documentElement:{dataset:{theme:'dark'}},createElement:()=>({getContext:()=>context})};
globalThis.window={...events,devicePixelRatio:1};
globalThis.matchMedia=()=>({...events,matches:false});
globalThis.ResizeObserver=class {observe(){} disconnect(){}};
globalThis.IntersectionObserver=class {constructor(callback){this.callback=callback;} observe(){this.callback([{isIntersecting:true}]);} disconnect(){}};
class Renderer {
  shadowMap={};
  setPixelRatio(){}
  setSize(){}
  render(){}
  dispose(){}
}
globalThis.sceneHarness={three:{...three,WebGLRenderer:Renderer},catalog};
const src=(await readFile(new URL('./public/tour-scene.js',import.meta.url),'utf8'))
 .replace("import * as T from './three.module.min.js';",'const T=globalThis.sceneHarness.three;')
 .replace("import {designer,exteriorRooms,colorHex} from './design-catalog.js';",'const {designer,exteriorRooms,colorHex}=globalThis.sceneHarness.catalog;')
 .replace(/return \{start,overview,enter,enterRoom,finish,inspect(?:,dispose)?\};/,'return {enter,enterRoom,inspect,camera,propertyRoutes};');
let queue,now=0;
globalThis.requestAnimationFrame=callback=>{queue=callback;return 1;};
globalThis.cancelAnimationFrame=()=>{queue=null;};
const {makeTour}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
const canvas={...events,clientWidth:1024,clientHeight:680,dataset:{}};
const chapters=[];
let arrived=0;
const scene=makeTour(canvas,[],{chapter:value=>chapters.push(value),entered:()=>arrived++});
for(const id of Object.keys(catalog.properties).filter(id=>!['space-only','other'].includes(id))) {
  chapters.length=0;
  const before=arrived;
  scene.enter(id,false);
  for(let step=0;queue&&step<500;step++) {
    const run=queue;
    queue=null;
    run(now+=220);
    assert.ok(scene.camera.position.toArray().every(Number.isFinite),id);
  }
  assert.equal(arrived,before+1,id+' reaches the brief once');
  assert.equal(chapters.length,scene.propertyRoutes[id].length,id+' completes all chapters');
  assert.equal(canvas.dataset.animationActive,'false');
}
scene.enter('villa',false);
const previous=arrived;
scene.enter('villa',true);
assert.equal(arrived,previous+1);
assert.equal(queue,null);
assert.equal(chapters.at(-1),'جهّز طلب التصميم');
scene.enterRoom('kitchen',true,{floor:'SPC'});
assert.ok(scene.camera.position.toArray().every(Number.isFinite));
console.log('PASS: 11 property routes, all chapters, finite camera positions, clean completion, skip, and room editor.');
// Camera controls must remain bounded, interruptible and finite.
scene.enterRoom('bedroom',true,{floor:'SPC'});
scene.inspect('detail',true);
assert.equal(canvas.dataset.cameraView,'detail');
const detailPose=scene.camera.position.clone();
scene.inspect('inside',true);
assert.equal(canvas.dataset.cameraView,'inside');
assert.ok(detailPose.distanceTo(scene.camera.position)>.5);
for(let i=0;i<30;i++) {scene.inspect('left',true);scene.inspect('in',true);}
assert.ok(scene.camera.position.x>106 && scene.camera.position.x<114);
assert.ok(scene.camera.position.z<3.6 && scene.camera.position.z>-2.2);
scene.inspect('inside',false);
assert.equal(canvas.dataset.animationActive,'true');
scene.inspect('detail',true);
assert.equal(queue,null);
assert.equal(canvas.dataset.animationActive,'false');
assert.ok(scene.camera.position.toArray().every(Number.isFinite));
console.log('PASS: camera view, detail, rotation and zoom bounds, keyboard/reduced-motion settle and interruption.');
