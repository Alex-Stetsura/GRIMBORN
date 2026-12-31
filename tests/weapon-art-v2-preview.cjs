const assert=require("node:assert/strict"),path=require("node:path"),fs=require("node:fs"),vm=require("node:vm");
const {createCanvas}=require("@napi-rs/canvas");
const src=fs.readFileSync(path.resolve(__dirname,"../src/weapon-art-v2.js"),"utf8");
const ctx=vm.createContext({atob,window:{gameSettings:{graphics:"medium"},fflate:require("../scripts/vendor/fflate-0.8.2.umd.js")},document:{createElement:()=>createCanvas(1,1)}});
vm.runInContext(fs.readFileSync(path.resolve(__dirname,"../src/weapon-physical-art.js"),"utf8"),ctx);vm.runInContext(src,ctx);const A=ctx.window.WeaponArtV2;
const weapon=["fire","bolt","blades","multi","spear","poison","ice","gust","dragon","chakram","runeMine","hammer","vortex","boneShield","voidBeam","raven","graveChain","funeralLantern"];
const px=(cv)=>cv.toBuffer("image/png").toString("base64"),sets=new Set();
for(const id of weapon){const n=A.iconAsset(id),e=A.iconAsset(id,true);assert.equal(n.width,id==="funeralLantern"?160:["spear","poison","ice","chakram","runeMine","hammer","boneShield","graveChain","raven","blades"].includes(id)?192:96);assert.equal(e.width,n.width);assert.notEqual(px(n),px(e),id+" icon evolution artwork");sets.add(px(n));sets.add(px(e));}
assert.equal(sets.size,36);
let drakes=new Set();
for(let rank=1;rank<=6;rank++){const evo=rank===6;for(let f=0;f<6;f++)for(const attack of [false,true])drakes.add(px(A.dragonAsset(rank,evo,f,attack)));}
assert(drakes.size>=65,"dragon phases distinct");
const normal=["spear","poison","ice","dragon","raven","chakram","fire","arrow","ashasArc","hex","bat","magic"];
const projectiles=new Set();for(const id of normal){for(const e of [false,true])projectiles.add(px(A.projectileAsset(id,e,2,-1)));}
assert(projectiles.size>=22);
for(let f=0;f<500;f++)A.dragonAsset(f,true,f,true);assert(A.cacheSize<=288);
const board=createCanvas(1320,1040),c=board.getContext("2d");c.fillStyle="#171b1e";c.fillRect(0,0,board.width,board.height);
const title=(label,x,y)=>{c.fillStyle="#d4c3a2";c.font="600 16px Georgia";c.textAlign="left";c.fillText(label,x,y);};
const card=(x,y,w,h)=>{c.fillStyle="#23292b";c.fillRect(x,y,w,h);c.strokeStyle="#454843";c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,h-1);};
const label=(s,x,y)=>{c.fillStyle="#b3aa99";c.font="12px Georgia";c.textAlign="center";c.fillText(s,x,y);};
title("G R I M B O R N   /   A S H   &   I R O N      ·      WEAPON MODELS & EVOLUTIONS",26,28);
weapon.forEach((id,i)=>{let x=22+(i%6)*216,y=42+Math.floor(i/6)*132;card(x,y,202,122);label(id.toUpperCase(),x+101,y+18);for(const [j,e] of [false,true].entries()){const asset=A.iconAsset(id,e);c.drawImage(asset,x+9+j*100,y+19,84,84);label(e?"EVOLUTION":"BASE",x+51+j*100,y+112);}});
title("DRAKE FAMILIAR   /   actual six growth footprints · high-resolution cached silhouette",26,462);
for(let rank=1;rank<=6;rank++){const e=rank===6,x=22+(rank-1)*216,y=476;card(x,y,202,132);for(const [j,f,attack] of [[0,0,false],[1,3,true]]){const im=A.dragonAsset(rank,e,f,attack);c.drawImage(im,x+8+j*99,y+5,84,84);}const size=[12,15,19,24,29,44][rank-1];c.drawImage(A.dragonAsset(rank,e,0,false),x+101-size/2,y+105-size/2,size,size);label(e?"SOUL DEVOURER":"RANK "+rank,x+101,y+125);}
title("LIVE CANVAS   /   attack silhouettes, impacts and locked ground footprints",26,637);
const effectKinds=["spear","poison","ice","fire","lightning","melee","gust","hammer","vortex","boneShield","funeralLantern","graveChain","voidBeam","raven","chakram","runeMine","magic","bat"];
const frameSet=new Set();
effectKinds.forEach((kind,i)=>{const x=22+(i%6)*216,y=650+Math.floor(i/6)*126;card(x,y,202,115);label(kind.toUpperCase(),x+101,y+15);const tmp=createCanvas(200,100),g=tmp.getContext("2d");g.fillStyle="#22272a";g.fillRect(0,0,200,100);let e={kind,angle:.2,evo:i%2===0,stage:"cast",radius:28};if(kind==="funeralLantern"){assert(A.zone(g,48,54,{kind,radius:28,evolution:e.evo,arm:.12,pulses:e.evo?5:4},.2));e.stage="pulse";e.finalLantern=true;assert(A.cue(g,e,147,54,.28));}else{assert(A.cue(g,e,48,54,.56));e.stage="impact";assert(A.cue(g,e,147,54,.56));}frameSet.add(px(tmp));c.drawImage(tmp,x+1,y+15,200,99);});
assert.equal(frameSet.size,effectKinds.length);
fs.writeFileSync(process.env.WEAPON_ART_V2_PREVIEW||"/tmp/grimborn-weapon-art-v2.png",board.toBuffer("image/png"));
console.log("PASS native Canvas:",sets.size,"weapon icons,",drakes.size,"dragon poses,",projectiles.size,"projectile variants,",frameSet.size,"live VFX families; bounded atlas",A.cacheSize);
