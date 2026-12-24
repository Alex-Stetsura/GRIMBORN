"""Run: from checkout serve HTTP 18871, then python tests/mobile-controls-browser.py"""
from playwright.sync_api import sync_playwright
from math import hypot
import os
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 for width,height,mobile in [(390,844,True),(844,390,True),(1024,768,False)]:
  context=browser.new_context(viewport={'width':width,'height':height},is_mobile=mobile,has_touch=mobile)
  page=context.new_page();errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.goto('http://127.0.0.1:18871/');page.wait_for_function('typeof MobileControls!=="undefined"')
  page.evaluate('enterOpening()');page.get_by_role('button',name='Настройки',exact=False).first.click()
  page.locator('#mobileMainSettings').click()
  assert page.locator('#controlEditor').is_visible()
  page.locator('[data-hand=left]').click()
  page.locator('[data-mode=fixed]').click()
  page.locator('[data-select=dash]').click()
  page.locator('#mcSize').fill('98');page.locator('#mcSize').dispatch_event('input')
  preview=page.locator('#mcPreview').bounding_box();button=page.locator('[data-control=joystick]').bounding_box()
  x,y=button['x']+button['width']/2,button['y']+button['height']/2
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(x-15,y-20,steps=6);page.mouse.up()
  assert page.locator('#mcSave').is_visible()
  if mobile:page.screenshot(path=f'/tmp/grimborn-editor-{width}.png')
  page.locator('#mcSave').click()
  cfg=page.evaluate('MobileControls.getConfig()');assert cfg['hand']=='left' and cfg['mode']=='fixed' and cfg['controls']['dash']['size']==98
  page.reload();page.wait_for_function('typeof MobileControls!=="undefined"');assert page.evaluate('MobileControls.getConfig()')==cfg
  page.evaluate('enterOpening();save.morbius=true;start();if(state==="intro")skipRunIntroduction();p.ultimateReady=true;refreshHeroUltimateUI()')
  positions=page.evaluate('MobileControls.apply()')
  b=positions['b'];l=positions['l']
  for i,t in l.items():
   r=t['size']/2; assert r<=t['x']<=b['width']-r and r<=t['y']<=b['height']-r
   for j,u in l.items():
    if i!=j:assert hypot(t['x']-u['x'],t['y']-u['y'])>=r+u['size']/2+7.98
  def center(id):
   t=page.locator('#'+id).bounding_box();return round(t['x']+t['width']/2),round(t['y']+t['height']/2)
  x,y=center('mobileStick');dx,dy=center('dash');ux,uy=center('ultimate')
  if mobile:
   cdp=context.new_cdp_session(page)
   p=lambda x,y,id:{'x':x,'y':y,'id':id,'radiusX':3,'radiusY':3}
   def touch(kind,pts):cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':pts})
   touch('touchStart',[p(x,y,1)]);touch('touchMove',[p(x-24,y-5,1)]);page.wait_for_timeout(80)
   assert page.evaluate('mx<-.1')
   touch('touchStart',[p(x-24,y-5,1),p(dx,dy,2)]);page.wait_for_timeout(50);assert page.evaluate('p.dash>0&&mx<-.1')
   touch('touchEnd',[p(x-24,y-5,1)]);touch('touchStart',[p(x-24,y-5,1),p(ux,uy,3)]);page.wait_for_timeout(50);assert page.evaluate('p.ultimateState!==null&&mx<-.1')
   touch('touchEnd',[]);assert page.evaluate('mx===0&&my===0')
  else:
   page.mouse.move(x,y);page.mouse.down();page.mouse.move(x-25,y-5);assert page.evaluate('mx<-.1');page.mouse.up()
   page.keyboard.down('KeyD');assert page.evaluate('keys.KeyD===true');page.keyboard.up('KeyD')
  page.locator('#pause').click();page.locator('.pause-tabs').get_by_role('button',name='НАСТРОЙКИ').click();page.locator('#mobilePauseSettings').click()
  page.locator('#mcReset').click();page.locator('#mcCancel').click();assert page.evaluate('MobileControls.getConfig()')==cfg
  assert page.evaluate('state')=='pause'
  assert not errors,errors
  print(f'{width}x{height} actual browser entry, settings, preview/drag, reload, touch/keyboard, dash/ult and pause cancel PASS')
  context.close()
 browser.close()
