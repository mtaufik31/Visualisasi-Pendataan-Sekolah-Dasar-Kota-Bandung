<h1 align="center">
  <img src="logo.svg" width="50" alt=""><br>
  EduBandung
</h1>

<p align="center">
  <strong>Dashboard Sekolah Dasar Kota Bandung</strong><br>
  Proyek Data Warehouse · Kelompok 5 · Tahun ajaran 2020/2021–2023/2024
</p>

<p align="center">
  <a href="#cara-menjalankan">Cara menjalankan</a> ·
  <a href="#fitur-dashboard">Fitur dashboard</a> ·
  <a href="#jelajahi-cicendo">Jelajahi Cicendo</a> ·
  <a href="#data-dan-perhitungan">Data dan perhitungan</a> ·
  <a href="#panduan-teknis">Panduan teknis</a>
</p>

Di mana saja SD negeri dan swasta tersebar di Kota Bandung? Berapa sekolah yang tercatat di satu kecamatan pada semester tertentu? **EduBandung** menghubungkan peta, grafik, dan daftar sekolah agar kamu bisa menelusuri data dari tingkat kota hingga satu sekolah.

<p align="center">
  <a href="Pratinjau/Jumlah.png"><img src="Pratinjau/Jumlah.png" width="37%" alt="Tab Jumlah dengan peta, peringkat wilayah, dan catatan per semester"></a>
  <a href="Pratinjau/Persentase.png"><img src="Pratinjau/Persentase.png" width="44%" alt="Tab Persentase dengan empat diagram lingkaran"></a>
  <a href="Pratinjau/Ponsel.png"><img src="Pratinjau/Ponsel.png" width="15%" alt="Dashboard EduBandung di layar ponsel"></a>
  <br>
  <sub>Klik gambar untuk memperbesar tampilan Jumlah, Persentase, atau versi ponsel.</sub>
</p>

| Sekolah unik | Catatan | Kecamatan | Kelurahan | Semester |
| :---: | :---: | :---: | :---: | :---: |
| **475** | **3.716** | **30** | **138** | **8** |

## Cara menjalankan

**Klik dua kali `index.html` di folder `Kelompok 5`** dan buka dengan Chrome atau Edge. Biarkan berkas JavaScript, CSS, dan SVG di folder yang sama. Jika kamu menerima [EduBandung-Laragon.zip](EduBandung-Laragon.zip), ekstrak seluruh isinya dulu, lalu buka `edubandung/index.html`.

Dashboard langsung berjalan di browser tanpa instalasi, server, atau database. Peta **Wilayah** dan semua grafik bisa dipakai tanpa internet. Hanya lapisan **Jalan** yang membutuhkan koneksi.

<details>
<summary><strong>Menjalankan lewat Laragon (opsional)</strong></summary>

1. Ekstrak [EduBandung-Laragon.zip](EduBandung-Laragon.zip) dan salin folder `edubandung` ke `C:\laragon\www\` atau direktori web Laragon milikmu. Jika nama folder sudah dipakai, pilih nama lain agar berkas lama tetap aman.
2. Pastikan halaman utama berada di `C:\laragon\www\edubandung\index.html`.
3. Buka Laragon dan jalankan **Apache** atau klik **Start All**. MySQL, PHP, Composer, dan npm tidak diperlukan.
4. Buka [http://localhost/edubandung/](http://localhost/edubandung/). Sesuaikan alamat jika nama folder atau port Apache berbeda, misalnya `http://localhost:8080/edubandung/`.
5. Pada tab **Jumlah**, cocokkan angka di empat kartu dengan tabel di atas. Pindah ke **Persentase** untuk melihat komposisi data.

</details>

<details>
<summary><strong>Jika dashboard belum tampil dengan benar</strong></summary>

| Gejala | Yang perlu diperiksa |
| --- | --- |
| Halaman menampilkan 404 | Pastikan Apache aktif, port sesuai, dan folder `edubandung` tidak bersarang dua kali. |
| Angka, grafik, atau ilustrasi hilang | Ekstrak semua berkas, aktifkan JavaScript, lalu tekan <kbd>Ctrl</kbd> + <kbd>F5</kbd>. |
| Tidak ada data yang cocok | Klik **Reset** di sebelah **Filter** untuk menghapus pencarian dan semua pilihan. |
| Lapisan Jalan gagal dimuat | Periksa koneksi internet. Peta akan kembali ke lapisan **Wilayah**. |

</details>

## Fitur dashboard

