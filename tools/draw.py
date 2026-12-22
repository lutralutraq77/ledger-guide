import json,sys
from PIL import Image,ImageDraw
R=json.load(open('shots/marks.json'))
for n,r in R.items():
    ms=r["marks"]
    if len(sys.argv)>1 and n not in sys.argv[1].split(','): continue
    im=Image.open(f'shots/{n}.png').convert('RGB');W,H=im.size;d=ImageDraw.Draw(im)
    for i,m in enumerate(ms):
        x,y,w,h=[m[k]/100*(W if k in'xw' else H) for k in 'xywh']
        d.rectangle([x,y,x+w,y+h],outline=(255,149,0),width=4);d.ellipse([x-20,y-20,x+20,y+20],fill=(255,149,0));d.text((x-6,y-10),str(i+1),fill=(255,255,255))
    im.resize((W//2,H//2)).save(f'shots/chk-{n}.png')
