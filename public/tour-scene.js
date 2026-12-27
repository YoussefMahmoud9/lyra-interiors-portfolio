import * as T from './three.module.min.js';
import {designer,exteriorRooms,colorHex} from './design-catalog.js';

const positions = [
  ['villa',-13,7],['townhouse',13,7],['penthouse',-14,-9],['apartment',14,-9],
  ['shop',-13,-25],['chalet',13,-25],['chalet-garden',-13,-41],
  ['roof-apartment',13,-41],['roof',-13,-57],['garden',13,-57],['land',0,-73],
];
const vector = (x,y,z) => new T.Vector3(x,y,z);
const smooth = n => n*n*(3-2*n);
const clamp = n => Math.min(1,Math.max(0,n));
const propertyRoutes = {
  villa:['garage','garden','entry','dining','guest-bath','stairs','bedroom','roof-view'],
  townhouse:['garage','entry','dining','stairs','bedroom','balcony-view'],
  apartment:['lobby','lift','entry','kitchen','bedroom','balcony-view'],
  penthouse:['lobby','lift','entry','dining','bedroom','roof-view'],
  'roof-apartment':['lobby','lift','entry','bedroom','roof-view'],
  chalet:['entry','bedroom','balcony-view'],
  'chalet-garden':['garden','entry','bedroom','balcony-view'],
  shop:['storefront','entry','retail'],
  garden:['garden','garden-path'],
  roof:['entry','roof-view'],
  land:['boundary','plot-view'],
};

function grain(base,contrast,stripes=false) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');
  const tint=new T.Color(base).getRGB(new T.Color(),T.SRGBColorSpace);
  const image=ctx.createImageData(128,128);
  let seed=7161;
  for(let i=0;i<image.data.length;i+=4) {
    seed=(1664525*seed+1013904223)>>>0;
    const x=i/4%128;
    const shade=1-contrast/2+(seed/4294967296)*contrast+(stripes?Math.sin(x*.46)*.10:0);
    image.data[i]=Math.min(255,255*tint.r*shade);
    image.data[i+1]=Math.min(255,255*tint.g*shade);
    image.data[i+2]=Math.min(255,255*tint.b*shade);
    image.data[i+3]=255;
  }
  ctx.putImageData(image,0,0);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  return map;
}

const wallFinishes={
  'دهان مطفي':[null,.91],'ميكروسيمنت':['cement',.78],'ورق حائط':['paper',.85],
  'ألواح خشب':['planks',.67],'كسوة حجر':['stone',.89],'بلاط سيراميك':['tiles',.32],
  'دهان بلاستيك':[null,.82],'دهان زيت':[null,.45],'لاكيه':[null,.24],
  'دهان نصف لامع':[null,.56],'دهان لامع':[null,.19],'ترافرتين':['bands',.69],
  'دهان ديكوري':['paper',.78],'جرافياتو':['bands',.91],'ستوكو':['cement',.88],'مارمورينو':['veins',.61],
  MDF:['planks',.69],HPL:['planks',.47],PVC:['paper',.42],WPC:['planks',.80],
  'رخام':['veins',.33],'جبس بورد':[null,.88],
};
const floorFinishes={
  'بورسلين':['#e4ded3','tiles',.38],'باركيه بلوط':['#bc946d','planks',.66],
  'رخام':['#f1ece7','veins',.31],'ترافرتين':['#d6b285','bands',.69],
  'ميكروسيمنت':['#a6a7a5','cement',.78],'حجر خارجي':['#ada28b','stone',.91],
  'نجيل':['#718650','grass',.96],
  'سيراميك':['#c7b49f','tiles',.52],SPC:['#a88465','planks',.71],Vinyl:['#c8c0b6','cement',.73],
  'جرانيت':['#797471','stone',.46],'لامينيت':['#b79171','planks',.54],
  LVT:['#a69b91','tiles',.67],HDF:['#bd9d83','planks',.74],
};
const counterFinishes={
  'رخام':['#eee8e0','veins',.31],'جرانيت':['#797471','stone',.46],'كوارتز':['#e9dcd0','cement',.39],
  Carrara:['#e0dfdc','veins',.36],Calacatta:['#f2e8d6','veins',.33],Statuario:['#f6f2ee','veins',.28],
  Emperador:['#7f6755','veins',.41],Galala:['#d5b68c','bands',.60],
  'ترافرتين':['#d6b285','bands',.69],Quartzite:['#acaba5','stone',.48],
};
const woodTints={'خشب بلوط':'#c8a27c','خشب جوز':'#624437','زان':'#c18b67','موسكي':'#dbbc83',
  'تيك':'#9b623c','ماهوجني':'#734138',MDF:'#a48c76',Plywood:'#c6a47e',HDF:'#826959'};
const bedroomTypes=['bedroom','master','master-dressing'];

function wheelFaceTexture() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.translate(64,64);
  function disc(radius,color) {
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.arc(0,0,radius,0,Math.PI*2);
    ctx.fill();
  }
  disc(64,'#212529');
  disc(53,'#30363b');
  disc(44,'#a8b0b6');
  disc(39,'#424c53');
  ctx.fillStyle='#c5cdd2';
  for(let i=0;i<5;i++) {
    ctx.beginPath();
    ctx.moveTo(-6,-10);
    ctx.lineTo(-9,-38);
    ctx.lineTo(3,-38);
    ctx.lineTo(6,-10);
    ctx.closePath();
    ctx.fill();
    ctx.rotate(Math.PI*2/5);
  }
  disc(13,'#9ca6ad');
  disc(6,'#59636b');
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

