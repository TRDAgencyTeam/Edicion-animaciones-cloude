# palabras.json → subtitulos.txt: una línea de 3 o 4 palabras por bloque, sin comas ni puntos, con una clave de marca
import json, re, os, unicodedata
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
w = json.load(open(os.path.join(P, "palabras.json")))["palabras"]
n = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode())
CLAVES = {"bim", "cde", "ascend", "inteligencia", "artificial", "diplomados", "diplomado", "certificados", "diplomas", "transformacion", "digital", "infraestructura", "acompanamiento", "clausura", "diploma", "sara", "eficientes", "centralizados", "idu", "pionera", "contenta", "contentos", "evolucionando"}
CORTAS = {"de", "la", "el", "y", "en", "a", "que", "los", "las", "con", "del", "al", "por", "su", "se", "un", "una", "o", "es", "lo", "sí"}
bloques, b = [], []
for i, x in enumerate(w):
    b.append(x)
    fin_frase = bool(re.search(r"[.,;:?!]$", x["texto"]))
    hueco = i + 1 < len(w) and w[i + 1]["inicio"] - x["fin"] > 0.35
    larga = sum(len(y["texto"]) for y in b) > 20
    if fin_frase or hueco or len(b) >= 4 or (len(b) >= 3 and larga):
        # no dejar una palabra corta colgando al final del bloque
        if len(b) > 2 and n(b[-1]["texto"]) in CORTAS and not fin_frase and not hueco:
            bloques.append(b[:-1]); b = [b[-1]]
        else:
            bloques.append(b); b = []
if b: bloques.append(b)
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
print(len(out), "bloques; máx palabras", max(len(b) for b in bloques)); print("\n".join(out[:25]))
