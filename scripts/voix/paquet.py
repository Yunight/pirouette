"""Assemble les morceaux enregistrés en un seul fichier son et son index.

    python scripts/voix/paquet.py morceaux.json dossier src/data/voix/lettres

Coupe les silences, égalise le volume, et note quand commence chaque syllabe des mots découpés.
L'index : { morceau: [premier octet, octet de fin, [moments en secondes]?] }.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

RATE = 24000
FRAME = RATE // 100  # 10 ms


def key(text):
    """Comme clipKey dans src/lib/clip-plan.js."""
    text = re.sub(r'[«»"+]', " ", text.lower().replace("’", "'"))
    text = re.sub(r"\s+", " ", re.sub(r"\s*[.!?…:;,]+(\s+|$)", ", ", text))
    return re.sub(r"[,\s]+$", "", text).strip()


def level(sound):
    n = len(sound) // FRAME
    return np.sqrt((sound[: n * FRAME].reshape(n, FRAME) ** 2).mean(1) + 1e-12)


def trim(sound):
    # L'anglais finit souvent par un souffle très faible (« cake », « milk ») : il faut le garder.
    faint = target.name == "en"
    lv, peak = level(sound), np.abs(sound).max()
    first, last = np.flatnonzero(lv > (0.01 if faint else 0.02) * peak)[0], np.flatnonzero(lv > (0.004 if faint else 0.02) * peak)[-1]
    start, end = max(0, first - 4) * FRAME, (last + 9) * FRAME
    sound = sound[start:end].copy()
    fade = np.linspace(0, 1, FRAME)
    sound[:FRAME] *= fade
    sound[-FRAME:] *= fade[::-1]
    return sound


def last_word(sound):
    """La fin de « Écoute bien ce mot : lapin. », après le dernier vrai silence."""
    sound = trim(sound)
    quiet = level(sound) < 0.03 * np.abs(sound).max()
    gaps, start = [], None
    for i, q in enumerate(quiet):
        if q and start is None:
            start = i
        elif not q and start is not None:
            gaps.append((i - start, i))
            start = None
    # Le « : » donne le plus long silence, dans la deuxième moitié.
    length, end = max(g for g in gaps if g[1] > len(quiet) * (0.5 if target.name == "en" else 0.35))
    assert length >= 10, "pas de silence avant le mot"
    return sound[max(0, end - 4) * FRAME:]


def slower(sound, letters):
    """Une langue nouvelle s'écoute lentement : au moins 0,1 s par lettre latine, 0,35 s par caractère chinois."""
    wanted = letters * (0.35 if target.name == "zh" else 0.1)
    tempo = max(0.75, min(1, len(sound) / RATE / wanted))
    if tempo > 0.97:
        return sound
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-af", f"atempo={tempo:.3f}", "-f", "f32le", "-"],
        input=sound.astype(np.float32).tobytes(), stdout=subprocess.PIPE, check=True).stdout
    return np.frombuffer(out, np.float32).copy()


def even(sound):
    """Même volume pour tous : la moyenne des moments où la voix parle."""
    lv = level(sound)
    voiced = np.sqrt((lv[lv > lv.max() * 0.2] ** 2).mean())
    return sound * min(0.12 / voiced, 0.92 / np.abs(sound).max())


def syllables(sound, count):
    """Les débuts de syllabes : après les creux les plus nets, espacés d'au moins 120 ms."""
    lv = np.convolve(level(sound), np.ones(3) / 3, "same")
    dips = []
    for i in np.argsort(lv):
        if 12 <= i <= len(lv) - 12 and all(abs(i - d) >= 18 for d in dips):
            left, right = lv[max(0, i - 25): i].max(), lv[i: i + 25].max()
            dips.append(i)
            if min(left, right) < 0.2 * lv.max():
                dips.pop()
        if len(dips) == count - 1:
            break
    starts = [0.0]
    for d in sorted(dips):
        after = d + int(np.argmax(lv[d:] > max(0.15 * lv.max(), 1.6 * lv[d])))
        starts.append(round(after / 100, 2))
    return starts


pieces = json.loads(Path(sys.argv[1]).read_text())
folder, target = Path(sys.argv[2]), Path(sys.argv[3])
target.parent.mkdir(parents=True, exist_ok=True)
data, index, failed = b"", {}, False
for piece in pieces:
    sound, rate = sf.read(folder / piece["file"])
    assert rate == RATE
    try:
        sound = trim(last_word(sound) if piece.get("cut") else sound)
        sound = even(slower(sound, len(piece["text"])) if target.name in ("en", "zh") else sound)
    except (AssertionError, ValueError) as error:
        print(f"À refaire : {piece['file']} {piece['text']} : {error}")
        failed = True
        continue
    mp3 = subprocess.run(
        ["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-",
         "-c:a", "libmp3lame", "-b:a", "40k", "-write_xing", "0", "-id3v2_version", "0", "-f", "mp3", "-"],
        input=sound.astype(np.float32).tobytes(), stdout=subprocess.PIPE, check=True).stdout
    entry = [len(data), len(data) + len(mp3)]
    k = key(piece["text"])
    assert k not in index, k
    if re.fullmatch(r"[^\s,]+(, [^\s,]+)+", k):
        entry.append(syllables(sound, k.count(",") + 1))
    index[k] = entry
    data += mp3
if failed:
    sys.exit("Effacer ces fichiers, puis relancer enregistrer.py avec une autre prise.")
target.with_suffix(".mp3").write_bytes(data)
target.with_suffix(".json").write_text(
    "{\n" + ",\n".join(f"{json.dumps(k, ensure_ascii=False)}:{json.dumps(v, separators=(',', ':'))}" for k, v in index.items()) + "\n}\n")
print(len(index), "morceaux,", len(data) // 1000, "ko")
