const lots=()=>Object.entries(d.properties).filter(([id])=>!['other','space-only'].includes(id));
function config() {
  const limit=new Intl.NumberFormat('ar-EG-u-nu-arab').format(d.roomLimit);
  const counts=Object.entries(d.counts).map(([id,label])=>'<div class="count-field"><label for="count-'+id+'">'+v.e(label)+'</label>'+
    '<div class="count-stepper"><button type="button" data-count-delta="1" aria-label="'+v.e('زِد عدد '+label)+'">+</button>'+
    '<input id="count-'+id+'" type="number" min="0" max="'+d.roomLimit+'" value="0" inputmode="numeric" data-count="'+id+'">'+
    '<button type="button" data-count-delta="-1" aria-label="'+v.e('قلّل عدد '+label)+'">−</button></div></div>').join('');
  return '<fieldset data-step="setup"><legend>عرّفنا على مساحتك</legend>'+
    '<div class="tour-grid"><label>نطاق التصميم<select data-scope>'+v.opts(d.scopes)+'</select></label>'+
    '<label data-single hidden>المساحة المطلوبة<select data-single-type>'+v.opts(d.spaces)+'</select></label>'+
    '<label data-land hidden>ناوي تعمل إيه على الأرض؟<select data-land-use>'+v.opts(d.landUses)+'</select></label>'+
    '<label><span data-area-label>المساحة الإجمالية (م²)</span><input name="area" type="number" min="1" max="100000" inputmode="numeric" required></label>'+
    '<label data-levels>عدد الأدوار<input data-level-count type="number" min="1" max="30" value="1" inputmode="numeric"></label>'+
    '<label>حالة التشطيب<select data-condition>'+v.opts({'':'—',...Object.fromEntries(Object.entries(d.propertyConditions).map(([key,value])=>[key,label(value)]))})+'</select></label>'+
    '<label data-garden-area>مساحة الحديقة (م²)<input data-garden-size type="number" min="0" max="100000" value="0" inputmode="numeric"></label></div>'+
    '<div class="count-section" data-room-counts><h3>عدد الغرف والأماكن المطلوب تصميمها</h3>'+
    '<p>اكتب عدد كل نوع، وسيب الأنواع اللي مش محتاجها على صفر. كل غرفة أو حمام أو مكان مستقل بيتحسب مرة واحدة.</p>'+
    '<p class="tour-note">مثال: ١ غرفة نوم عادية + ١ ماستر من غير دريسنج + ١ ماستر بدريسنج + ٢ حمام + ١ مطبخ = ٦ أماكن للتصميم. الدريسنج المدمج جزء من غرفة الماستر.</p>'+
    '<div class="tour-grid count-grid">'+counts+'</div><output class="room-total" data-room-total>المجموع: ٠ من '+limit+' غرفة أو مكان</output></div>'+
    '<div class="tour-grid attachments"><label>المخطط العام أو مخطط الدور (اختياري)<input type="file" name="master_plan" accept="application/pdf,image/jpeg,image/png,image/webp"></label>'+
    '<label>صور أو فيديوهات مرجعية (اختياري)<input type="file" name="files" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"></label></div>'+
    '<p class="tour-note">حتى ٥ ملفات إجمالاً، ٥ ميجابايت للملف و١٢ ميجابايت للطلب. في النسخة التجريبية استخدم ملفات افتراضية فقط.</p>'+
    '<button type="button" data-setup-next>التالي: اختيارات المساحات</button></fieldset>';
}
function roomStep() {
  return '<fieldset data-step="room" hidden><legend data-room-heading tabindex="-1">تصميم المساحة</legend>'+
    '<div class="room-editor"><section class="room-preview" aria-labelledby="room-preview-title">'+
    '<h3 id="room-preview-title">معاينة ثلاثية الأبعاد مباشرة</h3><div data-preview-slot></div>'+
    '<div class="preview-camera" data-camera-controls hidden role="group" aria-label="التحكم في الكاميرا">'+
    '<button type="button" class="secondary" data-camera="inside">المشهد الكامل</button>'+
    '<button type="button" class="secondary" data-camera="detail">تفاصيل الخامات</button>'+
    '<button type="button" class="secondary" data-camera="left" aria-label="تدوير لليسار">↶</button>'+
    '<button type="button" class="secondary" data-camera="right" aria-label="تدوير لليمين">↷</button>'+
    '<button type="button" class="secondary" data-camera="in" aria-label="تقريب">+</button>'+
    '<button type="button" class="secondary" data-camera="out" aria-label="إبعاد">−</button></div>'+
    '<p class="tour-note" data-preview-unavailable hidden>المعاينة مش متاحة على الجهاز ده. اختياراتك بتتحفظ في الطلب.</p></section>'+
    '<div class="room-controls">'+
    '<label>المساحات<select data-room-list></select></label>'+
    '<p data-room-number class="tour-note"></p><p class="tour-note">المعاينة بتعرض اختيارك الأول. البدائل بتظهر في الطلب عشان المصمم يراجعها.</p><div class="tour-grid finish-grid" data-finish-options></div>'+
    '<div class="tour-grid"><label>مساحة الغرفة (م²)<input data-room-area type="number" min="0.1" step="0.01" inputmode="decimal"></label>'+
    '<label>الأبعاد<input data-room-dimensions maxlength="80" placeholder="مثلاً ٤ × ٣ م"></label></div>'+
    '<label>ملاحظات للمصمم (اختياري)<textarea data-room-note maxlength="500" rows="2"></textarea></label>'+
    '<div class="tour-actions"><button type="button" class="secondary" data-back-setup>الرجوع لبيانات العقار</button>'+
    '<button type="button" data-save-room>حفظ والتالي</button></div></div></div></fieldset>';
}
function review(pricing) {
  return '<fieldset data-step="review" hidden><legend>راجع طلب التصميم</legend><div class="tour-review" data-review></div>'+
    '<div class="tour-grid">'+v.select('النمط العام','style',v.styles,'open')+v.select('الخدمة','service',v.services,'design')+
    v.field('ميزانيتك التقريبية (جنيه مصري)','budget','required maxlength="80" placeholder="مثلاً: يحدده المصمم"')+
    v.field('المدينة أو المنطقة','location','required maxlength="160"')+'</div>'+v.estimator(pricing)+
    v.area('ملاحظات عامة','notes','maxlength="3000"')+
    '<div class="tour-actions"><button type="button" class="secondary" data-review-back>رجوع للتعديل</button><button type="submit">إرسال الطلب</button></div></fieldset>';
}
export function arrival() {
  return '<section class="arrival arrival-film" data-intro="arrival" aria-label="جولة الوصول">'+
    '<img class="arrival-poster" src="/assets/lyra-architecture-poster.jpg" alt="" fetchpriority="high">'+
    '<video data-arrival-film data-src="/assets/lyra-architecture.webm" data-src-4k="/assets/lyra-architecture-4k.webm" poster="/assets/lyra-architecture-poster.jpg" muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video>'+
    '<div class="arrival-crop" aria-hidden="true"></div><div class="arrival-title" data-arrival-title><span>LYRA ESTATE</span>'+
    '<h1>استكشف الكمبوند</h1><div class="actions">'+v.button('ادخل الكمبوند','/explore')+v.button('شوف المشاريع','/portfolio','button secondary')+'</div></div>'+
    '<div class="arrival-caption" data-chapter>تصوّر معماري ثلاثي الأبعاد</div><div class="arrival-controls"><a class="arrival-skip button secondary" href="/explore">تخطّي المقدمة</a>'+
    '<button class="arrival-replay secondary" type="button" data-film-toggle disabled>تشغيل المقدمة</button>'+
    '<label class="film-quality"><span class="sr-only">جودة الفيديو</span><select data-film-quality aria-label="جودة الفيديو"><option value="auto">تلقائي</option><option value="4k">4K · 60fps</option><option value="hd">HD · 60fps</option></select></label>'+
    '<span class="film-quality-status" data-quality-status role="status"></span></div></section>';
}
export function explore() {
  const icons={apartment:'tower',penthouse:'tower','roof-apartment':'tower',shop:'shop',garden:'leaf','chalet-garden':'leaf',roof:'plot',land:'plot'};
  const group={shop:'commercial',roof:'outdoor',garden:'outdoor',land:'outdoor'};
  const links=lots().map(([id,name])=>'<a class="lot-chip" data-property-group="'+(group[id]||'homes')+
    '" href="/design/'+id+'">'+v.icon(icons[id]||'house')+'<span>'+v.e(name)+'</span></a>').join('');
  const filters={all:'الكل',homes:'عقارات سكنية',outdoor:'مساحات خارجية',commercial:'مساحات تجارية'};
  const filterButtons=Object.entries(filters).map(([key,name])=>'<button type="button" class="secondary" data-property-filter="'+key+
    '" aria-pressed="'+(key==='all')+'" aria-controls="property-options">'+v.e(name)+'</button>').join('');
  const markers=lots().map(([id,name])=>'<a class="scene-label" data-lot="'+id+'" href="/design/'+id+'">'+v.e(name)+'</a>').join('');
  return '<div class="studio-page wrap">'+
    '<section class="studio-hero" aria-labelledby="studio-title"><div class="studio-copy">'+
    '<h1 id="studio-title">تصميم داخلي يبدأ من مساحتك.</h1><p>اختار عقارك، حدّد الغرف والخامات، وشارك التفاصيل مع استوديو Lyra.</p>'+
    '<div class="actions">'+v.button('اختار عقارك','#properties')+v.button('احجز استشارة','/book','button secondary')+'</div></div>'+
    '<div class="studio-map" data-intro="explore"><div class="tour-frame tour-map"><canvas data-canvas aria-hidden="true"></canvas>'+
    '<div class="map-placeholder">'+v.button('اختار من القائمة','#properties','button secondary')+'</div><div class="scene-labels" data-labels hidden>'+markers+'</div></div></div></section>'+
    '<section id="properties" class="studio-section" tabindex="-1" aria-labelledby="properties-title"><div class="studio-section-head studio-section-row">'+
    '<div><h2 id="properties-title">اختار نوع العقار</h2><p>تقدر تبدأ بعقار كامل أو غرفة واحدة.</p></div>'+
    '<a class="lot-chip lot-direct" href="/design/space-only">'+v.icon('frame')+'تصميم مساحة واحدة</a></div>'+
    '<div class="property-tools" data-property-tools hidden><div class="property-filters" role="group" aria-label="فلترة أنواع العقارات">'+
    filterButtons+'</div><output data-property-count aria-live="polite"></output></div>'+
    '<div id="property-options" class="lot-grid">'+links+'</div>'+
    '<details class="other-property"><summary>عقار من نوع آخر</summary><form class="tour-other" action="/design/other" method="get">'+
    v.field('نوع العقار','name','required maxlength="80"')+'<button>ابدأ طلب تصميم</button></form></details></section>'+
    '<section class="studio-section" aria-labelledby="studio-services"><div class="studio-section-head studio-section-row">'+
    '<h2 id="studio-services">خدمات التصميم الداخلي</h2>'+v.button('شوف المشاريع','/portfolio','text-link')+'</div>'+v.servicesBlock(true)+'</section>'+
    '<section class="studio-section studio-feature" aria-labelledby="studio-work"><a href="/portfolio"><img src="/assets/studio-living.jpg" alt="صالة معيشة بدرجات البيج والخشب" width="1280" height="896" loading="lazy"></a>'+
    '<div><h2 id="studio-work">مختارات من أعمال الاستوديو</h2>'+v.button('شوف المشاريع','/portfolio')+'</div></section>'+
    '<section class="callout studio-callout" aria-labelledby="studio-contact"><div><h2 id="studio-contact">نتكلم عن مشروعك؟</h2>'+
    '<p>احجز موعد مع الاستوديو، أو اختار طريقة التواصل المناسبة ليك.</p></div><div class="actions">'+
    v.button('احجز استشارة','/book')+v.button('تواصل معنا','/contact','button secondary')+'</div></section></div>';
}


