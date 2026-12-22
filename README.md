# Ruang SKD · Latihan CPNS 2026

Situs statis untuk GitHub Pages. Paket A–F masing-masing berisi **110 soal** dalam urutan **30 TWK, 35 TIU, dan 45 TKP**. Satu file paket dipakai untuk empat mode. Paket yang sama pada mode TWK, TIU, atau TKP mengambil bagian yang bersesuaian dari SKD Lengkap.

Contoh satu soal TWK di dalam `questions`:

```json
{
  "id": 1,
  "section": "twk",
  "topic": "Integritas",
  "question": "Petugas menemukan satu angka laporan berbeda dari bukti transaksi. Apa langkah awal yang tepat?",
  "options": [
    "Memeriksa bukti dan mencatat dasar koreksi.",
    "Menyesuaikan angka agar target tercapai.",
    "Menghapus baris yang berbeda.",
    "Menunggu sampai laporan selesai dibagikan.",
    "Menyalin angka dari laporan lama."
  ],
  "answer": 0,
  "explanation": "Pemeriksaan bukti memastikan koreksi dapat ditelusuri dan dipertanggungjawabkan.",
  "tip": "Bandingkan data dengan bukti sebelum mengubah laporan."
}
```

Contoh urutan bobot TKP `"scores": [2, 5, 4, 1, 3]` dengan `"answer": 1`. Jika memperbaiki soal, kunci, atau bobot paket yang sudah terbit, naikkan `revision` paket itu supaya sesi lama dan kunci baru tidak tercampur.

## Jalankan dan periksa di komputer

Buka PowerShell di folder situs, lalu jalankan:

```powershell
python scripts/cek-paket.py
python -m http.server 8080 --bind 127.0.0.1
```

Buka [http://127.0.0.1:8080](http://127.0.0.1:8080). Tekan **Ctrl+C** di PowerShell untuk menghentikan server. Perintah pertama memeriksa komposisi, urutan nomor, opsi, kunci, bobot TKP, pembahasan, dan keberadaan gambar. Ketika menjalankan dari komputer, buka situs melalui alamat server agar data JSON dapat dimuat browser.

## Struktur folder

| Lokasi | Isi |
| --- | --- |
| `index.html` | Halaman utama dan navigasi situs |
| `assets/styles.css` | Gaya dan tata letak responsif |
| `assets/*.js` | Halaman, alur simulasi, penyimpanan sesi, dan pembahasan |
| `assets/soal/` | Gambar soal per paket |
| `data/materi.js` | Materi, langkah pengerjaan, dan contoh |
| `data/paket.json` | Daftar paket yang tampil |
| `data/paket/paket-*.json` | Soal, opsi, kunci, bobot, dan pembahasan per paket |
| `scripts/cek-paket.py` | Pemeriksaan paket sebelum unggah |

Durasi latihan per subtes adalah TWK 25 menit, TIU 35 menit, dan TKP 40 menit. SKD Lengkap memakai 100 menit sebagai pilihan awal, dengan opsi 130 menit untuk latihan durasi yang sesuai bagi pelamar disabilitas sensorik netra pada kebutuhan khusus penyandang disabilitas. Sesi berjalan dan hasil terakhir disimpan di browser yang digunakan. Karena situs bersifat statis, file data termasuk kunci dapat diakses dari repositori. Di antarmuka, kunci dan pembahasan terbuka setelah sesi selesai.
