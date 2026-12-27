import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import app from './dist/server/index.js';

const sqlite = new DatabaseSync(':memory:');
sqlite.exec('PRAGMA foreign_keys=ON');
sqlite.exec(readFileSync(new URL('./drizzle/0000_lyra.sql',import.meta.url),'utf8'));
sqlite.exec(readFileSync(new URL('./drizzle/0001_design_brief.sql',import.meta.url),'utf8'));
sqlite.exec(readFileSync(new URL('./drizzle/0002_studio_registry.sql',import.meta.url),'utf8'));
const objects = new Map();
const DB = {
  prepare(sql) {
    return {bind(...args) {
      const query = sqlite.prepare(sql);
      return {
        first: async()=>query.get(...args) ?? null,
        all: async()=>({results:query.all(...args)}),
        run: async()=>({meta:query.run(...args)}),
      };
    }};
  },
  async batch(statements) {
    sqlite.exec('BEGIN IMMEDIATE');
    try {
      const pending = statements.map(statement=>statement.run());
      await Promise.all(pending);
      sqlite.exec('COMMIT');
    } catch (error) {
      sqlite.exec('ROLLBACK');
      throw error;
    }
  },
};
const env = {
  DB, LYRA_ADMIN_USER_ID:'admin',
  BUCKET:{
    put: async(key,body)=>objects.set(key,body),
    get: async key=>objects.has(key)?{body:objects.get(key)}:null,
    delete: async key=>objects.delete(key),
  },
};
const origin = 'https://lyra.test';
const fixture = (path,user='',fields=null,from=origin) => {
  const headers = new Headers();
  if (user) {
    headers.set('oai-authenticated-user-id',user);
    // Equal emails must never confer the same ownership or administrator role.
    headers.set('oai-authenticated-user-email','shared@example.test');
  }
  if (fields) headers.set('origin',from);
  const body = fields instanceof FormData ? fields : fields && new URLSearchParams(fields);
  return app.fetch(new Request(origin+path,{method:fields?'POST':'GET',headers,body}),env);
};
async function check(path,user,expected,fields=null,from=origin) {
  const response = await fixture(path,user,fields,from);
  assert.equal(response.status,expected,path);
  return response;
}
await check('/health','',200);
assert.match(await (await check('/','',200)).text(),/dir="rtl"/);
const intro = await (await check('/','client-a',200)).text();
assert.match(intro,/data-intro="arrival"/);
assert.doesNotMatch(intro,/data-brief-form|<footer/);
const explore = await (await check('/explore','client-a',200)).text();
assert.match(explore,/data-property-filter="all" aria-pressed="true" aria-controls="property-options"/);
assert.match(explore,/data-property-group="commercial" href="\/design\/shop"/);
assert.match(explore,/data-property-group="outdoor" href="\/design\/garden"/);
for (const concept of ['villa','townhouse','penthouse','apartment','shop','chalet','chalet-garden','roof-apartment','roof','garden','land']) {
  const design = await (await check('/design/'+concept,'client-a',200)).text();
  assert.match(design,new RegExp('data-initial="'+concept+'"'));
  assert.ok(explore.includes('href="/design/'+concept+'"'));
}
assert.equal((await check('/?concept=villa','',303)).headers.get('location'),'/design/villa');
const fallback = await (await check('/?concept=%3Cscript%3E','',200)).text();
assert.match(fallback,/data-intro="arrival"/);
assert.doesNotMatch(fallback,/<script>/);
for (const asset of ['tour.js','intro.js','tour.en.js','intro.en.js','preferences.js','tour-scene.js','design-catalog.js','tour.css','three.core.min.js','three.module.min.js']) await check('/assets/'+asset,'',200);
assert.match(await (await check('/design/villa','client-a',200)).text(),/data-brief-form/);
const english = await (await check('/design/villa?lang=en','client-a',200)).text();
assert.match(english,/lang="en" dir="ltr"/);
assert.match(english,/Tell us about your property/);
assert.match(english,/Primary bedrooms with dressing rooms/);
assert.match(english,/Live 3D preview/);
assert.match(english,/data-preview-slot/);
assert.match(english,/id="estimate" class="estimate"/);
assert.match(english,/Preliminary estimate/);
const language = await check('/language?lang=en&next=%2Fdesign%2Fvilla','client-a',303);
assert.equal(language.headers.get('location'),'/design/villa');
assert.match(language.headers.get('set-cookie'),/^lyra_lang=en;/);
assert.equal((await check('/language?lang=en&next=https%3A%2F%2Fexample.com','',303)).headers.get('location'),'/');
assert.match(await (await check('/login?lang=en','',200)).text(),/Continue with ChatGPT/);
assert.doesNotMatch(await (await check('/contact?lang=en','',200)).text(),/instagram\.com|wa\.me|tel:|mailto:/);
await check('/about','',200);
await check('/services','',200);
await check('/portfolio','',200);
const studioPortfolio=await (await check('/portfolio?category=bath&lang=en','client-a',200)).text();
assert.match(studioPortfolio,/studio-bath\.svg/);
assert.doesNotMatch(studioPortfolio,/studio-entry\.svg/);
assert.match(studioPortfolio,/Lyra Interiors/);
for (const [slug,images] of Object.entries({'demo-living':['living'],'studio-entries':['entry','entry-detail'],'demo-bedroom':['bedroom','bedroom-detail'],'studio-bathrooms':['bath','bath-detail']})) {
  const detail=await (await check('/portfolio/'+slug,'client-a',200)).text();
  for(const image of images) {
    assert.ok(detail.includes('/assets/studio-'+image+'.svg'));
    assert.equal((await check('/assets/studio-'+image+'.svg','client-a',200)).headers.get('content-type'),'image/svg+xml');
  }
  assert.match(detail,/href="\/explore#properties"/);
}
await check('/assets/living.svg','',200);
const anonymous = await check('/request','',303);
assert.equal(anonymous.headers.get('location'),'/signin-with-chatgpt?return_to=%2Frequest');
await check('/admin','client-b',403);
await check('/admin','admin',200);
await check('/admin/pricing','admin',303,{concept:120,design:250,supervision:400,exchange:50,effective:'2020-01-01'});
assert.match(await (await check('/request','client-a',200)).text(),/data-exchange="50"/);
assert.match(await (await check('/design/villa','client-a',200)).text(),/data-rates="\{&quot;concept&quot;:120,&quot;design&quot;:250,&quot;supervision&quot;:400\}" data-exchange="50"/);
assert.match(await (await check('/request?property=penthouse','client-a',200)).text(),/<option value="penthouse" selected>/);
const draft = new FormData();
for (const [key,val] of Object.entries({property:'villa',area:70,style:'modern',service:'design',budget:'10000',location:'Cairo',notes:'Confidential brief'})) draft.set(key,val);
draft.set('files',new Blob(['%PDF-1.4 test']), 'private.pdf');
const submitted = await check('/request','client-a',303,draft);
assert.equal(submitted.headers.get('location'),'/request/1');
await check('/request/1','client-b',404);
await check('/file/1','client-b',404);
const file = await check('/file/1','client-a',200);
assert.match(file.headers.get('content-disposition'),/^attachment/);
assert.match(await file.text(),/^%PDF/);
const tourBrief = new FormData();
for (const [key,val] of Object.entries({property:'villa',area:220,style:'modern',service:'design',budget:'180000',location:'Cairo'})) tourBrief.set(key,val);
const data = {scope:'full',custom:'',levels:2,gardenArea:40,landUse:'',rooms:[{type:'master-dressing',note:'Quiet reading corner',finishes:{walls:'دهان مطفي',color:'يختاره المصمم',floor:['بورسلين','SPC','Vinyl']}},{type:'garden',note:'',finishes:{garden:'حمام سباحة',shade:'برجولة'}}]};
tourBrief.set('design_brief',JSON.stringify({...data,gardenArea:221}));
await check('/request','client-a',400,tourBrief);
tourBrief.set('design_brief',JSON.stringify({...data,rooms:[{type:'bedroom',note:'',finishes:{shade:'برجولة'}}]}));
await check('/request','client-a',400,tourBrief);
for(const floor of [['بورسلين','بورسلين'],['بورسلين','يختاره المصمم'],['بورسلين','نجيل']]) {
  tourBrief.set('design_brief',JSON.stringify({...data,rooms:[{type:'bedroom',note:'',finishes:{floor}}]}));
  await check('/request','client-a',400,tourBrief);
}
tourBrief.set('design_brief',JSON.stringify(data));
tourBrief.set('master_plan',new Blob(['%PDF-1.4 plan']),'master.pdf');
tourBrief.set('files',new Blob([Buffer.from('00000014667479706d703432','hex')]),'reference.mp4');
const guided = await check('/request','client-a',303,tourBrief);
assert.equal(guided.headers.get('location'),'/request/2');
for (const viewer of ['admin','client-a']) {
  const detail=await (await check('/request/2',viewer,200)).text();
  assert.match(detail,/ماستر بدريسنج/);
  assert.match(detail,/حمام سباحة/);
  assert.match(detail,/بورسلين \/ SPC \/ Vinyl/);
  assert.match(detail,/التظليل الخارجي/);
  assert.match(detail,/برجولة/);
  assert.match(detail,/المخطط العام/);
}
await check('/file/2','client-b',404);
assert.equal((await check('/file/2','client-a',200)).headers.get('content-type'),'video/mp4');
await check('/admin/project/1','admin',303,{title:'Villa',phase:'design'});
await check('/admin/update/1','admin',303,{body:'Review complete.'});
assert.match(await (await check('/request/1','client-a',200)).text(),/Review complete/);
const future = (new Date().getUTCFullYear()+1)+'-07-01T12:00';
await check('/admin/slots','admin',403,{starts:future},'https://other.test');
await check('/admin/slots','admin',303,{starts:future});
const bookings = await Promise.all(['client-a','client-b'].map(user=>fixture('/book',user,{slot:1})));
assert.deepEqual(bookings.map(r=>r.status).sort(),[303,409]);
const owner = bookings[0].status===303?'client-a':'client-b';
const other = owner==='client-a'?'client-b':'client-a';
await check('/admin/booking/1','admin',303,{status:'confirmed'});
await check('/book/1/cancel',other,404,{});
await check('/book/1/cancel',owner,303,{});
await check('/book',other,303,{slot:1});
const gallery = new FormData();
gallery.set('title','Gallery fixture');
gallery.set('category','living');
gallery.set('description','Sample work');
gallery.set('published','0');
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jg1sAAAAASUVORK5CYII=','base64');
gallery.set('files',new Blob([png]),'sample.png');
await check('/admin/gallery/new','admin',303,gallery);
await check('/portfolio/1','',404);
await check('/gallery-photo/1','',404);
await check('/gallery-photo/1','admin',200);
gallery.delete('files');
gallery.set('published','1');
await check('/admin/gallery/1','admin',303,gallery);
assert.match(await (await check('/portfolio?category=living','',200)).text(),/Gallery fixture/);
assert.deepEqual(Buffer.from(await (await check('/gallery-photo/1','',200)).arrayBuffer()),png);
console.log('PASS: Worker pages, roles and identity, estimator, private R2 access, project updates, booking race and cancellation, gallery publication.');

