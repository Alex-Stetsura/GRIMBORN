/* Original story-only neutral actor tests. Native canvas uses the actual
   compiled stage and original decoded backgrounds, never substitutes a
   synthetic body or changes gameplay. */
const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
const expected=["4b404bada7b21ea9584ad68feea94bbcbe4425e0fdba21fa2453b87107604304","21da3fb339dee80f019fa42908c6d92711f600b1175d9e9d059a899897a9a222","ec1f5f4c01039a64090c0b9460790ac1345879b69a21c3e9be41f41c748187bc","e2ce7e462a5e9c290fade8358a48964532dfd8865c687eed00d7dfc7e5102635","44aded219f411cbc8622f2efd86c5e4cb97c3fbd61b20e91ab7baff13383ab03","a3c72db815c610c8e6e814e3c26937c3756b809a96aa6156a78a249afae4badd","4b2ec78f432ade2634ae124957f1554ff6ca872fd67fca9fd4e4787b91f47a9f","db8b80689a4856e59c79c923ca98db979b08baf7fce6a4c464aefa80c57ca2e2","9ae729dd43009db10707b671c4fe5f1294952367e888c394aa1e10f3a8cdb7ed","b39cc278f7f936a567a9288314f39f6f4040e089f2d22be8b949e3ce5d93b1c7","1e846b5904fc1c988aa90fc08e8c9b8bce58cd3b0c190e1e1c1cd2246704a853","319a9f7feb8c1d4a0256d91df3c4cf5e0795b119f5c563ebe00c84dac7cd2438","85f7abe6b6bd47dc5d84b006828582fe46994d188741c0077f82e0b056c406ff","d12392830db06b495143a41ff885589e536c8b639666c85f29249487ee0a23a1","4515d57fcb777f90df7322f9e3a10aa4c0306ef3aba0184ebc5daeddfc990cb5","d1ca2d3daba2f15a9b14812b62dc9d5f925415bdf87831a060a7529687510e8d","3b0750f860489ec37918e03208491123419509522f042193ca249051e22d8f56","209b7e85e267b1aae5535f4933c24423fd7c563b8eaec5f0cbb6dbe097f47e90","74bf090c0447118b508d0c6288c0ff0ca5862956d6e1fdf30e03165f3cbecc15","2319fb11f480546da55f2466283da1280d9c700fbf03fb6ad69e0b492de0778e"];
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
h=h.replace("vm.createContext({crypto:","vm.createContext({Image:NativeImage,crypto:");
h=h.replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readSource(path.join(dir,src[1].split('?')[0]))");
const source=fs.readFileSync(path.join(root,"src/seal-cinematics.js"),"utf8"),first=source.match(/arrivalForest\.src="(data:image\/webp;base64,[^"]+)"/)[1],catalog=JSON.parse(source.match(/const chapterStagePayloads=(\{.*?\}),chapterStageImages/)[1]);
const payloads=[first,...Array.from({length:7},(_,i)=>"data:image/webp;base64,"+catalog[i+1])];
const hash=cv=>crypto.createHash("sha256").update(cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data).digest("hex");
const ids=["m0-arrival","m0-clear","first-death",...Array.from({length:7},(_,i)=>["m"+(i+1)+"-arrival","m"+(i+1)+"-clear"]).flat(),"ending-release","ending-keep","ending-take"];
const before='JSON.stringify({time,hp:p.hp,gold,kills,save})';
(async()=>{
 const arts=await Promise.all(payloads.map(p=>loadImage(Buffer.from(p.split(",")[1],"base64"))));
 function make(vp,mode="trace",sourceOverride=source){
  let index=0;
  function NativeImage(){const n=index++,art=arts[n];A(art);Object.defineProperty(art,"src",{configurable:true,get(){return payloads[n]},set(v){A.equal(v,payloads[n])}});Object.defineProperty(art,"complete",{configurable:true,get(){return true}});return art;}
  const readSource=p=>{if(!p.endsWith("/src/seal-cinematics.js"))return fs.readFileSync(p,"utf8");
   if(mode==="nohero")return sourceOverride.replace(/ function drawHero\([\s\S]*?\n function seal\(/," function drawHero(){}\n function seal(");
   const needle="if(spr)g.drawImage(spr,-20*scale,-37*scale,40*scale,40*scale);g.restore();";A(sourceOverride.includes(needle));
   return sourceOverride.replace(needle,"if(spr)g.drawImage(spr,-20*scale,-37*scale,40*scale,40*scale);globalThis.__trace?.push({id,x,y,scale,frame,dir,stage,lean,walking,spr});g.restore();");
  };
  return new Function("require","__dirname","createCanvas","NativeImage","readSource",h+";return load;")(require,__dirname,createCanvas,NativeImage,readSource)(root,vp);
 }
 const baseline=process.env.STORY_STAGE_BASELINE&&fs.readFileSync(process.env.STORY_STAGE_BASELINE,"utf8");
 let portraitCount=0,sceneCount=0,comparisons=0;
 for(const vp of [[390,844],[844,390]]){
  const a=make(vp),r=a.run;
  r("main();save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};save.campaign.unlocked.fill(true);globalThis.__trace=[]");
  for(let id=0;id<10;id++)for(let d=0;d<2;d++){
   const cv=r(`StoryHeroNeutral.sprite(${id},${d})`);A.equal(cv.width,320);A.equal(cv.height,320);A.equal(hash(cv),expected[id*2+d]);A.equal(cv,r(`StoryHeroNeutral.sprite(${id},${d})`));
   A.notEqual(cv,r(`HeroMotion.action(${id===8?80:id},${d},0)`));portraitCount++;
  }
  A.equal(new Set(expected).size,20);A.equal(r("StoryHeroNeutral.cacheSize()"),20);
  // Every class actually speaks in the same authored opening, on both
  // orientations. Camera/ambient motion may continue; the body must not.
  for(let id=0;id<10;id++){
   r(`main();hero=${id};delete save.story.seen["m0-arrival"];CampaignStory.emitScene("m0-arrival","solo","qa")`);
   A.equal(r("StoryUI.active"),"m0-arrival");const nn=r("CampaignStory.scene('m0-arrival').lines.findIndex(v=>v[0]==='hero')");A(nn>=0);
   for(let j=0;j<nn;j++)r("StoryUI.next()");
   A.equal(r("GuardianCinematic.dialogueDetails.speaker"),"hero");const save=r(before);
   r("__trace=[];GuardianCinematic.updateDialogue(2500);GuardianCinematic.updateDialogue(3860);GuardianCinematic.updateDialogue(5370)");
   const trace=r("__trace");A.equal(trace.length,3);for(const q of trace){A.equal(q.id,id);A.equal(q.x,113);A.equal(q.y,trace[0].y);A.equal(q.lean,0);A.equal(q.walking,false);A.equal(q.spr,r(`StoryHeroNeutral.sprite(${id},1)`));}
   A.equal(r(before),save);A.equal(r("GuardianCinematic.dialogueDetails.cam"),r("GuardianCinematic.dialogueDetails.target"));r("StoryUI.skip()");
  }
  // Twenty actual chapter/death/ending scenes per orientation, with a
  // rotating roster. For death, sample after its allowed existing rise.
  for(const [i,id] of ids.entries()){
   const actor=i%10;r(`main();hero=${actor};delete save.story.seen[${JSON.stringify(id)}];CampaignStory.emitScene(${JSON.stringify(id)},"solo","qa")`);
   A.equal(r("StoryUI.active"),id);const s=r(before);
   r("__trace=[];GuardianCinematic.updateDialogue(3200);GuardianCinematic.updateDialogue(4790)");const tr=r("__trace");A.equal(tr.length,2);
   for(const q of tr){A.equal(q.id,actor);A.equal(q.x,113);A.equal(q.y,tr[0].y);A(Math.abs(q.lean)<1e-10);A.equal(q.walking,false);A.equal(q.spr,r(`StoryHeroNeutral.sprite(${actor},1)`));}A.equal(r(before),s);
   r("StoryUI.skip()");sceneCount++;
  }
  // Actual final guardian collapse/approach/pickup/route. Gait is permitted
  // only during the two existing physical interpolations.
  r("main();map=0;hero=0;save.campaign.cleared[0]=false;start();time=1800;spawnFinalGuardian();fixtureFinalHit(guardianRun.enemy,1e9);completeGuardianVictory()");
  A.equal(r("GuardianCinematic.active"),"seal");const state=r(before);
  const ts=[0,800,2100,2800,3500,4100,6500,6570,7200,7850,8500],traces=[];
  for(const t of ts){r(`__trace=[];GuardianCinematic.update(${10000+t})`);const q=r("__trace.at(-1)");A(q);traces.push(q);}
  A.deepEqual(traces.map(q=>q.walking),[false,false,true,true,false,false,false,false,true,true,false]);
  A.equal(traces[0].x,traces[1].x);A(traces[2].x>traces[1].x&&traces[3].x>traces[2].x);A.equal(traces[4].x,traces[5].x);A.equal(traces[5].x,traces[6].x);
  A(traces[8].x>traces[7].x&&traces[9].x>traces[8].x&&traces[10].x>traces[9].x);
  for(const q of traces)if(!q.walking)A.equal(q.spr,r("StoryHeroNeutral.sprite(0,1)"));else A.equal(q.spr,r(`GraphicsPacks.heroSprite(0,1,${q.frame},-1)`));
  A.equal(r(before),state);r("GuardianCinematic.skip()");
  // Old inline/legacy story stage also stops exactly at interpolation end.
  r("main();hero=2;delete save.story.seen['m1-arrival'];GuardianCinematic.story(CampaignStory.scene('m1-arrival'))");
  A(r("GuardianCinematic.active"));
  const old=[];for(const t of [0,500,1300,1500,1700,2900]){r(`__trace=[];GuardianCinematic.update(${20000+t})`);old.push(r("__trace.at(-1)"));}
  A.deepEqual(old.map(q=>q.walking),[false,true,true,false,false,false]);A.equal(old[3].x,old[4].x);A.equal(old[4].x,old[5].x);r("GuardianCinematic.skip()");
  // First death legacy vignette uses front-facing neutral, retaining only
  // its authored rise and no idle cycling afterwards.
  r("main();hero=5;delete save.story.seen['first-death'];GuardianCinematic.story(CampaignStory.scene('first-death'))");
  A(r("GuardianCinematic.active"));const dead=[];for(const t of [0,800,2300,3000]){r(`__trace=[];GuardianCinematic.update(${30000+t})`);dead.push(r("__trace.at(-1)"));}
  A(dead[0].lean<0&&dead[1].lean<0);A(Math.abs(dead[2].lean)<1e-10&&Math.abs(dead[3].lean)<1e-10);for(const q of dead){A.equal(q.walking,false);A.equal(q.spr,r("StoryHeroNeutral.sprite(5,0)"));}
  r("GuardianCinematic.skip()");
  if(baseline){
   // Non-hero stage pixels remain identical to the exact approved six-NPC
   // stage patch. Omit only the hero draw from BOTH actual native scenes.
   const old=make(vp,"nohero",baseline),now=make(vp,"nohero",source);
   for(const [i,id] of ids.entries()){
    const setup=`main();hero=${i%10};CampaignStory.emitScene(${JSON.stringify(id)},"solo","qa");GuardianCinematic.updateDialogue(1000);GuardianCinematic.updateDialogue(4000)`;
    old.run(setup);now.run(setup);A.equal(hash(now.get("storySceneCanvas")),hash(old.get("storySceneCanvas")),"exact non-hero scenery/NPC/camera "+id);old.run("StoryUI.skip()");now.run("StoryUI.skip()");comparisons++;
   }
  }
  console.log("PASS native independent neutral actors, all ten speaking, 20 actual dialogues, real moving/stationary seal and legacy/death stage",vp.join("x"));
 }
 console.log(JSON.stringify({genuineFrames:20,nativePixelChecks:portraitCount,dialogueScenes:sceneCount,nonHeroPixelComparisons:comparisons,grounded:true,noGameplayMutation:true}));
})().catch(e=>{console.error(e);process.exitCode=1;});
