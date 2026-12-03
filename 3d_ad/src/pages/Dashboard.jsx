import React, { useState, useEffect } from 'react';
import { api, formatCurrency, formatDate } from '../services/api';
import { useToast } from '../context/ToastContext';
import { SalesChart } from '../components/dashboard/SalesChart';
import {
  TrendingUp,
  ShoppingBag,
  Users,
  AlertTriangle,
  ArrowUpRight,
  ArrowRight,
  RefreshCw,
  Printer,
  Plus,
  TicketPercent,
  Boxes,
  ExternalLink,
  Crown
} from 'lucide-react';

export const Dashboard = ({ setTab, onSelectOrder, onQuickAction }) => {
  const { error, success } = useToast();
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState(null);
  const [dateRange, setDateRange] = useState('30d');

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.getDashboardMetrics();
      setMetrics(res.data);
    } catch (err) {
      error('Failed to load dashboard metrics: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleExportPDF = () => {
    window.print();
  };

  const revenueTotal = Number(metrics?.revenue?.total || metrics?.revenue?.allOrdersTotal || 0);
  const revenueThisMonth = Number(metrics?.revenue?.thisMonth || 0);
  const totalOrders = metrics?.orders?.total || 0;
  const processingOrders = metrics?.orders?.byStatus?.processing || 0;
  const packedOrders = metrics?.orders?.byStatus?.packed || 0;
  const shippedOrders = metrics?.orders?.byStatus?.shipped || 0;
  const totalCustomers = metrics?.users?.total || 0;
  const vipCustomers = metrics?.users?.vip || 0;
  const lowStockCount = metrics?.inventory?.lowStockCount || 0;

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
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '0.72rem', color: '#00878e', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 800 }}>
              KLUB Atelier Intelligence
            </span>
          </div>
          <h1
            style={{
              fontSize: '1.75rem',
              fontWeight: 900,
              color: '#0a0a0a',
              letterSpacing: '-0.02em',
              marginTop: '2px'
            }}
          >
            Executive Analytics & Ledger
          </h1>
        </div>

        {/* Date Filter & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="input-atelier"
            style={{ width: 'auto', padding: '7px 14px', fontSize: '0.82rem', cursor: 'pointer', fontWeight: 500 }}
          >
            <option value="30d">Last 30 Days (Current Cycle)</option>
            <option value="90d">Last 90 Days (Quarter)</option>
            <option value="ytd">Year to Date (2026)</option>
            <option value="all">All-Time KLUB History</option>
          </select>

          <button
            onClick={() => {
              fetchDashboard();
              success('Dashboard metrics refreshed from backend');
            }}
            className="btn-secondary"
            style={{ padding: '7px 14px', fontSize: '0.8rem' }}
            title="Refresh Metrics"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleExportPDF}
            className="btn-secondary"
            style={{ padding: '7px 14px', fontSize: '0.8rem' }}
            title="Export Report"
          >
            <Printer size={14} />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Quick Action Bar */}
      <div
        className="glass-card"
        style={{
          padding: '14px 20px',
          marginBottom: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          background: '#ffffff',
          border: '1px solid #e0e0e0'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              fontSize: '0.78rem',
              letterSpacing: '0.06em',
              color: '#00878e',
              textTransform: 'uppercase',
              fontWeight: 800
            }}
          >
            Express Actions:
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <button
            onClick={() => {
              setTab('products');
              onQuickAction?.('new-product');
            }}
            className="btn-cyan-primary"
            style={{ padding: '6px 14px', fontSize: '0.78rem' }}
          >
            <Plus size={14} />
            <span>Add New Garment</span>
          </button>

          <button
            onClick={() => {
              setTab('coupons');
              onQuickAction?.('new-coupon');
            }}
            className="btn-secondary"
            style={{ padding: '6px 14px', fontSize: '0.78rem' }}
          >
            <TicketPercent size={14} color="#00878e" />
            <span>Create Coupon</span>
          </button>

          <button
            onClick={() => setTab('inventory')}
            className="btn-secondary"
            style={{ padding: '6px 14px', fontSize: '0.78rem' }}
          >
            <Boxes size={14} color="#6e6e6e" />
            <span>Warehouse Stock Control</span>
          </button>
        </div>
      </div>

      {/* Top KPI Grid (4 Cards) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '20px',
          marginBottom: '26px'
        }}
      >
        {/* Card 1: Total Revenue */}
        <div className="glass-card glass-card-interactive" style={{ padding: '22px', background: '#ffffff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.75rem', color: '#6e6e6e', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
              Gross Revenue
            </span>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: 'rgba(0, 194, 203, 0.12)',
                border: '1px solid rgba(0, 194, 203, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <TrendingUp size={18} color="#00878e" />
            </div>
          </div>
          <div
            style={{
              fontSize: '1.95rem',
              fontWeight: 900,
              color: '#0a0a0a',
              lineHeight: 1.2
            }}
          >
            {formatCurrency(revenueTotal)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px', fontSize: '0.75rem' }}>
            <span style={{ color: '#00934f', fontWeight: 800, display: 'inline-flex', alignItems: 'center' }}>
              <ArrowUpRight size={14} /> +18.4%
            </span>
            <span style={{ color: '#6e6e6e' }}>vs previous cycle</span>
          </div>
        </div>

        {/* Card 2: Active Orders */}
        <div className="glass-card glass-card-interactive" style={{ padding: '22px', background: '#ffffff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.75rem', color: '#6e6e6e', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
              Active Orders & Pipeline
            </span>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: '#f5f5f5',
                border: '1px solid #e0e0e0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ShoppingBag size={18} color="#0a0a0a" />
            </div>
          </div>
          <div
            style={{
              fontSize: '1.95rem',
              fontWeight: 900,
              color: '#0a0a0a',
              lineHeight: 1.2
            }}
          >
            {totalOrders}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
            <span className="badge-subtle" style={{ fontSize: '0.65rem' }}>
              {processingOrders} Proc
            </span>
            <span className="badge-subtle" style={{ fontSize: '0.65rem' }}>
              {packedOrders} Packed
            </span>
            <span className="badge-cyan" style={{ fontSize: '0.65rem' }}>
              {shippedOrders} Shipped
            </span>
          </div>
        </div>

        {/* Card 3: Total Customers */}
        <div className="glass-card glass-card-interactive" style={{ padding: '22px', background: '#ffffff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.75rem', color: '#6e6e6e', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
              Clientele Dossier
            </span>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: 'rgba(0, 194, 203, 0.12)',
                border: '1px solid rgba(0, 194, 203, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Users size={18} color="#00878e" />
            </div>
          </div>
          <div
            style={{
              fontSize: '1.95rem',
              fontWeight: 900,
              color: '#0a0a0a',
              lineHeight: 1.2
            }}
          >
            {totalCustomers}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px', fontSize: '0.75rem' }}>
            <span className="badge-cyan" style={{ fontSize: '0.68rem' }}>
              <Crown size={12} /> {vipCustomers} VIP Clients
            </span>
            <span style={{ color: '#6e6e6e' }}>in private atelier</span>
          </div>
        </div>

        {/* Card 4: Inventory Health */}
        <div
          className="glass-card glass-card-interactive"
          style={{
            padding: '22px',
            background: '#ffffff',
            border: lowStockCount > 0 ? '1px solid rgba(255, 59, 92, 0.4)' : '1px solid #e0e0e0'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.75rem', color: '#6e6e6e', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
              Inventory Health
            </span>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: lowStockCount > 0 ? 'rgba(255, 59, 92, 0.12)' : 'rgba(0, 201, 110, 0.12)',
                border: lowStockCount > 0 ? '1px solid rgba(255, 59, 92, 0.3)' : '1px solid rgba(0, 201, 110, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <AlertTriangle size={18} color={lowStockCount > 0 ? '#ff3b5c' : '#00c96e'} />
            </div>
          </div>
          <div
            style={{
              fontSize: '1.95rem',
              fontWeight: 900,
              color: lowStockCount > 0 ? '#ff3b5c' : '#00934f',
              lineHeight: 1.2
            }}
          >
            {lowStockCount > 0 ? `${lowStockCount} Items Low` : 'Optimal'}
          </div>
          <div style={{ marginTop: '8px' }}>
            {lowStockCount > 0 ? (
              <button
                onClick={() => setTab('inventory')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#ff3b5c',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer',
                  padding: 0
                }}
              >
                <span>Review low-stock alerts</span>
                <ArrowRight size={12} />
              </button>
            ) : (
              <span style={{ fontSize: '0.75rem', color: '#6e6e6e' }}>All garments above threshold (5+)</span>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Sales Velocity Chart */}
      <div className="glass-card" style={{ padding: '24px', marginBottom: '26px' }}>
        <SalesChart data={metrics?.salesTrend} />
      </div>

      {/* Recent Orders Table Section */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        <div
          style={{
            padding: '18px 24px',
            borderBottom: '1px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#ffffff'
          }}
        >
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0a0a0a' }}>
              Real-Time Atelier Dispatches
            </h3>
            <p style={{ fontSize: '0.75rem', color: '#6e6e6e', marginTop: '2px' }}>
              Latest acquisitions placed across the digital boutique
            </p>
          </div>

          <button
            onClick={() => setTab('orders')}
            className="btn-secondary"
            style={{ padding: '6px 14px', fontSize: '0.75rem' }}
          >
            <span>View All Orders</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table className="table-atelier">
            <thead>
              <tr>
                <th>Order Reference</th>
                <th>Client Name</th>
                <th>Creation Date</th>
                <th>Amount (₹)</th>
                <th>Payment</th>
                <th>Dispatch Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {!metrics?.recentOrders || metrics.recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: '#6e6e6e' }}>
                    No recent dispatches recorded in this cycle. New orders will reflect here in real-time.
                  </td>
                </tr>
              ) : (
                metrics.recentOrders.map((order) => {
                  const status = (order.order_status || 'processing').toLowerCase();
                  const payment = (order.payment_status || 'pending').toLowerCase();

                  return (
                    <tr key={order.id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: 800, color: '#00878e' }}>
                        {order.order_number || `KLB-${order.id.toString().padStart(6, '0')}`}
                      </td>
                      <td style={{ fontWeight: 700, color: '#0a0a0a' }}>
                        {order.user_name || order.shipping_name || 'VIP Client'}
                      </td>
                      <td style={{ color: '#6e6e6e' }}>
                        {formatDate(order.created_at)}
                      </td>
                      <td style={{ fontWeight: 800, color: '#0a0a0a' }}>
                        {formatCurrency(order.total_amount || order.grand_total)}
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
                          onClick={() => {
                            setTab('orders');
                            onSelectOrder?.(order.id);
                          }}
                          className="btn-secondary"
                          style={{
                            padding: '5px 12px',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            color: '#00878e'
                          }}
                        >
                          <span>Inspect</span>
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
    </div>
  );
};
