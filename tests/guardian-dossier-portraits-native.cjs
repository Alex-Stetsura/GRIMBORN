/* Exact before/after on the actual native earned field dossier. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=path.resolve(process.argv[2]||''),out=path.resolve(process.argv[3]||'/tmp/grimborn-guardian-dossier'),width=Number(process.env.QA_WIDTH)||390,dims=width===390?[390,844]:[844,390];
A(fs.existsSync(path.join(before,'index.html')),'exact baseline required');fs.mkdirSync(out,{recursive:true});
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0].replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(480,320);").replace('id,width:0,height:0,style:{}',"id,get width(){return id==='game'?nativeGame.width:0},set width(v){if(id==='game')nativeGame.width=v},get height(){return id==='game'?nativeGame.height:0},set height(v){if(id==='game')nativeGame.height=v},style:{}").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')").replace('return {run,get,storage,','return {nativeGame,run,get,storage,');
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),apps=[load(before,dims),load(root,dims)];
const px=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const snapshots=a=>a.run('JSON.stringify({save,state,map,hero,p,time,anim,enemies,kills,gold})'),cached=a=>a.run('JSON.stringify([MobArtV2.cacheSize(),BossArtV2.cacheSize(),LateSpeciesArt.cacheSize(),...["forest","cave","village","swamp","fortress","cathedral","necropolis","abyss"].map(k=>BossArtV2[k+"HighCacheSize"]())])');
function undo(html){
 // The added wrapper starts exactly before the phase heading. Balance its
 // nested note <div>s, then remove only wrapper/column tags and badge.
 const re=/<div class="guardian-phase-observed"><span class="guardian-phase-portrait" aria-hidden="true" data-guardian-phase="\d+:\d+" style="--phase-x:-?\d+px;--phase-y:-?\d+px"><\/span><div>/;
 let match;while((match=re.exec(html))){const start=match.index,body=start+match[0].length;let depth=2,found=-1;const tags=/<div\b[^>]*>|<\/div>/g;tags.lastIndex=body;let tag;while((tag=tags.exec(html))){depth+=tag[0]==='</div>'?-1:1;if(!depth){found=tag.index;break;}}A(found>=7&&html.slice(found-6,found)==='</div>');html=html.slice(0,start)+html.slice(body,found-6)+html.slice(found+6);}
 return html;
}
const portraitRegex=/<span class="guardian-phase-portrait" aria-hidden="true" data-guardian-phase="(\d+):(\d+)" style="--phase-x:(-?\d+)px;--phase-y:(-?\d+)px"><\/span>/g;
const kinds=['guardianForest','guardianCave','guardianVillage','guardianSwamp','guardianFortress','guardianCathedral','guardianNecropolis','guardianAbyss'];
const all=Object.fromEntries(kinds.map((k,m)=>[m,Object.fromEntries([1,2,3].map(phase=>[phase,{[k]:phase===2?2:1}]))]));
const mixed={0:{1:{guardianForest:1,guardianForestSiege:2}},2:{2:{guardianVillage:2}},3:{1:{guardianSwampDive:1}},5:{3:{guardianCathedralResonanceReverse:2}},7:{2:{guardianAbyssJudgment:2}}};
const invalid={0:{2:{guardianForest:99,guardianCave:2}},5:{1:{guardianCathedralResonanceReverse:2}},6:{2:{guardianNecropolisRitual:2}}};
const cases=[{name:'locked',paid:false,notes:all,expected:[]},{name:'no-notes',paid:true,notes:{},expected:[]},{name:'clear-only',paid:true,clear:true,notes:{},expected:[]},{name:'invalid',paid:true,notes:invalid,expected:[]},{name:'mixed',paid:true,notes:mixed,expected:['0:1','2:2','3:1','5:3','7:2']},{name:'all',paid:true,notes:all,expected:kinds.flatMap((_,m)=>[1,2,3].map(q=>`${m}:${q}`))}];
let panels=0,world=0;const actualCounts=[];
for(const setup of cases){
 for(let m=0;m<8;m++){
  const got=[];for(const a of apps){a.run(`main();map=${m};save.bestiary=${setup.paid};save.campaign.unlocked.fill(true);save.campaign.cleared.fill(${!!setup.clear});save.bestiaryKills={0:1,6:2};save.guardianFieldNotes=${JSON.stringify({version:1,maps:setup.notes,recurring:{gate:2,axle:1}})}`);const s=snapshots(a),c=cached(a),storage=JSON.stringify([...a.storage]);a.run('var savedRandom=Math.random;Math.random=()=>{throw Error("dossier consumed game RNG")};try{bestiary()}finally{Math.random=savedRandom}') ;A.equal(snapshots(a),s,'read-only dossier state');A.equal(cached(a),c,'no decoding native boss cache from menu');A.equal(JSON.stringify([...a.storage]),storage);got.push(a.get('panel').innerHTML);}
  A.equal(got[0],undo(got[1]),'exact old notes, ordinary portraits, recurring records and markup apart from known phase portrait wrapper');
  const marks=[...got[1].matchAll(portraitRegex)],ids=marks.map(row=>row[1]+':'+row[2]);A.deepEqual(ids,setup.expected);A.equal(ids.length,new Set(ids).size);
  for(const [_,m,phase,x,y] of marks){const id=Number(m)*3+Number(phase)-1;A.equal(Number(x),-72*(id%6)||0);A.equal(Number(y),-72*Math.floor(id/6)||0);}
  if(setup.paid)A.equal((got[1].match(/class="bestiary-portrait"/g)||[]).length,2);
  else A(got[1].includes('БЕСТИАРИЙ ЗАКРЫТ'));
  A.equal(snapshots(apps[0]),snapshots(apps[1]));panels++;actualCounts.push(ids.length);
  if(m===0||m===2){fs.writeFileSync(path.join(out,`${width}-${m}-${setup.name}-before.html`),got[0]);fs.writeFileSync(path.join(out,`${width}-${m}-${setup.name}-after.html`),got[1]);}
 }
}
// After entering/leaving the dossier, exercise actual native game frames
// for four regions, including Village arm-detach and different Guardian forms.
for(const m of [0,1,2,7]){for(const a of apps){a.resetSeed();a.run(`main();save.campaign.unlocked.fill(true);map=${m};hero=2;start({cinematic:false});gameSettings.graphics='high';gameSettings.lighting=true;gameSettings.particles=true;resetArtDensity();p.need=p.cool=1e9;p.hp=p.max=3000;spawnCD=nextBoss=9999;encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;time=1799.99;update(.04);var qBoss=guardianRun.enemy;hit(qBoss,Math.max(1,qBoss.hp-qBoss.max*.55),'normal',{terrainDamage:true});for(var attempt=0;qBoss.phase<2&&attempt<1000;attempt++)update(.04);var ar=GuardianArena.snapshot(),sample=null;for(let rr of [100,120,80,140])for(let i=0;i<32&&!sample;i++){const ang=Math.PI/2+i*Math.PI/16,v={x:qBoss.x+Math.cos(ang)*rr,y:qBoss.y+Math.sin(ang)*rr};if(Math.hypot(v.x-ar.x,v.y-ar.y)<ar.radius-20&&!LocationGeometry.blocked(map,v.x,v.y,12))sample=v;}if(!sample)throw Error('no legal nearby presentation fixture');Object.assign(p,sample);`);A.equal(a.run('qBoss.phase'),2);}
 for(let i=0;i<3;i++){for(const a of apps)a.run('anim+=.017;render()');A.equal(snapshots(apps[0]),snapshots(apps[1]));A.equal(sha(px(apps[0].nativeGame)),sha(px(apps[1].nativeGame)),'actual native gameplay frame exact');world++;}
 fs.writeFileSync(path.join(out,`${width}-map${m}-world.png`),apps[1].nativeGame.toBuffer('image/png'));
}
fs.writeFileSync(path.join(out,`results-${width}.json`),JSON.stringify({dims,panels,actualCounts,world},null,2));
console.log('PASS',dims.join('x'),panels,'actual panels (locked, empty, clear-only, malformed, mixed, all), exact old entries and state,',world,'exact native world frames.');
