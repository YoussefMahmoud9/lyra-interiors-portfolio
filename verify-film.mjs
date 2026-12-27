import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import app from './dist/server/index.js';

// Public artwork must not query private customer data. Instrument decoder input
// lengths to prove HEAD and small seeks avoid decoding the complete 4K film.
const env={DB:{prepare(){throw Error('Artwork requested a database query');}}};
const originalAtob=globalThis.atob;
let decodedInputs=[];
globalThis.atob=value=>{decodedInputs.push(value.length);return originalAtob(value);};
try {
 const films=(await readdir(new URL('./public/',import.meta.url))).filter(name=>/^lyra-architecture.*\.webm$/.test(name));
 assert.ok(films.length);
 for(const name of films) {
  const file=await readFile(new URL('./public/'+name,import.meta.url));
  const path='https://lyra.test/assets/'+name;
  async function request(range,method='GET') {
   decodedInputs=[];
   return app.fetch(new Request(path,{method,headers:range?{Range:range}:{}}),env);
  }
  const full=await request();
  assert.equal(full.status,200);
  assert.equal(full.headers.get('content-type'),'video/webm');
  assert.match(full.headers.get('content-security-policy'),/media-src 'self';/);
  assert.equal(Number(full.headers.get('content-length')),file.length);
  assert.deepEqual(Buffer.from(await full.arrayBuffer()),file);
  const cases=[['bytes=0-63',0,63],['bytes=64-',64,file.length-1],['bytes=-16',file.length-16,file.length-1],['bytes=1-1',1,1],['bytes=2-3',2,3],['bytes=3-7',3,7],['bytes='+String(file.length-1)+'-',file.length-1,file.length-1],['bytes=-'+String(file.length+1),0,file.length-1]];
  let seed=53;
  for(let i=0;i<24;i++) {
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const start=seed%file.length,end=Math.min(file.length-1,start+1+seed%91);
   cases.push(['bytes='+start+'-'+end,start,end]);
  }
  for(const [range,start,end] of cases) {
   const response=await request(range);
   assert.equal(response.status,206,range);
   assert.equal(response.headers.get('content-range'),'bytes '+start+'-'+end+'/'+file.length);
   assert.equal(Number(response.headers.get('content-length')),end-start+1);
   assert.deepEqual(Buffer.from(await response.arrayBuffer()),file.subarray(start,end+1),range);
   assert.ok(decodedInputs.reduce((sum,length)=>sum+length,0)<=Math.ceil((end-start+3)/3)*4,range+' decodes only aligned groups');
  }
  for(const range of ['bytes=999999999-','bytes=4-2','bytes=-0','bytes=0-1,4-5','bytes=','bad']) {
   const response=await request(range);
   assert.equal(response.status,416,range);
   assert.equal(response.headers.get('content-range'),'bytes */'+file.length);
   assert.deepEqual(decodedInputs,[],range+' does not decode');
  }
  for(const range of [null,'bytes=0-31']) {
   const head=await request(range,'HEAD');
   assert.equal(head.status,200);
   assert.equal(Number(head.headers.get('content-length')),file.length);
   assert.equal((await head.arrayBuffer()).byteLength,0);
   assert.deepEqual(decodedInputs,[],'HEAD does not decode');
  }
  console.log('PASS: '+name+' exact bytes, aligned/random/suffix ranges, invalid ranges, no-decode HEAD.');
 }
} finally {globalThis.atob=originalAtob;}