export function experience(selection,user,custom,pricing,disabled) {
  const id=Object.hasOwn(d.properties,selection)?selection:'';
  const steps='<ol class="tour-steps" aria-label="خطوات طلب التصميم"><li data-step-indicator="setup" aria-current="step"><span>١</span>بيانات العقار</li><li data-step-indicator="room"><span>٢</span>تصميم المساحات</li><li data-step-indicator="review"><span>٣</span>المراجعة</li></ol>';
  const brief = user?.role==='client'?'<form class="tour-form" data-brief-form method="post" action="/request" enctype="multipart/form-data" novalidate hidden>'+
    '<input type="hidden" name="property"><input type="hidden" name="design_brief">'+
    '<h2 data-property-heading>طلب التصميم</h2>'+steps+'<p class="tour-error" data-error role="alert" hidden></p>'+
    config()+roomStep()+review(pricing)+'</form>':
    '<div class="tour-form" data-brief-login hidden><h2>جهّز طلب التصميم</h2><p>'+ (user?.role==='admin'?'تجربة إرسال الطلب متاحة من حساب عميل.':'سجّل دخولك لمتابعة اختيارات المساحات وحفظ الطلب.')+'</p>'+
    (user?.role==='admin'?v.button('لوحة الإدارة','/admin'):v.button('تسجيل الدخول','/signin-with-chatgpt?return_to='+encodeURIComponent('/design/'+id+(custom?'?name='+encodeURIComponent(custom):'')),'button'))+'</div>';
  return '<section class="estate" id="compound" data-tour data-initial="'+v.e(id)+'" data-custom-property="'+v.e(custom)+
    '" data-disabled-materials="'+v.e(JSON.stringify(disabled))+'" aria-labelledby="estate-title">'+
    '<div class="estate-title wrap"><div><span class="eyebrow">LYRA ESTATE / DESIGN STUDIO</span>'+
    '<h1 id="estate-title">'+v.e(custom||d.properties[id])+'</h1><p>جهّز طلب التصميم</p></div>'+v.button('رجوع للعقارات','/explore','button secondary')+'</div>'+
    '<div class="wrap"><div class="tour-frame" data-tour-frame><canvas data-canvas aria-hidden="true"></canvas>'+
    '<div class="tour-hud"><span class="tour-kicker">LYRA ESTATE</span><span data-chapter aria-live="off">٠١ / بوابة المجمع</span></div>'+
    '<div class="scene-labels" data-labels hidden>'+lots().map(([id,label])=>
      '<button type="button" class="scene-label" data-lot="'+id+'" data-property="'+id+'">'+v.e(label)+'</button>').join('')+'</div>'+
    '<div class="tour-transport"><button type="button" data-replay>إعادة الجولة</button><button type="button" data-skip>تخطّي الجولة</button></div>'+
    '<p class="tour-render-status" data-render-status hidden>العرض ثلاثي الأبعاد غير متاح على الجهاز. اختار العقار من القائمة للمتابعة.</p></div>'+
    '<ol class="estate-flow" aria-label="مراحل التجربة"><li data-phase="tour" aria-current="step"><span>٠١</span>الجولة</li><li data-phase="overview"><span>٠٢</span>اختيار العقار</li><li data-phase="brief"><span>٠٣</span>طلب التصميم</li></ol>'+
    '<div class="tour-body">'+brief+
    '<noscript><p>لتجربة الجولة وتخصيص الغرف، فعّل JavaScript. '+v.button('استخدم طلب التصميم الأساسي','/request','text-link')+'</p></noscript></div></div></section>';
}

