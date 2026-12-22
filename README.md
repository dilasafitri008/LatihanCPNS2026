# Ruang SKD · Latihan CPNS 2026

Situs statis untuk GitHub Pages. Paket A–F masing-masing berisi **110 soal** dalam urutan **30 TWK, 35 TIU, dan 45 TKP**. Satu file paket dipakai untuk empat mode. Paket yang sama pada mode TWK, TIU, atau TKP mengambil bagian yang bersesuaian dari SKD Lengkap.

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
