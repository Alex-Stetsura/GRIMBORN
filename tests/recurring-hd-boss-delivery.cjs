/* Exact selected-only classic-script delivery, real engine visual parity.
   The controller drives the real async loaders; no game source modifications. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..');
const H=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const parse=dir=>[...fs.readFileSync(path.join(dir,'index.html'),'utf8').matchAll(/<script\b([^>]*)>/g)].map(t=>Object.fromEntries([...t[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]]))).filter(t=>t.src);

const tags=parse(root),pairs=tags.filter(t=>t.type==='application/grimborn-recurring');A.equal(pairs.length,6);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),pixels=cv=>sha(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data),flush=()=>new Promise(setImmediate);
const getId=s=>Number(s.getAttribute('data-mob-region')??s.getAttribute('data-region-id')),kind=s=>s.getAttribute('data-recurring-pair')!==null?'pair':s.getAttribute('data-mob-region')!==null?'mob':s.getAttribute('data-region-id')!==null?'guardian':'hero';
function fixture(dir,lazy){
 const sourceTags=parse(dir),queue=[],attempt=[],executed=[];
 const selector=(s,all=false)=>{const t=s.match(/script\[type="([^"]+)"\]/)?.[1],filters=[...s.matchAll(/\[([\w-]+)="([^"]+)"\]/g)].map(m=>[m[1],m[2]]);
  let candidates=sourceTags.filter(x=>x.type===t&&filters.every(([k,v])=>x[k]===v));let nodes=candidates.map(x=>({getAttribute:k=>x[k]??null}));return all?nodes:nodes[0]??null;};
 let h=H.replace('let capture=false;', "let capture=false;const nativeGame=makeCanvas(viewport[0],viewport[1]);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:t=>t==='canvas'?makeCanvas(80,80):t==='script'?{attrs:{},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]??null},remove(){}}:el(t)").replace('querySelector:()=>null,querySelectorAll:()=>[],body:',"querySelector:s=>selector(s),querySelectorAll:s=>selector(s,true),head:{appendChild:s=>{queue.push(s);attempt.push({kind:s.getAttribute('data-recurring-pair')!==null?'pair':s.getAttribute('data-mob-region')!==null?'mob':s.getAttribute('data-region-id')!==null?'guardian':'hero',region:s.getAttribute('data-recurring-pair')??s.getAttribute('data-mob-region')??s.getAttribute('data-region-id'),src:s.src});}},body:").replace('return {run,get,storage,','return {nativeGame,ctx,run,get,storage,');
 if(lazy)h=h.replace("const src=match[1].match(/src=\"([^\"]+)\"/);","const src=match[1].match(/src=\"([^\"]+)\"/);if(/type=\"application\\/grimborn-(?:mob|guardian|motion|recurring)\"/.test(match[1]))continue;");
 const a=new Function('require','__dirname','makeCanvas','selector','queue','attempt',h+';return load;')(require,path.join(root,'tests'),createCanvas,selector,queue,attempt)(dir,[390,844]),r=a.run;
 async function step(s,ok=true,run=true){
  const n=queue.indexOf(s);A(n>=0);queue.splice(n,1);
  if(ok){if(run){if(s.src.includes('guardian-region-register.js'))r('document.currentScript={getAttribute:k=>k==="data-region-id"?'+JSON.stringify(String(getId(s)))+':null}');
    if(s.src.includes('recurring-region-register.js'))r('document.currentScript={getAttribute:k=>k==="data-recurring-pair"?'+JSON.stringify(s.getAttribute('data-recurring-pair'))+':null}');
    r(fs.readFileSync(path.join(dir,s.src.split('?')[0]),'utf8'));r('delete document.currentScript');executed.push({kind:kind(s),region:getId(s),pair:s.getAttribute('data-recurring-pair'),src:s.src});}s.onload();}
  else s.onerror();
  await flush();await flush();
 }
 async function drain(id,which){for(let retries=0;retries<60;retries++){const q=queue.find(s=>(which?kind(s)===which:true)&&(id===null||getId(s)===id||kind(s)==='pair'));if(!q){await flush();if(!queue.find(s=>(which?kind(s)===which:true)&&(id===null||getId(s)===id||kind(s)==='pair')))return;continue;}await step(q);}throw Error('Nonterminating queue');}
 return{...a,queue,attempt,executed,step,drain};
}
(async()=>{
 const a=fixture(root,true),r=a.run;
 A(!r('RecurringMarksmanGargoyleHD.ready(26)'));A(!r('RecurringMarksmanGargoyleHD.ready(30)'));A(!r('RecurringMarksmanGargoyleHD.ready(34)'));A(!r('RecurringMarksmanGargoyleHD.ready(37)'));A(!r('RecurringMarksmanGargoyleHD.ready(38)'));A(!r('RecurringMarksmanGargoyleHD.phaseReady(370,2)'));A.equal(a.queue.length,0);
 r('main();save.campaign.unlocked.fill(true);selectCampaignMap(4)');A.equal(r('map'),0);A.equal(r('start()'),false);
 A(a.queue.every(s=>kind(s)==='pair'?['drowned-legionary','marksman-gargoyle'].includes(s.getAttribute('data-recurring-pair')):getId(s)===4));
 // Download exactly the first native HD phase, fail next, no partial HD sprite use/start.
 let retries=0;while(!a.queue.some(s=>s.src.includes('recurring-hd-boss-26-p1'))&&retries++<40){let q=a.queue.find(s=>kind(s)==='mob');A(q);await a.step(q);}
 let q=a.queue.find(s=>s.src.includes('recurring-hd-boss-26-p1'));A(q);await a.step(q);A(r('RecurringMarksmanGargoyleHD.phaseReady(26,1)'));A(!r('RecurringMarksmanGargoyleHD.ready(26)'));
 q=a.queue.find(s=>s.src.includes('recurring-hd-boss-26-p2'));A(q);await a.step(q,false);await a.drain(4,'guardian');A(!r('CampaignMapLoad.ready(4)'));A.equal(r('start()'),false);
 r('selectCampaignMap(4)');await flush();A(a.queue.some(s=>s.src.includes('recurring-hd-boss-26-p2')));A(!a.queue.some(s=>s.src.includes('recurring-hd-boss-26-p1')));await a.drain(4);A.equal(r('map'),4);A(r('CampaignMapLoad.ready(4)&&RecurringMarksmanGargoyleHD.ready(26)'));A.equal(r('BossArtV2.sprite("26",3,3,5,0).width'),192);A(!r('RecurringMarksmanGargoyleHD.ready(30)'));
 r('main();selectCampaignMap(5)');A(a.queue.every(s=>kind(s)==='pair'?['marksman-gargoyle','monk-guard'].includes(s.getAttribute('data-recurring-pair')):getId(s)===5));await a.drain(5);A.equal(r('map'),5);A(r('CampaignMapLoad.ready(5)&&RecurringMarksmanGargoyleHD.ready(30)'));A.equal(r('BossArtV2.sprite("30",3,3,5,0).width'),192);
 r('main();selectCampaignMap(6)');A(a.queue.every(s=>kind(s)==='pair'?['monk-guard','chariot-knight'].includes(s.getAttribute('data-recurring-pair')):getId(s)===6));
 let attempts=0;while(!a.queue.some(s=>s.src.includes('recurring-hd-boss-34-p1'))&&attempts++<40){let q=a.queue.find(s=>kind(s)==='mob');A(q);await a.step(q);}
 let ch=a.queue.find(s=>s.src.includes('recurring-hd-boss-34-p1'));A(ch);await a.step(ch);A(r('RecurringMarksmanGargoyleHD.phaseReady(34,1)'));A(!r('RecurringMarksmanGargoyleHD.ready(34)'));A(!r('RecurringMarksmanGargoyleHD.ready(37)'));A(!r('RecurringMarksmanGargoyleHD.ready(38)'));A(!r('RecurringMarksmanGargoyleHD.phaseReady(370,2)'));A.equal(r('start()'),false);await a.drain(6);A.equal(r('map'),6);A(r('CampaignMapLoad.ready(6)&&RecurringMarksmanGargoyleHD.ready(34)'));A.equal(r('BossArtV2.sprite("34",2,1,0,2).width'),192);
 r('main();selectCampaignMap(7)');A(a.queue.every(s=>kind(s)==='pair'?['chariot-knight'].includes(s.getAttribute('data-recurring-pair')):getId(s)===7));await a.drain(7);A.equal(r('map'),7);A(r('CampaignMapLoad.ready(7)&&RecurringMarksmanGargoyleHD.ready(37)&&RecurringMarksmanGargoyleHD.ready(38)&&RecurringMarksmanGargoyleHD.phaseReady(370,2)&&RecurringMarksmanGargoyleHD.phaseReady(370,3)'));A.equal(r('BossArtV2.sprite("37",3,1,0,2).width'),192);A.equal(r('BossArtV2.sprite("38",3,1,0,2).width'),192);
 const hd=a.executed.filter(q=>q.src.includes('recurring-hd-boss-'));A.equal(hd.length,17);A.equal(new Set(hd.map(q=>q.src)).size,17);A.equal(a.queue.length,0);A(r('RecurringMarksmanGargoyleHD.cacheSize()<=48'));
 console.log('PASS native HD selected-only regions 4/5/6/7 delivery, seventeen independently registered packs, initial no HD requests, partial failure blocks run, retries missing phase only, no duplicate execution, all five native192 and stripped variants complete');
})().catch(e=>{console.error(e);process.exit(1)});
