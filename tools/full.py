"""python tools/full.py <w> <h> <out.png> [dpr]: the whole page as a set of screens at that size, stacked in pairs"""
import subprocess,sys,os,glob
from PIL import Image
w,h,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; stops=sys.argv[4].split('|'); d=out+'_d'
def go(k):
    return subprocess.Popen(['node','tools/r10.js',f'{d}/{k}',str(w),str(h),','.join(stops[k::2])],env={**os.environ,'WAIT':'1100'},stdout=subprocess.PIPE,text=True)
ps=[go(0),go(1)]; [print(p.communicate()[0].strip()) for p in ps]
f=[f'{d}/{i%2}/s{i//2:02d}.png' for i in range(len(stops))]; per=int(sys.argv[5]) if len(sys.argv)>5 else 2
for n in range(0,len(f),per):
    g=f[n:n+per]; im=[Image.open(x).convert('RGB') for x in g]; horiz=w<900
    o=Image.new('RGB',((im[0].width+8)*per if horiz else im[0].width, im[0].height if horiz else (im[0].height+8)*len(g)),(255,0,255))
    for i,x in enumerate(im): o.paste(x,(i*(x.width+8),0) if horiz else (0,i*(x.height+8)))
    o.save(f'{out}_{n//per}.png')
