// dbStore.js - Client-Side Mock Database Layer with Pub-Sub for React State

const safeStorage = {
  getItem(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn('Storage access warning: ', e);
      return safeStorage.memoryStore[key] || null;
    }
  },
  setItem(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn('Storage access warning: ', e);
      safeStorage.memoryStore[key] = String(value);
    }
  },
  removeItem(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.warn('Storage access warning: ', e);
      delete safeStorage.memoryStore[key];
    }
  },
  memoryStore: {}
};

const DEFAULT_ITEMS = [
  { id: 'item-1', name: 'Ayam Utuh', unit: 'Kg' },
  { id: 'item-2', name: 'Fillet Dada', unit: 'Kg' },
  { id: 'item-3', name: 'Paha Atas', unit: 'Kg' },
  { id: 'item-4', name: 'Paha Bawah', unit: 'Kg' },
  { id: 'item-5', name: 'Sayap', unit: 'Kg' },
  { id: 'item-6', name: 'Kepala', unit: 'Kg' },
  { id: 'item-7', name: 'Ceker', unit: 'Kg' },
];

const DEFAULT_TEMPLATES = [
  {
    id: 'tpl-1',
    name: 'Fillet Standard (Dada + Sayap)',
    sourceItemId: 'item-1',
    outputs: [
      { itemId: 'item-2', percentage: 55 }, // Fillet Dada
      { itemId: 'item-5', percentage: 20 }, // Sayap
      { itemId: 'item-7', percentage: 10 }, // Ceker
    ], // Sisa 15% terbuang/susut alami selama proses cutting
  },
  {
    id: 'tpl-2',
    name: 'Potong Paha (Atas + Bawah)',
    sourceItemId: 'item-1',
    outputs: [
      { itemId: 'item-3', percentage: 45 }, // Paha Atas
      { itemId: 'item-4', percentage: 45 }, // Paha Bawah
    ], // Sisa 10% tulang/susut
  }
];

const DEFAULT_CUSTOMERS = [
  { id: 'cust-1', name: 'Restoran Ayam Goreng Berkah', address: 'Jl. Wijaya No. 12, Jakarta Selatan', pic: 'Pak Budi', phone: '081234567890', topDays: 7 },
  { id: 'cust-2', name: 'Depot Mie Ayam Sentosa', address: 'Ruko Gading Serpong Block A/5, Tangerang', pic: 'Ko Asiong', phone: '081876543210', topDays: 14 },
  { id: 'cust-3', name: 'Catering Ibu Ani', address: 'Perumahan Harapan Indah Blok B/12, Bekasi', pic: 'Ibu Ani', phone: '081122334455', topDays: 0 }, // COD
];

// Helper to format date relative to today (YYYY-MM-DD)
const getRelativeDateString = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

// Seed initial batches
const getSeedBatches = () => [
  {
    id: 'batch-101',
    itemId: 'item-1',
    batchNo: 'B-20260604-01',
    initialWeight: 100,
    currentWeight: 45,
    receivedDate: getRelativeDateString(-3),
    expiredDate: getRelativeDateString(1), // Dekat exp (Merah)
    buyPrice: 30000,
    status: 'Aktif'
  },
  {
    id: 'batch-102',
    itemId: 'item-2',
    batchNo: 'B-20260605-01',
    initialWeight: 50,
    currentWeight: 12,
    receivedDate: getRelativeDateString(-2),
    expiredDate: getRelativeDateString(3), // Warning kuning
    buyPrice: 45000,
    status: 'Aktif'
  },
  {
    id: 'batch-103',
    itemId: 'item-2',
    batchNo: 'B-20260607-01',
    initialWeight: 80,
    currentWeight: 80,
    receivedDate: getRelativeDateString(0),
    expiredDate: getRelativeDateString(6), // Aman hijau
    buyPrice: 46000,
    status: 'Aktif'
  },
  {
    id: 'batch-104',
    itemId: 'item-5',
    batchNo: 'B-20260606-01',
    initialWeight: 40,
    currentWeight: 40,
    receivedDate: getRelativeDateString(-1),
    expiredDate: getRelativeDateString(4), // Warning kuning
    buyPrice: 25000,
    status: 'Aktif'
  }
];

