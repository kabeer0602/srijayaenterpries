import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { api, formatCurrency, formatDate } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  Users,
  Search,
  Crown,
  Shield,
  Trash2,
  ExternalLink,
  MapPin,
  ShoppingBag,
  Phone,
  Mail,
  X,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';

export const Customers = () => {
  const { success, error } = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Selected Customer Drawer
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [updatingRole, setUpdatingRole] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (searchQuery) params.search = searchQuery;
      if (roleFilter) params.role = roleFilter;
      const res = await api.getCustomers(params);
      setCustomers(res.data || []);
    } catch (err) {
      error('Failed to load clientele dossier: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [roleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCustomers();
  };

  const handleOpenCustomer = async (id) => {
    try {
      const res = await api.getCustomerById(id);
      setSelectedCustomer(res.data);
      setIsDrawerOpen(true);
    } catch (err) {
      error('Failed to open client dossier: ' + err.message);
    }
  };

  const handleRoleChange = async (newRole) => {
    if (!selectedCustomer) return;
    setUpdatingRole(true);
    try {
      await api.updateCustomerRole(selectedCustomer.id, newRole);
      success(`Client privilege updated to "${newRole.toUpperCase()}".`);
      const updated = await api.getCustomerById(selectedCustomer.id);
      setSelectedCustomer(updated.data);
      fetchCustomers();
    } catch (err) {
      error('Failed to update tier: ' + err.message);
    } finally {
      setUpdatingRole(false);
    }
  };

  const handleDeleteCustomer = async (id, name) => {
    if (!window.confirm(`Permanently remove dossier for client "${name}"? This action is irreversible.`)) {
      return;
    }
    try {
      await api.deleteCustomer(id);
      success(`Client dossier for "${name}" eradicated.`);
      if (selectedCustomer?.id === id) {
        setIsDrawerOpen(false);
      }
      fetchCustomers();
    } catch (err) {
      error('Failed to delete customer: ' + err.message);
    }
  };

  return (
    <div style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }} className="animate-fade-in">
      {/* Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '26px'
        }}
      >
        <div>
          <span style={{ fontSize: '0.72rem', color: '#00878e', fontFamily: "'Outfit', sans-serif", letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700 }}>
            Private Clientele & VIP Dossier
          </span>
          <h1
            style={{
              fontFamily: "'Cinzel', serif",
              fontSize: '1.65rem',
              fontWeight: 800,
              color: '#0a0a0a',
              letterSpacing: '0.02em',
              marginTop: '2px'
            }}
          >
            Client Dossier & Relations Ledger
          </h1>
        </div>

        <button
          onClick={fetchCustomers}
          className="btn-secondary"
          style={{ padding: '8px 16px', fontSize: '0.8rem' }}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Sync Clientele</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="glass-card"
        style={{
          padding: '16px 20px',
          marginBottom: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '14px',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#FFFFFF',
          border: '1px solid #E0E0E0'
        }}
      >
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px', flex: 1, minWidth: '320px' }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: '380px' }}>
            <input
              type="text"
              placeholder="Search by client name, email, or phone..."
              className="input-atelier"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '36px', fontSize: '0.8rem' }}
            />
            <Search
              size={15}
              color="#6e6e6e"
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
            />
          </div>
          <button type="submit" className="btn-secondary" style={{ padding: '6px 14px', fontSize: '0.78rem' }}>
            Search
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.75rem', color: '#6e6e6e', fontWeight: 600 }}>Tier Filter:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="input-atelier"
            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.78rem', cursor: 'pointer' }}
          >
            <option value="">All Tiers</option>
            <option value="vip">VIP Patronage</option>
            <option value="customer">Atelier Customer</option>
            <option value="admin">Atelier Director / Admin</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <div className="glass-card" style={{ overflow: 'hidden', border: '1px solid #E0E0E0' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="table-atelier">
            <thead>
              <tr>
                <th>Client Name & Identity</th>
                <th>Contact Dossier</th>
                <th>Privilege Tier</th>
                <th>Total Orders</th>
                <th>Lifetime Value (LTV)</th>
                <th>Member Since</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#6e6e6e' }}>
                    Accessing confidential clientele vault...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#6e6e6e' }}>
                    No clientele profiles found.
                  </td>
                </tr>
              ) : (
                customers.map((c) => {
                  const role = (c.role || 'customer').toLowerCase();
                  return (
                    <tr key={c.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '50%',
                              background: role === 'vip' ? 'rgba(0, 194, 203, 0.12)' : '#F5F5F5',
                              border: role === 'vip' ? '1px solid rgba(0, 194, 203, 0.4)' : '1px solid #E0E0E0',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: role === 'vip' ? '#00878e' : '#6e6e6e',
                              fontFamily: "'Cinzel', serif",
                              fontWeight: 800,
                              fontSize: '0.85rem'
                            }}
                          >
                            {c.name ? c.name.charAt(0).toUpperCase() : 'C'}
                          </div>
                          <div>
                            <span style={{ fontWeight: 600, color: '#0a0a0a', fontSize: '0.88rem', display: 'block' }}>
                              {c.name || 'Anonymous Client'}
                            </span>
                            <span style={{ fontSize: '0.7rem', color: '#6e6e6e' }}>
                              ID #{c.id}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '0.82rem', color: '#0a0a0a', fontWeight: 500 }}>{c.email}</span>
                          <span style={{ fontSize: '0.72rem', color: '#6e6e6e' }}>{c.phone || 'Phone Unregistered'}</span>
                        </div>
                      </td>

                      <td>
                        {role === 'vip' ? (
                          <span className="badge-cyan">
                            <Crown size={12} /> VIP PATRON
                          </span>
                        ) : role === 'admin' ? (
                          <span className="badge-success">
                            <Shield size={12} /> DIRECTOR
                          </span>
                        ) : (
                          <span className="badge-subtle">
                            CUSTOMER
                          </span>
                        )}
                      </td>

                      <td>
                        <span style={{ fontFamily: "'Playfair Display', serif", fontSize: '1rem', fontWeight: 700, color: '#0a0a0a' }}>
                          {c.total_orders || 0}
                        </span>
                      </td>

                      <td>
                        <span style={{ fontWeight: 700, color: '#0a0a0a', fontSize: '0.9rem' }}>
                          {formatCurrency(c.total_spent || 0)}
                        </span>
                      </td>

                      <td style={{ color: '#6e6e6e', fontSize: '0.8rem' }}>
                        {formatDate(c.created_at)}
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            onClick={() => handleOpenCustomer(c.id)}
                            className="btn-cyan-primary"
                            style={{ padding: '5px 12px', fontSize: '0.72rem' }}
                          >
                            <span>Dossier</span>
                            <ExternalLink size={12} />
                          </button>
                          {role !== 'admin' && (
                            <button
                              onClick={() => handleDeleteCustomer(c.id, c.name)}
                              className="btn-crimson"
                              style={{ padding: '5px 8px', fontSize: '0.72rem' }}
                              title="Delete Client Record"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Dossier Drawer */}
      {isDrawerOpen && selectedCustomer && createPortal(
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(10, 10, 10, 0.72)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            zIndex: 10000,
            display: 'flex',
            justifyContent: 'flex-end'
          }}
          onClick={() => setIsDrawerOpen(false)}
        >
          <div
            className="glass-dropdown animate-fade-in"
            style={{
              width: '640px',
              maxWidth: '94vw',
              height: '100vh',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              borderLeft: '1px solid #E0E0E0',
              background: '#FFFFFF',
              boxShadow: '-12px 0 40px rgba(0, 0, 0, 0.12)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div
              style={{
                padding: '22px 24px',
                borderBottom: '1px solid #E0E0E0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                position: 'sticky',
                top: 0,
                background: '#FFFFFF',
                zIndex: 10
              }}
            >
              <div>
                <span style={{ fontSize: '0.7rem', color: '#00878e', fontFamily: "'Outfit', sans-serif", letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700 }}>
                  Client Dossier #{selectedCustomer.id}
                </span>
                <h2 style={{ fontFamily: "'Cinzel', serif", fontSize: '1.25rem', color: '#0a0a0a', fontWeight: 800, margin: '2px 0 0' }}>
                  {selectedCustomer.name}
                </h2>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                style={{ background: 'transparent', border: 'none', color: '#6e6e6e', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Drawer Body */}
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '22px', background: '#F5F5F5' }}>
              {/* Profile Card & Tier Upgrade */}
              <div className="glass-card" style={{ padding: '20px', background: '#FFFFFF', border: '1px solid #E0E0E0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#6e6e6e', textTransform: 'uppercase', fontWeight: 600 }}>
                      Atelier Privilege Level
                    </div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#00878e', marginTop: '2px' }}>
                      {selectedCustomer.role?.toUpperCase()}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      disabled={updatingRole || selectedCustomer.role === 'customer'}
                      onClick={() => handleRoleChange('customer')}
                      className="btn-secondary"
                      style={{ padding: '5px 10px', fontSize: '0.72rem' }}
                    >
                      Customer
                    </button>
                    <button
                      disabled={updatingRole || selectedCustomer.role === 'vip'}
                      onClick={() => handleRoleChange('vip')}
                      className="btn-cyan-primary"
                      style={{ padding: '5px 12px', fontSize: '0.72rem' }}
                    >
                      <Crown size={12} />
                      <span>Promote to VIP</span>
                    </button>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.8rem', color: '#0a0a0a' }}>
                  <div>
                    <span style={{ color: '#6e6e6e', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>Email:</span>
                    <strong style={{ color: '#0a0a0a' }}>{selectedCustomer.email}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#6e6e6e', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>Phone:</span>
                    <strong style={{ color: '#0a0a0a' }}>{selectedCustomer.phone || '—'}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#6e6e6e', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>Total Spent (LTV):</span>
                    <strong style={{ color: '#0a0a0a', fontSize: '1rem' }}>
                      {formatCurrency(selectedCustomer.total_spent || 0)}
                    </strong>
                  </div>
                  <div>
                    <span style={{ color: '#6e6e6e', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>Orders Completed:</span>
                    <strong style={{ color: '#0a0a0a', fontSize: '1rem' }}>
                      {selectedCustomer.total_orders || 0} Orders
                    </strong>
                  </div>
                </div>
              </div>

              {/* Address Book */}
              <div className="glass-card" style={{ padding: '20px', background: '#FFFFFF', border: '1px solid #E0E0E0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <MapPin size={16} color="#00878e" />
                  <span style={{ fontFamily: "'Cinzel', serif", fontSize: '0.78rem', color: '#0a0a0a', fontWeight: 700, textTransform: 'uppercase' }}>
                    Registered Delivery Consignments
                  </span>
                </div>

                {selectedCustomer.addresses?.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {selectedCustomer.addresses.map((addr, idx) => (
                      <div
                        key={addr.id || idx}
                        style={{
                          padding: '12px',
                          background: '#F5F5F5',
                          border: '1px solid #E0E0E0',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          lineHeight: 1.5,
                          color: '#0a0a0a'
                        }}
                      >
                        <div style={{ fontWeight: 700, color: '#0a0a0a' }}>
                          {addr.full_name || selectedCustomer.name}
                        </div>
                        <div>{addr.address_line1}</div>
                        {addr.address_line2 && <div>{addr.address_line2}</div>}
                        <div>{[addr.city, addr.state, addr.postal_code, addr.country].filter(Boolean).join(', ')}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: '0.75rem', color: '#6e6e6e', textAlign: 'center', padding: '12px' }}>
                    No standalone addresses on file. Delivery info is linked to completed orders.
                  </div>
                )}
              </div>

              {/* Order History */}
              <div className="glass-card" style={{ padding: '20px', background: '#FFFFFF', border: '1px solid #E0E0E0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <ShoppingBag size={16} color="#00878e" />
                  <span style={{ fontFamily: "'Cinzel', serif", fontSize: '0.78rem', color: '#0a0a0a', fontWeight: 700, textTransform: 'uppercase' }}>
                    Acquisition History ({selectedCustomer.orders?.length || 0})
                  </span>
                </div>

                {selectedCustomer.orders?.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {selectedCustomer.orders.map((ord) => (
                      <div
                        key={ord.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '10px 12px',
                          background: '#F5F5F5',
                          border: '1px solid #E0E0E0',
                          borderRadius: '6px',
                          fontSize: '0.8rem'
                        }}
                      >
                        <div>
                          <span style={{ fontFamily: 'monospace', color: '#00878e', fontWeight: 700 }}>
                            {ord.order_number || `KLB-${ord.id}`}
                          </span>
                          <span style={{ color: '#6e6e6e', marginLeft: '10px', fontSize: '0.72rem' }}>
                            {formatDate(ord.created_at)}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontWeight: 700, color: '#0a0a0a' }}>
                            {formatCurrency(ord.total_amount)}
                          </span>
                          <span className="badge-subtle" style={{ fontSize: '0.65rem' }}>
                            {ord.order_status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: '0.75rem', color: '#6e6e6e', textAlign: 'center', padding: '12px' }}>
                    No acquisitions made yet by this client.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
