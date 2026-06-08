// Finance.jsx - OpEx, Cashflow, and Profit & Loss Report View
import React, { useState } from 'react';
import { dbStore } from '../db/dbStore';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  PlusCircle, 
  CheckCircle2, 
  Calendar,
  FileText,
  Percent,
  Printer
} from 'lucide-react';

function Finance({ dbState }) {
  const { cashflow = [], opex = [] } = dbState || {};

  const [activeTab, setActiveTab] = useState('opex'); // opex, cashflow, pl_statement

  // 1. OPEX FORM STATE
  const [opCategory, setOpCategory] = useState('');
  const [opDesc, setOpDesc] = useState('');
  const [opAmount, setOpAmount] = useState('');
  const [opDate, setOpDate] = useState(new Date().toISOString().split('T')[0]);
  const [opSuccess, setOpSuccess] = useState('');

  // 2. MANUAL CASHFLOW STATE
  const [cfType, setCfType] = useState('Masuk');
  const [cfCategory, setCfCategory] = useState('');
  const [cfAmount, setCfAmount] = useState('');
  const [cfDesc, setCfDesc] = useState('');
  const [cfDate, setCfDate] = useState(new Date().toISOString().split('T')[0]);
  const [cfSuccess, setCfSuccess] = useState('');

  // 3. P&L DATE RANGE STATE
  const [plStart, setPlStart] = useState(() => {
    // default to start of this month
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
  });
  const [plEnd, setPlEnd] = useState(new Date().toISOString().split('T')[0]);

  // --- HANDLERS ---
  
  // OPEX SUBMIT
  const handleOpexSubmit = (e) => {
    e.preventDefault();
    if (!opCategory || !opAmount || !opDesc) {
      alert('Mohon isi field kategori, nominal, dan keterangan opex!');
      return;
    }
    dbStore.addOpex(opCategory, opDesc, opAmount, opDate);
    setOpSuccess('Biaya operasional berhasil disimpan!');
    setOpCategory('');
    setOpDesc('');
    setOpAmount('');
    setTimeout(() => setOpSuccess(''), 4000);
  };

  // MANUAL CASHFLOW SUBMIT
  const handleCashflowSubmit = (e) => {
    e.preventDefault();
    if (!cfCategory || !cfAmount || !cfDesc) {
      alert('Mohon isi field kategori, nominal, dan keterangan kas!');
      return;
    }
    dbStore.addManualCashflow(cfType, cfCategory, cfAmount, cfDesc, cfDate);
    setCfSuccess('Aliran kas manual berhasil disimpan!');
    setCfCategory('');
    setCfAmount('');
    setCfDesc('');
    setTimeout(() => setCfSuccess(''), 4000);
  };

  // CALC PL REPORT
  const report = dbStore.generateProfitLoss(plStart, plEnd);

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Keuangan & Pembukuan</h2>
          <p className="page-subtitle">Pencatatan pengeluaran harian, kas masuk/keluar, dan laporan Laba Rugi real-time</p>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="tab-container">
        <button className={`tab-btn ${activeTab === 'opex' ? 'active' : ''}`} onClick={() => setActiveTab('opex')}>
          <TrendingDown size={16} style={{ marginRight: '6px', display: 'inline' }} />
          Biaya Operasional (OpEx)
        </button>
        <button className={`tab-btn ${activeTab === 'cashflow' ? 'active' : ''}`} onClick={() => setActiveTab('cashflow')}>
          <DollarSign size={16} style={{ marginRight: '6px', display: 'inline' }} />
          Buku Kas Harian
        </button>
        <button className={`tab-btn ${activeTab === 'pl_statement' ? 'active' : ''}`} onClick={() => setActiveTab('pl_statement')}>
          <TrendingUp size={16} style={{ marginRight: '6px', display: 'inline' }} />
          Laporan Laba Rugi (P&L)
        </button>
      </div>

      {/* 1. OPEX VIEW */}
      {activeTab === 'opex' && (
        <div className="grid-cols-3" style={{ alignItems: 'start' }}>
          
          {/* Record OpEx Form */}
          <div className="card no-print">
            <h3 className="card-title">Catat Biaya Operasional (OpEx)</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>
              Catat pengeluaran rutin harian di luar pembelian ayam utama (misal: plastik packing, bensin armada, es pendingin, dll.).
            </p>

            {opSuccess && (
              <div className="alert alert-success" style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'var(--primary)', border: '1px solid var(--primary)' }}>
                <CheckCircle2 size={16} />
                {opSuccess}
              </div>
            )}

            <form onSubmit={handleOpexSubmit}>
              <div className="form-group">
                <label className="form-label">Kategori Pengeluaran</label>
                <select 
                  className="form-control"
                  value={opCategory}
                  onChange={(e) => setOpCategory(e.target.value)}
                >
                  <option value="">-- Pilih Kategori --</option>
                  <option value="Perlengkapan Gudang">Perlengkapan Gudang (Es Batu, Plastik Vacuum)</option>
                  <option value="Logistik & Bensin">Logistik & Bensin Kurir</option>
                  <option value="Utilitas">Utilitas Gudang (Listrik, Air)</option>
                  <option value="Gaji & Upah">Gaji & Upah Karyawan Gudang</option>
                  <option value="Administrasi & Lainnya">Administrasi & Lainnya</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Nominal Pengeluaran (Rp)</label>
                <input 
                  type="number" 
                  className="form-control"
                  placeholder="Contoh: 150000"
                  value={opAmount}
                  onChange={(e) => setOpAmount(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Tanggal Transaksi</label>
                <input 
                  type="date" 
                  className="form-control"
                  value={opDate}
                  onChange={(e) => setOpDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Keterangan Ringkas</label>
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="Contoh: Pembelian es balok 10 biji"
                  value={opDesc}
                  onChange={(e) => setOpDesc(e.target.value)}
                />
              </div>

              <div style={{ marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Simpan Biaya Operasional
                </button>
              </div>
            </form>
          </div>

          {/* OpEx History table */}
          <div className="card" style={{ gridColumn: 'span 2' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 className="card-title" style={{ margin: 0 }}>
                <TrendingDown size={18} style={{ marginRight: '6px', display: 'inline' }} />
                History Pengeluaran Operasional
              </h3>
              <button 
                className="btn btn-outline btn-sm no-print" 
                onClick={() => window.print()}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Printer size={14} /> Cetak PDF
              </button>
            </div>
            
            <div className="table-container" style={{ border: 'none' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Kategori</th>
                    <th>Keterangan</th>
                    <th>Nominal</th>
                  </tr>
                </thead>
                <tbody>
                  {opex.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                        Belum ada pencatatan operasional harian.
                      </td>
                    </tr>
                  ) : (
                    opex.map(op => (
                      <tr key={op.id}>
                        <td>{op.date}</td>
                        <td>
                          <span className="badge badge-info">{op.category}</span>
                        </td>
                        <td>{op.description}</td>
                        <td style={{ fontWeight: '600', color: 'var(--danger)' }}>
                          Rp {op.amount.toLocaleString('id-ID')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. DAILY CASHFLOW VIEW */}
      {activeTab === 'cashflow' && (
        <div className="grid-cols-3" style={{ alignItems: 'start' }}>
          
          {/* Add Manual Cash entry */}
          <div className="card no-print">
            <h3 className="card-title">Input Aliran Kas Manual</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>
              Gunakan form ini untuk mencatat transaksi keuangan di luar penjualan/HPP/OpEx rutin (misal: suntikan modal awal pemilik, penarikan kas, pinjaman bank, dll.).
            </p>

            {cfSuccess && (
              <div className="alert alert-success" style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'var(--primary)', border: '1px solid var(--primary)' }}>
                <CheckCircle2 size={16} />
                {cfSuccess}
              </div>
            )}

            <form onSubmit={handleCashflowSubmit}>
              <div className="form-group">
                <label className="form-label">Tipe Aliran Kas</label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <label style={{ flex: 1 }}>
                    <input 
                      type="radio" 
                      name="cfType" 
                      value="Masuk"
                      checked={cfType === 'Masuk'}
                      onChange={() => setCfType('Masuk')}
                      style={{ marginRight: '8px' }}
                    />
                    Kas Masuk
                  </label>
                  <label style={{ flex: 1 }}>
                    <input 
                      type="radio" 
                      name="cfType" 
                      value="Keluar"
                      checked={cfType === 'Keluar'}
                      onChange={() => setCfType('Keluar')}
                      style={{ marginRight: '8px' }}
                    />
                    Kas Keluar
                  </label>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Kategori Transaksi</label>
                  <input 
                    type="text" 
                    className="form-control"
                    placeholder="Contoh: Setoran Modal"
                    value={cfCategory}
                    onChange={(e) => setCfCategory(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Nominal Kas (Rp)</label>
                  <input 
                    type="number" 
                    className="form-control"
                    placeholder="Masukkan nominal"
                    value={cfAmount}
                    onChange={(e) => setCfAmount(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Tanggal Transaksi</label>
                <input 
                  type="date" 
                  className="form-control"
                  value={cfDate}
                  onChange={(e) => setCfDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Deskripsi Lengkap</label>
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="Keterangan transaksi..."
                  value={cfDesc}
                  onChange={(e) => setCfDesc(e.target.value)}
                />
              </div>

              <div style={{ marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Catat Aliran Kas
                </button>
              </div>
            </form>
          </div>

          {/* Daily Cash Book log */}
          <div className="card" style={{ gridColumn: 'span 2' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 className="card-title" style={{ margin: 0 }}>
                <DollarSign size={18} style={{ marginRight: '6px', display: 'inline' }} />
                Buku Kas Harian (Cashbook Ledger)
              </h3>
              <button 
                className="btn btn-outline btn-sm no-print" 
                onClick={() => window.print()}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Printer size={14} /> Cetak PDF
              </button>
            </div>
            
            <div className="table-container" style={{ border: 'none' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Kategori / Deskripsi</th>
                    <th>Tipe Kas</th>
                    <th>Nominal</th>
                  </tr>
                </thead>
                <tbody>
                  {cashflow.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                        Belum ada pencatatan arus kas.
                      </td>
                    </tr>
                  ) : (
                    cashflow.map(cf => (
                      <tr key={cf.id}>
                        <td>{cf.date}</td>
                        <td>
                          <strong>{cf.category}</strong>
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
                            {cf.description}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${cf.type === 'Masuk' ? 'badge-success' : 'badge-danger'}`}>
                            Kas {cf.type}
                          </span>
                        </td>
                        <td style={{ 
                          fontWeight: '600', 
                          color: cf.type === 'Masuk' ? 'var(--primary)' : 'var(--danger)' 
                        }}>
                          {cf.type === 'Masuk' ? '+' : '-'} Rp {cf.amount.toLocaleString('id-ID')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. PROFIT & LOSS REPORT VIEW */}
      {activeTab === 'pl_statement' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h3 className="card-title" style={{ margin: 0 }}>
                <TrendingUp size={18} style={{ marginRight: '6px', display: 'inline' }} />
                Laporan Laba Rugi Komparatif (Profit &amp; Loss)
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }} className="no-print">
                Kalkulasi otomatis pendapatan, HPP produk terjual, kerugian susut daging, dan biaya operasional.
              </p>
              <div className="print-only" style={{ margin: '8px 0', fontSize: '0.95rem', fontWeight: '600', color: '#000000' }}>
                Periode: {new Date(plStart).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} s/d {new Date(plEnd).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
            </div>
            
            {/* Action Buttons & Filters */}
            <div className="no-print" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button 
                className="btn btn-outline btn-sm" 
                onClick={() => window.print()}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Printer size={14} /> Cetak PDF
              </button>
              
              {/* Filter Date Range */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: 'var(--bg-tertiary)', padding: '8px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                <Calendar size={16} style={{ color: 'var(--text-secondary)' }} />
                <input 
                  type="date" 
                  className="form-control" 
                  style={{ width: '140px', padding: '6px', border: 'none', background: 'none', fontSize: '0.85rem' }} 
                  value={plStart}
                  onChange={(e) => setPlStart(e.target.value)}
                />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>s/d</span>
                <input 
                  type="date" 
                  className="form-control" 
                  style={{ width: '140px', padding: '6px', border: 'none', background: 'none', fontSize: '0.85rem' }} 
                  value={plEnd}
                  onChange={(e) => setPlEnd(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '24px' }}>
            
            {/* 1. Pendapatan Penjualan */}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 20px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-tertiary)', borderLeft: '4px solid var(--info)' }}>
              <div>
                <strong style={{ display: 'block', fontSize: '1rem' }}>Pendapatan Penjualan</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total invoice tagihan terbit ({report.invoicesCount} Invoice)</span>
              </div>
              <strong style={{ fontSize: '1.2rem', color: 'var(--text-primary)', alignSelf: 'center' }}>
                Rp {report.revenue.toLocaleString('id-ID')}
              </strong>
            </div>

            {/* 2. HPP */}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 20px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-tertiary)', borderLeft: '4px solid var(--danger)' }}>
              <div>
                <strong style={{ display: 'block', fontSize: '1rem' }}>Harga Pokok Penjualan (HPP)</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Nilai modal beli dari batch barang yang terjual (FIFO)</span>
              </div>
              <strong style={{ fontSize: '1.2rem', color: 'var(--danger)', alignSelf: 'center' }}>
                - Rp {report.cogs.toLocaleString('id-ID')}
              </strong>
            </div>

            {/* Divider Laba Kotor */}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 20px', borderBottom: '2px solid var(--border-color)', margin: '4px 0' }}>
              <span style={{ fontWeight: 'bold', textTransform: 'uppercase', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Laba Kotor (Gross Profit)</span>
              <strong style={{ fontSize: '1.25rem', color: 'var(--primary)' }}>
                Rp {report.grossProfit.toLocaleString('id-ID')}
              </strong>
            </div>

            {/* 3. Beban Susut */}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 20px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-tertiary)', borderLeft: '4px solid var(--warning)' }}>
              <div>
                <strong style={{ display: 'block', fontSize: '1rem' }}>Kerugian Penyusutan Barang (Shrinkage)</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Valuasi kerugian berat daging menguap/BS ({report.shrinkageCount} koreksi)</span>
              </div>
              <strong style={{ fontSize: '1.2rem', color: 'var(--warning)', alignSelf: 'center' }}>
                - Rp {report.shrinkageLoss.toLocaleString('id-ID')}
              </strong>
            </div>

            {/* 4. OpEx */}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 20px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-tertiary)', borderLeft: '4px solid var(--danger)' }}>
              <div>
                <strong style={{ display: 'block', fontSize: '1rem' }}>Beban Operasional (OpEx)</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pengeluaran harian, bensin, listrik pendingin ({report.opexItemsCount} pengeluaran)</span>
              </div>
              <strong style={{ fontSize: '1.2rem', color: 'var(--danger)', alignSelf: 'center' }}>
                - Rp {report.opex.toLocaleString('id-ID')}
              </strong>
            </div>

            {/* Double Divider Laba Bersih */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              padding: '16px 20px', 
              borderRadius: 'var(--radius-md)', 
              backgroundColor: report.netProfit >= 0 ? 'var(--primary-glow)' : 'var(--danger-glow)',
              border: `1px dashed ${report.netProfit >= 0 ? 'var(--primary)' : 'var(--danger)'}`,
              marginTop: '12px' 
            }}>
              <div>
                <strong style={{ display: 'block', fontSize: '1.1rem', color: report.netProfit >= 0 ? 'var(--primary)' : 'var(--danger)' }}>
                  Laba Bersih (Net Profit)
                </strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Hasil bersih setelah dikurangi HPP, susut barang, dan pengeluaran operasional</span>
              </div>
              <strong style={{ 
                fontSize: '1.6rem', 
                color: report.netProfit >= 0 ? 'var(--primary)' : 'var(--danger)',
                fontWeight: 'bold',
                alignSelf: 'center' 
              }}>
                Rp {report.netProfit.toLocaleString('id-ID')}
              </strong>
            </div>

            {/* Financial Health Tip */}
            <div style={{ display: 'flex', gap: '10px', padding: '12px 16px', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '8px' }}>
              <Percent size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <div>
                <strong>Margin Laba Bersih:</strong> {report.revenue > 0 ? ((report.netProfit / report.revenue) * 100).toFixed(1) : 0}% 
                dari total omset penjualan. Pertahankan persentase susut daging di bawah 2% untuk menjaga profitabilitas bisnis chicken supplier Anda.
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default Finance;
