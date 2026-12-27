import { readFile, readdir, mkdir, writeFile, copyFile } from 'node:fs/promises';

const load = path => readFile(new URL(path,import.meta.url),'utf8');
const dictionary = Object.fromEntries((await load('./worker/en.txt')).replace(/^\uFEFF/,'').split(/\r?\n/)
  .filter(line=>line.includes('|')).map(line=>[line.slice(0,line.indexOf('|')),line.slice(line.indexOf('|')+1)]));
const terms = Object.keys(dictionary).sort((a,b)=>b.length-a.length).map(term=>RegExp.escape(term));
const pattern = new RegExp(terms.join('|'),'gu');
const english = source => source.replace(pattern,term=>dictionary[term])
  .replaceAll("'ar-EG-u-nu-arab'","'en-EG-u-nu-latn'").replaceAll("'ar-EG'","'en-EG'");
const exportsIn = source => [...source.matchAll(/^export (?:const|function) (\w+)/gm)].map(match=>match[1]);
const bundled = (name,source) => 'const '+name+' = (() => {\n'+source.replace(/^export /gm,'')+
  '\nreturn {'+exportsIn(source).join(',')+'};\n})();\n';

const assets = {};
for (const name of await readdir(new URL('./public/',import.meta.url))) {
  const extension = name.split('.').pop();
  const type = {css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',svg:'image/svg+xml',woff2:'font/woff2',jpg:'image/jpeg',png:'image/png',webm:'video/webm'}[extension];
  if (!type) throw new Error('Unsupported embedded asset '+name);
  const binary = ['woff2','jpg','png','webm'].includes(extension);
  const body = binary ? await readFile(new URL('./public/'+name,import.meta.url),'base64') : await load('./public/'+name);
  assets[name] = {type,body,binary};
}
for (const name of ['tour','intro','site']) assets[name+'.en.js']={...assets[name+'.js'],body:english(assets[name+'.js'].body)};
assets['locale-label.js']={type:'text/javascript; charset=utf-8',body:
  'const labels='+JSON.stringify(dictionary)+';\nexport const label = value => document.documentElement.lang === "en" && Object.hasOwn(labels,value) ? labels[value] : value;'};

const catalog = bundled('canonical',await load('./public/design-catalog.js'));
const views = await load('./worker/views.mjs');
const tour = await load('./worker/tour.mjs');
const routes = await load('./worker/routes.fragment');
const registry = await load('./worker/registry.fragment');
const runtime = await load('./worker/runtime.fragment');
const handlers = ['ar','en'].map(lang=>{
  const render = lang==='en'?english:source=>source;
  return JSON.stringify(lang)+': (()=>{\nconst LANG='+JSON.stringify(lang)+';\n'+
    'const label = value => LANG==="en" && Object.hasOwn(dictionary,value) ? dictionary[value] : value;\n'+
    'const d = {...canonical};\n'+
    'for (const key of ["properties","spaces","finishes","scopes","landUses","counts","areaTypes"]) '+
    'd[key] = Object.fromEntries(Object.entries(canonical[key]).map(([id,value])=>[id,label(value)]));\n'+
    bundled('v',render(views))+bundled('t',render(tour))+
    render(runtime).replace('  /* ROUTES */',()=>render(registry+routes)).replace('export default {fetch:handle};','return handle;')+'\n})()';
}).join(',\n');
const output = catalog+'const dictionary = '+JSON.stringify(dictionary)+';\nconst assets = '+JSON.stringify(assets)+';\n'+
  'const handlers = {'+handlers+'};\n'+
  'export default {fetch(request,env){const url=new URL(request.url); const cookie=request.headers.get("cookie")||""; '+
  'const selected=url.searchParams.get("lang"); const lang=selected==="en"||selected==="ar"?selected:(/(?:^|;\\s*)lyra_lang=en(?:;|$)/.test(cookie)?"en":"ar"); '+
  'return handlers[lang](request,env);}};\n';
await mkdir(new URL('./dist/server/',import.meta.url),{recursive:true});
await mkdir(new URL('./dist/.openai/',import.meta.url),{recursive:true});
await copyFile(new URL('./.openai/hosting.json',import.meta.url),new URL('./dist/.openai/hosting.json',import.meta.url));
await writeFile(new URL('./dist/server/index.js',import.meta.url),output);

