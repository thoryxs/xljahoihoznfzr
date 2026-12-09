import sys,glob
from PIL import Image,ImageDraw
fs=sys.argv[2:];out=sys.argv[1];ims=[Image.open(f).convert('RGB') for f in fs];w,h=ims[0].size;s=.5;tw,th=int(w*s),int(h*s);cols=3;rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(tw*cols,th*rows))
for i,(im,f) in enumerate(zip(ims,fs)):
  S.paste(im.resize((tw,th)),((i%cols)*tw,(i//cols)*th));ImageDraw.Draw(S).text(((i%cols)*tw+6,(i//cols)*th+6),f.split('_')[-1],fill='yellow')
S.save(out)
