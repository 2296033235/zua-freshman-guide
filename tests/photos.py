from pathlib import Path
from playwright.sync_api import sync_playwright
import json, subprocess, os
root=Path(__file__).resolve().parents[1]
work=root/'work'
work.mkdir(exist_ok=True)
data=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./miniprogram/shared/photos')))"],cwd=root))
with sync_playwright() as p:
 b=p.chromium.launch(channel=os.getenv('BROWSER_CHANNEL','msedge'))
 for w,h in [(1440,900),(390,844),(320,568)]:
  context=b.new_context(viewport={'width':w,'height':h},offline=True,has_touch=w<500)
  page=context.new_page()
  page.set_default_timeout(5000)
  errors=[]
  page.on('pageerror',lambda err:errors.append(str(err)))
  page.goto((root/'郑航新生通.html').as_uri())
  def click(selector):page.locator(selector).first.click()
  def shot(n):page.screenshot(path=str(work/f'gallery-{w}-{n}.png'))
  click('.marker[data-id=zlib]')
  page.locator('.photoCover img').evaluate('img=>img.decode()')
  shot('card')
  click('.photoCover')
  page.locator('#gallery img').evaluate('img=>img.decode()')
  shot('open')
  assert '正门' in page.locator('.photoInfo').inner_text()
  click('.photoNext')
  assert '沁湖' in page.locator('.photoInfo').inner_text()
  page.keyboard.press('ArrowRight')
  assert '雪后' in page.locator('.photoInfo').inner_text()
  page.keyboard.press('Escape')
  page.locator('#gallery').wait_for(state='hidden')
  assert page.locator('.sheet.place').is_visible()
  click('[data-act=home]')
  click('.askBtn')
  for q,expected in [('如何办理校园卡？','统一批量办理'),('那去哪里领？','录取通知书'),('丢了怎么补办','本人有效身份证')]:
   page.locator('#query').fill(q);page.locator('#query').press('Enter')
   assert expected in page.locator('.qa.last').inner_text(), page.locator('.qa.last').inner_text()
   if q.startswith('如何'):shot('first')
  click('[data-act=home]')
  click('.marker[data-id=zhospital]');assert '200 米' in page.locator('.fieldNote').inner_text();click('.photoCover')
  assert page.locator('#gallery .photoNext').count()==0
  click('[data-act=closePhoto]')
  click('[data-act=home]')
  click('.marker[data-id=zcard]');click('.photoCover')
  assert page.locator('.photoHint').is_visible()
  click('[data-act=closePhoto]')
  if w==1440:
   # Verify all offline files decode, regardless of campus and viewport.
   for pic in data['photos'].values():
    path=root/'miniprogram'/pic['file'].lstrip('/')
    page.goto(path.as_uri())
    assert page.locator('img').evaluate('img=>img.naturalWidth')>250
  assert not errors,errors
  print(w,'offline gallery, navigation and first-card flow passed')
  context.close()
 b.close()
