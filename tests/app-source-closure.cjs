// Small synthetic fixture exercises fail-closed paths; --actual audits the
// complete source closure (no copy) after other build processes are free.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const {inspectAppSource,exportAppSource}=require('../scripts/inspect-app-source.cjs');
const root=path.resolve(__dirname,'..'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'gb-native-source-closure-')),src=path.join(temp,'source');fs.mkdirSync(src);
function put(name,value='test'){const target=path.join(src,name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,value);}
const tags=[],script=(name,attrs='',value='test')=>{put(name,value);tags.push('<script '+attrs+' src="'+name+'?v=fixture"></script>');};
const lands=['forest','cave','village','swamp','fortress','cathedral','necropolis','abyss'];
const guardianReg=lands.map((_,id)=>'case '+id+':data=typeof G'+id+'==="undefined"?undefined:G'+id+';').join('\n');
script('src/boss-art-v2.js','',`const regionKeys=Object.freeze(${JSON.stringify(lands)});
 const recurringDefs=Object.freeze({
  "pair":Object.freeze({name:"R",keys:Object.freeze(["1","2"])}),
 });
 document.createElement("script");document.createElement("script");
 await scriptRegion("src/guardian-region-register.js?v=f",id);
 await recurringScript("src/recurring-region-register.js?v=r",id);`);
put('src/guardian-region-register.js',guardianReg);put('src/recurring-region-register.js','case "pair":BossArtV2.registerRecurring(id,typeof R!=="undefined"?R:undefined,true);');
script('src/hero-motion-art.js','','const DATA={"0":[]};\nconst GROUPS=Object.freeze([[0],[1],[90]].map(Object.freeze));document.createElement("script");');
script('src/motion-1.js','type="application/grimborn-motion" data-motion-id="1"','HeroMotion.register(1,[]);');
script('src/motion-90.js','type="application/grimborn-motion" data-motion-id="90"','HeroMotion.registerDashBat([]);');
for(let id=0;id<lands.length;id++){
 const total=id===0?3:1;
 for(let part=0;part<total;part++)script('src/boss-raster/G'+id+'-'+String(part).padStart(3,'0')+'.js',
  'type="application/grimborn-guardian" data-region-id="'+id+'" data-region-part="'+part+'"'+(id===0?'':' data-region-parts="'+total+'"'));
}
script('src/boss-raster/R-000.js','type="application/grimborn-recurring" data-recurring-pair="pair" data-recurring-part="0" data-recurring-parts="1"');
script('src/region-mob-art.js','',`const groups=Object.freeze([
  [],[],
${lands.slice(2).map((_,i)=>"  [data("+(i+2)+")]"+(i===5?'':',')).join('\n')}
 ].map(Object.freeze));document.createElement('script');`);
