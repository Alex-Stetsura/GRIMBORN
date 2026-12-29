const fs=require("fs"),path=require("path"),vm=require("vm"),{createCanvas,Image,ImageData,Path2D}=require('@napi-rs/canvas');
const root=path.resolve(process.argv[2]||path.join(__dirname,".."));
const html=fs.readFileSync(path.join(root,"index.html"),"utf8"),tags=new Map(),fetches=[];
const noop=()=>{},el=()=>Object.assign(createCanvas(1,1),{classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},style:{setProperty:noop,removeProperty:noop},querySelector:()=>null,querySelectorAll:()=>[],addEventListener:noop,appendChild:noop,remove:noop,setAttribute:noop,getAttribute:()=>null,dataset:{},click:noop,getBoundingClientRect:()=>({x:0,y:0,width:76,height:76,left:0,top:0,right:76,bottom:76})});
let elements={};const ctx={setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop,innerWidth:402,innerHeight:874,devicePixelRatio:3,requestAnimationFrame:noop,addEventListener:noop,removeEventListener:noop,localStorage:{getItem:()=>null,setItem:noop},sessionStorage:{getItem:()=>null,setItem:noop},location:{search:"",href:"https://test.local/"},navigator:{userAgent:"test",maxTouchPoints:1},matchMedia:()=>({matches:false,addEventListener:noop}),Image,ImageData,Path2D,performance,console,URL,URLSearchParams,atob,btoa,TextDecoder,TextEncoder,assert:require('assert'),document:{getElementById:id=>elements[id]??=el(),createElement:el,documentElement:el(),querySelector:()=>null,querySelectorAll:()=>[],body:el(),addEventListener:noop}};
ctx.window=ctx;ctx.self=ctx;vm.createContext(ctx);
const run=(s,f)=>vm.runInContext(s,ctx,{filename:f});
// Emulate the HTML parser: non-executable motion tags are only metadata.
// The real runtime's loader requests the selected pack; a canvas art test
// must not accidentally start Malkar with an uninitialized player.
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)){
 const attrs=m[1],src=attrs.match(/\bsrc="([^"]+)"/)?.[1];
 if(attrs.includes("application/grimborn-guardian"))continue;
 if(attrs.includes("application/grimborn-motion")){const id=+attrs.match(/data-motion-id="(\d+)"/)[1];tags.set(id,src);continue;}
 if(src){const f=src.split("?")[0];run(fs.readFileSync(path.join(root,f),"utf8"),f);}
 else if(m[2].trim())run(m[2],"inline-index");
}
ctx.document.querySelector=selector=>{const m=selector.match(/data-motion-id="(\d+)"/);return m&&tags.has(+m[1])?{getAttribute:k=>k==="src"?tags.get(+m[1]):null}:null;};
ctx.document.head={appendChild(script){const id=[...tags].find(([,url])=>url===script.src)?.[0];if(id===undefined)throw Error("Unexpected art request "+script.src);fetches.push(id);const f=script.src.split("?")[0];run(fs.readFileSync(path.join(root,f),"utf8"),f);queueMicrotask(()=>script.onload());}};
(async()=>{
 const A=require("node:assert/strict");A.equal(run("HeroMotion.readyHero(0)"),true);A.equal(run("HeroMotion.readyHero(7)"),false);A.equal(run("BossArtV2.readyRegion(0)"),true);A.equal(run("BossArtV2.readyRegion(1)"),false);A.deepEqual(fetches,[]);
 await run("HeroMotion.ensureHero(7)");A.equal(run("HeroMotion.readyHero(7)"),true);A.deepEqual(fetches,[7]);
 run(String.raw`
hero=7;map=0;level=0;start({cinematic:false});assert(state==="play"&&p.max>0&&p.damage>0);
const base49=getRunUpgradeOptions(),evos49=Object.entries(allRunSynergies).map(([id,e])=>["Эволюция: "+e.name,e.description,null,true,{category:"evolution",id}]);
const opts49=base49.concat(evos49);
console.log(base49.length,evos49.length);
for(const o of opts49){
 const card=rankCard(o,0);
 const id=card.match(/data-icon="([^"]+)"/)[1],key=(o[4]?.category==="evolution"?"E":"")+id;
 assert(MenuIcons.icon(key)||ArsenalFX.icon(key),key);
 assert(card.includes("data:image/png")&&!/NaN|undefined|\bnull\b/.test(card.replace(/base64,[^"]+/g,"")),o[0]);
 if(o[4]?.category==="evolution")assert(card.includes("</em>"),o[0]);
}
assert(opts49.length===73);
{
 const panel=$("panel"),before=panel.querySelectorAll,make=document.createElement;
 let animations=0;
 const mock=()=>({style:{},appendChild(){},animate(){animations++;return {}},classList:{contains:()=>true},querySelector:()=>({getBoundingClientRect:()=>({left:25,top:40,width:54,height:54})})});
 document.createElement=mock;panel.querySelectorAll=()=>[mock()];document.body.appendChild=()=>{};
 window.getComputedStyle=()=>({getPropertyValue:()=>"255,200,100"});
 rankFlash(0);assert.strictEqual(animations,17);
 const oldMotion=window.matchMedia;
 window.matchMedia=()=>({matches:true});rankFlash(0);assert.strictEqual(animations,17);
 window.matchMedia=oldMotion;panel.querySelectorAll=before;document.createElement=make;
}
p.shop={dice:1,used:{}};upgrade();assert($("panel").innerHTML.includes("Кости судьбы"));assert(RunShop.reroll());assert(!RunShop.reroll());selectSkill(0);assert(state==="play");
for(let j=0;j<20;j++){
 upgrade();assert($("panel").innerHTML.includes("rank-line"));selectSkill(j%3);assert(state==="play");
}
`,"rankchecks");A.deepEqual(fetches,[7]);console.log("PASS 73 upgrades + 20 selections, actual lazy Malkar pack only");
})().catch(e=>{console.error(e);process.exitCode=1;});
