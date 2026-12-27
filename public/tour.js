import {properties,spaces,roomFinishOptions,finishes,scopes,landUses,designer,roomLimit} from './design-catalog.js';
import {label} from './locale-label.js';

export function mountTour(root) {
if(!root||root.dataset.mounted)return;
root.dataset.mounted='true';
if(root) {
  const get=key=>root.querySelector('[data-'+key+']');
  const form=get('brief-form');
  const countInputs=form?[...form.querySelectorAll('[data-count]')]:[];
  const number=new Intl.NumberFormat('ar-EG-u-nu-arab');
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const disabledMaterials=new Set(JSON.parse(root.dataset.disabledMaterials||'[]').map(({category,value})=>JSON.stringify([category,value])));
  let scene=null, property='', custom='', rooms=[], current=0, step='setup';
  function markCurrent(selector,key,value) {
    for(const item of root.querySelectorAll(selector)) {
      if(item.dataset[key]===value) item.setAttribute('aria-current','step');
      else item.removeAttribute('aria-current');
    }
  }
  const chapter=value=>{get('chapter').textContent=label(value);};
  function goTo(el) {
    el.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
  }
  function unavailable() {
    scene=null;
    if(get('camera-controls')) get('camera-controls').hidden=true;
    get('canvas').hidden=true;
    get('labels').hidden=true;
    get('render-status').hidden=false;
    get('tour-frame').classList.add('no-3d');
    get('replay').disabled=true;
    get('skip').disabled=true;
    if(form) {
      get('preview-slot').hidden=true;
      get('preview-unavailable').hidden=false;
    }
    chapter('جهّز طلب التصميم');
    if(property) showBrief();
  }
  get('replay').addEventListener('click',()=>{if(scene&&property) scene.enter(property,reduce.matches);});
  get('skip').addEventListener('click',()=>{if(scene&&property) scene.enter(property,true);else if(property) showBrief();});
  for(const button of root.querySelectorAll('[data-camera]')) {
    button.addEventListener('click',event=>{
      scene?.inspect(button.dataset.camera,reduce.matches||event.detail===0);
      const selected=get('canvas').dataset.cameraView;
      for(const control of root.querySelectorAll('[data-camera="inside"],[data-camera="detail"]')) {
        control.setAttribute('aria-pressed',String(control.dataset.camera===selected));
      }
    });
  }

  function present(el,visible) {
    el.hidden=!visible;
    for(const control of el.querySelectorAll('input, select, textarea')) control.disabled=!visible;
  }
  function setScope() {
    if(!form) return;
    const single=get('scope').value==='single';
    present(get('single'),single);
    present(get('room-counts'),!single);
    present(get('levels'),!single&&!['garden','land','roof'].includes(property));
    present(get('garden-area'),!single&&!['apartment','roof-apartment','penthouse','shop','roof'].includes(property));
    present(get('land'),property==='land');
    get('area-label').textContent=single?'مساحة الغرفة أو الجزء (م²)':property==='land'?'مساحة الأرض (م²)':'المساحة الإجمالية (م²)';
  }
  function showStep(name) {
    step=name;
    for(const panel of form.querySelectorAll('[data-step]')) panel.hidden=panel.dataset.step!==name;
    markCurrent('[data-step-indicator]','stepIndicator',name);
    error('');
  }
  function showBrief() {
    markCurrent('[data-phase]','phase','brief');
    if(form) {
      form.hidden=false;
      goTo(form);
    } else {
      get('brief-login').hidden=false;
      goTo(get('brief-login'));
    }
  }
  function choose(id,other='') {
    if(!Object.hasOwn(properties,id)) return;
    property=id;
    custom=other;
    get('labels').hidden=true;
    chapter('الدخول إلى '+(other||label(properties[id])));
    if(form) {
      form.elements.property.value=id;
      get('property-heading').textContent='طلب تصميم · '+(other||label(properties[id]));
      get('scope').value=['garden','roof','space-only'].includes(id)?'single':'full';
      get('scope').disabled=id==='space-only';
      if(id==='garden') get('single-type').value='garden';
      if(id==='roof') get('single-type').value='terrace';
      get('level-count').value=id==='villa'||id==='townhouse'?2:1;
      setScope();
      showStep('setup');
    }
    if(scene&&!['other','space-only'].includes(id)) {
      goTo(get('tour-frame'));
      scene.enter(id,reduce.matches);
    } else {
      if(['other','space-only'].includes(id)) get('tour-frame').hidden=true;
      showBrief();
    }
  }

  function error(message) {
    const box=get('error');
    box.hidden=!message;
    box.textContent=message;
  }
  function updateRoomTotal() {
    const total=countInputs.reduce((sum,input)=>{
      const n=input.valueAsNumber;
      return Number.isInteger(n)&&n>0?sum+n:sum;
    },0);
    const counter=get('room-total');
    counter.textContent='المجموع: '+number.format(total)+' من '+number.format(roomLimit)+' غرفة أو مكان'+
      (total>roomLimit?' · قلّل العدد بـ'+number.format(total-roomLimit)+' عشان تكمل.':'');
    counter.classList.toggle('over-limit',total>roomLimit);
    return total;
  }
  const makeRoom=(type,id)=>({id,type,note:'',area:null,dimensions:'',finishes:Object.fromEntries(Object.keys(roomFinishOptions(type)).map(key=>[key,designer]))});
  const options=(select,entries,selected)=>{
    select.replaceChildren(...entries.map(([value,label])=>new Option(label,value,false,value===selected)));
  };
  function getNewRooms() {
    const previous=new Map(rooms.map(room=>[room.id,room]));
    if(get('scope').value==='single') {
      const type=get('single-type').value;
      const id='single-'+type;
      return [previous.get(id)||makeRoom(type,id)];
    }
    const result=[];
    for(const input of countInputs) {
      const type=input.dataset.count;
      for(let i=0;i<Number(input.value);i++) {
        const id=type+'-'+i;
        result.push(previous.get(id)||makeRoom(type,id));
      }
    }
    return result;
  }
  function setupValid() {
    for(const input of form.querySelector('[data-step="setup"]').querySelectorAll('input,select')) {
      if(!input.disabled&&!input.reportValidity()) return false;
    }
    if(!get('garden-size').disabled&&Number(get('garden-size').value)>Number(form.elements.area.value)) {
      error('مساحة الحديقة لازم تكون أقل من أو تساوي المساحة الإجمالية.');return false;
    }
    const attachments=[...form.elements.master_plan.files,...form.elements.files.files];
    if(attachments.length>5||attachments.some(file=>file.size>5*1024*1024)||
        attachments.reduce((bytes,file)=>bytes+file.size,0)>11.5*1024*1024) {
      error('راجع عدد المرفقات وأحجامها قبل المتابعة.');return false;
    }
    return true;
  }
  function showRoom(index,focusHeading=true) {
    current=index;
    const room=rooms[index];
    if(!room) return showReview();
    showStep('room');
    options(get('room-list'),rooms.map((entry,i)=>[String(i),(i+1)+' · '+label(spaces[entry.type])]),String(index));
    get('room-heading').textContent='تصميم · '+label(spaces[room.type]);
    get('room-number').textContent='المساحة '+(index+1)+' من '+rooms.length+' · أي اختيار تسيبه هيحدده المصمم.';
    get('room-note').value=room.note;
    get('room-area').max=form.elements.area.value;
    get('room-area').value=room.area??'';
    get('room-dimensions').value=room.dimensions;
    get('finish-options').replaceChildren(...Object.entries(roomFinishOptions(room.type)).map(([key,available])=>{
      const choices=available.filter(value=>!disabledMaterials.has(JSON.stringify([key,value])));
      const field=document.createElement('div');
      field.className='finish-field';
      const control=document.createElement('label');
      control.textContent=label(finishes[key]);
      const select=document.createElement('select');
      select.dataset.finish=key;
      const saved=[room.finishes[key]].flat();
      options(select,[designer,...choices].map(value=>[value,label(value)]),saved[0]);
      const alternatives=document.createElement('details');
      alternatives.className='finish-alternatives';
      const summary=document.createElement('summary');
      summary.textContent='أضف بدائل';
      alternatives.append(summary);
      const checks=choices.map(value=>{
        const row=document.createElement('label');
        const checkbox=document.createElement('input');
        checkbox.type='checkbox';
        checkbox.value=value;
        checkbox.checked=saved.slice(1).includes(value);
        row.append(checkbox,label(value));
        alternatives.append(row);
        return checkbox;
      });
      const sync=()=>{
        const primary=select.value;
        alternatives.hidden=primary===designer;
        for(const checkbox of checks) {
          checkbox.disabled=primary===designer||checkbox.value===primary;
          checkbox.parentElement.hidden=checkbox.value===primary;
          if(checkbox.disabled) checkbox.checked=false;
        }
        const shortlist=checks.filter(checkbox=>checkbox.checked).map(checkbox=>checkbox.value);
        room.finishes[key]=shortlist.length?[primary,...shortlist]:primary;
        summary.textContent=shortlist.length?'البدائل ('+number.format(shortlist.length)+')':'أضف بدائل';
      };
      alternatives.open=saved.length>1;
      alternatives.addEventListener('change',sync);
      select.addEventListener('change',()=>{sync();scene?.finish(key,select.value);});
      sync();
      control.append(select);
      field.append(control,alternatives);
      return field;
    }));
    get('save-room').textContent=index+1===rooms.length?'حفظ ومراجعة الطلب':'حفظ والتالي';
    if(scene) {
      const preview=get('preview-slot');
      const frame=get('tour-frame');
      if(frame.parentElement!==preview) preview.append(frame);
      frame.hidden=false;
      const primary=Object.fromEntries(Object.entries(room.finishes).map(([key,value])=>[key,[value].flat()[0]]));
      scene.enterRoom(room.type,reduce.matches,primary);
      get('camera-controls').hidden=false;
      for(const control of root.querySelectorAll('[data-camera="inside"],[data-camera="detail"]')) {
        control.setAttribute('aria-pressed',String(control.dataset.camera==='inside'));
      }
    }
    if(focusHeading) {
      const heading=get('room-heading');
      heading.focus({preventScroll:true});
      goTo(heading);
    }
  }
  function payload() {
    return {scope:get('scope').value,custom,levels:get('level-count').disabled?0:Number(get('level-count').value),condition:get('condition').value,
      gardenArea:get('garden-size').disabled?0:Number(get('garden-size').value),landUse:property==='land'?get('land-use').value:'',
      rooms:rooms.map(({type,note,area,dimensions,finishes})=>({type,note,area,dimensions,finishes}))};
  }
  function showReview() {
    showStep('review');
    const b=payload();
    const intro=document.createElement('p');
    intro.textContent=[custom||label(properties[property]),label(scopes[b.scope]),form.elements.area.value+' م²',
      b.levels?'الأدوار: '+b.levels:'',b.gardenArea?'الحديقة: '+b.gardenArea+' م²':'',label(landUses[b.landUse])].filter(Boolean).join(' · ');
    const list=document.createElement('ol');
    for(const room of rooms) {
      const li=document.createElement('li');
      const chosen=Object.entries(room.finishes).filter(([,value])=>value!==designer);
      const groups=chosen.map(([key,value])=>label(finishes[key])+' — '+[value].flat().map(label).join(' / '));
      li.textContent=label(spaces[room.type])+': '+(groups.length?groups.join(' · '):label(designer));
      list.append(li);
    }
    get('review').replaceChildren(intro,list);
    goTo(form);
  }
  if(form) {
    get('scope').addEventListener('change',setScope);
    get('room-counts').addEventListener('input',()=>{updateRoomTotal();error('');});
    get('room-counts').addEventListener('click',event=>{
      const button=event.target.closest('[data-count-delta]');
      if(!button) return;
      const field=button.parentElement.querySelector('[data-count]');
      field.value=String(Math.max(0,Math.min(roomLimit,(field.valueAsNumber||0)+Number(button.dataset.countDelta))));
      field.dispatchEvent(new Event('input',{bubbles:true}));
    });
    updateRoomTotal();
    get('setup-next').addEventListener('click',()=>{
      error('');
      if(get('scope').value==='full'&&updateRoomTotal()>roomLimit) {
        error('مجموع الأعداد في الخانات عدى الحد الأقصى للطلب. راجع العدّاد تحت خانات الغرف وقلّل الأعداد.');
        goTo(get('room-total'));
        return;
      }
      if(!setupValid()) return;
      const fresh=getNewRooms();
      if(!fresh.length&&property!=='land') {error('أضف مساحة واحدة على الأقل، أو اختار تصميم مساحة واحدة.');return;}
      rooms=fresh;
      showRoom(0);
    });
    get('room-note').addEventListener('input',()=>{rooms[current].note=get('room-note').value;});
    get('room-area').addEventListener('input',event=>{rooms[current].area=event.target.valueAsNumber||null;});
    get('room-dimensions').addEventListener('input',event=>{rooms[current].dimensions=event.target.value;});
    get('room-list').addEventListener('change',()=>{
      if(get('room-area').reportValidity()) showRoom(Number(get('room-list').value),false);
      else get('room-list').value=String(current);
    });
    get('save-room').addEventListener('click',()=>{if(get('room-area').reportValidity()) showRoom(current+1);});
    get('back-setup').addEventListener('click',()=>{showStep('setup');goTo(form);});
    get('review-back').addEventListener('click',()=>rooms.length?showRoom(rooms.length-1):(showStep('setup'),goTo(form)));
    form.addEventListener('submit',event=>{
      if(step!=='review') {event.preventDefault();return;}
      for(const input of form.querySelector('[data-step="review"]').querySelectorAll('input,select,textarea')) {
        if(!input.reportValidity()) {event.preventDefault();return;}
      }
      form.elements.design_brief.value=JSON.stringify(payload());
    });
  }

  let active=true,generation=0,initialized=false;
  async function loadScene() {
    const request=++generation;
    try {
      const {makeTour}=await import('./tour-scene.js');
      if(!active||request!==generation)return;
      scene=makeTour(get('canvas'),[],{chapter,overview:()=>{},entered:showBrief,unavailable});
      if(!initialized){initialized=true;choose(root.dataset.initial,root.dataset.customProperty);}
      else if(step==='room'&&rooms[current]) {
        const room=rooms[current];
        scene.enterRoom(room.type,true,Object.fromEntries(Object.entries(room.finishes).map(([key,value])=>[key,[value].flat()[0]])));
      } else scene.enter(property,true);
    } catch {
      if(!active||request!==generation)return;
      unavailable();
      if(!initialized){initialized=true;choose(root.dataset.initial,root.dataset.customProperty);}
    }
  }
  root.addEventListener('lyra-flow-active',event=>{
    active=event.detail.active;generation++;
    if(!active){scene?.dispose();scene=null;}
    else {const old=get('canvas'),fresh=old.cloneNode();old.replaceWith(fresh);loadScene();}
  });
  loadScene();
}
}
