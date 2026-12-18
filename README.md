# BayarKita – Aplikasi Pembayaran Tagihan & Pengisian Pulsa

Aplikasi web frontend (SPA, tanpa backend) untuk simulasi pembayaran tagihan PLN, PDAM, internet, seminar, SPP kuliah, dan pulsa/paket data.

## Cara menjalankan
Buka `index.html` di browser (butuh internet untuk CDN Font Awesome, Google Fonts, qrcode.js). Tidak perlu instalasi.

## Fitur
- 5 halaman: Beranda, Bayar Tagihan, Biaya Kuliah/SPP, Pulsa & Data, Riwayat
- Cek tagihan PLN/PDAM/Internet/Seminar dengan validasi, loading, tagihan pokok + denda, jatuh tempo
- SPP: input NIM, tabel cicilan dengan checkbox, total otomatis, cari via No. Tagihan 15 digit
- Pulsa & paket data: 6 provider, deteksi otomatis dari prefix, nominal kustom
- 3 metode bayar: Virtual Account, QRIS (qrcode.js + timer 5 menit), Teller/Kasir
- Statistik pengeluaran di Riwayat (Chart.js): total, rata-rata, grafik per layanan & per tanggal
- Struk + cetak (`window.print()`), toast, modal, dark mode, riwayat + filter + hapus (localStorage)
- Fokus mobile (NIM genap): bottom navigation, bottom-sheet modal, target sentuh besar, safe-area iPhone, input 16px anti-zoom
- Statistik pengeluaran (Chart.js): diagram per layanan dan total per hari di halaman Riwayat
- Profil dengan login simulasi (validasi nama, email, kata sandi) dan halaman Bantuan/FAQ
- Export PDF dengan jsPDF: unduh struk per transaksi dan ekspor seluruh riwayat
- Animasi halus: transisi antar halaman, hitung naik saldo di Beranda, efek hover/tekan tombol
- Responsif: sidebar di desktop, bottom navigation di mobile
- Edge case: NIM/nomor tak terdaftar, tagihan sudah lunas, HP tidak valid, metode belum dipilih, hapus riwayat

## Data uji
PLN `531200100101`, PDAM `770011223301`, Internet `880099001101`, Seminar `SEMNAS2026A`, NIM `231011402866` (NIM genap → fokus tampilan mobile), `202310001`/`202310002`/`202310003`, No. tagihan `986248962486438`, HP `081234567890`.

## Struktur
`index.html` · `css/style.css` · `js/data.js` (data dummy) · `js/app.js` (logika)

## Screenshot & link demo

## Screenshot Desktop

### Beranda
![Beranda](screenshots-dekstop/beranda.png)

### Bayar Tagihan
![Tagihan](screenshots-dekstop/tagihan.png)

### Biaya Kuliah / SPP
![Biaya Kuliah](screenshots-dekstop/biaya-kuliah.png)

### Pulsa & Paket Data
![Pulsa dan Data](screenshots-dekstop/pulsa-data.png)

### Riwayat dan Statistik
![Riwayat](screenshots-dekstop/riwayat.png)

### Profil
![Profil](screenshots-dekstop/profil.png)

### Bantuan / FAQ
![Bantuan](screenshots-dekstop/bantuan-faq.png)

## Screenshot Mobile

| Beranda | Bayar Tagihan | Biaya Kuliah |
|---|---|---|
| <img src="screenshots-mobile/beranda-mobile.png" width="220"> | <img src="screenshots-mobile/bayar-tagihan-mobile.png" width="220"> | <img src="screenshots-mobile/biaya-kuliah-mobile.png" width="220"> |

| Pulsa & Paket Data | Riwayat & Statistik | Profil |
|---|---|---|
| <img src="screenshots-mobile/pulsa-paketdata-mobile.png" width="220"> | <img src="screenshots-mobile/riwayat-transaksi-mobile.png" width="220"> | <img src="screenshots-mobile/profil-mobile.png" width="220"> |

| Bantuan / FAQ |
|---|
| <img src="screenshots-mobile/bantuan-faq-mobile.png" width="220"> |

## Pembuat
link demo: https://youtu.be/cOfA5Z5ZPlM
link Apk: https://sebastian010101.github.io/bayarkita/
Nama: Sebastian Fhazri Wasono
NIM: 231011402866
Kelas: 07TPLE018