| Yang ingin kamu ketahui | Cara menemukannya |
| --- | --- |
| Berapa SD yang tercatat di suatu wilayah? | Di tab **Jumlah**, buka **Filter**, pilih kecamatan atau kelurahan, lalu baca kartu **Sekolah unik**. |
| Berapa porsi SD negeri dan swasta pada satu semester? | Pilih tahun ajaran dan semester, lalu buka **Persentase** → **Negeri dan swasta**. |
| Bagaimana sebaran sekolah di peta? | Buka **Peta Sekolah** → **Daftar sekolah**. Pilih nama untuk memperbesar lokasi, lalu klik **Filter sekolah ini** untuk melihat datanya di seluruh grafik. |
| Bagaimana mencari satu sekolah? | Tekan <kbd>/</kbd> lalu ketik nama atau Nomor Pokok Sekolah Nasional (NPSN). Coba `20245034` untuk menemukan SDN 250 Jakapurwa Kota Bandung. |
| Wilayah mana yang punya catatan terbanyak? | Pilih **Wilayah**. Atur **Top 10**, **Semua**, atau **Kustom** pada grafik yang ingin dibandingkan. |

Klik batang, kotak pada *treemap*, irisan diagram, atau baris legenda untuk menyaring **kedua tab**. Klik **×** untuk melepas satu pilihan. **Reset** menghapus seluruh filter dan mengembalikan batas awal tiap grafik.

Pengaturan **Top N** hanya memengaruhi grafik yang kamu ubah. Pilih **Kustom** untuk memasukkan jumlah kategori. Untuk melihat grafik lebih besar, klik ikon panah diagonal dan tekan <kbd>Esc</kbd> untuk kembali.

## Jelajahi Cicendo

**Mengapa batang Cicendo menunjukkan 214, sementara kartu sekolah hanya menunjukkan 28?** Setiap sekolah bisa tercatat sekali per semester. Kartu **Sekolah unik** menghitung setiap NPSN sekali selama periode yang dipilih.

1. Buka **Jumlah** dan klik **Reset**. Pada grafik **Peringkat kecamatan**, klik batang **Cicendo**.
2. Perhatikan kartu di atas peta. Ada **28 sekolah unik** dengan **214 catatan** di **6 kelurahan** selama delapan semester.
3. Buka **Filter** dan pilih semester **2023/2024 - Smt 2**. Kini ada **23 sekolah unik** dan **23 catatan**.
4. Pindah ke **Persentase**. Dari 23 sekolah yang tercatat pada semester itu, **13 negeri** dan **10 swasta**.

> **Tips membaca data**  
> Pilih satu semester untuk membandingkan jumlah sekolah antarwilayah pada waktu yang sama. Selisih jumlah catatan antarsemester saja belum cukup untuk menyimpulkan ada sekolah yang dibuka atau ditutup.

## Data dan perhitungan

EduBandung menyajikan hasil pengolahan tabel fakta `fakta_sekolah_dasar_bandung`. Setiap baris mewakili satu pasangan **NPSN dan semester**. Dashboard membaca salinan data lokal di [data.js](data.js) dan menghitung ulang indikator saat filter berubah.

**Mengapa porsi Cicendo bisa 5,8% sekaligus 12,1%?** Tanpa filter, kartu kecamatan tertinggi membandingkan 214 catatan Cicendo dengan **3.716** catatan seluruh kota. Diagram **Komposisi kecamatan** memakai **1.773** catatan dari sepuluh kecamatan teratas. Pilih **Semua** pada diagram agar dasar perhitungannya sama dengan kartu.

<details>
<summary><strong>Dari Excel dan Tableau ke dashboard web</strong></summary>

Skrip `siapkan.py` di folder induk mencocokkan nama kolom dan isi setiap baris Excel `*DatasetETLClean.xlsx` dengan data di dalam paket Tableau `.twbx`. Skrip memeriksa keunikan ID dan pasangan NPSN–periode, kelengkapan baris, serta rentang koordinat sebelum menulis data dan palet warna ke `data.js`.

| Kelompok | Kolom pada tabel sumber |
| --- | --- |
| Identitas | `id_record`, `npsn`, `nama_sekolah`, `status_sekolah` |
| Wilayah | `nama_kota`, `kode_kecamatan_bps`, `nama_kecamatan`, `kode_kelurahan_bps`, `nama_kelurahan` |
| Waktu | `periode`, `tahun_ajaran`, `semester`, `tahun` |
| Ukuran | `jumlah_sekolah`, `total_sekolah`, `Total Seluruh Sekolah`, `Persentase Sekolah` |
| Lokasi | `latitude`, `longitude` |

Dari 19 kolom sumber, skrip mengambil 12 kolom untuk web. Setiap baris memiliki `jumlah_sekolah` sebesar 1 dan bobot `Persentase Sekolah` sebesar 100 dibagi jumlah baris. Diagram lingkaran membagi total bobot tiap kategori dengan total bobot kategori yang tampil.

</details>

<details>
<summary><strong>Sembilan visualisasi dan angka acuan tanpa filter</strong></summary>

