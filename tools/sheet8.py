import sys,glob
from PIL import Image
d,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);fs=sorted(glob.glob(d+'/*.png'));ims=[Image.open(f).convert('RGB') for f in fs];h=int(w*ims[0].height/ims[0].width)
s=Image.new('RGB',((w+6)*c,(h+6)*-(-len(ims)//c)),(200,0,80))
for i,m in enumerate(ims): s.paste(m.resize((w,h),Image.LANCZOS),(i%c*(w+6),i//c*(h+6)))
s.save(d+'.png')
