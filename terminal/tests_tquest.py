"""Joue toutes les missions avec leur solution et vérifie qu'elles se terminent."""
from monde import Monde
from missions import CHAPITRES, DEFIS, SAC

def joue(m, mi, trace=False):
    for c in mi["solution"]:
        out = m.executer(c)
        if trace: print("  $", c, "->", out[:3])
    return mi["test"](m)

ok = True
for k, ch in enumerate(CHAPITRES):
    m = Monde(ch["arbre"], hote=ch["hote"], reseau=ch.get("reseau"))
    for mi in ch["missions"]:
        assert not mi["test"](m), f"déjà réussie avant de jouer : {mi['titre']}"
        r = joue(m, mi)
        print(f"ch{k+1} {mi['titre']:<22} {'OK' if r else 'RATÉ'}")
        if not r: ok = False; joue(Monde(ch["arbre"]), mi, True)
for d in DEFIS:
    m = Monde(SAC); r = joue(m, d); print(f"défi {d['titre']:<22} {'OK' if r else 'RATÉ'}"); ok &= r
m = Monde(CHAPITRES[0]["arbre"])
for c in ["ls nulle", "cd lisez-moi.txt", "cat cave", "foo", 'echo "a', "ls | grep cave", "ls -l ~"]:
    print("$", c, "->", m.executer(c))
# les dossiers de Camille : un mauvais code refusé, puis chaque code ouvre son dossier et sa mission se termine
from missions import DOSSIERS_CAMILLE, MISSION_CODE, monde_camille
m = monde_camille([]); m.executer("deverrouille FAUX-00"); ok &= m.ouvert is None
for d in DOSSIERS_CAMILLE:
    m = monde_camille([x["code"] for x in DOSSIERS_CAMILLE[:d["n"] - 1]])
    ok &= not MISSION_CODE["test"](m)
    m.executer("deverrouille " + d["code"].lower()); ok &= MISSION_CODE["test"](m)
    m.journal, m.reponse = [], None
    ok &= not d["mission"]["test"](m)
    r = joue(m, d["mission"]); print(f"camille {d['nom']:<22} {'OK' if r else 'RATÉ'}"); ok &= r
print("TOUT OK" if ok else "PROBLÈME")
