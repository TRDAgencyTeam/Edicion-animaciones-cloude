import numpy as np,sys,colorsys
from PIL import Image
def rampa(x,a,b,c,d): return np.clip(np.minimum((x-a)/(b-a),(d-x)/(d-c)),0,1)
def grade(c,tono=((0,0),(.12,.075),(.25,.18),(.5,.405),(.75,.665),(.9,.82),(1,.93)),piel=(.90,1.16,.25),sat=.84):
    Y=c@np.array([.2126,.7152,.0722]); xs,ys=zip(*tono)
    # curva suave
    from numpy import interp
    g=np.linspace(0,1,257); cv=interp(g,xs,ys); k=np.ones(25)/25; pad=np.pad(cv,12,mode='reflect',reflect_type='odd'); cv=np.convolve(pad,k,'valid')
    Y2=interp(Y,g,cv); lum=c*(Y2/np.maximum(Y,1e-4))[...,None]; can=interp(c,g,cv); o=.5*lum+.5*can
    mx=o.max(-1); mn=o.min(-1); d=mx-mn+1e-6
    h=np.where(mx==o[...,0],((o[...,1]-o[...,2])/d)%6,np.where(mx==o[...,1],(o[...,2]-o[...,0])/d+2,(o[...,0]-o[...,1])/d+4))*60
    h=np.where(h>180,h-360,h); s=d/np.maximum(mx,1e-3)
    w=rampa(h,-20,0,36,52)*np.clip((s-.13)/.17,0,1)*np.clip((mx-.12)/.2,0,1)
    w=w*w*(3-2*w)
    kY,kS,kH=piel; Yo=(o@np.array([.2126,.7152,.0722]))[...,None]
    sk=Yo+(o-Yo)*kS
    # matiz hacia 22 grados: se mueve el verde
    M=sk.max(-1); m=sk.min(-1); obj=m+(M-m)*(22/60); sk[...,1]+= (obj-sk[...,1])*kH
    sk*=kY
    o=o+(sk-o)*w[...,None]
    Yf=(o@np.array([.2126,.7152,.0722]))[...,None]; o=Yf+(o-Yf)*sat  # menos saturado en todo
    return np.clip(o,0,1)
if __name__=='__main__':
    n=33; a=np.linspace(0,1,n); B,G,R=np.meshgrid(a,a,a,indexing='ij'); t=grade(np.stack([R,G,B],-1).reshape(-1,3))
    open(sys.argv[1],'w').write(f'LUT_3D_SIZE {n}\n'+'\n'.join('%.5f %.5f %.5f'%tuple(x) for x in t)+'\n')
