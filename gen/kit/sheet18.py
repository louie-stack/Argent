# python sheet18.py <frames dir> <out.jpg> <cols>: stills on the card colour, cropped as the page crops them
from PIL import Image;import glob,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
d,o,c=sys.argv[1],sys.argv[2],int(sys.argv[3]);fs=sorted(glob.glob(d+'/f*.png'));W=1920//c;H=round(W/1.32)
S=Image.new('RGB',(W*c,H*((len(fs)+c-1)//c)))
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGBA');b=Image.new('RGBA',im.size,'#121417');b.alpha_composite(im);w,h=im.size;k=round((h-w/1.32)/2);S.paste(b.convert('RGB').crop((0,k,w,h-k)).resize((W,H),3),(i%c*W,i//c*H))
S.save(o)
