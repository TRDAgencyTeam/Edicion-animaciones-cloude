# Parte el montaje de idu-diplomados (versión 4) en vídeos más cortos, cada uno su proyecto:
# imagen y voz se cortan del montaje (medios/base.mp4, medios/voz.mp3) por fotogramas, y palabras, cortes y apoyos se
# trasladan a la línea de tiempo nueva. Uso: python3 fuentes/dividir.py
import json, os, subprocess, shutil
AQUI = os.path.dirname(os.path.abspath(__file__))
ORIG = os.path.dirname(AQUI)
PROY = os.path.dirname(ORIG)
FPS = 30
P = json.load(open(os.path.join(ORIG, "palabras.json")))
C = json.load(open(os.path.join(ORIG, "cortes.json")))
A = json.load(open(os.path.join(ORIG, "apoyos.json")))
FIN = P["duracion"]
# tramos en segundos del montaje v4; «seco»: el corte que abre ese tramo va sin fundido (lo pidió así el cliente)
HOLA = [(0.0, 19 / FPS, False), (40 / FPS, 4.9, True)]  # «Hola, [buenos días,] soy Sebastián…»: corte seco
VIDEOS = {
    "idu-experiencia-clausura": {"titulo": "IDU × Ascend: experiencia y clausura",
        "tramos": [(0.0, 19 / FPS, False), (40 / FPS, 17.9667, True), (99.0, FIN, False)]},
    "idu-bim-cde": {"titulo": "IDU × Ascend: metodología BIM y CDE",
        "tramos": HOLA + [(17.9667, 34.1333, False), (45.2333, 99.0, False)]},
}
CARA = 2.5  # s de cara al empezar un tramo nuevo antes de un apoyo
f = lambda t: round(t * FPS)

def activo(t):
    return max((c for c in C if c["t"] <= t + 1e-3), key=lambda c: c["t"])

for nombre, cfg in VIDEOS.items():
    d = os.path.join(PROY, nombre); med = os.path.join(d, "medios"); os.makedirs(med, exist_ok=True)
    for x in ["apoyo", "letra", "ascend_blanco.png", "ascend_color.png"]:
        dst = os.path.join(med, x)
        if not os.path.lexists(dst): subprocess.run(["cp", "-al", os.path.join(ORIG, "medios", x), dst], check=True)  # enlace duro: el render no sigue enlaces simbólicos
    tr = [(f(a), f(b), seco) for a, b, seco in cfg["tramos"]]
    # imagen por fotogramas, tramo a tramo (de uno en uno: juntos agotan la memoria); la voz con fundidos de 8 ms
    tmp = os.path.join(d, "_trozos"); os.makedirs(tmp, exist_ok=True); lista = []
    for i, (a, b, _) in enumerate(tr):
        out = os.path.join(tmp, f"{i}.mp4"); lista.append(out)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a / FPS:.5f}", "-i", os.path.join(ORIG, "medios", "base.mp4"), "-frames:v", str(b - a),
                        "-an", "-c:v", "libx264", "-crf", "16", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", "30", out], check=True)
    open(os.path.join(tmp, "lista.txt"), "w").writelines(f"file '{x}'\n" for x in lista)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(tmp, "lista.txt"), "-c", "copy", os.path.join(med, "base.mp4")], check=True)
    af = "".join(f"[0:a]atrim={a / FPS:.5f}:{b / FPS:.5f},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={(b - a) / FPS - 0.008:.5f}:d=0.008[a{i}];" for i, (a, b, _) in enumerate(tr))
    af += "".join(f"[a{i}]" for i in range(len(tr))) + f"concat=n={len(tr)}:v=0:a=1[a]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ORIG, "medios", "voz.mp3"), "-filter_complex", af, "-map", "[a]",
                    "-c:a", "libmp3lame", "-b:a", "256k", "-ar", "48000", os.path.join(med, "voz.mp3")], check=True)
    shutil.rmtree(tmp)
    pal, cor, apo, T = [], [], [], 0.0
    for a, b, seco in tr:
        s0, s1 = a / FPS, b / FPS
        for x in P["palabras"]:
            if s0 - 0.02 <= x["inicio"] < s1 - 0.02:
                pal.append({"texto": x["texto"], "inicio": round(T + max(0, x["inicio"] - s0), 3), "fin": round(T + min(s1, x["fin"]) - s0, 3)})
        if pal and not seco and not pal[-1]["texto"].endswith((".", "?", "!")):
            pal[-1]["texto"] = pal[-1]["texto"].rstrip(",;:") + "."
        c0 = activo(s0)
        cor.append({**c0, "t": round(T, 4), "desde": round(c0["desde"] + s0 - c0["t"], 3), **({"seco": True} if seco else {})})
        cor += [{**c, "t": round(T + c["t"] - s0, 4)} for c in C if s0 + 1e-3 < c["t"] < s1 - 1e-3]
        nuevo_momento = len(cor) == 1 or seco is False and (len(pal) == 0 or True)
        cara_hasta = T + (CARA if not seco else 0)
        for w in A:
            x0, x1 = max(w["desde"], s0), min(w["hasta"], s1)
            if x1 <= x0: continue
            n0, n1 = T + x0 - s0, T + x1 - s0
            n0 = max(n0, cara_hasta)
            if n1 - n0 < 1.8: continue
            nw = {**w, "desde": round(n0, 3), "hasta": round(n1, 3)}
            if w["tipo"] == "v":
                nw["inicio"] = round(w.get("inicio", 0) + (s0 + n0 - T - w["desde"]) * w.get("lento", 1), 3)
            apo.append(nw)
        T += (b - a) / FPS
    # «Eder Rodríguez»: el nombre completo del subdirector
    for i, x in enumerate(pal):
        if x["texto"].startswith("Rodríguez"):
            m = round((x["inicio"] + x["fin"]) / 2, 3)
            pal[i:i + 1] = [{"texto": "Eder", "inicio": x["inicio"], "fin": m}, {"texto": x["texto"], "inicio": m, "fin": x["fin"]}]
            break
    json.dump({"duracion": round(T, 3), "palabras": pal}, open(os.path.join(d, "palabras.json"), "w"), ensure_ascii=False, indent=0)
    json.dump(cor, open(os.path.join(d, "cortes.json"), "w"), indent=0)
    json.dump(apo, open(os.path.join(d, "apoyos.json"), "w"), indent=1, ensure_ascii=False)
    vj = json.load(open(os.path.join(ORIG, "video.json")))
    vj.update({"titulo": cfg["titulo"], "duracion": round(T + 3.5, 2)})
    json.dump(vj, open(os.path.join(d, "video.json"), "w"), ensure_ascii=False, indent=1)
    subprocess.run(["python3", os.path.join(AQUI, "subs.py"), d], check=True)
    print(nombre, f"{T:.1f} s de voz · {len(cor)} cortes · {len(apo)} apoyos:", ", ".join(f"{w['src'][6:]} {w['desde']:.1f}–{w['hasta']:.1f}" for w in apo))
