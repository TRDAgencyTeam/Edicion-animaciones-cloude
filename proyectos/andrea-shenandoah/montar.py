import subprocess, os, sys
SRC="/mnt/user-data/uploads/c9b2ab72-fbd7-4751-84b1-d474c240d38b/Shenandoah floor plan.mp4"
P="/home/user/Edicion-animaciones-cloude/proyectos/andrea-shenandoah"
B="/tmp/claude-0/s/821279764828/scratchpad/build"; os.makedirs(B,exist_ok=True)
FONT="/home/user/Edicion-animaciones-cloude/motor/letra/Figtree-Bold.ttf"
OUT=sys.argv[1]
XF=0.6
# cortada a la música (inicio 2.72 s de la pista): fundidos centrados en 6.90 (salto corto), 8.70, 17.92, 24.88, 31.84, 38.66; final 43.30
# (inicio, fin, velocidad): la puerta va a 1/2.2 para sostenerla y que el fundido al comedor caiga en 8.70
segs=[(3.0,10.0,1),(11.0,12.0,1/2.2),(24.0,33.82,1),(38.0,45.56,1),(85.4,92.96,1),(133.0,140.42,1),(68.0,72.94,1)]
XFS=[0.2,0.6,0.6,0.6,0.6,0.6]
MUS=2.72
# textos: (inicio, fin, texto, tamaño, y)
TEXTOS_ANTES=[
 (0.3,6.4,"Casa modelo Shenandoah",72,1150),
 (0.6,6.4,"Cadence at Tradition · Port St. Lucie, FL",44,1260),
 (7.2,11.0,"4 habitaciones · 2.5 baños",72,1200),
 (11.2,17.4,"Sala y comedor abiertos",72,1150),
 (11.6,17.4,"2,582 pies²",50,1250),
 (17.6,24.6,"Cocina con isla",72,1200),
 (25.0,32.0,"Habitación principal",72,1200),
 (32.4,38.2,"Patio con zona cubierta",72,1200),
 (39.0,45.6,"¿Te la imaginas tuya?",72,1150),
 (39.5,45.6,"Escríbeme y te cuento más",50,1255),
]
txt=[]  # Valentina: sin textos
inputs=[]; fc=[]
for i,(a,b,v) in enumerate(segs):
    inputs+=["-ss",str(a),"-t",str(b-a),"-i",SRC]
    fc.append(f"[{i}:v]scale=1080:-2:flags=lanczos,crop=1080:1920,fps=30,setsar=1,format=yuv420p,settb=AVTB,setpts=PTS-STARTPTS"+(f",setpts=PTS/{v},minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,settb=AVTB" if v!=1 else "")+f"[v{i}]")
L=lambda g:(g[1]-g[0])/g[2]
prev="v0"; off=0; dur=L(segs[0])
for i in range(1,len(segs)):
    xf=XFS[i-1]; off=dur-xf
    fc.append(f"[{prev}][v{i}]xfade=transition=fade:duration={xf}:offset={off:.3f}[x{i}]")
    print('fundido centro',round(off+xf/2,2))
    prev=f"x{i}"; dur=off+L(segs[i])
total=dur
# degradado para que se lea el texto
gi=len(segs)
if txt: inputs+=["-f","lavfi","-t",f"{total}","-i","color=c=black:s=1080x1920:r=30,format=rgba,geq=r=0:g=0:b=0:a='if(between(Y,900,1500),150*sin(PI*(Y-900)/600),0)'"]
if txt:
    fc.append(f"[{prev}][{gi}:v]overlay=0:0:format=auto[g]"); prev="g"
for k,(s,e,t,sz,y) in enumerate(txt):
    tf=f"{B}/t{k}.txt"; open(tf,"w").write(t)
    a=f"if(lt(t,{s}),0,if(lt(t,{s}+0.45),(t-{s})/0.45,if(lt(t,{e}-0.4),1,if(lt(t,{e}),({e}-t)/0.4,0))))"
    yy=f"{y}+28*pow(max(0,1-(t-{s})/0.5),2)"
    fc.append(f"[{prev}]drawtext=fontfile={FONT}:textfile={tf}:fontsize={sz}:fontcolor=white:shadowcolor=black@0.55:shadowx=0:shadowy=3:x=60+(890-text_w)/2:y='{yy}':alpha='{a}':enable='between(t,{s},{e})'[t{k}]")
    prev=f"t{k}"
fc.append(f"[{prev}]null[vout]")
mi=gi+1 if txt else gi
inputs+=["-i",f"{P}/medios/sonidos/background.mp3"]
fc.append(f"[{mi}:a]atrim={MUS}:{MUS+total},asetpts=PTS-STARTPTS,afade=t=in:d=0.15,afade=t=out:st={total-2.6}:d=2.6,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[aout]")
cmd=["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(fc),"-map","[vout]","-map","[aout]","-c:v","libx264","-preset","medium","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart","-t",f"{total}",OUT]
print("duración",total)
subprocess.run(cmd,check=True)
