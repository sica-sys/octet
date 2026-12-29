"""Examen du PC par Octet : lecture seule, sans mot de passe, rien n'est envoyé nulle part."""
import os, shutil, subprocess, time

def cmd(*a, t=12):
    try: return subprocess.run(a, capture_output=True, text=True, timeout=t, env={**os.environ, "LC_ALL": "C"}).stdout.strip()
    except (OSError, subprocess.TimeoutExpired): return None

def disque():
    d = shutil.disk_usage(os.path.expanduser("~")); p = d.free * 100 // d.total
    return p >= 10, f"Disque : {d.free // 10**9} Go libres ({p} %)", "Fais un peu de ménage."
def mises_a_jour():
    s = cmd("apt", "list", "--upgradable", t=30)
    if s is None: return None
    n = s.count("upgradable from"); return n < 30, f"Mises à jour : {n or 'aucune'} en attente", "Pense à les installer."
def pare_feu():
    try: voulu = "ENABLED=yes" in open("/etc/ufw/ufw.conf").read()
    except OSError: return None
    ok = voulu and cmd("systemctl", "is-active", "ufw") == "active"; return ok, "Pare-feu : " + ("actif" if ok else "éteint"), "Active-le avec : sudo ufw enable"
def sauvegarde():
    try: j = int((time.time() - int(open(os.path.expanduser("~/.local/state/sauvegarde-derniere")).read())) // 86400)
    except (OSError, ValueError): return None
    return j <= 7, "Sauvegarde : " + ("aujourd'hui" if j < 1 else f"il y a {j} jour{'s' * (j > 1)}"), "Branche ton disque de sauvegarde."
def services():
    a, b = cmd("systemctl", "--failed", "--no-legend", "--plain"), cmd("systemctl", "--user", "--failed", "--no-legend", "--plain")
    if a is None or b is None: return None
    n = len((a + "\n" + b).split("\n")) - (a == "") - (b == ""); return n == 0, f"Services : {n or 'aucun'} en panne", "Regarde la page Santé."
def redemarrage():
    r = os.path.exists("/var/run/reboot-required"); return not r, "Redémarrage : " + ("nécessaire" if r else "pas nécessaire"), "Redémarre quand tu peux."

def tout():
    """Liste de (ok, texte, conseil). Ce qui n'a pas pu être lu n'apparaît pas."""
    return [r for r in (f() for f in (disque, mises_a_jour, pare_feu, sauvegarde, services, redemarrage)) if r]

if __name__ == "__main__":
    for ok, t, c in tout(): print("✓" if ok else "!", t, "" if ok else "→ " + c)
