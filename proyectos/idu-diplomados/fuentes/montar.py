# Monta el corte del guion: tramos del guion → quita muletillas y silencios → limpia el audio → base.mp4 + voz.mp3
# + palabras.json + cortes.json (dónde cae cada corte, para el zoom alterno).  python3 -I montar.py
import json, os, re, subprocess, unicodedata
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
PROY = os.path.dirname(AQUI)
MED = os.path.join(PROY, "medios")
TMP = os.path.join(AQUI, "_trozos")
os.makedirs(TMP, exist_ok=True)

# (fuente, desde, hasta, momento del guion)
TRAMOS = [
    ("V3", 0.0, 6.30, 1),     # Sebastián se presenta
    ("A", 0.0, 5.55, 1),      # Astrid se presenta
    ("V3", 6.35, 15.32, 1),   # entrega de diplomas BIM y BIM + IA
    ("V3", 22.30, 55.14, 2),  # transformación digital, subirse al bus
    ("V4", 0.0, 70.95, 3),    # habilidades: BIM, CDE, IA
    ("V1", 0.0, 27.0, 4),     # acompañamiento, Sara
    ("V2", 0.0, 25.80, 5),    # clausura (sin el «Gracias» final)
    ("V3", 73.35, 96.10, 5),  # felicitar y seguir impulsando
]
# correcciones de lo que oyó la transcripción (texto que se ve)
ARREGLOS = {"asen": "Ascend", "ascend": "Ascend", "ascent": "Ascend", "ce": "CDE", "compiar": "confiar"}
MULETILLAS = {"bueno", "pues", "eh", "em", "mmm", "ya"}
# frases sobrantes (repeticiones), por fuente y tiempo de inicio de su primera palabra
QUITAR = [("V3", 27.09, 28.47, "o les sirve mucho"), ("V3", 48.54, 48.81, "pues ya"), ("V3", 45.69, 46.47, "con estos (se repite)"), ("A", 0.25, 0.72, "hola (repetido)"),
          # ronda 4: muletillas y tartamudeos que quedaban (los «eh» sin palabra los encontró la energía de la voz)
          ("V3", 25.55, 26.10, "eh"), ("V3", 37.72, 38.08, "e"), ("V3", 40.93, 41.42, "eh"), ("V3", 76.90, 77.40, "eh"),
          ("V3", 85.20, 85.60, "eh"), ("V3", 86.74, 87.20, "a (al distrito)"), ("V4", 5.42, 5.82, "eh"), ("V4", 37.51, 37.91, "pues ya"),
          ("V4", 44.84, 45.43, "del, del"), ("V1", 1.55, 2.22, "eh"), ("V1", 7.10, 7.36, "eh"), ("V1", 24.44, 24.70, "de (de los cursos)"),
          ("V2", 5.47, 5.92, "eh"), ("V2", 21.50, 22.62, "y")]  # tiempos de Vosk
HUECO = 0.0    # (sin uso: el silencio entre trozos es MARGEN×2) que se deja entre palabras dentro de un trozo
PEGA = 0.22    # dos palabras con menos hueco que esto van en el mismo trozo
MARGEN = 0.07  # aire antes y después de cada trozo

def normal(s):
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode())

