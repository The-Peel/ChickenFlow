// Tutorial.jsx - Interactive User Guide & Flow Documentation View
import React, { useState } from 'react';
import { 
  BookOpen, 
  LayoutDashboard, 
  Boxes, 
  ShoppingBag, 
  Scale, 
  DollarSign, 
  Printer, 
  Info, 
  HelpCircle,
  PlayCircle,
  FileText
} from 'lucide-react';

function Tutorial() {
  const [activeSection, setActiveSection] = useState('getting_started');

  const sections = [
    { id: 'getting_started', name: 'Pendahuluan', icon: BookOpen },
    { id: 'dashboard', name: 'Dasbor Utama', icon: LayoutDashboard },
    { id: 'inventory', name: 'Cold Storage & Gudang', icon: Boxes },
    { id: 'sales', name: 'Penjualan & FIFO DO', icon: ShoppingBag },
    { id: 'procurement', name: 'Pembelian & Butchering', icon: Scale },
    { id: 'finance', name: 'Keuangan & Laba Rugi', icon: DollarSign },
    { id: 'print_pdf', name: 'Cetak Sticker & Dokumen', icon: Printer },
  ];

  return (
    <div>
      {/* Page Header */}
      <div className="page-header no-print">
        <div>
          <h2 className="page-title">Panduan Penggunaan (Tutorial)</h2>
          <p className="page-subtitle">Penjelasan lengkap alur kerja, integrasi fitur, dan contoh kasus operasional ChickenFlow</p>
        </div>
      </div>

      <div className="tutorial-container no-print">
        
        {/* Left Section Navigation */}
        <div className="card tutorial-sidebar">
          <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '1px', marginBottom: '16px', paddingLeft: '12px' }}>Daftar Materi</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {sections.map(sec => {
              const Icon = sec.icon;
              return (
                <li key={sec.id}>
                  <button 
                    onClick={() => setActiveSection(sec.id)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      background: activeSection === sec.id ? 'var(--primary-glow)' : 'transparent',
                      border: 'none',
                      color: activeSection === sec.id ? 'var(--primary)' : 'var(--text-secondary)',
                      fontWeight: activeSection === sec.id ? '600' : '500',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '0.9rem',
                      transition: 'var(--transition)'
                    }}
                  >
                    <Icon size={16} />
                    {sec.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right Section Details */}
        <div className="card tutorial-content">
          
          {/* 1. GETTING STARTED */}
          {activeSection === 'getting_started' && (
            <div>
              <h3 className="card-title"><BookOpen size={20} /> Pendahuluan &amp; Gambaran Umum</h3>
              <p style={{ lineHeight: '1.6', marginBottom: '16px' }}>
                Selamat datang di <strong>ChickenFlow</strong>! Sistem ini didesain khusus untuk mengelola operasional distributor / supplier ayam mentah yang memproses karkas ayam utuh dari pemotongan (butchering) menjadi berbagai variasi potongan daging segar (fillet dada, paha, sayap, dll.) untuk dikirim ke jaringan restoran mitra.
              </p>
              
              <div className="alert alert-warning" style={{ backgroundColor: 'var(--primary-glow)', borderColor: 'var(--primary)', color: 'var(--primary)', marginBottom: '24px' }}>
                <Info size={18} style={{ flexShrink: 0 }} />
                <div>
                  <strong>Arsitektur Demo/Prototype:</strong> Aplikasi ini berjalan sepenuhnya di sisi klien (client-side) menggunakan memory/LocalStorage lokal browser Anda. Data bersifat reaktif dan aman disimpan di komputer Anda, mempermudah presentasi interaktif tanpa setup server database rumit.
                </div>
              </div>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>Alur Kerja Bisnis Utama (Core Flow):</h4>
              <ol style={{ paddingLeft: '20px', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
                <li>
                  <strong style={{ color: 'var(--text-primary)' }}>Inbound &amp; Bahan Baku</strong>: Ayam Utuh dibeli dari RPA (Rumah Potong Ayam) dan dicatat ke dalam gudang cold storage beserta tanggal kedaluwarsa dan harga belinya.
                </li>
                <li>
                  <strong style={{ color: 'var(--text-primary)' }}>Cutting / Butchering (Repacking)</strong>: Ayam Utuh dipotong menjadi bagian-bagian kecil (misal: Fillet Dada, Sayap) menggunakan template persentase berat potongan hasil dengan input manual penimbangan riil.
                </li>
                <li>
                  <strong style={{ color: 'var(--text-primary)' }}>Koreksi Penyusutan (Shrinkage)</strong>: Penyusutan berat daging alami akibat pencairan es, drip loss darah, atau sisa potong dicatat agar stok gudang selalu akurat dengan timbangan fisik.
                </li>
                <li>
                  <strong style={{ color: 'var(--text-primary)' }}>Penjualan &amp; DO FIFO</strong>: Pesanan restoran diproses menggunakan alokasi otomatis FIFO (mendahulukan daging batch terlama yang mendekati kedaluwarsa) untuk menekan tingkat kerusakan barang.
                </li>
                <li>
                  <strong style={{ color: 'var(--text-primary)' }}>Pengiriman &amp; Tagihan</strong>: Surat Jalan (DO) dikirim dengan timbangan riil, invoice diterbitkan, dan piutang dimonitor menggunakan Laporan Umur Piutang (A/R Aging).
                </li>
                <li>
                  <strong style={{ color: 'var(--text-primary)' }}>Analisis Laba Rugi</strong>: Keuntungan dihitung real-time dengan mengurangi pendapatan penjualan dengan HPP batch FIFO riil, susut barang, dan pengeluaran biaya operasional (OpEx).
                </li>
              </ol>
            </div>
          )}

          {/* 2. DASHBOARD */}
          {activeSection === 'dashboard' && (
            <div>
              <h3 className="card-title"><LayoutDashboard size={20} /> Memahami Dasbor Utama</h3>
              <p style={{ lineHeight: '1.6', marginBottom: '16px' }}>
                Dasbor utama bertindak sebagai pusat pemantauan kondisi kesehatan operasional dan keuangan bisnis Anda dalam sekali pandang.
              </p>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>1. Widget KPI Utama:</h4>
              <ul style={{ paddingLeft: '20px', lineHeight: '1.8', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                <li><strong style={{ color: 'var(--text-primary)' }}>Saldo Kas</strong>: Total kas bersih yang tersedia (dari suntikan modal awal dan pembayaran tagihan penjualan dikurangi pembelian stok dan biaya operasional).</li>
                <li><strong style={{ color: 'var(--text-primary)' }}>Piutang Restoran</strong>: Akumulasi nilai invoice yang sudah terbit tapi belum dilunasi oleh pelanggan restoran.</li>
                <li><strong style={{ color: 'var(--text-primary)' }}>Valuasi Cold Storage</strong>: Nilai aset stok daging ayam di gudang saat ini (dihitung berdasarkan berat sisa dikali harga beli masing-masing batch).</li>
                <li><strong style={{ color: 'var(--text-primary)' }}>Berat Daging Aktif</strong>: Total berat riil seluruh potongan ayam mentah yang siap dijual di cold storage saat ini.</li>
              </ul>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>2. FIFO Expiry Alert System (Sistem Peringatan):</h4>
              <p style={{ lineHeight: '1.6', marginBottom: '12px', color: 'var(--text-secondary)' }}>
                Daging ayam mentah segar memiliki masa simpan yang singkat di cold storage. Dasbor memilah batch stok secara real-time dan memberikan tanda warna:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(239, 68, 68, 0.08)' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--danger)', display: 'inline-block' }}></span>
                  <span style={{ fontSize: '0.85rem' }}><strong>Merah (Kritis / Expired)</strong>: Batch stok tersisa kurang dari 2 hari masa simpannya atau sudah kedaluwarsa. Harus segera dipotong/dijual!</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(245, 158, 11, 0.08)' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--warning)', display: 'inline-block' }}></span>
                  <span style={{ fontSize: '0.85rem' }}><strong>Kuning (Peringatan)</strong>: Batch stok memiliki sisa masa simpan 3 s/d 5 hari. Harus diprioritaskan dalam antrean.</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(16, 185, 129, 0.08)' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--primary)', display: 'inline-block' }}></span>
                  <span style={{ fontSize: '0.85rem' }}><strong>Hijau (Aman)</strong>: Sisa masa simpan batch masih di atas 5 hari. Kondisi daging sangat segar.</span>
                </div>
              </div>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>3. Pintasan Gudang Cepat (Quick Action):</h4>
              <p style={{ lineHeight: '1.6', color: 'var(--text-secondary)' }}>
                Di bagian kanan dasbor, terdapat tombol akses cepat untuk membantu operator gudang meregistrasi barang masuk, melakukan pemotongan karkas, atau mencatat susut opname tanpa perlu menavigasi menu secara manual.
              </p>
            </div>
          )}

          {/* 3. INVENTORY */}
          {activeSection === 'inventory' && (
            <div>
              <h3 className="card-title"><Boxes size={20} /> Pengelolaan Cold Storage &amp; Gudang</h3>
              <p style={{ lineHeight: '1.6', marginBottom: '16px' }}>
                Halaman ini melayani tiga proses vital gudang: pencatatan ketersediaan, penerimaan (inbound), pemotongan (cutting), dan audit susut.
              </p>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>1. Fitur Penerimaan Barang (Inbound):</h4>
              <ul style={{ paddingLeft: '20px', lineHeight: '1.8', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                <li>Admin menimbang berat kargo ayam karkas utuh dari supplier, lalu menginput jenis produk, berat aktual, harga beli/kg, tanggal inbound, dan tanggal kedaluwarsa.</li>
                <li><strong>Keypad Sentuh Lapangan</strong>: Disediakan keypad numerik layar sentuh untuk memudahkan operator gudang menginput angka menggunakan tablet dengan tangan yang mengenakan sarung tangan karet.</li>
                <li><strong>Otomatisasi Cetak Sticker</strong>: Begitu disimpan, dialog cetak sticker Batch ID (80mm) akan terpicu secara otomatis (detail di menu panduan cetak).</li>
              </ul>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>2. Pemotongan &amp; Konversi Ayam (Repacking):</h4>
              <p style={{ lineHeight: '1.6', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                Digunakan untuk memecah bahan baku (misal: karkas Ayam Utuh) menjadi produk potongan yang siap dikirim.
              </p>
              <div style={{ backgroundColor: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-sm)', borderLeft: '4px solid var(--accent)', marginBottom: '20px' }}>
                <strong>Contoh Kasus Konversi:</strong>
                <ol style={{ paddingLeft: '20px', marginTop: '8px', fontSize: '0.85rem', lineHeight: '1.6' }}>
                  <li>Pilih Batch asal <strong>Ayam Utuh (stok 45 Kg)</strong>.</li>
                  <li>Masukkan berat input yang diproses: <strong>20.0 Kg</strong>.</li>
                  <li>Pilih template potongan: <strong>"Fillet Standard (Dada + Sayap)"</strong> (Dada 55%, Sayap 20%, Ceker 10%).</li>
                  <li>Sistem memproyeksikan hasil: Fillet Dada 11 Kg, Sayap 4 Kg, Ceker 2 Kg.</li>
                  <li><strong>Manual Override</strong>: Timbangan fisik menunjukkan hasil fillet dada riil adalah 10.8 Kg. Admin langsung mengetik ulang angka 10.8 pada kolom Dada.</li>
                  <li>Sistem menghitung selisih susut pemrosesan alami: 20 Kg - (10.8 + 4 + 2) = <strong>3.2 Kg</strong> (tercatat otomatis sebagai shrinkage).</li>
                  <li>Stok Ayam Utuh berkurang 20 Kg, dan stok batch baru Dada, Sayap, Ceker bertambah di gudang secara real-time.</li>
                </ol>
              </div>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>3. Koreksi Susut (Shrinkage Audit):</h4>
              <p style={{ lineHeight: '1.6', color: 'var(--text-secondary)' }}>
                Daging ayam mengandung air yang mudah menguap atau menetes (drip loss) selama penyimpanan dingin. Lakukan penimbangan berkkala (stock opname) dan input koreksi susut di sub-tab ini dengan memilih batch spesifik dan mengisi berat susut serta alasannya (misal: "Penyusutan Air alami"). Stok batch tersebut akan terpotong secara instan.
              </p>
            </div>
          )}

          {/* 4. SALES */}
          {activeSection === 'sales' && (
            <div>
              <h3 className="card-title"><ShoppingBag size={20} /> Penjualan, Distribusi, &amp; Alokasi FIFO</h3>
              <p style={{ lineHeight: '1.6', marginBottom: '16px' }}>
                Modul ini mengelola database pelanggan restoran, pengaturan harga fluktuatif harian, serta proses logistik Surat Jalan (DO) dan penagihan Invoice.
              </p>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>1. Harga Harian Pasaran vs Kontrak Khusus:</h4>
              <p style={{ lineHeight: '1.6', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                Harga ayam mentah berubah mengikuti harga pasar harian. Anda dapat memperbarui "Harga Umum Pasaran" setiap hari. Jika restoran mitra memiliki kontrak harga tetap, Anda bisa memilih target outlet mitra dan memasukkan harga spesifik (misal: dada fillet dikunci Rp49.000/kg khusus untuk Katsu Resto).
              </p>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>2. Alur Kerja FIFO Surat Jalan (Delivery Order):</h4>
              <div style={{ backgroundColor: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-sm)', borderLeft: '4px solid var(--primary)', marginBottom: '20px' }}>
                <strong>Contoh Kasus Alokasi FIFO Otomatis:</strong>
                <p style={{ fontSize: '0.85rem', marginTop: '8px', lineHeight: '1.6' }}>
                  Restoran memesan <strong>15.0 Kg Fillet Dada</strong>. Kondisi stok cold storage saat ini:<br />
                  - <strong>Batch A</strong> (Expired 1 hari lagi): Tersedia <strong>12.0 Kg</strong><br />
                  - <strong>Batch B</strong> (Expired 6 hari lagi): Tersedia <strong>80.0 Kg</strong>
                </p>
                <ol style={{ paddingLeft: '20px', marginTop: '8px', fontSize: '0.85rem', lineHeight: '1.6' }}>
                  <li>Saat membuat Surat Jalan, sistem secara otomatis mengalokasikan 15.0 Kg pesanan secara FIFO.</li>
                  <li>Visualisasi alokasi: Mengambil <strong>12.0 Kg dari Batch A (habis)</strong> + mengambil sisa <strong>3.0 Kg dari Batch B</strong>.</li>
                  <li>Status awal DO dibuat sebagai <strong>DRAFT</strong>.</li>
                  <li>Saat dimuat ke mobil kurir, timbangan riil menunjukkan berat total adalah 14.8 Kg. Admin klik **"Konfirmasi Kirim"**, memasukkan angka 14.8 Kg, dan mengonfirmasi pengiriman.</li>
                  <li>Sistem secara permanen memotong stok riil di gudang (Batch A berkurang 12.0 Kg menjadi habis, Batch B berkurang 2.8 Kg).</li>
                  <li>Invoice tagihan otomatis terbit dengan nominal: 14.8 Kg dikali harga jual harian/kontrak yang berlaku.</li>
                </ol>
              </div>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>3. Manajemen Piutang &amp; Umur Piutang (A/R Aging):</h4>
              <p style={{ lineHeight: '1.6', color: 'var(--text-secondary)' }}>
                Tiap mitra memiliki termin tempo pembayaran (ToP) yang berbeda (COD, 7 hari, 14 hari, dll.). Di sub-tab Surat Jalan &amp; Invoice, Anda dapat memantau status pembayaran dan melakukan pelunasan tagihan. Laporan Umur Piutang (A/R Aging) memisahkan piutang tertunggak secara otomatis berdasarkan durasi keterlambatan jatuh tempo (1-7 hari, 8-14 hari, dst.) agar Anda dapat melakukan penagihan secara terarah.
              </p>
            </div>
          )}

          {/* 5. PROCUREMENT */}
          {activeSection === 'procurement' && (
            <div>
              <h3 className="card-title"><Scale size={20} /> Pembelian Ayam &amp; Biaya Jasa Butchering</h3>
              <p style={{ lineHeight: '1.6', marginBottom: '16px' }}>
                Modul Pembelian &amp; Butchering mencatat biaya perolehan stok ayam mentah kotor/hidup dari Rumah Potong Ayam (RPA) atau supplier utama.
              </p>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>1. Hubungan Pembelian &amp; Inbound:</h4>
              <p style={{ lineHeight: '1.6', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                Setiap kali Anda memasukkan data penerimaan stok di tab **Inbound**, sistem secara otomatis menghitung total biaya pembelian stok (Berat Inbound x Harga Beli per Kg) dan mencatatnya sebagai transaksi pengeluaran kas dengan kategori <strong>Pembelian Stok</strong>.
              </p>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>2. Menginput Biaya Pemrosesan Tambahan:</h4>
              <p style={{ lineHeight: '1.6', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                Jika Anda menyewa jasa makloon pihak ketiga untuk memotong karkas ayam utuh menjadi bagian-bagian (butchering cost), catat pengeluaran tersebut di tab ini.
              </p>
              <div style={{ backgroundColor: 'var(--bg-tertiary)', padding: '14px', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <strong>Contoh Catatan Procurement:</strong><br />
                - <em>Nota Pembelian</em>: B-20260604-01 | Nilai: Rp3.000.000 (100 Kg Ayam Utuh @ Rp30.000/kg).<br />
                - <em>Beban Jasa Butchering</em>: Jasa potong 100 ekor ayam karkas kustom | Nilai: Rp150.000.
              </div>
            </div>
          )}

          {/* 6. FINANCE */}
          {activeSection === 'finance' && (
            <div>
              <h3 className="card-title"><DollarSign size={20} /> Keuangan &amp; Laporan Laba Rugi Real-Time</h3>
              <p style={{ lineHeight: '1.6', marginBottom: '16px' }}>
                Modul Keuangan melacak seluruh transaksi kas perusahaan dan memproyeksikan performa keuntungan usaha secara real-time.
              </p>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>1. Biaya Operasional (OpEx):</h4>
              <p style={{ lineHeight: '1.6', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                Catat pengeluaran harian di luar pembelian ayam utama, seperti pembelian plastik vacuum pembungkus, es balok untuk pendingin, gaji kurir, atau tagihan listrik cold storage bulanan. Seluruh biaya ini langsung masuk ke dalam beban OpEx di laporan keuangan.
              </p>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>2. Buku Kas Harian:</h4>
              <p style={{ lineHeight: '1.6', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                Menampilkan seluruh riwayat mutasi kas masuk (+) dan kas keluar (-). Menyediakan form input kas manual untuk mencatat transaksi non-operasional seperti suntikan modal dari pemilik atau penarikan dana pribadi (prive).
              </p>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>3. Rumus Laporan Laba Rugi (P&amp;L):</h4>
              <div style={{ backgroundColor: 'var(--bg-tertiary)', padding: '20px', borderRadius: 'var(--radius-sm)', borderLeft: '4px solid var(--info)', fontSize: '0.9rem', lineHeight: '1.8' }}>
                
                <p style={{ marginBottom: '8px' }}><strong>1. Rumus Laba Kotor (Gross Profit):</strong></p>
                <div style={{ 
                  fontFamily: 'Courier New, Courier, monospace', 
                  backgroundColor: 'rgba(0, 0, 0, 0.15)', 
                  padding: '14px 20px', 
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  border: '1px solid var(--border-color)',
                  marginBottom: '20px',
                  textAlign: 'center',
                  letterSpacing: '0.5px'
                }}>
                  Laba Kotor = Pendapatan Penjualan - Harga Pokok Penjualan (HPP)
                </div>

                <p style={{ marginBottom: '8px' }}><strong>2. Rumus Laba Bersih (Net Profit):</strong></p>
                <div style={{ 
                  fontFamily: 'Courier New, Courier, monospace', 
                  backgroundColor: 'rgba(0, 0, 0, 0.15)', 
                  padding: '14px 20px', 
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  border: '1px solid var(--border-color)',
                  marginBottom: '24px',
                  textAlign: 'center',
                  letterSpacing: '0.5px'
                }}>
                  Laba Bersih = Laba Kotor - Kerugian Penyusutan (Shrinkage) - Beban Operasional (OpEx)
                </div>

                <p style={{ marginBottom: '12px' }}><strong>3. Tabel Penjelasan Komponen Rumus:</strong></p>
                <div className="table-container" style={{ border: 'none', marginTop: '8px' }}>
                  <table className="custom-table" style={{ fontSize: '0.85rem' }}>
                    <thead>
                      <tr>
                        <th>Komponen</th>
                        <th>Rumus / Sumber Data</th>
                        <th>Sifat Terhadap Laba</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>Pendapatan Penjualan</strong></td>
                        <td>Total nominal invoice dari DO terkirim</td>
                        <td><span className="badge badge-success">+ Penambah Laba</span></td>
                      </tr>
                      <tr>
                        <td><strong>Harga Pokok Penjualan (HPP)</strong></td>
                        <td>Total harga beli batch FIFO asal yang terjual</td>
                        <td><span className="badge badge-danger">- Pengurang Laba</span></td>
                      </tr>
                      <tr style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', fontWeight: 'bold' }}>
                        <td>Laba Kotor (Gross Profit)</td>
                        <td>Pendapatan Penjualan - HPP</td>
                        <td>Subtotal Keuntungan</td>
                      </tr>
                      <tr>
                        <td><strong>Kerugian Susut (Shrinkage)</strong></td>
                        <td>Berat susut air / BS x harga beli batch asal</td>
                        <td><span className="badge badge-danger">- Pengurang Laba</span></td>
                      </tr>
                      <tr>
                        <td><strong>Beban Operasional (OpEx)</strong></td>
                        <td>Biaya sewa gudang, listrik, kurir, dll.</td>
                        <td><span className="badge badge-danger">- Pengurang Laba</span></td>
                      </tr>
                      <tr style={{ backgroundColor: 'var(--primary-glow)', fontWeight: 'bold' }}>
                        <td style={{ color: 'var(--primary)' }}>Laba Bersih (Net Profit)</td>
                        <td style={{ color: 'var(--primary)' }}>Laba Kotor - Kerugian Susut - OpEx</td>
                        <td style={{ color: 'var(--primary)' }}>Hasil Akhir Keuntungan</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 7. PRINT PDF */}
          {activeSection === 'print_pdf' && (
            <div>
              <h3 className="card-title"><Printer size={20} /> Cetak Sticker &amp; Dokumen Penjualan</h3>
              <p style={{ lineHeight: '1.6', marginBottom: '16px' }}>
                Sistem ChickenFlow dilengkapi dengan optimasi cetak otomatis ke format PDF / kertas fisik yang responsif.
              </p>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>1. Cara Kerja Cetak Sticker Label (Inbound):</h4>
              <p style={{ lineHeight: '1.6', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                Sticker label didesain khusus agar pas dicetak pada printer thermal portable atau printer label mini (ukuran lebar 80mm).
              </p>
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ flex: 1, minWidth: '250px' }}>
                  <ol style={{ paddingLeft: '20px', fontSize: '0.85rem', lineHeight: '1.6', color: 'var(--text-secondary)' }}>
                    <li>Pastikan printer thermal label Anda telah terhubung ke komputer/tablet Windows.</li>
                    <li>Setelah mengonfirmasi transaksi Inbound, dialog print browser akan otomatis muncul.</li>
                    <li>Pada opsi tujuan printer di browser, pilih printer label Anda.</li>
                    <li>Sistem CSS akan otomatis memotong halaman dan memusatkan label sticker agar tercetak sempurna tanpa menyertakan elemen sidebar aplikasi.</li>
                  </ol>
                </div>
                {/* Visual Sticker Preview */}
                <div style={{
                  border: '1px solid var(--border-color)',
                  padding: '12px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: '#ffffff',
                  color: '#000000',
                  fontFamily: 'monospace',
                  width: '200px',
                  textAlign: 'center',
                  boxShadow: 'var(--shadow-sm)',
                  fontSize: '0.7rem'
                }}>
                  <div style={{ fontWeight: 'bold', fontSize: '0.8rem' }}>INVENTORY BATCH STICKER</div>
                  <div style={{ fontSize: '0.55rem', color: '#555' }}>ChickenFlow Systems</div>
                  <div style={{ borderTop: '1px dashed #000', margin: '4px 0' }}></div>
                  <div style={{ padding: '2px', backgroundColor: '#000', color: '#fff', fontWeight: 'bold', letterSpacing: '1px', fontSize: '0.8rem' }}>B-20260608-01</div>
                  <div style={{ borderTop: '1px dashed #000', margin: '4px 0' }}></div>
                  <div style={{ textAlign: 'left', margin: '4px 0' }}>
                    Prod: Dada Fillet<br />
                    Wgt : 10.80 Kg<br />
                    Recv: 2026-06-08<br />
                    Exp : 2026-06-11
                  </div>
                  <div style={{ display: 'flex', gap: '1px', height: '15px', justifyContent: 'center', margin: '6px 0' }}>
                    {[1,3,2,4,1,2,3,1,4,2,3,1].map((w,i) => <div key={i} style={{ width: `${w}px`, height: '100%', backgroundColor: '#000' }}></div>)}
                  </div>
                  <div style={{ fontSize: '0.5rem', fontWeight: 'bold' }}>* TEMPEL DI WADAH COLD STORAGE *</div>
                </div>
              </div>

              <h4 style={{ fontWeight: 600, marginTop: '20px', marginBottom: '8px' }}>2. Cara Kerja Cetak Surat Jalan &amp; Invoice:</h4>
              <p style={{ lineHeight: '1.6', color: 'var(--text-secondary)' }}>
                Dokumen Surat Jalan dicetak pada kertas ukuran A4 atau Letter. Saat dikonfirmasi kirim, dialog cetak terbuka otomatis. Layout kertas akan terisi dengan detail pemesan, item yang diantar, harga satuan, total tagihan, beserta area stempel basah restoran dan tanda tangan serah terima kurir pengantar.
              </p>
            </div>
          )}

        </div>

      </div>

      {/* Footer Support Info */}
      <div style={{ marginTop: '24px', display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }} className="no-print">
        <HelpCircle size={16} />
        <span>Butuh bantuan presentasi atau kustomisasi lebih lanjut? Hubungi Admin Developer ChickenFlow.</span>
      </div>
    </div>
  );
}

export default Tutorial;