// Registry indexes online requests and preserves room material priorities.
const indexed=sqlite.prepare(`SELECT sd.id,sp.area,sp.condition,c.user_id FROM studio_designs sd
  JOIN studio_properties sp ON sp.id=sd.property_id JOIN studio_clients c ON c.id=sp.client_id WHERE sd.request_id=2`).get();
assert.equal(indexed.area,220);
const savedChoices=sqlite.prepare(`SELECT c.value FROM studio_choices c JOIN studio_rooms r ON r.id=c.room_id
  WHERE r.design_id=? AND c.category='floor' ORDER BY c.priority`).all(indexed.id);
assert.deepEqual(savedChoices.map(row=>row.value),['بورسلين','SPC','Vinyl']);
await check('/admin/registry','client-a',403);
await check('/admin/registry/client','client-a',403,{name:'blocked'});
await check('/admin/registry/client','admin',403,{name:'blocked'},'https://other.test');
const addedClient=await check('/admin/registry/client','admin',303,{name:'Fixture offline client',email:'client@example.test',phone:'01000000000',notes:'Test'});
const clientPath=addedClient.headers.get('location');
assert.match(await (await check(clientPath,'admin',200)).text(),/Fixture offline client/);
const addedProperty=await check(clientPath+'/property','admin',303,{name:'Fixture apartment',kind:'apartment',area:'150.25',location:'Cairo',condition:'renovation'});
const propertyPath=addedProperty.headers.get('location');
const addedDesign=await check(propertyPath+'/design','admin',303,{title:'Fixture design',style:'scandinavian',budget:'90000',notes:'Test'});
const designPath=addedDesign.headers.get('location');
await check(designPath+'/room','admin',303,{kind:'bedroom',area:'17.25',dimensions:'4 × 4.3 m',notes:'Bedroom test'});
const room=sqlite.prepare("SELECT * FROM studio_rooms WHERE notes='Bedroom test'").get();
assert.equal(room.area,17.25);
await check('/admin/registry/room/'+room.id,'admin',303,new URLSearchParams([['floor','SPC'],['floor','LVT']]));
assert.match(await (await check(designPath,'admin',200)).text(),/LVT/);
await check(designPath+'/phase','admin',303,{phase:'approval'});
assert.equal(sqlite.prepare('SELECT phase FROM studio_designs WHERE id=?').get(room.design_id).phase,'approval');
const upload=new FormData();
upload.set('kind','plan');
upload.set('room',room.id);
upload.set('files',new Blob(['%PDF-1.4 registry']),'fixture-plan.pdf');
await check(designPath+'/files','admin',303,upload);
const savedFile=sqlite.prepare('SELECT id FROM studio_files WHERE room_id=?').get(room.id);
await check('/admin/registry/file/'+savedFile.id,'client-a',403);
assert.match(await (await check('/admin/registry/file/'+savedFile.id,'admin',200)).text(),/registry/);
await check('/admin/registry/materials/floor','admin',303,{enabled:'بورسلين'});
assert.equal(sqlite.prepare("SELECT enabled FROM studio_materials WHERE category='floor' AND value='SPC'").get().enabled,0);
assert.match(await (await check('/design/villa','client-a',200)).text(),/data-disabled-materials="[^"]*SPC/);
assert.match(await (await check('/admin/registry/materials?lang=en','admin',200)).text(),/Material catalog/);
sqlite.exec("INSERT INTO requests(user_id,property,area,style,service,budget,location,notes,submission) SELECT id,'villa',90,'modern','design','10000','Giza','','legacy-fixture' FROM users WHERE account_id='client-a'");
await check('/admin/registry/sync','admin',303,{});
await check('/admin/registry/sync','admin',303,{});
assert.equal(sqlite.prepare("SELECT count(*) AS count FROM studio_designs sd JOIN requests r ON r.id=sd.request_id WHERE r.submission='legacy-fixture'").get().count,1);
assert.deepEqual(sqlite.prepare('PRAGMA foreign_key_check').all(),[]);
console.log('PASS: registry ownership, offline records and files, material availability, normalized online choices, and idempotent legacy linking.');

