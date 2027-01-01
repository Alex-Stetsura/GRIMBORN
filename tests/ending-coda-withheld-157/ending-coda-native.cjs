const A=require("node:assert/strict"),fs=require("fs"),path=require("path"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,".."),out=process.argv[2]||"/tmp/grimborn-ending-coda";fs.mkdirSync(out,{recursive:true});
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','storySceneCanvas','gcCanvas','storyVignetteCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
h=h.replace("vm.createContext({crypto:","vm.createContext({Image:NativeImage,crypto:");
const source=fs.readFileSync(path.join(root,"src/seal-cinematics.js"),"utf8"),first=source.match(/arrivalForest\.src="(data:image\/webp;base64,[^"]+)"/)[1],catalog=JSON.parse(source.match(/const chapterStagePayloads=(\{.*?\}),chapterStageImages/)[1]);
const payloads=[first,...Array.from({length:7},(_,i)=>"data:image/webp;base64,"+catalog[i+1])];
(async()=>{
 const arts=await Promise.all(payloads.map(p=>loadImage(Buffer.from(p.split(",")[1],"base64"))));
 function make(v){
  let index=0;
  function NativeImage(){const n=index++,art=arts[n];A(art);Object.defineProperty(art,"src",{configurable:true,get(){return payloads[n]},set(v){A.equal(v,payloads[n])}});Object.defineProperty(art,"complete",{configurable:true,get(){return true}});return art;}
  return new Function("require","__dirname","createCanvas","NativeImage",h+";return load;")(require,__dirname,createCanvas,NativeImage)(root,v);
 }
 const rows=[];
 for(const v of [[390,844],[844,390]])for(const id of ["release","keep","take"]){
  const a=make(v),r=a.run;
  r("main();hero=0;map=0;gameSettings.particles=false;gameSettings.graphics='high';for(let i=0;i<8;i++)CampaignProgress.recordClear(i);openStoryJournal();if(!StoryUI.read('m7-clear'))throw Error('scene refused');StoryUI.next();StoryUI.next();if(!StoryUI.choose('"+id+"'))throw Error('choice refused');StoryUI.next();StoryUI.next();StoryUI.next()");
  A.equal(r("CampaignStory.ending()"),id);A(a.get("panel").innerHTML.includes("Последний")||a.get("panel").innerHTML.includes("ПОСЛЕДНИЙ ПОСТУПОК"));
  const save=r("JSON.stringify(save)"),disk=a.storage.get("grimborn_3d_solo_save_v1");
  A(r("EndingCoda.open()"));A.equal(r("EndingCoda.stateName()"),"ready");A.equal(r("state"),"story");A.equal(r("JSON.stringify(save)"),save);
  const dom=a.get("panel").innerHTML;A(dom.includes('onclick="EndingCoda.tap(event)"'));A(dom.includes('id="endingCodaAction" onclick="EndingCoda.action()"'));A.equal((dom.match(/onclick="EndingCoda.close\(\)"/g)||[]).length,1);const control=a.get("endingCodaAction"),sourceText=control.textContent;A(sourceText.length>0&&!control.disabled);const scene=a.get("storySceneCanvas");scene.getBoundingClientRect=()=>({left:0,top:0,width:v[0],height:v[1]});
  const proof=t=>fs.writeFileSync(path.join(out,v[0]+"-"+id+"-"+t+".png"),scene.toBuffer("image/png"));
  r("GuardianCinematic.updateDialogue(1200)");proof("before");
  const point=key=>{const p=r("EndingCoda.points()"),s=p[key];return {x:s.x/p.w*v[0],y:s.y/p.h*v[1]};};
  const tap=key=>{const p=point(key);return r("EndingCoda.tap({clientX:"+p.x+",clientY:"+p.y+"})");};
  A(!r("EndingCoda.tap({clientX:1,clientY:1})"));A(!tap("target"));A(tap("source"));A.equal(r("EndingCoda.stateName()"),"selected");const targetText=control.textContent;A(targetText.length>0&&targetText!==sourceText&&!control.disabled);A.equal(r("JSON.stringify(save)"),save);A.equal(a.storage.get("grimborn_3d_solo_save_v1"),disk);
  A(!tap("source"));A(tap("target"));r("GuardianCinematic.updateDialogue(1570)");proof("moving");A.equal(control.disabled,true);A.equal(control.textContent,targetText);A.equal(r("EndingCoda.stateName()"),"moving");A.equal(r("JSON.stringify(save)"),save);
  A(!tap("target"));r("GuardianCinematic.updateDialogue(2300)");proof("after");
  A.equal(r("EndingCoda.stateName()"),"done");A.equal(control.disabled,true);A.equal(control.textContent,"ПОСТУПОК ЗАВЕРШЁН");A.equal(r("EndingCoda.record()"),id);const next=JSON.parse(r("JSON.stringify(save)")),old=JSON.parse(save);delete next.story.endingCoda;A.deepEqual(next,old);
  A.equal(JSON.parse(a.storage.get("grimborn_3d_solo_save_v1")).story.endingCoda,id);A(!r("EndingCoda.action()"));A(r("EndingCoda.close()&&EndingCoda.open()"));r("GuardianCinematic.updateDialogue(1200)");A.equal(r("EndingCoda.stateName()"),"done");proof("revisit");A(!r("EndingCoda.action()"));rows.push({view:v,id,sourceCSS:point("source"),targetCSS:point("target"),completed:true,onlyEndingCoda:true,domControls:{sourceText,targetText,settledText:control.textContent,oneExit:true,actualPointerHandler:true}});A(r("EndingCoda.close()"));
 }
 fs.writeFileSync(path.join(out,"results.json"),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows));
})().catch(e=>{console.error(e);process.exitCode=1;});
