// Dashboard.jsx - Summary and Expiry Warnings View
import React from 'react';
import { dbStore } from '../db/dbStore';
import { 
  TrendingUp, 
  Boxes, 
  DollarSign, 
  AlertTriangle, 
  PlusCircle, 
  Scale, 
  ArrowRight,
  TrendingDown,
  FileText
} from 'lucide-react';

function Dashboard({ dbState, setActiveView }) {
  const { cashflow = [], batches = [], invoices = [], items = [] } = dbState || {};

  // 1. Calculate Active Cash Balance
  const totalCashIn = cashflow.filter(cf => cf.type === 'Masuk').reduce((acc, curr) => acc + curr.amount, 0);
  const totalCashOut = cashflow.filter(cf => cf.type === 'Keluar').reduce((acc, curr) => acc + curr.amount, 0);
  const cashBalance = totalCashIn - totalCashOut;

  // 2. Calculate Outstanding Receivables (Total Piutang)
  const totalReceivables = invoices
    .filter(inv => inv.statusBayar === 'Belum Lunas')
    .reduce((acc, curr) => acc + (curr.totalTagihan - curr.pembayaranTerima), 0);

  // 3. Calculate Stock Weight and Valuation
  const activeBatches = batches.filter(b => b.status === 'Aktif' && b.currentWeight > 0);
  const totalStockWeight = activeBatches.reduce((acc, curr) => acc + curr.currentWeight, 0);
  const totalInventoryValuation = activeBatches.reduce((acc, curr) => acc + (curr.currentWeight * curr.buyPrice), 0);

  // 4. Group Batches by Expiry Status
  const getExpiryCategory = (expiryDateStr) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expDate = new Date(expiryDateStr);
    expDate.setHours(0, 0, 0, 0);
    
    const diffTime = expDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 0) return { category: 'expired', label: 'Sudah Kedaluwarsa', class: 'indicator-red', days: diffDays };
    if (diffDays <= 2) return { category: 'red', label: `Mendesak (${diffDays} hari)`, class: 'indicator-red', days: diffDays };
    if (diffDays <= 5) return { category: 'yellow', label: `Perhatian (${diffDays} hari)`, class: 'indicator-yellow', days: diffDays };
    return { category: 'green', label: `Aman (${diffDays} hari)`, class: 'indicator-green', days: diffDays };
  };

  const batchesWithExpiry = activeBatches.map(b => {
    const item = items.find(i => i.id === b.itemId);
    return {
      ...b,
      itemName: item ? item.name : 'Unknown Product',
      expiryStatus: getExpiryCategory(b.expiredDate)
    };
  }).sort((a, b) => a.expiryStatus.days - b.expiryStatus.days);

  const urgentBatches = batchesWithExpiry.filter(b => b.expiryStatus.category === 'red' || b.expiryStatus.category === 'expired');
  const warningBatches = batchesWithExpiry.filter(b => b.expiryStatus.category === 'yellow');

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Ringkasan Operasional</h2>
          <p className="page-subtitle">Selamat datang di sistem pembukuan & Cold Storage ChickenFlow</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-secondary" onClick={() => dbStore.resetDb()}>
            Muat Ulang Demo
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid-cols-4" style={{ marginBottom: '36px' }}>
        <div className="kpi-card kpi-success">
          <div className="kpi-info-wrapper">
            <span className="kpi-label">Kas Aktif</span>
            <span className="kpi-value">Rp {cashBalance.toLocaleString('id-ID')}</span>
            <span className="kpi-change up">
              <TrendingUp size={14} /> Total Kas Berjalan
            </span>
          </div>
          <div className="kpi-icon-container">
            <DollarSign size={22} style={{ color: 'var(--primary)' }} />
          </div>
        </div>

        <div className="kpi-card kpi-info">
          <div className="kpi-info-wrapper">
            <span className="kpi-label">Piutang Restoran</span>
            <span className="kpi-value">Rp {totalReceivables.toLocaleString('id-ID')}</span>
            <span className="kpi-change up" style={{ color: 'var(--text-muted)' }}>
              Belum Lunas
            </span>
          </div>
          <div className="kpi-icon-container">
            <ArrowRight size={22} style={{ color: 'var(--info)' }} />
          </div>
        </div>

        <div className="kpi-card kpi-warning">
          <div className="kpi-info-wrapper">
            <span className="kpi-label">Valuasi Cold Storage</span>
            <span className="kpi-value">Rp {totalInventoryValuation.toLocaleString('id-ID')}</span>
            <span className="kpi-change up" style={{ color: 'var(--warning)' }}>
              Berdasarkan HPP Beli
            </span>
          </div>
          <div className="kpi-icon-container">
            <Boxes size={22} style={{ color: 'var(--warning)' }} />
          </div>
        </div>

        <div className="kpi-card kpi-info">
          <div className="kpi-info-wrapper">
            <span className="kpi-label">Berat Stok Aktif</span>
            <span className="kpi-value">{totalStockWeight.toFixed(1)} Kg</span>
            <span className="kpi-change up" style={{ color: 'var(--info)' }}>
              Semua Potongan Ayam
            </span>
          </div>
          <div className="kpi-icon-container">
            <Scale size={22} style={{ color: 'var(--info)' }} />
          </div>
        </div>
      </div>

      {/* Main Dashboard Section */}
      <div className="grid-cols-2" style={{ alignItems: 'start', marginBottom: '32px' }}>
        
        {/* Left Hand: Expiry Warning Panel */}
        <div className="card">
          <h3 className="card-title" style={{ color: 'var(--danger)' }}>
            <AlertTriangle size={20} />
            Dasbor Pemantauan Umur Simpan (FIFO Alerts)
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
            Berikut adalah batch daging ayam mentah di cold storage yang mendekati atau telah melewati batas kedaluwarsa.
          </p>

          {urgentBatches.length === 0 && warningBatches.length === 0 ? (
            <div className="alert alert-success" style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'var(--primary)', border: '1px solid var(--primary)', borderRadius: 'var(--radius-sm)' }}>
              Stok aman! Tidak ada produk yang mendekati masa kedaluwarsa dalam 5 hari ke depan.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Expired & Red Alert */}
              {urgentBatches.map(b => (
                <div key={b.id} className="alert alert-danger" style={{ margin: 0, justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div className="expiry-indicator indicator-red">
                      <span className="indicator-dot"></span>
                    </div>
                    <div>
                      <strong style={{ display: 'block' }}>{b.itemName}</strong>
                      <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                        Batch: {b.batchNo} | Stok: {b.currentWeight} Kg
                      </span>
                    </div>
                  </div>
                  <span style={{ fontWeight: 'bold', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                    {b.expiryStatus.label}
                  </span>
                </div>
              ))}

              {/* Yellow Alert */}
              {warningBatches.map(b => (
                <div key={b.id} className="alert alert-warning" style={{ margin: 0, justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div className="expiry-indicator indicator-yellow">
                      <span className="indicator-dot"></span>
                    </div>
                    <div>
                      <strong style={{ display: 'block' }}>{b.itemName}</strong>
                      <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                        Batch: {b.batchNo} | Stok: {b.currentWeight} Kg
                      </span>
                    </div>
                  </div>
                  <span style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>
                    {b.expiryStatus.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          {batchesWithExpiry.length > 0 && (
            <div style={{ marginTop: '20px', textAlign: 'right' }}>
              <button className="btn btn-outline btn-sm" onClick={() => setActiveView('inventory')}>
                Lihat Semua Batch di Cold Storage <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>

        {/* Right Hand: Warehouse Operations Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="card">
            <h3 className="card-title">
              <Boxes size={20} style={{ color: 'var(--primary)' }} />
              Aksi Cepat Admin Lapangan (Mobile-Ready)
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
              Pintasan transaksi gudang. Didesain dengan tombol-tombol input ukuran besar untuk operasional di lapangan.
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <button 
                className="btn btn-secondary" 
                style={{ justifyContent: 'space-between', padding: '16px 20px', fontSize: '1rem' }}
                onClick={() => setActiveView('inventory')}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <PlusCircle size={22} style={{ color: 'var(--primary)' }} />
                  <strong>1. Input Barang Masuk (Inbound)</strong>
                </span>
                <ArrowRight size={18} />
              </button>

              <button 
                className="btn btn-secondary" 
                style={{ justifyContent: 'space-between', padding: '16px 20px', fontSize: '1rem' }}
                onClick={() => setActiveView('inventory')}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Scale size={22} style={{ color: 'var(--accent)' }} />
                  <strong>2. Potong & Konversi Ayam (Repacking)</strong>
                </span>
                <ArrowRight size={18} />
              </button>

              <button 
                className="btn btn-secondary" 
                style={{ justifyContent: 'space-between', padding: '16px 20px', fontSize: '1rem' }}
                onClick={() => setActiveView('inventory')}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <AlertTriangle size={22} style={{ color: 'var(--warning)' }} />
                  <strong>3. Koreksi Berat / Susut Alami</strong>
                </span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>

          {/* Quick Invoice/AR Summary */}
          <div className="card">
            <h3 className="card-title">
              <FileText size={20} style={{ color: 'var(--info)' }} />
              Invoice Penjualan Aktif
            </h3>
            
            {invoices.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '20px 0' }}>
                Belum ada transaksi invoice penjualan saat ini.
              </p>
            ) : (
              <div className="table-container" style={{ margin: 0, maxHeight: '200px' }}>
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Invoice</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.slice(0, 3).map(inv => (
                      <tr key={inv.id}>
                        <td>
                          <strong>{inv.noInvoice}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            JT: {inv.tanggalJatuhTempo}
                          </div>
                        </td>
                        <td>Rp {inv.totalTagihan.toLocaleString('id-ID')}</td>
                        <td>
                          <span className={`badge ${inv.statusBayar === 'Lunas' ? 'badge-success' : 'badge-warning'}`}>
                            {inv.statusBayar}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            {invoices.length > 0 && (
              <div style={{ marginTop: '14px', textAlign: 'right' }}>
                <button className="btn btn-outline btn-sm" onClick={() => setActiveView('sales')}>
                  Lihat Semua Tagihan <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
