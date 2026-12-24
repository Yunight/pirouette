"""Enregistre l'anglais ou le chinois avec une voix du pays (Qwen3-TTS CustomVoice, licence Apache 2.0).

    python scripts/voix/enregistrer-langues.py en|zh morceaux.json dossier [prise]

Comme enregistrer.py : un fichier par morceau, ceux qui existent déjà sont gardés.
"""
import json
import sys
from pathlib import Path

import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

SPEAKER, LANGUAGE, STYLE = {
    "en": ("Aiden", "English", "Speak slowly and very clearly, with a warm smile, like a teacher talking to a five-year-old child."),
    "zh": ("Serena", "Chinese", "像幼儿园老师一样，对小朋友说话，温柔、亲切，说得慢而清楚。"),
}[sys.argv[1]]
LOT = 6

pieces = {p["file"]: p.get("spoken", p["text"]) for p in json.loads(Path(sys.argv[2]).read_text())}
out = Path(sys.argv[3])
out.mkdir(parents=True, exist_ok=True)
torch.manual_seed(int(sys.argv[4]) if len(sys.argv) > 4 else 7)
todo = sorted((f for f in pieces if not (out / f).exists()), key=lambda f: len(pieces[f]))

model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice", device_map="cpu", dtype=torch.bfloat16)
model.model.float()  # beaucoup de processeurs calculent mal en bfloat16
for start in range(0, len(todo), LOT):
    lot = todo[start:start + LOT]
    sounds, rate = model.generate_custom_voice(
        text=[pieces[f] for f in lot], language=[LANGUAGE] * len(lot), speaker=[SPEAKER] * len(lot),
        instruct=[STYLE] * len(lot), max_new_tokens=90,
    )
    for f, sound in zip(lot, sounds):
        sf.write(out / f, sound, rate)
    print(start + len(lot), "/", len(todo), flush=True)
