"""Actual local Chrome entry, controlled native hammer attacks (not physical iPhone)."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
base=os.environ.get("GRIMBORN_HAMMER_URL","http://127.0.0.1:18883/")
out=Path(os.environ.get("GRIMBORN_HAMMER_QA_OUT","/tmp/grimborn-hammer-browser"))
out.mkdir(parents=True,exist_ok=True)
setup="""(evo)=>{
 main();hero=2;map=0;level=0;start();if(state==="intro")skipRunIntroduction();
 if(state!=="play")throw Error("actual start failed: "+state);
 gameSettings.graphics="high";gameSettings.particles=false;resetArtDensity();
 p.crit=0;p.damage=30;p.need=1e9;spawnCD=999;nextBoss=999;p.cool=999;p.dx=1;p.dy=0;mx=0;my=0;keys={};p.hammer=5;p.hammerCD=0;
 if(evo){p.giantRank=3;if(!evolveRunWeapon("hammer"))throw Error("legal hammer evolution failed");}
 const dummy=(x,y)=>({type:0,x:p.x+x,y:p.y+y,hp:500,max:500,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0});
 enemies=[dummy(48,0),dummy(86,-42),dummy(86,45),dummy(145,20)];time=5;anim=5;
 updateWeapons(1/60);
}"""
measure="""()=>{let images=0,ellipses=[];const old=c.drawImage,el=c.ellipse;c.drawImage=function(...args){images++;return old.apply(this,args)};c.ellipse=function(...args){ellipses.push(args.slice(2,4));return el.apply(this,args)};
 drawRunWeaponZones();const pending=images;images=0;const pe=ellipses.slice();ellipses=[];WeaponVisuals.drawHammer();const impact=images;const ie=ellipses.slice();c.drawImage=old;c.ellipse=el;render();
 return {pending,impact,pe,ie,hp:enemies.map(e=>e.hp),zones:weaponZones.map(z=>({kind:z.kind,radius:z.radius,arm:z.arm})),canvas:[canvas.width,canvas.height],density:artDensity};
}"""
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),args=["--no-sandbox","--disable-dev-shm-usage"])
 for w,h in [(390,844),(844,390),(1024,768)]:
  context=browser.new_context(viewport={"width":w,"height":h},is_mobile=w!=1024,has_touch=w!=1024,device_scale_factor=1)
  page=context.new_page();errors=[]
  page.on("pageerror",lambda e: errors.append(str(e)))
  page.add_init_script("window.requestAnimationFrame=(fn)=>{window.__testRAF=fn;return 1}; window.cancelAnimationFrame=()=>{};")
  page.goto(base,wait_until="domcontentloaded")
  page.wait_for_function('typeof WeaponVisuals!=="undefined"&&typeof WeaponArtV2!=="undefined"')
  assert "GRIMBORN" in page.title()
  # The real opening UI exists and is interacted with where present.
  opening=page.locator(".opening-screen")
  if opening.count() and opening.first.is_visible():opening.first.click()
  for evo in (False,True):
   page.evaluate(setup,evo);m=page.evaluate(measure)
   assert m["pending"]==1 and m["impact"]==0 and m["density"]>1,m
   radius=m["zones"][0]["radius"]
   assert any(abs(rx-radius)<1e-6 and abs(ry-radius*.72)<1e-6 for rx,ry in m["pe"]),m
   at=0
   while page.evaluate('enemies[0].hp===enemies[0].max'):
    page.evaluate("time+=1/60;anim+=1/60;updateWeapons(1/60)");at+=1
    assert at<35
   m=page.evaluate(measure)
   assert m["pending"]==0 and m["impact"]==1,m
   assert any(abs(rx-radius)<1e-6 and abs(ry-radius*.72)<1e-6 for rx,ry in m["ie"]),m
   page.screenshot(path=str(out/f'{w}x{h}-{"evo" if evo else "base"}-impact.png'))
   if evo:
    assert m["zones"] and m["zones"][0]["kind"]=="hammerShock",m
    before=m["hp"][0];radius2=radius*1.35
    while page.evaluate("weaponZones.some(z=>z.kind==='hammerShock')"):page.evaluate("time+=1/60;anim+=1/60;updateWeapons(1/60)")
    m=page.evaluate(measure)
    assert m["hp"][0]<before and m["pending"]==0 and m["impact"]==0,m
    assert any(abs(rx-radius2)<1e-6 and abs(ry-radius2*.72)<1e-6 for rx,ry in m["ie"]),m
    page.screenshot(path=str(out/f'{w}x{h}-evo-shock.png'))
   assert not errors,errors
   print(json.dumps({"viewport":[w,h],"evolved":evo,"first_hit_step":at,"final":m},ensure_ascii=False))
  context.close()
 browser.close()
print("PASS actual Chrome game entry × 3 viewports; base/evolved single hammer contact, exact radius, no particles, no second fall or JS errors.")
