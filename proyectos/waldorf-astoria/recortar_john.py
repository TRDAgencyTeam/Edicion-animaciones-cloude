# recorta a John fotograma a fotograma (RobustVideoMatting, local) -> webp con transparencia, solo la parte de arriba
import sys,subprocess,numpy as np,onnxruntime as ort,os
from PIL import Image
P,tr=sys.argv[1],[tuple(map(float,a.split("-"))) for a in sys.argv[2:]]
o=ort.SessionOptions(); o.intra_op_num_threads=4
s=ort.InferenceSession("rvm.onnx",o); os.makedirs(P+"/medios/corte",exist_ok=True)
for a,b in tr:
    i0,i1=round(a*30),round(b*30); r=[np.zeros([1,1,1,1],np.float32)]*4
    p=subprocess.Popen(["ffmpeg","-v","error","-ss",f"{i0/30-.001 if i0 else 0:.4f}","-i",P+"/medios/john.mp4","-frames:v",str(i1-i0),"-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
    for i in range(i0,i1):
        x=np.frombuffer(p.stdout.read(1080*1920*3),np.uint8).reshape(1920,1080,3)
        t=x.astype(np.float32).transpose(2,0,1)[None]/255
        n=2 if i==i0 else 1
        for _ in range(n): f,al,*r=s.run(None,{"src":t,"r1i":r[0],"r2i":r[1],"r3i":r[2],"r4i":r[3],"downsample_ratio":np.array([.3],np.float32)})
        A=(al[0,0]*255).round().astype(np.uint8); F=(f[0].transpose(1,2,0)*255).round().clip(0,255).astype(np.uint8)
        F[A==0]=0
        Image.fromarray(np.dstack([F,A])[:1300]).save(f"{P}/medios/corte/{i:04d}.webp",quality=92,method=1)
    print(a,b,"ok")
