"""Periksa kelengkapan paket SKD. Jalankan dengan Python 3 tanpa pustaka tambahan."""
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
COUNTS = {"twk": 30, "tiu": 35, "tkp": 45}
FIGURE_PATH = re.compile(r"assets/soal/[a-z0-9/_-]+\.(?:webp|png|jpg|jpeg)", re.I)


def read_json(relative):
    return json.loads((ROOT / relative).read_text(encoding="utf-8"))


def nonempty(text):
    return isinstance(text, str) and bool(text.strip())


def check_pack(code):
    pack = read_json(f"data/paket/paket-{code.lower()}.json")
    errors = []
    if pack.get("id") != code or type(pack.get("revision")) is not int or pack["revision"] < 1:
        errors.append("ID atau revision paket perlu diperiksa")
    questions = pack.get("questions")
    if not isinstance(questions, list) or len(questions) != sum(COUNTS.values()):
        return errors + ["jumlah soal harus 110"]
    for index, q in enumerate(questions, 1):
        if not isinstance(q, dict):
            errors.append(f"soal {index}: format harus objek JSON")
            continue
        section = "twk" if index <= 30 else "tiu" if index <= 65 else "tkp"
        options = q.get("options")
        answer = q.get("answer")
        if q.get("id") != index or q.get("section") != section:
            errors.append(f"soal {index}: nomor atau subtes tidak sesuai urutan")
        if not nonempty(q.get("question")) or not nonempty(q.get("explanation")):
            errors.append(f"soal {index}: pertanyaan dan pembahasan wajib diisi")
        if not isinstance(options, list) or len(options) != 5 or not all(map(nonempty, options)):
            errors.append(f"soal {index}: wajib ada lima pilihan dengan isi")
        elif len({value.strip() for value in options}) != 5:
            errors.append(f"soal {index}: pilihan memuat isi ganda")
        valid_answer = type(answer) is int and 0 <= answer < 5
        if not valid_answer:
            errors.append(f"soal {index}: kunci harus angka 0 sampai 4")
        if section == "tkp":
            scores = q.get("scores")
            if (not isinstance(scores, list) or len(scores) != 5 or
                    not all(type(score) is int for score in scores) or
                    sorted(scores) != [1, 2, 3, 4, 5] or not valid_answer or scores[answer] != 5):
                errors.append(f"soal {index}: bobot TKP harus 1–5 dan bobot kunci harus 5")
        figure = q.get("figure")
        if figure and (not isinstance(figure, str) or not FIGURE_PATH.fullmatch(figure) or not (ROOT / figure).is_file()):
            errors.append(f"soal {index}: lokasi gambar salah atau file belum ada")
    return errors


def main():
    catalog = read_json("data/paket.json")
    ids = [item.get("id") for item in catalog] if isinstance(catalog, list) else []
    if not ids or any(not isinstance(code, str) or not re.fullmatch(r"[A-Z]{1,3}", code) for code in ids) or len(set(ids)) != len(ids):
        sys.exit("Katalog harus memuat kode paket yang unik, misalnya A, B, atau AA.")
    failed = False
    for code in ids:
        try:
            errors = check_pack(code)
        except (OSError, ValueError) as error:
            errors = [str(error)]
        failed |= bool(errors)
        print(f"Paket {code} · {'perlu diperbaiki' if errors else '110 soal lengkap'}")
        for error in errors:
            print("  " + error)
    sys.exit(int(failed))


if __name__ == "__main__":
    main()