| Tab | Visualisasi | Hasil awal |
| --- | --- | --- |
| Jumlah | Sebaran sekolah | 475 sekolah pada 474 titik peta |
| Jumlah | Peringkat kecamatan | Cicendo menempati peringkat pertama dari 30 kecamatan dengan 214 catatan |
| Jumlah | Peringkat kelurahan | Cijerah memimpin dengan 70 catatan, 20 kelurahan ditampilkan |
| Jumlah | Status sekolah | 2.158 catatan negeri dan 1.558 swasta |
| Jumlah | Catatan per semester | 416–475 catatan per semester |
| Persentase | Negeri dan swasta | 58,07% negeri dan 41,93% swasta |
| Persentase | Komposisi per semester | 8 semester dengan persentase hingga tiga angka desimal |
| Persentase | Komposisi kecamatan | 10 kecamatan teratas, total 1.773 catatan |
| Persentase | Komposisi kelurahan | 10 kelurahan teratas, total 550 catatan |

Jika jumlah catatan sama pada batas peringkat kelurahan, grafik batang menggunakan urutan nama dan diagram lingkaran menggunakan kode BPS. Warna batang dan *treemap* mengikuti skala nilai dari kuning emas `#F4D166` hingga merah bata `#9E3A26`. Diagram lingkaran memakai warna kategori dari Tableau.

</details>

<details>
<summary><strong>Mengapa jumlah titik peta berbeda dari jumlah sekolah?</strong></summary>

Peta menghitung rata-rata koordinat tiap sekolah per kelurahan dari semester yang dipilih. Sebanyak 47 NPSN memiliki lebih dari satu pasangan koordinat. SD Al-Quran dan SDN 248 Sindangsari Kota Bandung masing-masing tercatat di dua kelurahan. Dari 477 pasangan sekolah dan kelurahan, beberapa posisi berimpit sehingga muncul 474 titik.

Klik titik untuk melihat nama, NPSN, status, wilayah, jumlah semester, dan koordinat. Gunakan tombol panah untuk menggeser peta, <kbd>+</kbd> atau <kbd>−</kbd> untuk mengubah skala, dan tombol pemusat untuk kembali ke tampilan awal.

Lapisan **Wilayah** memakai [batas Kota Bandung](https://github.com/tryfatur/geojson-bandung/blob/master/3273-kota-bandung.json) yang disederhanakan untuk orientasi. Lapisan **Jalan** memakai peta [CARTO](https://carto.com/attributions) berbasis [OpenStreetMap](https://www.openstreetmap.org/copyright). Koordinat sekolah berasal dari data sumber.

</details>

## Panduan teknis

Website ini menggunakan HTML, CSS, JavaScript, SVG, dan Canvas. **Node.js hanya diperlukan untuk menjalankan pengujian** dari folder `Kelompok 5`.

```powershell
node uji.js
```

Jika semua pemeriksaan berhasil, terminal menampilkan `Lulus — 7 KPI, 9 visualisasi, Top N, filter dan koordinat.`

<details>
<summary><strong>Struktur berkas dan pembaruan data</strong></summary>

| Berkas | Fungsi |
| --- | --- |
| [index.html](index.html) dan [style.css](style.css) | Struktur halaman dan tata letak untuk desktop serta ponsel |
| [app.js](app.js) | Pencarian, filter, navigasi, dan pembaruan kartu indikator |
| [data.js](data.js) dan [model.js](model.js) | Data lokal, warna, pengelompokan, peringkat, dan perhitungan indikator |
| [charts.js](charts.js) | Grafik batang, *treemap*, diagram lingkaran, dan kontrol Top N |
| [map.js](map.js) dan [bandung.js](bandung.js) | Interaksi peta, proyeksi koordinat, dan batas kota |
| [logo.svg](logo.svg) dan [bandung-senja.svg](bandung-senja.svg) | Logo EduBandung dan ilustrasi Gedung Sate |
| [uji.js](uji.js) | Pengujian perhitungan terhadap angka acuan |

Untuk memperbarui data, jalankan `python siapkan.py` di **folder induk** yang berisi skrip, satu paket `.twbx`, dan satu berkas `*DatasetETLClean.xlsx`. Setelah validasi berhasil, salin `data.js` yang dihasilkan ke folder `Kelompok 5` dan jalankan kembali `node uji.js`. Jika periode atau isi dataset berubah, cocokkan hasilnya dengan sumber baru sebelum memperbarui angka acuan. Salin juga data yang sudah diperiksa ke folder Laragon atau buat ulang ZIP jika akan dibagikan.

</details>

---

<p align="center">
  <strong>Kelompok 5 · Data Warehouse</strong><br>
  Kaiza Tarina Rahayu &amp; Muhammad Taufik Budiman
</p>
