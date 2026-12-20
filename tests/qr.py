"""Optional verification uses OpenCV. Run from the project root."""
import json,subprocess,cv2
refs=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./miniprogram/shared/sources')))"]))
reader=cv2.QRCodeDetector()
errors=[]
for key,item in refs.items():
 code=reader.detectAndDecode(cv2.imread('miniprogram/qr/'+key+'.png'))[0]
 if code!=item['url']:errors.append(key)
assert not errors,errors
print(len(refs),'QR codes matched exact source URLs')
