// Canonical local web-source closure for a future app wrapper. Not an IPA
// builder: no signing, browser/device launch, network, or repo-side copies.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const fail=m=>{throw Error(m)};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const keys=m=>[...m.keys()].sort();
function exactSet(actual,expected,label){
 const a=[...actual].map(String).sort(),b=[...expected].map(String).sort();
 if(a.length!==b.length||a.some((x,i)=>x!==b[i]))fail(label+' manifest mismatch: expected '+b.join(',')+', got '+a.join(','));
}
function attributes(tag){
 const out=Object.create(null);for(const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)){
  if(Object.hasOwn(out,m[1]))fail('Duplicate tag attribute: '+m[1]);out[m[1]]=m[2]??m[3];
 }return out;
}
function inspectAppSource(dir){
 const root=fs.realpathSync(dir),found=new Map();
 function add(base,url){
  if(typeof url!=='string'||!url)fail('Missing local asset path');
  const short=url.split(/[?#]/)[0];
  if(!/^[A-Za-z0-9._/-]+$/.test(short)||path.isAbsolute(short))fail('Nonlocal or unsupported asset path: '+url);
  const target=path.resolve(base,short),relative=path.relative(root,target);
  if(!relative||relative.startsWith('..'+path.sep)||relative==='..'||path.isAbsolute(relative))fail('Asset outside source root: '+url);
  const name=relative.split(path.sep).join('/');
  let real;try{real=fs.realpathSync(target);}catch(_){fail('Missing local app asset: '+name);}
  if(real!==target||!fs.statSync(target).isFile())fail('Non-regular or redirected local asset: '+name);
  if(!found.has(name))found.set(name,target);
  return name;
 }
 const file=name=>fs.readFileSync(found.get(name)||fail('Undeclared loader source: '+name),'utf8');
 function css(source,base){
  if(/@import\b/i.test(source))fail('CSS @import requires explicit closure handling');
  for(const m of source.matchAll(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^\s)]+))\s*\)/gi)){
   const v=m[1]??m[2]??m[3];if(!/^(?:data:|#)/i.test(v))add(base,v);
  }
 }
 const html=file(add(root,'index.html')),title=html.match(/<title>([^<]+)<\/title>/)?.[1];
 if(!title)fail('Missing canonical build title');
 const deferred={motion:new Map(),guardian:new Map(),recurring:new Map(),mob:new Map()},styles=[],manifestNames=[];
 const addGroup=(map,id,entry)=>{if(!id)fail('Missing deferred group id');const list=map.get(id)||[];list.push(entry);map.set(id,list);};
 for(const m of html.matchAll(/<script\b[^>]*>/gi)){
  const a=attributes(m[0]),type=a.type||'',kind=type.startsWith('application/grimborn-')?type.slice('application/grimborn-'.length):null;
  if(kind&&!Object.hasOwn(deferred,kind))fail('Unknown deferred app script type: '+type);
  if(!a.src){if(kind||/\bsrc\s*=/i.test(m[0]))fail('Missing or unquoted script source');continue;}
  const name=add(root,a.src);
  if(kind==='motion')addGroup(deferred.motion,a['data-motion-id'],{name,a});
  if(kind==='guardian')addGroup(deferred.guardian,a['data-region-id'],{name,a});
  if(kind==='recurring')addGroup(deferred.recurring,a['data-recurring-pair'],{name,a});
  if(kind==='mob')addGroup(deferred.mob,a['data-mob-region'],{name,a});
 }
 for(const m of html.matchAll(/<link\b[^>]*>/gi)){
  const a=attributes(m[0]);if(!a.href)fail('Missing or unquoted link source');
  const name=add(root,a.href);if(a.rel==='stylesheet')styles.push(name);if(a.rel==='manifest')manifestNames.push(name);
 }
 for(const m of html.matchAll(/<img\b[^>]*>/gi)){
  const a=attributes(m[0]);if(a.src&&!/^data:/i.test(a.src))add(root,a.src);
  if(a.srcset)fail('HTML srcset requires explicit closure handling');
 }
 for(const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi))css(m[1],root);
 for(const name of styles)css(file(name),path.dirname(found.get(name)));
 if(manifestNames.length!==1)fail('Expected one canonical app manifest');
 const manifest=JSON.parse(file(manifestNames[0])),manifestBase=path.dirname(found.get(manifestNames[0]));
 if(manifest.start_url!=='./'||manifest.scope!=='./'||manifest.id!=='./')fail('Canonical manifest route changed: audit app wrapper scope');
 if(!Array.isArray(manifest.icons)||!manifest.icons.length)fail('Manifest icons unavailable');
 for(const icon of manifest.icons)add(manifestBase,icon.src);

 // These two registrars are not declared in index.html: dropping them from
 // a naïve file copy would break final/recurring guard art registration.
 const boss=file('src/boss-art-v2.js');
 const registrar=(call,name)=>{
  const matches=[...boss.matchAll(new RegExp('await '+call+'\\("([^"]+)",id\\)','g'))];
  if(matches.length!==1||matches[0][1].split('?')[0]!==name)fail('Dynamic registrar route changed: '+name);
  add(root,matches[0][1]);return file(name);
 };
 const guardianRegistrar=registrar('scriptRegion','src/guardian-region-register.js');
 const recurringRegistrar=registrar('recurringScript','src/recurring-region-register.js');
 const lands=JSON.parse(boss.match(/const regionKeys=Object\.freeze\((\[[^\]]+\])\)/)?.[1]||fail('Guardian region definition changed'));
 exactSet(keys(deferred.guardian),lands.map((_,i)=>i),'Guardian region');
 const guardianBindings=new Map([...guardianRegistrar.matchAll(/case (\d+):data=typeof (\w+)==/g)].map(m=>[m[1],m[2]]));
 exactSet(keys(guardianBindings),keys(deferred.guardian),'Guardian registrar binding');
 function verifyParts(list,owner,partAttr,totalAttr,prefix,forest=false){
  const n=forest?3:Number(list[0].a[totalAttr]);
  if(!Number.isInteger(n)||n<1||n>16||list.length!==n)fail('Incomplete '+owner+' manifest');
  for(let i=0;i<n;i++){
   const {name,a}=list[i];
   if(a[partAttr]!==String(i)||(!forest&&a[totalAttr]!==String(n))||(forest&&a[totalAttr]!==undefined&&a[totalAttr]!==String(n))||
      name!=='src/boss-raster/'+prefix+'-'+String(i).padStart(3,'0')+'.js')fail('Misordered or wrong '+owner+' part '+i);
  }
 }
 for(const [id,list] of deferred.guardian)verifyParts(list,'guardian '+id,'data-region-part','data-region-parts',guardianBindings.get(id),id==='0');
 const pairDefs=boss.match(/const recurringDefs=Object\.freeze\(\{([\s\S]*?)\n \}\);/)?.[1]||fail('Recurring definitions changed');
 const pairs=new Map([...pairDefs.matchAll(/"([^"]+)":Object\.freeze\(\{name:"([^"]+)"/g)].map(m=>[m[1],m[2]]));
 exactSet(keys(deferred.recurring),keys(pairs),'Recurring pair');
 const pairBindings=new Map([...recurringRegistrar.matchAll(/case "([^"]+)":BossArtV2\.registerRecurring\(id,typeof (\w+)!==/g)].map(m=>[m[1],m[2]]));
 exactSet(keys(pairBindings),keys(pairs),'Recurring registrar binding');
 for(const [id,list] of deferred.recurring){
  if(pairBindings.get(id)!==pairs.get(id))fail('Recurring registrar mismatch: '+id);
  verifyParts(list,'recurring '+id,'data-recurring-part','data-recurring-parts',pairs.get(id));
 }

 // Read the current hero and mob loader declarations without evaluating game
 // code. An unknown structure fails closed rather than omitting assets.
 const hero=file('src/hero-motion-art.js');
 const motionGroups=JSON.parse(hero.match(/const GROUPS=Object\.freeze\((\[\[[\d,\[\]\s]+\]\])\.map\(Object\.freeze\)\)/)?.[1]||fail('Motion group definition changed'));
 const eager=Object.keys(JSON.parse(hero.match(/const DATA=(\{[^\n]*\});/)?.[1]||fail('Motion eager data changed')));
 const wantedMotion=[...new Set(motionGroups.flat().map(String))].filter(id=>!eager.includes(id));
 exactSet(keys(deferred.motion),wantedMotion,'Motion');
 for(const [id,list] of deferred.motion){
  if(list.length!==1)fail('Duplicate motion pack: '+id);
  // Registration appears near the start of these generated source files.
  const fd=fs.openSync(found.get(list[0].name),'r');const head=Buffer.alloc(1024);
  let length;try{length=fs.readSync(fd,head,0,head.length,0);}finally{fs.closeSync(fd);}
  const prefix=head.toString('utf8',0,length),pattern=id==='90'?/HeroMotion\.registerDashBat\(/:new RegExp('HeroMotion\\.register\\('+id+',');
  if(!pattern.test(prefix))fail('Wrong hero registration: '+id);
 }
 const mob=file('src/region-mob-art.js');
 const mobBlock=mob.match(/const groups=Object\.freeze\(\[\s*\[\],\[\],\s*([\s\S]*?)\n \]\.map\(Object\.freeze\)\);/)?.[1]||fail('Mob groups definition changed');
 const rows=mobBlock.split('\n').map(s=>s.trim()).filter(Boolean);
 if(rows.length!==lands.length-2||rows.some(s=>!/^\[.*\],?$/.test(s)))fail('Mob region rows changed');
 const wantedMob=new Map();
 for(let i=0;i<rows.length;i++){
  const id=String(i+2),packs=new Map();
  for(const m of rows[i].matchAll(/(?:module\('([^']+)'\s*,|hd\((\d+),(\d+)\)|props\((\d+)\)|data\((\d+)\))/g)){
   const pack=m[1]|| (m[2]?'recurring-hd-boss-'+m[2]+'-p'+m[3]:m[4]?'interior-world-props-'+m[4]:'late-'+m[5]);
   const name=m[5]?'src/late-species/region-'+m[5]+'.js':'src/'+pack+'.js';
   if(packs.has(pack))fail('Duplicate mob loader declaration: '+pack);packs.set(pack,name);
  }
  if(!packs.size)fail('Empty or unknown mob region declaration: '+id);wantedMob.set(id,packs);
 }
 exactSet(keys(deferred.mob),keys(wantedMob),'Mob region');
 for(const [id,list] of deferred.mob){
  const names=list.map(x=>x.a['data-mob-pack']),wanted=wantedMob.get(id);
  exactSet(names,keys(wanted),'Mob '+id);
  for(const x of list)if(wanted.get(x.a['data-mob-pack'])!==x.name)fail('Wrong mob pack source: '+x.a['data-mob-pack']);
 }
 // A new literal script-element loader demands an explicit route audit;
 // don't silently call a newly dynamic source tree an exact local closure.
 const loaderCounts={'src/boss-art-v2.js':2,'src/hero-motion-art.js':1,'src/region-mob-art.js':1};
 const paths=[...found.keys()].sort(),files=paths.map(name=>{
  const data=fs.readFileSync(found.get(name));
  if(name.endsWith('.js')){
   const count=data.includes('createElement')?[...data.toString('utf8').matchAll(/createElement\s*\(\s*["']script["']\s*\)/g)].length:0;
   if(count!==(loaderCounts[name]||0))fail('Dynamic script loader changed: '+name);
  }
  return {path:name,bytes:data.length,sha256:sha(data)};
 });
 const counts=map=>Object.fromEntries(keys(map).map(k=>[k,map.get(k).length]));
 return {schema:1,title,entry:'index.html',fileCount:files.length,totalBytes:files.reduce((n,f)=>n+f.bytes,0),
  deferred:{motion:counts(deferred.motion),guardian:counts(deferred.guardian),recurring:counts(deferred.recurring),mob:counts(deferred.mob)},
  dynamicRegistrars:['src/guardian-region-register.js','src/recurring-region-register.js'],files};
}
function exportAppSource(dir,destination){
 const root=fs.realpathSync(dir),parent=fs.realpathSync(path.dirname(path.resolve(destination))),dest=path.join(parent,path.basename(destination));
 if(dest===root||dest.startsWith(root+path.sep))fail('Export must be outside source checkout');
 if(fs.existsSync(dest))fail('Export target already exists: '+dest);
 const manifest=inspectAppSource(root);fs.mkdirSync(dest);
 try{
  for(const item of manifest.files){
   const output=path.join(dest,item.path),input=path.join(root,item.path);fs.mkdirSync(path.dirname(output),{recursive:true});
   fs.copyFileSync(input,output,fs.constants.COPYFILE_EXCL);
   const actual=fs.readFileSync(output);if(actual.length!==item.bytes||sha(actual)!==item.sha256)fail('Export checksum failed: '+item.path);
  }
  fs.writeFileSync(path.join(dest,'app-source-manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
 }catch(e){fs.rmSync(dest,{recursive:true,force:true});throw e;}
 return manifest;
}
if(require.main===module){
 try{
  const args=process.argv.slice(2),root=path.resolve(__dirname,'..');
  if(args.length&&!(args.length===2&&args[0]==='--export'))fail('Usage: inspect-app-source.cjs [--export <new-folder-outside-repo>]');
  const manifest=args.length?exportAppSource(root,args[1]):inspectAppSource(root);
  console.log(JSON.stringify(manifest,null,2));
 }catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={inspectAppSource,exportAppSource};