def palabras(f):
    """el texto de Whisper (mejor ortografía) con los tiempos de Vosk (más precisos), emparejados palabra a palabra;
    las muletillas que solo oyó Vosk («bueno», «eh») se añaden"""
    import difflib
    w = json.load(open(os.path.join(AQUI, f + ".words.json")))
    v = json.load(open(os.path.join(AQUI, f + ".vosk.json")))
    a, b = [normal(x["text"]) for x in w], [normal(x["text"]) for x in v]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    usado = set()
    for tag, i0, i1, j0, j1 in sm.get_opcodes():
        if tag == "equal" or (tag == "replace" and i1 - i0 == j1 - j0):
            for k in range(i1 - i0):
                w[i0 + k]["start"], w[i0 + k]["end"] = v[j0 + k]["start"], v[j0 + k]["end"]; w[i0 + k]["vosk"] = True
                usado.add(j0 + k)
    # las que Vosk no reconoció: repartidas entre sus vecinas con tiempo, en su orden
    k = 0
    while k < len(w):
        if w[k].get("vosk"):
            k += 1; continue
        j = k
        while j < len(w) and not w[j].get("vosk"):
            j += 1
        t0 = w[k - 1]["end"] if k > 0 else w[k]["start"]
        t1 = w[j]["start"] if j < len(w) else w[j - 1]["end"]
        if t1 < t0: t1 = t0
        paso = (t1 - t0) / (j - k)
        for m in range(k, j):
            w[m]["start"], w[m]["end"] = t0 + paso * (m - k), t0 + paso * (m - k + 1)
        k = j
    for j, x in enumerate(v):
        if j not in usado and normal(x["text"]) in MULETILLAS:
            w.append({"text": x["text"], "start": x["start"], "end": x["end"], "vosk": True, "solo_vosk": True})
    w.sort(key=lambda x: x["start"])
    # tartamudeo quitado («del, del, del otro»): si la palabra quedó pegada a una repetición que se quita, pasa a la que queda
    for qf, q0, q1, _ in QUITAR:
        if qf != f: continue
        for x in w:
            if q0 - 0.05 <= (x["start"] + x["end"]) / 2 <= q1 + 0.05:
                sig = next((y for y in v if normal(y["text"]) == normal(x["text"]) and q1 - 0.05 <= y["start"] <= q1 + 0.8), None)
                if sig: x["start"], x["end"], x["vosk"] = sig["start"], sig["end"], True
    if f == "V3":  # «BIM manager»: la transcripción se comió «BIM»
        i = next(k for k, x in enumerate(w) if normal(x["text"]) == "manager")
        w.insert(i, {"text": "BIM", "start": 3.30, "end": 3.52})
        # «con estos… con estos cursos»: el primer «con estos» se quita (QUITAR) y el segundo, que Whisper no oyó, se pone
        i = next(k for k, x in enumerate(w) if normal(x["text"]) == "cursos" and x["start"] > 46)
        w[i:i] = [{"text": "con", "start": 46.83, "end": 47.01, "vosk": True}, {"text": "estos", "start": 47.01, "end": 47.28, "vosk": True}]
    return w

