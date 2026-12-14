"""Bangun bank.gs dari bank.json + mapping CDN gambar. Jalankan: python3 -I scripts/build_bank_gs.py"""
import json, os

SRC = "/Users/yazidhilmi/Documents/Edu/Fireside-chat/q-n-a/assets/holiday-program-pre-post-test"
bank = json.load(open(f"{SRC}/bank.json"))
cdn = json.load(open(f"{SRC}/data/img-cdn-mapping.json"))

def url(path):
    if not path:
        return None
    name = os.path.basename(path)
    if name not in cdn:
        raise SystemExit(f"gambar belum ada di CDN: {name}")
    return cdn[name]

out = []
for q in bank:
    out.append({
        "id": q["id"],
        "materi": q["session"].upper(),
        "tes": q["test"],
        "n": q["n"],
        "stem": q["stem"],
        "images": [url(p) for p in q.get("stemImages", [])],
        "options": [{"label": o["label"], "text": o.get("text") or "", "image": url(o.get("image"))} for o in q["options"]],
        "answer": q["answer"],
    })

body = json.dumps(out, ensure_ascii=False, indent=1)
open("bank.gs", "w").write(
    "/* Dibuat otomatis oleh scripts/build_bank_gs.py dari bank.json. Jangan diedit manual. */\n"
    "const TEST_BANK = " + body + ";\n"
)
print(len(out), "soal ditulis ke bank.gs")
