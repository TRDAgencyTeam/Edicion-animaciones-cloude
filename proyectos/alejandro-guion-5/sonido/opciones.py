# Tres músicas de fondo reales, cortadas por emoción. python opciones.py <carpeta con los mp3> <1|2|3> <salida.wav>
# Kevin MacLeod (incompetech.com), CC BY 4.0: hay que nombrarlo en el texto de la publicación.
import sys,subprocess,wave,numpy as np
SR=48000; T=54.6; N=int(T*SR); out=np.zeros((N,2)); env=np.zeros((N,2))
C={}
def pista(n):
    if n not in C: C[n]=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"{sys.argv[1]}/{n}.mp3","-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).reshape(-1,2)
    return C[n]
# pista: primer compás fuerte, duración del compás
G={"Industrial_Cinematic":(2.108,2.183),"Inspired":(1.52,2.0),"Chill_Wave":(1.016,2.402),"I_Can_Feel_it_Coming":(2.435,2.553),"Deadly_Roulette":(1.755,2.308),"Miami_Viceroy":(1.481,1.935),"Dreamer":(1.827,2.4),"Your_Call":(1.952,2.0)}
def filtro(x,lo=None,hi=None,med=0):
    X=np.fft.rfft(x,axis=0); f=np.fft.rfftfreq(len(x),1/SR); g=np.ones(len(f))
    if hi: g/=np.sqrt(1+(f/hi)**6)
    if lo: g/=np.sqrt(1+(lo/np.maximum(f,1))**6)
    if med: g*=10**(med/20*np.exp(-.5*(np.log2(np.maximum(f,1)/1900)/.8)**2))
    return np.fft.irfft(X*g[:,None],len(x),axis=0)
def tramo(ini,fin,n,compas,db,acaba=False,hi=None,entra=.012,sale=.05,cola=.5,bombea=0):
    st,b=G[n]; d=fin-ini; x=pista(n); s=st+compas*b
    if acaba:   # cuadra los compases para que el golpe final caiga justo en `fin`
        k=round(d/b); r=k*b/d; seg=x[int((s-.0)*SR):int((s+(k+1)*b)*SR)]
        y=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-af",f"atempo={r}","-f","f32le","-"],input=seg.astype(np.float32).tobytes(),capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
        y=y[:int((d+1.5)*SR)]; print(n,"tempo",round(r,3),k,"compases")
        ref=y[:int(d*SR)]
    else:
        y=x[int((s-.004)*SR):int((s-.004+d)*SR)].astype(float).copy(); ref=y
    y=filtro(y,lo=45,hi=hi,med=-3.5); y*=10**(db/20)/np.sqrt((filtro(ref,lo=45,hi=hi,med=-3.5)**2).mean())
    a=int(entra*SR); y[:a]*=np.linspace(0,1,a)[:,None]
    if acaba: q=len(y)-int(d*SR)-int(.25*SR); v=np.linspace(1,0,q)**1.6; y[-q:]*=v[:,None]
    else: q=int(sale*SR); y[-q:]*=np.cos(np.linspace(0,np.pi/2,q))[:,None]
    i=int((ini-.004)*SR) if ini>.01 else 0; y=y[:N-i]; out[i:i+len(y)]+=y
    if cola and not acaba:   # la cola natural del corte
        z=y[-int(.35*SR):]; j=i+len(y)-len(z); env[j:j+len(z)]+=z*cola
O={
 "1":dict(ten="I_Can_Feel_it_Coming",ini=0,duda=7,  esp=("Chill_Wave",24), sol=("Chill_Wave",9),  mau=("Chill_Wave",32), cla=("Chill_Wave",55), fin=("Chill_Wave",64)),
 "2":dict(ten="Industrial_Cinematic",ini=4,duda=74, esp=("Inspired",56),   sol=("Inspired",39),   mau=("Inspired",106),  cla=("Dreamer",0),     fin=("Inspired",109)),
 "3":dict(ten="Deadly_Roulette",ini=0,duda=19,      esp=("Miami_Viceroy",36),sol=("Miami_Viceroy",13),mau=("Miami_Viceroy",28),cla=("Deadly_Roulette",24),fin=("Your_Call",40)),
}[sys.argv[2]]
tramo(0,7.66,O["ten"],O["ini"],-26)                       # gancho: tensión; se corta en el «No»
tramo(8.03,14.38,*O["esp"],-27.5)                         # «para la primera casa no»: esperanza
tramo(14.45,16.45,O["ten"],O["duda"],-27)                 # «¿Y los gastos de cierre?»: vuelve la duda
tramo(16.66,22.68,*O["sol"],-26.5,cola=.2)                # la solución
tramo(22.68,30.14,*O["mau"],-25,cola=.3)                  # Mauricio: sube
tramo(30.18,31.56,O["mau"][0],O["mau"][1]+4,-29,hi=420)   # «nada de eso sale de tu bolsillo»: se aparta
#   31,56-33,13: «¿Y cuál me conviene a mí?», silencio
tramo(33.13,42.30,*O["cla"],-28.5)                        # «ahí está la clave»: serio y tranquilo
tramo(42.99,53.05,*O["fin"],-24,acaba=True)               # la llamada, con golpe final en el logo
rng=np.random.default_rng(5); t=np.arange(int(1.1*SR))/SR; L=1<<22
for c in(0,1):
    ir=rng.normal(size=len(t))*np.exp(-t*6.5); ir/=np.sqrt((ir**2).sum())
    h=np.fft.irfft(np.fft.rfft(env[:,c],L)*np.fft.rfft(ir,L),L)[:N]; out[:,c]+=filtro(h[:,None],lo=180,hi=4500)[:,0]*.5
print("pico",round(abs(out).max(),2)); out=np.clip(out,-.98,.98)
w=wave.open(sys.argv[3],"w"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
