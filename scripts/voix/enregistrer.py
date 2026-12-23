"""Enregistre les morceaux avec la voix « Maîtresse » (Qwen3-TTS, licence Apache 2.0).

    pip install qwen-tts soundfile
    python scripts/voix/enregistrer.py morceaux.json reference.wav dossier [prise]

Un fichier par morceau, numéroté dans l'ordre de la liste ; ceux qui existent déjà sont gardés.
Sans carte graphique : 13 Go de mémoire, et environ 10 secondes par morceau.
"""
import json
import sys
from pathlib import Path

import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

REFERENCE = "Bonjour ! Je suis Pirouette, la petite chouette. On apprend en s'amusant ! Écoute bien, puis touche la bonne image."
LOT = 6

pieces = [p.get("spoken", p["text"]) for p in json.loads(Path(sys.argv[1]).read_text())]
out = Path(sys.argv[3])
out.mkdir(parents=True, exist_ok=True)
torch.manual_seed(int(sys.argv[4]) if len(sys.argv) > 4 else 7)
todo = sorted((i for i in range(len(pieces)) if not (out / f"{i:03}.wav").exists()), key=lambda i: len(pieces[i]))

model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.bfloat16)
model.model.float()  # beaucoup de processeurs calculent mal en bfloat16
prompt = model.create_voice_clone_prompt(ref_audio=sys.argv[2], ref_text=REFERENCE)[0]
for start in range(0, len(todo), LOT):
    lot = todo[start:start + LOT]
    texts = [pieces[i] for i in lot]
    longest = max(map(len, texts))
    sounds, rate = model.generate_voice_clone(
        text=texts, language=["French"] * len(lot), voice_clone_prompt=[prompt] * len(lot),
        max_new_tokens=24 + int(longest * 1.3),
    )
    for i, sound in zip(lot, sounds):
        sf.write(out / f"{i:03}.wav", sound, rate)
    print(start + len(lot), "/", len(todo), flush=True)
