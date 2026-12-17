# Estabilizador propio para el recorrido (las paredes lisas confunden a vidstab):
# mide el desplazamiento global entre fotogramas (correlación de fase, subpíxel), suaviza la trayectoria
# con una gaussiana y recoloca cada fotograma dentro de un recorte con zoom, para quitar el balanceo al andar.
# Uso como módulo: estabilizar(src, desde, hasta, salida_cmd)  → escribe fotogramas RGB a un ffmpeg
import subprocess, numpy as np

W, H = 1080, 2340         # el material (886×1920) escalado a 1080 de ancho
SW, SH = 270, 585         # tamaño para medir
ZOOM = 1.14               # margen para recolocar (7 % por lado)
SIGMA = 30                # suavizado de la trayectoria, en fotogramas (1 s): suaviza los arranques y frenazos de los giros

def _lee(src, a, dur, w, h, fmt):
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{a:.3f}", "-t", f"{dur:.3f}", "-i", src,
                          "-vf", f"scale={w}:{h}:flags=area,format={fmt}", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    n = w * h * (3 if fmt == "rgb24" else 1)
    while True:
        b = p.stdout.read(n)
        if len(b) < n: break
        yield np.frombuffer(b, np.uint8).reshape(h, w, -1) if fmt == "rgb24" else np.frombuffer(b, np.uint8).reshape(h, w)
    p.wait()

_win = np.outer(np.hanning(SH), np.hanning(SW))
def _desp(a, b):
    A, B = np.fft.fft2(a * _win), np.fft.fft2(b * _win)
    R = A * np.conj(B); R /= np.abs(R) + 1e-6
    r = np.fft.ifft2(R).real; y, x = np.unravel_index(np.argmax(r), r.shape)
    dy = 0.5 * (r[(y-1) % SH, x] - r[(y+1) % SH, x]) / (r[(y-1) % SH, x] - 2*r[y, x] + r[(y+1) % SH, x] + 1e-9)
    dx = 0.5 * (r[y, (x-1) % SW] - r[y, (x+1) % SW]) / (r[y, (x-1) % SW] - 2*r[y, x] + r[y, (x+1) % SW] + 1e-9)
    if y > SH // 2: y -= SH
    if x > SW // 2: x -= SW
    return x + dx, y + dy

def correcciones(src, a, dur):
    g = [f.astype(np.float32) for f in _lee(src, a, dur, SW, SH, "gray")]
    d = np.array([(0.0, 0.0)] + [_desp(g[i], g[i - 1]) for i in range(1, len(g))])  # movimiento de la imagen
    p = np.cumsum(d, 0)
    k = np.arange(-3 * SIGMA, 3 * SIGMA + 1); ker = np.exp(-k**2 / (2 * SIGMA**2)); ker /= ker.sum()
    pad = np.pad(p, ((3 * SIGMA, 3 * SIGMA), (0, 0)), mode="edge")
    s = np.stack([np.convolve(pad[:, j], ker, "valid") for j in range(2)], 1)
    c = (s - p) * (W / SW)                                    # cuánto mover cada fotograma, en píxeles de 1080
    cw, ch = W / ZOOM, 1920 / ZOOM
    mx, my = (W - cw) / 2, (H - ch) / 2
    # límite suave: cerca del borde la corrección cede poco a poco en vez de chocar
    return np.stack([mx * np.tanh(c[:, 0] / mx), my * np.tanh(c[:, 1] / my)], 1), (int(cw) // 2 * 2, int(ch) // 2 * 2)

def estabilizar(src, a, dur, out_args):
    c, (cw, ch) = correcciones(src, a, dur)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{cw}x{ch}",
                            "-r", "30", "-i", "-", *out_args], stdin=subprocess.PIPE)
    for i, f in enumerate(_lee(src, a, dur, W, H, "rgb24")):
        cx, cy = c[min(i, len(c) - 1)]
        x0 = int(round((W - cw) / 2 - cx)); y0 = int(round((H - ch) / 2 - cy))
        x0 = max(0, min(W - cw, x0)); y0 = max(0, min(H - ch, y0))
        enc.stdin.write(np.ascontiguousarray(f[y0:y0 + ch, x0:x0 + cw]).tobytes())
    enc.stdin.close(); enc.wait()
    return c
