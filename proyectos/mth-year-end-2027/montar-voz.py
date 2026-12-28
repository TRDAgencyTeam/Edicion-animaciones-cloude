import json,wave,sys,numpy as np
P,S=sys.argv[1:3];sr=48000;out=np.zeros((0,),np.float32);n=int(.012*sr)
def load(i):
    w=wave.open(f"{S}/m/o{i}.wav");c=w.getnchannels()
    return (np.frombuffer(w.readframes(10**9),np.int16).reshape(-1,c).mean(1)/32768).astype(np.float32)
T={i:load(i) for i in(1,2,3)}
for c in json.load(open(P+"/cortes.json")):
    a,b=c["de"]*2000,c["a"]*2000
    x=T[c["toma"]][a:b].copy();r=np.sin(np.linspace(0,np.pi/2,n));x[:n]*=r;x[-n:]*=r[::-1]
    out=np.concatenate([out,x])
# cola: ruido de sala de la toma 3 para que el cierre no caiga en silencio digital
t=T[3][int(7.35*sr):int(7.8*sr)];tail=np.concatenate([t,t[::-1]]*4)[:int(2.85*sr)]*np.linspace(1,0,int(2.85*sr))
print("habla",len(out)/sr);out=np.concatenate([out,tail])
w=wave.open(S+"/m/voz.wav","w");w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(out,-1,1)*32767).astype(np.int16).tobytes());w.close();print("total",len(out)/sr)
