import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, Menu, RefreshCw, X, CheckCircle2, AlertTriangle, Sparkles, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const TopNav = ({
  onOpenCommandPalette,
  onRefreshAll,
  isRefreshing,
  onToggleMobileSidebar
}) => {
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef(null);

  // Close notifications on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    if (showNotifications) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [showNotifications]);

  const notifications = [
    { id: 1, title: 'Database Live Sync', time: 'Active', desc: 'Real-time telemetry connected to MySQL on :5000.', type: 'success' },
    { id: 2, title: 'Warehouse Stock Check', time: 'Notice', desc: 'Inventory reserves synced for active drops and garments.', type: 'warning' },
    { id: 3, title: 'VIP Clientele Dossier', time: 'Synced', desc: 'Private clientele tiers up to date with order totals.', type: 'info' }
  ];

  return (
    <header
      style={{
        height: '70px',
        background: '#ffffff',
        borderBottom: '1px solid #e0e0e0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        position: 'sticky',
        top: 0,
        zIndex: 40,
        boxShadow: '0 1px 4px rgba(0, 0, 0, 0.03)'
      }}
    >
      {/* Left: Mobile hamburger + Command Search CTA + Sync */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Mobile menu trigger */}
        <button
          onClick={onToggleMobileSidebar}
          className="mobile-hamburger-btn"
          style={{
            background: '#f5f5f5',
            border: '1px solid #e0e0e0',
            width: '38px',
            height: '38px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#0a0a0a',
            cursor: 'pointer'
          }}
          title="Toggle Navigation Menu"
        >
          <Menu size={18} />
        </button>

        {/* Global Command Palette search input CTA */}
        <button
          onClick={onOpenCommandPalette}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            background: '#f5f5f5',
            border: '1px solid #e0e0e0',
            padding: '8px 14px',
            borderRadius: '8px',
            color: '#6e6e6e',
            fontSize: '0.8125rem',
            fontFamily: "'Outfit', sans-serif",
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            minWidth: '220px',
            maxWidth: '340px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#00c2cb';
            e.currentTarget.style.background = '#ffffff';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = '#e0e0e0';
            e.currentTarget.style.background = '#f5f5f5';
          }}
        >
          <Search size={15} color="#00878e" />
          <span style={{ color: '#6e6e6e' }}>Search KLUB console...</span>
          <kbd
            style={{
              marginLeft: 'auto',
              background: '#ffffff',
              border: '1px solid #dcdcdc',
              borderRadius: '4px',
              padding: '2px 6px',
              fontSize: '0.68rem',
              color: '#0a0a0a',
              fontWeight: 700
            }}
          >
            ⌘K
          </kbd>
        </button>

        {/* Fast Sync CTA */}
        <button
          onClick={onRefreshAll}
          disabled={isRefreshing}
          className="sync-top-btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: '#ffffff',
            border: '1px solid #e0e0e0',
            color: '#0a0a0a',
            borderRadius: '8px',
            padding: '7px 12px',
            fontSize: '0.78rem',
            fontWeight: 600,
            cursor: isRefreshing ? 'wait' : 'pointer',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#00c2cb';
            e.currentTarget.style.color = '#00878e';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = '#e0e0e0';
            e.currentTarget.style.color = '#0a0a0a';
          }}
          title="Synchronize All Ledgers"
        >
          <RefreshCw size={13} className={isRefreshing ? 'animate-spin' : ''} color="#00878e" />
          <span>Sync</span>
        </button>
      </div>

      {/* Right: API status pill, Notification bell, Admin Profile Chip */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        {/* Environment live status pill */}
        <div
          className="api-status-pill"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '5px 12px',
            borderRadius: '9999px',
            background: 'rgba(0, 201, 110, 0.1)',
            border: '1px solid rgba(0, 201, 110, 0.3)',
            fontSize: '0.72rem',
            fontFamily: "'Outfit', sans-serif",
            color: '#00934f'
          }}
        >
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: '#00c96e',
              boxShadow: '0 0 6px #00c96e'
            }}
          />
          <span style={{ fontWeight: 800 }}>API LIVE</span>
          <span style={{ color: '#6e6e6e', fontSize: '0.68rem' }}>:5000</span>
        </div>

        {/* Notification Bell with Outside-Click Safe Menu */}
        <div ref={notifRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            style={{
              background: showNotifications ? 'rgba(0, 194, 203, 0.1)' : '#f5f5f5',
              border: '1px solid',
              borderColor: showNotifications ? '#00c2cb' : '#e0e0e0',
              width: '38px',
              height: '38px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0a0a0a',
              cursor: 'pointer',
              position: 'relative',
              transition: 'all 0.15s ease'
            }}
            title="System Telemetry & Notifications"
          >
            <Bell size={16} color={showNotifications ? '#00878e' : '#0a0a0a'} />
            <span
              style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: '#ff3b5c',
                boxShadow: '0 0 4px #ff3b5c'
              }}
            />
          </button>

          {/* Notifications Drawer */}
          {showNotifications && (
            <div
              className="glass-dropdown animate-fade-in"
              style={{
                position: 'absolute',
                top: '48px',
                right: 0,
                width: '330px',
                borderRadius: '12px',
                padding: '16px',
                zIndex: 80,
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.14), 0 0 0 1px #e0e0e0'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={14} color="#00c2cb" />
                  <span style={{ fontSize: '0.85rem', color: '#0a0a0a', fontWeight: 800 }}>
                    KLUB Telemetry Feed
                  </span>
                </div>
                <button
                  onClick={() => setShowNotifications(false)}
                  style={{ background: 'transparent', border: 'none', color: '#6e6e6e', cursor: 'pointer', padding: '2px' }}
                >
                  <X size={14} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    style={{
                      padding: '10px 12px',
                      background: '#f5f5f5',
                      border: '1px solid #e0e0e0',
                      borderRadius: '8px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0a0a0a' }}>{n.title}</span>
                      <span style={{ fontSize: '0.68rem', color: '#00878e', fontWeight: 600 }}>{n.time}</span>
                    </div>
                    <p style={{ fontSize: '0.72rem', color: '#6e6e6e', margin: 0, lineHeight: 1.4 }}>{n.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Director Profile Badge */}
        <div
          className="admin-profile-chip"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '4px 12px 4px 6px',
            background: '#f5f5f5',
            border: '1px solid #e0e0e0',
            borderRadius: '9999px'
          }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: '#0a0a0a',
              border: '1.5px solid #00c2cb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#00c2cb',
              fontFamily: "'Cinzel', serif",
              fontSize: '0.75rem',
              fontWeight: 900
            }}
          >
            K
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0a0a0a' }}>
              {user?.name || 'KLUB Admin'}
            </span>
            <span style={{ fontSize: '0.68rem', color: '#6e6e6e' }}>
              {user?.email || 'admin@klubatelier.com'}
            </span>
          </div>
          <span
            style={{
              fontSize: '0.625rem',
              fontFamily: "'Outfit', sans-serif",
              fontWeight: 800,
              letterSpacing: '0.06em',
              padding: '2px 8px',
              borderRadius: '9999px',
              background: 'rgba(0, 194, 203, 0.12)',
              border: '1px solid rgba(0, 194, 203, 0.35)',
              color: '#00878e',
              textTransform: 'uppercase',
              marginLeft: '2px'
            }}
          >
            {user?.role || 'DIRECTOR'}
          </span>
        </div>
      </div>
    </header>
  );
};
