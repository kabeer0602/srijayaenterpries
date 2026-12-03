import React, { useState, useEffect } from 'react';
import {
  Search,
  LayoutDashboard,
  Shirt,
  Boxes,
  ShoppingBag,
  Users,
  TicketPercent,
  FolderTree,
  Plus,
  RefreshCw,
  X
} from 'lucide-react';

export const CommandPalette = ({ isOpen, onClose, setTab, onQuickAction }) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onClose(!isOpen);
      }
      if (e.key === 'Escape') {
        onClose(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const COMMANDS = [
    { id: 'dashboard', category: 'Navigation', label: 'Go to Executive Analytics', icon: LayoutDashboard, action: () => { setTab('dashboard'); onClose(false); } },
    { id: 'products', category: 'Navigation', label: 'Go to Catalog & Garments', icon: Shirt, action: () => { setTab('products'); onClose(false); } },
    { id: 'inventory', category: 'Navigation', label: 'Go to Inventory & Stock Control', icon: Boxes, action: () => { setTab('inventory'); onClose(false); } },
    { id: 'orders', category: 'Navigation', label: 'Go to Orders & Fulfillment', icon: ShoppingBag, action: () => { setTab('orders'); onClose(false); } },
    { id: 'customers', category: 'Navigation', label: 'Go to Client Dossiers (VIPs)', icon: Users, action: () => { setTab('customers'); onClose(false); } },
    { id: 'coupons', category: 'Navigation', label: 'Go to Atelier Coupons', icon: TicketPercent, action: () => { setTab('coupons'); onClose(false); } },
    { id: 'categories', category: 'Navigation', label: 'Go to Collections & Categories', icon: FolderTree, action: () => { setTab('categories'); onClose(false); } },
    { id: 'act-new-product', category: 'Quick Action', label: 'Quick Action: Create New Garment', icon: Plus, action: () => { setTab('products'); onQuickAction?.('new-product'); onClose(false); } },
    { id: 'act-new-coupon', category: 'Quick Action', label: 'Quick Action: Create Atelier Coupon', icon: TicketPercent, action: () => { setTab('coupons'); onQuickAction?.('new-coupon'); onClose(false); } },
    { id: 'act-stock', category: 'Quick Action', label: 'Quick Action: Fast Stock Adjustment', icon: Boxes, action: () => { setTab('inventory'); onClose(false); } },
  ];

  const filtered = COMMANDS.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase()) ||
    c.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(10, 10, 10, 0.6)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '15vh'
      }}
      onClick={() => onClose(false)}
    >
      <div
        className="glass-dropdown animate-fade-in"
        style={{
          width: '560px',
          maxWidth: '92vw',
          borderRadius: '12px',
          overflow: 'hidden',
          border: '1px solid #e0e0e0',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.16)',
          background: '#ffffff'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px 20px',
            borderBottom: '1px solid #e0e0e0',
            background: '#ffffff'
          }}
        >
          <Search size={18} color="#00c2cb" />
          <input
            autoFocus
            type="text"
            placeholder="Type a command or module name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#0a0a0a',
              fontSize: '0.95rem',
              fontFamily: "'Outfit', sans-serif",
              fontWeight: 500
            }}
          />
          <button
            onClick={() => onClose(false)}
            style={{ background: 'transparent', border: 'none', color: '#6e6e6e', cursor: 'pointer' }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Command List */}
        <div style={{ maxHeight: '340px', overflowY: 'auto', padding: '8px' }}>
          {filtered.length === 0 ? (
            <div style={{ padding: '28px', textAlign: 'center', color: '#6e6e6e', fontSize: '0.85rem' }}>
              No commands found matching "{query}"
            </div>
          ) : (
            filtered.map((cmd) => {
              const Icon = cmd.icon;
              return (
                <button
                  key={cmd.id}
                  onClick={cmd.action}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'transparent',
                    color: '#0a0a0a',
                    cursor: 'pointer',
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: '0.875rem',
                    textAlign: 'left',
                    transition: 'all 0.15s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(0, 194, 203, 0.08)';
                    e.currentTarget.style.color = '#00878e';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#0a0a0a';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '6px',
                        background: '#f5f5f5',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Icon size={15} color="#00c2cb" />
                    </div>
                    <span style={{ fontWeight: 600 }}>{cmd.label}</span>
                  </div>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontFamily: "'Outfit', sans-serif",
                      color: '#00878e',
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      fontWeight: 700
                    }}
                  >
                    {cmd.category}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '10px 18px',
            borderTop: '1px solid #e0e0e0',
            background: '#f5f5f5',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.72rem',
            color: '#6e6e6e'
          }}
        >
          <span>Use <strong>↑↓</strong> to navigate</span>
          <span>Press <strong>Esc</strong> to close</span>
        </div>
      </div>
    </div>
  );
};
