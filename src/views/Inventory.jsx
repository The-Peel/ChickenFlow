// Inventory.jsx - Storage, Inbound, Conversion & Shrinkage Page
import React, { useState } from 'react';
import { dbStore } from '../db/dbStore';
import { 
  Boxes, 
  PlusCircle, 
  Scale, 
  AlertTriangle, 
  Settings,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  CheckCircle2
} from 'lucide-react';

function Inventory({ dbState }) {
  const { items = [], batches = [], conversionTemplates = [], conversions = [], shrinkages = [] } = dbState || {};
  
  const [activeTab, setActiveTab] = useState('stock'); // stock, inbound, conversion, shrinkage, templates
  
  // Expanded rows state for stock table
  const [expandedItems, setExpandedItems] = useState({});

  // Label Print State
  const [printLabelData, setPrintLabelData] = useState(null);

  // 1. INBOUND FORM STATE
  const [inboundItem, setInboundItem] = useState(items[0]?.id || '');
  const [inboundWeight, setInboundWeight] = useState('');
  const [inboundExpiry, setInboundExpiry] = useState('');
  const [inboundPrice, setInboundPrice] = useState('');
  const [inboundDate, setInboundDate] = useState(new Date().toISOString().split('T')[0]);
  const [inboundSuccess, setInboundSuccess] = useState('');

  // 2. CONVERSION FORM STATE
  const [convSourceBatch, setConvSourceBatch] = useState('');
  const [convWeightInput, setConvWeightInput] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [convOutputs, setConvOutputs] = useState([]); // array of { itemId, name, weight, expiredDate }
  const [convSuccess, setConvSuccess] = useState('');
  const [convError, setConvError] = useState('');

  // 3. SHRINKAGE FORM STATE
  const [shrinkBatchId, setShrinkBatchId] = useState('');
  const [shrinkWeight, setShrinkWeight] = useState('');
  const [shrinkReason, setShrinkReason] = useState('');
  const [shrinkSuccess, setShrinkSuccess] = useState('');
  const [shrinkError, setShrinkError] = useState('');

  // 4. TEMPLATE MAKER STATE
  const [tplName, setTplName] = useState('');
  const [tplSourceItem, setTplSourceItem] = useState(items[0]?.id || '');
  const [tplOutputs, setTplOutputs] = useState([{ itemId: '', percentage: '' }]);
  const [tplSuccess, setTplSuccess] = useState('');

  // Mobile Keypad helper
  const [focusedInput, setFocusedInput] = useState(null); // 'inboundWeight', 'inboundPrice', 'convWeightInput', 'shrinkWeight'

  const handleKeypadPress = (val) => {
    if (!focusedInput) return;
    
    let currentVal = '';
    if (focusedInput === 'inboundWeight') currentVal = inboundWeight;
    else if (focusedInput === 'inboundPrice') currentVal = inboundPrice;
    else if (focusedInput === 'convWeightInput') currentVal = convWeightInput;
    else if (focusedInput === 'shrinkWeight') currentVal = shrinkWeight;

    if (val === 'C') {
      currentVal = '';
    } else if (val === '.') {
      if (!currentVal.includes('.')) {
        currentVal = currentVal === '' ? '0.' : currentVal + '.';
      }
    } else if (val === '⌫') {
      currentVal = currentVal.slice(0, -1);
    } else {
      currentVal += val;
    }

    if (focusedInput === 'inboundWeight') setInboundWeight(currentVal);
    else if (focusedInput === 'inboundPrice') setInboundPrice(currentVal);
    else if (focusedInput === 'convWeightInput') handleConvWeightChange(currentVal);
    else if (focusedInput === 'shrinkWeight') setShrinkWeight(currentVal);
  };

  const toggleItemExpanded = (itemId) => {
    setExpandedItems(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  // --- HANDLERS ---

  // INBOUND SUBMIT
  const handleInboundSubmit = (e) => {
    e.preventDefault();
    if (!inboundItem || !inboundWeight || !inboundExpiry || !inboundPrice) {
      alert('Mohon lengkapi semua field!');
      return;
    }

    try {
      const newBatch = dbStore.addInboundBatch(
        inboundItem,
        inboundWeight,
        inboundExpiry,
        inboundPrice,
        inboundDate
      );
      setInboundSuccess(`Berhasil mencatat Inbound! Nomor Batch: ${newBatch.batchNo}`);
      
      // Setup Label Data
      const itemDetails = items.find(i => i.id === inboundItem);
      setPrintLabelData({
        batchNo: newBatch.batchNo,
        itemName: itemDetails ? itemDetails.name : 'Potongan Ayam',
        weight: Number(inboundWeight).toFixed(2),
        receivedDate: inboundDate,
        expiredDate: inboundExpiry
      });

      setInboundWeight('');
      setInboundPrice('');
      setInboundExpiry('');
      
      // Auto trigger print label
      document.body.classList.add('print-label-mode');
      setTimeout(() => {
        window.print();
        document.body.classList.remove('print-label-mode');
      }, 300);

      setTimeout(() => setInboundSuccess(''), 10000);
    } catch (err) {
      alert('Gagal mencatat inbound: ' + err.message);
    }
  };

  // TEMPLATE CHANGE IN CONVERSION
  const handleTemplateSelection = (templateId) => {
    setSelectedTemplate(templateId);
    if (!templateId) {
      setConvOutputs([]);
      return;
    }
    const tpl = conversionTemplates.find(t => t.id === templateId);
    if (!tpl || !convWeightInput) return;

    // Apply template percentages to inputs
    const weight = Number(convWeightInput);
    const generatedOutputs = tpl.outputs.map(out => {
      const outputItem = items.find(i => i.id === out.itemId);
      const calculatedWeight = Number(((weight * out.percentage) / 100).toFixed(2));
      return {
        itemId: out.itemId,
        name: outputItem ? outputItem.name : 'Potongan',
        weight: calculatedWeight,
        expiredDate: '' // Inherit from parent
      };
    });
    setConvOutputs(generatedOutputs);
  };

  const handleConvWeightChange = (valStr) => {
    setConvWeightInput(valStr);
    const weight = Number(valStr);
    if (selectedTemplate && weight > 0) {
      const tpl = conversionTemplates.find(t => t.id === selectedTemplate);
      if (tpl) {
        const generatedOutputs = tpl.outputs.map(out => {
          const outputItem = items.find(i => i.id === out.itemId);
          const calculatedWeight = Number(((weight * out.percentage) / 100).toFixed(2));
          return {
            itemId: out.itemId,
            name: outputItem ? outputItem.name : 'Potongan',
            weight: calculatedWeight,
            expiredDate: ''
          };
        });
        setConvOutputs(generatedOutputs);
      }
    }
  };

  const handleOutputWeightChange = (index, val) => {
    const updated = [...convOutputs];
    updated[index].weight = Number(val);
    setConvOutputs(updated);
  };

  const handleOutputExpiryChange = (index, val) => {
    const updated = [...convOutputs];
    updated[index].expiredDate = val;
    setConvOutputs(updated);
  };

  // SUBMIT CONVERSION
  const handleConversionSubmit = (e) => {
    e.preventDefault();
    setConvError('');
    if (!convSourceBatch || !convWeightInput || convOutputs.length === 0) {
      setConvError('Mohon isi batch asal, berat potong, dan pilih template konversi.');
      return;
    }

    const totalOutputWeight = convOutputs.reduce((acc, c) => acc + Number(c.weight), 0);
    const inputWeight = Number(convWeightInput);

    if (totalOutputWeight > inputWeight) {
      setConvError(`Total berat potongan (${totalOutputWeight} Kg) melebihi berat input asal (${inputWeight} Kg).`);
      return;
    }

    try {
      dbStore.performConversion(convSourceBatch, inputWeight, convOutputs);
      
      // Calculate loss
      const loss = Number((inputWeight - totalOutputWeight).toFixed(2));
      let successMsg = `Pemotongan sukses! Mengurangi ${inputWeight} Kg Ayam Utuh. `;
      if (loss > 0) {
        successMsg += `Tercatat susut pemrosesan alami sebesar ${loss} Kg (beban operasional).`;
      }
      setConvSuccess(successMsg);
      setConvSourceBatch('');
      setConvWeightInput('');
      setSelectedTemplate('');
      setConvOutputs([]);
      setTimeout(() => setConvSuccess(''), 6000);
    } catch (err) {
      setConvError(err.message);
    }
  };

  // SHRINKAGE SUBMIT
  const handleShrinkageSubmit = (e) => {
    e.preventDefault();
    setShrinkError('');
    if (!shrinkBatchId || !shrinkWeight || !shrinkReason) {
      setShrinkError('Mohon isi batch, berat susut, dan alasan penyusutan.');
      return;
    }

    try {
      dbStore.addShrinkage(shrinkBatchId, shrinkWeight, shrinkReason);
      setShrinkSuccess(`Penyesuaian susut berhasil dicatat! Berat batch dikurangi sebesar ${shrinkWeight} Kg.`);
      setShrinkBatchId('');
      setShrinkWeight('');
      setShrinkReason('');
      setTimeout(() => setShrinkSuccess(''), 5000);
    } catch (err) {
      setShrinkError(err.message);
    }
  };

  // TEMPLATE DESIGNER HANDLERS
  const handleAddTemplateOutput = () => {
    setTplOutputs([...tplOutputs, { itemId: '', percentage: '' }]);
  };

  const handleRemoveTemplateOutput = (index) => {
    const updated = tplOutputs.filter((_, i) => i !== index);
    setTplOutputs(updated);
  };

  const handleTemplateOutputChange = (index, field, val) => {
    const updated = [...tplOutputs];
    updated[index][field] = val;
    setTplOutputs(updated);
  };

  const handleTemplateDesignerSubmit = (e) => {
    e.preventDefault();
    if (!tplName || !tplSourceItem || tplOutputs.some(o => !o.itemId || !o.percentage)) {
      alert('Mohon lengkapi seluruh field template!');
      return;
    }

    const totalPercent = tplOutputs.reduce((acc, curr) => acc + Number(curr.percentage), 0);
    if (totalPercent > 100) {
      alert(`Total persentase (${totalPercent}%) tidak boleh melebihi 100%. Sisa persentase otomatis terhitung sebagai susut pemotongan.`);
      return;
    }

    const formattedOutputs = tplOutputs.map(o => ({
      itemId: o.itemId,
      percentage: Number(o.percentage)
    }));

    dbStore.addTemplate(tplName, tplSourceItem, formattedOutputs);
    setTplSuccess('Template konversi berhasil ditambahkan!');
    setTplName('');
    setTplOutputs([{ itemId: '', percentage: '' }]);
    setTimeout(() => setTplSuccess(''), 4000);
  };

  // Get countdown string for active batch
  const getExpiryCountdown = (expiryDateStr) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expDate = new Date(expiryDateStr);
    expDate.setHours(0, 0, 0, 0);
    
    const diffTime = expDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { label: 'Expired!', class: 'indicator-red' };
    if (diffDays === 0) return { label: 'Hari Ini!', class: 'indicator-red' };
    if (diffDays <= 2) return { label: `${diffDays} Hari Lagi`, class: 'indicator-red' };
    if (diffDays <= 5) return { label: `${diffDays} Hari Lagi`, class: 'indicator-yellow' };
    return { label: `${diffDays} Hari`, class: 'indicator-green' };
  };

  // Group batches by product item
  const getProductStockSummary = () => {
    return items.map(item => {
      const itemBatches = batches.filter(b => b.itemId === item.id && b.status === 'Aktif' && b.currentWeight > 0);
      const totalWeight = itemBatches.reduce((acc, curr) => acc + curr.currentWeight, 0);
      const avgPrice = itemBatches.length > 0 
        ? itemBatches.reduce((acc, curr) => acc + curr.buyPrice, 0) / itemBatches.length 
        : 0;

      return {
        ...item,
        totalWeight,
        avgPrice,
        batches: itemBatches
      };
    });
  };

  const stockSummary = getProductStockSummary();

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Inventori & Cold Storage</h2>
          <p className="page-subtitle">Pencatatan material masuk, pemrosesan daging (repacking), dan koreksi susut alami</p>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="tab-container">
        <button className={`tab-btn ${activeTab === 'stock' ? 'active' : ''}`} onClick={() => setActiveTab('stock')}>
          <Boxes size={16} style={{ marginRight: '6px', display: 'inline' }} />
          Stok Gudang
        </button>
        <button className={`tab-btn ${activeTab === 'inbound' ? 'active' : ''}`} onClick={() => setActiveTab('inbound')}>
          <PlusCircle size={16} style={{ marginRight: '6px', display: 'inline' }} />
          Barang Masuk (Inbound)
        </button>
        <button className={`tab-btn ${activeTab === 'conversion' ? 'active' : ''}`} onClick={() => setActiveTab('conversion')}>
          <Scale size={16} style={{ marginRight: '6px', display: 'inline' }} />
          Pemotongan / Konversi
        </button>
        <button className={`tab-btn ${activeTab === 'shrinkage' ? 'active' : ''}`} onClick={() => setActiveTab('shrinkage')}>
          <AlertTriangle size={16} style={{ marginRight: '6px', display: 'inline' }} />
          Koreksi Susut
        </button>
        <button className={`tab-btn ${activeTab === 'templates' ? 'active' : ''}`} onClick={() => setActiveTab('templates')}>
          <Settings size={16} style={{ marginRight: '6px', display: 'inline' }} />
          Template Cutting
        </button>
      </div>

      {/* 1. STOCK LEVELS VIEW */}
      {activeTab === 'stock' && (
        <div className="card">
          <h3 className="card-title">Ketersediaan Cold Storage</h3>
          
          <div className="table-container" style={{ border: 'none' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}></th>
                  <th>Nama Potongan Ayam</th>
                  <th>Total Berat (Kg)</th>
                  <th>Rata-rata Harga Beli / Kg</th>
                  <th>Jumlah Batch Aktif</th>
                </tr>
              </thead>
              <tbody>
                {stockSummary.map(item => (
                  <React.Fragment key={item.id}>
                    <tr 
                      style={{ cursor: 'pointer', fontWeight: item.totalWeight > 0 ? '600' : 'normal' }}
                      onClick={() => toggleItemExpanded(item.id)}
                    >
                      <td>
                        {item.batches.length > 0 && (
                          expandedItems[item.id] ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                        )}
                      </td>
                      <td>{item.name}</td>
                      <td>
                        <span style={{ color: item.totalWeight > 0 ? 'var(--primary)' : 'var(--text-muted)' }}>
                          {item.totalWeight.toFixed(2)} Kg
                        </span>
                      </td>
                      <td>Rp {item.avgPrice > 0 ? item.avgPrice.toLocaleString('id-ID') : '-'}</td>
                      <td>
                        <span className={`badge ${item.batches.length > 0 ? 'badge-info' : 'badge-outline'}`} style={{ border: item.batches.length === 0 ? '1px solid var(--border-color)' : 'none' }}>
                          {item.batches.length} Batch
                        </span>
                      </td>
                    </tr>
                    
                    {/* Batch detail rows (expanded) */}
                    {expandedItems[item.id] && item.batches.map(batch => {
                      const ageInfo = getExpiryCountdown(batch.expiredDate);
                      return (
                        <tr key={batch.id} style={{ backgroundColor: 'rgba(255,255,255,0.015)' }}>
                          <td></td>
                          <td style={{ paddingLeft: '32px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            ↳ Batch: <strong>{batch.batchNo}</strong>
                            <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                              Diterima: {batch.receivedDate}
                            </div>
                          </td>
                          <td style={{ fontSize: '0.85rem' }}>{batch.currentWeight} Kg / {batch.initialWeight} Kg</td>
                          <td style={{ fontSize: '0.85rem' }}>Rp {batch.buyPrice.toLocaleString('id-ID')}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                              <div className={`expiry-indicator ${ageInfo.class}`} style={{ fontSize: '0.8rem' }}>
                                <span className="indicator-dot"></span>
                                {ageInfo.label} (Exp: {batch.expiredDate})
                              </div>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm no-print"
                                style={{ padding: '4px 8px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                                onClick={(e) => {
                                  e.stopPropagation(); // Prevent row collapse
                                  setPrintLabelData({
                                    batchNo: batch.batchNo,
                                    itemName: item.name,
                                    weight: batch.currentWeight.toFixed(2),
                                    receivedDate: batch.receivedDate,
                                    expiredDate: batch.expiredDate
                                  });
                                  document.body.classList.add('print-label-mode');
                                  setTimeout(() => {
                                    window.print();
                                    document.body.classList.remove('print-label-mode');
                                  }, 100);
                                }}
                              >
                                Sticker
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. INBOUND FORM */}
      {activeTab === 'inbound' && (
        <div className="grid-cols-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <h3 className="card-title">Catat Penerimaan Ayam Mentah</h3>
            
            {inboundSuccess && (
              <div className="alert alert-success" style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'var(--primary)', border: '1px solid var(--primary)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} />
                  <span>{inboundSuccess}</span>
                </div>
                {printLabelData && (
                  <button 
                    type="button" 
                    className="btn btn-primary btn-sm no-print" 
                    onClick={() => {
                      document.body.classList.add('print-label-mode');
                      setTimeout(() => {
                        window.print();
                        document.body.classList.remove('print-label-mode');
                      }, 100);
                    }}
                    style={{ marginTop: '4px' }}
                  >
                    Cetak Ulang Sticker
                  </button>
                )}
              </div>
            )}

            <form onSubmit={handleInboundSubmit}>
              <div className="form-group">
                <label className="form-label">Jenis Potongan Ayam</label>
                <select 
                  className="form-control"
                  value={inboundItem} 
                  onChange={(e) => setInboundItem(e.target.value)}
                >
                  {items.map(i => (
                    <option key={i.id} value={i.id}>{i.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Berat Aktual (Kg)</label>
                  <input 
                    type="text" 
                    className="form-control"
                    placeholder="Contoh: 50.5"
                    value={inboundWeight}
                    onFocus={() => setFocusedInput('inboundWeight')}
                    onChange={(e) => setInboundWeight(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Harga Beli / Kg (Rp)</label>
                  <input 
                    type="text" 
                    className="form-control"
                    placeholder="Contoh: 31000"
                    value={inboundPrice}
                    onFocus={() => setFocusedInput('inboundPrice')}
                    onChange={(e) => setInboundPrice(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Tanggal Terima</label>
                  <input 
                    type="date" 
                    className="form-control"
                    value={inboundDate}
                    onChange={(e) => setInboundDate(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tanggal Kedaluwarsa (Expired Date)</label>
                  <input 
                    type="date" 
                    className="form-control"
                    value={inboundExpiry}
                    onChange={(e) => setInboundExpiry(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Konfirmasi Inbound & Tambah ke Cold Storage
                </button>
              </div>
            </form>
          </div>

          {/* Touch Keypad */}
          <div className="card">
            <h3 className="card-title">Keypad Input Lapangan</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>
              Ketuk kolom berat/harga pada form sebelah kiri, lalu gunakan tombol sentuh di bawah untuk input tanpa ketikan manual.
            </p>
            
            <div className="weight-input-container">
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', position: 'absolute', top: '24px' }}>
                {focusedInput === 'inboundWeight' ? 'INPUT BERAT' : focusedInput === 'inboundPrice' ? 'INPUT HARGA / KG' : 'PILIH INPUT FIELD'}
              </span>
              <input 
                type="text" 
                className="weight-large-input" 
                value={
                  focusedInput === 'inboundWeight' ? inboundWeight : focusedInput === 'inboundPrice' ? inboundPrice : '0'
                }
                readOnly
              />
              <span className="weight-unit-label">
                {focusedInput === 'inboundWeight' ? 'Kg' : focusedInput === 'inboundPrice' ? 'Rp' : ''}
              </span>
            </div>

            <div className="warehouse-quick-keypad">
              {['1', '2', '3', '⌫', '4', '5', '6', 'C', '7', '8', '9', '.', '0', '00', '000'].map(val => (
                <button 
                  key={val} 
                  type="button"
                  className={`keypad-btn ${val === '⌫' || val === 'C' ? 'action' : ''}`}
                  onClick={() => handleKeypadPress(val)}
                  disabled={!focusedInput}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. REPACKING / CONVERSION */}
      {activeTab === 'conversion' && (
        <div className="grid-cols-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <h3 className="card-title">Proses Pemotongan & Konversi Ayam</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
              Memotong jenis ayam tertentu (misal: "Ayam Utuh") menjadi beberapa bagian baru. Stok input asal akan otomatis berkurang secara langsung.
            </p>

            {convSuccess && (
              <div className="alert alert-success" style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'var(--primary)', border: '1px solid var(--primary)' }}>
                <CheckCircle2 size={16} />
                {convSuccess}
              </div>
            )}

            {convError && (
              <div className="alert alert-danger" style={{ backgroundColor: 'rgba(239, 68, 68, 0.08)', color: 'var(--danger)', border: '1px solid var(--danger)' }}>
                <AlertTriangle size={16} />
                {convError}
              </div>
            )}

            <form onSubmit={handleConversionSubmit}>
              <div className="form-group">
                <label className="form-label">Pilih Batch Asal (Yang akan dipotong)</label>
                <select 
                  className="form-control"
                  value={convSourceBatch}
                  onChange={(e) => setConvSourceBatch(e.target.value)}
                >
                  <option value="">-- Pilih Batch Gudang --</option>
                  {batches.filter(b => b.status === 'Aktif' && b.currentWeight > 0).map(b => {
                    const item = items.find(i => i.id === b.itemId);
                    return (
                      <option key={b.id} value={b.id}>
                        {item ? item.name : 'Ayam'} (Batch: {b.batchNo} | Stok: {b.currentWeight} Kg)
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Berat yang Dipotong (Kg)</label>
                  <input 
                    type="text" 
                    className="form-control"
                    placeholder="Contoh: 20.0"
                    value={convWeightInput}
                    onFocus={() => setFocusedInput('convWeightInput')}
                    onChange={(e) => handleConvWeightChange(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Pilih Template Cutting</label>
                  <select 
                    className="form-control"
                    value={selectedTemplate}
                    onChange={(e) => handleTemplateSelection(e.target.value)}
                  >
                    <option value="">-- Pilih Template Persentase --</option>
                    {conversionTemplates.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Dynamic outputs section */}
              {convOutputs.length > 0 && (
                <div style={{ marginTop: '24px' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '12px' }}>
                    Proyeksi Hasil Pemotongan (Silakan ubah angka hasil jika ada penyusutan riil):
                  </h4>
                  
                  <div className="conversion-split-grid">
                    {convOutputs.map((out, idx) => (
                      <div key={idx} className="conversion-output-row">
                        <div style={{ flex: 2 }}>
                          <label className="form-label" style={{ fontSize: '0.8rem' }}>Produk Hasil</label>
                          <input type="text" className="form-control" value={out.name} readOnly style={{ opacity: 0.8 }} />
                        </div>
                        <div style={{ flex: 1.5 }}>
                          <label className="form-label" style={{ fontSize: '0.8rem' }}>Berat Hasil (Kg)</label>
                          <input 
                            type="number" 
                            step="0.01" 
                            className="form-control" 
                            value={out.weight}
                            onChange={(e) => handleOutputWeightChange(idx, e.target.value)}
                          />
                        </div>
                        <div style={{ flex: 2 }}>
                          <label className="form-label" style={{ fontSize: '0.8rem' }}>Exp Date (Opsional)</label>
                          <input 
                            type="date" 
                            className="form-control" 
                            value={out.expiredDate}
                            onChange={(e) => handleOutputExpiryChange(idx, e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Total Input: <strong>{convWeightInput} Kg</strong> | Total Output: <strong>{convOutputs.reduce((acc, c) => acc + Number(c.weight), 0).toFixed(2)} Kg</strong>
                    </span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--warning)' }}>
                      Selisih (Susut): <strong>{(Number(convWeightInput) - convOutputs.reduce((acc, c) => acc + Number(c.weight), 0)).toFixed(2)} Kg</strong>
                    </span>
                  </div>
                </div>
              )}

              <div style={{ marginTop: '28px' }}>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Proses & Simpan Transaksi Repacking
                </button>
              </div>
            </form>
          </div>

          {/* Keypad for Conversion */}
          <div className="card">
            <h3 className="card-title">Keypad Input Lapangan</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>
              Gunakan keypad di bawah untuk mempermudah memasukkan berat ayam utuh yang akan dipotong.
            </p>
            
            <div className="weight-input-container">
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', position: 'absolute', top: '24px' }}>
                BERAT PROSES POTONG
              </span>
              <input 
                type="text" 
                className="weight-large-input" 
                value={convWeightInput || '0'}
                readOnly
              />
              <span className="weight-unit-label">Kg</span>
            </div>

            <div className="warehouse-quick-keypad">
              {['1', '2', '3', '⌫', '4', '5', '6', 'C', '7', '8', '9', '.', '0', '00', '000'].map(val => (
                <button 
                  key={val} 
                  type="button"
                  className={`keypad-btn ${val === '⌫' || val === 'C' ? 'action' : ''}`}
                  onClick={() => handleKeypadPress(val)}
                  disabled={focusedInput !== 'convWeightInput'}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. KOREKSI SUSUT FORM */}
      {activeTab === 'shrinkage' && (
        <div className="grid-cols-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <h3 className="card-title">Koreksi Penyusutan Berat Daging</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
              Mencatat susut berat alami daging ayam karena penguapan cairan/darah atau pembekuan di dalam cold storage. Selisih berat akan dihitung sebagai kerugian operasional di laporan P&L.
            </p>

            {shrinkSuccess && (
              <div className="alert alert-success" style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'var(--primary)', border: '1px solid var(--primary)' }}>
                <CheckCircle2 size={16} />
                {shrinkSuccess}
              </div>
            )}

            {shrinkError && (
              <div className="alert alert-danger" style={{ backgroundColor: 'rgba(239, 68, 68, 0.08)', color: 'var(--danger)', border: '1px solid var(--danger)' }}>
                <AlertTriangle size={16} />
                {shrinkError}
              </div>
            )}

            <form onSubmit={handleShrinkageSubmit}>
              <div className="form-group">
                <label className="form-label">Pilih Batch Gudang</label>
                <select 
                  className="form-control"
                  value={shrinkBatchId}
                  onChange={(e) => setShrinkBatchId(e.target.value)}
                >
                  <option value="">-- Pilih Batch --</option>
                  {batches.filter(b => b.status === 'Aktif' && b.currentWeight > 0).map(b => {
                    const item = items.find(i => i.id === b.itemId);
                    return (
                      <option key={b.id} value={b.id}>
                        {item ? item.name : 'Ayam'} (Batch: {b.batchNo} | Stok: {b.currentWeight} Kg)
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Nilai Penyusutan Berat (Kg)</label>
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="Contoh: 0.25"
                  value={shrinkWeight}
                  onFocus={() => setFocusedInput('shrinkWeight')}
                  onChange={(e) => setShrinkWeight(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Alasan Koreksi Susut</label>
                <select 
                  className="form-control"
                  value={shrinkReason}
                  onChange={(e) => setShrinkReason(e.target.value)}
                >
                  <option value="">-- Pilih Alasan --</option>
                  <option value="Penyusutan Air (Evaporation)">Penyusutan Air alami (Penguapan)</option>
                  <option value="Darah Menetes (Drip Loss)">Darah Menetes (Drip Loss)</option>
                  <option value="Daging Rusak / BS">Daging Rusak / BS</option>
                  <option value="Selisih Timbangan Lapangan">Selisih Timbangan Lapangan</option>
                </select>
              </div>

              <div style={{ marginTop: '24px' }}>
                <button type="submit" className="btn btn-danger" style={{ width: '100%' }}>
                  Simpan Koreksi Susut (Kurangi Stok)
                </button>
              </div>
            </form>
          </div>

          {/* Keypad for Shrinkage */}
          <div className="card">
            <h3 className="card-title">Keypad Input Lapangan</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>
              Gunakan keypad di bawah untuk mempermudah memasukkan berat penyusutan daging yang terukur saat audit stock opname cold storage.
            </p>
            
            <div className="weight-input-container">
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', position: 'absolute', top: '24px' }}>
                BERAT SUSUT
              </span>
              <input 
                type="text" 
                className="weight-large-input" 
                value={shrinkWeight || '0'}
                readOnly
              />
              <span className="weight-unit-label">Kg</span>
            </div>

            <div className="warehouse-quick-keypad">
              {['1', '2', '3', '⌫', '4', '5', '6', 'C', '7', '8', '9', '.', '0', '00', '000'].map(val => (
                <button 
                  key={val} 
                  type="button"
                  className={`keypad-btn ${val === '⌫' || val === 'C' ? 'action' : ''}`}
                  onClick={() => handleKeypadPress(val)}
                  disabled={focusedInput !== 'shrinkWeight'}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. CONVERSION TEMPLATE MANAGER */}
      {activeTab === 'templates' && (
        <div className="grid-cols-2" style={{ alignItems: 'start' }}>
          {/* Design New Template */}
          <div className="card">
            <h3 className="card-title">Buat Template Cutting Baru</h3>
            
            {tplSuccess && (
              <div className="alert alert-success" style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'var(--primary)', border: '1px solid var(--primary)' }}>
                <CheckCircle2 size={16} />
                {tplSuccess}
              </div>
            )}

            <form onSubmit={handleTemplateDesignerSubmit}>
              <div className="form-group">
                <label className="form-label">Nama Template</label>
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="Contoh: Dada Fillet + Sayap"
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Jenis Daging Asal (Bahan Baku)</label>
                <select 
                  className="form-control"
                  value={tplSourceItem}
                  onChange={(e) => setTplSourceItem(e.target.value)}
                >
                  {items.map(i => (
                    <option key={i.id} value={i.id}>{i.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ marginTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <label className="form-label" style={{ margin: 0 }}>Daftar Potongan Hasil & Persentase:</label>
                  <button type="button" className="btn btn-outline btn-sm" onClick={handleAddTemplateOutput}>
                    <Plus size={14} /> Tambah Hasil
                  </button>
                </div>

                {tplOutputs.map((out, idx) => (
                  <div key={idx} className="form-row" style={{ marginBottom: '12px', alignItems: 'center' }}>
                    <div style={{ flex: 2 }}>
                      <select 
                        className="form-control"
                        value={out.itemId}
                        onChange={(e) => handleTemplateOutputChange(idx, 'itemId', e.target.value)}
                      >
                        <option value="">-- Pilih Hasil --</option>
                        {items.filter(i => i.id !== tplSourceItem).map(i => (
                          <option key={i.id} value={i.id}>{i.name}</option>
                        ))}
                      </select>
                    </div>
                    <div style={{ flex: 1.5, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input 
                        type="number" 
                        className="form-control"
                        placeholder="Persen"
                        value={out.percentage}
                        onChange={(e) => handleTemplateOutputChange(idx, 'percentage', e.target.value)}
                      />
                      <span style={{ fontWeight: 'bold' }}>%</span>
                    </div>
                    <div style={{ flex: 0.3 }}>
                      <button 
                        type="button" 
                        className="btn btn-outline" 
                        style={{ padding: '8px', color: 'var(--danger)', borderColor: 'transparent' }}
                        onClick={() => handleRemoveTemplateOutput(idx)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}

                <div style={{ marginTop: '16px', textAlign: 'right', fontSize: '0.85rem' }}>
                  Total Persentase Teralokasi: <strong>{tplOutputs.reduce((acc, curr) => acc + Number(curr.percentage || 0), 0)} %</strong>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '4px' }}>
                    Sisa dari 100% otomatis dianggap sebagai tulang/lemak terbuang (susut pemotongan).
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Simpan Template Baru
                </button>
              </div>
            </form>
          </div>

          {/* List of active templates */}
          <div className="card">
            <h3 className="card-title">Daftar Template Pemotongan</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '12px' }}>
              {conversionTemplates.map(t => {
                const sourceItem = items.find(i => i.id === t.sourceItemId);
                return (
                  <div key={t.id} style={{ border: '1px solid var(--border-color)', padding: '16px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--bg-tertiary)' }}>
                    <h4 style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{t.name}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Baku Asal: {sourceItem ? sourceItem.name : 'Ayam'}
                    </span>
                    <hr style={{ borderColor: 'var(--border-color)', margin: '10px 0' }} />
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '0.85rem' }}>
                      {t.outputs.map((out, idx) => {
                        const outItem = items.find(i => i.id === out.itemId);
                        return (
                          <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                            <span>↳ {outItem ? outItem.name : 'Potongan'}</span>
                            <strong>{out.percentage}%</strong>
                          </li>
                        );
                      })}
                      <li style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                        <span>↳ Tulang / Susut Alamiah</span>
                        <strong>
                          {100 - t.outputs.reduce((acc, curr) => acc + curr.percentage, 0)}%
                        </strong>
                      </li>
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {/* 6. LABEL PRINT CONTAINER (VISIBLE ONLY IN PRINT MODE) */}
      {printLabelData && (
        <div className="label-print-container">
          <div className="label-sticker">
            <div className="label-header">
              <h3>INVENTORY BATCH STICKER</h3>
              <span className="label-subtitle">Sistem Informasi Pembukuan &amp; Inventori</span>
            </div>
            <div className="label-divider"></div>
            <div className="label-batch-no">
              {printLabelData.batchNo}
            </div>
            <div className="label-divider"></div>
            <table className="label-table">
              <tbody>
                <tr>
                  <td>Produk:</td>
                  <td><strong>{printLabelData.itemName}</strong></td>
                </tr>
                <tr>
                  <td>Berat:</td>
                  <td><strong>{printLabelData.weight} Kg</strong></td>
                </tr>
                <tr>
                  <td>Tgl Terima:</td>
                  <td>{printLabelData.receivedDate}</td>
                </tr>
                <tr>
                  <td>Tgl Expired:</td>
                  <td><strong>{printLabelData.expiredDate}</strong></td>
                </tr>
              </tbody>
            </table>
            <div className="label-divider"></div>
            {/* Simulated Barcode */}
            <div className="barcode-sim">
              <div className="barcode-line" style={{ width: '2px' }}></div>
              <div className="barcode-line" style={{ width: '4px' }}></div>
              <div className="barcode-line" style={{ width: '1px' }}></div>
              <div className="barcode-line" style={{ width: '3px' }}></div>
              <div className="barcode-line" style={{ width: '2px' }}></div>
              <div className="barcode-line" style={{ width: '1px' }}></div>
              <div className="barcode-line" style={{ width: '4px' }}></div>
              <div className="barcode-line" style={{ width: '3px' }}></div>
              <div className="barcode-line" style={{ width: '2px' }}></div>
              <div className="barcode-line" style={{ width: '1px' }}></div>
              <div className="barcode-line" style={{ width: '3px' }}></div>
              <div className="barcode-line" style={{ width: '4px' }}></div>
            </div>
            <div className="label-footer">
              * TEMPELKAN PADA WADAH BATCH DI COLD STORAGE *
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventory;
