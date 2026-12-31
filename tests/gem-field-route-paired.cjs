/* Reuse the actual fixed mobile input policy from late-recurring-focus-route.
 * GB_FIELD_BASELINE=1 loads exact TEST.101 source for changed modules.
 * No gameplay decisions or XP formulas are overridden; telemetry only. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'late-recurring-focus-route.cjs');let s=fs.readFileSync(file,'utf8');
const needle="  vm.runInContext(src?fs.readFileSync(path.join(gameDir,src[1].split('?')[0]),'utf8'):match[2],ctx,{filename:src?src[1]:'inline.js'});";
if(!s.includes(needle))throw Error('Route fixture changed');
const htmlRead="const html=fs.readFileSync(path.join(gameDir,'index.html'),'utf8');";
if(!s.includes(htmlRead))throw Error('Route html loader changed');
s=s.replace('function load(hero,seed){',`const fieldBaseline=process.env.GB_FIELD_BASELINE==='1',fieldBaseCommit='4622df8c953f57d2c23233cf83cc1fa01f10ede3';
function fieldRead(dir,f){if(fieldBaseline&&['index.html','src/engine.js','src/ui.js'].includes(f))return require('node:child_process').execFileSync('git',['-C',dir,'show',fieldBaseCommit+':'+f],{encoding:'utf8',maxBuffer:10e6});return fs.readFileSync(path.join(dir,f),'utf8');}
function load(hero,seed){`);
s=s.replace(htmlRead,"const html=fieldRead(gameDir,'index.html');");
s=s.replace(needle,`  let code=src?fieldRead(gameDir,src[1].split('?')[0]):match[2];
  if(src?.[1].startsWith('src/engine.js?')){const a='gems=gems.filter(g=>!g.used&&(g.lateHolder||g.lateReturnUntil>time||dist(p,g)<900));',b='if(trim>=0)gems.splice(trim,1);',c='g.used=true;';
   if(!code.includes(b)||!code.includes(c))throw Error('gem source changed');if(fieldBaseline){if(!code.includes(a))throw Error('wrong baseline');code=code.replace(a,'for(const g of gems)if(!g.used&&!g.lateHolder&&!(g.lateReturnUntil>time)&&dist(p,g)>=900){globalThis.gemRoute.distanceCount++;globalThis.gemRoute.distanceRaw+=g.value;}'+a);}
   else if(!code.includes('GemField.prune(gems,p,time)'))throw Error('candidate gem field missing');
   code=code.replace(b,'if(trim>=0){globalThis.gemRoute.capCount++;globalThis.gemRoute.capRaw+=gems[trim].value;gems.splice(trim,1);}').replace(c,'globalThis.gemRoute.collectedCount++;globalThis.gemRoute.collectedRaw+=g.value;'+c);}
  vm.runInContext(code,ctx,{filename:src?src[1]:'inline.js'});`);
s=s.replace('ctx.window=ctx;','ctx.gemRoute={distanceCount:0,distanceRaw:0,capCount:0,capRaw:0,collectedCount:0,collectedRaw:0};ctx.window=ctx;');
s=s.replace('return {telemetry,stagedBudget','return {gemRoute:{...globalThis.gemRoute,field:typeof GemField==="undefined"?null:GemField.snapshot(),remainingCount:gems.length,remainingRaw:gems.reduce((sum,g)=>sum+(!g.used?g.value:0),0)},telemetry,stagedBudget');
if(!s.includes('field:typeof GemField'))throw Error('Fixture telemetry return changed');
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
