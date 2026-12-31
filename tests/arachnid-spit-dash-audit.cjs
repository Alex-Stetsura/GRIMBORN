// Pose/shot timing here requires the 150-unit target to be on camera in all four headings. Mobile hidden targets are tested separately.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
// Actual native renderer canvas isolated from the synthetic DOM. No user saves.
const raw=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const harness=raw.replace('let capture=false;',"let capture=false;const nativeGame=require('@napi-rs/canvas').createCanvas(600,600);").replace('getContext:()=>canvasContext(),',"getContext(){return id==='game'?nativeGame.getContext('2d'):canvasContext()},").replace("createElement:()=>el('new')","createElement:tag=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')");
const {run:r}=new Function('require','__dirname',harness+';return load;')(require,__dirname)(path.resolve(process.argv[2]||__dirname+'/..'),[1280,960]);
const baseline=process.env.GB_SPIT_BASELINE==='1';
r(`function fresh(form,dx,dy){main();hero=8;map=0;level=0;start();p.crit=0;p.damage=30;p.need=1e9;spawnCD=999;nextBoss=999;p.archanit.stage=form;p.dx=dx;p.dy=dy;mx=0;my=0;keys={};let hp=10000;enemies=[{type:0,x:p.x+dx*150,y:p.y+dy*150,hp,max:hp,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0}];}let log=[],tempBurst=0;GameEvents.on('weapon:cast',v=>{if(v.kind==='spiderSpit')log.push(v)})`);
function ink(){const before=r('JSON.stringify(p)');const pixels=r(`(()=>{c.clearRect(0,0,600,600);ArsenalFX.draw();return c.getImageData(0,0,600,600).data})()`);assert.equal(r('JSON.stringify(p)'),before,'draw does not mutate live simulation');return {count:pixels.filter((v,i)=>i%4===3&&v>0).length,hash:require('crypto').createHash('sha256').update(pixels).digest('hex')};}
for(let f=0;f<4;f++)for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]])for(const [ddx,ddy] of [[1,0],[0,1],[-1,0],[0,-1]]){
 r(`fresh(${f},${dx},${dy});log.length=0;arachnidSpit(.01);time+=.07;p.dx=${ddx};p.dy=${ddy};dash();time+=.04;updatePlayer(.04);arachnidSpit(.04)`);
 // Dash moves towards far enemy; after .04 it's still outside claw reach.
 const before=r('p.burst');assert(before>0);const windDash=ink();r('tempBurst=p.burst;p.burst=0');const windControl=ink();r('p.burst=tempBurst');
 r('time+=.04;updatePlayer(.04);arachnidSpit(.04)');assert(r('p.burst>0&&log.length===1&&shots.some(b=>b.kind==="spiderSpit")'));const launchDash=ink();r('tempBurst=p.burst;p.burst=0');const launchControl=ink();r('p.burst=tempBurst');
 const info={f,dx,dy,ddx,ddy,burst:r('p.burst'),windDash,windControl,launchDash,launchControl,angle:r('log[0].angle'),damage:r('shots.find(b=>b.kind==="spiderSpit").damage'),snapshot:r("JSON.stringify({p,shots,log})")};console.log(JSON.stringify(info));assert((baseline?windDash.count===0&&launchDash.count===0:windDash.count>0&&launchDash.count>0)&&windControl.count>0&&launchControl.count>0);
}

// All other heroes have identical no-cue native output, independent of burst.
for(let h=0;h<10;h++)if(h!==8){r(`main();hero=${h};start();p.spitPose={angle:0,at:time};p.burst=.09;`);assert.equal(ink().count,0);}
