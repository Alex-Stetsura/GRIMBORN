"""Local real Chromium. Emulated phone, not physical iPhone/Safari."""
import os, threading, functools, http.server, json, pathlib
from playwright.sync_api import sync_playwright
root=str(pathlib.Path(__file__).resolve().parents[1])
class Silent(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
httpd=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Silent,directory=root)); threading.Thread(target=httpd.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{httpd.server_port}/'
KEY='grimborn_3d_solo_save_v1'
def menu(page):
 page.wait_for_function('typeof SaveTransfer!=="undefined"',timeout=120000)
 page.get_by_role('button',name='Начать игру — открыть главное меню').click()
 page.wait_for_function('state==="menu"&&!CampaignMapLoad.active()',timeout=120000)
def transfer(page):
 page.get_by_role('button',name='Настройки',exact=False).first.click()
 page.get_by_role('button',name='ПЕРЕНЕСТИ / СОХРАНИТЬ ПРОГРЕСС').click()
 assert page.locator('#transferExport').is_visible()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'), args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(390,844),(844,390)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=True,has_touch=True)
  page=ctx.new_page(); errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
  page.goto(url,wait_until='load',timeout=120000)
  assert 'TEST.103' in page.title()
  cdp=ctx.new_cdp_session(page)
  manifest=cdp.send('Page.getAppManifest')
  assert manifest['url'].endswith('/app.webmanifest') and not manifest.get('errors'), manifest
  m=json.loads(manifest['data']);assert m['display']=='standalone' and m['scope']=='./' and m['start_url']=='./'
  assert page.evaluate('''async()=>{const r=await fetch('app.webmanifest');if(!r.ok)return false;const m=await r.json();for(const i of m.icons){const e=new Image();e.src=i.src;await e.decode();if(`${e.width}x${e.height}`!==i.sizes)return false;}const e=new Image();e.src='app/icon-180.png';await e.decode();return e.width===180&&e.height===180;}''')
  assert page.locator('meta[name=apple-mobile-web-app-capable]').get_attribute('content')=='yes'
  menu(page);page.evaluate('save.gold=1234;save.kills=567;save.best=1804;save.campaign.unlocked[1]=true;save.forest=true;save.customField={safe:"QA"};store()')
  transfer(page);code=page.locator('#transferExport').input_value();assert 'GRIMBORN-SOLO-3D' in code
  sample=page.evaluate('JSON.stringify(save)');assert not errors,errors;ctx.close()
  # Independent browsing storage, as with a new phone or Home Screen install.
  ctx=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=True,has_touch=True)
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
  page.goto(url,wait_until='load',timeout=120000);menu(page);assert page.evaluate('save.gold')==0
  original=page.evaluate('JSON.stringify(save)');raw=page.evaluate(f'localStorage.getItem("{KEY}")');transfer(page)
  page.locator('#transferImport').fill(code);page.get_by_role('button',name='ПРОВЕРИТЬ КОД').click()
  assert page.locator('#transferConfirm').is_enabled();assert '1234' in page.locator('#transferNotice').text_content()
  assert page.evaluate(f'localStorage.getItem("{KEY}")')==raw
  page.screenshot(path=f'/tmp/grimborn-transfer-{w}x{h}.png')
  page.locator('#transferConfirm').click();page.wait_for_load_state('load',timeout=120000);page.wait_for_function('state==="lobby"&&typeof SaveTransfer!=="undefined"',timeout=120000)
  assert json.loads(page.evaluate('JSON.stringify(save)'))==json.loads(sample)
  assert page.evaluate(f'JSON.parse(localStorage.getItem("{KEY}_before_import")).session')==original
  menu(page);transfer(page);page.get_by_role('button',name='ПРЕДЫДУЩАЯ ЛОКАЛЬНАЯ КОПИЯ').click();assert page.locator('#transferConfirm').is_enabled()
  page.locator('#transferConfirm').click();page.wait_for_load_state('load',timeout=120000);page.wait_for_function('state==="lobby"&&typeof SaveTransfer!=="undefined"',timeout=120000)
  assert json.loads(page.evaluate('JSON.stringify(save)'))==json.loads(original)
  assert not errors,errors
  print(f'PASS {w}x{h}: real manifest/icons, separate storage, actual UI paste/preview (no write), confirm/reload, exact full profile and undo',flush=True)
  ctx.close()
 browser.close()
httpd.shutdown()
