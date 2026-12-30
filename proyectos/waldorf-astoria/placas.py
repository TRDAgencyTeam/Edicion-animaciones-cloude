import sys,json,numpy as np
from PIL import Image,ImageDraw,ImageFilter
P=sys.argv[1]
B={"c1":[(46,0),(312,0),(328,94),(118,88),(106,92),(92,204),(56,152),(44,120)],
"c2":[(106,90),(118,88),(328,94),(351,241),(133,230),(92,234)],
"c3":[(90,235),(133,230),(349,243),(376,389),(172,384),(138,564),(113,566),(98,400)],
"c4":[(172,384),(406,392),(443,582),(193,572),(142,650),(135,564)],
"c5":[(193,572),(443,582),(469,758),(400,768),(350,773),(208,783),(190,895),(166,895),(160,865),(142,650)]}
B={k:[(x+480,y) for x,y in v] for k,v in B.items()}
json.dump(B,open(P+"/bloques.json","w"))
H=1000
for n in "AB":
    im=Image.open(f"p{n}.png").convert("RGB").crop((0,0,1080,H)); a=np.asarray(im).astype(float)
    m=Image.new("L",im.size,0); d=ImageDraw.Draw(m)
    for v in B.values(): d.polygon(v,fill=255)
    yy,xx=np.mgrid[0:H,0:1080]; X,Y=xx/1080,yy/H
    zona=((xx<470)&(xx>200))|((xx>905)&(yy<560))
    cielo=zona&(a[...,2]>a[...,0]+50)&(a[...,2]>150)
    F=np.stack([np.ones_like(X),X,Y,X*Y,X*X,Y*Y],-1)
    s=np.zeros_like(a)
    for c in range(3):
        k,*_=np.linalg.lstsq(F[cielo][::7],a[...,c][cielo][::7],rcond=None); s[...,c]=F@k
    s+=np.random.default_rng(1).normal(0,1.2,s.shape)
    alfa=m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5))
    o=Image.fromarray(s.clip(0,255).astype("uint8")); o.putalpha(alfa); o.save(f"{P}/medios/cielo{n}.png")
    for k,v in B.items():
        q=Image.new("L",(im.width*2,H*2),0); ImageDraw.Draw(q).polygon([(x*2,y*2) for x,y in v],fill=255)
        c=im.copy(); c.putalpha(q.resize(im.size,Image.LANCZOS)); c.save(f"{P}/medios/{k}{n}.png")
