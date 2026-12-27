export const e = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const services = {concept:'تصور وتصميم مبدئي', design:'تصميم داخلي متكامل', supervision:'تصميم وإشراف'};
export const categories = {living:'معيشة',entry:'المداخل والاستقبال',bedroom:'غرف نوم',bath:'الحمامات',kitchen:'مطابخ',commercial:'مساحات تجارية',other:'أخرى'};
export const types = {...d.properties, office:'مكتب', retail:'محل تجاري'};
export const styles = {modern:'عصري', contemporary:'معاصر', classic:'كلاسيكي', japandi:'Japandi', minimal:'مينيمال', scandinavian:'Scandinavian', industrial:'Industrial', bohemian:'Bohemian', artdeco:'Art Deco', neoclassical:'Neo-Classical', modernclassic:'Modern Classic', rustic:'Rustic', farmhouse:'Farmhouse', mediterranean:'Mediterranean', midcentury:'Mid-Century Modern', transitional:'Transitional', eclectic:'Eclectic', biophilic:'Biophilic', organic:'Organic Modern', wabisabi:'Wabi-Sabi', luxury:'Luxury Modern', open:'لم أقرر بعد'};
export const statuses = {new:'جديد', reviewing:'قيد المراجعة', accepted:'مقبول', declined:'مغلق', concept:'التصور', design:'التصميم', approval:'موافقة العميل', delivery:'التسليم', complete:'مكتمل', reserved:'محجوز', confirmed:'مؤكد', cancelled:'ملغى'};
export const opts = (values, current = '') => Object.entries(values).map(([key,label]) =>
  '<option value="'+e(key)+'"'+(String(current)===key?' selected':'')+'>'+e(label)+'</option>').join('');
export const field = (label, name, attrs = 'required') => '<label>'+e(label)+'<input name="'+name+'" '+attrs+'></label>';
export const select = (label, name, values, current) => '<label>'+e(label)+'<select name="'+name+'">'+opts(values,current)+'</select></label>';
export const area = (label,name,attrs='') => '<label>'+e(label)+'<textarea name="'+name+'" '+attrs+'></textarea></label>';
export const upload = (label, accept, required = false) => field(label,'files','type="file" multiple accept="'+accept+'"'+(required?' required':''));
export const button = (label, href, kind='button') => '<a class="'+kind+'" href="'+e(href)+'">'+e(label)+'</a>';
export const form = (action, body, label, multipart = false) =>
  '<form method="post" action="'+e(action)+'"'+(multipart?' enctype="multipart/form-data"':'')+'>'+body+'<button>'+e(label)+'</button></form>';
export function heading(kicker,title,description='',subsection=false) {
  const tag=subsection?'h2':'h1';
  return '<header class="sectionhead"><span class="eyebrow">'+e(kicker)+'</span><'+tag+'>'+e(title)+'</'+tag+'>'+(description?'<p>'+e(description)+'</p>':'')+'</header>';
}
export function icon(name) {
  const paths={
    house:'<path d="m3 11 9-7 9 7v9H3zM9 20v-6h6v6"/>',
    tower:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h1m4 0h1m-6 4h1m4 0h1m-6 4h1m4 0h1m-3 6v-3"/>',
    shop:'<path d="M3 10h18l-2-6H5zM5 10v10h14V10m-8 10v-6h5m-8 0h1"/>',
    leaf:'<path d="M20 4c-8-1-14 3-14 9a5 5 0 0 0 5 5c6 0 10-6 9-14ZM4 21l10-10"/>',
    plot:'<path d="m3 8 9-4 9 4-9 4zm0 4 9 4 9-4M3 16l9 4 9-4"/>',
    frame:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 4v16m0-8h11"/>',
    spark:'<path d="M12 3l2.1 6.9L21 12l-6.9 2.1L12 21l-2.1-6.9L3 12l6.9-2.1z"/>',
    pencil:'<path d="m4 20 4.2-.8 11-11-3.4-3.4-11 11zM13.6 7l3.4 3.4"/>',
    check:'<path d="m4 12 5 5 11-11"/>',
    user:'<circle cx="12" cy="8" r="3"/><path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1"/>',
  };
  return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.house)+'</svg>';
}
const brand = () => '<a class="brand" href="/" dir="ltr" aria-label="Lyra Interiors"><img class="brand-mark" src="/assets/studio-logo.png" alt="" width="38" height="38"><span class="brand-name">LYRA<small>INTERIORS</small></span></a>';

