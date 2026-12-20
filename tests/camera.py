"""Simulates the browser's camera acceptance, denial and slow response. No hardware used."""
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as engine:
 b=engine.chromium.launch(channel='msedge')
 for mode in ['accept','deny','slow']:
  page=b.new_page(viewport={'width':390,'height':844})
  page.add_init_script("""window.track=null;window.mode='%s';
  Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async constraints=>{
    if(constraints.audio!==false)throw new Error('unexpected audio')
    if(window.mode==='deny')throw new Error('denied')
    const canvas=document.createElement('canvas');canvas.width=360;canvas.height=640
    canvas.getContext('2d').fillRect(1,1,4,4)
    const stream=canvas.captureStream(10);window.track=stream.getTracks()[0]
    if(window.mode==='slow')await new Promise(r=>window.resumeFeed=r)
    return stream
  }}})""" % mode)
  page.goto((Path(__file__).resolve().parents[1]/'郑航新生通.html').as_uri())
  page.locator('.marker[data-id=zlib]').click()
  page.locator('[data-act=route]').click()
  page.locator('[data-act=ar]').click()
  if mode=='accept':
   assert page.evaluate("document.querySelector('video').srcObject.active")
   assert page.evaluate("window.track.readyState==='live'")
  if mode=='deny':assert '未开启相机' in page.locator('#cameraStatus').inner_text()
  page.locator('#ar [data-act=back]').click()
  if mode=='slow':page.evaluate('window.resumeFeed()')
  if mode!='deny':page.wait_for_function("window.track.readyState==='ended'",timeout=2000)
  assert not page.locator('#ar video').count()
  print(mode,'passed')
  page.close()
 b.close()
