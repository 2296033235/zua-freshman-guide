"""Read-only source review. No logins, calls, schedules or changes to published answers."""
from pathlib import Path
import asyncio, json, datetime, re, subprocess, os, unicodedata
from urllib.parse import urlsplit
from playwright.async_api import async_playwright
import pymupdf

ROOT=Path(__file__).resolve().parents[1]
sources=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./miniprogram/shared/sources')))"],cwd=ROOT))
# Anchor signals are intentionally separate from contact and hours records.
signals={
 'zloop':['2.13公里','中心广场','西苑餐厅'],'zpath':['01A','01B','北门'],
 'zcard':['批量办卡','通知书','领卡','02A','自助补卡机'],
 'ztime':['7:00——22:30','节假日','61916810'],
 'zhealth':['61912730','61912739','61912732','24小时'],
 'zdept':['61912500','326'], 'zaid':['61912586','219'], 'zhelp':['61912718','104'],
 'zmap':['61911999','南大门西侧200米','61912730','61912739','61912732','6:00开门','23:00关','06:00-22:30','7:00-22:00','8:00-12:00','14:30-17:00','309室'],
 'zguide':['完美校园','挂失','104'],'zentry':['2026级本科生入学手册'],
 'zbills':['115室','周四'],'zmed':['1800元','900元','65%'],
 'zlib':['座位预约'],'zborrow':['借阅','一周'],'zmajor':['转专业','两个专业志愿'],
 'time':['7:00-22:30','7:00-22:00'], 'clinic':['86159120'], 'card':['86170001','9:30-12:00','14:30-17:00'],
 'help':['86175656'],'seat':['座位预约'],'borrow':['借阅规则']
}
def norm(text):
 return re.sub(r'[\s\-—–~至]+','',unicodedata.normalize('NFKC',text))
async def fetch(b,key):
 src=sources[key]
 dest=src['url']
 page=await b.new_page()
 try:
  if urlsplit(dest).path.endswith('.pdf'):
   r=await page.request.get(dest,timeout=30000)
   payload=await r.body()
   with pymupdf.open(stream=payload,filetype='pdf') as doc:
    contents=' '.join(p.get_text() for p in doc)
   title='PDF'
  else:
   r=await page.goto(dest,wait_until='domcontentloaded',timeout=25000)
   if urlsplit(dest).hostname.startswith('lib.'):
    for _ in range(12):
     t=await page.locator('body').inner_text(timeout=3000)
     if len(t)>150 and all(norm(x) in norm(t) for x in signals.get(key,[])):break
     await page.wait_for_timeout(1000)
   contents=await page.locator('body').inner_text(timeout=5000)
   title=await page.title()
  missing=[x for x in signals.get(key,[]) if norm(x) not in norm(contents)]
  if r.status!=200 or len(contents.strip())<10 or any(e in title for e in ['404','网站防火墙','访问出错','Bad Gateway','无法访问']): missing.append('访问异常')
  if urlsplit(r.url).hostname!=urlsplit(dest).hostname:missing.append('跳转到其他站点')
  return dict(id=key,status=r.status,review=missing,matched=signals.get(key,[]),title=title[:62],url=dest)
 except Exception as e:
  return dict(id=key,status=0,review=[str(e)[:96]],matched=[],url=dest)
 finally:await page.close()

async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(channel=os.getenv('BROWSER_CHANNEL','msedge'))
  results=[]
  keys=list(sources)
  for i in range(0,len(keys),4):
   group=await asyncio.gather(*(fetch(b,k) for k in keys[i:i+4]))
   for item in group:
    if item['review']:item=await fetch(b,item['id'])
    print(item['id'],item['status'],item['review'],flush=True)
    results.append(item)
  await b.close()
 date=str(datetime.date.today())
 lines=['# 校园服务来源检查','',date+' 公开网页和 PDF 检查，共 '+str(len(results))+' 个链接。','',
   '仅检查页面响应和列出的关键字，不能证明电话接通、原文仍生效或当前窗口开放。迎新手册内的图片、冲突信息及最新临时通知需要人工核对。','',
   '| 官方页面 | 响应 | 结果 |','| --- | --- | --- |']
 for row in results:
  notes='需复核 '+'、'.join(row['review']) if row['review'] else '匹配 '+'、'.join(row['matched']) if row['matched'] else '可打开，内容待人工复核'
  lines.append('| [{}]({}) | {} | {} |'.format(sources[row['id']]['label'],row['url'],row['status'] or '异常',notes.replace('|','/').replace('\n',' ')))
 out=ROOT/'来源检查.md'
 out.write_text('\n'.join(lines)+'\n',encoding='utf8')
 if any(x['review'] for x in results):raise SystemExit(1)

if __name__=='__main__':asyncio.run(main())
