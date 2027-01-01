const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),{createCanvas,Image}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||'.'),candidate=path.resolve(process.argv[3]),out=path.resolve(process.argv[4]||'.');
const decode=[];class InlineImage extends Image{set src(value){super.src=typeof value==='string'&&value.startsWith('data:')?Buffer.from(value.split(',')[1],'base64'):value;decode.push(this.decode());}}
const raw=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const h=raw.replace('function load(dir, viewport=[390,844])','function load(dir, viewport=[390,844],profile={})').replace('JSON.stringify({gold:777,kills:2,awards:[0],forest:true,mapChart:true,morbius:true,customField:123,ranger:{damage:2}})','JSON.stringify(profile)').replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace('innerWidth:viewport[0],innerHeight:viewport[1]','innerWidth:viewport[0],innerHeight:viewport[1],devicePixelRatio:viewport[2]').replace('ctx.window=ctx;','ctx.Image=InlineImage;ctx.window=ctx;').replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(dir,src[1].split('?')[0])");
const readSource=(d,f)=>fs.readFileSync(d==='candidate'&&f==='src/ui.js'?candidate:path.join(root,f),'utf8');
// Regression harness also reads index via actual root path.
const load=new Function('require','__dirname','createCanvas','InlineImage','readSource',h.replace("path.join(dir,'index.html')","path.join("+JSON.stringify(root)+",'index.html')")+';return load;')(require,path.join(root,'tests'),createCanvas,InlineImage,readSource);
const pixels=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
const hash=cv=>crypto.createHash('sha256').update(pixels(cv)).digest('hex');
const state=a=>a.run('JSON.stringify({p,time,map,hero,state,save,gold,kills,speaker:GuardianCinematic.dialogueDetails.speaker,details:GuardianCinematic.dialogueDetails,text:$("storyTyped").textContent,scene:StoryUI.active})');



const snap=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').match(/^const snapshot='(.*)';$/m)[1];

const obtained=JSON.parse(fs.readFileSync(process.argv[5],'utf8')),judge=JSON.parse(fs.readFileSync(process.argv[6],'utf8'));
const legacy={...obtained,hero:12,selectedHero:17,challengeHeroes:{4:false,5:false,6:false,10:true,11:true,12:true,13:true,14:true,15:true,16:true,17:true}};
const profiles=[['fresh',{},6],['earned-morbius',obtained,7],['earned-judge-key',judge,6],['legacy-invalid-negative',legacy,7]];
const actualCards=html=>[...html.matchAll(/<button class="hero-card [^"]*"[^>]*>[\s\S]*?<\/button>/g)].map(m=>m[0]);
const extract=html=>actualCards(html).map(s=>({name:s.match(/<b>(.*?)<\/b>/)[1],id:Number(s.match(/data-icon="hero-(\d+)"/)?.[1]??-1),locked:s.includes('class="hero-card locked"'),disabled:s.includes(' disabled>'),selected:s.includes('class="hero-card selected"'),status:s.match(/<em>(.*?)<\/em>/)[1]}));
const exactSave=a=>a.run('JSON.stringify({state,hero,save,heroes,lockedHeroes,definitions:Object.values(ChallengeDefinitions).filter(d=>Number.isInteger(d.hero)),p})');
const compare=(a,b,expected,label)=>{
 const old=a.get('panel').innerHTML,cur=b.get('panel').innerHTML,oc=actualCards(old),cc=actualCards(cur);
 assert.equal(oc.length,18);assert.equal(cc.length,10);
 assert.deepEqual(cc,oc.slice(0,10));assert.equal(cur,old.replace(oc.slice(10).join(''),''));
 const data=extract(cur);assert.deepEqual(data.map(x=>x.id),Array.from({length:10},(_,i)=>i));
 assert.equal(data.filter(x=>!x.locked).length,expected);assert.equal(data.filter(x=>x.locked).length,10-expected);
 assert(data.every(x=>x.locked===x.disabled));assert.equal(data.filter(x=>x.selected).length,1);
 assert.equal(exactSave(a),exactSave(b));return {label,data,oldCards:18,newCards:10,markupExactExceptRemoved8:true,stateExact:true};
};
(async()=>{
const output=[];
for(const dims of [[390,844,3],[844,390,3]]){
 for(const [name,profile,expected] of profiles){
  const [a,b]=['baseline','candidate'].map(d=>load(d,dims,profile));await Promise.all(decode);
  for(const z of [a,b]){
   assert.equal(z.run('hero'),0,'initial selection always valid');
   assert.equal(z.run('heroes.length'),10);assert.equal(z.run('HeroProfiles.defs.length'),10);
   assert.equal(z.run('JSON.stringify(Object.keys(save.challengeHeroes))'),'["4","5","6"]');
   assert(z.run('Array.from({length:8},(_,i)=>i+10).every(i=>!heroUnlocked(i)&&!HeroProfiles.valid(i)&&!selectHero(i))'));
   assert(z.run('MenuIcons.hero(10).includes(\'data-icon="locked"\')'));
   z.run('enterOpening();heroSelect()');
  }
  output.push({dims,profile:name,...compare(a,b,expected,'initial')});
  if(name==='fresh'){
   for(const [label,z] of [['before',a],['after',b]])fs.writeFileSync(path.join(out,'fresh-'+dims[0]+'-'+label+'.html'),z.get('panel').innerHTML);
  }
  const real=JSON.parse(a.run('JSON.stringify(heroes.map((_,i)=>heroUnlocked(i)))'));
  // Actual menu selection on every accessible real hero; profile markup exact both history and combat.
  for(let id=0;id<10;id++){
   for(const z of [a,b]){
    z.run('heroSelect()');assert.equal(z.run('selectHero('+id+')'),real[id]);
    if(real[id])assert.equal(z.run('hero'),id);
    assert(z.run('HeroProfiles.open('+id+',0)'));
   }
   assert.equal(a.get('panel').innerHTML,b.get('panel').innerHTML);assert.equal(exactSave(a),exactSave(b));
   for(const z of [a,b])assert(z.run('HeroProfiles.open('+id+',1)'));
   assert.equal(a.get('panel').innerHTML,b.get('panel').innerHTML);
  }
  for(const z of [a,b])z.run('heroSelect()');output.push({dims,profile:name,...compare(a,b,expected,'after selections')});
  // Existing real fallback for an invalid externally restored runtime selection.
  if(name==='legacy-invalid-negative')for(let id=10;id<18;id++){
   for(const z of [a,b]){z.resetSeed();z.run('main();hero='+id+';start({cinematic:false});render()');assert.equal(z.run('hero'),0);assert.equal(z.run('state'),'play');}
   assert.equal(a.run(snap),b.run(snap));assert.equal(hash(a.get('game')),hash(b.get('game')));
  }
  // Existing legal engine run on chosen real available character; exact rendered frame.
  for(const z of [a,b]){z.resetSeed();z.run('main();start({cinematic:false});p.need=1e9;for(let i=0;i<30;i++){update(1/60);anim+=1/60;}render()');}
  assert.equal(a.run(snap),b.run(snap));assert.equal(hash(a.get('game')),hash(b.get('game')));
  console.log(dims.join('x'),name,expected,'unlocked; ten profile pairs history/combat exact; native game exact');
 }
}
fs.writeFileSync(path.join(out,'verify-results.json'),JSON.stringify(output,null,2));
})();
