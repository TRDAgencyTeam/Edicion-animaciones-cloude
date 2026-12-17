# Rehace medios/base.mp4 de un proyecto desde las fuentes estabilizadas, trozo a trozo y fotograma a fotograma, según su
# cortes.json (t = momento del vídeo, desde = segundo del audio de la fuente). El montaje por -t perdía fotogramas en los
# trozos y los cortes reales caían hasta 10 fotogramas tarde. Uso: python3 rehacer_base.py <carpeta del proyecto>
import json, os, subprocess, sys, shutil
AQUI = os.path.dirname(os.path.abspath(__file__))
d = os.path.abspath(sys.argv[1]); FPS = 30
C = json.load(open(os.path.join(d, "cortes.json")))
fin = json.load(open(os.path.join(d, "palabras.json")))["duracion"]
off = {}
def offset(f):
    if f not in off:
        off[f] = float(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=start_time", "-of", "csv=p=0",
                                       os.path.join(AQUI, f + ".mp4")], capture_output=True, text=True).stdout.strip())
    return off[f]
tmp = os.path.join(d, "_trozos"); os.makedirs(tmp, exist_ok=True); lista = []
total = round(fin * FPS); hecho = 0
for i, c in enumerate(C):
    b = round((C[i + 1]["t"] if i + 1 < len(C) else fin) * FPS)
    n = b - hecho
    out = os.path.join(tmp, f"{i:03d}.mp4"); lista.append(out)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{c['desde'] + offset(c['fuente']):.4f}", "-i", os.path.join(AQUI, c["fuente"] + ".estable.mp4"),
                    "-an", "-vf", "scale=1080:1920:flags=lanczos,fps=30,setsar=1", "-frames:v", str(n), "-c:v", "libx264", "-preset", "veryfast",
                    "-crf", "16", "-pix_fmt", "yuv420p", "-r", "30", out], check=True)
    hecho = b
open(os.path.join(tmp, "lista.txt"), "w").writelines(f"file '{x}'\n" for x in lista)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(tmp, "lista.txt"), "-c", "copy", os.path.join(d, "medios", "base.mp4")], check=True)
shutil.rmtree(tmp)
n = subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", os.path.join(d, "medios", "base.mp4")], capture_output=True, text=True).stdout.strip()
print(os.path.basename(d), "fotogramas", n, "esperados", total)