for(let id=2;id<lands.length;id++)script('src/late-species/region-'+id+'.js','type="application/grimborn-mob" data-mob-region="'+id+'" data-mob-pack="late-'+id+'"');
put('app.webmanifest',JSON.stringify({id:'./',start_url:'./',scope:'./',icons:[{src:'app/icon.png'}]}));put('app/icon.png','icon');
put('src/test.css','body{background:url("../art/small.webp")}');put('art/small.webp','local art');
const html='<html><head><title>GRIMBORN fixture</title><link rel="manifest" href="app.webmanifest"><link rel="stylesheet" href="src/test.css"></head>'+tags.join('\n')+'</html>';
put('index.html',html);
try{
 const sample=inspectAppSource(src);A.deepEqual(sample,inspectAppSource(src));A.equal(sample.entry,'index.html');
 A(sample.files.some(f=>f.path==='src/guardian-region-register.js'));A(sample.files.some(f=>f.path==='src/recurring-region-register.js'));
 A(sample.files.some(f=>f.path==='art/small.webp'));A(sample.files.some(f=>f.path==='app/icon.png'));
 for(const item of sample.files){const data=fs.readFileSync(path.join(src,item.path));A.equal(item.bytes,data.length);A.equal(item.sha256,sha(data));}
 const target=path.join(temp,'export');A.deepEqual(exportAppSource(src,target),sample);
 A.deepEqual(JSON.parse(fs.readFileSync(path.join(target,'app-source-manifest.json'),'utf8')),sample);
 A.deepEqual(inspectAppSource(target),sample);
 A.throws(()=>exportAppSource(src,target),/already exists/);A.throws(()=>exportAppSource(src,path.join(src,'export')),/outside source checkout/);
 put('src/test.css','body{background:url(https://example.invalid/x.png)}');A.throws(()=>inspectAppSource(src),/Nonlocal/);
 put('src/test.css','body{background:url("../art/small.webp")}');
 fs.unlinkSync(path.join(src,'src/guardian-region-register.js'));A.throws(()=>inspectAppSource(src),/Missing local app asset: src\/guardian-region-register.js/);put('src/guardian-region-register.js',guardianReg);
 fs.unlinkSync(path.join(src,'src/recurring-region-register.js'));A.throws(()=>inspectAppSource(src),/Missing local app asset: src\/recurring-region-register.js/);put('src/recurring-region-register.js','case "pair":BossArtV2.registerRecurring(id,typeof R!=="undefined"?R:undefined,true);');
 const omit=partial=>html.split('\n').filter(line=>!line.includes(partial)).join('\n');
 put('index.html',omit('G0-002.js'));A.throws(()=>inspectAppSource(src),/Incomplete guardian/);
 put('index.html',html.replace('data-region-part="1" src=','data-region-part="2" src='));A.throws(()=>inspectAppSource(src),/Misordered/);
 put('index.html',omit('R-000.js'));A.throws(()=>inspectAppSource(src),/Recurring pair/);
 put('index.html',omit('motion-90.js'));A.throws(()=>inspectAppSource(src),/Motion manifest mismatch/);
 put('index.html',html.replace('data-motion-id="1"','data-motion-id="90"'));A.throws(()=>inspectAppSource(src),/Motion manifest mismatch/);
 put('index.html',html.replace('src/motion-1.js?v=fixture','src/motion-90.js?v=fixture'));A.throws(()=>inspectAppSource(src),/Wrong hero registration/);
 put('index.html',omit('late-species/region-4.js'));A.throws(()=>inspectAppSource(src),/Mob region manifest mismatch/);
 put('index.html',html.replace('data-mob-pack="late-3"','data-mob-pack="wrong"'));A.throws(()=>inspectAppSource(src),/Mob 3 manifest mismatch/);
 put('index.html',html.replace('src/late-species/region-3.js?v=fixture','src/late-species/region-4.js?v=fixture'));A.throws(()=>inspectAppSource(src),/Wrong mob pack source/);
 put('index.html',html);put('src/motion-1.js','HeroMotion.register(1,[]);document.createElement("script");');A.throws(()=>inspectAppSource(src),/Dynamic script loader changed/);put('src/motion-1.js','HeroMotion.register(1,[]);');put('art/small.webp','changed art');A.notEqual(inspectAppSource(src).files.find(f=>f.path==='art/small.webp').sha256,sample.files.find(f=>f.path==='art/small.webp').sha256);
 console.log('PASS deterministic local closure/export, exact checksums, both hidden registrars, missing/misordered/wrong deferred groups, external path and unsafe output rejection');
}finally{fs.rmSync(temp,{recursive:true,force:true});}
if(process.argv.includes('--actual')){
 const actual=inspectAppSource(root);A.equal(actual.fileCount,actual.files.length);A(actual.fileCount>200);A(actual.totalBytes>100*1024*1024);
 A.equal(Object.keys(actual.deferred.guardian).length,8);A(actual.dynamicRegistrars.every(name=>actual.files.some(f=>f.path===name)));
 console.log(JSON.stringify({title:actual.title,fileCount:actual.fileCount,totalBytes:actual.totalBytes,deferred:actual.deferred,dynamicRegistrars:actual.dynamicRegistrars,manifestSha256:sha(JSON.stringify(actual))}));
}
