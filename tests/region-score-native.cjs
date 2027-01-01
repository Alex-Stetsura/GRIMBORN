/* Actual solo game entry points, menu selection, cinematic, restart and
 * expeditions. Metadata/clock only; WebAudio signatures separately tested
 * in region-score.cjs. No save changes from this isolated QA fixture. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),baseline=process.argv.includes('--baseline');
const h=fs.readFileSync(path.join(root,'tests/regression.cjs'),'utf8').split('function menuTest(app)')[0];
const a=new Function('require','__dirname',h+';return load;')(require,__dirname)(root,[390,844]),r=a.run;
const starts=[0,7,9,6,5,8,12,14],second=[1,4,6,7,0,1,6,4];
const metadata=()=>JSON.parse(r('JSON.stringify(soundtrack.nowPlaying())')),out=[];
const play=()=>{if(r('state')==='intro')r('skipRunIntroduction()');if(r('state')==='story')r('StoryUI.skip()');A.equal(r('state'),'play');};
const snap=()=>r('JSON.stringify({p,save,time,gold,kills,state,map,hero})');
r('enterOpening();save.campaign.unlocked.fill(true);gameSettings.music=false;gameSettings.sfx=false;hero=2;main()');
for(let m=0;m<8;m++){
 a.resetSeed();
 r(`main();if(!selectCampaignMap(${m}))throw Error("map choice rejected");`);
 A.equal(r('map'),m);A.equal(metadata().index,-1);
 A(r('startStoryRun()'));A.equal(r('state'),'intro');
 A.equal(metadata().index,-1,'title remains during intro');
 play();const first=metadata();A.equal(first.index,0);A.equal(first.elapsed,0);
 if(!baseline){A.equal(first.map,m);A.equal(first.trackId,starts[m]);}
 r('spawnCD=nextBoss=1e9;p.need=p.cool=1e9;enemies=[];encounterPlan=null;sideQuest=sideSecret=null;morbiusEncounterDone=true;time=119.99;update(.035)');
 A.equal(metadata().index,1,'real engine clock boundary');
 if(!baseline)A.equal(metadata().trackId,second[m]);
 const at=metadata(),beforePause=snap();r('pause()');for(let i=0;i<20;i++)r('update(.035)');
 A.equal(metadata().elapsed,at.elapsed);A.equal(metadata().index,1);
 r('resume()');A.equal(metadata().index,1);A.equal(snap(),beforePause);
 r('finish(false)');A.equal(r('state'),'over');A(r('retryStoryRun()'));play();
 A.equal(metadata().index,0);A.equal(metadata().elapsed,0);
 if(!baseline)A.equal(metadata().trackId,starts[m]);
 const retry=snap();
 r('main()');A.equal(metadata().index,-1);
 A(r('Expedition.open()'));A(r('Expedition.begin()'));A.equal(r('state'),'play');
 A.equal(metadata().index,0);A.equal(metadata().elapsed,0);
 if(!baseline)A.equal(metadata().trackId,starts[m]);
 out.push({map:m,first,second:at,retry,expedition:snap()});
 r('main()');A.equal(metadata().index,-1);
}
console.log(JSON.stringify(out));
