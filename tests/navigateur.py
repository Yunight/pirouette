"""Lance tous les parcours Playwright de ce dossier, trois à la fois (voir README).

Un parcours qui échoue est relancé une fois, seul. S'il passe alors, il est signalé comme instable
sans bloquer ; s'il échoue encore, la vérification échoue."""
import os
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

here = Path(__file__).resolve()
# Tout fichier qui ouvre un navigateur est un parcours : un nouveau est pris en compte tout seul.
scripts = sorted(f for f in here.parent.glob("*.py") if f != here and "sync_playwright()" in f.read_text("utf-8"))
github = bool(os.getenv("GITHUB_ACTIONS"))


def run(script):
    start = time.monotonic()
    try:
        done = subprocess.run([sys.executable, script], stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                              text=True, encoding="utf-8", errors="replace", timeout=300)
        ok, output = done.returncode == 0, done.stdout
    except subprocess.TimeoutExpired:
        ok, output = False, "Arrêté après 5 minutes."
    print(f"{'✓' if ok else '✗'} {script.stem} ({time.monotonic() - start:.0f} s)", flush=True)
    if not ok:
        print(output, flush=True)
    return ok


def note(kind, message):
    print(f"::{kind}::{message}" if github else message, flush=True)


assert scripts, "Aucun parcours trouvé"
with ThreadPoolExecutor(3) as pool:
    results = list(pool.map(run, scripts))
broken = []
for script in (s for s, ok in zip(scripts, results) if not ok):
    if run(script):
        note("warning", f"{script.stem} : échec puis réussite, parcours instable")
    else:
        note("error", f"{script.stem} : échec deux fois de suite")
        broken.append(script.stem)
sys.exit(1 if broken else 0)
