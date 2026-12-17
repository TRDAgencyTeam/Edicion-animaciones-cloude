# cortes.json → apoyos.json: cada plano de apoyo (vídeo o foto) se usa una sola vez y va donde tapa más saltos de corte
import json, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(P, "cortes.json")))
DUR = json.load(open(os.path.join(P, "palabras.json")))["duracion"]
ANTES, DESPUES, CARA, CARA_INICIO = 0.6, 1.4, 2.0, 4.0  # s; CARA_INICIO: cara al empezar cada momento (y al cambiar de persona)
inicio_m = {}
for c in C: inicio_m.setdefault(c["momento"], c["t"])
fin_m = lambda m: inicio_m.get(m + 1, DUR)
# cada momento, sus planos (una vez cada uno), en el orden en que salen: (tipo, archivo, largo máximo en pantalla)
PLANOS = {
    1: [("v", "apoyo2.mp4", 3.2)],
    2: [("v", "somos.mp4", 6.5), ("f", "foto4.jpg", 4.5)],
    3: [("v", "apoyo3.mp4", 6.5), ("f", "foto5.jpg", 7.5), ("f", "foto6.jpg", 4.5), ("f", "foto10.jpg", 4)],
    4: [("v", "beneficios.mp4", 6.5), ("f", "foto11.jpg", 4)],
    5: [("f", "foto3.jpg", 5.5), ("f", "foto2.jpg", 4), ("f", "foto7.jpg", 4), ("f", "foto8.jpg", 4), ("f", "foto9.jpg", 4)],
}
# ventanas fijadas a mano: la foto del hombre hablando, donde la vio el cliente (≈1:30), alargada para tapar los cortes
# seguidos de después («…gestionar eficientemente todos nuestros procesos»)
FIJAS = {"foto5.jpg": (90.20, 97.17)}
DURA_CLIP = {"apoyo2.mp4": 2.43, "apoyo3.mp4": 9.7, "beneficios.mp4": 11.8, "somos.mp4": 82.0}
ventanas = []
for m, planos in PLANOS.items():
    cs = [c for c in C if c["momento"] == m]
    # cara obligada: el principio del momento y cada cambio de persona
    persona = lambda c: "astrid" if c["fuente"] in ("A", "V1", "V2") else "sebastian"
    k0 = C.index(cs[0])
    caras = [(c["t"], c["t"] + (CARA_INICIO if (C[k0 - 1] if i == 0 else cs[i - 1]) is None or persona(C[k0 - 1] if i == 0 else cs[i - 1]) != persona(c) else 2.5)
                    ) for i, c in enumerate(cs) if i == 0 or cs[i - 1]["fuente"] != c["fuente"]]
    if m == 1: caras = [(0, C[2]["t"] + 1.5)]  # Sebastián y Astrid se presentan a cara, con sus rótulos
    saltos = [c["t"] for i, c in enumerate(cs) if i and cs[i - 1]["fuente"] == c["fuente"]]
    def valido(a, b):
        return all(b <= x or a >= y for x, y in caras) and b <= fin_m(m) - 0.3
    elegidas = []
    for tipo, src, largo in sorted(planos, key=lambda p: -p[2]):  # los más largos primero
        if src in FIJAS:
            elegidas.append(FIJAS[src]); continue
        mejor = None
        for s, a in [(s, s - d) for s in saltos for d in (ANTES, 0.35, 0.15)]:
            minimo = 4.5 if src == "foto3.jpg" else 2.4
            for b in [e for e in saltos if e > s] + [s + DESPUES, a + minimo]:  # acabar justo en otro salto lo esconde
                if b - a > largo or b - a < minimo - 1e-6 or b < s + 0.8 or not valido(a, b): continue
                if any(a < y + CARA and b > x - CARA for x, y in elegidas): continue
                n = sum(a < t <= b for t in saltos)
                cand = (n, -(b - a), -abs(s - a - ANTES), a, b)
                if mejor is None or cand > mejor: mejor = cand
        if mejor and mejor[0] > 0:
            elegidas.append((mejor[3], mejor[4]))
        else:
            print("sin sitio:", src)
            elegidas.append(None)
    pl = sorted(planos, key=lambda p: -p[2])
    for (a, b), p in sorted([(e, p) for e, p in zip(elegidas, pl) if e], key=lambda x: x[0][0]):
        w = {"desde": round(a, 2), "hasta": round(b, 2), "momento": m, "tipo": p[0], "src": "apoyo/" + p[1]}
        if p[0] == "v":
            d = DURA_CLIP[p[1]]; w["inicio"] = 0.0 if p[1] != "somos.mp4" else 20.0
            w["lento"] = round(min(1, (d - w["inicio"]) / (b - a)), 3)
        ventanas.append(w)
for k, w in enumerate(ventanas): w["sentido"] = 1 if k % 2 == 0 else -1
json.dump(ventanas, open(os.path.join(P, "apoyos.json"), "w"), indent=1, ensure_ascii=False)
todos = [c["t"] for i, c in enumerate(C) if i and C[i - 1]["fuente"] == c["fuente"] and C[i - 1]["momento"] == c["momento"]]
tap = sum(any(w["desde"] < t <= w["hasta"] for w in ventanas) for t in todos)
print(len(ventanas), "apoyos ·", f"{tap}/{len(todos)} saltos tapados")
for w in ventanas: print(f"{w['desde']:7.2f}–{w['hasta']:7.2f}  m{w['momento']}  {w['src']}")