def energia(f):  # rms cada 10 ms
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(AQUI, f + ".mp4"), "-vn", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    hop = 160  # 10 ms
    n = len(a) // hop
    return np.sqrt((a[: n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12)

ENER = {}
def ajusta(f, t, ventana=0.08):
    """lleva el corte al punto más silencioso cerca de t"""
    e = ENER.setdefault(f, energia(f))
    i0, i1 = max(0, int((t - ventana) * 100)), min(len(e) - 1, int((t + ventana) * 100))
    if i1 <= i0:
        return t
    return (i0 + int(np.argmin(e[i0 : i1 + 1]))) / 100

def islas(f, a, b):
    """tramos con voz entre a y b, cortados solo en silencios de verdad (energía), nunca dentro de una palabra"""
    e = ENER.setdefault(f, energia(f))
    db = 20 * np.log10(e + 1e-9)
    umbral = np.median(db) - 25
    voz = db > umbral
    out, i = [], int(a * 100)
    fin = min(len(voz), int(b * 100))
    while i < fin:
        if voz[i]:
            j = i
            while j < len(voz) and (voz[j] or (j + 15 < len(voz) and voz[j:j + 15].any())):  # huecos < 150 ms no cortan
                j += 1
            out.append([i / 100, j / 100])
            i = j
        else:
            i += 1
    # un hueco que cae dentro de una palabra (una «s» suave, una pausa a media palabra) no se corta
    ws = palabras(f)
    juntas = []
    for x in out:
        if juntas and x[0] - juntas[-1][1] < 0.35 and any(w["start"] < x[0] - 0.02 and w["end"] > juntas[-1][1] + 0.02 for w in ws if w.get("vosk")):
            juntas[-1][1] = x[1]
        else:
            juntas.append(x)
    return [x for x in juntas if x[1] - x[0] > 0.06]

def valle(f, t0, t1):
    """el instante más callado entre t0 y t1"""
    e = ENER.setdefault(f, energia(f))
    i0, i1 = max(0, int(t0 * 100)), min(len(e) - 1, int(t1 * 100))
    return (i0 + int(np.argmin(e[i0:i1 + 1]))) / 100 if i1 > i0 else t0

def es_muletilla(ws, k):
    n = normal(ws[k]["text"])
    if n in MULETILLAS or n == "digamos":
        return True
    return n == "que" and k > 0 and normal(ws[k - 1]["text"]) == "digamos"

trozos = []
for f, a, b, mom in TRAMOS:
    ws = palabras(f)
    # huecos que se quitan: muletillas y frases sobrantes, cortados en el valle de energía a cada lado
    fuera = []
    for k, x in enumerate(ws):
        if a <= x["start"] < b and es_muletilla(ws, k) and x.get("vosk"):
            fuera.append([valle(f, x["start"] - 0.05, x["start"] + 0.03), valle(f, x["end"] - 0.03, x["end"] + 0.05)])
    for qf, q0, q1, _ in QUITAR:
        if qf == f:
            fuera.append([valle(f, q0 - 0.03, q0 + 0.03), valle(f, q1 - 0.03, q1 + 0.05)])
    a2 = valle(f, a - 0.06, a + 0.06) if a > 0 else 0
    b2 = valle(f, b - 0.08, b + 0.08)
    primera = True
    for i0, i1 in islas(f, a2 - 0.3, b2 + 0.3):
        i0, i1 = max(i0, a2), min(i1, b2)
        if i1 - i0 < 0.06:
            continue
        rangos = [[i0, i1]]
        for q0, q1 in fuera:
            nuevos = []
            for r0, r1 in rangos:
                if q1 <= r0 or q0 >= r1:
                    nuevos.append([r0, r1]); continue
                if q0 - r0 > 0.06: nuevos.append([r0, q0])
                if r1 - q1 > 0.06: nuevos.append([q1, r1])
            rangos = nuevos
        for r0, r1 in rangos:
            g = [dict(x) for k, x in enumerate(ws) if (r0 <= (x["start"] + x["end"]) / 2 <= r1 or r0 - 0.06 <= x["start"] < r1 - 0.08) and not (es_muletilla(ws, k) and x.get("vosk"))]
            g = [x for x in g if not x.get("solo_vosk") and not any(qf == f and q0 - 0.05 <= (x["start"] + x["end"]) / 2 <= q1 + 0.05 for qf, q0, q1, _ in QUITAR)]
            if not g:
                continue  # un resto sin palabras (respiración, final de una muletilla): fuera
            if primera:
                g[0]["primera"] = True; primera = False
            trozos.append((f, r0, r1, g, mom))

# junta islas seguidas de la misma fuente; deja como mucho HUECO de silencio entre ellas
plan = []
for f, i0, i1, g, mom in trozos:
    ini, fin = max(0, i0 - 0.03), i1 + 0.03
    if plan and plan[-1]["f"] == f and ini - plan[-1]["fin"] <= HUECO and plan[-1]["mom"] == mom:
        plan[-1]["fin"] = fin; plan[-1]["palabras"] += g
    else:
        plan.append({"f": f, "ini": round(ini, 3), "fin": round(fin, 3), "mom": mom, "palabras": g})
# quita palabras repetidas entre trozos (una palabra en el borde de dos islas)
vistas = set()
for p in plan:
    p["palabras"] = [x for x in p["palabras"] if (p["f"], x["start"]) not in vistas and not vistas.add((p["f"], x["start"]))]
    for x in p["palabras"]:
        x["start"] = min(max(x["start"], p["ini"]), p["fin"]); x["end"] = min(max(x["end"], x["start"] + 0.05), p["fin"])

# corta cada trozo (vídeo 1080×1920 a 30 fps, audio limpio por fuente) con fundido de 15 ms en el audio
LIMPIA = "highpass=f=80,afftdn=nr=10:nf=-45:tn=1,deesser=i=0.3,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2"
t = 0.0
pal_out, cortes, lista = [], [], []
for k, p in enumerate(plan):
    dur = p["fin"] - p["ini"]
    frames = max(1, round(dur * 30))
    dur = frames / 30
    out = os.path.join(TMP, f"{k:03d}.mp4")
    # el audio de cada archivo empieza ~0,3 s después que el vídeo: los tiempos de análisis son del audio
    off = float(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=start_time", "-of", "csv=p=0", os.path.join(AQUI, p["f"] + ".mp4")], capture_output=True, text=True).stdout.strip())
    af = f"atrim=0:{dur:.4f},{LIMPIA},afade=t=in:d=0.015,afade=t=out:st={dur-0.015:.4f}:d=0.015,apad=whole_dur={dur:.4f}"
    # la imagen sale de la versión estabilizada (X.estable.mp4, mismo reloj que el vídeo original); el sonido, del original
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{p['ini'] + off:.3f}", "-i", os.path.join(AQUI, p["f"] + ".estable.mp4"),
                    "-ss", f"{p['ini'] + off:.3f}", "-i", os.path.join(AQUI, p["f"] + ".mp4"), "-map", "0:v", "-map", "1:a", "-t", f"{dur:.4f}",
                    "-vf", "scale=1080:1920:flags=lanczos,fps=30,setsar=1", "-af", af, "-ar", "48000", "-ac", "1",
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le", "-frames:v", str(frames), out.replace(".mp4", ".mov")], check=True)
    lista.append(out.replace(".mp4", ".mov"))
    cortes.append({"t": round(t, 4), "fuente": p["f"], "momento": p["mom"], "desde": p["ini"]})
    for x in p["palabras"]:
        txt = x["text"]
        if normal(txt) in ARREGLOS:
            txt = re.sub(r"[\w]+", ARREGLOS[normal(txt)], txt, count=1)
        if x.get("primera"):
            txt = txt[:1].upper() + txt[1:]
            if pal_out and not re.search(r"[.?!]$", pal_out[-1]["texto"]):
                pal_out[-1]["texto"] = re.sub(r"[,;:]?$", ".", pal_out[-1]["texto"], count=1)
        pal_out.append({"texto": txt, "inicio": round(t + max(0, x["start"] - p["ini"]), 3), "fin": round(t + min(dur, x["end"] - p["ini"]), 3)})
    t += dur

with open(os.path.join(TMP, "lista.txt"), "w") as fh:
    fh.writelines(f"file '{x}'\n" for x in lista)
base_cruda = os.path.join(TMP, "unido.mov")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(TMP, "lista.txt"), "-c", "copy", base_cruda], check=True)
# vídeo sin audio para Remotion; la voz aparte, normalizada
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", base_cruda, "-an", "-c:v", "copy", os.path.join(MED, "base.mp4")], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", base_cruda, "-vn", "-af", "loudnorm=I=-16:TP=-1.5:LRA=9", "-ar", "48000", "-ac", "2", "-c:a", "libmp3lame", "-b:a", "256k", os.path.join(MED, "voz.mp3")], check=True)

