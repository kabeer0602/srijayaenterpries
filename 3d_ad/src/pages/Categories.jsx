import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { processImageFile } from '../utils/imageUpload';
import {
  FolderTree,
  Plus,
  Trash2,
  Edit2,
  Image as ImageIcon,
  Sparkles,
  X,
  RefreshCw,
  ExternalLink,
  Upload,
  UploadCloud,
  Loader2
} from 'lucide-react';

export const Categories = () => {
  const { success, error } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const initialForm = {
    name: '',
    description: '',
    imageUrl: ''
  };
  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const catFileInputRef = useRef(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const res = await api.uploadSingle(file);
      const url = res.data?.imageUrl;
      setFormData(prev => ({ ...prev, imageUrl: url }));
      success('Collection imagery uploaded & hosted on atelier CDN.');
    } catch (err) {
      try {
        const dataUrl = await processImageFile(file, 1600, 0.88);
        setFormData(prev => ({ ...prev, imageUrl: dataUrl }));
        success('Collection imagery attached.');
      } catch (procErr) {
        error(err.message || 'Image processing failed.');
      }
    } finally {
      setUploadingImage(false);
      if (catFileInputRef.current) catFileInputRef.current.value = '';
    }
  };

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.getCategories();
      setCategories(res.data || []);
    } catch (err) {
      error('Failed to load collections: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setFormData(initialForm);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      description: cat.description || '',
      imageUrl: cat.image_url || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove collection "${name}"?`)) return;
    try {
      await api.deleteCategory(id);
      success(`Collection "${name}" decommissioned.`);
      fetchCategories();
    } catch (err) {
      error('Failed to delete category: ' + err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingCategory) {
        await api.updateCategory(editingCategory.id, formData);
        success(`Collection "${formData.name}" updated.`);
      } else {
        await api.createCategory(formData);
        success(`New collection "${formData.name}" created.`);
      }
      setIsModalOpen(false);
      fetchCategories();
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
            Atelier Taxonomy & Garment Lines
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
            Collections & Categories
          </h1>
        </div>

        <button onClick={handleOpenCreate} className="btn-cyan-primary">
          <Plus size={16} />
          <span>Define New Collection</span>
        </button>
      </div>

      {/* Categories Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '20px'
        }}
      >
        {loading ? (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: '#6e6e6e' }}>
            Accessing collection archives...
          </div>
        ) : categories.length === 0 ? (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: '#6e6e6e' }}>
            No collections registered.
          </div>
        ) : (
          categories.map((cat) => (
            <div
              key={cat.id}
              className="glass-card glass-card-interactive"
              style={{
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                background: '#FFFFFF',
                border: '1px solid #E0E0E0'
              }}
            >
              {/* Collection Banner */}
              <div
                style={{
                  height: '170px',
                  position: 'relative',
                  background: '#F5F5F5',
                  overflow: 'hidden'
                }}
              >
                {cat.image_url ? (
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6e6e6e' }}>
                    <ImageIcon size={32} />
                  </div>
                )}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(10,10,10,0.85) 100%)'
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    bottom: '12px',
                    left: '16px',
                    fontFamily: "'Cinzel', serif",
                    fontSize: '1rem',
                    fontWeight: 800,
                    color: '#FFFFFF',
                    textShadow: '0 2px 8px rgba(0,0,0,0.6)'
                  }}
                >
                  {cat.name}
                </span>
              </div>

              {/* Description */}
              <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#FFFFFF' }}>
                <p style={{ fontSize: '0.8rem', color: '#6e6e6e', lineHeight: 1.5, margin: 0 }}>
                  {cat.description || 'Haute couture garment collection curated by the KLUB Atelier studio.'}
                </p>

                {/* Actions */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '8px',
                    marginTop: '16px',
                    paddingTop: '12px',
                    borderTop: '1px solid #F5F5F5'
                  }}
                >
                  <button
                    onClick={() => handleOpenEdit(cat)}
                    className="btn-secondary"
                    style={{ padding: '5px 12px', fontSize: '0.72rem' }}
                  >
                    <Edit2 size={12} color="#00878e" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(cat.id, cat.name)}
                    className="btn-crimson"
                    style={{ padding: '5px 10px', fontSize: '0.72rem' }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create / Edit Modal */}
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
              width: '480px',
              maxWidth: '94vw',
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
                  Atelier Taxonomy
                </span>
                <h2 style={{ fontFamily: "'Cinzel', serif", fontSize: '1.2rem', color: '#0a0a0a', fontWeight: 800, margin: 0 }}>
                  {editingCategory ? `Modify: ${editingCategory.name}` : 'New Collection Line'}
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
                  Collection Line Name *
                </label>
                <input
                  type="text"
                  required
                  className="input-atelier"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Silk & Cashmere Knits"
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ fontSize: '0.75rem', color: '#6e6e6e', fontWeight: 600, textTransform: 'uppercase' }}>
                    Collection Imagery & Banner
                  </label>
                  <button
                    type="button"
                    onClick={() => catFileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="btn-secondary"
                    style={{ padding: '4px 10px', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '5px' }}
                  >
                    {uploadingImage ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} color="#00878e" />}
                    <span>{uploadingImage ? 'Processing...' : 'Upload from PC'}</span>
                  </button>
                  <input
                    type="file"
                    ref={catFileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                    style={{ display: 'none' }}
                  />
                </div>
                <input
                  type="url"
                  className="input-atelier"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  placeholder="Paste image URL or click 'Upload from PC' above..."
                />
                {formData.imageUrl && (
                  <div style={{ marginTop: '10px', position: 'relative', height: '110px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e0e0e0', background: '#0a0a0a' }}>
                    <img
                      src={formData.imageUrl}
                      alt="Collection preview"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, imageUrl: '' })}
                      style={{
                        position: 'absolute',
                        top: '6px',
                        right: '6px',
                        background: 'rgba(255, 59, 92, 0.9)',
                        border: 'none',
                        color: '#ffffff',
                        borderRadius: '50%',
                        width: '22px',
                        height: '22px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                      title="Clear image"
                    >
                      <X size={12} />
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#6e6e6e', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                  Editorial Narrative
                </label>
                <textarea
                  rows={3}
                  className="input-atelier"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Double-faced cashmere, silk wool blend coats, and bespoke tailoring..."
                />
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
                  {submitting ? 'Saving...' : editingCategory ? 'Update Collection' : 'Register Collection'}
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