export function layout(title, body, user, {demo=false,surface='',returnPath='/'}={}) {
  const account = user ? '<a class="button account-link" href="'+(user.role==='admin'?'/admin':'/dashboard')+'">'+icon('user')+e(user.role==='admin'?'الإدارة':'حسابي')+'</a>' : '';
  const nav = [['الرئيسية','/'],['اختار عقارك','/explore'],['من نحن','/about'],['الخدمات','/services'],['المشاريع','/portfolio'],['تواصل معنا','/contact']]
    .map(([label,path])=>'<a href="'+e(path)+'"'+(title===label?' aria-current="page"':'')+'>'+label+'</a>').join('');
  const scene=surface==='intro'||surface==='explore';
  const film=surface==='intro';
  const suffix=LANG==='en'?'.en':'';
  const toggle='/language?lang='+(LANG==='en'?'ar':'en')+'&amp;next='+encodeURIComponent(returnPath);
  const preferences='<div class="nav-preferences"><a class="locale-link" href="'+toggle+'" lang="'+(LANG==='en'?'ar':'en')+'">'+(LANG==='en'?'العربية':'English')+'</a>'+
    '<select class="theme-select" data-theme-select aria-label="المظهر"><option value="system">تلقائي</option><option value="light">فاتح</option><option value="dark">داكن</option></select></div>';
  return '<!doctype html><html lang="'+LANG+'" dir="'+(LANG==='en'?'ltr':'rtl')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+
    '<meta name="description" content="استوديو للتصميم الداخلي. استكشف المشاريع وابدأ تصميم مساحتك.">'+
    '<title>'+e(title)+' | Lyra Interiors</title><link rel="icon" href="/assets/studio-logo.png" type="image/png"><script src="/assets/preferences.js"></script><link rel="stylesheet" href="/assets/style.css"><link rel="stylesheet" href="/assets/experience.css"><script src="/assets/site'+suffix+'.js" defer></script>'+
    (surface?'<link rel="stylesheet" href="/assets/tour.css"><script type="module" src="/assets/estate-flow.js"></script>':'')+'</head><body data-estate-identity="'+e(user?String(user.id)+':'+user.role:'guest')+'"'+(film?' class="film-page"':'')+'>'+
    '<a class="skip" href="#main">انتقل للمحتوى</a><header class="top"><div class="wrap nav">'+brand()+
    (film?'':'<nav aria-label="التنقل الرئيسي">'+nav+'</nav>')+
    '<div class="actions">'+preferences+(film?'':account)+'<a class="button secondary" href="/login">تسجيل الدخول</a></div></div></header>'+
    '<main id="main">'+(demo&&!film?'<div class="wrap demo-strip"><strong class="demo-badge">نسخة اختبار خاصة</strong></div>':'')+body+'</main>'+
    (film?'':'<footer><div class="wrap footer">'+brand()+'<span>استوديو للتصميم الداخلي</span><a href="/contact">تواصل معنا</a></div></footer>')+'</body></html>';
}



export const servicesBlock = (subsection=false) => '<div class="grid three">'+Object.values(services).map((service,i) =>
  '<article class="card service-card"><div class="service-top"><span class="service-icon">'+icon(['spark','pencil','check'][i])+'</span><span class="eyebrow">0'+(i+1)+'</span></div>'+(subsection?'<h3>':'<h2>')+e(service)+(subsection?'</h3>':'</h2>')+'<p>'+[
    'نستكشف احتياجاتك ونضع تصوراً للألوان والخامات وتوزيع المساحة.',
    'نطور التصور إلى تفاصيل ومخططات تساعدك على تنفيذ التصميم.',
    'نراجع تطبيق التصميم وننسق القرارات أثناء التنفيذ.'
  ][i]+'</p></article>').join('')+'</div>';

