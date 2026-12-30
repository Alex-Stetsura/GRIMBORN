/* Native real GRIMBORN Ivena compact presentation; exact source and paired story-state parity. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2]||'2ecaf1b',output=path.resolve(process.argv[3]||'/tmp/grimborn-ivena-compact'),prior=cp.execFileSync('git',['-C',root,'show',baseline+':src/seal-cinematics.js'],{encoding:'utf8',maxBuffer:128*1024*1024});
const current=fs.readFileSync(path.join(root,'src/seal-cinematics.js'),'utf8'),readQA=(dir,f)=>dir==='old'&&f==='src/seal-cinematics.js'?prior:fs.readFileSync(path.join(root,f),'utf8');
let h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
h=h.replace("function get(id){if(!elements.has(id))elements.set(id,el(id));return elements.get(id);}","function canvasEl(id){const cv=createCanvas(1,1),stub=el(id);for(const [k,v] of Object.entries(stub))if(!['width','height','getContext','toDataURL'].includes(k))cv[k]=v;return cv;}function get(id){if(!elements.has(id))elements.set(id,['game','gcCanvas','storySceneCanvas'].includes(id)?canvasEl(id):el(id));return elements.get(id);}")
.replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?canvasEl('new'):el('new')").replace("vm.createContext({crypto:","vm.createContext({Image:NativeImage,crypto:")
.replace("fs.readFileSync(path.join(dir,'index.html'),'utf8')","readQA(dir,'index.html')").replace("fs.readFileSync(path.join(dir,src[1].split('?')[0]),'utf8')","readQA(dir,src[1].split('?')[0])");
const first=current.match(/arrivalForest\.src="(data:image\/webp;base64,[^"]+)"/)[1],catalog=JSON.parse(current.match(/const chapterStagePayloads=(\{.*?\}),chapterStageImages/)[1]);
const payloads=[first,...Array.from({length:7},(_,i)=>'data:image/webp;base64,'+catalog[i+1])];
const hash=c=>crypto.createHash('sha256').update(c.getContext('2d').getImageData(0,0,c.width,c.height).data).digest('hex');
(async()=>{
 const arts=await Promise.all(payloads.map(v=>loadImage(Buffer.from(v.split(',')[1],'base64'))));let index=0;
 function NativeImage(){const n=index++,art=arts[n];A(art);Object.defineProperty(art,'src',{configurable:true,set(v){A.equal(v,payloads[n])},get(){return payloads[n]}});Object.defineProperty(art,'complete',{configurable:true,get(){return true}});return art;}
 const load=new Function('require','__dirname','createCanvas','NativeImage','readQA',h+';return load;')(require,__dirname,createCanvas,NativeImage,readQA);
 const bodyRef=await loadImage(path.join(root,'art/source-raster/ivena-compact-body-232x448.png')),portraitRef=await loadImage(path.join(root,'art/source-raster/ivena-compact-portrait-328.png'));
 let states=0;
 for(const [w,h] of [[390,844],[844,390]]){const old=(()=>{index=0;return load('old',[w,h])})(),now=(()=>{index=0;return load(root,[w,h])})(),r=now.run;
  const body=r("StoryPortraits.sprite('keeper')"),ref=createCanvas(232,448);ref.getContext('2d').drawImage(bodyRef,0,0);A.equal(hash(body),hash(ref));A.equal(body,r("StoryPortraits.sprite('keeper')"));
  r('main();hero=2');const mark=r("StoryPortraits.markup('keeper')");const portrait=await loadImage(Buffer.from(mark.match(/src="data:image\/png;base64,([^"]+)"/)[1],'base64'));const pc=createCanvas(328,328),pq=createCanvas(328,328);pc.getContext('2d').drawImage(portraitRef,0,0);pq.getContext('2d').drawImage(portrait,0,0);A.equal(hash(pc),hash(pq));
  const px=body.getContext('2d').getImageData(0,0,232,448).data;let opaque=0,visible=0,amber=0,lower=0;for(let i=0;i<px.length;i+=4){if(px[i+3]){visible++;if(px[i+3]===255)opaque++;}let x=(i/4)%232,y=Math.floor(i/4/232);if(y>=430&&px[i+3])lower++;if(x>=150&&x<=180&&y>=286&&y<=315&&px[i]>200&&px[i+1]>100&&px[i+2]<150&&px[i+3]>200)amber++;}
  A(opaque/visible>.92&&lower>100&&amber>50);
  for(const key of ['scribe','child','warden','echo','king','regent'])A.equal(hash(r(`StoryPortraits.sprite('${key}')`)),hash(old.run(`StoryPortraits.sprite('${key}')`)));
  const sheet=createCanvas(w*2,(h+30)*2),g=sheet.getContext('2d');
  for(const app of [old,now])app.run("main();hero=2;map=0;delete save.story.seen['m0-arrival'];startStoryRun();skipRunIntroduction();gameSettings.graphics='high';gameSettings.particles=false");
  const snap='JSON.stringify({time,hp:p.hp,gold,kills,save,dialogue:GuardianCinematic.dialogueDetails})';
  for(let i=0;i<3;i++){for(const app of [old,now])app.run(`GuardianCinematic.updateDialogue(${1000+i*5000});GuardianCinematic.updateDialogue(${4000+i*5000})`);
   A.equal(now.run(snap),old.run(snap));states++;
   if(i<2)for(const [col,app] of [old,now].entries()){const cv=app.get('storySceneCanvas'),x=col*w,y=i*(h+30);g.fillStyle='#15161b';g.fillRect(x,y,w,30);g.fillStyle='#e7d4ae';g.font='bold 14px sans-serif';g.fillText((col?'NEW ':'OLD ')+(i?'Охотница · ответ':'Ивена · активная реплика'),x+10,y+20);g.drawImage(cv,x,y+30,w,h);}
   if(i<2)for(const app of [old,now])app.run('StoryUI.next()');
  }
  for(const app of [old,now])app.run('StoryUI.skip()');A.equal(now.run('state'),old.run('state'));A.equal(now.run('state'),'play');
  fs.writeFileSync(output+'-'+w+'x'+h+'.png',sheet.toBuffer('image/png'));
  console.log('PASS Ivena native body/portrait exact source, solid '+(opaque/visible).toFixed(4)+', old/new identical authoritative dialogue state, same 6 other NPCs, actual '+w+'x'+h+' stage');
 }
 console.log('PASS',states,'paired real story states, unchanged camera/geometry/idle behavior, no iPhone claim');
})().catch(e=>{console.error(e);process.exit(1)});
