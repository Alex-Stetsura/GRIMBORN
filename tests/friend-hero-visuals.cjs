const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness.replace("createElement:()=>el('new')", "createElement:(tag)=>tag==='canvas'?require('@napi-rs/canvas').createCanvas(80,80):el('new')")+";return load;")(require,__dirname),app=load(root),r=app.run;
r("start();anim=1;");
const all=[];
for(let h=7;h<=9;h++)for(let d=0;d<4;d++){
 const sig=(f,a)=>{const sprite=r(`GraphicsPacks.heroSprite(${h},${d},${f},${a})`);const pixels=sprite.getContext("2d").getImageData(0,0,sprite.width,sprite.height).data;assert(pixels.length===sprite.width*sprite.height*4);assert(pixels.some((v,i)=>i%4===3&&v>0),"nonempty native raster alpha");return Buffer.from(pixels).toString("base64");};
 // Every new key paints a fresh native canvas in this pass.
 const idle=sig(0,-1),walk=[idle,...[1,2,3,4,5].map(f=>sig(f,-1))],attacks=[0,1,2,3].map(a=>sig(0,a));
 assert(walk.every(x=>x.length>100),"live portrait/sprite");
 assert(new Set(walk).size>=4,"walk frames "+[h,d]);
 assert.equal(new Set(attacks).size,4,"attack stages "+[h,d]);
 all.push(idle);
}
assert.equal(new Set(all).size,12,"distinct original faces and four directional views");
r("if(heroes.length===7)heroes.push(['Заклинатель',100,24,80,.5,'#8fc5ee'],['Арахнид',120,23,100,.42,'#e1e4d5'],['Глашатай',130,24,83,.5,'#85bac8']);hero=0;start();");
for(let h=7;h<=9;h++){
 // Isolate live rendering from the independently developed unlock/hero stats patch.
 r(`hero=${h};anim=1;time=1;GameEvents.emit('run:beforeStart');p.dx=1;p.dy=0;p.burst=.17;p.dash=3;GameEvents.emit('player:dash',{hero});`);
 const before=r("JSON.stringify(p)"),s=app.capture(()=>r("render()"));
 assert(s.includes('"drawImage"'));assert.equal(r("JSON.stringify(p)"),before);
 r("p.burst=0;GameEvents.emit('player:shoot',{angle:0});anim+=.05;render()");
}
r("hero=7;start();anim=2;gameSettings.particles=true;gameSettings.graphics='high';p.crit=0;let visible={type:0,x:p.x+50,y:p.y,hp:10000,max:10000,dead:false};enemies=[visible];shoot(visible);");
const drawing1=app.capture(()=>r("Malkar.draw()"));assert(drawing1.includes('lineTo'));
r("shoot(visible);shoot(visible)");const drawing3=app.capture(()=>r("Malkar.draw()"));assert.notEqual(drawing1,drawing3);assert(r("p.sealFx.some(f=>f.knot)"));
r("p.dx=1;p.dy=0;dash()");const echo=app.capture(()=>r("Malkar.draw()"));assert(echo.includes('drawImage'));assert.notEqual(drawing3,echo);
r("for(let i=0;i<6;i++){time+=.04;updatePlayer(.04)};dash()");assert.equal(r("p.echo"),null);const recall=app.capture(()=>r("Malkar.draw()"));assert(recall.includes('lineTo'));assert.notEqual(echo,recall);
r("hero=0;start();anim=2;gameSettings.particles=true;gameSettings.graphics='high'");
const effects=[];
for(const [kind,radius] of [["ashasArc",240],["leinadClaw",98],["chapaEcho",108]]){
 r("anim+=1;WeaponVisuals.draw();");
 const snap=r("JSON.stringify(p)");
 effects.push(app.capture(()=>r(`GameEvents.emit('weapon:cast',{kind:'${kind}',origin:{x:p.x,y:p.y},angle:0,radius:${radius}});WeaponVisuals.draw();`)));
 assert.equal(r("JSON.stringify(p)"),snap);
}
assert.equal(new Set(effects).size,3);
assert(effects[1].includes('"arc",0,0,98,-1.12,1.12'));
assert(effects[2].includes('"ellipse",')&&effects[2].includes(',108,77.75999999999999'));
console.log("PASS T2 friend models: 3×4 cardinal views, walk and attack stages, actual GraphicPacks portraits, distinct dash rendering, Malkar threads and echo recall, exact cone/echo cast shapes, unchanged gameplay state.");
