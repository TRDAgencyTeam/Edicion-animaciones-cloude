# La música del resto (16,46-54,6), pegada al gancho aprobado. python musica2.py <musica-gancho.wav> <salida.wav>
import sys,wave,os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"musica.py")).read().split("b=np.zeros(N)")[0].replace("out=sys.argv[1]","out=''")
exec(src); rng=np.random.default_rng(11)
w=wave.open(sys.argv[1]); g=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
T=54.6; N=int(T*SR); b=np.zeros(N)
def caja(v=1):   # palmada suave
    x=t(.16); return v*bp(rng.normal(size=len(x)),900,5200)*np.exp(-x*34)
def bajo(m,d=.5): x=t(d); f=hz(m); return (np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x))*np.minimum(1,x/.006)*np.exp(-x*4.5)
FA,SIB,REM,DO=(41,53,57,60,65),(46,53,58,62,65),(50,53,57,62,65),(48,55,60,64,67)
def tramo(ini,fin,ac,paso,compas,ritmo=0,cuerdas=.13,pia=.13,vel=1):
    n=0; s=ini
    while s<fin-.05:
        a=ac[(n//(compas*2))%len(ac)]; d=min(compas*paso,fin-s)
        if n%(compas*2)==0: poner(b,pad(a[1:4],d+.12,.12,.2),s,cuerdas)
        poner(b,pulso(a[1+[0,2,1,3,2,1,3,2][n%8]%4],.26),s,.12*vel*(1 if n%2==0 else .75))
        if pia and n%4 in(0,3): poner(b,piano(a[[2,4,3,1][n//2%4]]+12,1.6,.8),s,pia)
        if ritmo and n%2==0:
            poner(b,bombo(),s,.42*ritmo) if n%4==0 or ritmo>1 else None
            if n%4==2: poner(b,caja(),s,.13*ritmo)
        if ritmo and n%2==0: poner(b,bajo(a[0]),s,.20*ritmo)
        if ritmo: poner(b,tic(),s+paso/4,.05)
        n+=1; s=ini+n*paso/2
# «Pues mira…»: se abre, ligera; con la constructora entra algo de ritmo
tramo(16.62,19.02,[FA],.6,4,0,.12,.10); tramo(19.02,22.62,[SIB,DO],.6,3,.7,.14,.12)
# Mauricio: es la buena noticia
tramo(22.62,29.82,[FA,DO,SIB],.6,4,1,.17,.17)
# «Y nada de eso sale de tu bolsillo»: solo piano, y se corta
poner(b,pad((41,53,57,60,65),1.8,.03,.35),29.82,.24)
for i,m in enumerate((65,69,72,77)): poner(b,piano(m,2,.9),29.82+i*.36,.2)
# «¿Y cuál me conviene?»: pregunta en seco, una nota y el reloj
poner(b,pad((38,50),1.4,.2,.2),31.68,.12)
for i in range(4): poner(b,tic(),31.72+i*.3,.12)
# «Ahí está la clave»: sobria, en menor; con los dos años entra el pulso
tramo(33.13,37.63,[REM,SIB],.6,4,0,.15,0,1.25); tramo(37.63,40.03,[FA],.6,4,.8,.15,.08,1.2); tramo(40.03,42.33,[SIB,DO],.575,2,.8,.17,.12,1.1)
for m in(41,53,57,60,65,72): poner(b,piano(m,1.4,.9),42.33,.16)
poner(b,pad((41,53,57,60),.72,.03,.15),42.33,.2)
# la llamada: firme, hasta el logo
k=(53.05-42.99)/17
tramo(42.99,53.05,[FA,REM,SIB,DO],k,4,1.15,.17,.17,1.15)
x=t(1.5); poner(b,bp(rng.normal(size=len(x)),900,6000)*(x/1.5)**3,53.05-1.5,.10)
for m in(29,41,53,57,60,65,69,72): poner(b,piano(m,3,.9),53.05,.24)
poner(b,bombo(110,44,.8,5),53.05,.75); poner(b,pad((41,48,53,57,60,65),1.55,.02,.9),53.05,.34)
# cortes limpios en los dos silencios
for a,z in((31.50,31.68),(33.02,33.13)):
    i,j,q=int(a*SR),int(z*SR),int(.09*SR); b[i-q:i]*=np.linspace(1,0,q); b[i:j]=0
seco=b.copy(); x=t(.9); ir=lp(rng.normal(size=len(x))*np.exp(-x*7),3500); ir/=np.sqrt((ir**2).sum())
L=1<<int(np.ceil(np.log2(N+len(ir)))); r=np.fft.irfft(np.fft.rfft(b,L)*np.fft.rfft(ir,L),L)[:N]
v=np.ones(N); i,j=int(31.55*SR),int(31.68*SR); v[i:j]=.15; b=b+.2*r*v
rms=lambda y,a,z:np.sqrt((y[int(a*SR):int(z*SR)]**2).mean())
b*=rms(g,12.6,14.3)/rms(b,44,52); 
f=int(.25*SR); b[-f:]*=np.linspace(1,0,f)
b[:len(g)]+=g; p=abs(b).max(); print("pico",p)
if p>.97: b=np.where(abs(b)>.8,np.sign(b)*(.8+.17*np.tanh((abs(b)-.8)/.17)),b)
w=wave.open(sys.argv[2],"w"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((b*32767).astype(np.int16).tobytes()); w.close()
for s in range(0,54,2): print(s,round(20*np.log10(rms(b,s,s+2)+1e-6)),end=' | ')