const getSeedDailyPrices = () => [
  // General prices today
  { id: 'dp-1', date: getRelativeDateString(0), itemId: 'item-1', customerId: null, price: 33000 },
  { id: 'dp-2', date: getRelativeDateString(0), itemId: 'item-2', customerId: null, price: 50000 },
  { id: 'dp-3', date: getRelativeDateString(0), itemId: 'item-3', customerId: null, price: 42000 },
  { id: 'dp-4', date: getRelativeDateString(0), itemId: 'item-4', customerId: null, price: 42000 },
  { id: 'dp-5', date: getRelativeDateString(0), itemId: 'item-5', customerId: null, price: 28000 },
  { id: 'dp-6', date: getRelativeDateString(0), itemId: 'item-6', customerId: null, price: 12000 },
  { id: 'dp-7', date: getRelativeDateString(0), itemId: 'item-7', customerId: null, price: 18000 },
  // Contract price for Restoran Berkah (dada fillet locked at 49k)
  { id: 'dp-8', date: getRelativeDateString(0), itemId: 'item-2', customerId: 'cust-1', price: 49000 },
];

const getSeedOpex = () => [
  { id: 'op-1', category: 'Listrik Gudang', description: 'Listrik Cold Storage Bulan Mei', amount: 1500000, date: getRelativeDateString(-5) },
  { id: 'op-2', category: 'Logistik', description: 'Pembelian Es Batu & Bensin Kurir', amount: 250000, date: getRelativeDateString(-2) }
];

const getSeedCashflow = () => [
  { id: 'cf-1', type: 'Masuk', category: 'Modal Awal', amount: 20000000, date: getRelativeDateString(-10), description: 'Setoran Modal Pemilik' },
  { id: 'cf-2', type: 'Keluar', category: 'Pembelian Stok', amount: 3000000, date: getRelativeDateString(-3), description: 'Pembelian Ayam Utuh Batch B-20260604-01' },
  { id: 'cf-3', type: 'Keluar', category: 'Pembelian Stok', amount: 2250000, date: getRelativeDateString(-2), description: 'Pembelian Fillet Dada Batch B-20260605-01' },
  { id: 'cf-4', type: 'Keluar', category: 'Operasional', amount: 1500000, date: getRelativeDateString(-5), description: 'Biaya Listrik Cold Storage Mei' },
  { id: 'cf-5', type: 'Keluar', category: 'Operasional', amount: 250000, date: getRelativeDateString(-2), description: 'Bensin & Es Batu' },
];

// Initialize DB from LocalStorage
const loadDb = () => {
  const initialDb = {
    items: DEFAULT_ITEMS,
    conversionTemplates: DEFAULT_TEMPLATES,
    customers: DEFAULT_CUSTOMERS,
    batches: getSeedBatches(),
    dailyPrices: getSeedDailyPrices(),
    conversions: [],
    conversionDetails: [],
    shrinkages: [],
    deliveryOrders: [],
    doItems: [],
    invoices: [],
    opex: getSeedOpex(),
    cashflow: getSeedCashflow()
  };

  const saved = safeStorage.getItem('ayam_inventori_db');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      const merged = { ...initialDb, ...parsed };
      // Ensure no properties are null or undefined, and verify array types
      Object.keys(initialDb).forEach((key) => {
        if (Array.isArray(initialDb[key])) {
          if (!Array.isArray(merged[key])) {
            merged[key] = initialDb[key];
          }
        } else if (merged[key] === null || merged[key] === undefined) {
          merged[key] = initialDb[key];
        }
      });
      return merged;
    } catch (e) {
      console.error('Failed to parse database, resetting to seeds...', e);
    }
  }

  safeStorage.setItem('ayam_inventori_db', JSON.stringify(initialDb));
  return initialDb;
};

let db = loadDb();
const listeners = new Set();

const saveDb = () => {
  safeStorage.setItem('ayam_inventori_db', JSON.stringify(db));
  listeners.forEach((l) => l());
};

