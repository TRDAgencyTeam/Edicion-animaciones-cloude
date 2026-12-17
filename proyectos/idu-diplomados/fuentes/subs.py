# palabras.json + fuentes/puntuado.txt → subtitulos.txt: una línea de unas 3 palabras por bloque, con su puntuación;
# una frase nueva (tras punto) siempre abre bloque; los conceptos (Inteligencia Artificial…) no se parten y se resaltan enteros
import json, re, os, unicodedata, difflib
import sys
AQUI = os.path.dirname(os.path.abspath(__file__))
P = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(AQUI)  # otro proyecto hecho de este (dividir.py)
w = json.load(open(os.path.join(P, "palabras.json")))["palabras"]
n = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode())
# 1. la puntuación y las mayúsculas, del texto revisado a mano (mismas palabras que la voz)
pt = open(os.path.join(AQUI, "puntuado.txt")).read().split()
txt = [re.sub(r"[.,;:]+$", "", x["texto"]) for x in w]
sm = difflib.SequenceMatcher(a=[n(t) for t in txt], b=[n(t) for t in pt], autojunk=False)
for op, a0, a1, b0, b1 in sm.get_opcodes():
    if op == "equal":
        for k in range(a1 - a0):
            t = pt[b0 + k]
            if a0 + k == 0 or (re.search(r"[.?!]$", txt[a0 + k - 1] if a0 + k else "") and t[:1].islower()):
                t = t[:1].upper() + t[1:]  # empieza frase (también al abrir un tramo del guion)
            txt[a0 + k] = t
    else:
        print("sin puntuar:", " ".join(txt[a0:a1]), "|", " ".join(pt[b0:b1]))
# tras «Hola,» la frase sigue: «Hola, soy…» (sin «buenos días» el punto de puntuado.txt ya no está)
for k in range(1, len(txt)):
    if txt[k - 1].endswith(",") and txt[k] == "Soy": txt[k] = "soy"
# 2. conceptos que se resaltan enteros y no se parten
CONCEPTOS = [("inteligencia", "artificial"), ("metodologia", "bim"), ("transformacion", "digital"), ("centro", "comun", "de", "datos"),
             ("centros", "comunes", "de", "datos"), ("flujo", "de", "trabajo"), ("bim",), ("cde",), ("ascend",), ("diplomados",), ("diplomado",),
             ("certificados",), ("diplomas",), ("diploma",), ("infraestructura",), ("acompanamiento",), ("clausura",), ("eficientes",), ("pionera",)]
concepto = [None] * len(txt)  # (inicio, fin) del concepto de cada palabra
i = 0
while i < len(txt):
    for c in sorted(CONCEPTOS, key=len, reverse=True):
        if tuple(n(t) for t in txt[i:i + len(c)]) == c:
            for k in range(i, i + len(c)): concepto[k] = (i, i + len(c))
            i += len(c) - 1; break
    i += 1
# 3. frases: punto, dos puntos, punto y coma o hueco largo cierran frase; la coma, solo si la frase ya es larga
frases, f = [], []
for i, x in enumerate(w):
    f.append(i)
    fuerte = re.search(r"[.?!;:]$", txt[i]) or (i + 1 < len(w) and w[i + 1]["inicio"] - x["fin"] > 0.35)
    if fuerte or (txt[i].endswith(",") and len(f) >= 2):
        frases.append(f); f = []
if f: frases.append(f)
# una palabra suelta por una pausa («Y…», «que…») se junta con la frase siguiente
j = []
for f in frases:
    if j and len(j[-1]) == 1 and not re.search(r"[.?!]$", txt[j[-1][-1]]): j[-1] = j[-1] + f
    else: j.append(f)
frases = j
CORTAS = {"de", "la", "el", "y", "en", "a", "que", "los", "las", "con", "del", "al", "por", "su", "se", "un", "una", "o", "es", "lo", "como", "para", "sus", "nuestro", "nuestros", "esa", "ese", "esos", "esas", "estos", "todo", "todos", "muy", "mas", "si"}
def coste(b):
    if concepto[b[0]] and concepto[b[0]][0] < b[0]: return 1e6  # parte un concepto
    if concepto[b[-1]] and concepto[b[-1]][1] > b[-1] + 1: return 1e6
    c = {3: 0, 2: 1.2, 4: 1.6, 5: 3, 1: 9}[len(b)]
    if len(b) > 1 and n(txt[b[-1]]) in CORTAS and not re.search(r"[.,;:?!]$", txt[b[-1]]): c += 2.5
    if sum(len(txt[k]) for k in b) + len(b) - 1 > 26: c += 4  # que quepa en una línea
    return c
bloques = []
for f in frases:
    k = len(f); mejor = [(0, [])] + [(1e12, [])] * k
    for i in range(1, k + 1):
        for t in (1, 2, 3, 4, 5):
            if t <= i and t <= 4 + (concepto[f[i - 1]] is not None) and mejor[i - t][0] + coste(f[i - t:i]) < mejor[i][0]:
                mejor[i] = (mejor[i - t][0] + coste(f[i - t:i]), mejor[i - t][1] + [f[i - t:i]])
    bloques += mejor[k][1]
out = []
for b in bloques:
    marca = next((concepto[k] for k in b if concepto[k]), None)  # un concepto resaltado por línea
    toks = []
    for k in b:
        t = txt[k]
        if marca and marca[0] <= k < marca[1]:
            m = re.match(r"^(.*?)([.,;:?!]*)$", t); t = f"*{m.group(1)}*{m.group(2)}"
        toks.append(t)
    out.append(" ".join(toks))
open(os.path.join(P, "subtitulos.txt"), "w").write("\n".join(out) + "\n")
from collections import Counter
print(len(out), "bloques;", Counter(len(b) for b in bloques))
