import React, { useState, useEffect } from 'react';
import { api, formatCurrency } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  Boxes,
  AlertTriangle,
  Search,
  Check,
  RefreshCw,
  SlidersHorizontal,
  ArrowUpRight,
  TrendingDown,
  Layers
} from 'lucide-react';

export const Inventory = () => {
  const { success, error } = useToast();
  const [threshold, setThreshold] = useState(5);
  const [lowStockData, setLowStockData] = useState({ lowStockProducts: [], lowStockVariants: [] });
  const [allProducts, setAllProducts] = useState([]);
  const [viewMode, setViewMode] = useState('all'); // 'all' | 'low-stock'
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingStock, setEditingStock] = useState({});
  const [savingId, setSavingId] = useState(null);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const [lowRes, prodRes] = await Promise.all([
        api.getLowStock(threshold),
        api.getProducts({ limit: 100 })
      ]);
      setLowStockData(lowRes.data || { lowStockProducts: [], lowStockVariants: [] });
      setAllProducts(prodRes.data || []);
    } catch (err) {
      error('Failed to load inventory levels: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [threshold]);

  const handleStockChange = (key, value) => {
    setEditingStock(prev => ({
      ...prev,
      [key]: Math.max(0, parseInt(value, 10) || 0)
    }));
  };

  const handleSaveStock = async (type, id, currentVal) => {
    const key = `${type}-${id}`;
    const newQty = editingStock[key] !== undefined ? editingStock[key] : currentVal;

    setSavingId(key);
    try {
      await api.updateStock(type, id, newQty);
      success(`Warehouse stock updated to ${newQty} units.`);
      setEditingStock(prev => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      fetchInventory();
    } catch (err) {
      error('Stock update failed: ' + err.message);
    } finally {
      setSavingId(null);
    }
  };

  const totalLowStock = (lowStockData.lowStockProducts?.length || 0) + (lowStockData.lowStockVariants?.length || 0);

  const displayList = viewMode === 'low-stock'
    ? lowStockData.lowStockProducts || []
    : allProducts;

  const filteredItems = displayList.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (item.sku && item.sku.toLowerCase().includes(searchQuery.toLowerCase()))
  );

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
            Atelier Logistics & Warehouse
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
            Inventory & Stock Velocity Control
          </h1>
        </div>

        <button
          onClick={fetchInventory}
          className="btn-secondary"
          style={{ padding: '8px 16px', fontSize: '0.8rem' }}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Synchronize Stock</span>
        </button>
      </div>

      {/* Low Stock Critical Alert Banner */}
      {totalLowStock > 0 && (
        <div
          className="glass-card animate-fade-in"
          style={{
            padding: '16px 20px',
            marginBottom: '22px',
            border: '1px solid rgba(255, 59, 92, 0.3)',
            background: 'rgba(255, 59, 92, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: '#ffffff',
                border: '1px solid rgba(255, 59, 92, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <AlertTriangle size={18} color="#ff3b5c" />
            </div>
            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#ff3b5c' }}>
                CRITICAL INVENTORY ALERT: {totalLowStock} GARMENT UNITS BELOW THRESHOLD
              </div>
              <p style={{ fontSize: '0.78rem', color: '#6e6e6e', margin: '2px 0 0' }}>
                Stock availability is currently at or below {threshold} units. Immediate warehouse replenishment advised.
              </p>
            </div>
          </div>

          <button
            onClick={() => setViewMode(viewMode === 'low-stock' ? 'all' : 'low-stock')}
            className={viewMode === 'low-stock' ? 'btn-cyan-primary' : 'btn-crimson'}
            style={{ padding: '6px 14px', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
          >
            {viewMode === 'low-stock' ? 'Show All Garments' : 'Isolate Low-Stock Items'}
          </button>
        </div>
      )}

      {/* Controls Bar */}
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
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', flex: 1 }}>
          {/* Search */}
          <div style={{ position: 'relative', width: '280px' }}>
            <input
              type="text"
              placeholder="Search garments by name or SKU..."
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

          {/* View Filter Toggle */}
          <div
            style={{
              display: 'inline-flex',
              background: '#f5f5f5',
              border: '1px solid #e0e0e0',
              borderRadius: '8px',
              padding: '3px'
            }}
          >
            <button
              onClick={() => setViewMode('all')}
              style={{
                background: viewMode === 'all' ? '#ffffff' : 'transparent',
                border: viewMode === 'all' ? '1px solid #e0e0e0' : 'none',
                color: viewMode === 'all' ? '#0a0a0a' : '#6e6e6e',
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '6px 12px',
                borderRadius: '6px',
                cursor: 'pointer',
                boxShadow: viewMode === 'all' ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
              }}
            >
              All Garments ({allProducts.length})
            </button>
            <button
              onClick={() => setViewMode('low-stock')}
              style={{
                background: viewMode === 'low-stock' ? 'rgba(255, 59, 92, 0.12)' : 'transparent',
                border: viewMode === 'low-stock' ? '1px solid rgba(255, 59, 92, 0.3)' : 'none',
                color: viewMode === 'low-stock' ? '#ff3b5c' : '#6e6e6e',
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '6px 12px',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              Low Stock Alert ({totalLowStock})
            </button>
          </div>
        </div>

        {/* Threshold selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', color: '#6e6e6e' }}>
          <span style={{ fontWeight: 600 }}>Alert Threshold:</span>
          <select
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="input-atelier"
            style={{ width: 'auto', padding: '5px 10px', fontSize: '0.78rem', cursor: 'pointer' }}
          >
            <option value="3">&le; 3 units</option>
            <option value="5">&le; 5 units (Standard)</option>
            <option value="10">&le; 10 units</option>
            <option value="20">&le; 20 units</option>
          </select>
        </div>
      </div>

      {/* Main Stock Table with Inline Editing */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="table-atelier">
            <thead>
              <tr>
                <th style={{ width: '60px' }}>Item</th>
                <th>Garment & SKU</th>
                <th>Collection</th>
                <th>Price</th>
                <th>Current Units</th>
                <th>Status</th>
                <th style={{ width: '220px' }}>Inline Stock Adjustment</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#6e6e6e' }}>
                    Auditing warehouse inventory levels...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#6e6e6e' }}>
                    No inventory records match current criteria.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const currentQty = Number(item.stock_quantity) || 0;
                  const key = `product-${item.id}`;
                  const isModified = editingStock[key] !== undefined && editingStock[key] !== currentQty;
                  const val = editingStock[key] !== undefined ? editingStock[key] : currentQty;
                  const isSaving = savingId === key;

                  return (
                    <tr key={item.id}>
                      <td>
                        <div
                          style={{
                            width: '42px',
                            height: '52px',
                            borderRadius: '4px',
                            overflow: 'hidden',
                            background: '#f5f5f5',
                            border: '1px solid #e0e0e0'
                          }}
                        >
                          <img
                            src={item.thumbnail_url || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80'}
                            alt={item.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 700, color: '#0a0a0a', fontSize: '0.88rem' }}>
                            {item.title}
                          </span>
                          <span style={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#00878e', fontWeight: 700 }}>
                            {item.sku}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span style={{ fontSize: '0.82rem', color: '#6e6e6e' }}>
                          {item.category_name || 'Haute Couture'}
                        </span>
                      </td>

                      <td>
                        <span style={{ fontWeight: 800, color: '#0a0a0a', fontSize: '0.85rem' }}>
                          {formatCurrency(item.price)}
                        </span>
                      </td>

                      <td>
                        <span
                          style={{
                            fontSize: '1.25rem',
                            fontWeight: 900,
                            color: currentQty <= threshold ? '#ff3b5c' : '#0a0a0a'
                          }}
                        >
                          {currentQty}
                        </span>
                      </td>

                      <td>
                        {currentQty <= 0 ? (
                          <span className="badge-crimson">DEPLETED</span>
                        ) : currentQty <= threshold ? (
                          <span className="badge-crimson">LOW STOCK</span>
                        ) : (
                          <span className="badge-emerald">OPTIMAL</span>
                        )}
                      </td>

                      {/* Inline Adjustment Cell */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <input
                            type="number"
                            min="0"
                            className="input-atelier"
                            value={val}
                            onChange={(e) => handleStockChange(key, e.target.value)}
                            style={{
                              width: '78px',
                              padding: '5px 8px',
                              textAlign: 'center',
                              fontFamily: 'monospace',
                              fontWeight: 700,
                              borderColor: isModified ? '#00c2cb' : '#e0e0e0',
                              background: isModified ? 'rgba(0, 194, 203, 0.08)' : '#ffffff'
                            }}
                          />
                          <button
                            disabled={!isModified || isSaving}
                            onClick={() => handleSaveStock('product', item.id, currentQty)}
                            className={isModified ? 'btn-cyan-primary' : 'btn-secondary'}
                            style={{
                              padding: '5px 10px',
                              fontSize: '0.72rem',
                              cursor: isModified ? 'pointer' : 'default',
                              opacity: isModified ? 1 : 0.4
                            }}
                          >
                            {isSaving ? (
                              <RefreshCw size={12} className="animate-spin" />
                            ) : (
                              <>
                                <Check size={12} />
                                <span>Save</span>
                              </>
                            )}
                          </button>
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
    </div>
  );
};
