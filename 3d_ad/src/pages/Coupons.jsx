import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { api, formatCurrency, formatDate } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  TicketPercent,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  CheckCircle,
  X,
  RefreshCw,
  Sparkles,
  Percent,
  Coins
} from 'lucide-react';

export const Coupons = ({ quickActionTrigger, clearQuickAction }) => {
  const { success, error } = useToast();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);

  const initialForm = {
    code: '',
    discountType: 'percentage',
    discountValue: 15,
    minOrderAmount: 25000,
    maxDiscount: 10000,
    maxUses: 250,
    expiresAt: '',
    isActive: true
  };
  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await api.getCoupons();
      setCoupons(res.data || []);
    } catch (err) {
      error('Failed to load coupons: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  useEffect(() => {
    if (quickActionTrigger === 'new-coupon') {
      handleOpenCreate();
      clearQuickAction?.();
    }
  }, [quickActionTrigger]);

  const handleOpenCreate = () => {
    setEditingCoupon(null);
    setFormData(initialForm);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      discountType: coupon.discount_type,
      discountValue: coupon.discount_value,
      minOrderAmount: coupon.min_order_amount || 0,
      maxDiscount: coupon.max_discount || '',
      maxUses: coupon.max_uses || 100,
      expiresAt: coupon.expires_at ? coupon.expires_at.split('T')[0] : '',
      isActive: Boolean(coupon.is_active)
    });
    setIsModalOpen(true);
  };

  const handleDeleteCoupon = async (id, code) => {
    if (!window.confirm(`Revoke and deactivate atelier privilege code "${code}"?`)) return;
    try {
      await api.deleteCoupon(id);
      success(`Privilege code "${code}" revoked.`);
      fetchCoupons();
    } catch (err) {
      error('Failed to delete coupon: ' + err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        code: formData.code.toUpperCase().trim(),
        discountType: formData.discountType,
        discountValue: Number(formData.discountValue),
        minOrderAmount: Number(formData.minOrderAmount) || 0,
        maxDiscount: formData.maxDiscount ? Number(formData.maxDiscount) : null,
        maxUses: Number(formData.maxUses) || 500,
        expiresAt: formData.expiresAt ? formData.expiresAt + ' 23:59:59' : null,
        isActive: formData.isActive
      };

      if (editingCoupon) {
        await api.updateCoupon(editingCoupon.id, payload);
        success(`Privilege code "${payload.code}" updated.`);
      } else {
        await api.createCoupon(payload);
        success(`Atelier privilege code "${payload.code}" registered.`);
      }
      setIsModalOpen(false);
      fetchCoupons();
    } catch (err) {
      error('Operation failed: ' + err.message);
    } finally {
      setSubmitting(false);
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
            Bespoke Privileges & Incentives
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
            Promotions & Atelier Coupons
          </h1>
        </div>

        <button onClick={handleOpenCreate} className="btn-cyan-primary">
          <Plus size={16} />
          <span>Issue New Coupon</span>
        </button>
      </div>

      {/* Coupons Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '20px'
        }}
      >
        {loading ? (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: '#6e6e6e' }}>
            Loading promotional ledger...
          </div>
        ) : coupons.length === 0 ? (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: '#6e6e6e' }}>
            No active promotional codes issued. Click "Issue New Coupon" to create one.
          </div>
        ) : (
          coupons.map((c) => {
            const used = c.used_count || 0;
            const max = c.max_uses || 100;
            const usagePercent = Math.min(100, Math.round((used / max) * 100));

            return (
              <div
                key={c.id}
                className="glass-card glass-card-interactive"
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '16px',
                  background: '#FFFFFF',
                  border: '1px solid #E0E0E0'
                }}
              >
                <div>
                  {/* Top line: Code & Discount pill */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                    <div>
                      <span
                        style={{
                          fontFamily: 'monospace',
                          fontSize: '1.25rem',
                          fontWeight: 800,
                          letterSpacing: '0.08em',
                          color: '#00878e',
                          background: 'rgba(0, 194, 203, 0.12)',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          border: '1px dashed #00c2cb',
                          display: 'inline-block'
                        }}
                      >
                        {c.code}
                      </span>
                    </div>

                    <span
                      style={{
                        fontFamily: "'Playfair Display', serif",
                        fontSize: '1.15rem',
                        fontWeight: 700,
                        color: '#0a0a0a'
                      }}
                    >
                      {c.discount_type === 'percentage'
                        ? `${c.discount_value}% OFF`
                        : `${formatCurrency(c.discount_value)} OFF`}
                    </span>
                  </div>

                  {/* Conditions */}
                  <div style={{ fontSize: '0.8rem', color: '#6e6e6e', lineHeight: 1.6, marginBottom: '14px' }}>
                    <div>Min. Cart Threshold: <strong style={{ color: '#0a0a0a' }}>{formatCurrency(c.min_order_amount)}</strong></div>
                    {c.max_discount && <div>Cap: <strong style={{ color: '#0a0a0a' }}>{formatCurrency(c.max_discount)}</strong></div>}
                    <div>Expires: <strong style={{ color: '#00878e' }}>{c.expires_at ? formatDate(c.expires_at) : 'No Expiry'}</strong></div>
                  </div>

                  {/* Usage Gauge */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#6e6e6e', marginBottom: '4px' }}>
                      <span>Usage Allocation:</span>
                      <span><strong style={{ color: '#0a0a0a' }}>{used}</strong> / {max} Redeemed ({usagePercent}%)</span>
                    </div>
                    <div
                      style={{
                        width: '100%',
                        height: '6px',
                        background: '#F5F5F5',
                        borderRadius: '9999px',
                        overflow: 'hidden'
                      }}
                    >
                      <div
                        style={{
                          width: `${usagePercent}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #00c2cb 0%, #00a3ab 100%)',
                          borderRadius: '9999px'
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '8px',
                    paddingTop: '12px',
                    borderTop: '1px solid #F5F5F5'
                  }}
                >
                  <button
                    onClick={() => handleOpenEdit(c)}
                    className="btn-secondary"
                    style={{ padding: '5px 12px', fontSize: '0.72rem' }}
                  >
                    <Edit2 size={12} color="#00878e" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDeleteCoupon(c.id, c.code)}
                    className="btn-crimson"
                    style={{ padding: '5px 10px', fontSize: '0.72rem' }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal / Drawer for Create & Edit */}
      {isModalOpen && createPortal(
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(10, 10, 10, 0.72)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '30px 20px',
            overflowY: 'auto'
          }}
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="glass-dropdown animate-fade-in"
            style={{
              width: '540px',
              maxWidth: '95vw',
              maxHeight: 'calc(100vh - 60px)',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: '12px',
              border: '1px solid #E0E0E0',
              background: '#FFFFFF',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.35)',
              overflow: 'hidden',
              margin: 'auto',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: '20px 24px',
                borderBottom: '1px solid #E0E0E0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: '#FFFFFF'
              }}
            >
              <div>
                <span style={{ fontSize: '0.7rem', color: '#00878e', fontFamily: "'Outfit', sans-serif", letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 700 }}>
                  Atelier Privilege Engine
                </span>
                <h2 style={{ fontFamily: "'Cinzel', serif", fontSize: '1.2rem', color: '#0a0a0a', fontWeight: 800, margin: 0 }}>
                  {editingCoupon ? `Modify Coupon: ${editingCoupon.code}` : 'Issue Atelier Privilege Code'}
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{ background: 'transparent', border: 'none', color: '#6e6e6e', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', background: '#FFFFFF' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#6e6e6e', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                  Privilege Voucher Code *
                </label>
                <input
                  type="text"
                  required
                  className="input-atelier"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. VIP20, HAUTE5000"
                  style={{ textTransform: 'uppercase', fontFamily: 'monospace', fontWeight: 700 }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: '#6e6e6e', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                    Discount Calculation *
                  </label>
                  <select
                    className="input-atelier"
                    value={formData.discountType}
                    onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Sum (₹)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: '#6e6e6e', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                    Discount Magnitude *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    className="input-atelier"
                    value={formData.discountValue}
                    onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                    placeholder={formData.discountType === 'percentage' ? '20' : '5000'}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: '#6e6e6e', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                    Minimum Cart Threshold (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="input-atelier"
                    value={formData.minOrderAmount}
                    onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
                    placeholder="30000"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: '#6e6e6e', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                    Max Discount Cap (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="input-atelier"
                    value={formData.maxDiscount}
                    onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                    placeholder="Optional ceiling"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: '#6e6e6e', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                    Max Redemption Cap
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="input-atelier"
                    value={formData.maxUses}
                    onChange={(e) => setFormData({ ...formData, maxUses: e.target.value })}
                    placeholder="500"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: '#6e6e6e', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                    Validity Expiration Date
                  </label>
                  <input
                    type="date"
                    className="input-atelier"
                    value={formData.expiresAt}
                    onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px',
                  marginTop: '16px',
                  paddingTop: '16px',
                  borderTop: '1px solid #E0E0E0'
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-cyan-primary"
                >
                  {submitting ? 'Saving Privilege...' : editingCoupon ? 'Update Privilege' : 'Issue Privilege'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
