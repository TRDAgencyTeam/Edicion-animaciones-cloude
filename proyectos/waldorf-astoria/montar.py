import json,subprocess,sys
S,P=sys.argv[1:3]
# toma, desde, hasta (s de la toma)
E=[("164937",.95,6.16),("165336",.70,3.16),("165336",3.50,8.08),("165336",8.70,11.42),
("165433",1.0,3.13),("165433",4.68,6.48),("165433",6.84,11.27),("165433",11.44,14.18),("165433",14.92,16.08),("165433",16.66,19.55),
("165613",.88,4.08),("165613",4.62,8.30),("165613",9.70,10.36),("165613",10.62,13.0)]
fps=30
E=[(t,round(a*fps)/fps,round(b*fps)/fps) for t,a,b in E]
tomas=sorted({t for t,_,_ in E}); cmd=["ffmpeg","-v","error","-y"]
for t in tomas: cmd+=["-i",f"{S}/crudos/{t}.mov"]
n={t:sum(e[0]==t for e in E) for t in tomas}; f=[]
for i,t in enumerate(tomas):
    f.append(f"[{i}:v]fps=30,eq=gamma=1.13:saturation=1.08:contrast=1.03,split={n[t]}"+"".join(f"[v{i}_{k}]" for k in range(n[t])))
    f.append(f"[{i}:a]highpass=f=85,afftdn=nr=8:nf=-42,loudnorm=I=-17:TP=-2:LRA=9,aresample=48000,asplit={n[t]}"+"".join(f"[a{i}_{k}]" for k in range(n[t])))
c={t:0 for t in tomas}; cat=""; off=0; edl=[]
for j,(t,a,b) in enumerate(E):
    i=tomas.index(t);k=c[t];c[t]+=1;d=b-a
    f.append(f"[v{i}_{k}]trim={a:.4f}:{b:.4f},setpts=PTS-STARTPTS[V{j}]")
    f.append(f"[a{i}_{k}]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={d-.015:.4f}:d=0.015[A{j}]")
    cat+=f"[V{j}][A{j}]"; edl.append(dict(toma=t,de=a,a=b,en=round(off,4))); off+=d
f.append(cat+f"concat=n={len(E)}:v=1:a=1[v][a]")
cmd+=["-filter_complex",";".join(f),"-map","[v]","-c:v","libx264","-crf","14","-preset","veryfast","-g","15","-pix_fmt","yuv420p",f"{P}/medios/john.mp4","-map","[a]","-b:a","320k",f"{P}/medios/voz.mp3"]
subprocess.run(cmd,check=True); json.dump(edl,open(f"{P}/montaje.json","w"),indent=1); print(off); [print(e) for e in edl]
