import sys,glob
from PIL import Image
d=sys.argv[1]; fs=sorted(glob.glob(d+'/s*.png')); start=int(sys.argv[2]) if len(sys.argv)>2 else 0; n=int(sys.argv[3]) if len(sys.argv)>3 else 6
fs=fs[start:start+n]; ims=[Image.open(f) for f in fs]; w,h=ims[0].size; sc=0.5
cols=2; rows=(len(ims)+1)//2
S=Image.new('RGB',(int(w*sc)*cols,int(h*sc)*rows),(30,30,30))
for i,im in enumerate(ims): S.paste(im.resize((int(w*sc),int(h*sc))),((i%cols)*int(w*sc),(i//cols)*int(h*sc)))
S.save(d+f'/sheet_{start}.jpg',quality=85)
