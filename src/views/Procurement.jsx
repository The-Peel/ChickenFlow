// Procurement.jsx - Raw material purchasing & butchering services view
import React, { useState } from 'react';
import { dbStore } from '../db/dbStore';
import { Scale, Truck, DollarSign, PlusCircle, CheckCircle2, FileText } from 'lucide-react';

function Procurement({ dbState }) {
  const { cashflow = [] } = dbState || {};

  const [vendorName, setVendorName] = useState('');
  const [butcherFee, setButcherFee] = useState('');
  const [chickenWeight, setChickenWeight] = useState('');
  const [procDate, setProcDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Filter cashflows for Procurement (Pembelian Stok)
  const procurementLog = cashflow.filter(cf => cf.category === 'Pembelian Stok');
  const totalProcurementSpend = procurementLog.reduce((acc, curr) => acc + curr.amount, 0);

  const handleSubmitButchering = (e) => {
    e.preventDefault();
    if (!vendorName || !butcherFee || !chickenWeight) {
      alert('Mohon isi semua field wajib!');
      return;
    }

    const amount = Number(butcherFee);
    const weight = Number(chickenWeight);
    const desc = `[Butchering] Biaya Potong oleh ${vendorName} untuk ${weight} Kg ayam (${notes || 'tanpa catatan'})`;

    try {
      // Record cashflow outflow for butchering service
      dbStore.addManualCashflow('Keluar', 'Pembelian Stok', amount, desc, procDate);
      setSuccessMsg('Biaya butchering berhasil dicatat ke pengeluaran HPP!');
      setVendorName('');
      setButcherFee('');
      setChickenWeight('');
      setNotes('');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert('Gagal menyimpan pengeluaran: ' + err.message);
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Pembelian & Butchering</h2>
          <p className="page-subtitle">Pencatatan nota pembelian ayam utuh, tagihan jasa potong, dan pelacakan biaya HPP produksi</p>
        </div>
      </div>

      <div className="grid-cols-3" style={{ alignItems: 'start' }}>
        
        {/* Record Butchering Bill (Form) */}
        <div className="card">
          <h3 className="card-title">
            <Scale size={20} style={{ color: 'var(--primary)' }} />
            Catat Tagihan Jasa Potong (Butchering)
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>
            Biaya dari pihak pemotong eksternal atau upah harian potong yang dihitung sebagai penambah nilai Harga Pokok Penjualan (HPP).
          </p>

          {successMsg && (
            <div className="alert alert-success" style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'var(--primary)', border: '1px solid var(--primary)' }}>
              <CheckCircle2 size={16} />
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmitButchering}>
            <div className="form-group">
              <label className="form-label">Nama Vendor / Pemotong</label>
              <input 
                type="text" 
                className="form-control"
                placeholder="Contoh: RPH (Rumah Potong) Sukamaju"
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Berat Ayam Baku (Kg)</label>
                <input 
                  type="number" 
                  className="form-control"
                  placeholder="Contoh: 150"
                  value={chickenWeight}
                  onChange={(e) => setChickenWeight(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Total Biaya Jasa (Rp)</label>
                <input 
                  type="number" 
                  className="form-control"
                  placeholder="Contoh: 450000"
                  value={butcherFee}
                  onChange={(e) => setButcherFee(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Tanggal Transaksi</label>
              <input 
                type="date" 
                className="form-control"
                value={procDate}
                onChange={(e) => setProcDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Keterangan / Catatan</label>
              <input 
                type="text" 
                className="form-control"
                placeholder="Catatan tambahan..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div style={{ marginTop: '24px' }}>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Simpan Biaya Butchering
              </button>
            </div>
          </form>
        </div>

        {/* History Log (Right 2 columns) */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 className="card-title" style={{ margin: 0 }}>
              <FileText size={20} style={{ color: 'var(--info)' }} />
              Log Pembelian Stok & Jasa Butchering
            </h3>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Total Pengeluaran: <strong style={{ color: 'var(--danger)' }}>Rp {totalProcurementSpend.toLocaleString('id-ID')}</strong>
            </span>
          </div>

          <div className="table-container" style={{ border: 'none' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Deskripsi Transaksi</th>
                  <th>Metode</th>
                  <th>Pengeluaran</th>
                </tr>
              </thead>
              <tbody>
                {procurementLog.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                      Belum ada pencatatan transaksi pembelian ayam atau butchering.
                    </td>
                  </tr>
                ) : (
                  procurementLog.map(log => (
                    <tr key={log.id}>
                      <td>{log.date}</td>
                      <td>
                        <strong>{log.description.split(' ')[0]}</strong>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
                          {log.description}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-info">Kas Keluar</span>
                      </td>
                      <td style={{ color: 'var(--danger)', fontWeight: '600' }}>
                        Rp {log.amount.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Procurement;
