# Corta silencios y acelera el montaje. Lee los originales de medios/v1 y escribe los nuevos en su sitio.
import json, subprocess, os, shutil
P = '/home/user/Edicion-animaciones-cloude/proyectos/andrea-tradition-guion1'
V1 = f'{P}/medios/v1'
VEL = 1.25
HUECO = 0.28      # un silencio más largo que esto se acorta a esto
FPS = 30
os.makedirs(V1, exist_ok=True)
for src, dst in [(f'{P}/palabras.json', 'palabras.json'), (f'{P}/medios/tramos.json', 'tramos.json'), (f'{P}/medios/voz.mp3', 'voz.mp3'), (f'{P}/efectos.json', 'efectos.json')]:
    if not os.path.exists(f'{V1}/{dst}'): shutil.copy(src, f'{V1}/{dst}')
pal = json.load(open(f'{V1}/palabras.json'))
tr = json.load(open(f'{V1}/tramos.json'))
efe = json.load(open(f'{V1}/efectos.json'))
W = pal['palabras']; T = tr['tramos']

# trozos que se quedan (en el tiempo del montaje viejo)
keep = []
for t in T:
    a, b = t['desde'], t['desde'] + t['dur']
    ws = [w for w in W if a - 1e-6 <= w['inicio'] < b]
    cur = a
    for w1, w2 in zip(ws, ws[1:]):
        gap = w2['inicio'] - w1['fin']
        if gap > HUECO:
            keep.append((cur, w1['fin'] + HUECO / 2))
            cur = w2['inicio'] - HUECO / 2
    keep.append((cur, b))

def mapa(x):
    """tiempo viejo -> tiempo nuevo (antes de acelerar), luego acelerado"""
    acc = 0.0
    for a, b in keep:
        if x <= a: break
        acc += min(x, b) - a
        if x <= b: break
    return acc / VEL

total = mapa(T[-1]['desde'] + T[-1]['dur'])
nuevos = []
for t in T:
    d = round(mapa(t['desde']) * FPS) / FPS
    nuevos.append(dict(t, desde=round(d, 4)))
for i, t in enumerate(nuevos):
    fin = nuevos[i + 1]['desde'] if i + 1 < len(nuevos) else round(total * FPS) / FPS
    t['dur'] = round(fin - t['desde'], 4)
    t['en'] = t['desde']   # la cámara nueva ya va en el tiempo del montaje
total = nuevos[-1]['desde'] + nuevos[-1]['dur']
print('antes', T[-1]['desde'] + T[-1]['dur'], 'después', round(total, 2), 'trozos', len(keep))

# palabras
W2 = [dict(w, inicio=round(mapa(w['inicio']), 3), fin=round(mapa(w['fin']), 3)) for w in W]
json.dump(dict(duracion=round(total, 3), palabras=W2), open(f'{P}/palabras.json', 'w'), ensure_ascii=False, indent=1)
shutil.copy(f'{P}/palabras.json', f'{P}/../andrea-tradition-guion1-cuadrado/palabras.json')
json.dump(dict(tr, duracion=round(total, 3), tramos=nuevos), open(f'{P}/medios/tramos.json', 'w'), indent=1)

# efectos: mismos sonidos, en su momento nuevo
for e in efe:
    if isinstance(e['en'], (int, float)): e['en'] = round(mapa(e['en']), 3)
    if e['sonido'].startswith('musica'): e['dura'] = round(total, 2)
json.dump(efe, open(f'{P}/efectos.json', 'w'), ensure_ascii=False, indent=1)

# voz: los trozos, con fundidos cortos, y acelerada sin cambiar el tono
sel = '+'.join(f'between(t,{a:.4f},{b:.4f})' for a, b in keep)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{V1}/voz.mp3', '-af',
                f"aselect='{sel}',asetpts=N/SR/TB,atempo={VEL}", '-c:a', 'libmp3lame', '-b:a', '192k', f'{P}/medios/voz.mp3'], check=True)

# cámara: por tramo, los mismos trozos tomados de camara-color.mp4 (en = desde viejo -> en de la toma)
seg = []
for i, (t, n) in enumerate(zip(T, nuevos)):
    frames = round(n['dur'] * FPS)
    out = f'/tmp/claude-0/s/485032922726/scratchpad/seg{i}.mp4'
    if t['fuente'] != 'cam':
        cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'color=c=black:s=1080x1920:r={FPS}', '-frames:v', str(frames)]
    else:
        a, b = t['desde'], t['desde'] + t['dur']
        ks = [(max(x, a) - a + t['en'], min(y, b) - a + t['en']) for x, y in keep if y > a and x < b]
        # un poco más de toma al final, para el fundido entre E2cta y E3
        ks[-1] = (ks[-1][0], ks[-1][1] + 1.0)
        s = '+'.join(f'between(t,{x:.4f},{y:.4f})' for x, y in ks)
        g = ",curves=all='0/0 0.3/0.23 0.6/0.51 0.85/0.77 1/0.93',eq=contrast=1.05:saturation=1.04" if t['escena'] == 'E1' else ''
        cmd = ['ffmpeg', '-v', 'error', '-y', '-i', f'{P}/medios/crudo/camara-color.mp4', '-an', '-vf',
               f"select='{s}',setpts=N/{FPS}/TB,setpts=PTS/{VEL},fps={FPS}{g}", '-frames:v', str(frames + 9)]
    cmd += ['-c:v', 'libx264', '-crf', '15', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', str(FPS), out]
    subprocess.run(cmd, check=True)
    seg.append((out, frames))
# junta los tramos, cada uno con sus fotogramas exactos
inp = []; fl = []
for k, (o, fr) in enumerate(seg):
    inp += ['-i', o]; fl.append(f'[{k}:v]trim=end_frame={fr},setpts=PTS-STARTPTS[v{k}]')
fl.append(''.join(f'[v{k}]' for k in range(len(seg))) + f'concat=n={len(seg)}:v=1:a=0[o]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', ';'.join(fl), '-map', '[o]', '-c:v', 'libx264', '-crf', '15',
                '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', str(FPS), f'{P}/medios/crudo/camara-rapida.mp4'], check=True)
print('título fijo hasta', round(mapa(14.0), 3))
for t in nuevos: print(t)
