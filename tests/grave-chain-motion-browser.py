"""Actual local Chrome entry, controlled native chain cast; not a physical iPhone test."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
base=os.environ.get("GRIMBORN_CHAIN_URL","http://127.0.0.1:18883/")
out=Path(os.environ.get("GRIMBORN_CHAIN_QA_OUT","/tmp/grimborn-chain-browser"));out.mkdir(parents=True,exist_ok=True)
setup="""(evo)=>{
 main();hero=2;map=0;level=0;start();if(state==="intro")skipRunIntroduction();if(state!=="play")throw Error("actual start failed: "+state);
 gameSettings.graphics="high";gameSettings.particles=false;resetArtDensity();p.crit=0;p.damage=30;p.need=1e9;spawnCD=999;nextBoss=999;p.cool=999;p.dx=1;p.dy=0;mx=0;my=0;keys={};p.graveChain=5;p.graveChainCD=0;if(evo){p.closeOath=3;if(!evolveRunWeapon("graveChain"))throw Error("legal chain evolution failed");}
 const dummy=(x,y)=>({type:0,x:p.x+x,y:p.y+y,hp:500,max:500,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0});enemies=[dummy(48,0),dummy(65,-58),dummy(68,62),dummy(-65,-55),dummy(-83,33),dummy(140,12)];time=5;anim=5;
 window.chainQAAccepted=[];if(!window.chainQAUnsub)window.chainQAUnsub=GameEvents.on("weapon:chainVisual",v=>window.chainQAAccepted.push({origin:v.origin,target:v.target,echo:v.echo}));
 updateWeapons(1/60);
}"""
measure="""()=>{let hooks=0;const old=c.drawImage;c.drawImage=function(...args){if(args.length===5&&args[3]>args[4]*1.5)hooks++;return old.apply(this,args)};
 WeaponVisuals.draw();c.drawImage=old;render();return {hooks,hp:enemies.map(e=>e.hp),zones:weaponZones.map(z=>z.kind),casts:window.chainQAAccepted,canvas:[canvas.width,canvas.height],density:artDensity};
}"""
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),args=["--no-sandbox","--disable-dev-shm-usage"])
 for w,h in [(390,844),(844,390),(1024,768)]:
  context=browser.new_context(viewport={"width":w,"height":h},is_mobile=w!=1024,has_touch=w!=1024,device_scale_factor=1)
  page=context.new_page();errors=[];page.on("pageerror",lambda e: errors.append(str(e)))
  page.add_init_script("window.requestAnimationFrame=(fn)=>{window.__testRAF=fn;return 1}; window.cancelAnimationFrame=()=>{};")
  page.goto(base,wait_until="domcontentloaded");page.wait_for_function('typeof WeaponVisuals!=="undefined"&&typeof WeaponArtV2!=="undefined"')
  assert "GRIMBORN" in page.title()
  opening=page.locator(".opening-screen")
  if opening.count() and opening.first.is_visible():opening.first.click()
  for evo in (False,True):
   page.evaluate(setup,evo);m=page.evaluate(measure)
   initial=m["casts"]
   # Phone-portrait clipping can omit an offscreen hook from render;
   # compare against visible source and actual accepted event count.
   assert len(initial)==(5 if evo else 4) and m["hooks"]==len(initial) and m["density"]>1,m
   assert not any(v["echo"] for v in initial),m
   page.screenshot(path=str(out/f'{w}x{h}-{"evo" if evo else "base"}-hit.png'))
   for _ in range(19):page.evaluate("time+=1/60;anim+=1/60;mx=0;my=-1;updatePlayer(1/60);updateWeapons(1/60)")
   m=page.evaluate(measure);assert m["hooks"]==0 and len(m["casts"])==len(initial),m
   if evo:
    while page.evaluate("weaponZones.some(z=>z.kind==='graveChain')"):page.evaluate("time+=1/60;anim+=1/60;mx=0;my=-1;updatePlayer(1/60);updateWeapons(1/60)")
    m=page.evaluate(measure);echo=[v for v in m["casts"] if v["echo"]]
    assert len(echo)==len(initial) and m["hooks"]==len(echo),m
    assert all(v["origin"]!=initial[0]["origin"] for v in echo),m
    page.screenshot(path=str(out/f'{w}x{h}-evo-echo.png'))
   assert not errors,errors
   print(json.dumps({"viewport":[w,h],"evolved":evo,"casts":len(m["casts"]),"hooks":m["hooks"],"canvas":m["canvas"]},ensure_ascii=False))
  context.close()
 browser.close()
print("PASS actual Chrome entry at three viewports: accepted chain hooks, no stale first web, moved caster and fresh echo, no particles or JS errors.")
