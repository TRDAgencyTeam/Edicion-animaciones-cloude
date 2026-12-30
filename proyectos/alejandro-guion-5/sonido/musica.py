# Música y efectos propios del gancho (sin licencias). python musica.py <carpeta medios/sonidos>
import sys,wave,numpy as np
SR=48000; rng=np.random.default_rng(5); out=sys.argv[1]
T=16.46; N=int(T*SR)
def t(d): return np.arange(int(d*SR))/SR
def lp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(f/fc)**4),len(x))
def bp(x,a,b):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(a/np.maximum(f,1))**6)/(1+(f/b)**6),len(x))
hz=lambda m:440*2**((m-69)/12)
def poner(b,x,s,g=1):
    i=int(s*SR); n=min(len(x),len(b)-i)
    if n>0: b[i:i+n]+=x[:n]*g
def pulso(m,d=.34):          # cuerda grave apagada
    x=t(d); s=sum(np.sin(2*np.pi*hz(m)*k*x)/k**1.2*np.exp(-x*(9+4*k)) for k in range(1,9)); return s*np.minimum(1,x/.004)
def piano(m,d=2.6,v=1):      # fieltro
    x=t(d); f=hz(m); s=sum(np.sin(2*np.pi*f*k*np.sqrt(1+.0004*k*k)*x)*a*np.exp(-x*(1.3+.9*k)) for k,a in enumerate((1,.45,.22,.1,.05),1))
    return v*(s*np.minimum(1,x/.006)+.05*lp(rng.normal(size=len(x)),900)*np.exp(-x*60))
def pad(ms,d,ent=.8,sal=.6):
    x=t(d); s=sum(sum(np.sin(2*np.pi*hz(m)*(1+c)*x*k+p)/k**1.8 for k in(1,2,3)) for m in ms for c,p in((-.0022,0),(.0022,1.7)))
    return s/len(ms)*np.clip(x/ent,0,1)*np.clip((d-x)/sal,0,1)
def tic(v=1):
    x=t(.03); return v*bp(rng.normal(size=len(x)),2500,8000)*np.exp(-x*220)
def bombo(f0=95,f1=48,d=.4,c=9):
    x=t(d); return np.sin(2*np.pi*(f1*x+(f0-f1)*(1-np.exp(-x*28))/28))*np.exp(-x*c)
b=np.zeros(N); neg=60/100
# 1. tensión (0-4,95): Re contra Mi bemol, reloj, subida hasta los $3.000 (4,06)
d=pad((38,45),5.2,.05,.25)+.5*pad((50,51),5.2,2.5,.2); poner(b,d,0,.20)
for i in range(16):
    s=i*neg/2; m=[38,38,39,38,38,41,39,38][i%8]
    if s<4.9: poner(b,pulso(m+12)+.6*pulso(m),s,.30+.012*i); poner(b,tic(),s+neg/4,.10)
x=t(1.7); poner(b,bp(rng.normal(size=len(x)),700,4200)*(x/1.7)**3,4.06-1.7,.16)
poner(b,bombo(120,46,.9,5),4.06,.65)
# 2. la pregunta (4,95-7,65): se queda el reloj, y la nota sube con la pila de billetes
for i in range(6):
    s=4.98+i*neg/2
    if s<6.6: poner(b,tic(),s,.16); poner(b,pulso(50),s,.16)
for i in range(9): poner(b,pulso(50+i,.2)+.4*pulso(62+i,.2),6.62+i*.105,.14+.018*i)
# 3. «No, para la primera casa no»: silencio (7,65-9,30)
# 4. «Yo puedo ayudarte» (9,33): se abre a Fa mayor; el 3 % cae en 12,47
ini=9.33; ac=[(53,57,60,65),(48,55,60,64),(50,57,60,65),(46,53,58,62)]
paso=(12.47-ini)/10  # dos compases justos hasta el 3 %
for i in range(10):
    a=ac[0] if i<5 else ac[1]; poner(b,piano(a[[0,2,1,3,2][i%5]]+12,2.2,.8),ini+i*paso,.21)
