# La voz completa: el gancho ya montado + P2, P3 y P4, con cada frase al mismo volumen. python voz.py <crudos> <gancho.wav> <salida.wav>
import sys,subprocess,numpy as np
SR=48000; C,G,O=sys.argv[1:4]
def ff(a): return np.frombuffer(subprocess.run(["ffmpeg","-v","error",*a,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).astype(float)
def nivel(x):   # RMS de lo que es voz
    n=SR//20; r=np.sqrt((x[:len(x)//n*n].reshape(-1,n)**2).mean(1)); return np.sqrt((r[r>r.max()*.12]**2).mean())
g=ff(["-i",G]); META=nivel(g); print("gancho",20*np.log10(META))
# (toma, desde, hasta, cortes de frase para igualar volumen)
TR=[("P2",3.76,18.95,[6.7,10.05,12.0,15.78,17.36]),("P3",.55,1.90,[]),("P3",2.13,12.12,[3.24,4.85,7.45,9.1,11.4]),("P4",3.25,13.35,[4.15,7.45,9.92])]
out=[g[:int(16.46*SR)]]
for p,a,b,cor in TR:
    x=ff(["-i",f"{C}/{p}.mov","-map","0:a:0","-af","highpass=f=90"]); lim=[a,*cor,b]; gan=np.ones(len(x))
    for u,v in zip(lim,lim[1:]):
        k=min(3.2,META*.8/nivel(x[int(u*SR):int(v*SR)])); gan[int(u*SR):int(v*SR)]=k; print(p,u,v,"x%.2f"%k)
    q=np.hanning(int(.06*SR)); gan=np.convolve(gan,q/q.sum(),"same"); y=(x*gan)[int(a*SR):int(b*SR)].astype(np.float32)
    open("/tmp/_t.raw","wb").write(y.tobytes())
    y=ff(["-f","f32le","-ar",str(SR),"-ac","1","-i","/tmp/_t.raw","-af","afftdn=nr=8:nf=-45,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5"])[:int((b-a)*SR)]
    y*=META/nivel(y); n=int(.012*SR); y[:n]*=np.linspace(0,1,n); m=int(.05*SR); y[-m:]*=np.linspace(1,0,m); out.append(y)
o=np.concatenate(out); print("dura",len(o)/SR,"pico",abs(o).max()); o=np.tanh(o/.9*1.02)*.9 if abs(o).max()>.95 else o
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-",O],input=o.astype(np.float32).tobytes(),check=True)
