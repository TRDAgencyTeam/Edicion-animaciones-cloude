# palabras.json → subtitulos.txt: una sola línea de 3 palabras por bloque (2 o 4 solo al final de una frase), sin comas ni puntos
import json, re, os, unicodedata
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
w = json.load(open(os.path.join(P, "palabras.json")))["palabras"]
n = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode())
CLAVES = {"bim", "cde", "ascend", "inteligencia", "diplomados", "diplomado", "certificados", "diplomas", "transformacion", "infraestructura", "acompanamiento", "clausura", "diploma", "sara", "eficientes", "centralizados", "idu", "pionera", "contenta", "contentos", "evolucionando"}
# frases: se parten en puntuación o en un hueco largo
frases, f = [], []
for i, x in enumerate(w):
    f.append(x)
    if re.search(r"[.,;:?!]$", x["texto"]) or (i + 1 < len(w) and w[i + 1]["inicio"] - x["fin"] > 0.35):
        frases.append(f); f = []
if f: frases.append(f)
# una frase de una palabra sola («Hola,») se junta con la siguiente
j = []
for f in frases:
    if j and len(j[-1]) == 1: j[-1] = j[-1] + f
    else: j.append(f)
frases = j
CORTAS = {"de", "la", "el", "y", "en", "a", "que", "los", "las", "con", "del", "al", "por", "su", "se", "un", "una", "o", "es", "lo", "como", "para", "sus", "nuestro", "nuestros", "esa", "ese", "esos", "esas", "estos", "todo", "todos"}
def coste(b):
    c = {3: 0, 2: 1.2, 4: 1.6, 1: 6}[len(b)]
    if len(b) > 1 and n(b[-1]["texto"]) in CORTAS: c += 2.5  # no acabar la línea en «de», «el», «que»…
    if sum(len(x["texto"]) for x in b) + len(b) - 1 > 24: c += 4  # que quepa en una línea
    return c
bloques = []
for f in frases:
    # la mejor partición de la frase en líneas de 2 a 4 palabras (3 si se puede)
    k = len(f); mejor = [(0, [])] + [(1e9, [])] * k
    for i in range(1, k + 1):
        for t in (1, 2, 3, 4):
            if t <= i and mejor[i - t][0] + coste(f[i - t:i]) < mejor[i][0]:
                mejor[i] = (mejor[i - t][0] + coste(f[i - t:i]), mejor[i - t][1] + [f[i - t:i]])
    bloques += mejor[k][1]
out = []
for b in bloques:
    toks, clave = [], False
    for x in b:
        t = re.sub(r"[.,;:]+$", "", x["texto"])
        if not clave and n(t) in CLAVES:
            t, clave = f"*{t}*", True
        toks.append(t)
    out.append(" ".join(toks))
open(os.path.join(P, "subtitulos.txt"), "w").write("\n".join(out) + "\n")
from collections import Counter
print(len(out), "bloques;", Counter(len(b) for b in bloques))
