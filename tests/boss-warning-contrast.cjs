const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const code=fs.readFileSync(require("node:path").join(__dirname,"../src/renderer.js"),"utf8");
const operations=[],draws=[],paths=[],stack=[];let path=[],dash=[];
const c={globalAlpha:1,strokeStyle:"",fillStyle:"",lineWidth:1,
 save(){stack.push([this.globalAlpha,this.strokeStyle,this.fillStyle,this.lineWidth,dash]);},
 restore(){[this.globalAlpha,this.strokeStyle,this.fillStyle,this.lineWidth,dash]=stack.pop();},
 translate(){},scale(){},rotate(){},beginPath(){path=[];},closePath(){path.push(["close"]);},
 arc(...a){path.push(["arc",...a]);},moveTo(...a){path.push(["move",...a]);},lineTo(...a){path.push(["line",...a]);},
 setLineDash(a){dash=[...a];},fill(){draws.push({kind:"fill",alpha:this.globalAlpha,color:this.fillStyle,path:JSON.stringify(path),dash});},
 stroke(){draws.push({kind:"stroke",alpha:this.globalAlpha,color:this.strokeStyle,width:this.lineWidth,path:JSON.stringify(path),dash});},fillRect(){}};
const ctx=vm.createContext({c,Math,X:x=>x,Y:y=>y,clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),anim:0});
vm.runInContext(code.slice(code.indexOf("function dangerColor"),code.indexOf("function drawMorbiusBoss")),ctx);
const zones=[{shape:"disc",x:12,y:18,r:36,t:.2,d:.5},{shape:"strip",x:0,y:0,a:0,len:130,w:15,t:.5,d:.5},{shape:"sector",x:30,y:0,a:0,r:66,w:40,arc:.55,t:.9,d:.5}];
const record=(name,e,alpha,impact)=>{draws.length=0;ctx[name](e,alpha,impact);return draws.slice();};
for(const method of ["bossSpecialShape","vampireSpecialShape"]){
 const e={specialZones:zones,mZones:zones,specialKind:"sigils",specialColor:"#b899ff",warn:1,warnMax:1,mWarn:1,mWarnMax:1};
 const before=JSON.stringify(e);
 const weak=record(method,e,.27,false),strong=record(method,e,.81,false);
 assert.equal(weak.length,9);assert.equal(strong.length,9);
 assert.equal(JSON.stringify(e),before);
 for(let i=0;i<9;i+=3){const [fill,shadow,edge]=weak.slice(i,i+3);
  assert(fill.alpha>=.09&&fill.alpha<=.20);assert.equal(shadow.color,"#171219");
  assert(shadow.width>edge.width&&edge.alpha>=.8&&edge.color===e.specialColor);
  assert.equal(fill.path,edge.path);assert.equal(shadow.path,edge.path);
  assert.deepEqual(edge.dash,[6,3]);assert.equal(edge.path,strong[i+2].path);
 }
 assert.equal(JSON.parse(weak[0].path)[0].join(","),"arc,12,18,36,0,"+Math.PI*2);
 assert.equal(JSON.parse(weak[3].path)[1].join(","),"line,130,15");
 assert.equal(JSON.parse(weak[6].path)[0].join(","),"arc,30,0,66,-0.55,0.55");
 e.specialElapsed=e.mElapsed=1.1;e.warn=e.mWarn=0;
 const late=record(method,e,.85,true);
 assert(!late.some(d=>d.path===weak[0].path||d.path===weak[3].path),"expired shapes gone");
 assert.equal(late[2].color,"#fff0d4");assert.deepEqual(late[2].dash,[]);
 e.specialElapsed=e.mElapsed=.1;
 const pending=record(method,e,.85,true);assert.equal(pending.length,9);assert.deepEqual(pending[2].dash,[3,5]);assert(pending[2].alpha<weak[2].alpha);
}
console.log("PASS actual locked disc/strip/sector shapes; uniform contrast at pulse trough; expired beats disappear, pending remain dashed, active bright solid; no input mutation");
