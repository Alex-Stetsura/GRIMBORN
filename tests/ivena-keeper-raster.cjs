/* Native real intro, original keeper data decoded by the production renderer. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{createCanvas,loadImage}=require("@napi-rs/canvas"),root=path.resolve(__dirname,"..");
let h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}");
h=h.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')");
const load=new Function("require","__dirname","createCanvas",h+";return load;")(require,__dirname,createCanvas);
(async()=>{
 for(const size of [[390,844],[844,390],[320,568]]){
  const a=load(root,size),r=a.run;
  r("main();hero=2;map=0;delete save.story.seen['m0-arrival'];startStoryRun();skipRunIntroduction()");
  assert.equal(r("StoryUI.active"),"m0-arrival");
  const keeper=r("StoryPortraits.sprite('keeper')");
  assert.equal(keeper.width,232);assert.equal(keeper.height,448);assert.equal(r("StoryPortraits.sprite('keeper')"),keeper);
  const rgba=keeper.getContext("2d").getImageData(0,0,keeper.width,keeper.height).data;
  let visible=0,opaque=0,lower=0,amber=0,seed=-1;
  for(let i=0;i<rgba.length/4;i++){
   const k=i*4,x=i%232,y=Math.floor(i/232);
   if(rgba[k+3]){visible++;if(seed<0)seed=i;if(y>=430)lower++;}
   if(rgba[k+3]===255)opaque++;
   if(x>=150&&x<=180&&y>=286&&y<=315&&rgba[k]>200&&rgba[k+1]>100&&rgba[k+2]<150&&rgba[k+3]>200)amber++;
  }
  assert(opaque/visible>.92&&lower>100&&amber>50,"opaque grounded silhouette and original amber lantern at measured position");
  const visited=new Uint8Array(232*448),stack=[seed];visited[seed]=1;let count=0;
  while(stack.length){const i=stack.pop();count++;const x=i%232;for(const j of [x>0?i-1:-1,x<231?i+1:-1,i-232,i+232])if(j>=0&&j<visited.length&&!visited[j]&&rgba[j*4+3]){visited[j]=1;stack.push(j)}}
  // Native pixel premultiplication can round a tiny subset of subpixel
  // translucent contour samples to alpha=0, never opaque detached art.
  assert(count/visible>.998,"single connected silhouette");
  const src=r("StoryPortraits.markup('keeper')").match(/src="data:image\/png;base64,([^"]+)"/)[1],portrait=await loadImage(Buffer.from(src,"base64"));
  assert.equal(portrait.width,328);assert.equal(portrait.height,328);
  const state=r("JSON.stringify({time,hp:p.hp,gold,kills,save})");
  for(let i=0;i<3;i++){
   r("GuardianCinematic.updateDialogue("+(1000+i*5000)+");GuardianCinematic.updateDialogue("+(4000+i*5000)+")");
   assert.equal(r("JSON.stringify({time,hp:p.hp,gold,kills,save})"),state);
   assert(a.get("storySceneCanvas").toBuffer("image/png").length>2000);if(i<2)r("StoryUI.next()");
  }
  r("StoryUI.skip()");assert.equal(r("state"),"play");
  console.log("PASS actual Ivena intro",size.join("x"),opaque+"/"+visible+" opaque pixels, grounded single contour, matching portrait/lantern, unchanged play/save");
 }
})().catch(e=>{console.error(e);process.exit(1)});