poner(b,pad((41,53,57,60),1.75,.4,.3),ini,.17); poner(b,pad((48,55,60,64),1.75,.3,.15),ini+5*paso,.21)
x=t(.9); poner(b,bp(rng.normal(size=len(x)),1500,7000)*(x/.9)**3,12.47-.9,.07)
s0=12.47
for m in(41,53,57,60,65,69): poner(b,piano(m+(12 if m>41 else 0),3,.9),s0+.004*(m%5),.20)
poner(b,pad((41,48,53,57,60),1.95,.03,.12),s0,.27)
for i in range(4): poner(b,bombo(),s0+i*paso*1.5,.42 if i else .6); poner(b,piano([77,72,69,72][i],1.6,.7),s0+(i+.5)*paso*1.5,.15)
# 5. «¿Y los gastos de cierre?» (14,41): corta y queda una nota con el reloj
c=int(14.41*SR); f=int(.10*SR); b[c-f:c]*=np.linspace(1,0,f)**1.5; b[c:]=0
poner(b,pad((38,50),2.05,.5,.25)+.5*pad((51,),2.05,1.3,.2),14.41,.15)
for i in range(6): poner(b,tic(),14.5+i*neg/2,.13)
for i in(0,2,4): poner(b,pulso(50),14.5+i*neg/2,.17)
# silencio de verdad en el «No»
a0,a1=int(7.62*SR),int(9.31*SR); q=int(.05*SR); b[a0-q:a0]*=np.linspace(1,0,q); b[a0:a1]=0
# sala corta, sin ensuciar el silencio
x=t(.9); ir=rng.normal(size=len(x))*np.exp(-x*7); ir=lp(ir,3500); ir/=np.sqrt((ir**2).sum())
L=1<<int(np.ceil(np.log2(N+len(ir)))); r=np.fft.irfft(np.fft.rfft(b,L)*np.fft.rfft(ir,L),L)[:N]
g=np.ones(N); g[a0:a1]=np.concatenate([np.linspace(1,0,int(.25*SR))**2,np.zeros(a1-a0-int(.25*SR))]); b=b+.22*r*g
def guardar(n,x,p=.7):
    x=x/np.abs(x).max()*p; w=wave.open(f"{out}/{n}.wav","w"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype(np.int16).tobytes()); w.close()
guardar("musica",b)
# efectos
x=t(.55); et=sum(np.sin(2*np.pi*f*x)*np.exp(-x*k) for f,k in((2140,16),(3387,22),(5210,30)))*.10
et[int(.09*SR):]+=.6*et[:len(et)-int(.09*SR)]; poner(et,bombo(210,95,.25,18),0,.9); poner(et,bp(rng.normal(size=1500),500,3000)*np.exp(-np.arange(1500)/250),0,.5); guardar("etiqueta",et)
def papel(v): 
    n=int(.035*SR); x=np.arange(n)/SR; return v*bp(rng.normal(size=n),1300,7500)*np.exp(-x*130)*np.minimum(1,x/.001)
def cuenta(n,d,acel):
    r=np.zeros(int((d+.1)*SR))
    for i in range(n): poner(r,papel(.7+.5*rng.random()),d*(i/n)**acel)
    return r
guardar("billetes",cuenta(17,.75,1)); guardar("contar",cuenta(20,.95,.9)); guardar("quitar",cuenta(17,1.0,.75))
n=int(.2*SR); x=np.arange(n)/SR; guardar("tachar",bp(rng.normal(size=n),1800,6500)*np.sin(np.pi*x/.2)**.6*(1+.5*np.sin(2*np.pi*55*x)))
fj=bombo(170,70,.35,14); poner(fj,bp(rng.normal(size=3000),300,2500)*np.exp(-np.arange(3000)/500),0,.6); guardar("fajo",fj)
