"""End-to-end checks for the standalone file, with desktop and phone viewports."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
work=root/'work'
work.mkdir(exist_ok=True)
with sync_playwright() as engine:
 b=engine.chromium.launch(channel=os.getenv('BROWSER_CHANNEL','msedge'))
 for w,h in [(1440,900),(390,844),(360,720),(320,568),(1024,768),(768,1024),(1280,720)]:
  errors=[]
  ctx=b.new_context(viewport={'width':w,'height':h},has_touch=w<740)
  page=ctx.new_page()
  page.set_default_timeout(4000)
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto((root/'郑航新生通.html').as_uri())
  def shot(name):
   page.screenshot(path=str(work/f'{w}-{name}.png'))
  def hit(a,k=None):
   s='[data-act="'+a+'"]'+('[data-id="'+k+'"]' if k else '')
   for region in ['#ar','#sheet','#chrome','#markers']:
    target=page.locator(region+' '+s+':visible')
    if target.count():target.first.click();return
   raise AssertionError(s)
  def choose(k):
   page.locator('.marker[data-id="'+k+'"]').click()
  def question(q):
   page.locator('#query').fill(q);page.locator('#query').press('Enter')
  def has(text):
   assert text in page.locator('#sheet').inner_text(),(text,page.locator('#sheet').inner_text())
  def check():
   for s in ['.sheet','.dock','.brand','.mode','.topbar','.scroll','.trip','footer','.searchbar','.quick','.heading']:
    if page.locator(s).count():
     ok=page.locator(s).first.evaluate('el=>el.scrollWidth<=el.clientWidth+3')
     if not ok:print('Overflow:',w,s,page.locator('#app').get_attribute('class'))
  shot('home');check()
  marks=page.locator('.marker').all_text_contents()
  assert all(n in marks for n in ['校医院','图书馆','02实验楼']) and '一卡通中心' not in marks,marks
  choose('zhospital');has('校医院门诊能报多少');check();shot('place')
  hit('topic','zmed');has('80%');has('1,800');check();shot('qa')
  page.locator('.refs .qrBtn').first.click();page.locator('dialog img').wait_for();assert page.locator('dialog img').evaluate('el=>el.naturalWidth>100');page.keyboard.press('Escape')
  question('需要哪些材料');has('费用清单');has('校外门诊报销须知')
  hit('route');has('步行路线');check();shot('route')
  hit('origin');hit('category','学习');hit('select','zlib');has('图书馆')
  hit('swap');has('图书馆');hit('ar')
  page.wait_for_timeout(500)
  shot('ar')
  assert '手动切换' in page.locator('#ar').inner_text()
  hit('next');hit('prev');hit('back');hit('home')
  hit('tilt','2d');shot('flat');hit('plus');hit('minus');hit('reset');hit('tilt','3d')
  hit('list');check();shot('list');question('校园卡丢了怎么办');has('挂失')
  question('补办需要什么材料');has('身份证')
  question('怎么充值');has('完美校园');check();hit('home')
  hit('ask');question('从一教到校医院怎么走');has('01教学楼');has('校医院')
  hit('home');shot('zua')
  choose('zlib');hit('topic','zseat');has('郑航图书馆');hit('home')
  hit('list');question('从27号楼到图书馆');has('27号公寓');has('图书馆');hit('home')
  hit('select','zstudent');hit('topic','zaid');has('219');hit('home')
  hit('select','zjw');hit('topic','zmajor');has('两个专业志愿');hit('home')
  hit('schools');hit('school','huel')
  hit('select','student');hit('topic','aid');has('10,000');hit('home')
  hit('select','jw');hit('topic','major');has('第二、第四');hit('home')
  hit('ask');question('<img src=x onerror=alert(1)>天气如何');has('最新通知');assert not page.locator('#sheet img').count()
  hit('home')
  page.mouse.move(w*.36,h*.44);page.mouse.down();page.mouse.move(w*.56,h*.54,steps=6);page.mouse.up()
  hit('reset');check()
  assert not errors,errors
  print(w,h,'passed',len(marks),'markers',flush=True)
  ctx.close()
 b.close()
