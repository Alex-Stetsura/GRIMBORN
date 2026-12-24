const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const T=require("../src/coop-transport.js");
const onPage=new Map(),onDoc=new Map(),elements=new Map(),handlers=new Map();
const ids=["host","join","accept","incoming","outgoing","field","tick","status","leave","step","output","copyInfo","arenaInfo","outgoingLabel","incomingLabel","copy","up","left","down","right"];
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
const win={addEventListener:(event,fn)=>onPage.set(event,fn)};
vm.runInNewContext(fs.readFileSync(require.resolve("../src/coop-ui.js"),"utf8"),{
 GrimbornCoop:{...T,Lobby},document,window:win,navigator:{clipboard:{writeText:async()=>{}}}
});
const get=id=>elements.get(id);
(async()=>{
 await get("host").fire("click");assert.equal(get("outgoing").value,"GB1.offer");assert.equal(get("step").hidden,false);
 assert.equal(get("accept").textContent,"Подключить гостя");
 get("incoming").value="GB1.answer";await get("incoming").fire("input");assert.equal(get("accept").disabled,false);
 await get("accept").fire("click");assert.equal(get("step").hidden,true);assert.equal(get("right").disabled,false);
 onPage.get("keydown")({code:"KeyD",preventDefault(){}});assert.deepEqual(client.move,{x:1,y:0});
 onPage.get("keyup")({code:"KeyD"});assert.deepEqual(client.move,{x:0,y:0});
 await get("leave").fire("click");assert.equal(get("output").hidden,true);assert.equal(get("right").disabled,true);
 await get("join").fire("click");assert.equal(get("accept").textContent,"Создать ответ");get("incoming").value="GB1.offer";
 await get("incoming").fire("input");await get("accept").fire("click");assert.equal(get("outgoing").value,"GB1.answer");
 assert.equal(get("output").hidden,false);assert.equal(get("leave").disabled,false);
 await get("copy").fire("click");assert.equal(get("copyInfo").textContent,"Код скопирован.");
 console.log("Coop page DOM double: entry point host/join/answer/copy/ready/direction/cancel PASS");
})().catch(err=>{console.error(err);process.exitCode=1;});
