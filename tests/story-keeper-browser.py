"""Actual mobile Chromium menu→natural funeral intro→first story conversation.
Run local HTTP server on 18892 in checkout, then this test.
"""
from playwright.sync_api import sync_playwright
import os,json
BASE="http://127.0.0.1:18892/"
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),args=["--no-sandbox"])
 ctx=browser.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,device_scale_factor=1)
 page=ctx.new_page();errors=[];page.on("pageerror",lambda e: errors.append(str(e)))
 sentinel={"gold":452,"custom":99}
 page.add_init_script("localStorage.setItem('cb03',"+json.dumps(json.dumps(sentinel))+");localStorage.setItem('grimborn_test1_qa_save_v1',"+json.dumps(json.dumps(sentinel))+");")
 page.goto(BASE)
 page.locator(".opening-screen").tap();page.locator(".dashboard-start").tap()
 page.wait_for_function("StoryUI.active==='m0-arrival'&&GuardianCinematic.dialogueActive",timeout=12000)
 first=page.evaluate("CampaignStory.scene('m0-arrival').lines[0][1]")
 page.wait_for_function("GuardianCinematic.dialogueDetails.zoom===1.66&&document.getElementById('storyTyped').textContent===CampaignStory.scene('m0-arrival').lines[0][1]")
 assert page.locator(".story-speaker").inner_text().startswith("✧\nИвена") or "Ивена · Хранительница углей" in page.locator(".story-speaker").inner_text()
 assert page.evaluate("StoryPortraits.sprite('keeper').width===176&&StoryKeeperArt.actor(false).width===176&&StoryKeeperArt.actor(true).width===176&&StoryKeeperArt.campReady()")
 assert page.evaluate("StoryKeeperArt.actor(false).toDataURL()!==StoryKeeperArt.actor(true).toDataURL()")
 assert page.evaluate("document.querySelector('[data-speaker-icon=keeper] img').src===StoryKeeperArt.portraitURL()")
 assert page.evaluate("getComputedStyle(document.getElementById('storySceneCanvas')).imageRendering==='auto'")
 assert page.evaluate("getComputedStyle(document.querySelector('[data-speaker-icon=keeper] img')).imageRendering==='auto'")
 before=page.evaluate("JSON.stringify({time,gold,kills,hp:p.hp,save})")
 page.screenshot(path="/tmp/grimveil-ivena-dialogue-mobile.png")
 page.locator(".story-next").tap()
 page.wait_for_function("GuardianCinematic.dialogueDetails.speaker==='hero'&&GuardianCinematic.dialogueDetails.cam===113")
 page.wait_for_function("document.getElementById('storyTyped').textContent===CampaignStory.scene('m0-arrival').lines[1][1]")
 page.screenshot(path="/tmp/grimveil-ivena-hero-reply-mobile.png")
 page.locator(".story-next").tap()
 page.wait_for_function("GuardianCinematic.dialogueDetails.speaker==='keeper'&&GuardianCinematic.dialogueDetails.cam===247")
 page.wait_for_function("document.getElementById('storyTyped').textContent===CampaignStory.scene('m0-arrival').lines[2][1]")
 page.screenshot(path="/tmp/grimveil-ivena-dialogue-third-mobile.png")
 assert page.evaluate("JSON.stringify({time,gold,kills,hp:p.hp,save})")==before
 assert page.evaluate("StoryKeeperArt.stats().entries===3&&StoryKeeperArt.stats().limit===3")
 assert page.evaluate("JSON.parse(localStorage.getItem('cb03')).gold===452&&JSON.parse(localStorage.getItem('grimborn_test1_qa_save_v1')).gold===452")
 page.locator(".story-skip").tap();page.wait_for_function("state==='play'&&StoryUI.active===null")
 assert page.evaluate("save.story.seen['m0-arrival']")
 assert not errors,errors
 print("PASS actual 390x844 menu, natural intro, IVENA realistic 2-pose native raster & matching portrait, camera pan hero/keeper, paused clocks and saves, resume, GRIMBORN/QA storage untouched.")
 browser.close()