function finishTexture(pattern) {
  const canvas=document.createElement('canvas');
  const size=256;
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');
  let seed=1463;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  ctx.fillStyle='#f7f7f7';
  ctx.fillRect(0,0,size,size);
  if (pattern==='tiles'||pattern==='stone'||pattern==='planks') {
    const width=pattern==='planks'?25:64;
    const height=pattern==='planks'?110:pattern==='stone'?40:64;
    for(let y=0;y<size;y+=height) {
      for(let x=pattern==='stone'&&y/height%2?-width/2:0;x<size;x+=width) {
        const shade=Math.round(194+random()*55);
        ctx.fillStyle='rgb('+[shade,shade,shade].join(',')+')';
        ctx.fillRect(x,y,width,height);
        ctx.strokeStyle='#939393';
        ctx.lineWidth=pattern==='stone'?2:1;
        ctx.strokeRect(x,y,width,height);
      }
    }
  }
  if (pattern==='paper'||pattern==='planks'||pattern==='bands') {
    const vertical=pattern!=='bands';
    const lines=pattern==='paper'?12:46;
    for(let i=0;i<lines;i++) {
      ctx.fillStyle=i%3?'#42424216':'#3e3e3e30';
      const start=i*size/lines;
      ctx.fillRect(vertical?start:0,vertical?0:start,vertical?2:size,vertical?size:2);
    }
  }
  if (pattern==='veins') {
    for(let i=0;i<9;i++) {
      const y=i*52-105;
      ctx.beginPath();
      ctx.moveTo(-12,y);
      ctx.bezierCurveTo(67,y+93,141,y-22,270,y+130);
      ctx.strokeStyle=i%3?'#74747458':'#7d7d7d93';
      ctx.lineWidth=i%3?1.3:3;
      ctx.stroke();
    }
  }
  const marks=pattern==='grass'?850:pattern==='cement'?260:130;
  for(let i=0;i<marks;i++) {
    ctx.fillStyle=i%2?'#39393919':'#ffffff45';
    const x=random()*size,y=random()*size;
    if(pattern==='cement') {
      ctx.beginPath();
      ctx.ellipse(x,y,2+random()*9,2+random()*4,.4,0,Math.PI*2);
      ctx.fill();
    } else ctx.fillRect(x,y,1+random()*3,pattern==='grass'?2+random()*6:2);
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

export function makeTour(canvas, labels, events) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
  const unit=new T.BoxGeometry(1,1,1);
  const crown=new T.IcosahedronGeometry(1,2);
  const trunk=new T.CylinderGeometry(.09,.16,1,8);
  const materials=[];
  function surface(color,extra={}) {
    const material=new T.MeshStandardMaterial({color,roughness:.79,...extra});
    materials.push(material);
    return material;
  }
  function box(parent,material,x,y,z,w,h,d,cast=true) {
    const mesh=new T.Mesh(unit,material);
    mesh.scale.set(w,h,d);
    mesh.position.set(x,y,z);
    mesh.castShadow=cast;
    mesh.receiveShadow=true;
    parent.add(mesh);
    return mesh;
  }
  renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio||1));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.18;
  const scene=new T.Scene();
  scene.background=new T.Color('#c7d7dd');
  scene.fog=new T.Fog('#c7d7dd',78,178);
  const camera=new T.PerspectiveCamera(54,1,.08,230);
  const light=new T.DirectionalLight('#fff0d8',2.6);
  light.position.set(-31,46,31);
  light.target.position.set(0,0,-24);
  light.castShadow=true;
  light.shadow.mapSize.set(1024,1024);
  Object.assign(light.shadow.camera,{left:-39,right:39,top:49,bottom:-51,near:1,far:120});
  light.shadow.bias=-.00035;
  light.shadow.normalBias=.025;
  const skyLight=new T.HemisphereLight('#d8e9f3','#b3a088',1.9);
  // A broad fill separates silhouettes, as in Aqari's spatial explorer.
  const fillLight=new T.DirectionalLight('#e2e9e6',.7);
  fillLight.position.set(25,18,-30);
  scene.add(light,light.target,skyLight,fillLight);

  const stone=surface('#fff',{map:grain('#ddd0b9',.16)});
  const plaster=surface('#e9e4d9');
  const slab=surface('#b5a997');
  const sand=surface('#bdab86');
  const road=surface('#fff',{map:grain('#55585b',.2)});
  road.map.repeat.set(3,24);
  const trim=surface('#2a3233',{metalness:.28});
  const glass=surface('#5d7b83',{roughness:.24,metalness:.23});
  const wood=surface('#fff',{map:grain('#806048',.19,true)});
  const path=surface('#ad9e87');
  const grass=surface('#74805a');
  const darkGrass=surface('#546b4b');
  const leaves=[surface('#566f47'),surface('#819462'),surface('#65794d')];
  const bark=surface('#624c34');
  const water=surface('#488c9a',{roughness:.2,metalness:.24});
  const fabric=surface('#d6c3a5');
  const interiorFloor=surface('#fff',{map:grain('#c1a182',.15,true)});
  interiorFloor.map.repeat.set(4,2);
  const accent=surface('#80745d');
  const warm=surface('#faf1d6',{emissive:'#e2ac60',emissiveIntensity:.22});
  const whiteLine=surface('#d6cabb');
  const curbPlant=surface('#4a674c');

  function plant(parent,x,z,height=3,variant=0) {
    const stem=new T.Mesh(trunk,bark);
    stem.scale.set(.8,height*.65,.8);
    stem.position.set(x,height*.32,z);
    stem.castShadow=true;
    parent.add(stem);
    for(let i=0;i<5;i++) {
      const leaf=new T.Mesh(crown,leaves[(i+variant)%3]);
      const spread=i<4?.30:.27;
      const angle=i*2.39;
      leaf.scale.set(height*spread,height*(spread*.89),height*(spread*.93));
      leaf.position.set(x+Math.sin(angle)*height*.21,height*(.58+i*.071),z+Math.cos(angle)*height*.18);
      leaf.castShadow=true;
      leaf.receiveShadow=true;
      parent.add(leaf);
    }
  }

  const outside=new T.Group();
  scene.add(outside);
  const lobbyLight=new T.PointLight('#fff1dc',15,8,1.8);
  lobbyLight.visible=false;
  outside.add(lobbyLight);
  box(outside,grass,0,-.25,-23,128,.46,142,false);
  box(outside,road,0,-.035,-23,8,.10,109,false);
  for(const x of [-4.6,4.6]) {
    box(outside,path,x,.02,-25,1.5,.14,94,false);
    box(outside,slab,x*.865,.05,-25,.16,.20,94,false);
    for(let z=17;z>-67;z-=6) {
      plant(outside,x*1.34,z,2.4+(Math.abs(z)%4)*.28,Math.abs(z)%3);
      for(let i=0;i<3;i++) {
        const shrub=new T.Mesh(crown,curbPlant);
        shrub.position.set(x*1.57,.32,z-1.5-i*.46);
        shrub.scale.set(.43,.38+i*.05,.51);
        shrub.castShadow=true;
        outside.add(shrub);
      }
      box(outside,trim,x*1.10,1.48,z-2,.10,2.9,.10);
      box(outside,warm,x*1.10,2.98,z-2,.28,.14,.44,false);
    }
  }
  for(let z=13;z>-71;z-=5) box(outside,whiteLine,0,.021,z,.09,.01,1.8,false);

  const wheelRadius=.30;
  const tire=new T.CylinderGeometry(wheelRadius,wheelRadius,.22,20).rotateZ(Math.PI/2);
  const tireRubber=surface('#202529',{roughness:.95});
  const tireFace=surface('#fff',{map:wheelFaceTexture(),roughness:.72});
  const wheelMaterials=[tireRubber,tireFace,tireFace];
  const skin=[surface('#b9805b'),surface('#d1a580'),surface('#76492f')];
  const clothing=[surface('#d6ccad'),surface('#415d65'),surface('#6c6953'),surface('#7d503d')];
  const walkers=[];
  for(let i=0;i<8;i++) {
    const group=new T.Group();
    const side=i%2?1:-1;
    group.rotation.y=side>0?Math.PI:0;
    group.scale.setScalar(.91+(i%4)*.047);
    outside.add(group);
    const head=new T.Mesh(crown,skin[i%skin.length]);
    head.scale.set(.112,.139,.106);
    head.position.set(0,1.62,.018);
    head.castShadow=true;
    group.add(head);
    box(group,clothing[i%4],0,1.16,0,.32,.49,.20);
    box(group,trim,0,.86,0,.27,.14,.20);
    const limbs=[];
    for(const sign of [-1,1]) for(const arm of [true,false]) {
      const hinge=new T.Group();
      hinge.position.set(sign*(arm?.205:.077),arm?1.39:.86,0);
      group.add(hinge);
      box(hinge,arm?clothing[i%4]:trim,0,arm?-.21:-.36,0,arm?.095:.12,arm?.43:.71,.115);
      box(hinge,arm?skin[i%skin.length]:trim,0,arm?-.46:-.74,arm?0:.055,.102,.093,arm?.105:.23);
      limbs.push({hinge,phase:sign*(arm?1:-1)});
    }
    walkers.push({group,limbs,side,start:4-i*10,speed:.79+(i%3)*.21});
  }
  const cars=[];
  for(const [i,color] of ['#9d9fa5','#293842','#b6a18a','#4d5750'].entries()) {
    const group=new T.Group();
    const lane=i%2?1:-1;
    const paint=surface(color,{roughness:.27,metalness:.36});
    group.rotation.y=lane>0?Math.PI:0;
    outside.add(group);
    box(group,paint,0,.55,0,1.76,.53,3.72);
    box(group,paint,0,.91,-.22,1.45,.48,1.88);
    for(const sign of [-1,1]) {
      box(group,glass,sign*.737,.97,-.22,.04,.27,1.45);
      box(group,warm,sign*.62,.57,1.872,.42,.15,.045,false);
      box(group,surface('#912f29',{emissive:'#5f211b'}),sign*.65,.57,-1.872,.37,.13,.044,false);
    }
    const screen=box(group,glass,0,1.01,.733,1.36,.31,.045);
    screen.rotation.x=-.36;
    const wheels=[];
    for(const x of [-.83,.83]) for(const z of [-1.16,1.16]) {
      const wheel=new T.Mesh(tire,wheelMaterials);
      wheel.position.set(x,wheelRadius+.01,z);
      wheel.castShadow=true;
      group.add(wheel);
      wheels.push(wheel);
    }
    cars.push({group,wheels,lane,start:-8-i*15,speed:2.5+i*.34});
  }
  function moveStreet(time) {
    const cycle=(value,length)=>((value%length)+length)%length;
    for(const {group,limbs,side,start,speed} of walkers) {
      const stride=time*5.8+start;
      group.position.set(side*4.91,.11+Math.abs(Math.sin(stride))*.024,cycle(start-time*speed*side+72,87)-72);
      for(const {hinge,phase} of limbs) hinge.rotation.x=Math.sin(stride)*.39*phase;
    }
    for(const {group,wheels,lane,start,speed} of cars) {
      group.position.set(lane*2.46,.01,cycle(start-time*speed*lane+73,87)-73);
      // Both lane headings travel along the car's local +Z axis.
      const roll=time*speed/wheelRadius;
      for(const wheel of wheels) wheel.rotation.x=roll;
    }
  }

  const gates=[];
  for(const sign of [-1,1]) {
    box(outside,stone,sign*4.25,1.75,17,1.05,3.5,1.3);
    box(outside,slab,sign*4.25,3.58,17,1.2,.24,1.45);
    box(outside,stone,sign*9.5,1.1,17,9,2.2,.45);
    box(outside,warm,sign*4.24,2.5,17.66,.29,.64,.07);
    const pivot=new T.Group();
    pivot.position.set(sign*3.73,0,17);
    outside.add(pivot);
    for(let i=0;i<11;i++) box(pivot,trim,-sign*(.16+i*.33),1.32,0,.085,2.52,.10);
    for(const y of [.35,2.32]) box(pivot,trim,-sign*1.79,y,0,3.6,.12,.12);
    gates.push({pivot,sign});
  }

  function pool(group,x,z,w,d) {
    box(group,slab,x,.06,z,w+.43,.14,d+.43);
    box(group,water,x,.14,z,w,.04,d,false);
    for(let i=0;i<3;i++) box(group,plaster,x-w*.32,.15+i*.017,z+d*.27-i*.24,w*.28,.035,.3,false);
  }
  function railing(group,width,y,z) {
    box(group,trim,0,y+1,z,width,.055,.09);
    for(let x=-width/2+.15;x<width/2;x+=.39) box(group,trim,x,y+.52,z,.045,1,.055);
  }
  function makeDoor(group,x,z,material=wood) {
    const pivot=new T.Group();
    pivot.position.set(x,0,z);
    group.add(pivot);
    box(pivot,material,.58,1.25,0,1.16,2.5,.09);
    box(pivot,trim,1.01,1.08,.065,.20,.06,.10);
    return pivot;
  }
  const lots=new Map();
  const tourSet=new T.Group();
  tourSet.position.set(158,0,0);
  tourSet.visible=false;
  scene.add(tourSet);
  for(const [id,x,z] of positions) {
    const group=new T.Group();
    group.position.set(x,0,z);
    group.rotation.y=x<0?Math.PI/2:x>0?-Math.PI/2:0;
    outside.add(group);
    const plot=id==='land'?sand:darkGrass;
    box(group,plot,0,.005,0,13,.09,13,false);
    const isOpen=['land','garden','roof'].includes(id);
    const isTall=['apartment','penthouse','roof-apartment'].includes(id);
    const floorCount=isTall?(id==='apartment'?4:3):['villa','townhouse'].includes(id)?2:1;
    let door=null, gardenGate=null;
    let entryHeight=0;
    if(id==='land') {
      for(const xx of [-5.5,5.5]) for(const zz of [-5.7,5.7]) box(group,wood,xx,.37,zz,.13,.74,.13);
      for(const zz of [-5.7,5.7]) box(group,slab,0,.18,zz,11,.04,.07,false);
    } else if(id==='garden'||id==='roof') {
      if(id==='roof') {
        box(group,stone,0,1.06,-.8,10,2.1,8.4);
        railing(group,9.8,2.1,3.35);
      }
      const offset=id==='roof'?2.13:0;
      const deck=new T.Group();
      deck.position.y=offset;
      group.add(deck);
      box(deck,path,0,.06,0,9,.12,7);
      pool(deck,2.25,.3,3.05,4.4);
      for(const px of [-3.9,-.8]) for(const pz of [-2.4,2.2]) box(deck,wood,px,1.28,pz,.13,2.55,.13);
      for(let i=0;i<11;i++) box(deck,wood,-3.9+i*.31,2.58,-.1,.12,.12,5.03);
      if(id==='garden') plant(deck,4.8,-3.7,3.2);
    } else {
      const width=id==='townhouse'?7.1:10.2;
      const side=(width-1.24)/2;
      const front=3.1;
      box(group,path,0,.06,4.65,3,.12,3.3,false);
      box(group,interiorFloor,0,.10,-.35,width,.20,7.1);
      box(group,stone,-width/2+.13,1.52,-.44,.26,3.03,7.08);
      box(group,stone,width/2-.13,1.52,-.44,.26,3.03,7.08);
      box(group,plaster,0,1.52,-3.97,width,3.03,.24);
      for(const sign of [-1,1]) {
        const cx=sign*(.62+side/2);
        box(group,stone,cx,.36,front,side,.72,.23);
        box(group,stone,cx,2.79,front,side,.48,.23);
        box(group,trim,cx,1.64,front,side,1.85,.19);
        box(group,glass,cx,1.64,front+.11,side-.25,1.64,.05);
        for(let k=1;k<4;k++) box(group,trim,cx-side/2+side*k/4,1.65,front+.145,.07,1.7,.055);
      }
      box(group,stone,0,2.79,front,1.3,.48,.24);
      box(group,trim,-.65,1.25,front,.09,2.5,.18);
      box(group,trim,.65,1.25,front,.09,2.5,.18);
      door=makeDoor(group,-.58,front, id==='shop'?glass:wood);
      for(let f=1;f<=floorCount;f++) {
        const y=f*3.04;
        const upperWidth=id==='penthouse'&&f===floorCount-1?width*.74:width;
        box(group,slab,0,y,-.26,upperWidth+.54,.25,7.34);
        if(f<floorCount) {
          const apartmentEntry=id==='apartment'&&f===floorCount-1;
          if(apartmentEntry) {
            entryHeight=y+.125;
            const upper=new T.Group();
            upper.position.y=entryHeight;
            group.add(upper);
            for(const side of [-1,1]) box(upper,stone,side*(width/2-.12),1.45,-.43,.24,2.88,6.74);
            box(upper,plaster,0,1.45,-3.74,width,2.88,.24);
            box(upper,stone,0,2.74,3.10,1.32,.42,.24);
            box(upper,fabric,-2.05,.43,-2.25,2.95,.66,1.07);
            box(upper,wood,-1.61,.23,-.84,2.4,.11,.90);
            door=makeDoor(upper,-.58,3.10);
          } else box(group,stone,0,y+1.45,-.42,upperWidth-.03,2.85,6.78);
          for(const sign of [-1,1]) {
            box(group,trim,sign*upperWidth*.23,y+1.48,3.01,upperWidth*.40,1.87,.14);
            box(group,glass,sign*upperWidth*.23,y+1.48,3.10,upperWidth*.38,1.70,.08);
            box(group,trim,sign*upperWidth*.23,y+1.48,3.18,.08,1.72,.1);
          }
          box(group,slab,0,y+.13,3.72,upperWidth*.91,.20,1.30);
          railing(group,upperWidth*.89,y+.19,4.34);
        }
      }
      if(id==='villa') {
        box(group,stone,-3.68,3.18,3.27,2.82,5.71,.46);
        for(let i=0;i<7;i++) box(group,wood,-4.76+i*.38,3.20,3.54,.10,5.70,.16);
        box(group,plaster,.74,3.25,3.64,6.33,.28,1.7);
        box(group,slab,1.72,6.25,3.46,5.65,.28,1.36);
        box(group,slab,4.52,3.24,3.9,.30,5.72,.39);
      }
      if(id==='townhouse') {
        for(const side of [-1,1]) box(group,wood,side*3.52,3.09,3.30,.31,5.96,.42);
        for(let i=0;i<5;i++) box(group,wood,2.01+i*.29,4.55,4.41,.08,2.72,.12);
      }
      if(id==='shop') {
        box(group,wood,0,3.30,3.54,width-.10,.52,.20);
        box(group,trim,0,2.95,4.02,width+.15,.09,1.18);
        for(let i=0;i<5;i++) box(group,warm,-3.8+i*1.9,2.88,4.02,.28,.035,.25);
      }
      if(id==='chalet'||id==='chalet-garden') {
        for(const sign of [-1,1]) {
          const roof=box(group,wood,sign*2.72,4.02,-.29,5.87,.20,8.14);
          roof.rotation.z=-sign*.31;
        }
        box(group,wood,0,3.20,3.69,width+.4,.13,1.75);
        for(const sign of [-1,1]) box(group,wood,sign*4.8,1.53,4.46,.13,3.06,.13);
      }
      if(id==='chalet-garden') pool(group,4.0,4.8,2.6,1.73);
      if(id==='villa'||id==='chalet-garden') {
        gardenGate=new T.Group();
        gardenGate.position.set(-.91,.12,6.28);
        group.add(gardenGate);
        for(let i=0;i<7;i++) box(gardenGate,wood,.13+i*.24,.50,0,.12,1,.07);
        box(gardenGate,trim,.87,.51,0,1.82,.11,.11);
        for(const x of [-1.0,1.0]) box(group,stone,x,.64,6.28,.20,1.28,.20);
        if(id==='villa') {
          box(group,wood,3.25,.50,5.02,1.65,.14,.55);
          for(const x of [2.56,3.94]) box(group,trim,x,.27,5.02,.10,.52,.45);
        }
      }
      if(id==='penthouse'||id==='roof-apartment') {
        const y=floorCount*3.04;
        entryHeight=y+.13;
        const loft=new T.Group();
        loft.position.y=entryHeight;
        group.add(loft);
        box(loft,interiorFloor,0,.07,-.72,7.4,.15,5.7);
        for(const sign of [-1,1]) {
          box(loft,glass,sign*3.64,1.45,-.75,.17,2.89,5.7);
          box(loft,glass,sign*2.14,1.45,2.10,3.09,2.90,.15);
        }
        box(loft,plaster,0,1.45,-3.58,7.41,2.89,.20);
        box(loft,slab,0,2.98,-.75,7.8,.24,6.10);
        box(loft,wood,0,2.73,2.10,1.2,.45,.15);
        box(loft,fabric,-1.64,.49,-2.58,2.92,.76,1.0);
        box(loft,wood,-1.26,.36,-1.20,1.74,.14,.73);
        door=makeDoor(loft,-.58,2.10,glass);
        railing(group,9.5,y+.12,3.31);
        box(group,grass,4.1,y+.18,.98,.89,.23,2.4);
      }
      box(group,accent,-2.35,.42,-1.2,2.9,.60,1.05);
      box(group,fabric,-2.35,.74,-1.62,2.93,.48,.25);
      box(group,wood,1.92,.54,-1.45,2.8,.10,1.2);
      box(group,trim,1.92,.30,-1.45,.16,.55,.82);
      box(group,warm,0,2.87,-.8,2.55,.06,.18);
      box(group,wood,-.75,1.79,-3.81,2.52,.95,.11);
      box(group,trim,-.75,1.80,-3.72,2.26,.72,.06);
      box(group,wood,-.75,.48,-3.54,3.16,.60,.66);
      box(group,fabric,-1.04,.22,-1.66,3.74,.05,2.96,false);
      box(group,fabric,-2.75,.95,-1.49,.45,.39,.29);
      box(group,plaster,-1.97,.95,-1.49,.42,.39,.29);
      plant(group,3.58,-3.17,1.55);
    }
    for(const s of [-1,1]) if(id!=='land') plant(group,s*5.6,4.9,2.3+(s+1)*.40);
    lots.set(id,{group,door,gardenGate,isOpen,entryHeight,anchor:group.localToWorld(vector(0,isTall?floorCount*3.04+2:3.9,1.4))});
  }

  const room=new T.Group();
  room.position.set(110,0,0);
  room.visible=false;
  scene.add(room);
  const roomPaint=surface('#e7dfd1');
  const roomGround=surface('#fff');
  const roomWood=surface('#fff');
  const roomCounter=surface('#fff');
  const roomTop=surface('#eae5d9');
  const ceilingTrim=surface('#f2ebde');
  const roomLightFace=surface('#fff2d8',{emissive:'#ffd89d',emissiveIntensity:.9});
  const finishTextures=new Map();
  box(room,roomGround,0,.05,-1,8,.12,10);
  const enclosure=new T.Group();
  room.add(enclosure);
  box(enclosure,roomPaint,-4,1.68,-1,.22,3.36,10);
  box(enclosure,roomPaint,4,1.68,-1,.22,3.36,10);
  box(enclosure,roomPaint,0,1.68,-5.9,8,3.36,.22);
  const ceilingPanel=box(room,roomTop,0,3.35,-1,8,.17,10);
  const ceilingFeatures=new T.Group();
  room.add(ceilingFeatures);
  const yardBoundary=new T.Group();
  room.add(yardBoundary);
  box(yardBoundary,roomPaint,0,.53,-5.85,7.8,.95,.20);
  for(const x of [-3.86,3.86]) box(yardBoundary,roomPaint,x,.53,-2,.20,.95,7.6);
  for(const x of [-2.35,2.35]) box(enclosure,roomPaint,x,1.65,3.7,3.2,3.3,.26);
  box(enclosure,roomPaint,0,2.96,3.7,1.44,.73,.24);
  const roomDoor=makeDoor(enclosure,-.58,3.7);
  box(enclosure,glass,1.5,1.73,-5.77,3.3,1.85,.06);
  box(enclosure,trim,1.5,1.73,-5.72,.07,1.87,.08);
  for(const x of [-3.86,3.86]) box(enclosure,plaster,x,.15,-1,.08,.16,9.7);
  box(enclosure,plaster,0,.15,-5.71,7.8,.16,.08);
  const roomLamp=new T.PointLight('#fff2d8',27,14,1.8);
  roomLamp.position.set(0,2.88,-1.5);
  const roomFill=new T.PointLight('#ffcc92',0,10,1.8);
  roomFill.position.set(-2.8,1.9,-4.1);
  const fixture=box(room,roomLightFace,0,3.18,-1.6,1.1,.09,.30,false);
  room.add(roomLamp,roomFill);

  const furnishings=new T.Group();
  const storage=new T.Group();
  room.add(furnishings,storage);
  function decorate(kind) {
    furnishings.clear();
    if(bedroomTypes.includes(kind)) {
      box(furnishings,roomWood,-1.3,.27,-3.42,2.45,.43,3.35);
      box(furnishings,fabric,-1.3,.59,-3.42,2.39,.24,3.24);
      box(furnishings,plaster,-1.3,.71,-4.55,1.88,.20,.57);
      box(furnishings,roomWood,-1.3,.95,-5.12,2.46,1.32,.18);
      box(furnishings,accent,-1.25,.155,-2.62,3.56,.05,3.82,false);
      box(furnishings,plaster,-1.25,.725,-3.08,2.36,.09,2.38);
      box(furnishings,roomWood,-3.0,.44,-4.32,.72,.8,.72);
      box(furnishings,warm,-3.0,1.03,-4.32,.38,.29,.38);
      box(furnishings,trim,-1.35,2.12,-5.71,1.17,.62,.06);
      box(furnishings,fabric,-1.35,2.12,-5.67,1.04,.49,.035);
    } else if(kind==='bathroom') {
      box(furnishings,plaster,-2.25,.36,-3.58,1.25,.56,2.2);
      box(furnishings,glass,-1.63,1.37,-3.9,.07,2.60,1.38);
      box(furnishings,roomWood,2.25,.57,-3.68,1.60,1.05,.61);
      box(furnishings,roomCounter,2.25,1.14,-3.68,1.62,.12,.68);
      box(furnishings,glass,2.25,1.86,-3.96,1.36,1.03,.055);
    } else if(kind==='retail') {
      for(const x of [-3.37,3.37]) {
        box(furnishings,roomWood,x,1.48,-2.35,.12,2.82,3.86);
        for(const y of [.34,1.0,1.66,2.32]) {
          box(furnishings,roomWood,x*.91,y,-2.35,.61,.11,3.86);
          for(const z of [-3.73,-2.52,-1.20]) box(furnishings,z<-3?fabric:accent,x*.89,y+.21,z,.34,.34,.48);
        }
      }
      box(furnishings,roomWood,.1,.50,-4.55,2.92,.94,.86);
      box(furnishings,roomCounter,.1,.99,-4.55,3.02,.11,.93);
      box(furnishings,trim,1.0,1.21,-4.59,.45,.35,.10);
    } else if(kind==='kitchen') {
      box(furnishings,roomWood,0,.53,-5,6.1,1.0,.79);
      box(furnishings,roomCounter,0,1.08,-5,6.19,.11,.86);
      box(furnishings,roomWood,1.3,.50,-1.82,2.9,.91,1.07);
      box(furnishings,roomCounter,1.3,1.01,-1.82,3.04,.14,1.24);
    } else if(!exteriorRooms.includes(kind)) {
      box(furnishings,fabric,-1.67,.43,-3.58,3.07,.69,1.2);
      box(furnishings,accent,-1.67,.84,-4.14,3.11,.51,.22);
      box(furnishings,roomWood,-1.13,.34,-1.61,2.12,.10,.9);
      box(furnishings,trim,-1.13,.18,-1.61,.21,.31,.72);
    }
  }

  let state='gate', currentRoom='', choices={}, animation=null, frame=null;
  let inView=false, suspended=false, disposed=false, needsResize=true;
  let viewAngle=0,viewDistance=1,viewMode='inside';
  const cameraTarget=vector(110.1,1.45,-4);
  const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
  const isVisible=()=>inView&&!suspended&&!disposed&&document.visibilityState==='visible';
  const aim=(position,target) => {camera.position.copy(position);cameraTarget.copy(target);camera.lookAt(target);};
  // The veil hides set changes; its progress shares the paused RAF clock.
  function veil(value) {
    canvas.style?.setProperty('--scene-veil',String(clamp(value)));
  }
  const gatePose=()=>aim(vector(0,2.15,26),vector(0,1.47,9));
  function draw() {
    if(!isVisible()) return;
    if(needsResize) {
      const {clientWidth:width,clientHeight:height}=canvas;
      if(width<2||height<2) return;
      renderer.setSize(width,height,false);
      camera.aspect=width/height;
      camera.updateProjectionMatrix();
      needsResize=false;
    }
    const zoom=state==='overview'&&camera.aspect>1.55?1.24:1;
    if(camera.zoom!==zoom) {camera.zoom=zoom;camera.updateProjectionMatrix();}
    renderer.render(scene,camera);
    if(state==='overview'&&labels.length) {
      const {clientWidth:width,clientHeight:height}=canvas;
      const placed=[];
      for(const label of labels) {
        const p=lots.get(label.dataset.lot)?.anchor.clone().project(camera);
        if(!p) continue;
        const w=label.offsetWidth,h=label.offsetHeight;
        if(!w||!h) continue;
        const x=Math.max(w/2+6,Math.min(width-w/2-6,width*(.5+p.x*.5)));
        const y=height*(.5-p.y*.5);
        const choices=[0,-1,1,-2,2,-3,3].map(n=>Math.max(h+12,Math.min(height-10,y+n*(h+5))));
        const left=x-w/2;
        const fits=anchor=>placed.every(r=>left+w+5<r.left||left>r.right+5||anchor-5<r.top||anchor-h-6>r.bottom+5);
        const anchor=choices.find(fits)??choices[0];
        placed.push({left,right:left+w,top:anchor-h-6,bottom:anchor-6});
        label.style.left=x+'px';
        label.style.top=anchor+'px';
      }
    }
  }
  function pause() {
    if(frame!==null) cancelAnimationFrame(frame);
    frame=null;
    if(animation) animation.last=null;
    canvas.dataset.animationActive='false';
  }
  function stop() {
    pause();
    animation=null;
  }
  function schedule() {
    if(!isVisible()||!animation||frame!==null) return;
    canvas.dataset.animationActive='true';
    frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=null;
    if(!isVisible()||!animation) {pause();return;}
    const current=animation;
    if(current.last!==null) current.elapsed+=Math.min(250,Math.max(0,now-current.last));
    current.last=now;
    const progress=clamp(current.elapsed/current.duration);
    current.step(progress);
    draw();
    if(progress<1) schedule();
    else {stop();current.done?.();}
  }
  function animate(duration,step,done) {
    stop();
    if(disposed) return;
    animation={duration,step,done,elapsed:0,last:null};
    step(0);
    draw();
    schedule();
  }
  function updateVisibility() {
    if(!isVisible()) {pause();return;}
    draw();
    schedule();
  }
  function overview() {
    stop();
    veil(0);
    state='overview';
    room.visible=false;
    tourSet.visible=false;
    outside.visible=true;
    lobbyLight.visible=false;
    for(const {pivot,sign} of gates) pivot.rotation.y=-sign*1.32;
    aim(vector(62,66,-2),vector(0,0,-30));
    events.overview();
    draw();
  }
  function start() {
    veil(0);
    state='tour';
    room.visible=false;
    tourSet.visible=false;
    outside.visible=true;
    lobbyLight.visible=false;
    events.chapter('٠١ / فتح البوابة');
    let last=-1;
    const chapters=['٠٢ / الفيلات والتاون هاوس','٠٣ / البنتهاوس والشقق','٠٤ / المحلات والشاليهات','٠٥ / الرووف والحدائق والأراضي'];
    const curve=new T.CatmullRomCurve3([
      vector(0,2.15,25),vector(0,1.7,12),vector(1.5,2.0,-4),vector(-1.35,2.1,-22),vector(.9,2.05,-41),vector(0,2.05,-62),
    ]);
    animate(15500,p=>{
      for(const {pivot,sign} of gates) pivot.rotation.y=-sign*1.32*smooth(clamp(p/.19));
      moveStreet(p*15.5);
      // Arc-length sampling keeps the dolly speed even between control points.
      const travel=smooth(clamp((p-.10)/.90));
      const pos=curve.getPointAt(travel);
      const chapter=Math.floor(clamp((p-.20)/.80)*3.999);
      if(p>.20&&chapter!==last) {last=chapter;events.chapter(chapters[chapter]);}
      const ahead=curve.getPointAt(Math.min(1,travel+.08));
      aim(pos,vector(ahead.x*.45,2.05,Math.min(pos.z-9,ahead.z)));
    },overview);
  }
  function entryShot(id,lot) {
    if(lot.gardenGate) lot.gardenGate.rotation.y=-1.45;
    const point=(x,y,z)=>lot.group.localToWorld(vector(x,y,z));
    const y=lot.entryHeight;
    lobbyLight.position.copy(point(.32,y+2.71,-1.27));
    lobbyLight.visible=!lot.isOpen;
    const front=id==='apartment'||!y?3.10:2.10;
    const before=y?point(.45,y+1.68,front+.92):point(1.4,2.0,8.2);
    const threshold=point(0,y+1.63,front+.52);
    const terrace=id==='roof';
    const inside=lot.isOpen?point(0,terrace?3.95:1.86,1.7):point(0,y+1.66,.48);
    const target=lot.isOpen?point(0,terrace?3.55:1.4,-2.0):point(-.6,y+1.33,-2.8);
    const focus=lot.isOpen?target:point(0,y+1.72,front);
    return p=>{
      if(lot.door) lot.door.rotation.y=1.36*smooth(clamp((p-.10)/.35));
      const position=p<.48?before.clone().lerp(threshold,smooth(p/.48)):
        threshold.clone().lerp(inside,smooth((p-.48)/.52));
      aim(position,focus.clone().lerp(target,smooth(p)));
    };
  }
  function dolly(point,from,to,lookFrom,lookTo=lookFrom) {
    const a=point(...from),b=point(...to),c=point(...lookFrom),d=point(...lookTo);
    return progress=>aim(a.clone().lerp(b,smooth(progress)),c.clone().lerp(d,smooth(progress)));
  }
  function circulationShot(name) {
    outside.visible=false;
    tourSet.visible=true;
    const at=(x,y,z)=>tourSet.localToWorld(vector(x,y,z));
    const lightRoom=new T.PointLight('#fff0d2',44,18,1.7);
    lightRoom.position.set(0,3.05,1.7);
    tourSet.add(lightRoom);
    box(tourSet,slab,0,.02,-2.7,10,.12,16);
    if(name==='garage') {
      box(tourSet,plaster,0,1.65,-7.2,10,3.3,.2);
      box(tourSet,plaster,-4.9,1.65,-2.6,.2,3.3,9);
      box(tourSet,slab,0,3.32,-2.6,10,.2,9);
      for(const x of [-3.7,-.5,3]) box(tourSet,whiteLine,x,.09,-2.7,.07,.02,5,false);
      const car=cars[0].group.clone();
      car.rotation.y=Math.PI;
      tourSet.add(car);
      const door=new T.Group();
      door.position.set(.90,.59,.63);
      car.add(door);
      box(door,trim,0,0,-.46,.065,.40,.94);
      box(door,glass,0,.34,-.46,.045,.30,.91);
      const cameraMove=dolly(at,[-3.3,1.7,4.2],[-1.85,1.72,1.45],[-1.8,.85,-.9],[-1.8,1.15,-2.6]);
      return p=>{
        const travel=smooth(clamp(p/.45))*2.15;
        car.position.set(-2.1,.08,1.2-travel);
        for(const part of car.children) if(part.geometry===tire) part.rotation.x=travel/wheelRadius;
        door.rotation.y=-1.05*smooth(clamp((p-.48)/.30));
        cameraMove(p);
      };
    }
    if(name==='stairs') {
      box(tourSet,plaster,-2.3,2.8,-2,.2,5.6,10);
      for(let i=0;i<12;i++) box(tourSet,interiorFloor,0,(i+1)*.125,2.5-i*.34,2.3,(i+1)*.25,.36);
      box(tourSet,interiorFloor,0,2.96,-3.5,4,.18,4);
      for(let i=0;i<12;i+=2) box(tourSet,trim,1.04,1+i*.25,2.5-i*.34,.065,1,.065);
      const rail=box(tourSet,wood,1.04,2.85,.64,.10,.1,4.88);
      rail.rotation.x=.62;
      return dolly(at,[.05,1.76,3.2],[.05,4.7,-1.6],[0,3.7,-2.6],[0,4.5,-4.3]);
    }
    const lift=name==='lift';
    const rise=3*3.04;
    box(tourSet,plaster,-4,2,-.5,.2,4,9);
    box(tourSet,plaster,4,2,-.5,.2,4,9);
    box(tourSet,stone,-2.68,1.66,-1.2,2.8,3.3,.25);
    box(tourSet,stone,2.68,1.66,-1.2,2.8,3.3,.25);
    if(!lift) {
      box(tourSet,wood,-2.65,.62,1.7,2.18,1.15,.75);
      box(tourSet,slab,-2.65,1.22,1.7,2.28,.14,.86);
      box(tourSet,trim,-2.55,1.5,1.68,.54,.35,.13);
      plant(tourSet,2.8,-.3,1.7);
    }
    const cabin=new T.Group();
    tourSet.add(cabin);
    box(cabin,interiorFloor,0,.10,-2.75,2.54,.13,3.04);
    box(cabin,slab,0,1.52,-4.27,2.54,3.04,.12);
    box(cabin,slab,-1.30,1.52,-2.75,.12,3.04,3.04);
    box(cabin,slab,1.30,1.52,-2.75,.12,3.04,3.04);
    box(cabin,plaster,0,3.03,-2.75,2.6,.15,3.14);
    box(cabin,warm,0,2.92,-2.62,1.74,.055,.22,false);
    const cabinLight=new T.PointLight('#fff4e1',15,6,1.7);
    cabinLight.position.set(0,2.64,-2.6);
    cabin.add(cabinLight);
    const left=box(cabin,trim,-.62,1.50,-1.18,1.24,2.88,.09);
    const right=box(cabin,trim,.62,1.50,-1.18,1.24,2.88,.09);
    const button=box(cabin,roomLightFace,1.22,1.33,-2.1,.045,.16,.13);
    if(!lift) return dolly(at,[.1,1.7,5.4],[.55,1.7,2.6],[-1.9,1.28,1.7],[0,1.58,-1.2]);
    box(tourSet,stone,-2.68,rise+1.66,-1.2,2.8,3.3,.25);
    box(tourSet,stone,2.68,rise+1.66,-1.2,2.8,3.3,.25);
    box(tourSet,interiorFloor,0,rise+.05,.8,8,.13,4);
    return p=>{
      const liftProgress=smooth(clamp((p-.50)/.36));
      const doors=p<.48?smooth(clamp((p-.05)/.16))*(1-smooth(clamp((p-.39)/.09))):smooth(clamp((p-.86)/.13));
      left.position.x=-.62-doors*1.23;
      right.position.x=.62+doors*1.23;
      cabin.position.y=rise*liftProgress;
      button.visible=p>.36;
      const z=1.75-4.02*smooth(clamp((p-.20)/.20))+2.73*smooth(clamp((p-.93)/.07));
      const turn=smooth(clamp((p-.35)/.16));
      aim(at(0,1.73+cabin.position.y,z),at(turn*.19,1.48+cabin.position.y,-3.6+turn*5.8));
    };
  }
  function viewShot(name,id) {
    outside.visible=false;
    tourSet.visible=true;
    box(tourSet,grass,0,-.22,-34,86,.35,85);
    box(tourSet,water,0,.005,-35,49,.04,42,false);
    box(tourSet,path,0,.055,-13.5,61,.09,2.1,false);
    for(let x=-21;x<=21;x+=6) plant(tourSet,x,-14.6,2.5);
    for(let x=-25;x<=25;x+=6) plant(tourSet,x,-57,3.2);
    const height=id.startsWith('chalet')?.55:id==='apartment'?9.2:name==='balcony-view'?3.2:6.25;
    box(tourSet,stone,0,height/2,.7,9,height,6);
    box(tourSet,interiorFloor,0,height-.08,.7,9.3,.22,6.25);
    railing(tourSet,9,height,-2.28);
    if(name==='roof-view') box(tourSet,fabric,-2.74,height+.47,-.75,1.95,.77,.79);
    return dolly((x,y,z)=>tourSet.localToWorld(vector(x,y,z)),[-1.5,height+1.85,2.4],[1.25,height+1.73,-1.7],
      [-4,4.1,-30],[8,1.05,-42]);
  }
  function propertyShot(name,id,lot) {
    state='entry';
    room.visible=false;
    outside.visible=true;
    tourSet.visible=false;
    tourSet.clear();
    lobbyLight.visible=false;
    const point=(x,y,z)=>lot.group.localToWorld(vector(x,y,z));
    switch(name) {
      case 'entry': return ['الدخول إلى العقار',2050,entryShot(id,lot)];
      case 'garage': return ['الركن وفتح باب السيارة',2000,circulationShot(name)];
      case 'lobby': return ['مدخل العمارة والاستقبال',1350,circulationShot(name)];
      case 'lift': return ['الأسانسير للدور العلوي',2350,circulationShot(name)];
      case 'stairs': return ['السلم للدور العلوي',1550,circulationShot(name)];
      case 'roof-view': return ['الروف وإطلالة البحيرة',1700,viewShot(name,id)];
      case 'balcony-view': return [id.startsWith('chalet')?'التراس وإطلالة البحيرة':'إطلالة من البلكونة',1550,viewShot(name,id)];
      case 'garden': {
        const gate=lot.gardenGate;
        const move=gate?dolly(point,[0,1.8,7.8],[.25,1.7,5.05],[0,1,6.28],[3.1,1.1,4.6]):
          dolly(point,[5.6,1.8,7.1],[2.8,1.7,5.4],[3.7,.55,4.3],[.4,1.2,3.3]);
        return ['الحديقة',1600,p=>{
          if(gate) gate.rotation.y=-1.45*smooth(clamp(p/.46));
          move(p);
        }];
      }
      case 'garden-path': return ['الممر والجلسة الخارجية',1450,dolly(point,[-3.4,1.7,5.1],[-2.5,1.7,1.4],[-2.2,1.45,-1.4],[2,.75,.3])];
      case 'boundary': return ['حدود الأرض',1350,dolly(point,[-5,1.75,8.2],[-4,1.75,5.3],[2.8,.15,-2.8],[3,.15,-4])];
      case 'plot-view': return ['نظرة على الأرض من فوق',1450,dolly(point,[9,14,12],[6,18,8],[0,0,0])];
      case 'storefront': return ['واجهة المحل',1250,dolly(point,[4.5,1.76,7],[.7,1.76,5.5],[0,1.75,3.1])];
      default: {
        const rooms={dining:['reception','الريسبشن والسفرة'],'guest-bath':['bathroom','حمام الضيوف'],
          bedroom:['bedroom','غرفة النوم'],kitchen:['kitchen','المطبخ'],retail:['retail','مساحة العرض']};
        const [kind,title]=rooms[name];
        prepareRoom(kind,{});
        if(name==='dining') {
          box(furnishings,roomWood,1.74,.86,-3.36,2.22,.13,1.16);
          for(const x of [1.08,2.41]) for(const z of [-2.38,-4.31]) {
            box(furnishings,roomWood,x,.33,z,.42,.46,.43);
            box(furnishings,fabric,x,.69,z+(z<-3?-.22:.22),.42,.52,.09);
          }
        }
        roomDoor.rotation.y=1.44;
        return [title,1350,dolly((x,y,z)=>room.localToWorld(vector(x,y,z)),[-.2,1.72,2.74],[.38,1.70,1.16],
          [-.85,1.24,-3.9],[.82,1.34,-4.15])];
      }
    }
  }
  function enter(id,reduce) {
    const lot=lots.get(id);
    const route=propertyRoutes[id];
    if(!lot||!route) return;
    stop();
    function finish() {
      veil(0);
      const [, ,move]=propertyShot('entry',id,lot);
      move(1);
      draw();
      events.chapter('جهّز طلب التصميم');
      events.entered();
    }
    function play(index) {
      if(index===route.length) {
        events.entered();
        return;
      }
      if(reduce||motionPreference.matches) {finish();return;}
      const shot=()=>{
        const [title,duration,move]=propertyShot(route[index],id,lot);
        events.chapter(title);
        animate(duration,p=>{veil(1-smooth(clamp(p*duration/180)));move(p);},()=>play(index+1));
      };
      // Sets are rebuilt only under an opaque veil, never mid-visible frame.
      if(index) animate(160,p=>veil(smooth(p)),shot);
      else {veil(1);shot();}
    }
    play(0);
  }
  function paintFinish(material,color,pattern,roughness) {
    if(pattern&&!finishTextures.has(pattern)) finishTextures.set(pattern,finishTexture(pattern));
    const map=finishTextures.get(pattern)||null;
    if(material.map!==map) {
      material.map=map;
      material.needsUpdate=true;
    }
    material.color.set(color);
    material.roughness=roughness;
  }
  function updateWalls() {
    const [pattern,roughness]=wallFinishes[choices.walls]||wallFinishes['دهان مطفي'];
    paintFinish(roomPaint,colorHex[choices.color]||'#e7dfd1',pattern,roughness);
  }
  function updateFurnitureMaterials() {
    paintFinish(roomWood,woodTints[choices.wood]||'#967358','planks',({ميلامين:.48,HPL:.40,لاكيه:.22,دوكو:.27,'Wood Polish':.32,'Wood Stain':.58})[choices.woodCoating]??.69);
    paintFinish(roomCounter,...(counterFinishes[choices.counter]||['#e9e4d9',null,.73]));
  }
  function gardenLayout() {
    return choices.garden&&choices.garden!==designer?choices.garden:
      currentRoom==='garage'?'جراج سيارات':'جلسة ونباتات';
  }
  function updateFloor() {
    let fallback=['bathroom','kitchen'].includes(currentRoom)?'بورسلين':'باركيه بلوط';
    if(exteriorRooms.includes(currentRoom)) {
      const paved=['رصف بالكامل','جراج سيارات','دمج جزئي مع المبنى'].includes(gardenLayout());
      fallback=currentRoom==='garden'&&!paved?'نجيل':'حجر خارجي';
    }
    paintFinish(roomGround,...(floorFinishes[choices.floor]||floorFinishes[fallback]));
  }
  function updateCeiling() {
    const kind=choices.ceiling;
    const outdoor=exteriorRooms.includes(currentRoom);
    ceilingFeatures.clear();
    ceilingPanel.visible=!outdoor;
    if(outdoor) {
      const shade=choices.shade;
      if(shade!=='برجولة'&&shade!=='مظلة قماشية') return;
      for(const x of [-.53,3.33]) for(const z of [-4.82,-.44]) {
        box(ceilingFeatures,wood,x,1.36,z,.17,2.5,.17);
      }
      if(shade==='برجولة') {
        for(const z of [-4.82,-.44]) box(ceilingFeatures,wood,1.4,2.64,z,4.06,.20,.21);
        for(let x=-.49;x<3.5;x+=.48) box(ceilingFeatures,wood,x,2.77,-2.63,.13,.14,4.60);
      } else box(ceilingFeatures,fabric,1.4,2.62,-2.63,4.02,.07,4.54);
      return;
    }
    roomTop.color.set(kind==='سقف معدني'?'#aeb7b8':['سقف مكشوف','سقف خرساني'].includes(kind)?'#a4a3a1':'#eae5d9');
    if(['جبس بورد بإضاءة مخفية','سقف معلق','سقف متعدد المستويات'].includes(kind)) {
      for(const x of [-3.23,3.23]) {
        box(ceilingFeatures,ceilingTrim,x,3.20,-1,1.4,.18,9.65);
        box(ceilingFeatures,roomLightFace,x*.78,3.18,-1,.05,.04,9.1,false);
      }
      for(const z of [-5.18,3.12]) box(ceilingFeatures,ceilingTrim,0,3.20,z,5.12,.18,1.3);
      if(kind==='سقف متعدد المستويات') box(ceilingFeatures,ceilingTrim,0,3.03,-1,3.9,.18,5.22);
    } else if(kind==='شرائح خشب') {
      for(let x=-3.7;x<3.8;x+=.39) box(ceilingFeatures,wood,x,3.21,-1,.13,.17,9.65);
    } else if(['سقف مكشوف','سقف خرساني','سقف معدني'].includes(kind)) {
      for(const z of [-4.3,-1.8,.8,3.1]) box(ceilingFeatures,roomTop,0,3.09,z,7.8,.39,.23);
    } else if(kind==='سقف مشدود') {
      box(ceilingFeatures,roomLightFace,0,3.22,-1,5.9,.055,7.8,false);
    }
  }
  function updateLighting() {
    const mode=choices.lighting;
    const night=document.documentElement.dataset.theme==='dark';
    const layered=['طبقات إضاءة','Cove Lighting','Track Light'].includes(mode);
    const tint=mode==='دافئة ٢٧٠٠ كلفن'?'#ffb66e':mode==='محايدة ٤٠٠٠ كلفن'?'#f3f8ff':'#ffe1b2';
    roomLamp.color.set(tint);
    roomLamp.intensity=layered?26:night?39:32;
    roomFill.intensity=layered?24:0;
    fixture.visible=!exteriorRooms.includes(currentRoom);
    fixture.scale.set(...({
      Spotlight:[.30,.13,.28],Downlight:[.38,.06,.38],'Track Light':[2.3,.10,.16],
      'LED Strip':[3.35,.04,.09],Pendant:[.49,.38,.49],Chandelier:[1.08,.52,.68],'Cove Lighting':[3.55,.04,.12],
    }[mode]||[1.1,.09,.30]));
    fixture.position.y=['Pendant','Chandelier'].includes(mode)?2.91:3.18;
    roomLightFace.emissive.set(tint);
  }
  function updateStorage() {
    storage.clear();
    if(!bedroomTypes.includes(currentRoom)) return;
    const kind=choices.dressing&&choices.dressing!==designer?choices.dressing:
      currentRoom==='master-dressing'?'دريسنج مفتوح':'دولاب مدمج';
    if(kind==='بدون دريسنج') return;
    if(kind==='دريسنج مفتوح') {
      box(storage,wood,2.69,1.12,-5.43,2.04,2.23,.18);
      for(const x of [1.65,3.73]) box(storage,wood,x,1.11,-5.03,.13,2.22,.85);
      for(const y of [.27,.71,1.24,2.15]) box(storage,wood,2.69,y,-5.02,2.02,.10,.85);
      for(const x of [2,2.48,2.96,3.42]) box(storage,fabric,x,1.7,-4.92,.31,.54,.27);
    } else if(kind==='دريسنج مغلق') {
      box(storage,wood,2.72,1.25,-5.06,2.08,2.48,.86);
      for(const x of [2.21,3.24]) {
        box(storage,accent,x,1.24,-4.60,.98,2.37,.06);
        box(storage,trim,x+(x<2.7?.32:-.32),1.16,-4.55,.035,.39,.045);
      }
    } else if(kind==='دولاب مدمج') {
      box(storage,ceilingTrim,3.34,1.45,-3.72,.94,2.9,2.65);
      for(const z of [-4.62,-3.72,-2.82]) {
        box(storage,plaster,2.84,1.45,z,.075,2.76,.83);
        box(storage,trim,2.78,1.36,z+.29,.046,.26,.035);
      }
    } else if(kind==='جزيرة تخزين') {
      box(storage,wood,1.98,.48,-2.15,1.42,.87,1.08);
      box(storage,plaster,1.98,.96,-2.15,1.58,.12,1.20);
      for(const y of [.35,.61]) box(storage,trim,1.98,y,-1.59,.61,.035,.06);
    }
  }
  function updateGarden() {
    if(!exteriorRooms.includes(currentRoom)) return;
    furnishings.clear();
    const layout=gardenLayout();
    if(layout==='رصف بالكامل') return;
    if(layout==='جراج سيارات') {
      const car=cars[0].group.clone();
      car.position.set(1.2,.13,-2.8);
      car.rotation.y=0;
      car.scale.setScalar(.85);
      furnishings.add(car);
    } else if(layout==='دمج جزئي مع المبنى') {
      box(furnishings,roomPaint,1.7,1.13,-5.04,3.4,2.25,.18);
      for(const x of [.05,3.36]) box(furnishings,wood,x,1.16,-3.47,.19,2.25,.19);
      box(furnishings,wood,1.71,2.29,-4.17,3.58,.19,2.22);
      box(furnishings,glass,1.70,1.27,-4.98,2.66,1.46,.08);
      box(furnishings,plaster,1.7,.22,-3.49,3.52,.19,2.08);
    } else {
      plant(furnishings,-2.8,-4.2,2.55);
      if(layout==='حمام سباحة') {
        pool(furnishings,1.40,-2.62,3.40,3.48);
      } else if(layout==='أشجار ومساحة خضراء') {
        plant(furnishings,2.70,-4.3,3.0,1);
        plant(furnishings,1.68,-1.97,1.5,2);
      } else {
        box(furnishings,wood,1.63,.41,-3.64,2.43,.58,.89);
        box(furnishings,fabric,1.63,.74,-3.64,2.37,.17,.84);
        box(furnishings,fabric,1.63,1.00,-3.98,2.37,.45,.20);
        box(furnishings,wood,1.59,.45,-2.45,1.55,.13,.65);
        plant(furnishings,3.17,-4.83,1.3,1);
      }
    }
  }
  function prepareRoom(kind,selected) {
    state='room';
    currentRoom=kind;
    choices={...selected};
    room.visible=true;
    outside.visible=false;
    tourSet.visible=false;
    enclosure.visible=!exteriorRooms.includes(kind);
    yardBoundary.visible=!enclosure.visible;
    decorate(kind);
    updateWalls();
    updateFurnitureMaterials();
    updateFloor();
    updateCeiling();
    updateLighting();
    updateStorage();
    updateGarden();
  }
  function enterRoom(kind,reduce,selected={}) {
    veil(0);
    viewAngle=0;viewDistance=1;viewMode='inside';
    canvas.dataset.cameraView='inside';
    prepareRoom(kind,selected);
    events.chapter('الدخول إلى المساحة');
    const move=p=>{
      roomDoor.rotation.y=1.44*smooth(clamp(p/.58));
      const z=6.25-3.55*smooth(p);
      aim(vector(110,1.68,z),vector(110.10,1.45,-4.0));
    };
    if(reduce||motionPreference.matches) {stop();move(1);draw();}
    else animate(1500,move);
  }
  /** Bounded camera inspection, without an idle orbit loop or scroll capture.
   * Targets remain inside the room so walls do not obscure selected finishes.
   */
  function inspect(action,reduce=false) {
    if(state!=='room'||disposed) return;
    if(action==='detail') viewMode='detail';
    else if(action==='inside') {viewMode='inside';viewAngle=0;viewDistance=1;}
    else if(action==='left') viewAngle=Math.max(-.28,viewAngle-.14);
    else if(action==='right') viewAngle=Math.min(.28,viewAngle+.14);
    else if(action==='in') viewDistance=Math.max(.7,viewDistance-.1);
    else if(action==='out') viewDistance=Math.min(1.12,viewDistance+.1);
    else return;
    const target=vector(110,viewMode==='detail'?1.05:1.4,-2.2);
    const radius=(viewMode==='detail'?3.5:4.9)*viewDistance;
    const position=vector(110+Math.sin(viewAngle)*radius,viewMode==='detail'?1.7:1.82,-2.2+Math.cos(viewAngle)*radius);
    const from=camera.position.clone(),fromTarget=cameraTarget.clone();
    canvas.dataset.cameraView=viewMode;
    const move=p=>aim(from.clone().lerp(position,cameraEase(p)),fromTarget.clone().lerp(target,cameraEase(p)));
    veil(0);
    if(reduce||motionPreference.matches) {stop();move(1);draw();}
    else animate(450,move);
  }
  function finish(key,choice) {
    if(state!=='room') return;
    choices[key]=choice;
    switch(key) {
      case 'color': case 'walls': updateWalls();break;
      case 'wood': case 'woodCoating': case 'counter': updateFurnitureMaterials();break;
      case 'floor': updateFloor();break;
      case 'ceiling': case 'shade': updateCeiling();break;
      case 'lighting': updateLighting();break;
      case 'dressing': updateStorage();break;
      case 'garden': updateGarden();updateFloor();break;
    }
    draw();
  }
  function setNight(night) {
    scene.background.set(night?'#172631':'#c7d7dd');
    scene.fog.color.copy(scene.background);
    skyLight.color.set(night?'#859bbb':'#d8e9f3');
    skyLight.intensity=night?1.07:1.9;
    fillLight.intensity=night?.25:.7;
    light.color.set(night?'#9ebde8':'#fff0d8');
    light.intensity=night?.87:2.6;
    warm.emissiveIntensity=night?1.85:.22;
    if(state==='room') updateLighting();
    draw();
  }
  const resizeObserver=new ResizeObserver(()=>{needsResize=true;draw();});
  const viewportObserver=new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    updateVisibility();
  },{threshold:0});
  const onTheme=()=>setNight(document.documentElement.dataset.theme==='dark');
  const onMotion=()=>{
    if(!motionPreference.matches||!animation) return;
    const current=animation;
    stop();
    current.step(1);
    draw();
    current.done?.();
  };
  const onPageHide=event=>{
    if(event.persisted) {suspended=true;pause();}
    else dispose();
  };
  const onPageShow=()=>{suspended=false;updateVisibility();};
  const onContextLost=event=>{
    event.preventDefault();
    dispose();
    events.unavailable();
  };
  function dispose() {
    if(disposed) return;
    disposed=true;
    stop();
    resizeObserver.disconnect();
    viewportObserver.disconnect();
    document.removeEventListener('visibilitychange',updateVisibility);
    window.removeEventListener('pagehide',onPageHide);
    window.removeEventListener('pageshow',onPageShow);
    window.removeEventListener('lyra-theme',onTheme);
    motionPreference.removeEventListener('change',onMotion);
    canvas.removeEventListener('webglcontextlost',onContextLost);
    for(const geometry of [unit,crown,trunk,tire]) geometry.dispose();
    const textures=new Set([...finishTextures.values(),...materials.map(material=>material.map)]);
    for(const texture of textures) texture?.dispose();
    for(const material of materials) material.dispose();
    light.shadow.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    scene.clear();
  }
  canvas.dataset.animationActive='false';
  gatePose();
  moveStreet(0);
  onTheme();
  resizeObserver.observe(canvas);
  viewportObserver.observe(canvas);
  document.addEventListener('visibilitychange',updateVisibility);
  window.addEventListener('pagehide',onPageHide);
  window.addEventListener('pageshow',onPageShow);
  window.addEventListener('lyra-theme',onTheme);
  motionPreference.addEventListener('change',onMotion);
  canvas.addEventListener('webglcontextlost',onContextLost);
  return {start,overview,enter,enterRoom,finish,inspect,dispose};
}

/** Aqari's bounded ease-out camera curve: cubic-bezier(.23,1,.32,1).
 * Solving x first keeps JS camera timing consistent with the UI transition.
 */
function cameraEase(progress) {
  const x=clamp(progress);
  if(x===0||x===1) return x;
  const bezier=(t,a,b)=>3*(1-t)*(1-t)*t*a+3*(1-t)*t*t*b+t*t*t;
  let low=0,high=1;
  for(let i=0;i<14;i++) {
    const mid=(low+high)/2;
    if(bezier(mid,.23,.32)<x) low=mid;else high=mid;
  }
  return bezier((low+high)/2,1,1);
}

