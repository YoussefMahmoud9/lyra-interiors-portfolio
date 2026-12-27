export const properties = {
  villa:'فيلا', townhouse:'تاون هاوس', penthouse:'بنتهاوس', apartment:'شقة',
  shop:'محل تجاري', chalet:'شاليه', 'chalet-garden':'شاليه بحديقة',
  'roof-apartment':'شقة بروف', roof:'روف / تراس', garden:'حديقة', land:'أرض فضاء',
  'space-only':'مساحة واحدة', other:'نوع آخر',
};
export const spaces = {
  bedroom:'غرفة نوم', master:'غرفة نوم ماستر', 'master-dressing':'ماستر بدريسنج',
  bathroom:'حمام', kitchen:'مطبخ', reception:'ريسبشن', living:'صالة معيشة',
  balcony:'بلكونة', garden:'حديقة', garage:'جراج', retail:'مساحة عرض', terrace:'روف / تراس',
};
export const exteriorRooms = ['garden','terrace','balcony','garage'];
export const propertyConditions={unfinished:'بدون تشطيب',partial:'تشطيب جزئي',finished:'تشطيب كامل',renovation:'تجديد'};
export const colorHex={'أوف وايت':'#ebe5d7','رملي':'#d0bb9a','جريج':'#b4ab9c','زيتوني':'#858b6a','تيراكوتا':'#bd765c','أزرق رمادي':'#8e9daa','فحمي':'#555658'};
export const catalog = {
  walls:['دهان مطفي','دهان بلاستيك','دهان زيت','لاكيه','دهان نصف لامع','دهان لامع','دهان ديكوري','جرافياتو','ميكروسيمنت','ستوكو','مارمورينو','ورق حائط','ألواح خشب','MDF','HPL','PVC','WPC','رخام','كسوة حجر','ترافرتين','جبس بورد','بلاط سيراميك','دهان ملمس خشن','ستوكو فينيشي','ورق حائط ثلاثي الأبعاد','دهان إسمنتي','قشرة خشب','شرائح خشب','حجر هاشمي','حجر مايكا','طوب ديكوري','بديل الرخام','ألواح بديل الخشب'],
  color:Object.keys(colorHex),
  floor:['بورسلين','سيراميك','باركيه بلوط','رخام','جرانيت','ترافرتين','ميكروسيمنت','لامينيت','SPC','LVT','Vinyl','HDF','حجر خارجي','نجيل','حجر طبيعي','تيرازو','موزاييك','باركيه طبيعي','باركيه هندسي'],
  woodCoating:['قشرة طبيعية','ميلامين','HPL','لاكيه','دوكو','Wood Stain','Wood Polish'],
  wood:['خشب بلوط','خشب جوز','زان','موسكي','تيك','ماهوجني','MDF','Plywood','HDF','أشي','Chipboard','Blockboard','OSB'],
  counter:['رخام','جرانيت','كوارتز','Carrara','Calacatta','Statuario','Emperador','Galala','ترافرتين','Quartzite','Crema Marfil','Nero Marquina','Silvia','Sunny Menia','Black Aswan','Red Aswan','Rosa Beta','New Halayeb','Imperial Red','Limestone','Sandstone','Onyx','Slate'],
  ceiling:['دهان بسيط','جبس بورد بإضاءة مخفية','شرائح خشب','سقف مكشوف','سقف خرساني','سقف معلق','سقف معدني','سقف مشدود','سقف متعدد المستويات','برجولة','سقف جبس بورد','سقف مستعار','سقف عائم','سقف ديكوري'],
  shade:['مكشوف للسماء','برجولة','مظلة قماشية'],
  lighting:['دافئة ٢٧٠٠ كلفن','دافئة ٣٠٠٠ كلفن','محايدة ٤٠٠٠ كلفن','طبقات إضاءة','Spotlight','Downlight','Track Light','LED Strip','Pendant','Chandelier','Cove Lighting','Task Lighting','Accent Lighting','Indirect Lighting','Panel Light','Linear Profile','Wall Sconces','Floor Lamp','Wall Washer'],
  dressing:['دريسنج مفتوح','دريسنج مغلق','دولاب مدمج','جزيرة تخزين','بدون دريسنج'],
  garden:['جلسة ونباتات','حمام سباحة','أشجار ومساحة خضراء','رصف بالكامل','جراج سيارات','دمج جزئي مع المبنى'],
};
export const finishes = {walls:'نوع الحوائط',color:'الألوان',floor:'الأرضيات',ceiling:'السقف',shade:'التظليل الخارجي',lighting:'الإضاءة',wood:'نوع الخشب',woodCoating:'تشطيب الأخشاب',counter:'خامة الأسطح',dressing:'الدريسنج والتخزين',garden:'استخدام الحديقة'};
export const scopes = {full:'تصميم المكان بالكامل',single:'تصميم مساحة واحدة'};
export const landUses = {villa:'بناء فيلا',chalet:'بناء شاليه',garden:'تنسيق حديقة',retail:'مشروع تجاري',designer:'يحدده المصمم'};
export const designer = 'يختاره المصمم';
export function roomFinishOptions(type) {
  const outdoor=exteriorRooms.includes(type);
  const wet=['bathroom','kitchen'].includes(type);
  const floor=outdoor
    ? catalog.floor.filter(value=>['بورسلين','حجر خارجي'].includes(value)||(type==='garden'&&value==='نجيل'))
    : catalog.floor.filter(value=>!['نجيل','حجر خارجي'].includes(value)&&(!wet||!['باركيه بلوط','باركيه طبيعي','باركيه هندسي','لامينيت','HDF'].includes(value)));
  const common={color:catalog.color,floor,lighting:catalog.lighting};
  if(outdoor) return {...common,shade:catalog.shade,...(type==='garden'?{garden:catalog.garden}:{})};
  const walls=wet?catalog.walls.filter(value=>!['ورق حائط','ورق حائط ثلاثي الأبعاد','ألواح خشب','قشرة خشب','شرائح خشب','MDF','جبس بورد'].includes(value)):catalog.walls;
  const ceiling=catalog.ceiling.filter(value=>value!=='برجولة');
  const options={walls,...common,ceiling,wood:catalog.wood,woodCoating:catalog.woodCoating};
  if(['bathroom','kitchen','retail'].includes(type)) options.counter=catalog.counter;
  if(['bedroom','master','master-dressing'].includes(type)) options.dressing=catalog.dressing;
  return options;
}
export const roomLimit = 30;
export const counts = {bedroom:'غرف نوم عادية',master:'غرف ماستر من غير دريسنج', 'master-dressing':'غرف ماستر بدريسنج',
  bathroom:'حمامات',kitchen:'مطابخ',reception:'ريسبشن',living:'صالات معيشة',balcony:'بلكونات',
  garden:'حدائق',garage:'جراجات',retail:'مساحات عرض',terrace:'تراسات'};
export const areaTypes = {land:'مساحة الأرض (م²)',default:'المساحة الإجمالية (م²)'};

