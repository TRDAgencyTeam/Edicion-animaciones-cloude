# cortes.json → apoyos.json: dónde va un plano de apoyo (vídeo o foto) para tapar los saltos de corte de una misma toma
import json, os
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = json.load(open(os.path.join(P, "cortes.json")))
DUR = json.load(open(os.path.join(P, "palabras.json")))["duracion"]
ANTES, DESPUES, CARA, MAX = 0.6, 2.2, 1.8, 6.5   # s: antes del corte, después, cara mínima entre apoyos, apoyo más largo
PROTEGIDO = [(0, C[2]["t"] + 1.2)]                 # la presentación de Sebastián y Astrid, con sus rótulos: a cara
inicio_m = {}
for c in C: inicio_m.setdefault(c["momento"], c["t"])
fin_m = lambda m: inicio_m.get(m + 1, DUR)
saltos = [c for i, c in enumerate(C) if i and C[i - 1]["fuente"] == c["fuente"] and C[i - 1]["momento"] == c["momento"]]
# los planos de cada momento, en orden (vídeo: [archivo, desde_s, dura_s]; foto: archivo)
PLANOS = {
    1: [("v", "apoyo2.mp4", 0.0, 2.43), ("f", "foto3.jpg")],
    2: [("v", "somos.mp4", 2.0, 60), ("f", "foto4.jpg"), ("v", "apoyo3.mp4", 0.0, 9.7), ("f", "foto5.jpg"), ("v", "somos.mp4", 30.0, 60)],
    3: [("v", "beneficios.mp4", 0.0, 11.8), ("v", "somos.mp4", 14.0, 60), ("v", "apoyo3.mp4", 4.5, 9.7), ("f", "foto6.jpg"), ("v", "somos.mp4", 44.0, 60), ("f", "foto4.jpg"), ("v", "apoyo2.mp4", 0.0, 2.43), ("f", "foto5.jpg"), ("v", "somos.mp4", 52.0, 60), ("v", "apoyo3.mp4", 0.0, 9.7)],
    4: [("v", "beneficios.mp4", 2.0, 11.8), ("v", "apoyo3.mp4", 1.0, 9.7), ("f", "foto6.jpg"), ("v", "somos.mp4", 22.0, 60)],
    5: [("f", "foto3.jpg"), ("f", "foto2.jpg"), ("f", "foto7.jpg"), ("f", "foto8.jpg"), ("f", "foto9.jpg"), ("f", "foto10.jpg"), ("f", "foto11.jpg"), ("v", "apoyo2.mp4", 0.0, 2.43), ("f", "foto6.jpg")],
}
ventanas, fin = [], -9.0
for s in saltos:
    t, m = s["t"], s["momento"]
    if ventanas and t < ventanas[-1]["hasta"]:
        if t > ventanas[-1]["hasta"] - 1.0:
            ventanas[-1]["hasta"] = fin = t  # el corte cae al final del apoyo: el apoyo termina justo en él y no se ve
        continue  # ya tapado
    if ventanas and ventanas[-1]["momento"] == m and t - ventanas[-1]["desde"] + DESPUES <= MAX and t < ventanas[-1]["hasta"] + CARA:
        ventanas[-1]["hasta"] = fin = min(t + DESPUES, fin_m(m) - 0.25)  # alargar el apoyo anterior
        continue
    a = max(t - ANTES, fin + CARA, inicio_m[m] + 1.2, *[b for x, b in PROTEGIDO if x <= t - ANTES < b])
    if a > t - 0.2:
        continue  # no cabe: ese corte se funde (fundido corto en el vídeo)
    b = min(t + DESPUES, fin_m(m) - 0.25)
    ventanas.append({"desde": round(a, 2), "hasta": round(b, 2), "momento": m}); fin = b
# en la entrega (momento 5) un apoyo largo son dos fotos seguidas, para que salgan más graduados
v2 = []
for w in ventanas:
    if w["momento"] == 5 and w["hasta"] - w["desde"] > 4.4:
        mid = round((w["desde"] + w["hasta"]) / 2, 2)
        v2 += [{**w, "hasta": mid}, {**w, "desde": mid}]
    else:
        v2.append(w)
ventanas = v2
# repartir los planos por momento y alternar el sentido del movimiento
usados = {m: 0 for m in PLANOS}
for k, w in enumerate(ventanas):
    m = w["momento"]; lista = PLANOS[m]; p = lista[usados[m] % len(lista)]; usados[m] += 1
    w["tipo"], w["src"] = p[0], "apoyo/" + p[1]
    if p[0] == "v":
        largo = w["hasta"] - w["desde"]
        w["inicio"] = p[2] if p[2] + largo <= p[3] else max(0, p[3] - largo)
        w["lento"] = round(min(1, (p[3] - w["inicio"]) / largo), 3)  # si el clip es corto, va más lento
    w["sentido"] = 1 if k % 2 == 0 else -1
json.dump(ventanas, open(os.path.join(P, "apoyos.json"), "w"), indent=1, ensure_ascii=False)
tapados = sum(any(w["desde"] < s["t"] <= w["hasta"] for w in ventanas) for s in saltos)
print(len(ventanas), "apoyos ·", f"{sum(w['hasta'] - w['desde'] for w in ventanas):.0f} s ·", f"{tapados}/{len(saltos)} saltos tapados")
for w in ventanas: print(f"{w['desde']:7.2f}–{w['hasta']:7.2f}  m{w['momento']}  {w['src']}")
