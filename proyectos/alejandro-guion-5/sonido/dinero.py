# Tres sonidos de dinero para la pila (20 % y 3 %), recortados de grabaciones reales CC0. python dinero.py <wavs> <medios/sonidos>
import sys,wave,subprocess,numpy as np
SR=48000; e,s=sys.argv[1:3]
def l(n,a,b,tempo=1,semi=0,pasa=16000):
    r=2**(semi/12); f=f"atrim={a}:{b},asetrate={SR*r},aresample={SR},atempo={tempo/r},lowpass=f={pasa}"
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"{e}/{n}.wav","-af",f,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).astype(float)
def bordes(x,a=.008,b=.06):
    x=x.copy(); i,j=int(a*SR),int(b*SR); x[:i]*=np.linspace(0,1,i); x[-j:]*=np.linspace(1,0,j)**1.5; return x
def g(n,x):
    x=x/np.abs(x).max()*.7; w=wave.open(f"{s}/{n}.wav","w"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype(np.int16).tobytes()); w.close(); print(n,round(len(x)/SR,2))
# 1. contar billetes a mano
g("op1-sube",bordes(l("conteo-mano",14.45,16.2,1.8))); g("op1-baja",bordes(l("conteo-mano",5.1,7.2,1.85)))
# 2. ráfaga: un taco de papel que se pasa con el pulgar
g("op2-sube",bordes(l("riffle1",.52,1.75,1.28,-3,7500),.02)); g("op2-baja",bordes(l("riffle1",3.13,3.80,.62,-4,6500),.02,.15))
# 3. fajos que caen uno sobre otro, cada vez más seguidos
def pila(ts,semis,vs):
    r=np.zeros(int((max(ts)+.3)*SR))
    for t,m,v in zip(ts,semis,vs):
        x=bordes(l("libros",1.985,2.25,1,m,10000),.002,.17); i=int(t*SR); r[i:i+len(x)]+=x*v
    return r[:int((max(ts)+.26)*SR)]
g("op3-sube",pila([0,.22,.40,.55,.68,.79],[-1,0,.7,1.5,2.2,3],[.6,.65,.7,.78,.85,1])); g("op3-baja",pila([0,.22,.42,.62,.84],[3,2,1,0,-1],[.8,.75,.7,.65,.6]))
# los billetes que vuelan a los $3.000, reales
g("vuelan",bordes(l("conteo-mano",.0,1.3,1.6),.005,.2))
