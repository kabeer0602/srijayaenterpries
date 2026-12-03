import React, { useState } from 'react';
import {
  LayoutDashboard,
  Shirt,
  Boxes,
  ShoppingBag,
  Users,
  TicketPercent,
  FolderTree,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sparkles,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Executive Analytics', icon: LayoutDashboard },
  { id: 'products', label: 'Catalog & Garments', icon: Shirt },
  { id: 'inventory', label: 'Inventory & Stock', icon: Boxes },
  { id: 'orders', label: 'Orders & Fulfillment', icon: ShoppingBag },
  { id: 'customers', label: 'Client Dossiers', icon: Users },
  { id: 'coupons', label: 'Atelier Coupons', icon: TicketPercent },
  { id: 'categories', label: 'Collections / Categories', icon: FolderTree },
];

export const Sidebar = ({
  currentTab,
  setTab,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen
}) => {
  const { logout, user } = useAuth();
  const [hoveredItemId, setHoveredItemId] = useState(null);

  const handleNavClick = (id) => {
    setTab(id);
    if (setMobileOpen) {
      setMobileOpen(false);
    }
  };

  const handleToggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem('klub_sidebar_collapsed', String(next));
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen && setMobileOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(10, 10, 10, 0.6)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            zIndex: 90,
            transition: 'opacity 0.2s ease'
          }}
        />
      )}

      <aside
        className={`klub-sidebar ${mobileOpen ? 'mobile-open' : ''}`}
        style={{
          width: collapsed ? '80px' : '280px',
          minWidth: collapsed ? '80px' : '280px',
          height: '100vh',
          position: 'sticky',
          top: 0,
          background: '#1a1a1a', // Official Charcoal
          borderRight: '1px solid #282828',
          display: 'flex',
          flexDirection: 'column',
          transition: 'width 0.22s cubic-bezier(0.16, 1, 0.3, 1), min-width 0.22s cubic-bezier(0.16, 1, 0.3, 1), transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          zIndex: 95,
          userSelect: 'none',
          boxShadow: '3px 0 16px rgba(0, 0, 0, 0.2)'
        }}
      >
        {/* Brand Header */}
        <div
          style={{
            padding: collapsed ? '20px 14px' : '20px 18px',
            borderBottom: '1px solid #282828',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            gap: '12px'
          }}
        >
          <div
            onClick={() => handleNavClick('dashboard')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              overflow: 'hidden',
              cursor: 'pointer'
            }}
          >
            {/* Signature Logo Dot Monogram */}
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                background: '#0a0a0a',
                border: '1.5px solid #00c2cb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontFamily: "'Cinzel', serif",
                fontWeight: 900,
                fontSize: '1.05rem',
                boxShadow: '0 0 14px rgba(0, 194, 203, 0.28)',
                flexShrink: 0,
                position: 'relative'
              }}
            >
              K
              <span
                style={{
                  display: 'inline-block',
                  width: '5px',
                  height: '5px',
                  borderRadius: '50%',
                  background: '#00c2cb',
                  boxShadow: '0 0 6px #00c2cb',
                  position: 'absolute',
                  top: '9px',
                  right: '8px'
                }}
              />
            </div>

            {!collapsed && (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span
                    style={{
                      fontFamily: "'Cinzel', serif",
                      fontSize: '1.15rem',
                      fontWeight: 900,
                      letterSpacing: '0.08em',
                      color: '#ffffff',
                      lineHeight: 1.1
                    }}
                  >
                    KLUB
                  </span>
                  <span
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: '#00c2cb',
                      boxShadow: '0 0 8px #00c2cb'
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: '0.65rem',
                    fontFamily: "'Outfit', sans-serif",
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: '#00c2cb',
                    fontWeight: 700
                  }}
                >
                  Atelier ERP Portal
                </span>
              </div>
            )}
          </div>

          {/* Desktop Collapse Button / Mobile Close Button */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {/* Mobile close trigger */}
            {mobileOpen && (
              <button
                onClick={() => setMobileOpen(false)}
                className="mobile-close-btn"
                style={{
                  background: '#282828',
                  border: '1px solid #383838',
                  color: '#ffffff',
                  width: '28px',
                  height: '28px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={15} />
              </button>
            )}

            {/* Desktop Collapse Toggle */}
            <button
              onClick={handleToggleCollapse}
              className="desktop-collapse-btn"
              style={{
                background: '#242424',
                border: '1px solid #333333',
                color: '#b0b0b0',
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
          </div>
        </div>

        {/* Navigation Item List */}
        <nav
          style={{
            flex: 1,
            padding: collapsed ? '16px 8px' : '16px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '5px',
            overflowY: 'auto'
          }}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            const isHovered = hoveredItemId === item.id;

            return (
              <div
                key={item.id}
                style={{ position: 'relative' }}
                onMouseEnter={() => setHoveredItemId(item.id)}
                onMouseLeave={() => setHoveredItemId(null)}
              >
                <button
                  onClick={() => handleNavClick(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: collapsed ? '11px 0' : '11px 14px',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    width: '100%',
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: isActive ? 'rgba(0, 194, 203, 0.4)' : isHovered ? '#303030' : 'transparent',
                    background: isActive
                      ? 'rgba(0, 194, 203, 0.14)'
                      : isHovered
                      ? '#222222'
                      : 'transparent',
                    color: isActive ? '#00c2cb' : isHovered ? '#ffffff' : '#a0a0a0',
                    cursor: 'pointer',
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: '0.84rem',
                    fontWeight: isActive ? 700 : 500,
                    position: 'relative',
                    transition: 'all 0.15s ease',
                    textAlign: 'left'
                  }}
                >
                  {/* Electric Cyan Active Indicator Needle */}
                  {isActive && (
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: '6px',
                        bottom: '6px',
                        width: '3.5px',
                        borderRadius: '0 4px 4px 0',
                        background: '#00c2cb',
                        boxShadow: '0 0 10px #00c2cb'
                      }}
                    />
                  )}

                  <Icon
                    size={18}
                    color={isActive ? '#00c2cb' : isHovered ? '#ffffff' : '#8a8a8a'}
                    style={{ flexShrink: 0, transition: 'color 0.15s ease' }}
                  />

                  {!collapsed && (
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.label}
                    </span>
                  )}
                </button>

                {/* Sleek Floating Tooltip When Sidebar is Collapsed */}
                {collapsed && isHovered && (
                  <div
                    className="animate-fade-in"
                    style={{
                      position: 'absolute',
                      left: '84px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: '#0a0a0a',
                      border: '1px solid rgba(0, 194, 203, 0.45)',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4), 0 0 12px rgba(0, 194, 203, 0.18)',
                      borderRadius: '6px',
                      padding: '6px 12px',
                      color: '#ffffff',
                      fontSize: '0.75rem',
                      fontFamily: "'Outfit', sans-serif",
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      pointerEvents: 'none',
                      zIndex: 110,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#00c2cb' }} />
                    <span>{item.label}</span>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom User Profile & Session Controls */}
        <div
          style={{
            padding: collapsed ? '14px 8px' : '14px 16px',
            borderTop: '1px solid #282828',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}
        >
          {!collapsed && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: '#0a0a0a',
                border: '1px solid #2c2c2c',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              <Sparkles size={16} color="#00c2cb" />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.72rem', color: '#00c2cb', fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                  KLUB ATELIER ERP
                </span>
                <span style={{ fontSize: '0.68rem', color: '#888888' }}>
                  v1.2.0 • Live MySQL Sync
                </span>
              </div>
            </div>
          )}

          <button
            onClick={logout}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'flex-start',
              gap: '10px',
              width: '100%',
              padding: '9px 12px',
              borderRadius: '6px',
              border: '1px solid #2c2c2c',
              background: '#141414',
              color: '#a0a0a0',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontFamily: "'Outfit', sans-serif",
              fontWeight: 500,
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#ff3b5c';
              e.currentTarget.style.borderColor = 'rgba(255, 59, 92, 0.4)';
              e.currentTarget.style.background = 'rgba(255, 59, 92, 0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#a0a0a0';
              e.currentTarget.style.borderColor = '#2c2c2c';
              e.currentTarget.style.background = '#141414';
            }}
            title="Terminate Director Session"
          >
            <LogOut size={16} />
            {!collapsed && <span>Terminate Session</span>}
          </button>
        </div>
      </aside>
    </>
  );
};
