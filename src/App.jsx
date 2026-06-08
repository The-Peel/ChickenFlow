// App.jsx - Main Application Layout & Router
import React, { useState, useEffect } from 'react';
import { dbStore } from './db/dbStore';
import Dashboard from './views/Dashboard';
import Inventory from './views/Inventory';
import Sales from './views/Sales';
import Procurement from './views/Procurement';
import Finance from './views/Finance';
import Tutorial from './views/Tutorial';

import { 
  LayoutDashboard, 
  Boxes, 
  ShoppingBag, 
  FileText, 
  Scale, 
  DollarSign, 
  Sun, 
  Moon, 
  Menu, 
  X,
  RefreshCw,
  BookOpen
} from 'lucide-react';

function App() {
  const [dbState, setDbState] = useState(dbStore.getState());
  const [activeView, setActiveView] = useState('dashboard');
  const [isLightMode, setIsLightMode] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Subscribe to changes in the database
  useEffect(() => {
    const unsubscribe = dbStore.subscribe(() => {
      setDbState({ ...dbStore.getState() });
    });
    return unsubscribe;
  }, []);

  // Theme Sync
  useEffect(() => {
    if (isLightMode) {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [isLightMode]);

  const toggleTheme = () => setIsLightMode(!isLightMode);
  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const navigateTo = (view) => {
    setActiveView(view);
    setIsMobileMenuOpen(false);
  };

  const handleResetDb = () => {
    if (window.confirm('Apakah Anda yakin ingin meriset ulang data ke kondisi awal demo? Semua transaksi baru Anda akan hilang.')) {
      dbStore.resetDb();
      alert('Database berhasil di-reset!');
    }
  };

  // Render correct view based on state
  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard dbState={dbState} setActiveView={navigateTo} />;
      case 'inventory':
        return <Inventory dbState={dbState} />;
      case 'sales':
        return <Sales dbState={dbState} />;
      case 'procurement':
        return <Procurement dbState={dbState} />;
      case 'finance':
        return <Finance dbState={dbState} />;
      case 'tutorial':
        return <Tutorial />;
      default:
        return <Dashboard dbState={dbState} setActiveView={navigateTo} />;
    }
  };

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', name: 'Cold Storage & Inventori', icon: Boxes },
    { id: 'sales', name: 'Penjualan & Distribusi', icon: ShoppingBag },
    { id: 'procurement', name: 'Pembelian & Butchering', icon: Scale },
    { id: 'finance', name: 'Keuangan & Laporan P&L', icon: DollarSign },
    { id: 'tutorial', name: 'Panduan & Tutorial', icon: BookOpen },
  ];

  return (
    <div className="app-container">
      {/* 1. DESKTOP SIDEBAR */}
      <aside className={`sidebar ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <span className="sidebar-logo">🐔</span>
          <h1 className="sidebar-title">
            ChickenFlow
            <span>Supplier Ayam Mentah</span>
          </h1>
        </div>

        <ul className="sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <a
                  className={`sidebar-item ${activeView === item.id ? 'active' : ''}`}
                  onClick={() => navigateTo(item.id)}
                >
                  <Icon size={20} />
                  {item.name}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="sidebar-footer">
          <button 
            className="theme-toggle" 
            onClick={toggleTheme} 
            title={isLightMode ? "Ubah ke Mode Gelap" : "Ubah ke Mode Terang"}
          >
            {isLightMode ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          
          <button 
            className="theme-toggle" 
            onClick={handleResetDb} 
            title="Reset Data Demo"
            style={{ color: 'var(--danger)' }}
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </aside>

      {/* 2. MOBILE HEADER */}
      <header className="mobile-header">
        <h1 className="sidebar-title" style={{ fontSize: '1rem' }}>
          ChickenFlow <span>Supplier Ayam</span>
        </h1>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="theme-toggle" onClick={toggleTheme}>
            {isLightMode ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button className="theme-toggle" onClick={toggleMobileMenu}>
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* 3. MAIN CONTENT */}
      <main className="main-content">
        {renderView()}
      </main>

      {/* 4. MOBILE BOTTOM NAV */}
      <nav className="mobile-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.id}
              className={`mobile-nav-item ${activeView === item.id ? 'active' : ''}`}
              onClick={() => navigateTo(item.id)}
            >
              <Icon size={20} />
              <span>{item.name.split(' ')[0]}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}

export default App;
