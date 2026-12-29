const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('assert'),{createCanvas}=require('@napi-rs/canvas');
const path=require('node:path'),root=path.join(__dirname,'../src/'),baseline=process.argv[2];if(!baseline)throw Error('baseline required');
function load(file,W,H){
 const cv=createCanvas(W,H),real=cv.getContext('2d'),calls=[];
 const c=new Proxy(real,{get(o,k){const v=o[k];if(typeof v!=='function')return v;return(...a)=>{calls.push([k,...a]);return v.apply(o,a);};},set(o,k,v){calls.push(['set',k,v]);o[k]=v;return true;}});
 const ctx=vm.createContext({window:{gameSettings:{graphics:'low',particles:false}},document:{createElement:()=>createCanvas(80,80)},c,X:x=>W/2+x,Y:y=>H/2+y*.72,anim:.59,time:10,Math,Map,WeakMap,Number,Object,Set,console,W,H});
 vm.runInContext(fs.readFileSync(root+'night-rules.js','utf8')+fs.readFileSync(file==='original.js'?path.join(baseline,'src/night-visuals.js'):path.join(root,'night-visuals.js'),'utf8')+';globalThis.nv=NightVisuals;globalThis.rules=NightRules;',ctx);
 return {cv,calls,nv:ctx.nv,rules:ctx.rules,real,pixel(x,y){return real.getImageData(Math.round(W/2+x),Math.round(H/2+y*.72),1,1).data[3]},hash(){return crypto.createHash('sha256').update(real.getImageData(0,0,W,H).data).digest('hex')}};
}
const dash=[21,25,30,34,39],lengths=[112,115,143,147,146],widths=[16,22,13,19,11];
for(const [W,H] of [[390,844],[844,390]]){
 let unmodified=0;
 for(let type=21;type<=40;type++){
  for(const phase of ['warn','live','idle','support']){if(dash.includes(type)&&phase==='warn')continue;
   const a=load('original.js',W,H),b=load('night-visuals.js',W,H),d=b.rules.defs[type],zones=b.rules.attack(d.kind,1,{x:0,y:0},{x:75,y:0});
   const e={type,nightKind:d.kind,x:0,y:0,nightTX:75,nightTY:0,nightWarn:phase==='warn'?d.warn*.5:0,nightActive:phase==='live'?.4:0,nightElapsed:phase==='live'?.20:0,nightZones:zones,nightSupportFX:phase==='support'?.45:0,nightSupportTarget:phase==='support'?{x:60,y:0}:null,nightRallyUntil:11,nightWardUntil:11,nightShieldUntil:11,nightShield:10};
   const before=JSON.stringify(e);a.nv.warnings(e);b.nv.warnings(e);a.nv.statuses(e,50,50);b.nv.statuses(e,50,50);assert.equal(JSON.stringify(a.calls),JSON.stringify(b.calls),`unaffected command drift ${type} ${phase}`);assert.equal(a.hash(),b.hash());assert.equal(JSON.stringify(e),before);unmodified++;
  }
 }
 for(const [i,type] of dash.entries())for(const len of [lengths[i],Math.round(lengths[i]*.48),0])for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  const a=load('original.js',W,H),b=load('night-visuals.js',W,H),w=widths[i],d=b.rules.defs[type],q={shape:'strip',x:0,y:0,a:angle,len,w,t:0,d:.5},e={type,x:0,y:0,nightKind:d.kind,nightWarn:d.warn*.5,nightTX:Math.cos(angle)*len,nightTY:Math.sin(angle)*len,nightZones:[q]};
  const before=JSON.stringify(e);a.nv.warnings(e);b.nv.warnings(e);assert.equal(JSON.stringify(e),before);
  let p=(x,y)=>[Math.cos(angle)*x-Math.sin(angle)*y,Math.sin(angle)*x+Math.cos(angle)*y];
  for(const x of [-w*.6,len+w*.6]){const pt=p(x,0);assert(b.pixel(...pt)>0,`round cap must fill ${type} ${len} ${angle} ${x}`);}
  const outside=p(len+w+5,0);assert.equal(b.pixel(...outside),0,'never exceed actual swept capsule plus thin border');
  const end=p(len,0);assert(b.pixel(...end)>0);assert.equal(b.calls.filter(x=>x[0]==='arc').length,2);assert.equal(b.calls.filter(x=>x[0]==='rect').length,0);
  // Active path starts from actual current position and retains original width and locked endpoint.
  if(len>0){
   const f=.4,mid=p(len*f,0),e2={...e,x:mid[0],y:mid[1],nightWarn:0,nightDash:.25,nightActive:.25};const fresh=load('night-visuals.js',W,H);fresh.nv.warnings(e2);
   assert.equal(fresh.calls.find(x=>x[0]==='translate')[1],W/2+mid[0]);assert.equal(fresh.calls.find(x=>x[0]==='translate')[2],H/2+mid[1]*.72);
   const arcs=fresh.calls.filter(x=>x[0]==='arc');assert(Math.abs(arcs[0][1]-len*(1-f))<1e-8);assert.equal(arcs[0][3],w);assert.equal(arcs[1][1],0);assert.equal(arcs[1][3],w);assert(fresh.pixel(...p(len+w*.6,0))>0);
  }
 }
 console.log('PASS',W,H,'unaffected command+pixel exact',unmodified,'capsules 5 species × 3 lengths (clipped/zero included) × 4 angles, both caps, outside boundary, actual active path, no entity mutation');
}
