const A=require("node:assert/strict"),fs=require("fs"),path=require("path");
const candidate=path.resolve(process.argv[2]||path.join(__dirname,"..")), baseline=path.resolve(process.argv[3]||candidate);
const harness=fs.readFileSync(path.join(baseline,"tests","regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,path.join(baseline,"tests"));
const rows=[];
function probe(root,viewport,location,coop=false,tier=0,quality="high"){
 const a=load(root,viewport),r=a.run;
 r(`main();hero=3;map=0;level=${tier};save.morbiusHero=true;openHeroBuilds();selectHeroBuild("nightflock");main();start();p.crit=0;p.cool=0;spawnCD=9999;nextBoss=9999;enemies=[];clearProjectiles();gameSettings.graphics="${quality}";resetArtDensity();`);
 A.equal(r("HeroBuilds.active().id"),"nightflock");
 if(coop) r("window.CampaignCoop={active:true}"); // bypass is the existing co-op aim contract; no transport/connection test.
 r(`var primary=null,second=null,alternate=null;
 function testEnemy(x,y){return {x,y,hp:5000,max:5000,type:0,dead:false,big:false,damage:0,speed:0,bladeCD:0}}
 function clearTest(e){return !LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0)&&!LocationGeometry.projectileBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,1);}
 const reveal=${JSON.stringify(location==="visible")};
 for(const sign of [-1,1]) for(const axis of ["x","y"]){
  const n=axis==="x"?(W/2+(reveal?-12:18)):(H/2+(reveal?-12:30))/.72;
  const e=testEnemy(p.x+(axis==="x"?sign*n:0),p.y+(axis==="y"?sign*n:0));
  if(!second&&dist(p,e)<220&&visibleCombatBody(e)===reveal&&clearTest(e))second=e;
 }
 if(second)for(const angle of [0,.5,1,1.5,2,2.5,3,3.5,4,4.5,5,5.5]){
  const e=testEnemy(p.x+Math.cos(angle)*55,p.y+Math.sin(angle)*55);
  if(clearTest(e)&&Math.abs(Math.cos(angle-aimAngle(second)))<.5){primary=e;break;}
 }
 if(second&&${JSON.stringify(location==="mixed")})for(const angle of [0,.5,1,1.5,2,2.5,3,3.5,4,4.5,5,5.5]){
  const n=Math.min(219,dist(p,second)+24),e=testEnemy(p.x+Math.cos(angle)*n,p.y+Math.sin(angle)*n);
  if(clearTest(e)&&visibleCombatBody(e)&&Math.abs(Math.cos(angle-aimAngle(second)))<.5&&Math.cos(angle-aimAngle(primary))<.8){alternate=e;break;}
 }
 if(primary&&second){enemies=[primary,second,...(alternate?[alternate]:[])];shoot(primary);shoot(primary);var shotsBefore=shots.length,extra=shots.at(-1),extraToward=shotsBefore===3&&Math.abs(Math.atan2(extra.vy,extra.vx)-aimAngle(second))<1e-8,extraAlternate=shotsBefore===3&&!!alternate&&Math.abs(Math.atan2(extra.vy,extra.vx)-aimAngle(alternate))<1e-8;for(let i=0;i<60;i++)updatePlayerShots(.02);}`);
 A(r("!!primary&&!!second"),"seeded open geometry supports edge pair "+viewport+" "+location);
 A.equal(r("visibleCombatBody(second)"),location==="visible");
 if(location==="mixed")A(r("!!alternate&&dist(p,alternate)>dist(p,second)&&visibleCombatBody(alternate)"),"farther visible candidate");
 return JSON.parse(r("JSON.stringify({shots:shotsBefore,extraToward,extraAlternate,primaryHp:primary.hp,secondHp:second.hp,alternateHp:alternate?.hp??null,range:p.range,viewport:[W,H]})"));
}
function pair(view,location,coop,tier,quality){
 const before=probe(baseline,view,location,coop,tier,quality),after=probe(candidate,view,location,coop,tier,quality);
 rows.push({view,location,coop,tier,quality,before,after});
 A.equal(before.shots,3);A(before.extraToward);A(before.secondHp<5000);
 if(location==="visible"||coop)A.deepEqual(before,after,"visible or co-op target damage parity");
 else if(location==="mixed"){A.equal(after.shots,3);A(!after.extraToward&&after.extraAlternate);A.equal(after.secondHp,5000);A.equal(after.alternateHp,before.secondHp,"same extra damage goes to valid candidate");}
 else{A.equal(after.shots,2,"new independently aimed bat must not target a hidden body");A(!after.extraToward);A.equal(after.secondHp,5000,"no hidden intentional hit");}
 A.equal(before.primaryHp,after.primaryHp);
}
for(const screen of [[320,568],[390,844],[844,390]]){
 for(const tier of [0,1,2])for(const location of ["hidden","visible"])pair(screen,location,false,tier,"high");
}
pair([390,844],"hidden",false,0,"low");
pair([390,844],"mixed",false,0,"high");
pair([390,844],"hidden",true,0,"high");
pair([844,390],"hidden",true,2,"high");
console.log(JSON.stringify({pairs:rows.length,rows},null,2));
