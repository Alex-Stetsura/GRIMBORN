const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]),h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
const ids=['release','keep','take'],data=[];
for(const [w,hz] of [[390,22],[844,60]]){
 const view=w===390?[390,844]:[844,390],states=[];
 for(const id of ids){
  const z=load(root,view),r=z.run;
  // Controlled, locally reconstructed clear gate from earlier actual archived campaign. No combat/earned advancement assertion.
  r("main();for(let i=0;i<8;i++){if(!CampaignProgress.recordClear(i))throw Error('gate fixture failed');}openStoryJournal();if(!StoryUI.read('m7-clear'))throw Error('final scene refused');StoryUI.next();StoryUI.next()");
  assert(z.get('panel').innerHTML.includes("Разбить Печать")&&z.get('panel').innerHTML.includes("Хранить добровольный огонь")&&z.get('panel').innerHTML.includes("Принять власть Бездны"));
  const before=JSON.parse(r("JSON.stringify(save)"));
  assert(r("StoryUI.choose('"+id+"')&&StoryUI.active==='ending-"+id+"'"));
  const cast=[];
  for(let i=0;i<3;i++){cast.push(r("JSON.stringify({id:GuardianCinematic.dialogueDetails.id,speaker:GuardianCinematic.dialogueDetails.speaker})"));r("StoryUI.next()");}
  assert.equal(r("CampaignStory.ending()"),id);assert(!r("StoryUI.active"));
  assert(r("CampaignStory.isSeen('ending-"+id+"')"));assert(z.get('panel').innerHTML.includes('ЭПИЛОГ'));
  const journalText=z.get('panel').innerHTML;
  assert(journalText.includes(r("CampaignStory.endings['"+id+"'].title")));
  for(const other of ids.filter(v=>v!==id))assert(!r("CampaignStory.choose('"+other+"')"));
  const after=JSON.parse(r("JSON.stringify(save)")),stored=JSON.parse(z.storage.get('grimborn_3d_solo_save_v1'));
  assert.equal(stored.story.ending,id);
  const a={...after},b={...before};delete a.story;delete b.story;assert.deepEqual(a,b);
  r("StoryUI.backJournal();main()");
  const menu=z.get('panel').innerHTML,live=[];
  for(const land of [0,1,7]){
   z.resetSeed();r("main();if(!selectCampaignMap("+land+"))throw Error('map selection failed');if(!startStoryRun())throw Error('ordinary start failed');skipRunIntroduction();if(StoryUI.active)StoryUI.skip();");
   assert.equal(r("state"),"play");
   r("for(let i=0;i<90;i++){mx=1;update(1/"+hz+");}mx=0;render()");
   const tr=r("JSON.stringify({p,enemies,gems,sideQuest,sideSecret,route:RouteChoices.current,exp:Expedition.snapshot(),time,state,funeralCamp,guardian:guardianRun,altar,weather:WeatherState.snapshot?.(),gold,kills,rand:Math.random()})");
   const canvas=z.capture(()=>r("render()"));
   live.push({land,trace:tr,canvas});
  }
  states.push({id,menu,live,after,cast});
 }
 const base=states[0];
 for(const v of states.slice(1)){
  assert.equal(v.menu,base.menu);assert.deepEqual(v.live,base.live);
 }
 data.push({view,hz,allThreeActualChoicesPersisted:true,menuIdentical:true,maps:[0,1,7],liveStateRNGCanvasTraceExact:true,branches:states.map(x=>({id:x.id,cast:x.cast,choice:x.after.story.ending,seen:x.after.story.seen}))});
}
console.log(JSON.stringify(data,null,2));