export const dbStore = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getState() {
    return db;
  },

  // RESET DATABASE TO SEEDS
  resetDb() {
    safeStorage.removeItem('ayam_inventori_db');
    db = loadDb();
    saveDb();
  },

  // 1. ITEMS / PRODUCTS
  getItems() {
    return db.items;
  },
  addItem(name, unit = 'Kg') {
    const newItem = {
      id: `item-${Date.now()}`,
      name,
      unit
    };
    db.items.push(newItem);
    saveDb();
    return newItem;
  },

  // 2. CONVERSION TEMPLATES
  getTemplates() {
    return db.conversionTemplates;
  },
  addTemplate(name, sourceItemId, outputs) {
    const newTpl = {
      id: `tpl-${Date.now()}`,
      name,
      sourceItemId,
      outputs // array of { itemId, percentage }
    };
    db.conversionTemplates.push(newTpl);
    saveDb();
    return newTpl;
  },

  // 3. INVENTORY & BATCHES
  getBatches() {
    return db.batches;
  },
  addInboundBatch(itemId, weight, expiredDate, buyPrice, receivedDate = getRelativeDateString(0)) {
    const item = db.items.find(i => i.id === itemId);
    const dateCode = receivedDate.replace(/-/g, '');
    const count = db.batches.filter(b => b.receivedDate === receivedDate).length + 1;
    const batchNo = `B-${dateCode}-${String(count).padStart(2, '0')}`;

    const newBatch = {
      id: `batch-${Date.now()}`,
      itemId,
      batchNo,
      initialWeight: Number(weight),
      currentWeight: Number(weight),
      receivedDate,
      expiredDate,
      buyPrice: Number(buyPrice),
      status: 'Aktif'
    };

    db.batches.unshift(newBatch); // Add to beginning

    // Record cashflow outflow immediately for procurement
    const cost = Number(weight) * Number(buyPrice);
    const description = `Pembelian ${item ? item.name : 'Ayam'} Batch ${batchNo} (${weight} Kg @ Rp${buyPrice.toLocaleString('id-ID')})`;
    
    db.cashflow.unshift({
      id: `cf-${Date.now()}`,
      type: 'Keluar',
      category: 'Pembelian Stok',
      amount: cost,
      date: receivedDate,
      description,
      batchId: newBatch.id
    });

    saveDb();
    return newBatch;
  },

  // 4. SHRINKAGE / SUSUT WEIGHT CORRECTION
  addShrinkage(batchId, lossWeight, reason, date = getRelativeDateString(0)) {
    const batch = db.batches.find(b => b.id === batchId);
    if (!batch) throw new Error('Batch tidak ditemukan');
    if (batch.currentWeight < lossWeight) {
      throw new Error(`Koreksi susut (${lossWeight} Kg) melebihi stok tersedia (${batch.currentWeight} Kg)`);
    }

    batch.currentWeight = Number((batch.currentWeight - lossWeight).toFixed(3));
    if (batch.currentWeight === 0) {
      batch.status = 'Habis';
    }

    const shrinkageId = `sh-${Date.now()}`;
    db.shrinkages.unshift({
      id: shrinkageId,
      batchId,
      lossWeight: Number(lossWeight),
      date,
      reason
    });

    saveDb();
    return batch;
  },

  // 5. REPACKING & CONVERSION WITH MANUAL OVERRIDE
  performConversion(batchAsalId, weightReduced, outputs, date = getRelativeDateString(0)) {
    // outputs: array of { itemId, weight, expiredDate }
    const sourceBatch = db.batches.find(b => b.id === batchAsalId);
    if (!sourceBatch) throw new Error('Batch asal tidak ditemukan');
    if (sourceBatch.currentWeight < weightReduced) {
      throw new Error(`Berat konversi (${weightReduced} Kg) melebihi stok batch asal (${sourceBatch.currentWeight} Kg)`);
    }

    const sourceItem = db.items.find(i => i.id === sourceBatch.itemId);

    // Deduct source batch
    sourceBatch.currentWeight = Number((sourceBatch.currentWeight - weightReduced).toFixed(3));
    if (sourceBatch.currentWeight === 0) {
      sourceBatch.status = 'Habis';
    }

    const logConversionId = `conv-${Date.now()}`;
    const newBatches = [];

    // The purchase price for new child batches is calculated proportionally.
    // Cost of raw material = weightReduced * sourceBatch.buyPrice
    // Pro-rate this cost across outputs or inherit the parent's unit cost. 
    // Usually, in chicken butchering, child parts inherit different relative values, 
    // but a common practice is inheriting the proportional raw material cost or using general market buy price.
    // For simplicity of MVP, the unit cost is set to parent batch's buyPrice per kg by default, or slightly scaled.
    // We will inherit the parent batch buy price per kg.
    
    outputs.forEach((out, idx) => {
      const outputItem = db.items.find(i => i.id === out.itemId);
      const batchNo = `${sourceBatch.batchNo}-C${idx + 1}`;

      const newBatch = {
        id: `batch-c-${Date.now()}-${idx}`,
        itemId: out.itemId,
        batchNo,
        initialWeight: Number(out.weight),
        currentWeight: Number(out.weight),
        receivedDate: date,
        expiredDate: out.expiredDate || sourceBatch.expiredDate, // default to parent's expiry
        buyPrice: sourceBatch.buyPrice, // inherit parent batch unit cost
        status: 'Aktif'
      };

      db.batches.unshift(newBatch);
      newBatches.push(newBatch);

      db.conversionDetails.push({
        id: `conv-det-${Date.now()}-${idx}`,
        logConversionId,
        batchNewId: newBatch.id,
        weight: Number(out.weight)
      });
    });

    // Save main conversion log
    db.conversions.unshift({
      id: logConversionId,
      batchAsalId,
      weightReduced: Number(weightReduced),
      date
    });

    saveDb();
    return { sourceBatch, newBatches };
  },

  // 6. CUSTOMERS & DAILY PRICING
  getCustomers() {
    return db.customers;
  },
  addCustomer(name, address, pic, phone, topDays) {
    const newCust = {
      id: `cust-${Date.now()}`,
      name,
      address,
      pic,
      phone,
      topDays: Number(topDays)
    };
    db.customers.push(newCust);
    saveDb();
    return newCust;
  },

  getDailyPrices(date = getRelativeDateString(0)) {
    return db.dailyPrices.filter(dp => dp.date === date);
  },
  
  getPriceForCustomer(itemId, customerId, date = getRelativeDateString(0)) {
    // 1. Check if specific locked price for this customer and product exists
    const contractPrice = db.dailyPrices.find(
      dp => dp.itemId === itemId && dp.customerId === customerId && dp.date === date
    );
    if (contractPrice) return contractPrice.price;

    // 2. Check if general price for this product on this day exists
    const generalPrice = db.dailyPrices.find(
      dp => dp.itemId === itemId && dp.customerId === null && dp.date === date
    );
    if (generalPrice) return generalPrice.price;

    // 3. Fallback to historical general price (most recent)
    const historical = db.dailyPrices
      .filter(dp => dp.itemId === itemId && dp.customerId === null)
      .sort((a, b) => b.date.localeCompare(a.date));
    
    return historical.length > 0 ? historical[0].price : 0;
  },

  setDailyPrice(itemId, customerId, price, date = getRelativeDateString(0)) {
    // Check if entry already exists
    const existing = db.dailyPrices.find(
      dp => dp.itemId === itemId && dp.customerId === customerId && dp.date === date
    );

    if (existing) {
      existing.price = Number(price);
    } else {
      db.dailyPrices.push({
        id: `dp-${Date.now()}`,
        date,
        itemId,
        customerId,
        price: Number(price)
      });
    }
    saveDb();
  },

  // 7. SALES & DELIVERY ORDERS (Surat Jalan - FIFO logic)
  getDeliveryOrders() {
    return db.deliveryOrders;
  },

  // Suggest Batch allocations based on FIFO for a required weight of a product
  suggestFIFOBatches(itemId, weightRequired) {
    // Filter active batches of this product
    const activeBatches = db.batches
      .filter(b => b.itemId === itemId && b.status === 'Aktif' && b.currentWeight > 0)
      // Sort by expiredDate ascending (closest to expire first - FIFO)
      .sort((a, b) => {
        const expDiff = a.expiredDate.localeCompare(b.expiredDate);
        if (expDiff !== 0) return expDiff;
        // fallback to older receivedDate
        return a.receivedDate.localeCompare(b.receivedDate);
      });

    let remaining = Number(weightRequired);
    const allocation = [];

    for (const batch of activeBatches) {
      if (remaining <= 0) break;
      const take = Math.min(batch.currentWeight, remaining);
      allocation.push({
        batchId: batch.id,
        batchNo: batch.batchNo,
        currentWeight: batch.currentWeight,
        expiredDate: batch.expiredDate,
        take: Number(take.toFixed(3)),
        buyPrice: batch.buyPrice // stored to calculate HPP/COGS on DO confirmation
      });
      remaining = Number((remaining - take).toFixed(3));
    }

    return {
      allocation,
      satisfied: remaining <= 0,
      shortage: remaining > 0 ? remaining : 0
    };
  },

  createDeliveryOrder(customerId, itemsOrdered, date = getRelativeDateString(0)) {
    // itemsOrdered: array of { itemId, weightOrdered }
    const dateCode = date.replace(/-/g, '');
    const count = db.deliveryOrders.filter(doObj => doObj.tanggal === date).length + 1;
    const noDo = `DO-${dateCode}-${String(count).padStart(3, '0')}`;

    const doId = `do-${Date.now()}`;
    const newDoItems = [];

    // Map each item and perform automated FIFO allocation
    itemsOrdered.forEach((item, idx) => {
      const fifoAllocation = this.suggestFIFOBatches(item.itemId, item.weightOrdered);
      
      newDoItems.push({
        id: `do-item-${Date.now()}-${idx}`,
        doId,
        itemId: item.itemId,
        weightOrdered: Number(item.weightOrdered),
        weightDelivered: Number(item.weightOrdered), // initially same as ordered
        allocations: fifoAllocation.allocation // stores which batches are earmarked
      });
    });

    const newDo = {
      id: doId,
      customerId,
      noDo,
      tanggal: date,
      status: 'Draft' // Draft -> Terkirim -> Selesai
    };

    db.deliveryOrders.unshift(newDo);
    db.doItems = [...db.doItems, ...newDoItems];

    saveDb();
    return { deliveryOrder: newDo, items: newDoItems };
  },

  confirmDeliveryOrder(doId, confirmedItems, date = getRelativeDateString(0)) {
    // confirmedItems: array of { itemId, weightDelivered, allocations }
    // allocations: array of { batchId, take } (override allowed in delivery)
    const doObj = db.deliveryOrders.find(d => d.id === doId);
    if (!doObj) throw new Error('Surat Jalan tidak ditemukan');
    if (doObj.status !== 'Draft') throw new Error('Surat jalan sudah terproses');

    confirmedItems.forEach(item => {
      // Find matching doItem
      const doItem = db.doItems.find(di => di.doId === doId && di.itemId === item.itemId);
      if (doItem) {
        doItem.weightDelivered = Number(item.weightDelivered);
        doItem.allocations = item.allocations; // Save the confirmed batch allocations
      }

      // Commit the stock reductions from the allocated batches!
      item.allocations.forEach(alloc => {
        const batch = db.batches.find(b => b.id === alloc.batchId);
        if (!batch) throw new Error(`Batch ${alloc.batchId} tidak ditemukan`);
        if (batch.currentWeight < alloc.take) {
          throw new Error(`Stok batch ${batch.batchNo} (${batch.currentWeight} Kg) tidak cukup untuk pengiriman ${alloc.take} Kg`);
        }

        // Deduct weight
        batch.currentWeight = Number((batch.currentWeight - alloc.take).toFixed(3));
        if (batch.currentWeight === 0) {
          batch.status = 'Habis';
        }
      });
    });

    doObj.status = 'Terkirim';

    // AUTOMATIC INVOICE GENERATION
    const customer = db.customers.find(c => c.id === doObj.customerId);
    const invoiceDate = date;
    const dueDate = getRelativeDateString(customer ? customer.topDays : 0);
    const dateCode = invoiceDate.replace(/-/g, '');
    const countInv = db.invoices.filter(i => i.tanggal === invoiceDate).length + 1;
    const noInvoice = `INV-${dateCode}-${String(countInv).padStart(3, '0')}`;

    // Calculate total amount based on the prices on the delivery date
    let totalTagihan = 0;
    confirmedItems.forEach(item => {
      const unitPrice = this.getPriceForCustomer(item.itemId, doObj.customerId, doObj.tanggal);
      totalTagihan += item.weightDelivered * unitPrice;
    });

    const newInvoice = {
      id: `inv-${Date.now()}`,
      doId,
      noInvoice,
      customerId: doObj.customerId,
      tanggal: invoiceDate,
      tanggalJatuhTempo: dueDate,
      totalTagihan,
      pembayaranTerima: 0,
      statusBayar: 'Belum Lunas'
    };

    db.invoices.unshift(newInvoice);
    doObj.status = 'Selesai';

    saveDb();
    return { deliveryOrder: doObj, invoice: newInvoice };
  },

  // 8. INVOICE PAYMENT / AR
  payInvoice(invoiceId, amountPaid, date = getRelativeDateString(0)) {
    const invoice = db.invoices.find(i => i.id === invoiceId);
    if (!invoice) throw new Error('Invoice tidak ditemukan');

    invoice.pembayaranTerima = Number((invoice.pembayaranTerima + amountPaid).toFixed(2));
    if (invoice.pembayaranTerima >= invoice.totalTagihan) {
      invoice.statusBayar = 'Lunas';
    }

    const customer = db.customers.find(c => c.id === invoice.customerId);

    // Record cashflow inflow
    db.cashflow.unshift({
      id: `cf-${Date.now()}`,
      type: 'Masuk',
      category: 'Penjualan',
      amount: amountPaid,
      date,
      description: `Pembayaran tagihan ${invoice.noInvoice} dari ${customer ? customer.name : 'Pelanggan'}`,
      invoiceId
    });

    saveDb();
    return invoice;
  },

  // 9. OPEX LEDGER
  addOpex(category, description, amount, date = getRelativeDateString(0)) {
    const opexId = `op-${Date.now()}`;
    const newOpex = {
      id: opexId,
      category,
      description,
      amount: Number(amount),
      date
    };

    db.opex.unshift(newOpex);

    // Record cashflow outflow
    db.cashflow.unshift({
      id: `cf-${Date.now()}`,
      type: 'Keluar',
      category: 'Operasional',
      amount: Number(amount),
      date,
      description: `[OpEx] ${category} - ${description}`,
      opexId
    });

    saveDb();
    return newOpex;
  },

  // 10. MANUAL CASH IN/OUT (e.g. Setoran Modal, Pinjaman, etc)
  addManualCashflow(type, category, amount, description, date = getRelativeDateString(0)) {
    const cf = {
      id: `cf-${Date.now()}`,
      type, // 'Masuk' atau 'Keluar'
      category,
      amount: Number(amount),
      date,
      description
    };
    db.cashflow.unshift(cf);
    saveDb();
    return cf;
  },

  // 11. FINANCIAL REPORT GENERATOR (P&L)
  generateProfitLoss(startDate, endDate) {
    const start = startDate ? new Date(startDate) : new Date('2020-01-01');
    const end = endDate ? new Date(endDate) : new Date('2030-12-31');

    // 1. REVENUE (Total invoiced amounts within range)
    const invoicesInRange = db.invoices.filter(inv => {
      const d = new Date(inv.tanggal);
      return d >= start && d <= end;
    });
    const totalPenjualan = invoicesInRange.reduce((acc, inv) => acc + inv.totalTagihan, 0);

    // 2. COGS / HPP (Based on actual batches used in confirmed delivery orders within date range)
    // We trace DO items that belong to delivery orders in the date range.
    let totalHpp = 0;
    const finishedDos = db.deliveryOrders.filter(d => {
      const dt = new Date(d.tanggal);
      return d.status === 'Selesai' && dt >= start && dt <= end;
    });

    finishedDos.forEach(doObj => {
      const doItemsInRange = db.doItems.filter(di => di.doId === doObj.id);
      doItemsInRange.forEach(di => {
        di.allocations.forEach(alloc => {
          // cost = take * batch.buyPrice
          totalHpp += alloc.take * alloc.buyPrice;
        });
      });
    });

    // 3. SHRINKAGE LOSS (Susut)
    // Valuation of shrinkage = lossWeight * batch.buyPrice
    const shrinkagesInRange = db.shrinkages.filter(s => {
      const d = new Date(s.date);
      return d >= start && d <= end;
    });

    let totalKerugianSusut = 0;
    shrinkagesInRange.forEach(s => {
      const batch = db.batches.find(b => b.id === s.batchId);
      if (batch) {
        totalKerugianSusut += s.lossWeight * batch.buyPrice;
      }
    });

    // 4. OPERATIONAL EXPENSES (OpEx)
    const opexInRange = db.opex.filter(op => {
      const d = new Date(op.date);
      return d >= start && d <= end;
    });
    const totalOpEx = opexInRange.reduce((acc, op) => acc + op.amount, 0);

    // 5. NET PROFIT
    const labaKotor = totalPenjualan - totalHpp;
    const labaBersih = labaKotor - totalKerugianSusut - totalOpEx;

    return {
      revenue: totalPenjualan,
      cogs: totalHpp,
      grossProfit: labaKotor,
      shrinkageLoss: totalKerugianSusut,
      opex: totalOpEx,
      netProfit: labaBersih,
      invoicesCount: invoicesInRange.length,
      opexItemsCount: opexInRange.length,
      shrinkageCount: shrinkagesInRange.length
    };
  }
};
