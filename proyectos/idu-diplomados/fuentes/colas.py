# Empalmes: para cada corte dado, saca de la fuente la continuación de la toma que sale (n fotogramas), para fundirla
# encima de la toma que entra. Escribe medios/colas/<t>.mp4 y empalmes.json. Uso: python3 colas.py <proyecto> 39.5667,60.0667 [n]
import json, os, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
d = os.path.abspath(sys.argv[1]); ts = [float(x) for x in sys.argv[2].split(",")] if len(sys.argv) > 2 and sys.argv[2] else []
n = int(sys.argv[3]) if len(sys.argv) > 3 else 15
C = json.load(open(os.path.join(d, "cortes.json")))
os.makedirs(os.path.join(d, "medios", "colas"), exist_ok=True); out = []
for t in ts:
    k = min(range(len(C)), key=lambda i: abs(C[i]["t"] - t)); prev = C[k - 1]
    off = float(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=start_time", "-of", "csv=p=0",
                                os.path.join(AQUI, prev["fuente"] + ".mp4")], capture_output=True, text=True).stdout.strip())
    ini = prev["desde"] + off + round((C[k]["t"] - prev["t"]) * 30) / 30
    src = f"colas/{round(C[k]['t'] * 30)}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{ini:.4f}", "-i", os.path.join(AQUI, prev["fuente"] + ".estable.mp4"), "-an",
                    "-vf", "scale=1080:1920:flags=lanczos,fps=30,setsar=1", "-frames:v", str(n), "-c:v", "libx264", "-crf", "16",
                    "-pix_fmt", "yuv420p", "-r", "30", os.path.join(d, "medios", src)], check=True)
    out.append({"t": C[k]["t"], "src": src, "n": n})
json.dump(out, open(os.path.join(d, "empalmes.json"), "w"), indent=1)
print(out)