# «que no importa si no son arquitectos, si no son ingenieros»: así lo dice; la transcripción oyó «no son… y no son»
for i in range(len(pal_out) - 7):
    if [normal(x["texto"]) for x in pal_out[i:i + 7]] == ["importa", "no", "son", "arquitectos", "y", "no", "son"]:
        no = pal_out[i + 1]; mid = round((no["inicio"] + no["fin"]) / 2, 3)
        pal_out[i + 1:i + 2] = [{"texto": "si", "inicio": no["inicio"], "fin": mid}, {"texto": "no", "inicio": mid, "fin": no["fin"]}]
        pal_out[i + 5]["texto"] = "si"
        break
# «estos diplomados pues ya se empiecen»: se quita «pues ya» y la palabra que queda en el audio es «se»
for i in range(len(pal_out) - 2):
    if [normal(x["texto"]) for x in pal_out[i:i + 3]] == ["diplomados", "pues", "empiecen"]:
        pal_out[i + 1]["texto"] = "se"
json.dump({"duracion": round(t, 3), "palabras": pal_out}, open(os.path.join(PROY, "palabras.json"), "w"), ensure_ascii=False, indent=0)
json.dump(cortes, open(os.path.join(PROY, "cortes.json"), "w"), indent=0)
orig = sum(b - a for _, a, b, _ in TRAMOS)
print(f"{len(plan)} trozos · {t:.1f} s (el guion tal cual: {orig:.1f} s)")
