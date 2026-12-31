from PIL import Image
import os,sys; O="C:/Users/Graph/Desktop/litvm tesseract stuff/Argent/gen/out/tok20/"; o=Image.new('RGB',(2100,560),(32,38,46))
for i,k in enumerate(['ltc','zkltc','arg','vearg','litvm']):
    if os.path.exists(O+k+'.png'): m=Image.open(O+k+'.png').resize((420,420),Image.LANCZOS); o.paste(m,(i*420,0),m); s=m.resize((110,110),Image.LANCZOS); o.paste(s,(i*420+155,435),s)
o.save(O+'sheet.png')