export function login(user) {
  return wrapped('<section class="access-card">'+heading('LYRA / CLIENT ACCESS','ادخل لحسابك','تابع طلباتك ومواعيدك وملفات مشروعك.')+
    '<p>'+e(user?'أنت مسجّل دخول بالفعل.':'استخدم الإيميل أو Google حسب طريقة دخولك لحساب ChatGPT.')+'</p>'+
    (user?button('افتح حسابي',user.role==='admin'?'/admin':'/dashboard')+' '+button('خروج','/signout-with-chatgpt?return_to=%2F','button secondary'):
      button('استمر بحساب ChatGPT','/signin-with-chatgpt?return_to=%2Fdashboard'))+'</section>');
}
export function contact() {
  return wrapped('<section class="access-card">'+heading('CONTACT','Contact details are not included','This public source edition contains no studio contact information.')+'</section>');
}


export const box = (title, body) => '<section class="card"><h2>'+e(title)+'</h2>'+body+'</section>';
export const empty = message => '<p class="muted">'+e(message)+'</p>';
export const pill = key => '<span class="pill">'+e(statuses[key] || key)+'</span>';
export const amount = (value, currency) => new Intl.NumberFormat('ar-EG',{style:'currency',currency,maximumFractionDigits:0}).format(value);
export const priceData = pricing => ({concept:pricing.concept, design:pricing.design, supervision:pricing.supervision});
export function estimator(pricing) {
  if (!pricing) return '';
  return '<aside id="estimate" class="estimate" data-rates="'+e(JSON.stringify(priceData(pricing)))+'" data-exchange="'+e(pricing.exchange)+'">'+
    '<strong>التقدير المبدئي</strong><output aria-live="polite">أدخل المساحة واختر الخدمة.</output>'+
    '<small>'+e(pricing.example?'أسعار وسعر صرف تجريبيان للتوضيح.':('سعر التحويل المعتمد بتاريخ '+pricing.effective+'.'))+
    ' المبلغ بالدولار تقريبي. السعر النهائي بعد مراجعة نطاق العمل.</small></aside>';
}
export const wrapped = body => '<div class="wrap section">'+body+'</div>';
export const about = () => wrapped(heading('LYRA / STUDIO','من نحن','نصمم مساحات داخلية تبدأ من طريقة استخدام المكان وتجمع بين الراحة والخامات والإضاءة.')+
  '<img class="banner" src="/assets/living.svg" alt="تصور لمساحة معيشة">'+button('تواصل معنا','/contact'));
export const servicePage = (portal='') => wrapped(heading('LYRA / SERVICES','خدمات التصميم الداخلي')+servicesBlock()+
  '<div class="actions panels">'+button('ابدأ طلب تصميم',portal+'/explore#properties')+button('احجز استشارة',portal+'/book','button secondary')+'</div>');
export const note = body => '<p class="notice">'+e(body)+'</p>';
export const dateText = value => e(value.replace('T',' · '))+' بتوقيت القاهرة';
export function portfolioCard(item) {
  const src = item.cover ? '/gallery-photo/'+item.cover : item.images?.length ? '/assets/studio-'+item.images[0]+'.jpg' : item.example ? '/assets/'+item.example+'.svg' : '';
  return '<article class="card project">'+(src?'<a class="project-media" href="/portfolio/'+item.id+'" aria-label="'+e(item.title)+'"><img loading="lazy" src="'+e(src)+'" alt=""></a>':'')+
    '<div class="project-copy"><span class="eyebrow">'+e(categories[item.category])+'</span><h2><a href="/portfolio/'+item.id+'">'+e(item.title)+'</a></h2>'+
    (item.example?'<span class="pill">تصور تجريبي</span>':'')+'</div></article>';
}
