const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
function harness(w,h,insets=[0,0,0,0],stored=null){
 const storage=new Map(),els={},handlers={};
 const el=id=>els[id]||=( {id,style:{},handlers:{},listenerOptions:{},classList:{add(){},remove(){},toggle(){}},addEventListener(k,f,o){this.handlers[k]=f;this.listenerOptions[k]=o;},setPointerCapture(){},getBoundingClientRect:()=>id==="mobileSafe"?{left:insets[3],top:insets[0],width:w-insets[1]-insets[3],height:h-insets[0]-insets[2]}:{width:100,height:100,left:0,top:0}});
 if(stored)storage.set("grimborn_3d_solo_controls_v1",JSON.stringify(stored));
 const ctx=vm.createContext({innerWidth:w,innerHeight:h,document:{getElementById:el,addEventListener(){}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},window:null,addEventListener:(k,f)=>handlers[k]=f,canvas:el("game"),$:el,gameSettings:{joystick:true},stick:null,mx:0,my:0,keys:{},state:"play",p:{},dash(){ctx.dashes++},ultimate(){ctx.ults++},pause(){ctx.state="pause"},dashes:0,ults:0});
 ctx.window=ctx;for(const f of ["src/mobile-controls.js","src/input.js"])vm.runInContext(fs.readFileSync(f,"utf8"),ctx);
 const run=s=>vm.runInContext(s,ctx);run("MobileControls.init()");return {ctx,run,el,handlers,storage};
}
for(const [w,h,safe] of [[390,844,[47,0,34,0]],[844,390,[0,47,21,47]],[1024,768,[0,0,0,0]],[320,568,[20,0,0,0]]]){
 const a=harness(w,h,safe),{ctx,run,el,handlers}=a;
 // Geometry in real safe areas, adversarial layouts at the same corner and near content.
 for(let j=0;j<20;j++){
 const result=run(`(()=>{const s=MobileControls.defaults(${j%2===0});for(const id in s.controls){s.controls[id].x=${j%3===0?0:1};s.controls[id].y=${j%4===0?1:0};s.controls[id].size=1000;}return MobileControls.layout(MobileControls.normalize(s),${w-safe[1]-safe[3]},${h-safe[0]-safe[2]});})()`);
 for(const [id,p] of Object.entries(result)){
 assert(p.size>=44);assert(p.x>=p.size/2&&p.x<=w-safe[1]-safe[3]-p.size/2);assert(p.y>=p.size/2&&p.y<=h-safe[0]-safe[2]-p.size/2);
 for(const [other,q] of Object.entries(result))if(id!==other)assert(Math.hypot(p.x-q.x,p.y-q.y)>=p.size/2+q.size/2+7.999,[w,h,id,other]);
 }}
 const pts=run("MobileControls.apply()");const j=pts.l.joystick;const x=j.x+pts.b.left,y=j.y+pts.b.top;
 const events=el("game").handlers,t=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,cancelable:true,preventDefault(){this.prevented=true;}});
 // Safari may dispatch gesture/touch events in addition to pointer events.
 // Block only while playing; do not capture menu scrolling or global document.
 for(const name of ["touchmove","gesturestart","gesturechange"]){assert.equal(el("game").listenerOptions[name].passive,false);const e=t(99,x,y);events[name](e);assert(e.prevented);ctx.state="pause";const menu=t(99,x,y);events[name](menu);assert(!menu.prevented);ctx.state="play";}
 const menuPointer=t(98,x,y);ctx.state="pause";events.pointerdown(menuPointer);assert(!menuPointer.prevented);assert.equal(ctx.stick,null);ctx.state="play";
 const initial=t(11,x,y);events.pointerdown(initial);assert(initial.prevented);assert(ctx.stick);const second=t(14,x+1,y+1);events.pointerdown(second);assert(second.prevented);assert.equal(ctx.stick.id,11);
 events.pointermove(t(11,x+30,y));assert(ctx.mx>.1);
 el("dash").handlers.pointerdown(t(12,0,0));el("ultimate").handlers.pointerdown(t(13,0,0));
 events.pointercancel(t(13,0,0));assert.equal(ctx.dashes,1);assert.equal(ctx.ults,1);assert(ctx.mx>.1);
 handlers.keydown({code:"KeyD",preventDefault(){}});assert(ctx.keys.KeyD);
 events.pointerup(t(11,x+30,y));assert.equal(ctx.mx,0);assert(ctx.keys.KeyD);
 handlers.keyup({code:"KeyD"});assert.equal(ctx.keys.KeyD,false);
 // Floating tap can't swallow the actual action button.
 const dash=pts.l.dash;assert.equal(run(`MobileControls.start(${dash.x+pts.b.left},${dash.y+pts.b.top})`),null);
 assert.equal(a.storage.has("grimborn_3d_solo_save_v1"),false);assert.equal(a.storage.has("grimborn_3d_solo_settings_v1"),false);
 console.log(w+"x"+h+": geometry safe areas, min targets, collision, original event handlers, simultaneous pointers and keyboard PASS");
}

const st=harness(390,844,[47,0,34,0]);const data=st.run('MobileControls.defaults(true)');data.mode="fixed";data.controls.dash.size=1000;const loaded=harness(390,844,[47,0,34,0],data);
assert.equal(loaded.run("MobileControls.getConfig().mode"),"fixed");assert.equal(loaded.run("MobileControls.getConfig().controls.dash.size"),104);assert.equal(loaded.run("MobileControls.start(10,100)"),null);const pos=loaded.run("MobileControls.apply()");const ctrl=pos.l.joystick;const origin=loaded.run(`MobileControls.start(${ctrl.x+pos.b.left+5},${ctrl.y+pos.b.top})`);assert.equal(origin.x,ctrl.x+pos.b.left);assert.equal(origin.y,ctrl.y+pos.b.top);console.log("Fixed joystick center, out-of-zone rejection and safe localStorage restore PASS");

assert.match(fs.readFileSync("index.html","utf8"),/html,body\{width:100%;height:100%;overflow:hidden;overscroll-behavior:none\}/);console.log("Play-only non-passive touch/gesture lock, menu pointer unaffected, second touch does not seize joystick, fixed body CSS PASS");
