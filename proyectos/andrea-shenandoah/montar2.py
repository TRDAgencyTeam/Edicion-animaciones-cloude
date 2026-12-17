# Versión 2 (corrección de Valentina: más rápido, estabilizado, más habitaciones, 43–45 s)
# Estabilización (v3): smoothing 60, zoom automático por plano sin bordes negros.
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
ESTAB = False  # medido: el material ya es suave (estabilizador de mano); vidstab añadía saltos en paredes lisas
XF = 0.2  # fundido corto centrado en cada corte
XF_CORTE = {11: 0.6}  # corte nº 11 (vestidor → la casa desde el jardín): fundido más largo
xf = lambda i: XF_CORTE.get(i, XF)  # fundido del corte que abre el plano i

# (inicio, fin en el material, pulso en el que termina, nombre)
# v4: tramos más quietos de cada cuarto (menos giro de cámara, medido) y menos acelerados (×1,25)
PLANOS = [
    (3.00, 10.00, 8, "fachada"),
    (11.00, 12.60, 10, "puerta"),
    (17.35, 20.19, 14, "comedor de diario"),
    (23.60, 29.29, 22, "comedor y sala"),
    (42.25, 48.65, 30, "cocina"),
    (85.40, 89.67, 36, "sala de estar"),
    (104.65, 107.49, 40, "habitación azul"),
    (110.35, 113.19, 44, "habitación rosa"),
    (132.90, 140.01, 54, "habitación principal"),
    (147.50, 151.05, 59, "baño principal"),
    (153.80, 157.20, 64, "vestidor"),
    (67.40, 73.00, 74, "cierre: la casa desde el jardín"),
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
    PAD = 1.5  # margen a cada lado para que el suavizado tenga contexto
    base = ["ffmpeg", "-v", "error", "-y", "-ss", f"{max(0,sa-PAD):.3f}", "-t", f"{sz-sa+2*PAD:.3f}", "-i", SRC]
    pre_f = "scale=1080:-2:flags=lanczos"
    if ESTAB: subprocess.run(base + ["-vf", f"{pre_f},vidstabdetect=shakiness=10:accuracy=15:stepsize=4:result={trf}", "-f", "null", "-"], check=True)
    off = sa - max(0, sa - PAD)
    estab = f"vidstabtransform=input={trf}:smoothing=60:optzoom=1:zoom=1:interpol=bicubic," if ESTAB else ""
    vf = (f"{pre_f},{estab}unsharp=5:5:0.4,"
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
