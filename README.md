<p align="center">
  <img src="bandung-senja.svg" width="100%" alt="Gedung Sate dan pegunungan Bandung saat senja">
</p>

<h1 align="center"><img src="logo.svg" width="36" alt=""> EduBandung</h1>

<p align="center">
  <strong>Visualisasi Pendataan Sekolah Dasar Kota Bandung</strong><br>
  Proyek Akhir Praktikum Data Warehouse · Kelompok 5
</p>

<p align="center">
  <a href="https://github.com/mtaufik31/Visualisasi-Pendataan-Sekolah-Dasar-Kota-Bandung/archive/refs/heads/master.zip"><strong>Unduh ZIP</strong></a> ·
  <a href="#cara-menjalankan">Cara menjalankan</a> ·
  <a href="#fitur-dashboard">Fitur</a> ·
  <a href="#jelajahi-cicendo">Contoh analisis</a> ·
  <a href="#data-dan-perhitungan">Data</a> ·
  <a href="#struktur-repositori">Berkas</a>
</p>

**EduBandung** adalah dashboard interaktif untuk menelusuri persebaran SD negeri dan swasta di Kota Bandung dari tahun ajaran **2020/2021 hingga 2023/2024**. Pilih satu semester untuk membandingkan jumlah sekolah antarkecamatan, lalu klik wilayah di grafik untuk melihat sekolahnya di peta.

| Sekolah unik | Catatan | Kecamatan | Kelurahan | Semester |
| :---: | :---: | :---: | :---: | :---: |
| **475** | **3.716** | **30** | **138** | **8** |

Satu sekolah bisa muncul di beberapa semester. **Sekolah unik** menghitung setiap NPSN satu kali, sedangkan **Total catatan** menghitung setiap semester saat sekolah itu tercatat.

## Cara menjalankan

1. Di halaman repositori, pilih **Code → Download ZIP** atau [unduh langsung dari branch `master`](https://github.com/mtaufik31/Visualisasi-Pendataan-Sekolah-Dasar-Kota-Bandung/archive/refs/heads/master.zip).
2. Ekstrak seluruh isi ZIP. Buka folder `Visualisasi-Pendataan-Sekolah-Dasar-Kota-Bandung-master`.
3. Klik dua kali `index.html` untuk membukanya di Chrome atau Edge. Biarkan semua berkas JavaScript, CSS, dan SVG di folder yang sama.
4. Di tab **Jumlah**, pastikan kartu **Sekolah unik** menampilkan **475** dan **Total catatan** menampilkan **3.716**.

Dashboard berjalan langsung di browser tanpa instalasi tambahan, server, atau database. Semua grafik dan peta **Wilayah** bisa digunakan secara luring. Hanya lapisan **Jalan** yang membutuhkan internet.

<details>
<summary><strong>Unduh dengan Git dan buka di PowerShell</strong></summary>

```powershell
git clone https://github.com/mtaufik31/Visualisasi-Pendataan-Sekolah-Dasar-Kota-Bandung.git
Set-Location Visualisasi-Pendataan-Sekolah-Dasar-Kota-Bandung
Start-Process .\index.html
```

</details>

<details>
<summary><strong>Menjalankan lewat Laragon (opsional)</strong></summary>

1. Buat folder `edubandung` di `C:\laragon\www\` atau direktori web Laragon milikmu. Salin **isi** folder hasil ekstraksi atau kloning ke sana. Jika nama folder sudah dipakai, pilih nama lain agar berkas lama tetap aman.
2. Pastikan halaman utama berada di `C:\laragon\www\edubandung\index.html`.
3. Buka Laragon dan jalankan **Apache** atau klik **Start All**. MySQL, PHP, Composer, dan npm tidak diperlukan.
4. Buka [http://localhost/edubandung/](http://localhost/edubandung/). Sesuaikan alamat jika nama folder atau port Apache berbeda, misalnya `http://localhost:8080/edubandung/`.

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

Tab **Jumlah** menampilkan peta, peringkat wilayah, serta jumlah catatan menurut status dan semester. Tab **Persentase** menampilkan komposisi data menurut status, semester, kecamatan, dan kelurahan. Filter tetap aktif saat kamu berpindah tab.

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

**Berapa SD negeri dan swasta yang tercatat di Cicendo pada semester kedua 2023/2024?**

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

Pada tahap persiapan, tim mencocokkan data hasil ETL di Excel dengan data dalam paket Tableau. Pemeriksaan mencakup kelengkapan baris, keunikan pasangan NPSN dan semester, serta rentang koordinat. Repositori ini menyertakan hasil pengolahan dan palet warna di [data.js](data.js), sehingga dashboard bisa dibuka tanpa Excel atau Tableau.

| Kelompok | Kolom pada tabel sumber |
| --- | --- |
| Identitas | `id_record`, `npsn`, `nama_sekolah`, `status_sekolah` |
| Wilayah | `nama_kota`, `kode_kecamatan_bps`, `nama_kecamatan`, `kode_kelurahan_bps`, `nama_kelurahan` |
| Waktu | `periode`, `tahun_ajaran`, `semester`, `tahun` |
| Ukuran | `jumlah_sekolah`, `total_sekolah`, `Total Seluruh Sekolah`, `Persentase Sekolah` |
| Lokasi | `latitude`, `longitude` |

Dashboard menggunakan 12 dari 19 kolom sumber. Setiap baris memiliki `jumlah_sekolah` sebesar 1 dan bobot `Persentase Sekolah` sebesar 100 dibagi jumlah baris. Diagram lingkaran membagi total bobot tiap kategori dengan total bobot kategori yang tampil.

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

## Struktur repositori

EduBandung menggunakan HTML, CSS, dan JavaScript. Browser menggambar grafik dan peta dengan SVG dan Canvas.

| Berkas | Fungsi |
| --- | --- |
| [index.html](index.html) dan [style.css](style.css) | Struktur halaman dan tata letak untuk desktop serta ponsel |
| [app.js](app.js) | Pencarian, filter, navigasi, dan pembaruan kartu indikator |
| [data.js](data.js) dan [model.js](model.js) | Data lokal, warna, pengelompokan, peringkat, dan perhitungan indikator |
| [charts.js](charts.js) | Grafik batang, *treemap*, diagram lingkaran, dan kontrol Top N |
| [map.js](map.js) dan [bandung.js](bandung.js) | Interaksi peta, proyeksi koordinat, dan batas kota |
| [logo.svg](logo.svg) dan [bandung-senja.svg](bandung-senja.svg) | Logo EduBandung dan ilustrasi Gedung Sate |

---

<p align="center">
  <strong>Kelompok 5 · Data Warehouse</strong><br>
  Kaiza Tarina Rahayu &amp; Muhammad Taufik Budiman
</p>
