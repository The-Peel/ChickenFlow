# Software Requirements Specification (SRS) - Sistem Inventori & Pembukuan Supplier Ayam Mentah

## 1. Pendahuluan
Dokumen ini berisi spesifikasi kebutuhan sistem (Requirement Document) untuk aplikasi pembukuan keuangan dan manajemen inventori berbasis web yang dirancang khusus untuk operasional supplier ayam mentah. Sistem ini menangani seluruh alur kerja mulai dari penerimaan material dari proses *butchering*, konversi produk, manajemen cold storage berbasis masa kedaluwarsa, hingga distribusi ke restoran mitra dan pencatatan akuntansi dasar.

## 2. Karakteristik Sistem & Arsitektur
- **Platform:** Web-Based (Responsive Layout, dioptimalkan untuk Desktop dan perangkat Mobile/Tablet).
- **Bahasa Antarmuka:** Bahasa Indonesia.
- **Pendekatan Teknis (Rekomendasi):** RESTful API dengan manajemen state dan transaksi database yang ketat guna menghindari selisih perhitungan stok komoditas basah.

## 3. Kebutuhan Fungsional (Modul Utama)

### A. Modul Manajemen Inventori & Cold Storage
1. **Pencatatan Barang Masuk (Inbound):**
   - Menginput data daging ayam yang diterima dari proses *butchering*.
   - Atribut Wajib: Jenis Potongan (Ayam Utuh, Fillet Dada, Paha Atas, Sayap, Kepala, Ceker, dll.), Berat Aktual (Kg), Tanggal Terima, **Tanggal Kedaluwarsa (Expired Date)**, dan Harga Beli per Kg.
2. **Manajemen Batch / Lot Number:**
   - Setiap penerimaan barang otomatis dikelompokkan dalam satu *Batch ID* unik guna mempermudah pelacakan umur simpan (*shelf-life*).
3. **Sistem Aturan FIFO (First In, First Out):**
   - Sistem secara otomatis merekomendasikan dan memprioritaskan pengeluaran stok ayam dari *Batch* yang memiliki tanggal kedaluwarsa paling dekat.
4. **Dasbor Notifikasi Kedaluwarsa (Fitur Utama - Integrasi):**
   - Tampilan visual (indikator warna: Hijau/Kuning/Merah) pada halaman utama untuk memantau sisa masa simpan komoditas di dalam gudang pendingin.
   - Mengirimkan sinyal peringatan jika ada batch daging yang mendekati masa kedaluwarsa dalam 1-2 hari agar segera diprioritaskan untuk dipasarkan atau diproses.
5. **Sistem Repacking & Konversi Item (Fitur Utama - Integrasi):**
   - Fasilitas pemrosesan mandiri di mana pengguna dapat memotong ayam utuh menjadi beberapa bagian spesifik di dalam sistem.
   - Mekanisme: Mengurangi stok jenis "Ayam Utuh" sejumlah X kg, lalu secara otomatis memecah dan menambahkannya ke dalam stok potongan baru seperti "Fillet Dada" (Y kg) dan "Sayap" (Z kg) dalam satu kali aksi pencatatan.

### B. Modul Penjualan & Distribusi (Sales & Outbound)
1. **Manajemen Restoran (Klien):**
   - Basis data pelanggan yang mencakup Nama Restoran, Alamat Pengiriman, Kontak PIC, dan pengaturan termin pembayaran (*Term of Payment*).
2. **Sistem Harga Fluktuatif (Dynamic Pricing):**
   - Mengakomodasi perubahan harga komoditas ayam mentah yang berubah setiap hari. Harga jual dapat disesuaikan per hari atau dikunci per kontrak restoran tanpa memengaruhi data transaksi historis yang sudah berjalan.
3. **Penerbitan Surat Jalan (Delivery Order):**
   - Pembuatan dokumen surat jalan digital/cetak yang memuat informasi jenis potongan ayam dan berat riil saat dimuat ke armada pengiriman.
4. **Generator Invoice otomatis & Pelacakan Piutang:**
   - Mengubah status Surat Jalan yang telah terkonfirmasi oleh restoran menjadi Invoice tagihan secara otomatis.
   - Menyediakan laporan piutang dagang teratur berdasarkan umur tagihan bulanan atau mingguan.

### C. Modul Pembelian (Procurement & Pengadaan)
1. **Pencatatan Tagihan Butchering:**
   - Manajemen utang usaha kepada pihak pemotong (baik internal maupun eksternal).
   - Pencatatan harga beli riil untuk pembentukan komponen Harga Pokok Penjualan (HPP).

### D. Modul Keuangan & Pembukuan
1. **Manajemen Susut & Yield (Fitur Utama - Integrasi):**
   - Menyediakan fitur "Koreksi / Penyesuaian Berat" untuk mencatat penyusutan alami daging (akibat penguapan kadar air atau pencairan darah) selama masa penyimpanan di cold storage atau saat transit.
   - Setiap selisih berat wajib disertai pencatatan alasan logis, di mana nilai penyusutan tersebut akan otomatis dikalkulasikan sebagai beban kerugian operasional dalam laporan keuangan.
2. **Buku Kas & Arus Kas (Cashflow):**
   - Pencatatan harian arus kas masuk (pembayaran dari restoran) dan arus kas keluar.
3. **Manajemen Biaya Operasional (OpEx):**
   - Form input pengeluaran harian di luar harga komoditas utama, seperti pembelian es batu, plastik vacuum packing, bensin armada pengiriman, dan biaya listrik mesin pendingin.
4. **Laporan Laba Rugi (Profit & Loss Statement):**
   - Kalkulasi otomatis dari Pendapatan Penjualan dikurangi HPP (berdasarkan nilai harga beli batch terkait yang terjual), lalu dikurangi Biaya Operasional dan Nilai Kerugian Susut Barang untuk menghasilkan nilai Laba Bersih riil.

## 4. Struktur Data & Relasi Entitas Utama (Rencana Kerja Coding)
- **Item / Produk:** `id`, `nama_potongan`, `satuan` (default: Kg).
- **Stok_Batch:** `id`, `produk_id`, `no_batch`, `berat_awal`, `berat_sekarang`, `tanggal_terima`, `tanggal_expired`, `harga_beli_per_kg`, `status`.
- **Log_Konversi:** `id`, `batch_asal_id`, `berat_asal_dikurangi`, `tanggal_proses`.
- **Detail_Konversi:** `id`, `log_konversi_id`, `batch_baru_created_id`, `berat_hasil`.
- **Transaksi_Susut:** `id`, `batch_id`, `berat_hilang`, `tanggal_koreksi`, `alasan_susut`.
- **Invoice_Penjualan:** `id`, `restoran_id`, `no_invoice`, `tanggal`, `total_tagihan`, `status_bayar`.

## 5. Kebutuhan Non-Fungsional & UI/UX Perangkat Mobile
- **Antarmuka Lapangan (Mobile-First):** Dikarenakan admin gudang sering berinteraksi dengan sistem sambil memegang timbangan fisik, layout menu stok pada perangkat mobile wajib menggunakan tombol ukuran besar, kolom input yang minim ketikan manual, serta pemanfaatan menu drop-down yang dominan.
- **Integritas Data:** Sistem harus menolak transaksi jika berat komoditas yang dikeluarkan pada batch tertentu melebihi nilai `berat_sekarang` yang tercatat di database.
