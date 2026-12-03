import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { Sidebar } from './components/layout/Sidebar';
import { TopNav } from './components/layout/TopNav';
import { CommandPalette } from './components/common/CommandPalette';
import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/Products';
import { Inventory } from './pages/Inventory';
import { Orders } from './pages/Orders';
import { Customers } from './pages/Customers';
import { Coupons } from './pages/Coupons';
import { Categories } from './pages/Categories';

export const App = () => {
  const { isAuthenticated } = useAuth();

  const [currentTab, setCurrentTab] = useState('dashboard');
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('klub_sidebar_collapsed') === 'true';
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Cross-page jumps and deep linking
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [quickActionTrigger, setQuickActionTrigger] = useState(null);

  // Global keyboard shortcut for Command Palette (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!isAuthenticated) {
    return <Login />;
  }

  const handleRefreshAll = () => {
    setIsRefreshing(true);
    // Simple pulse to trigger re-renders
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const handleQuickAction = (action) => {
    setQuickActionTrigger(action);
  };

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        background: '#ffffff',
        color: '#0a0a0a',
        fontFamily: "'Outfit', sans-serif",
        overflowX: 'hidden'
      }}
    >
      {/* Luxury Collapsible & Mobile Drawer Sidebar */}
      <Sidebar
        currentTab={currentTab}
        setTab={setCurrentTab}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Canvas */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflowX: 'hidden' }}>
        {/* Top Navigation Bar */}
        <TopNav
          onOpenCommandPalette={() => setIsCommandOpen(true)}
          onRefreshAll={handleRefreshAll}
          isRefreshing={isRefreshing}
          onToggleMobileSidebar={() => setMobileOpen((prev) => !prev)}
        />

        {/* Content View */}
        <main style={{ flex: 1, overflowY: 'auto' }}>
          {currentTab === 'dashboard' && (
            <Dashboard
              setTab={setCurrentTab}
              onSelectOrder={(id) => {
                setSelectedOrderId(id);
                setCurrentTab('orders');
              }}
              onQuickAction={handleQuickAction}
            />
          )}

          {currentTab === 'products' && (
            <Products
              quickActionTrigger={quickActionTrigger}
              clearQuickAction={() => setQuickActionTrigger(null)}
            />
          )}

          {currentTab === 'inventory' && <Inventory />}

          {currentTab === 'orders' && (
            <Orders
              selectedOrderId={selectedOrderId}
              clearSelectedOrder={() => setSelectedOrderId(null)}
            />
          )}

          {currentTab === 'customers' && <Customers />}

          {currentTab === 'coupons' && (
            <Coupons
              quickActionTrigger={quickActionTrigger}
              clearQuickAction={() => setQuickActionTrigger(null)}
            />
          )}

          {currentTab === 'categories' && <Categories />}
        </main>
      </div>

      {/* Global Command Palette (Cmd + K) */}
      <CommandPalette
        isOpen={isCommandOpen}
        onClose={setIsCommandOpen}
        setTab={setCurrentTab}
        onQuickAction={handleQuickAction}
      />
    </div>
  );
};
