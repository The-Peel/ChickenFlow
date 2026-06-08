// Sales.jsx - Customer, Pricing, Delivery Orders & Invoicing View
import React, { useState } from 'react';
import { dbStore } from '../db/dbStore';
import { 
  ShoppingBag, 
  Users, 
  DollarSign, 
  FileText, 
  Plus, 
  Trash2, 
  AlertTriangle, 
  CheckCircle2, 
  Calendar,
  Printer
} from 'lucide-react';

function Sales({ dbState }) {
  const { items = [], customers = [], deliveryOrders = [], doItems = [], invoices = [] } = dbState || {};

  const [activeTab, setActiveTab] = useState('customers'); // customers, pricing, delivery_order, invoices_ar

  // DO Print State
  const [printDoData, setPrintDoData] = useState(null);

  // 1. CUSTOMER STATE
  const [custName, setCustName] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [custPic, setCustPic] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custTop, setCustTop] = useState(7);
  const [custSuccess, setCustSuccess] = useState('');

  // 2. DYNAMIC PRICING STATE
  const [priceDate, setPriceDate] = useState(new Date().toISOString().split('T')[0]);
  const [priceTargetCust, setPriceTargetCust] = useState(''); // empty for general price
  const [priceSuccess, setPriceSuccess] = useState('');
  // Object holding temp inputs: { [itemId]: priceValue }
  const [pricingInputs, setPricingInputs] = useState({});

  // 3. DELIVERY ORDER BUILDER STATE
  const [doCustomer, setDoCustomer] = useState('');
  const [doDate, setDoDate] = useState(new Date().toISOString().split('T')[0]);
  const [doRows, setDoRows] = useState([{ itemId: '', weight: '' }]);
  const [doSuccess, setDoSuccess] = useState('');

  // 4. CONFIRM DO & INVOICE PAYMENT STATE
  const [selectedDoForDelivery, setSelectedDoForDelivery] = useState(null); // DO object being delivered
  const [deliveryWeights, setDeliveryWeights] = useState({}); // { [itemId]: actualWeight }
  
  const [paymentInvoice, setPaymentInvoice] = useState(null); // Invoice object being paid
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);

  // --- HANDLERS ---

  // CUSTOMER ADD
  const handleCustomerSubmit = (e) => {
    e.preventDefault();
    if (!custName || !custAddress || !custPic || !custPhone) {
      alert('Mohon isi seluruh data restoran!');
      return;
    }
    dbStore.addCustomer(custName, custAddress, custPic, custPhone, custTop);
    setCustSuccess('Mitra Restoran baru berhasil ditambahkan!');
    setCustName('');
    setCustAddress('');
    setCustPic('');
    setCustPhone('');
    setCustTop(7);
    setTimeout(() => setCustSuccess(''), 4000);
  };

  // PRICING HANDLERS
  const handleLoadPrices = () => {
    const temp = {};
    items.forEach(item => {
      const price = dbStore.getPriceForCustomer(item.id, priceTargetCust || null, priceDate);
      temp[item.id] = price || '';
    });
    setPricingInputs(temp);
  };

  // Run load prices on first open of pricing tab or selection change
  React.useEffect(() => {
    if (activeTab === 'pricing') {
      handleLoadPrices();
    }
  }, [activeTab, priceDate, priceTargetCust]);

  const handleSavePrices = (e) => {
    e.preventDefault();
    try {
      Object.keys(pricingInputs).forEach(itemId => {
        const val = pricingInputs[itemId];
        if (val !== undefined && val !== '') {
          dbStore.setDailyPrice(itemId, priceTargetCust || null, val, priceDate);
        }
      });
      setPriceSuccess('Harga harian berhasil diperbarui!');
      setTimeout(() => setPriceSuccess(''), 4000);
    } catch (err) {
      alert('Gagal menyimpan harga: ' + err.message);
    }
  };

  // DO BUILDER ROW MANAGEMENT
  const handleAddDoRow = () => {
    setDoRows([...doRows, { itemId: '', weight: '' }]);
  };

  const handleRemoveDoRow = (idx) => {
    setDoRows(doRows.filter((_, i) => i !== idx));
  };

  const handleDoRowChange = (idx, field, val) => {
    const updated = [...doRows];
    updated[idx][field] = val;
    setDoRows(updated);
  };

  // SUBMIT DO
  const handleDoSubmit = (e) => {
    e.preventDefault();
    if (!doCustomer || doRows.some(r => !r.itemId || !r.weight)) {
      alert('Mohon lengkapi data Surat Jalan!');
      return;
    }

    // Prepare items list
    const itemsOrdered = doRows.map(r => ({
      itemId: r.itemId,
      weightOrdered: Number(r.weight)
    }));

    try {
      const res = dbStore.createDeliveryOrder(doCustomer, itemsOrdered, doDate);
      setDoSuccess(`Surat Jalan ${res.deliveryOrder.noDo} berhasil dibuat dalam status DRAFT!`);
      setDoCustomer('');
      setDoRows([{ itemId: '', weight: '' }]);
      setTimeout(() => {
        setDoSuccess('');
        setActiveTab('invoices_ar'); // Redirect to manage DOs
      }, 3000);
    } catch (err) {
      alert('Gagal membuat Surat Jalan: ' + err.message);
    }
  };

  // CONFIRM DELIVERY WORKFLOW
  const openDeliveryConfirm = (doObj) => {
    setSelectedDoForDelivery(doObj);
    const relatedItems = doItems.filter(di => di.doId === doObj.id);
    const weights = {};
    relatedItems.forEach(ri => {
      weights[ri.itemId] = ri.weightOrdered;
    });
    setDeliveryWeights(weights);
  };

  const handleDeliveryConfirmSubmit = (e) => {
    e.preventDefault();
    if (!selectedDoForDelivery) return;

    const relatedItems = doItems.filter(di => di.doId === selectedDoForDelivery.id);
    
    try {
      // Structure the confirmed items parameter: array of { itemId, weightDelivered, allocations }
      const confirmedItems = relatedItems.map(ri => {
        const deliveredWeight = Number(deliveryWeights[ri.itemId]);
        
        // Recalculate FIFO allocations based on actual delivered weight if modified
        // In a real system, the admin confirms which batch they actually grabbed
        const allocationResult = dbStore.suggestFIFOBatches(ri.itemId, deliveredWeight);
        
        if (!allocationResult.satisfied) {
          throw new Error(`Stok produk ${items.find(i => i.id === ri.itemId)?.name} di cold storage tidak cukup untuk mengirim ${deliveredWeight} Kg`);
        }

        return {
          itemId: ri.itemId,
          weightDelivered: deliveredWeight,
          allocations: allocationResult.allocation
        };
      });

      const res = dbStore.confirmDeliveryOrder(selectedDoForDelivery.id, confirmedItems, selectedDoForDelivery.tanggal);
      alert('Surat jalan berhasil dikirim! Invoice tagihan otomatis terbit.');
      
      // Setup print data
      const customer = customers.find(c => c.id === selectedDoForDelivery.customerId);
      const itemsList = confirmedItems.map(item => {
        const itemInfo = items.find(i => i.id === item.itemId);
        const unitPrice = dbStore.getPriceForCustomer(item.itemId, selectedDoForDelivery.customerId, selectedDoForDelivery.tanggal);
        return {
          name: itemInfo ? itemInfo.name : 'Potongan Ayam',
          weight: item.weightDelivered,
          price: unitPrice,
          total: item.weightDelivered * unitPrice
        };
      });

      setPrintDoData({
        noDo: res.deliveryOrder.noDo,
        noInvoice: res.invoice.noInvoice,
        customerName: customer ? customer.name : 'Unknown Restaurant',
        customerAddress: customer ? customer.address : '-',
        customerPic: customer ? customer.pic : '-',
        customerPhone: customer ? customer.phone : '-',
        tanggal: res.deliveryOrder.tanggal,
        tanggalJatuhTempo: res.invoice.tanggalJatuhTempo,
        topDays: customer ? customer.topDays : 0,
        items: itemsList,
        totalTagihan: res.invoice.totalTagihan,
        isDraft: false
      });

      setSelectedDoForDelivery(null);

      // Auto trigger print
      document.body.classList.add('print-do-mode');
      setTimeout(() => {
        window.print();
        document.body.classList.remove('print-do-mode');
      }, 300);
    } catch (err) {
      alert('Gagal mengonfirmasi pengiriman: ' + err.message);
    }
  };

  const handlePrintDo = (doObj) => {
    const customer = customers.find(c => c.id === doObj.customerId);
    const relatedInvoice = invoices.find(inv => inv.doId === doObj.id);
    const relatedItems = doItems.filter(di => di.doId === doObj.id);
    
    const itemsList = relatedItems.map(ri => {
      const itemInfo = items.find(i => i.id === ri.itemId);
      const unitPrice = dbStore.getPriceForCustomer(ri.itemId, doObj.customerId, doObj.tanggal);
      return {
        name: itemInfo ? itemInfo.name : 'Potongan Ayam',
        weight: ri.weightDelivered,
        price: unitPrice,
        total: ri.weightDelivered * unitPrice
      };
    });

    setPrintDoData({
      noDo: doObj.noDo,
      noInvoice: relatedInvoice ? relatedInvoice.noInvoice : '-',
      customerName: customer ? customer.name : 'Unknown Restaurant',
      customerAddress: customer ? customer.address : '-',
      customerPic: customer ? customer.pic : '-',
      customerPhone: customer ? customer.phone : '-',
      tanggal: doObj.tanggal,
      tanggalJatuhTempo: relatedInvoice ? relatedInvoice.tanggalJatuhTempo : '-',
      topDays: customer ? customer.topDays : 0,
      items: itemsList,
      totalTagihan: relatedInvoice ? relatedInvoice.totalTagihan : itemsList.reduce((sum, i) => sum + i.total, 0),
      isDraft: doObj.status === 'Draft'
    });

    document.body.classList.add('print-do-mode');
    setTimeout(() => {
      window.print();
      document.body.classList.remove('print-do-mode');
    }, 100);
  };

  // INVOICE PAYMENT WORKFLOW
  const openPaymentModal = (invoice) => {
    setPaymentInvoice(invoice);
    // Suggest payment of remaining balance
    const balance = invoice.totalTagihan - invoice.pembayaranTerima;
    setPaymentAmount(balance);
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    if (!paymentInvoice || !paymentAmount) return;

    try {
      dbStore.payInvoice(paymentInvoice.id, Number(paymentAmount), paymentDate);
      alert('Pembayaran invoice berhasil dicatat!');
      setPaymentInvoice(null);
      setPaymentAmount('');
    } catch (err) {
      alert('Gagal mencatat pembayaran: ' + err.message);
    }
  };

  // AGING RECEIVABLE ANALYSIS (A/R Aging)
  const getARAgingReport = () => {
    const today = new Date();
    today.setHours(0,0,0,0);

    const aging = {
      current: 0, // Belum jatuh tempo
      l1_7: 0,   // Telat 1-7 hari
      l8_14: 0,  // Telat 8-14 hari
      l15_30: 0, // Telat 15-30 hari
      lOver30: 0 // Telat > 30 hari
    };

    const unpaidInvoices = invoices.filter(inv => inv.statusBayar === 'Belum Lunas');

    unpaidInvoices.forEach(inv => {
      const balance = inv.totalTagihan - inv.pembayaranTerima;
      const dueDate = new Date(inv.tanggalJatuhTempo);
      dueDate.setHours(0,0,0,0);

      const diffTime = today - dueDate;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays <= 0) {
        aging.current += balance;
      } else if (diffDays <= 7) {
        aging.l1_7 += balance;
      } else if (diffDays <= 14) {
        aging.l8_14 += balance;
      } else if (diffDays <= 30) {
        aging.l15_30 += balance;
      } else {
        aging.lOver30 += balance;
      }
    });

    return aging;
  };

  const arAging = getARAgingReport();

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Penjualan & Distribusi</h2>
          <p className="page-subtitle">Pemasaran, kontrak harga harian, pengiriman barang, dan penagihan piutang</p>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="tab-container">
        <button className={`tab-btn ${activeTab === 'customers' ? 'active' : ''}`} onClick={() => setActiveTab('customers')}>
          <Users size={16} style={{ marginRight: '6px', display: 'inline' }} />
          Mitra Restoran
        </button>
        <button className={`tab-btn ${activeTab === 'pricing' ? 'active' : ''}`} onClick={() => setActiveTab('pricing')}>
          <DollarSign size={16} style={{ marginRight: '6px', display: 'inline' }} />
          Harga Harian (Dynamic)
        </button>
        <button className={`tab-btn ${activeTab === 'delivery_order' ? 'active' : ''}`} onClick={() => setActiveTab('delivery_order')}>
          <ShoppingBag size={16} style={{ marginRight: '6px', display: 'inline' }} />
          Buat Surat Jalan
        </button>
        <button className={`tab-btn ${activeTab === 'invoices_ar' ? 'active' : ''}`} onClick={() => setActiveTab('invoices_ar')}>
          <FileText size={16} style={{ marginRight: '6px', display: 'inline' }} />
          Surat Jalan & Invoice (A/R)
        </button>
      </div>

      {/* 1. CUSTOMERS VIEW */}
      {activeTab === 'customers' && (
        <div className="grid-cols-3" style={{ alignItems: 'start' }}>
          {/* Add Customer */}
          <div className="card">
            <h3 className="card-title">Tambah Mitra Restoran</h3>
            
            {custSuccess && (
              <div className="alert alert-success" style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'var(--primary)', border: '1px solid var(--primary)' }}>
                <CheckCircle2 size={16} />
                {custSuccess}
              </div>
            )}

            <form onSubmit={handleCustomerSubmit}>
              <div className="form-group">
                <label className="form-label">Nama Restoran / Outlet</label>
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="Contoh: Katsu Resto Central"
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Alamat Lengkap Pengiriman</label>
                <textarea 
                  className="form-control"
                  rows="3"
                  placeholder="Alamat outlet restoran..."
                  value={custAddress}
                  onChange={(e) => setCustAddress(e.target.value)}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Nama PIC Kontak</label>
                  <input 
                    type="text" 
                    className="form-control"
                    placeholder="Nama manager/admin"
                    value={custPic}
                    onChange={(e) => setCustPic(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Nomor Telepon</label>
                  <input 
                    type="text" 
                    className="form-control"
                    placeholder="0812xxxxx"
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Term of Payment (Tempo Pembayaran)</label>
                <select 
                  className="form-control"
                  value={custTop}
                  onChange={(e) => setCustTop(e.target.value)}
                >
                  <option value={0}>Cash on Delivery (COD)</option>
                  <option value={7}>7 Hari (Net 7)</option>
                  <option value={14}>14 Hari (Net 14)</option>
                  <option value={30}>30 Hari (Net 30)</option>
                </select>
              </div>

              <div style={{ marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Daftarkan Restoran
                </button>
              </div>
            </form>
          </div>

          {/* Customer Directory */}
          <div className="card" style={{ gridColumn: 'span 2' }}>
            <h3 className="card-title">Daftar Pelanggan Aktif</h3>
            
            <div className="table-container" style={{ border: 'none' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Restoran</th>
                    <th>PIC & Telepon</th>
                    <th>Alamat</th>
                    <th>Termin Bayar</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map(c => (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.name}</strong>
                      </td>
                      <td>
                        <div>{c.pic}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.phone}</div>
                      </td>
                      <td style={{ fontSize: '0.85rem', maxWidth: '200px', whiteSpace: 'normal' }}>{c.address}</td>
                      <td>
                        <span className={`badge ${c.topDays === 0 ? 'badge-success' : 'badge-info'}`}>
                          {c.topDays === 0 ? 'COD' : `${c.topDays} Hari`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. DYNAMIC PRICING VIEW */}
      {activeTab === 'pricing' && (
        <div className="card">
          <h3 className="card-title">Manajemen Harga Komoditas Fluktuatif</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
            Harga daging ayam berubah setiap hari. Gunakan form ini untuk memperbarui harga umum harian, atau mengunci harga kontrak khusus untuk restoran tertentu.
          </p>

          {priceSuccess && (
            <div className="alert alert-success" style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'var(--primary)', border: '1px solid var(--primary)' }}>
              <CheckCircle2 size={16} />
              {priceSuccess}
            </div>
          )}

          <form onSubmit={handleSavePrices}>
            <div className="form-row" style={{ marginBottom: '24px' }}>
              <div className="form-group">
                <label className="form-label">Tanggal Harga</label>
                <input 
                  type="date" 
                  className="form-control"
                  value={priceDate}
                  onChange={(e) => setPriceDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Tipe Harga (Target Pelanggan)</label>
                <select 
                  className="form-control"
                  value={priceTargetCust}
                  onChange={(e) => setPriceTargetCust(e.target.value)}
                >
                  <option value="">-- Harga Umum Pasaran --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>Khusus: {c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="table-container" style={{ marginBottom: '24px' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Jenis Potongan Ayam</th>
                    <th style={{ width: '250px' }}>Harga per Kg (Rp)</th>
                    <th>Satuan</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(item => (
                    <tr key={item.id}>
                      <td><strong>{item.name}</strong></td>
                      <td>
                        <input 
                          type="number"
                          className="form-control"
                          placeholder="Masukkan Harga (Rp)"
                          value={pricingInputs[item.id] || ''}
                          onChange={(e) => setPricingInputs({
                            ...pricingInputs,
                            [item.id]: e.target.value
                          })}
                        />
                      </td>
                      <td>/{item.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">
                Simpan & Terapkan Konfigurasi Harga
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. CREATE DELIVERY ORDER */}
      {activeTab === 'delivery_order' && (
        <div className="grid-cols-3" style={{ alignItems: 'start' }}>
          <div className="card" style={{ gridColumn: 'span 2' }}>
            <h3 className="card-title">Buat Surat Jalan Baru (Delivery Order)</h3>
            
            {doSuccess && (
              <div className="alert alert-success" style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'var(--primary)', border: '1px solid var(--primary)' }}>
                <CheckCircle2 size={16} />
                {doSuccess}
              </div>
            )}

            <form onSubmit={handleDoSubmit}>
              <div className="form-row">
                <div className="form-group" style={{ flex: 2 }}>
                  <label className="form-label">Pilih Pelanggan (Mitra Restoran)</label>
                  <select 
                    className="form-control"
                    value={doCustomer}
                    onChange={(e) => setDoCustomer(e.target.value)}
                  >
                    <option value="">-- Pilih Outlet Restoran --</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">Tanggal Pengiriman</label>
                  <input 
                    type="date" 
                    className="form-control"
                    value={doDate}
                    onChange={(e) => setDoDate(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ marginTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <label className="form-label" style={{ margin: 0 }}>Daftar Pesanan Daging Ayam:</label>
                  <button type="button" className="btn btn-outline btn-sm" onClick={handleAddDoRow}>
                    <Plus size={14} /> Tambah Item
                  </button>
                </div>

                {doRows.map((row, idx) => {
                  // Run dynamic FIFO check for real-time visualization
                  let fifoReport = null;
                  if (row.itemId && row.weight > 0) {
                    fifoReport = dbStore.suggestFIFOBatches(row.itemId, Number(row.weight));
                  }

                  return (
                    <div key={idx} style={{ marginBottom: '18px', padding: '14px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-tertiary)' }}>
                      <div className="form-row" style={{ alignItems: 'center' }}>
                        <div style={{ flex: 2 }}>
                          <label className="form-label" style={{ fontSize: '0.8rem' }}>Produk Ayam</label>
                          <select 
                            className="form-control"
                            value={row.itemId}
                            onChange={(e) => handleDoRowChange(idx, 'itemId', e.target.value)}
                          >
                            <option value="">-- Pilih Produk --</option>
                            {items.map(i => (
                              <option key={i.id} value={i.id}>{i.name}</option>
                            ))}
                          </select>
                        </div>
                        <div style={{ flex: 1.5 }}>
                          <label className="form-label" style={{ fontSize: '0.8rem' }}>Berat Pesanan (Kg)</label>
                          <input 
                            type="number"
                            step="0.1"
                            className="form-control"
                            placeholder="Contoh: 15.5"
                            value={row.weight}
                            onChange={(e) => handleDoRowChange(idx, 'weight', e.target.value)}
                          />
                        </div>
                        <div style={{ flex: 0.3, marginTop: '24px', textAlign: 'center' }}>
                          <button 
                            type="button" 
                            className="btn btn-outline" 
                            style={{ padding: '8px', color: 'var(--danger)', borderColor: 'transparent' }}
                            onClick={() => handleRemoveDoRow(idx)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      {/* Real-time FIFO Suggestion Alerts */}
                      {fifoReport && (
                        <div style={{ marginTop: '10px', fontSize: '0.8rem' }}>
                          {fifoReport.satisfied ? (
                            <div style={{ color: 'var(--primary)', fontWeight: '500' }}>
                              ✔ Stok tersedia. Alokasi FIFO: {fifoReport.allocation.map(a => `${a.batchNo} (${a.take} Kg)`).join(', ')}
                            </div>
                          ) : (
                            <div style={{ color: 'var(--danger)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <AlertTriangle size={14} /> 
                              Stok tidak cukup! Kekurangan: {fifoReport.shortage.toFixed(1)} Kg. (Hanya tersedia {row.weight - fifoReport.shortage} Kg)
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div style={{ marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Buat Surat Jalan DRAFT
                </button>
              </div>
            </form>
          </div>

          {/* Quick FAQ / Helper */}
          <div className="card">
            <h3 className="card-title">Alur FIFO & Validasi</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <p>
                <strong>Aturan FIFO (First In, First Out):</strong><br />
                Sistem secara otomatis mengalokasikan stok dari batch dengan **tanggal kedaluwarsa paling dekat** saat Surat Jalan dibuat.
              </p>
              <hr style={{ borderColor: 'var(--border-color)' }} />
              <p>
                <strong>Integritas Data:</strong><br />
                Sistem **menolak keras** pengiriman jika berat daging yang dikonfirmasi melebihi stok riil cold storage guna mencegah pencatatan berat minus.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 4. INVOICES & AR MANAGEMENTS */}
      {activeTab === 'invoices_ar' && (
        <div className="grid-cols-3" style={{ alignItems: 'start' }}>
          
          {/* Main List Table (Left 2 cols) */}
          <div className="card" style={{ gridColumn: 'span 2' }}>
            <h3 className="card-title">Log Surat Jalan & Tagihan Invoice</h3>
            
            <div className="table-container" style={{ border: 'none' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Dokumen</th>
                    <th>Pelanggan</th>
                    <th>Nilai Tagihan</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Join DO & Invoices for display */}
                  {deliveryOrders.map(doObj => {
                    const customer = customers.find(c => c.id === doObj.customerId);
                    const relatedInvoice = invoices.find(inv => inv.doId === doObj.id);
                    
                    return (
                      <tr key={doObj.id}>
                        <td>
                          <strong>{doObj.noDo}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            Kirim: {doObj.tanggal}
                          </div>
                          {relatedInvoice && (
                            <div style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 'bold', marginTop: '2px' }}>
                              ↳ Invoice: {relatedInvoice.noInvoice}
                            </div>
                          )}
                        </td>
                        <td>
                          <strong>{customer ? customer.name : 'Unknown Restaurant'}</strong>
                          {relatedInvoice && (
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              Jatuh Tempo: {relatedInvoice.tanggalJatuhTempo}
                            </div>
                          )}
                        </td>
                        <td>
                          {relatedInvoice ? (
                            <div>
                              Rp {relatedInvoice.totalTagihan.toLocaleString('id-ID')}
                              {relatedInvoice.pembayaranTerima > 0 && (
                                <div style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>
                                  Dibayar: Rp {relatedInvoice.pembayaranTerima.toLocaleString('id-ID')}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Proyeksi Harian</span>
                          )}
                        </td>
                        <td>
                          {doObj.status === 'Draft' ? (
                            <span className="badge badge-warning">Draft</span>
                          ) : relatedInvoice?.statusBayar === 'Lunas' ? (
                            <span className="badge badge-success">Lunas</span>
                          ) : (
                            <span className="badge badge-danger">Unpaid</span>
                          )}
                        </td>
                        <td>
                          {doObj.status === 'Draft' && (
                            <button className="btn btn-primary btn-sm" onClick={() => openDeliveryConfirm(doObj)}>
                              Konfirmasi Kirim
                            </button>
                          )}
                          {doObj.status === 'Selesai' && relatedInvoice?.statusBayar === 'Belum Lunas' && (
                            <button className="btn btn-secondary btn-sm no-print" onClick={() => openPaymentModal(relatedInvoice)}>
                              Bayar Tagihan
                            </button>
                          )}
                          <button 
                            className="btn btn-outline btn-sm no-print" 
                            style={{ marginLeft: '4px' }}
                            onClick={() => handlePrintDo(doObj)}
                            title="Cetak Surat Jalan / Invoice"
                          >
                            <Printer size={12} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* AR AGING REPORT (Right 1 col) */}
          <div className="card">
            <h3 className="card-title">Laporan Umur Piutang (A/R Aging)</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>
              Memantau keterlambatan pembayaran restoran berdasarkan tanggal jatuh tempo invoice.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-tertiary)' }}>
                <span style={{ fontSize: '0.9rem' }}>Belum Jatuh Tempo</span>
                <strong style={{ color: 'var(--primary)' }}>Rp {arAging.current.toLocaleString('id-ID')}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-tertiary)' }}>
                <span style={{ fontSize: '0.9rem' }}>Terlambat 1 - 7 Hari</span>
                <strong style={{ color: 'var(--warning)' }}>Rp {arAging.l1_7.toLocaleString('id-ID')}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-tertiary)' }}>
                <span style={{ fontSize: '0.9rem' }}>Terlambat 8 - 14 Hari</span>
                <strong style={{ color: 'var(--warning)' }}>Rp {arAging.l8_14.toLocaleString('id-ID')}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-tertiary)' }}>
                <span style={{ fontSize: '0.9rem' }}>Terlambat 15 - 30 Hari</span>
                <strong style={{ color: 'var(--danger)' }}>Rp {arAging.l15_30.toLocaleString('id-ID')}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-tertiary)' }}>
                <span style={{ fontSize: '0.9rem' }}>Terlambat &gt; 30 Hari</span>
                <strong style={{ color: 'var(--danger)', fontWeight: 'bold' }}>Rp {arAging.lOver30.toLocaleString('id-ID')}</strong>
              </div>

              <hr style={{ borderColor: 'var(--border-color)', margin: '4px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 14px' }}>
                <span style={{ fontWeight: '600' }}>Total Piutang Aktif</span>
                <strong style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                  Rp {(arAging.current + arAging.l1_7 + arAging.l8_14 + arAging.l15_30 + arAging.lOver30).toLocaleString('id-ID')}
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: CONFIRM DELIVERY WEIGHT (DRAFT -> DELIVERED) */}
      {selectedDoForDelivery && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Konfirmasi Berat Pengiriman riil</h3>
              <button className="modal-close" onClick={() => setSelectedDoForDelivery(null)}>×</button>
            </div>
            <form onSubmit={handleDeliveryConfirmSubmit}>
              <div className="modal-body">
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>
                  Surat Jalan: <strong>{selectedDoForDelivery.noDo}</strong><br />
                  Silakan masukkan berat timbangan riil saat dimuat ke mobil kurir jika ada perubahan.
                </p>

                {doItems.filter(di => di.doId === selectedDoForDelivery.id).map(ri => {
                  const item = items.find(i => i.id === ri.itemId);
                  return (
                    <div key={ri.id} className="form-group">
                      <label className="form-label">{item ? item.name : 'Produk'}</label>
                      <div className="form-row" style={{ alignItems: 'center' }}>
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Earmark Pesanan:</span><br />
                          <strong>{ri.weightOrdered} Kg</strong>
                        </div>
                        <div style={{ flex: 1.5 }}>
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Berat Kirim Aktual (Kg):</span>
                          <input 
                            type="number" 
                            step="0.1"
                            className="form-control"
                            value={deliveryWeights[ri.itemId] || ''}
                            onChange={(e) => setDeliveryWeights({
                              ...deliveryWeights,
                              [ri.itemId]: e.target.value
                            })}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setSelectedDoForDelivery(null)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary">
                  Konfirmasi Pengiriman & Terbitkan Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: PAY INVOICE */}
      {paymentInvoice && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Catat Penerimaan Pembayaran</h3>
              <button className="modal-close" onClick={() => setPaymentInvoice(null)}>×</button>
            </div>
            <form onSubmit={handlePaymentSubmit}>
              <div className="modal-body">
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>
                  Invoice: <strong>{paymentInvoice.noInvoice}</strong><br />
                  Total Tagihan: <strong>Rp {paymentInvoice.totalTagihan.toLocaleString('id-ID')}</strong><br />
                  Sisa Tagihan: <strong>Rp {(paymentInvoice.totalTagihan - paymentInvoice.pembayaranTerima).toLocaleString('id-ID')}</strong>
                </p>

                <div className="form-group">
                  <label className="form-label">Nominal Pembayaran Diterima (Rp)</label>
                  <input 
                    type="number" 
                    className="form-control"
                    placeholder="Masukkan nominal rupiah"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Tanggal Bayar</label>
                  <input 
                    type="date" 
                    className="form-control"
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setPaymentInvoice(null)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary">
                  Simpan Pembayaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* 5. DO & INVOICE PRINT CONTAINER (VISIBLE ONLY IN PRINT MODE) */}
      {printDoData && (
        <div className="do-print-container">
          <div className="do-print-paper">
            <div className="do-print-header">
              <div className="do-print-logo-section">
                <h2>CHICKENFLOW</h2>
                <p>Supplier Ayam Mentah &amp; Kemitraan Restoran</p>
                <p style={{ fontSize: '0.75rem' }}>Gudang Cold Storage Utama, Jakarta</p>
              </div>
              <div className="do-print-title-section">
                <h3>{printDoData.isDraft ? 'SURAT JALAN (DRAFT)' : 'SURAT JALAN & INVOICE'}</h3>
                <p>No. DO: {printDoData.noDo}</p>
                {!printDoData.isDraft && <p>No. Inv: {printDoData.noInvoice}</p>}
              </div>
            </div>

            <div className="do-print-details-grid">
              <div className="do-print-details-col">
                <p><strong>Kepada Yth:</strong></p>
                <p>{printDoData.customerName}</p>
                <p>{printDoData.customerAddress}</p>
                <p>Telp: {printDoData.customerPhone} (PIC: {printDoData.customerPic})</p>
              </div>
              <div className="do-print-details-col" style={{ textAlign: 'right' }}>
                <p><strong>Informasi Pengiriman:</strong></p>
                <p>Tanggal Kirim: {printDoData.tanggal}</p>
                {!printDoData.isDraft && (
                  <>
                    <p>Tanggal Jatuh Tempo: {printDoData.tanggalJatuhTempo}</p>
                    <p>Term of Payment: {printDoData.topDays === 0 ? 'Cash on Delivery (COD)' : `${printDoData.topDays} Hari`}</p>
                  </>
                )}
              </div>
            </div>

            <table className="do-print-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>No</th>
                  <th>Deskripsi Produk</th>
                  <th style={{ textAlign: 'right' }}>Berat Kirim (Kg)</th>
                  {!printDoData.isDraft && (
                    <>
                      <th style={{ textAlign: 'right' }}>Harga / Kg</th>
                      <th style={{ textAlign: 'right' }}>Total (Rp)</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {printDoData.items.map((item, idx) => (
                  <tr key={idx}>
                    <td>{idx + 1}</td>
                    <td><strong>{item.name}</strong></td>
                    <td style={{ textAlign: 'right' }}>{item.weight.toFixed(1)} Kg</td>
                    {!printDoData.isDraft && (
                      <>
                        <td style={{ textAlign: 'right' }}>Rp {item.price.toLocaleString('id-ID')}</td>
                        <td style={{ textAlign: 'right' }}>Rp {item.total.toLocaleString('id-ID')}</td>
                      </>
                    )}
                  </tr>
                ))}
                {!printDoData.isDraft && (
                  <tr className="do-print-total-row">
                    <td colSpan="4" style={{ textAlign: 'right', fontWeight: 'bold' }}>Total Tagihan:</td>
                    <td style={{ textAlign: 'right', fontWeight: 'bold' }}>Rp {printDoData.totalTagihan.toLocaleString('id-ID')}</td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="do-print-signatures">
              <div className="do-print-signature-col">
                <span>Penerima / Restoran</span>
                <span style={{ fontSize: '0.75rem', color: '#777' }}>(Tanda Tangan &amp; Stempel)</span>
                <span>___________________</span>
              </div>
              <div className="do-print-signature-col">
                <span>Kurir / Pengantar</span>
                <span></span>
                <span>___________________</span>
              </div>
              <div className="do-print-signature-col">
                <span>Petugas Gudang</span>
                <span></span>
                <span>___________________</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Sales;
