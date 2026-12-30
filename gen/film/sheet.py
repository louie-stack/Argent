# python sheet.py <dir of s*.png> <out.jpg> [cols]
from PIL import Image;import glob,sys
f=sorted(glob.glob(sys.argv[1]+'/s*.png'));c=int(sys.argv[3]) if len(sys.argv)>3 else 4;W=1920//c;H=W*9//16
S=Image.new('RGB',(W*c,H*((len(f)+c-1)//c)))
for i,x in enumerate(f): S.paste(Image.open(x).convert('RGB').resize((W,H),3),(i%c*W,i//c*H))
S.save(sys.argv[2])
