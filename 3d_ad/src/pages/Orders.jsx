import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { api, formatCurrency, formatDate } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  ShoppingBag,
  Truck,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  ExternalLink,
  Search,
  RefreshCw,
  Plus,
  Send,
  CreditCard,
  UserCheck
} from 'lucide-react';

const STATUS_TABS = ['all', 'processing', 'packed', 'shipped', 'delivered', 'cancelled'];

export const Orders = ({ selectedOrderId, clearSelectedOrder }) => {
  const { success, error } = useToast();
  const [orders, setOrders] = useState([]);
  const [currentTab, setCurrentTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Drawer state
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [statusUpdate, setStatusUpdate] = useState({ orderStatus: '', paymentStatus: '' });
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // New Tracking Checkpoint Form
  const [trackingForm, setTrackingForm] = useState({
    status: 'In Transit',
    location: 'Mumbai Air Cargo Terminal',
    description: 'Customs cleared. Departed facility for luxury white-glove dispatch.'
  });
  const [submittingCheckpoint, setSubmittingCheckpoint] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (currentTab !== 'all') {
        params.status = currentTab;
      }
      const res = await api.getOrders(params);
      setOrders(res.data || []);
    } catch (err) {
      error('Failed to load atelier orders: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [currentTab]);

  useEffect(() => {
    if (selectedOrderId) {
      handleOpenOrderDetails(selectedOrderId);
      clearSelectedOrder?.();
    }
  }, [selectedOrderId]);

  const handleOpenOrderDetails = async (orderId) => {
    try {
      const res = await api.getOrderById(orderId);
      const data = res.data;
      setSelectedOrder(data);
      setStatusUpdate({
        orderStatus: data.order_status || 'processing',
        paymentStatus: data.payment_status || 'pending'
      });
      setIsDrawerOpen(true);
    } catch (err) {
      error('Failed to load order dossier: ' + err.message);
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder) return;
    setUpdatingStatus(true);
    try {
      await api.updateOrderStatus(selectedOrder.id, statusUpdate);
      success(`Order status updated to "${statusUpdate.orderStatus}".`);
      const updated = await api.getOrderById(selectedOrder.id);
      setSelectedOrder(updated.data);
      fetchOrders();
    } catch (err) {
      error('Failed to update status: ' + err.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePushCheckpoint = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSubmittingCheckpoint(true);
    try {
      const orderRef = selectedOrder.order_number || `KLB-${selectedOrder.id.toString().padStart(6, '0')}`;
      await api.addTrackingCheckpoint({
        orderId: orderRef,
        status: trackingForm.status,
        location: trackingForm.location,
        description: trackingForm.description
      });
      success('DHL Tracking checkpoint broadcasted to client.');
      const updated = await api.getOrderById(selectedOrder.id);
      setSelectedOrder(updated.data);
      setTrackingForm({
        status: 'In Transit',
        location: 'New Delhi Distribution Hub',
        description: 'Dispatched for priority courier delivery.'
      });
    } catch (err) {
      error('Failed to push tracking checkpoint: ' + err.message);
    } finally {
      setSubmittingCheckpoint(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    const q = searchQuery.toLowerCase();
    const orderNum = (o.order_number || `KLB-${o.id}`).toLowerCase();
    const name = (o.user_name || o.shipping_name || '').toLowerCase();
    const email = (o.user_email || '').toLowerCase();
    return orderNum.includes(q) || name.includes(q) || email.includes(q);
  });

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
          <span style={{ fontSize: '0.72rem', color: '#00878e', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 800 }}>
            KLUB Logistics & Acquisitions
          </span>
          <h1
            style={{
              fontSize: '1.75rem',
              fontWeight: 900,
              color: '#0a0a0a',
              letterSpacing: '-0.02em',
              marginTop: '2px'
            }}
          >
            Order Dispatch & Fulfillment Pipeline
          </h1>
        </div>

        <button
          onClick={fetchOrders}
          className="btn-secondary"
          style={{ padding: '8px 16px', fontSize: '0.8rem' }}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Sync Orders</span>
        </button>
      </div>

      {/* Tabs & Search Bar */}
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
          background: '#ffffff',
          border: '1px solid #e0e0e0'
        }}
      >
        {/* Status Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setCurrentTab(tab)}
              style={{
                padding: '6px 14px',
                borderRadius: '9999px',
                background: currentTab === tab ? 'rgba(0, 194, 203, 0.12)' : '#f5f5f5',
                color: currentTab === tab ? '#00878e' : '#6e6e6e',
                fontFamily: "'Outfit', sans-serif",
                fontSize: '0.72rem',
                fontWeight: 800,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                border: currentTab === tab ? '1.5px solid #00c2cb' : '1px solid #e0e0e0',
                transition: 'all 0.15s ease'
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={{ position: 'relative', width: '280px' }}>
          <input
            type="text"
            placeholder="Search by order #, client, email..."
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
      </div>

      {/* Orders Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="table-atelier">
            <thead>
              <tr>
                <th>Order Reference</th>
                <th>Client Name</th>
                <th>Placement Date</th>
                <th>Total Value</th>
                <th>Payment State</th>
                <th>Fulfillment Stage</th>
                <th style={{ textAlign: 'right' }}>Dossier</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#6e6e6e' }}>
                    Accessing dispatch ledgers...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#6e6e6e' }}>
                    No orders found in this category.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => {
                  const status = (ord.order_status || 'processing').toLowerCase();
                  const payment = (ord.payment_status || 'pending').toLowerCase();
                  const orderRef = ord.order_number || `KLB-${ord.id.toString().padStart(6, '0')}`;

                  return (
                    <tr key={ord.id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: 800, color: '#00878e' }}>
                        {orderRef}
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 700, color: '#0a0a0a', fontSize: '0.88rem' }}>
                            {ord.user_name || ord.shipping_name || 'VIP Client'}
                          </span>
                          <span style={{ fontSize: '0.72rem', color: '#6e6e6e' }}>
                            {ord.user_email || 'Direct Checkout'}
                          </span>
                        </div>
                      </td>

                      <td style={{ color: '#6e6e6e' }}>
                        {formatDate(ord.created_at)}
                      </td>

                      <td>
                        <span style={{ fontWeight: 800, color: '#0a0a0a', fontSize: '0.9rem' }}>
                          {formatCurrency(ord.total_amount || ord.grand_total)}
                        </span>
                      </td>

                      <td>
                        <span
                          className={
                            payment === 'paid'
                              ? 'badge-emerald'
                              : payment === 'failed'
                              ? 'badge-crimson'
                              : 'badge-subtle'
                          }
                        >
                          {payment}
                        </span>
                      </td>

                      <td>
                        <span
                          className={
                            status === 'delivered'
                              ? 'badge-emerald'
                              : status === 'shipped'
                              ? 'badge-cyan'
                              : status === 'cancelled'
                              ? 'badge-crimson'
                              : 'badge-subtle'
                          }
                        >
                          {status}
                        </span>
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={() => handleOpenOrderDetails(ord.id)}
                          className="btn-cyan-primary"
                          style={{ padding: '5px 12px', fontSize: '0.72rem' }}
                        >
                          <span>Inspect Order</span>
                          <ExternalLink size={12} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Drawer */}
      {isDrawerOpen && selectedOrder && createPortal(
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
              width: '680px',
              maxWidth: '94vw',
              height: '100vh',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              borderLeft: '1px solid #e0e0e0',
              background: '#ffffff',
              boxShadow: '-12px 0 40px rgba(0, 0, 0, 0.12)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div
              style={{
                padding: '22px 24px',
                borderBottom: '1px solid #e0e0e0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                position: 'sticky',
                top: 0,
                background: '#ffffff',
                zIndex: 10
              }}
            >
              <div>
                <span style={{ fontSize: '0.7rem', color: '#00878e', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 800 }}>
                  Fulfillment Ledger
                </span>
                <h2 style={{ fontFamily: 'monospace', fontSize: '1.25rem', color: '#0a0a0a', fontWeight: 800, margin: '2px 0 0' }}>
                  {selectedOrder.order_number || `KLB-${selectedOrder.id.toString().padStart(6, '0')}`}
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
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px', background: '#ffffff' }}>
              {/* Dispatch Action Panel */}
              <div
                className="glass-card"
                style={{
                  padding: '18px 20px',
                  border: '1px solid rgba(0, 194, 203, 0.3)',
                  background: 'rgba(0, 194, 203, 0.05)'
                }}
              >
                <div style={{ fontSize: '0.78rem', color: '#00878e', fontWeight: 800, marginBottom: '12px', textTransform: 'uppercase' }}>
                  Live Fulfillment & Status Override
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '12px', alignItems: 'center' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700 }}>
                      Order Status
                    </label>
                    <select
                      className="input-atelier"
                      value={statusUpdate.orderStatus}
                      onChange={(e) => setStatusUpdate({ ...statusUpdate, orderStatus: e.target.value })}
                    >
                      <option value="processing">Processing</option>
                      <option value="packed">Packed & Sealed</option>
                      <option value="shipped">Shipped (DHL Express)</option>
                      <option value="delivered">Delivered to Client</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700 }}>
                      Payment Status
                    </label>
                    <select
                      className="input-atelier"
                      value={statusUpdate.paymentStatus}
                      onChange={(e) => setStatusUpdate({ ...statusUpdate, paymentStatus: e.target.value })}
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid & Settled</option>
                      <option value="failed">Failed / Reversed</option>
                    </select>
                  </div>

                  <button
                    disabled={updatingStatus}
                    onClick={handleUpdateStatus}
                    className="btn-cyan-primary"
                    style={{ alignSelf: 'end', height: '36px' }}
                  >
                    {updatingStatus ? 'Updating...' : 'Commit Status'}
                  </button>
                </div>
              </div>

              {/* Client Destination & Shipping Address */}
              <div className="glass-card" style={{ padding: '18px 20px', background: '#ffffff', border: '1px solid #e0e0e0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <MapPin size={16} color="#00c2cb" />
                  <span style={{ fontSize: '0.78rem', color: '#0a0a0a', fontWeight: 800, textTransform: 'uppercase' }}>
                    Client Consignment & Address Book
                  </span>
                </div>

                <div style={{ fontSize: '0.85rem', lineHeight: 1.6, color: '#0a0a0a' }}>
                  <div style={{ fontWeight: 800 }}>
                    {selectedOrder.shipping_name || selectedOrder.user_name || 'Client Name'}
                  </div>
                  <div>{selectedOrder.shipping_address_line1 || selectedOrder.address_line1 || 'Atelier Residence'}</div>
                  {selectedOrder.shipping_address_line2 && <div>{selectedOrder.shipping_address_line2}</div>}
                  <div>
                    {[
                      selectedOrder.shipping_city || selectedOrder.city,
                      selectedOrder.shipping_state || selectedOrder.state,
                      selectedOrder.shipping_postal_code || selectedOrder.postal_code,
                      selectedOrder.shipping_country || selectedOrder.country || 'India'
                    ].filter(Boolean).join(', ')}
                  </div>
                  <div style={{ marginTop: '6px', color: '#00878e', fontSize: '0.78rem', fontWeight: 700 }}>
                    Phone: {selectedOrder.shipping_phone || selectedOrder.user_phone || '+91 Confidential'}
                  </div>
                </div>
              </div>

              {/* Itemized Garments Table */}
              <div className="glass-card" style={{ padding: '18px 20px', background: '#ffffff', border: '1px solid #e0e0e0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <ShoppingBag size={16} color="#00c2cb" />
                  <span style={{ fontSize: '0.78rem', color: '#0a0a0a', fontWeight: 800, textTransform: 'uppercase' }}>
                    Itemized Atelier Manifest ({selectedOrder.items?.length || 0} Garments)
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {selectedOrder.items?.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        padding: '10px 0',
                        borderBottom: idx < selectedOrder.items.length - 1 ? '1px solid #f5f5f5' : 'none'
                      }}
                    >
                      <div
                        style={{
                          width: '46px',
                          height: '56px',
                          borderRadius: '4px',
                          overflow: 'hidden',
                          background: '#f5f5f5',
                          border: '1px solid #e0e0e0',
                          flexShrink: 0
                        }}
                      >
                        <img
                          src={item.thumbnail_url || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80'}
                          alt={item.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>

                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, color: '#0a0a0a', fontSize: '0.85rem' }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#6e6e6e', marginTop: '2px' }}>
                          Size: <strong style={{ color: '#00878e' }}>{item.size || 'M'}</strong> | Color: {item.color || 'Obsidian'} | Qty: {item.quantity}
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 800, color: '#0a0a0a', fontSize: '0.88rem' }}>
                          {formatCurrency(item.subtotal || item.price * item.quantity)}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: '#6e6e6e' }}>
                          {formatCurrency(item.price)} each
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Financial Ledger Breakdown */}
                <div
                  style={{
                    marginTop: '16px',
                    paddingTop: '14px',
                    borderTop: '1px solid #e0e0e0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    fontSize: '0.82rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6e6e6e' }}>
                    <span>Garments Subtotal:</span>
                    <span style={{ color: '#0a0a0a', fontWeight: 700 }}>{formatCurrency(selectedOrder.subtotal || selectedOrder.total_amount)}</span>
                  </div>

                  {selectedOrder.discount_amount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#ff3b5c' }}>
                      <span>Promotional Privilege ({selectedOrder.coupon_code || 'VIP'}):</span>
                      <span style={{ fontWeight: 700 }}>-{formatCurrency(selectedOrder.discount_amount)}</span>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6e6e6e' }}>
                    <span>Courier & Shipping:</span>
                    <span style={{ color: '#00934f', fontWeight: 800 }}>COMPLIMENTARY</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginTop: '8px',
                      paddingTop: '8px',
                      borderTop: '1px solid #0a0a0a',
                      fontSize: '1.2rem',
                      fontWeight: 900,
                      color: '#0a0a0a'
                    }}
                  >
                    <span>Grand Ledger Total:</span>
                    <span style={{ color: '#00878e' }}>{formatCurrency(selectedOrder.total_amount || selectedOrder.grand_total)}</span>
                  </div>
                </div>
              </div>

              {/* DHL Tracking Checkpoint & Dispatch Timeline */}
              <div className="glass-card" style={{ padding: '18px 20px', background: '#ffffff', border: '1px solid #e0e0e0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <Truck size={16} color="#00c2cb" />
                  <span style={{ fontSize: '0.78rem', color: '#0a0a0a', fontWeight: 800, textTransform: 'uppercase' }}>
                    DHL Express Tracking Checkpoints
                  </span>
                </div>

                {/* Form to Push New Checkpoint */}
                <form onSubmit={handlePushCheckpoint} style={{ marginBottom: '18px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700 }}>
                        Checkpoint Status
                      </label>
                      <input
                        type="text"
                        required
                        className="input-atelier"
                        value={trackingForm.status}
                        onChange={(e) => setTrackingForm({ ...trackingForm, status: e.target.value })}
                        placeholder="In Transit / Out for Delivery"
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700 }}>
                        Location Hub
                      </label>
                      <input
                        type="text"
                        required
                        className="input-atelier"
                        value={trackingForm.location}
                        onChange={(e) => setTrackingForm({ ...trackingForm, location: e.target.value })}
                        placeholder="Mumbai Gateway Hub"
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '10px' }}>
                    <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700 }}>
                      Telemetry Description
                    </label>
                    <input
                      type="text"
                      required
                      className="input-atelier"
                      value={trackingForm.description}
                      onChange={(e) => setTrackingForm({ ...trackingForm, description: e.target.value })}
                      placeholder="Customs clearance completed; assigned to courier..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingCheckpoint}
                    className="btn-secondary"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <Send size={14} color="#00878e" />
                    <span>{submittingCheckpoint ? 'Broadcasting...' : 'Broadcast Tracking Checkpoint'}</span>
                  </button>
                </form>

                {/* Checkpoint Timeline */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {selectedOrder.tracking?.length > 0 ? (
                    selectedOrder.tracking.map((chk, i) => (
                      <div
                        key={chk.id || i}
                        style={{
                          padding: '10px 12px',
                          background: '#f5f5f5',
                          borderLeft: '3.5px solid #00c2cb',
                          borderRadius: '0 6px 6px 0',
                          borderTop: '1px solid #e0e0e0',
                          borderRight: '1px solid #e0e0e0',
                          borderBottom: '1px solid #e0e0e0'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 800, color: '#0a0a0a', fontSize: '0.8rem' }}>
                            {chk.status} • {chk.location}
                          </span>
                          <span style={{ fontSize: '0.68rem', color: '#6e6e6e' }}>
                            {formatDate(chk.timestamp || chk.created_at)}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.74rem', color: '#6e6e6e', margin: '4px 0 0' }}>
                          {chk.description}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div style={{ fontSize: '0.75rem', color: '#6e6e6e', textAlign: 'center', padding: '12px' }}>
                      No live courier checkpoints published yet. Push a checkpoint above to notify client.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
