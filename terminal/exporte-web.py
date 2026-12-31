#!/usr/bin/env python3
"""Fabrique jeux/js/tquest-donnees.js (la version navigateur) à partir de missions.py : les textes n'existent qu'à un seul endroit.
À relancer après chaque changement dans missions.py : python3 terminal/exporte-web.py"""
import json, os
from missions import CARNET, SYNTAXE, EXEMPLE, ECRIRE_MISSION, CHAPITRES, DEFIS, SAC, DOSSIERS_CAMILLE, MISSION_CODE, CENTRAL, DETAIL, LIRE, CONSEILS

ICI = os.path.dirname(os.path.realpath(__file__))
sans_test = lambda m: {k: v for k, v in m.items() if k != "test"}   # les vérifications sont dans jeux/js/tquest-tests.js
donnees = {
    "carnet": CARNET, "syntaxe": SYNTAXE, "exemple": EXEMPLE, "detail": DETAIL, "lire": LIRE, "conseils": CONSEILS, "ecrire": ECRIRE_MISSION, "sac": SAC, "central": CENTRAL,
    "chapitres": [{**c, "missions": [sans_test(m) for m in c["missions"]]} for c in CHAPITRES],
    "defis": [sans_test(m) for m in DEFIS],
    "dossiers": [{**d, "mission": sans_test(d["mission"])} for d in DOSSIERS_CAMILLE],
    "missionCode": sans_test(MISSION_CODE),
}
with open(os.path.join(ICI, "..", "jeux", "js", "tquest-donnees.js"), "w", encoding="utf-8") as f:
    f.write("// Fabriqué par terminal/exporte-web.py à partir de terminal/missions.py : ne pas modifier à la main.\n")
    f.write("const TQ = " + json.dumps(donnees, ensure_ascii=False, indent=1) + ";\nif (typeof module !== 'undefined') module.exports = TQ;\n")
print("jeux/js/tquest-donnees.js écrit")
