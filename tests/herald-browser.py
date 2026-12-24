"""Run local HTTP server on 18897 from checkout; actual Chromium index entry."""
from playwright.sync_api import sync_playwright
from math import hypot
import os
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),args=["--no-sandbox"])
 for w,h,mobile in [(390,844,True),(844,390,True),(1024,768,False)]:
  context=browser.new_context(viewport={"width":w,"height":h},is_mobile=mobile,has_touch=mobile)
  page=context.new_page(); errors=[];page.on("pageerror",lambda e: errors.append(str(e)))
  page.goto("http://127.0.0.1:18897/");page.wait_for_function('typeof HeraldShouts!=="undefined"&&HeraldShouts.bitmapReady()')
  page.evaluate('enterOpening();hero=9;save.morbius=true;start();if(state==="intro")skipRunIntroduction();p.hp=p.max=1e6;p.inv=1e9;p.need=1e9;p.cool=1e9;spawnCD=1e9;nextBoss=1e9;')
  page.wait_for_function("!document.getElementById('heraldControls').classList.contains('hidden')")
  def center(id):
   t=page.locator("#"+id).bounding_box();assert t,(id,w,h);return round(t["x"]+t["width"]/2),round(t["y"]+t["height"]/2)
  positions=[center("herald-"+k) for k in ["terror","rupture","rage"]];assert len(set(positions))==3
  page.evaluate('window.heraldEvents=[];GameEvents.on("herald:release",e=>heraldEvents.push(e.kind));')
  if mobile:
   x,y=center("mobileStick")
   # Default floating joystick start at its nominal center. A second touch
   # activates a shout without releasing the first pointer or its movement.
   cdp=context.new_cdp_session(page)
   p=lambda x,y,id:{"x":x,"y":y,"id":id,"radiusX":3,"radiusY":3}
   def touch(kind,pts):cdp.send("Input.dispatchTouchEvent",{"type":kind,"touchPoints":pts})
   touch("touchStart",[p(x,y,1)]);touch("touchMove",[p(x+26,y-3,1)])
   page.wait_for_timeout(80);assert page.evaluate("mx>.1"),page.evaluate("({mx,my,stick})")
   tx,ty=positions[0];touch("touchStart",[p(x+26,y-3,1),p(tx,ty,2)])
   page.wait_for_timeout(90);assert page.evaluate("mx>.1&&p.heraldShouts?.cast?.kind==='terror'")
   touch("touchEnd",[]);assert page.evaluate("mx===0&&my===0")
  else:
   page.keyboard.down("KeyD");page.keyboard.press("Digit1");assert page.evaluate("keys.KeyD===true&&p.heraldShouts?.cast?.kind==='terror'");page.keyboard.up("KeyD")
  page.wait_for_function("heraldEvents.includes('terror')")
  page.evaluate("time=p.heraldShouts.sharedUntil+.1")
  page.locator("#herald-rupture").tap() if mobile else page.keyboard.press("Digit2")
  page.wait_for_function("heraldEvents.includes('rupture')")
  page.evaluate("time=p.heraldShouts.sharedUntil+.1")
  page.locator("#herald-rage").tap() if mobile else page.keyboard.press("Digit3")
  page.wait_for_function("heraldEvents.includes('rage')")
  page.wait_for_timeout(80)
  if w==390: page.screenshot(path="/tmp/herald-rage-mobile.png")
  page.evaluate("p.ultimateCharge=100;p.ultimateReady=true")
  page.locator("#ultimate").tap() if mobile else page.keyboard.press("KeyQ")
  page.wait_for_function("heraldEvents.includes('apocalypse')")
  assert page.evaluate("heraldEvents.join(',')==='terror,rupture,rage,apocalypse'")
  if w==390:page.wait_for_timeout(200);page.screenshot(path="/tmp/herald-apocalypse-mobile.png")
  page.evaluate("pause()");page.wait_for_function("document.getElementById('heraldControls').classList.contains('hidden')")
  page.evaluate("resume();hero=2;start();if(state==='intro')skipRunIntroduction()");page.wait_for_function("document.getElementById('heraldControls').classList.contains('hidden')")
  assert not errors,errors
  print(f"{w}×{h}: actual index load, true-alpha bitmap, four abilities, simultaneous movement/input, pause and ordinary hero hidden PASS",flush=True)
  context.close()
 browser.close()
