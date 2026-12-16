# Versión 2 (corrección de Valentina: más rápido, estabilizado, más habitaciones, 43–45 s)
# Música: «Free Uplifting Music» (cc0), 103,5 BPM, pulso cada 0,5797 s desde 0,526 s.
# Cada plano dura un número exacto de pulsos y se acelera para que quepa: los cortes caen en el ritmo.
import subprocess, os, sys
SRC = "/mnt/user-data/uploads/c9b2ab72-fbd7-4751-84b1-d474c240d38b/Shenandoah floor plan.mp4"
P = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
# música: archivo, pulso (s), primer pulso en el vídeo (s), segundo de la pista en que empieza el vídeo
MUSICAS = {
    "uplifting": ("uplifting.mp3", 0.5797, 0.526, 0.0),
    "summer": ("summer.mp3", 0.4990, 0.0, 7.98),      # Rafael Krux, 120 BPM; entra con fuerza a los 15 s de la pista
    "futurepop": ("futurepop.ogg", 0.5687, 0.0, 13.80),  # Infraction, 105,5 BPM
}
MUS = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith("--") else "uplifting"
ARCH, BEAT, FASE, INICIO = MUSICAS[MUS]
TMP = f"/tmp/claude-0/s/821279764828/scratchpad/build/v2_{MUS}"; os.makedirs(TMP, exist_ok=True)
REF = 0.5797  # los pulsos de PLANOS están contados con la música de 103,5 BPM; se reescalan al pulso de la música elegida
b = lambda k: FASE + round(k * REF / BEAT) * BEAT
XF = 0.2  # fundido corto centrado en cada corte
XF_CORTE = {11: 0.6}  # corte nº 11 (vestidor → la casa desde el jardín): fundido más largo
xf = lambda i: XF_CORTE.get(i, XF)  # fundido del corte que abre el plano i

# (inicio, fin en el material, pulso en el que termina, nombre)
PLANOS = [
    (3.0, 10.0, 8, "fachada"),
    (11.0, 12.6, 10, "puerta"),
    (17.3, 21.3, 14, "comedor de diario"),
    (24.0, 32.0, 22, "comedor y sala"),
    (37.5, 45.5, 30, "cocina"),
    (85.6, 91.6, 36, "sala de estar"),
    (103.0, 107.0, 40, "habitación azul"),
    (109.8, 113.8, 44, "habitación rosa"),
    (133.0, 141.6, 54, "habitación principal"),
    (147.0, 151.4, 59, "baño principal"),
    (153.4, 157.0, 64, "vestidor"),  # termina en las perchas, antes de la pared vacía
    # se quitó «habitación principal, ventana» (161.6–167.6): repetía la habitación y el salto desde el vestidor se veía raro
    (67.4, 73.0, 74, "cierre: la casa desde el jardín"),
]

import math
cortes = [0.0] + [b(k) for _, _, k, _ in PLANOS]
cortes[-1] = FASE + math.ceil((43.2 - FASE) / BEAT) * BEAT  # el final, en el primer pulso desde 43,2 s
TOTAL = cortes[-1]
clips = []
for i, (a, z, _, nombre) in enumerate(PLANOS):
    t0, t1 = cortes[i], cortes[i + 1]
    vel = (z - a) / (t1 - t0)
    pre = 0 if i == 0 else xf(i) / 2
    post = 0 if i == len(PLANOS) - 1 else xf(i + 1) / 2
    sa, sz = a - pre * vel, z + post * vel
    dur = (t1 - t0) + pre + post
    out = f"{TMP}/c{i:02d}.mp4"; trf = f"{TMP}/c{i:02d}.trf"
    clips.append((out, dur))
    print(f"{nombre:32s} {t0:6.2f}–{t1:6.2f}  x{vel:.2f}")
    if os.path.exists(out) and "--rehacer" not in sys.argv: continue
    base = ["ffmpeg", "-v", "error", "-y", "-ss", f"{max(0,sa-0.3):.3f}", "-t", f"{sz-sa+0.6:.3f}", "-i", SRC]
    pre_f = "scale=1080:-2:flags=lanczos"
    subprocess.run(base + ["-vf", f"{pre_f},vidstabdetect=shakiness=8:accuracy=15:result={trf}", "-f", "null", "-"], check=True)
    off = sa - max(0, sa - 0.3)
    vf = (f"{pre_f},vidstabtransform=input={trf}:smoothing=24:zoom=6:optzoom=0:interpol=bicubic,unsharp=5:5:0.6,"
          f"trim=start={off:.3f}:duration={sz-sa:.3f},setpts=PTS-STARTPTS,setpts=PTS/{vel:.5f},fps=30,"
          f"crop=1080:1920,setsar=1,format=yuv420p")
    subprocess.run(base + ["-vf", vf, "-an", "-t", f"{dur:.3f}", "-c:v", "libx264", "-crf", "14", "-preset", "fast", out], check=True)

inp, fc = [], []
for i, (c, _) in enumerate(clips):
    inp += ["-i", c]; fc.append(f"[{i}:v]settb=AVTB,setpts=PTS-STARTPTS[v{i}]")
prev, dur = "v0", clips[0][1]
for i in range(1, len(clips)):
    off = dur - xf(i)
    fc.append(f"[{prev}][v{i}]xfade=transition=fade:duration={xf(i)}:offset={off:.3f}[x{i}]")
    prev, dur = f"x{i}", off + clips[i][1]
m = len(clips)
inp += ["-i", f"{P}/medios/sonidos/{ARCH}"]
fc.append(f"[{m}:a]atrim={INICIO}:{INICIO+TOTAL:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={TOTAL-1.2:.3f}:d=1.2,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-filter_complex", ";".join(fc), "-map", f"[{prev}]", "-map", "[a]",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
                "-movflags", "+faststart", "-t", f"{TOTAL:.3f}", OUT], check=True)
print("total", round(TOTAL, 2))