export function parseBrief(raw,property,area) {
  if (!raw) return '';
  if (raw.length>96000) throw failBrief();
  let b;
  try { b=JSON.parse(raw); } catch { throw failBrief(); }
  const valid=(text,max)=>typeof text==='string'&&text.length<=max;
  const nonnegative=(value,max)=>Number.isInteger(value)&&value>=0&&value<=max;
  if (!b || !Object.hasOwn(d.scopes,b.scope) || !valid(b.custom,80) ||
      (property==='other'&&!b.custom.trim()) || !nonnegative(b.levels,30) ||
      !nonnegative(b.gardenArea,area) || !Array.isArray(b.rooms) || b.rooms.length>d.roomLimit ||
      (b.scope==='single'&&b.rooms.length!==1) || (property==='space-only'&&b.scope!=='single') ||
      (property==='land'&&!Object.hasOwn(d.landUses,b.landUse))) throw failBrief();
  const condition=b.condition??'';
  if(typeof condition!=='string'||(condition!==''&&!Object.hasOwn(d.propertyConditions,condition))) throw failBrief();
  const rooms=b.rooms.map(room=>{
    if(!room||!Object.hasOwn(d.spaces,room.type)||!valid(room.note,500)||!room.finishes||
      typeof room.finishes!=='object'||Array.isArray(room.finishes)) throw failBrief();
    const finishes={};
    if(room.area!=null&&(!Number.isFinite(room.area)||room.area<.1||room.area>area)) throw failBrief();
    if(room.dimensions!=null&&!valid(room.dimensions,80)) throw failBrief();
    for(const [key,value] of Object.entries(room.finishes)) {
      if(!Object.hasOwn(d.catalog,key)) throw failBrief();
      if(Array.isArray(value)) {
        const allowed=d.roomFinishOptions(room.type)[key];
        if(!allowed||value.length<2||value.length>allowed.length||new Set(value).size!==value.length||
           value.some(choice=>!allowed.includes(choice))) throw failBrief();
      } else if(value!==d.designer&&!d.catalog[key].includes(value)) throw failBrief();
      if(key==='shade'&&!d.exteriorRooms.includes(room.type)) throw failBrief();
      finishes[key]=value;
    }
    return {type:room.type,note:room.note,area:room.area??null,dimensions:room.dimensions??'',finishes};
  });
  return JSON.stringify({scope:b.scope,custom:property==='other'?b.custom:'',levels:b.levels,condition,
    gardenArea:b.gardenArea,landUse:property==='land'?b.landUse:'',rooms});
}
function failBrief() {
  return Object.assign(new Error('راجع اختيارات العقار والمساحات ثم أرسل الطلب مرة أخرى.'),{status:400});
}
export function renderBrief(raw) {
  if(!raw) return '';
  const b=JSON.parse(raw);
  const basics=[d.scopes[b.scope],b.custom,b.levels?'الأدوار: '+b.levels:'',b.gardenArea?'مساحة الحديقة: '+b.gardenArea+' م²':'',
    d.landUses[b.landUse],label(d.propertyConditions[b.condition])].filter(Boolean);
  const rooms=b.rooms.map((room,i)=>'<details class="brief-room"><summary>'+v.e((i+1)+' · '+d.spaces[room.type])+'</summary>'+
    '<dl>'+(room.area?'<dt>مساحة الغرفة (م²)</dt><dd>'+v.e(room.area)+'</dd>':'')+
    (room.dimensions?'<dt>الأبعاد</dt><dd>'+v.e(room.dimensions)+'</dd>':'')+
    Object.entries(room.finishes).map(([key,choice])=>'<dt>'+v.e(d.finishes[key])+'</dt><dd>'+v.e([choice].flat().map(label).join(' / '))+'</dd>').join('')+
    (room.note?'<dt>ملاحظات</dt><dd>'+v.e(room.note)+'</dd>':'')+'</dl></details>').join('');
  return v.box('مواصفات التصميم','<p>'+basics.map(v.e).join(' · ')+'</p>'+rooms);
}
