"""python sheet_rgba.py <out.png> <cols> <hex> files... : RGBA stills over a flat tone"""
import sys;from PIL import Image
o,c,h=sys.argv[1],int(sys.argv[2]),sys.argv[3];I=[Image.open(p).convert('RGBA') for p in sys.argv[4:]];w,H=I[0].size
S=Image.new('RGB',(w*c,H*-(-len(I)//c)),h)
for i,m in enumerate(I): S.paste(m,((i%c)*w,i//c*H),m)
S.save(o)
