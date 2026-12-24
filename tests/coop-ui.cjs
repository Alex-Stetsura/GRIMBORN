const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const T=require("../src/coop-transport.js"),A=require("../src/coop-arena.js");
const onPage=new Map(),onDoc=new Map(),elements=new Map(),handlers=new Map();
const ids=["host","join","practice","accept","incoming","outgoing","field","tick","status","leave","step","output","copyInfo","arenaInfo","outgoingLabel","incomingLabel","copy","up","left","down","right","hostBar","guestBar","hostHP","guestHP","waveState","goal","combatNotice","share","paste"];
const ctx=new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get(target,k){return target[k]??(()=>{});}});
for(const id of ids){
 const events={};
 const el={value:"",disabled:false,hidden:false,textContent:"",dataset:{},tagName:"BUTTON",addEventListener(e,cb){events[e]=cb;},
  async fire(e,extra={}){return events[e]?.({preventDefault(){},button:0,pointerId:1,...extra});},getContext(){return ctx;},
  classList:{toggle(){}},focus(){document.activeElement=this;},select(){},setSelectionRange(){},setPointerCapture(){}};
 if(["up","left","down","right"].includes(id)){el.disabled=true;el.dataset={x:"0",y:"0"};}
 if(id==="incoming"||id==="outgoing")el.tagName="TEXTAREA";
 elements.set(id,el);handlers.set(id,events);
}
const document={
 getElementById:id=>elements.get(id),querySelectorAll:()=>["up","left","down","right"].map(x=>elements.get(x)),
 addEventListener:(e,fn)=>onDoc.set(e,fn),activeElement:{tagName:"BODY"},hidden:false
};
let client;
class Lobby{
 constructor(cfg){client=this;this.cfg=cfg;this.role=null;this.ready=false;}
 close(message="Разъединено."){this.role=null;this.ready=false;this.cfg.onReady(false);this.cfg.onStatus(message);}
 async host(){this.cfg.onReady(false);this.role="host";this.cfg.onStatus("Подготовка комнаты…");return "GB1.offer";}
 async accept(value){assert.equal(value,"GB1.answer");this.ready=true;this.cfg.onReady(true);this.cfg.onStatus("Связь установлена · Хост");}
 async join(value){assert.equal(value,"GB1.offer");this.cfg.onReady(false);this.role="guest";this.cfg.onStatus("Подготовка комнаты…");return "GB1.answer";}
 setInput(x,y){this.move={x,y};}
}
let copied="",shared=null,clip="GB1.answer";
const win={location:{href:"https://example.test/coop.html",hash:"",pathname:"/coop.html",search:""},history:{replaceState(){}},addEventListener:(event,fn)=>onPage.set(event,fn)};
vm.runInNewContext(fs.readFileSync(require.resolve("../src/coop-ui.js"),"utf8"),{
 GrimbornCoop:{...T,Lobby},GrimbornCoopArena:A,document,window:win,navigator:{clipboard:{writeText:async v=>{copied=v;},readText:async()=>clip},share:async v=>{shared=v;}},URL,URLSearchParams,setInterval,clearInterval
});
const get=id=>elements.get(id);
(async()=>{
 await get("host").fire("click");assert.equal(get("outgoing").value,"GB1.offer");assert.equal(get("step").hidden,false);
 assert.equal(get("accept").textContent,"Подключить гостя");
 await get("copy").fire("click");assert.equal(copied,"https://example.test/coop.html#join=GB1.offer");
 await get("share").fire("click");assert.equal(shared.url,copied);
 await get("paste").fire("click");assert.equal(get("incoming").value,"GB1.answer");assert.equal(get("accept").disabled,false);
 await get("accept").fire("click");assert.equal(get("step").hidden,true);assert.equal(get("right").disabled,false);
 onPage.get("keydown")({code:"KeyD",preventDefault(){}});assert.deepEqual(client.move,{x:1,y:0});
 onPage.get("keyup")({code:"KeyD"});assert.deepEqual(client.move,{x:0,y:0});
 await get("leave").fire("click");assert.equal(get("output").hidden,true);assert.equal(get("right").disabled,true);
 await get("join").fire("click");assert.equal(get("accept").textContent,"Создать ответ");get("incoming").value="https://example.test/coop.html#join=GB1.offer";
 await get("incoming").fire("input");await get("accept").fire("click");assert.equal(get("outgoing").value,"GB1.answer");
 assert.equal(get("output").hidden,false);assert.equal(get("leave").disabled,false);
 await get("copy").fire("click");assert.equal(copied,"GB1.answer");assert.match(get("copyInfo").textContent,/Ответ скопирован/);
 await get("share").fire("click");assert.equal(shared.text,"GB1.answer");
 await get("leave").fire("click");
 await get("practice").fire("click");
 assert.match(get("status").textContent,/Локальная тренировка/);
 assert.equal(get("right").disabled,false);
 assert.equal(client.role,null,"practice does not create RTC session");
 assert.equal(get("hostBar").value,100);
 onPage.get("keydown")({code:"KeyD",preventDefault(){}});
 await new Promise(resolve=>setTimeout(resolve,130));
 onPage.get("keyup")({code:"KeyD"});
 assert.match(get("tick").textContent,/Кадр [1-9]/);
 assert.match(get("waveState").textContent,/Волна 1/);
 await get("leave").fire("click");
 assert.equal(get("right").disabled,true);
 assert.equal(get("goal").textContent,"Убито 0/48");
 win.location.hash="#join=GB1.offer";let stripped=false;win.history.replaceState=()=>{stripped=true;};
 vm.runInNewContext(fs.readFileSync(require.resolve("../src/coop-ui.js"),"utf8"),{
 GrimbornCoop:{...T,Lobby},GrimbornCoopArena:A,document,window:win,navigator:{clipboard:{writeText:async()=>{}}},URL,URLSearchParams,setInterval,clearInterval
 });
 assert(stripped);assert.equal(get("incoming").value,"GB1.offer");assert.equal(get("accept").textContent,"Создать ответ");assert(!get("accept").disabled);
 await get("leave").fire("click");
 console.log("Coop page DOM double: entry point host/join/answer/copy/ready/direction/cancel + offline local practice/HUD PASS");
})().catch(err=>{console.error(err);process.exitCode=1;});
