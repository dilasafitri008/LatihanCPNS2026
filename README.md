# Ruang SKD · Latihan CPNS 2026

Situs statis untuk GitHub Pages. Paket A–F masing-masing berisi **110 soal** dalam urutan **30 TWK, 35 TIU, dan 45 TKP**. Satu file paket dipakai untuk empat mode. Paket yang sama pada mode TWK, TIU, atau TKP mengambil bagian yang bersesuaian dari SKD Lengkap.

## Terbitkan ulang di GitHub Pages

1. Ekstrak ZIP. Buka folder yang langsung berisi `index.html` dan folder `assets` serta `data`.
2. Siapkan salinan versi lama jika ingin menyimpannya. Di [repositori LatihanCPNS2026](https://github.com/dilasafitri008/LatihanCPNS2026), ganti file situs lama dengan **isi** folder baru. Letakkan `index.html` di tingkat teratas cabang `main`. Sertakan `.nojekyll` bila menggunakan Git atau GitHub Desktop. Hapus file situs lama yang sudah tidak diperlukan dalam commit penggantian yang sama. Pertahankan pengaturan yang masih digunakan repositori.
3. Di **Settings → Pages**, pilih **Deploy from a branch → main → /(root)** jika sumber terbit sebelumnya berbeda. Simpan pengaturan dan tunggu proses Pages selesai di tab **Actions**.
4. Buka [LatihanCPNS2026](https://dilasafitri008.github.io/LatihanCPNS2026/). Dari **Simulasi**, pilih satu paket. Cek halaman persiapan, klik **Mulai simulasi**, jawab satu soal, lalu akhiri untuk memeriksa pembahasan.

Dengan GitHub Desktop, buat perubahan di folder repositori yang sudah di-*clone*, tinjau daftar **Changes**, lalu **Commit to main** dan **Push origin**. Melalui web GitHub, unggah isi folder di **Add file → Upload files**, termasuk subfoldernya. Jika previu masih memuat versi sebelumnya, muat ulang setelah proses Pages berhasil.

[Dokumentasi pengaturan sumber GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Tambah Paket G atau paket berikutnya

1. Di `data/paket/`, salin **paket-f.json** menjadi **paket-g.json**. Ubah `"id": "F"` menjadi `"id": "G"` dan set `revision` menjadi `1` untuk paket baru.
2. Ganti seluruh soal di `questions`. Isi nomor 1–30 dengan `section: "twk"`, 31–65 dengan `"tiu"`, dan 66–110 dengan `"tkp"`. Pertahankan penomoran urut.
3. Tiap soal memiliki lima `options` berurutan A–E dan satu `explanation`. Indeks `answer` dimulai dari 0, sehingga A=0, B=1, C=2, D=3, E=4. Khusus TKP, isi juga `scores` berisi bobot A–E, masing-masing 1 sampai 5. Indeks `answer` menunjuk bobot 5. `topic` dan `tip` opsional.
4. Jika soal memakai gambar, simpan gambar di `assets/soal/g/`, lalu isi `figure`, misalnya `"assets/soal/g/figural-57.webp"`. Gunakan nama huruf kecil dan tanda hubung.
5. Tambahkan `{"id": "G"}` di bagian akhir `data/paket.json`. Sisipkan koma setelah entri sebelumnya. Unggah file paket, katalog yang diperbarui, dan gambar baru. Paket G muncul di SKD Lengkap, TWK, TIU, dan TKP. `index.html` cukup dipakai seperti biasa.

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
