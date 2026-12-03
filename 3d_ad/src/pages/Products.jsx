import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { api, formatCurrency, formatDate } from '../services/api';
import { useToast } from '../context/ToastContext';
import { processImageFile } from '../utils/imageUpload';
import {
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Image as ImageIcon,
  Sparkles,
  Layers,
  X,
  Check,
  Tag,
  AlertCircle,
  ChevronRight,
  ExternalLink,
  UploadCloud,
  Upload,
  Star,
  CheckCircle2,
  Loader2
} from 'lucide-react';

export const Products = ({ quickActionTrigger, clearQuickAction }) => {
  const { success, error } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('general'); // 'general' | 'gallery' | 'variants'
  const [editingProduct, setEditingProduct] = useState(null);

  // Form State
  const initialForm = {
    title: '',
    categoryId: '',
    description: '',
    price: '',
    compareAtPrice: '',
    sku: '',
    gender: 'unisex',
    isFeatured: false,
    isDrop: false,
    stockQuantity: 10,
    images: [{ imageUrl: '', isThumbnail: true, sortOrder: 0 }],
    variants: [{
      size: 'M',
      color: 'Obsidian Black',
      collar: 'Peak Lapel',
      sleeve: 'Full Sleeve with Functional Buttons',
      fit: 'Bespoke Tailored Fit',
      fabric: 'Super 150s Wool & Mulberry Silk',
      sku: '',
      priceAdjustment: 0,
      stockQuantity: 10
    }]
  };
  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  // New Image / Variant quick inputs for existing product
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newVariant, setNewVariant] = useState({
    size: 'M',
    color: '',
    collar: 'Peak Lapel',
    sleeve: 'Full Sleeve with Functional Buttons',
    fit: 'Bespoke Tailored Fit',
    fabric: 'Super 150s Wool & Mulberry Silk',
    sku: '',
    priceAdjustment: 0,
    stockQuantity: 10
  });
  const [editingVariant, setEditingVariant] = useState(null);

  // PC Upload & Drag-and-drop state
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);

  // Variant & Initial Stock Sync Calculations
  const initialStockNum = Math.max(0, Number(formData.stockQuantity) || 0);
  const totalVariantUnits = (formData.variants || []).reduce((acc, curr) => acc + (Number(curr.stockQuantity) || 0), 0);
  const isVariantStockExceeded = !editingProduct && (formData.variants?.length || 0) > 0 && totalVariantUnits > initialStockNum;
  const unallocatedUnits = Math.max(0, initialStockNum - totalVariantUnits);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.getProducts({ limit: 50 }),
        api.getCategories()
      ]);
      setProducts(prodRes.data || []);
      setCategories(catRes.data || []);
    } catch (err) {
      error('Failed to load catalog: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (quickActionTrigger === 'new-product') {
      handleOpenCreateModal();
      clearQuickAction?.();
    }
  }, [quickActionTrigger]);

  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      ...initialForm,
      categoryId: categories[0]?.id || ''
    });
    setActiveTab('general');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = async (product) => {
    try {
      const identifier = product.slug || product.id;
      const res = await api.getProductById(identifier);
      const full = res.data;
      setEditingProduct(full);
      setFormData({
        title: full.title || '',
        categoryId: full.category_id || '',
        description: full.description || '',
        price: full.price || '',
        compareAtPrice: full.compare_at_price || '',
        sku: full.sku || '',
        gender: full.gender || 'unisex',
        isFeatured: Boolean(full.is_featured),
        isDrop: Boolean(full.is_drop),
        stockQuantity: full.stock_quantity || 0,
        images: full.images || [],
        variants: full.variants || []
      });
      setActiveTab('general');
      setIsModalOpen(true);
    } catch (err) {
      error('Failed to fetch garment details: ' + err.message);
    }
  };

  const handleDeleteProduct = async (id, title) => {
    if (!window.confirm(`Are you sure you wish to archive and remove "${title}" from the KLUB catalog?`)) {
      return;
    }
    try {
      await api.deleteProduct(id);
      success(`Garment "${title}" successfully removed.`);
      fetchData();
    } catch (err) {
      error('Failed to delete product: ' + err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingProduct) {
        // Update product general info
        await api.updateProduct(editingProduct.id, {
          title: formData.title,
          categoryId: Number(formData.categoryId),
          description: formData.description,
          price: Number(formData.price),
          compareAtPrice: formData.compareAtPrice ? Number(formData.compareAtPrice) : null,
          sku: formData.sku,
          gender: formData.gender,
          isFeatured: formData.isFeatured,
          isDrop: formData.isDrop,
          stockQuantity: Number(formData.stockQuantity)
        });
        success('Garment specifications updated successfully.');
      } else {
        // Validation: Variant total cannot exceed initial stock
        if (formData.variants?.length > 0 && totalVariantUnits > initialStockNum) {
          error(`Variant stock units (${totalVariantUnits} pcs) cannot exceed Initial Stock Quantity (${initialStockNum} pcs). Please adjust variant stock or increase initial stock.`);
          setSubmitting(false);
          return;
        }

        // Transactional create
        const validImages = formData.images.filter(img => img.imageUrl && img.imageUrl.trim() !== '');
        const validVariants = formData.variants.filter(v => v.size && v.color);

        await api.createProduct({
          title: formData.title,
          categoryId: Number(formData.categoryId),
          description: formData.description,
          price: Number(formData.price),
          compareAtPrice: formData.compareAtPrice ? Number(formData.compareAtPrice) : null,
          sku: formData.sku,
          gender: formData.gender,
          isFeatured: formData.isFeatured,
          isDrop: formData.isDrop,
          stockQuantity: Number(formData.stockQuantity),
          images: validImages.length > 0 ? validImages : [{
            imageUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1200&q=85',
            isThumbnail: true,
            sortOrder: 0
          }],
          variants: validVariants.length > 0 ? validVariants : [
            { size: 'M', color: 'Obsidian Black', stockQuantity: 5 }
          ]
        });
        success('New garment inducted into KLUB catalog.');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      error(err.message || 'Operation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  // Process PC Image Files (Both for New Product and Edit Product)
  const handleProcessAndAddFiles = async (fileList) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter(f => f.type.startsWith('image/'));
    if (files.length === 0) {
      error('Please select valid image files (JPEG, PNG, WEBP).');
      return;
    }

    setUploadingFiles(true);
    try {
      if (editingProduct) {
        // 1. Direct Server Multipart Upload for Existing Product
        try {
          await api.uploadProductImages(editingProduct.id, files);
          success(`Uploaded & hosted ${files.length} photo(s) on atelier storage.`);
          const res = await api.getProductById(editingProduct.slug || editingProduct.id);
          setEditingProduct(res.data);
          setFormData(prev => ({ ...prev, images: res.data.images || [] }));
          return;
        } catch (srvErr) {
          console.warn('Direct upload fallback:', srvErr.message);
        }
      } else {
        // 2. Direct Server Bulk Upload for New Product (generates live hosted URLs)
        try {
          const uploadRes = await api.uploadMultiple(files);
          const uploadedUrls = uploadRes.data?.images?.map(img => img.imageUrl) || [];
          if (uploadedUrls.length > 0) {
            setFormData(prev => {
              const currentValid = (prev.images || []).filter(img => img.imageUrl && img.imageUrl.trim() !== '');
              const newEntries = uploadedUrls.map((url, idx) => ({
                imageUrl: url,
                isThumbnail: currentValid.length === 0 && idx === 0,
                sortOrder: currentValid.length + idx
              }));
              return {
                ...prev,
                images: [...currentValid, ...newEntries]
              };
            });
            success(`Uploaded ${uploadedUrls.length} photo(s) to atelier CDN.`);
            return;
          }
        } catch (srvErr) {
          console.warn('Bulk upload fallback:', srvErr.message);
        }
      }

      // Fallback: Client-side local compression and individual upload
      const processedDataUrls = [];
      for (const file of files) {
        try {
          const dataUrl = await processImageFile(file, 1600, 0.88);
          processedDataUrls.push(dataUrl);
        } catch (procErr) {
          console.error('Failed to process image:', file.name, procErr);
        }
      }

      if (processedDataUrls.length === 0) {
        throw new Error('Could not process any of the selected image files.');
      }

      if (editingProduct) {
        const currentCount = formData.images?.length || 0;
        for (let i = 0; i < processedDataUrls.length; i++) {
          const isFirst = (currentCount === 0 && i === 0);
          await api.addProductImage(editingProduct.id, {
            imageUrl: processedDataUrls[i],
            isThumbnail: isFirst,
            sortOrder: currentCount + i
          });
        }
        success(`Successfully uploaded ${processedDataUrls.length} image(s) to garment gallery.`);
        const res = await api.getProductById(editingProduct.slug || editingProduct.id);
        setEditingProduct(res.data);
        setFormData(prev => ({ ...prev, images: res.data.images || [] }));
      } else {
        setFormData(prev => {
          const currentValid = (prev.images || []).filter(img => img.imageUrl && img.imageUrl.trim() !== '');
          const newEntries = processedDataUrls.map((url, idx) => ({
            imageUrl: url,
            isThumbnail: currentValid.length === 0 && idx === 0,
            sortOrder: currentValid.length + idx
          }));
          return {
            ...prev,
            images: [...currentValid, ...newEntries]
          };
        });
        success(`Added ${processedDataUrls.length} image(s) to garment.`);
      }
    } catch (err) {
      error(err.message || 'Image upload failed.');
    } finally {
      setUploadingFiles(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileSelect = (e) => {
    handleProcessAndAddFiles(e.target.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer?.files?.length > 0) {
      handleProcessAndAddFiles(e.dataTransfer.files);
    }
  };

  // Add Image via URL (Handles both Edit and Create mode)
  const handleAddImageUrl = async () => {
    if (!newImageUrl.trim()) return;
    const url = newImageUrl.trim();

    if (editingProduct) {
      try {
        await api.addProductImage(editingProduct.id, {
          imageUrl: url,
          isThumbnail: (!formData.images || formData.images.length === 0),
          sortOrder: (formData.images?.length || 0) + 1
        });
        success('Image attached to garment gallery.');
        setNewImageUrl('');
        const res = await api.getProductById(editingProduct.slug || editingProduct.id);
        setEditingProduct(res.data);
        setFormData(prev => ({ ...prev, images: res.data.images || [] }));
      } catch (err) {
        error('Failed to attach image URL: ' + err.message);
      }
    } else {
      setFormData(prev => {
        const currentValid = (prev.images || []).filter(img => img.imageUrl && img.imageUrl.trim() !== '');
        return {
          ...prev,
          images: [
            ...currentValid,
            {
              imageUrl: url,
              isThumbnail: currentValid.length === 0,
              sortOrder: currentValid.length
            }
          ]
        };
      });
      setNewImageUrl('');
      success('Image URL attached.');
    }
  };

  // Set Primary Thumbnail (storefront display image)
  const handleSetPrimaryThumbnail = (index, imageItem) => {
    if (editingProduct) {
      const updated = (formData.images || []).map((img, i) => ({
        ...img,
        isThumbnail: (img.id ? img.id === imageItem.id : i === index),
        is_thumbnail: (img.id ? img.id === imageItem.id : i === index)
      }));
      setFormData(prev => ({ ...prev, images: updated }));
      success('Primary storefront thumbnail updated.');
    } else {
      setFormData(prev => ({
        ...prev,
        images: (prev.images || []).map((img, i) => ({
          ...img,
          isThumbnail: i === index
        }))
      }));
      success('Primary storefront thumbnail set.');
    }
  };

  // Delete image in Create mode
  const handleRemoveLocalImage = (index) => {
    setFormData(prev => {
      const remaining = prev.images.filter((_, i) => i !== index);
      if (remaining.length > 0 && !remaining.some(img => img.isThumbnail)) {
        remaining[0].isThumbnail = true;
      }
      return { ...prev, images: remaining };
    });
  };

  const handleDeleteImage = async (imageId) => {
    try {
      await api.deleteProductImage(imageId);
      success('Image removed from gallery.');
      const res = await api.getProductById(editingProduct.slug || editingProduct.id);
      setEditingProduct(res.data);
      setFormData(prev => ({ ...prev, images: res.data.images || [] }));
    } catch (err) {
      error('Failed to remove image: ' + err.message);
    }
  };

  // Add Bespoke Variant to existing product
  const handleAddVariantToExisting = async () => {
    if (!newVariant.color.trim()) {
      error('Color designation is required for variant.');
      return;
    }
    try {
      await api.addProductVariant(editingProduct.id, {
        size: newVariant.size || 'M',
        color: newVariant.color.trim(),
        collar: newVariant.collar || null,
        sleeve: newVariant.sleeve || null,
        fit: newVariant.fit || null,
        fabric: newVariant.fabric || null,
        sku: newVariant.sku?.trim() || `${editingProduct.sku || 'KLB'}-${newVariant.size}-${newVariant.color.slice(0, 3).toUpperCase()}`,
        priceAdjustment: Number(newVariant.priceAdjustment || 0),
        stockQuantity: Number(newVariant.stockQuantity || 0),
      });
      success(`Bespoke variant ${newVariant.size} / ${newVariant.color} added to matrix.`);
      setNewVariant({
        size: 'M',
        color: '',
        collar: 'Peak Lapel',
        sleeve: 'Full Sleeve with Functional Buttons',
        fit: 'Bespoke Tailored Fit',
        fabric: 'Super 150s Wool & Mulberry Silk',
        sku: '',
        priceAdjustment: 0,
        stockQuantity: 10
      });
      const res = await api.getProductById(editingProduct.slug || editingProduct.id);
      setEditingProduct(res.data);
      setFormData(prev => ({ ...prev, variants: res.data.variants || [] }));
    } catch (err) {
      error('Failed to add variant: ' + err.message);
    }
  };

  // Update existing Bespoke Variant
  const handleUpdateVariant = async (variantId, updatedData) => {
    try {
      await api.updateProductVariant(variantId, updatedData);
      success('Bespoke variant specifications updated.');
      setEditingVariant(null);
      const res = await api.getProductById(editingProduct.slug || editingProduct.id);
      setEditingProduct(res.data);
      setFormData(prev => ({ ...prev, variants: res.data.variants || [] }));
    } catch (err) {
      error('Failed to update variant: ' + err.message);
    }
  };

  const handleDeleteVariant = async (variantId) => {
    try {
      await api.deleteProductVariant(variantId);
      success('Variant archived.');
      const res = await api.getProductById(editingProduct.slug || editingProduct.id);
      setEditingProduct(res.data);
      setFormData(prev => ({ ...prev, variants: res.data.variants || [] }));
    } catch (err) {
      error('Failed to remove variant: ' + err.message);
    }
  };

  // Filtered products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.sku && p.sku.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.category_name && p.category_name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = categoryFilter ? String(p.category_id) === String(categoryFilter) : true;
    const matchesGender = genderFilter ? p.gender === genderFilter : true;

    return matchesSearch && matchesCategory && matchesGender;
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
            KLUB Catalog & Master Garments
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
            Garment Management & Matrix
          </h1>
        </div>

        <button onClick={handleOpenCreateModal} className="btn-cyan-primary">
          <Plus size={16} />
          <span>Induct New Garment</span>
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
          background: '#ffffff',
          border: '1px solid #e0e0e0'
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', flex: 1, minWidth: '300px' }}>
          {/* Search */}
          <div style={{ position: 'relative', width: '280px' }}>
            <input
              type="text"
              placeholder="Search by title, SKU, or category..."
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

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="input-atelier"
            style={{ width: 'auto', padding: '7px 12px', fontSize: '0.8rem', cursor: 'pointer' }}
          >
            <option value="">All Collections</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Gender Filter */}
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="input-atelier"
            style={{ width: 'auto', padding: '7px 12px', fontSize: '0.8rem', cursor: 'pointer' }}
          >
            <option value="">All Genders</option>
            <option value="unisex">Unisex</option>
            <option value="men">Men</option>
            <option value="women">Women</option>
          </select>
        </div>

        <div style={{ fontSize: '0.78rem', color: '#6e6e6e', fontWeight: 600 }}>
          Showing <strong>{filteredProducts.length}</strong> of <strong>{products.length}</strong> Garments
        </div>
      </div>

      {/* Catalog Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="table-atelier">
            <thead>
              <tr>
                <th style={{ width: '70px' }}>Asset</th>
                <th>Garment Title & SKU</th>
                <th>Collection</th>
                <th>Price & Compare</th>
                <th>Gender</th>
                <th>Attributes</th>
                <th>Stock</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: '#6e6e6e' }}>
                    Accessing KLUB vault...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: '#6e6e6e' }}>
                    No garments found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((prod) => {
                  const stock = Number(prod.stock_quantity) || 0;
                  return (
                    <tr key={prod.id}>
                      {/* Thumbnail */}
                      <td>
                        <div
                          style={{
                            width: '52px',
                            height: '64px',
                            borderRadius: '6px',
                            overflow: 'hidden',
                            background: '#f5f5f5',
                            border: '1px solid #e0e0e0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          {prod.thumbnail_url ? (
                            <img
                              src={prod.thumbnail_url}
                              alt={prod.title}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : (
                            <ImageIcon size={20} color="#6e6e6e" />
                          )}
                        </div>
                      </td>

                      {/* Title & SKU */}
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 700, color: '#0a0a0a', fontSize: '0.9rem' }}>
                            {prod.title}
                          </span>
                          <span style={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#00878e', fontWeight: 700, marginTop: '2px' }}>
                            {prod.sku || 'SKU-PENDING'}
                          </span>
                        </div>
                      </td>

                      {/* Category */}
                      <td>
                        <span style={{ fontSize: '0.82rem', color: '#6e6e6e', fontWeight: 500 }}>
                          {prod.category_name || 'Unassigned'}
                        </span>
                      </td>

                      {/* Price */}
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 800, color: '#0a0a0a' }}>
                            {formatCurrency(prod.price)}
                          </span>
                          {prod.compare_at_price && (
                            <span style={{ fontSize: '0.72rem', color: '#6e6e6e', textDecoration: 'line-through' }}>
                              {formatCurrency(prod.compare_at_price)}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Gender */}
                      <td>
                        <span className="badge-subtle" style={{ textTransform: 'uppercase', fontSize: '0.65rem' }}>
                          {prod.gender || 'unisex'}
                        </span>
                      </td>

                      {/* Badges */}
                      <td>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {Boolean(prod.is_featured) && (
                            <span className="badge-cyan" style={{ fontSize: '0.62rem' }}>
                              <Sparkles size={10} /> FEATURED
                            </span>
                          )}
                          {Boolean(prod.is_drop) && (
                            <span className="badge-crimson" style={{ fontSize: '0.62rem' }}>
                              DROP
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Stock */}
                      <td>
                        <span
                          className={
                            stock <= 0
                              ? 'badge-crimson'
                              : stock <= 5
                              ? 'badge-crimson'
                              : 'badge-emerald'
                          }
                        >
                          {stock} Units
                        </span>
                      </td>

                      {/* Actions */}
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            onClick={() => handleOpenEditModal(prod)}
                            className="btn-secondary"
                            style={{ padding: '6px 10px', fontSize: '0.72rem', fontWeight: 600, color: '#00878e' }}
                            title="Edit Garment Specifications"
                          >
                            <Edit2 size={13} color="#00878e" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod.id, prod.title)}
                            className="btn-crimson"
                            style={{ padding: '6px 10px', fontSize: '0.72rem' }}
                            title="Archive Garment"
                          >
                            <Trash2 size={13} />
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

      {/* Multi-Step / Tabbed Create & Edit Modal */}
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
              width: '860px',
              maxWidth: '96vw',
              maxHeight: 'calc(100vh - 60px)',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: '12px',
              border: '1px solid #e0e0e0',
              background: '#ffffff',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.35)',
              overflow: 'hidden',
              margin: 'auto',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '20px 24px',
                borderBottom: '1px solid #e0e0e0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: '#ffffff'
              }}
            >
              <div>
                <span style={{ fontSize: '0.7rem', color: '#00878e', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 800 }}>
                  {editingProduct ? `Edit Garment #${editingProduct.id}` : 'Catalog Induction'}
                </span>
                <h2 style={{ fontSize: '1.3rem', color: '#0a0a0a', fontWeight: 900, margin: 0 }}>
                  {editingProduct ? editingProduct.title : 'Create New Garment'}
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{ background: 'transparent', border: 'none', color: '#6e6e6e', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Tab Navigation */}
            <div
              style={{
                display: 'flex',
                borderBottom: '1px solid #e0e0e0',
                background: '#f5f5f5'
              }}
            >
              <button
                type="button"
                onClick={() => setActiveTab('general')}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: activeTab === 'general' ? '#ffffff' : 'transparent',
                  border: 'none',
                  borderBottom: activeTab === 'general' ? '2.5px solid #00c2cb' : '2.5px solid transparent',
                  color: activeTab === 'general' ? '#00878e' : '#6e6e6e',
                  fontSize: '0.8rem',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  fontWeight: 800
                }}
              >
                1. General Specifications
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('gallery')}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: activeTab === 'gallery' ? '#ffffff' : 'transparent',
                  border: 'none',
                  borderBottom: activeTab === 'gallery' ? '2.5px solid #00c2cb' : '2.5px solid transparent',
                  color: activeTab === 'gallery' ? '#00878e' : '#6e6e6e',
                  fontSize: '0.8rem',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  fontWeight: 800
                }}
              >
                2. Gallery & Media Assets
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('variants')}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: activeTab === 'variants' ? '#ffffff' : 'transparent',
                  border: 'none',
                  borderBottom: activeTab === 'variants' ? '2.5px solid #00c2cb' : '2.5px solid transparent',
                  color: activeTab === 'variants' ? '#00878e' : '#6e6e6e',
                  fontSize: '0.8rem',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  fontWeight: 800
                }}
              >
                3. Garment Variants Matrix
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} style={{ flex: 1, overflowY: 'auto', padding: '24px', background: '#ffffff' }}>
              {/* TAB 1: General Info */}
              {activeTab === 'general' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: '#0a0a0a', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
                      Garment Title *
                    </label>
                    <input
                      type="text"
                      required
                      className="input-atelier"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="e.g. L'Atelier Obsidian Double-Breasted Cashmere Coat"
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: '#0a0a0a', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
                        Collection / Category *
                      </label>
                      <select
                        required
                        className="input-atelier"
                        value={formData.categoryId}
                        onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                      >
                        <option value="">Select Collection</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: '#0a0a0a', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
                        SKU Reference *
                      </label>
                      <input
                        type="text"
                        required
                        className="input-atelier"
                        value={formData.sku}
                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                        placeholder="e.g. KLB-COAT-009"
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: '#0a0a0a', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
                        Price (₹) *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        className="input-atelier"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        placeholder="68500"
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: '#0a0a0a', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
                        Compare At Price (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        className="input-atelier"
                        value={formData.compareAtPrice}
                        onChange={(e) => setFormData({ ...formData, compareAtPrice: e.target.value })}
                        placeholder="78000"
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: '#0a0a0a', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
                        Initial Stock Quantity *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        className="input-atelier"
                        value={formData.stockQuantity}
                        onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                        placeholder="15"
                        style={isVariantStockExceeded ? { borderColor: '#ff3b5c' } : {}}
                      />
                      {!editingProduct && (formData.variants?.length || 0) > 0 && (
                        <div style={{ marginTop: '6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                          <span style={{ fontSize: '0.7rem', color: isVariantStockExceeded ? '#ff3b5c' : '#00878e', fontWeight: 700 }}>
                            {isVariantStockExceeded
                              ? `⚠️ Exceeded: Variants total is ${totalVariantUnits} pcs`
                              : `Allocated to Variants: ${totalVariantUnits} / ${initialStockNum} pcs`}
                          </span>
                          {totalVariantUnits !== initialStockNum && (
                            <button
                              type="button"
                              onClick={() => setFormData({ ...formData, stockQuantity: totalVariantUnits })}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                color: '#00878e',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                textDecoration: 'underline',
                                cursor: 'pointer',
                                padding: 0
                              }}
                            >
                              Sync to {totalVariantUnits} pcs
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: '#0a0a0a', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
                        Gender Silhouettes
                      </label>
                      <select
                        className="input-atelier"
                        value={formData.gender}
                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      >
                        <option value="unisex">Unisex</option>
                        <option value="men">Men</option>
                        <option value="women">Women</option>
                      </select>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '22px' }}>
                      <input
                        type="checkbox"
                        id="isFeatured"
                        checked={formData.isFeatured}
                        onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                      />
                      <label htmlFor="isFeatured" style={{ fontSize: '0.8rem', color: '#0a0a0a', cursor: 'pointer', fontWeight: 600 }}>
                        Featured in Curated Showcase
                      </label>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '22px' }}>
                      <input
                        type="checkbox"
                        id="isDrop"
                        checked={formData.isDrop}
                        onChange={(e) => setFormData({ ...formData, isDrop: e.target.checked })}
                      />
                      <label htmlFor="isDrop" style={{ fontSize: '0.8rem', color: '#0a0a0a', cursor: 'pointer', fontWeight: 600 }}>
                        Limited Runway Drop
                      </label>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: '#0a0a0a', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
                      Editorial Description
                    </label>
                    <textarea
                      rows={3}
                      className="input-atelier"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Crafted with pure Italian double-faced cashmere, hand-stitched horn buttons, and silk lining..."
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: Gallery Manager & PC Media Asset Suite */}
              {activeTab === 'gallery' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                  {/* Informational Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0a0a0a', margin: '0 0 4px 0' }}>
                        Garment Photos & Lookbook Assets
                      </h3>
                      <p style={{ fontSize: '0.78rem', color: '#6e6e6e', margin: 0 }}>
                        Upload high-resolution photography directly from your PC or link external URLs. Select any photo to designate as the primary storefront thumbnail.
                      </p>
                    </div>
                    {formData.images?.length > 0 && (
                      <span style={{ fontSize: '0.72rem', background: '#f0fcfe', color: '#00878e', border: '1px solid #00c2cb40', padding: '4px 10px', borderRadius: '20px', fontWeight: 800 }}>
                        {formData.images.filter(img => (img.image_url || img.imageUrl)?.trim()).length} Media Assets
                      </span>
                    )}
                  </div>

                  {/* Hidden PC file input */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    multiple
                    accept="image/png, image/jpeg, image/webp, image/avif"
                    style={{ display: 'none' }}
                  />

                  {/* Drag & Drop / Browse PC Upload Zone */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => !uploadingFiles && fileInputRef.current?.click()}
                    style={{
                      border: isDragging ? '2px dashed #00c2cb' : '2px dashed #d0d7de',
                      background: isDragging ? 'rgba(0, 194, 203, 0.08)' : '#fafafa',
                      borderRadius: '12px',
                      padding: '32px 20px',
                      textAlign: 'center',
                      cursor: uploadingFiles ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '12px'
                    }}
                  >
                    {uploadingFiles ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                        <Loader2 size={34} color="#00c2cb" className="animate-spin" />
                        <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0a0a0a' }}>
                          Optimizing & Uploading Photos...
                        </span>
                        <span style={{ fontSize: '0.74rem', color: '#6e6e6e' }}>
                          Compressing locally on your device for rapid client-side loading
                        </span>
                      </div>
                    ) : (
                      <>
                        <div
                          style={{
                            width: '56px',
                            height: '56px',
                            borderRadius: '50%',
                            background: 'rgba(0, 194, 203, 0.12)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#00878e',
                            boxShadow: '0 4px 12px rgba(0, 194, 203, 0.15)'
                          }}
                        >
                          <UploadCloud size={28} />
                        </div>
                        <div>
                          <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0a0a0a' }}>
                            Drag & Drop Photos Here, or <span style={{ color: '#00878e', textDecoration: 'underline' }}>Browse From PC</span>
                          </div>
                          <div style={{ fontSize: '0.74rem', color: '#6e6e6e', marginTop: '4px' }}>
                            Supports multiple JPG, PNG, WEBP files. Automatically cropped & optimized to 1600px luxury web standard.
                          </div>
                        </div>
                        <div
                          className="btn-cyan-primary"
                          style={{ marginTop: '4px', padding: '7px 16px', fontSize: '0.78rem' }}
                        >
                          <Upload size={14} />
                          <span>Choose Photos from PC</span>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Secondary External Web URL Input */}
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <input
                      type="url"
                      placeholder="Or paste external image link (e.g. Unsplash, Cloudinary, CDN URL)..."
                      className="input-atelier"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddImageUrl();
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="btn-secondary"
                      style={{ whiteSpace: 'nowrap', padding: '9px 16px', fontWeight: 700, fontSize: '0.78rem' }}
                    >
                      <Plus size={14} />
                      <span>Attach URL</span>
                    </button>
                  </div>

                  {/* Garment Visual Media Grid */}
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#0a0a0a', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>
                      Active Garment Media Matrix
                    </div>

                    {(!formData.images || formData.images.filter(img => (img.image_url || img.imageUrl)?.trim()).length === 0) ? (
                      <div
                        style={{
                          padding: '36px 20px',
                          textAlign: 'center',
                          background: '#f9f9f9',
                          borderRadius: '8px',
                          border: '1px dashed #e0e0e0',
                          color: '#6e6e6e'
                        }}
                      >
                        <ImageIcon size={32} color="#b0b0b0" style={{ marginBottom: '8px' }} />
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#333333' }}>
                          No Images Uploaded Yet
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#888888', marginTop: '4px' }}>
                          Select image files from your PC above or paste an image URL to populate this garment's gallery.
                        </div>
                      </div>
                    ) : (
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
                          gap: '16px'
                        }}
                      >
                        {formData.images
                          .filter(img => (img.image_url || img.imageUrl)?.trim())
                          .map((img, i) => {
                            const isThumb = Boolean(img.is_thumbnail || img.isThumbnail);
                            const src = img.image_url || img.imageUrl;
                            return (
                              <div
                                key={img.id || i}
                                style={{
                                  borderRadius: '10px',
                                  overflow: 'hidden',
                                  border: isThumb ? '2.5px solid #00c2cb' : '1px solid #e0e0e0',
                                  boxShadow: isThumb ? '0 0 0 1px #00c2cb, 0 6px 16px rgba(0, 194, 203, 0.2)' : '0 2px 6px rgba(0,0,0,0.04)',
                                  position: 'relative',
                                  background: '#ffffff',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  transition: 'all 0.2s ease'
                                }}
                              >
                                <div style={{ position: 'relative', height: '160px', background: '#0a0a0a', overflow: 'hidden' }}>
                                  <img
                                    src={src}
                                    alt={`Garment photo ${i + 1}`}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                  />
                                  {isThumb && (
                                    <div
                                      style={{
                                        position: 'absolute',
                                        top: '8px',
                                        left: '8px',
                                        background: '#00c2cb',
                                        color: '#0a0a0a',
                                        fontSize: '0.62rem',
                                        fontWeight: 900,
                                        padding: '3px 8px',
                                        borderRadius: '4px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
                                        letterSpacing: '0.04em'
                                      }}
                                    >
                                      <Star size={10} fill="#0a0a0a" />
                                      <span>PRIMARY</span>
                                    </div>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (editingProduct && img.id) {
                                        handleDeleteImage(img.id);
                                      } else {
                                        handleRemoveLocalImage(i);
                                      }
                                    }}
                                    style={{
                                      position: 'absolute',
                                      top: '8px',
                                      right: '8px',
                                      background: 'rgba(255, 59, 92, 0.92)',
                                      border: 'none',
                                      color: '#ffffff',
                                      borderRadius: '50%',
                                      width: '26px',
                                      height: '26px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      cursor: 'pointer',
                                      boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
                                      transition: 'all 0.15s ease'
                                    }}
                                    title="Delete Photo"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>

                                <div
                                  style={{
                                    padding: '8px 10px',
                                    background: '#ffffff',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    borderTop: '1px solid #f0f0f0'
                                  }}
                                >
                                  <span style={{ fontSize: '0.7rem', color: '#6e6e6e', fontWeight: 600 }}>
                                    Photo #{i + 1}
                                  </span>
                                  {!isThumb ? (
                                    <button
                                      type="button"
                                      onClick={() => handleSetPrimaryThumbnail(i, img)}
                                      style={{
                                        background: 'rgba(0, 194, 203, 0.1)',
                                        border: 'none',
                                        color: '#00878e',
                                        fontSize: '0.68rem',
                                        fontWeight: 800,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '3px',
                                        padding: '3px 7px',
                                        borderRadius: '4px'
                                      }}
                                      title="Set as Primary Storefront Thumbnail"
                                    >
                                      <Star size={10} />
                                      <span>Make Primary</span>
                                    </button>
                                  ) : (
                                    <span
                                      style={{
                                        fontSize: '0.68rem',
                                        color: '#00878e',
                                        fontWeight: 800,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '3px'
                                      }}
                                    >
                                      <CheckCircle2 size={12} />
                                      <span>Storefront</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: Full Garment Bespoke Variants Matrix */}
              {activeTab === 'variants' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                  {/* Informational Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0a0a0a', margin: '0 0 4px 0' }}>
                        Bespoke Garment Variants & Tailoring Matrix
                      </h3>
                      <p style={{ fontSize: '0.78rem', color: '#6e6e6e', margin: 0 }}>
                        Configure tailored sizes, colorways, lapel/collar cuts, sleeve construction, fit silhouettes, fabric blends, variant SKUs, and premium fabric surcharges.
                      </p>
                    </div>
                    {editingProduct && formData.variants?.length > 0 && (
                      <span style={{ fontSize: '0.72rem', background: '#f0fcfe', color: '#00878e', border: '1px solid #00c2cb40', padding: '4px 10px', borderRadius: '20px', fontWeight: 800 }}>
                        {formData.variants.length} Bespoke Variations
                      </span>
                    )}
                  </div>

                  {editingProduct ? (
                    <div>
                      {/* 1. Edit Variant Drawer / Card (If a variant is being edited) */}
                      {editingVariant ? (
                        <div
                          style={{
                            background: '#f9fbfb',
                            border: '1.5px solid #00c2cb',
                            borderRadius: '10px',
                            padding: '18px 20px',
                            marginBottom: '22px',
                            boxShadow: '0 4px 16px rgba(0, 194, 203, 0.12)'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <Edit2 size={16} color="#00878e" />
                              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0a0a0a' }}>
                                Modify Bespoke Variant #{editingVariant.id} ({editingVariant.size} / {editingVariant.color})
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setEditingVariant(null)}
                              style={{ background: 'none', border: 'none', color: '#6e6e6e', cursor: 'pointer' }}
                            >
                              <X size={16} />
                            </button>
                          </div>

                          {/* Form Grid Row 1 */}
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Size
                              </label>
                              <select
                                className="input-atelier"
                                value={editingVariant.size || 'M'}
                                onChange={(e) => setEditingVariant({ ...editingVariant, size: e.target.value })}
                              >
                                {['36R', '38R', '40R', '42R', '44R', '46R', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom'].map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Colorway Name *
                              </label>
                              <input
                                type="text"
                                className="input-atelier"
                                value={editingVariant.color || ''}
                                onChange={(e) => setEditingVariant({ ...editingVariant, color: e.target.value })}
                                placeholder="e.g. Midnight Navy"
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Collar / Lapel
                              </label>
                              <input
                                type="text"
                                className="input-atelier"
                                list="collar-options"
                                value={editingVariant.collar || ''}
                                onChange={(e) => setEditingVariant({ ...editingVariant, collar: e.target.value })}
                                placeholder="Peak Lapel, Notch Lapel..."
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Sleeve & Cuff
                              </label>
                              <input
                                type="text"
                                className="input-atelier"
                                list="sleeve-options"
                                value={editingVariant.sleeve || ''}
                                onChange={(e) => setEditingVariant({ ...editingVariant, sleeve: e.target.value })}
                                placeholder="Full Sleeve, French Cuffs..."
                              />
                            </div>
                          </div>

                          {/* Form Grid Row 2 */}
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px', marginBottom: '14px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Fit Silhouette
                              </label>
                              <input
                                type="text"
                                className="input-atelier"
                                list="fit-options"
                                value={editingVariant.fit || ''}
                                onChange={(e) => setEditingVariant({ ...editingVariant, fit: e.target.value })}
                                placeholder="Bespoke Tailored Fit..."
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Fabric Composition
                              </label>
                              <input
                                type="text"
                                className="input-atelier"
                                value={editingVariant.fabric || ''}
                                onChange={(e) => setEditingVariant({ ...editingVariant, fabric: e.target.value })}
                                placeholder="Super 150s Wool & Silk..."
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Variant SKU
                              </label>
                              <input
                                type="text"
                                className="input-atelier"
                                value={editingVariant.sku || ''}
                                onChange={(e) => setEditingVariant({ ...editingVariant, sku: e.target.value })}
                                placeholder="KLB-COAT-M-BLK"
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Surcharge (+₹)
                              </label>
                              <input
                                type="number"
                                min="0"
                                className="input-atelier"
                                value={editingVariant.price_adjustment ?? editingVariant.priceAdjustment ?? 0}
                                onChange={(e) => setEditingVariant({ ...editingVariant, price_adjustment: e.target.value, priceAdjustment: e.target.value })}
                                placeholder="0"
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Stock Units
                              </label>
                              <input
                                type="number"
                                min="0"
                                className="input-atelier"
                                value={editingVariant.stock_quantity ?? editingVariant.stockQuantity ?? 0}
                                onChange={(e) => setEditingVariant({ ...editingVariant, stock_quantity: Number(e.target.value), stockQuantity: Number(e.target.value) })}
                                placeholder="10"
                              />
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                            <button
                              type="button"
                              onClick={() => setEditingVariant(null)}
                              className="btn-secondary"
                              style={{ fontSize: '0.75rem', padding: '6px 14px' }}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateVariant(editingVariant.id, editingVariant)}
                              className="btn-cyan-primary"
                              style={{ fontSize: '0.75rem', padding: '6px 16px' }}
                            >
                              <Check size={14} />
                              <span>Save Variant Specifications</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* 2. Add Bespoke Variant Panel */
                        <div
                          style={{
                            background: '#fafafa',
                            border: '1px solid #e0e0e0',
                            borderRadius: '10px',
                            padding: '16px 18px',
                            marginBottom: '22px'
                          }}
                        >
                          <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0a0a0a', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '12px' }}>
                            Induct New Bespoke Tailoring Variant
                          </div>

                          {/* Row 1 */}
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px', marginBottom: '10px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Size *
                              </label>
                              <select
                                className="input-atelier"
                                value={newVariant.size}
                                onChange={(e) => setNewVariant({ ...newVariant, size: e.target.value })}
                              >
                                {['36R', '38R', '40R', '42R', '44R', '46R', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom'].map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Colorway Name *
                              </label>
                              <input
                                type="text"
                                placeholder="e.g. Obsidian Black, Sand Beige"
                                className="input-atelier"
                                value={newVariant.color}
                                onChange={(e) => setNewVariant({ ...newVariant, color: e.target.value })}
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Collar / Lapel
                              </label>
                              <input
                                type="text"
                                list="collar-options"
                                className="input-atelier"
                                placeholder="Peak Lapel, Notch Lapel..."
                                value={newVariant.collar}
                                onChange={(e) => setNewVariant({ ...newVariant, collar: e.target.value })}
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Sleeve & Cuff
                              </label>
                              <input
                                type="text"
                                list="sleeve-options"
                                className="input-atelier"
                                placeholder="Full Sleeve, French Cuffs..."
                                value={newVariant.sleeve}
                                onChange={(e) => setNewVariant({ ...newVariant, sleeve: e.target.value })}
                              />
                            </div>
                          </div>

                          {/* Row 2 */}
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', alignItems: 'end' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Fit Silhouette
                              </label>
                              <input
                                type="text"
                                list="fit-options"
                                className="input-atelier"
                                placeholder="Bespoke Tailored Fit..."
                                value={newVariant.fit}
                                onChange={(e) => setNewVariant({ ...newVariant, fit: e.target.value })}
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Fabric Composition
                              </label>
                              <input
                                type="text"
                                className="input-atelier"
                                placeholder="Super 150s Wool & Silk..."
                                value={newVariant.fabric}
                                onChange={(e) => setNewVariant({ ...newVariant, fabric: e.target.value })}
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Surcharge (+₹)
                              </label>
                              <input
                                type="number"
                                min="0"
                                className="input-atelier"
                                placeholder="0"
                                value={newVariant.priceAdjustment}
                                onChange={(e) => setNewVariant({ ...newVariant, priceAdjustment: e.target.value })}
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: '0.68rem', color: '#6e6e6e', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                Stock Units *
                              </label>
                              <input
                                type="number"
                                min="0"
                                className="input-atelier"
                                value={newVariant.stockQuantity}
                                onChange={(e) => setNewVariant({ ...newVariant, stockQuantity: e.target.value })}
                              />
                            </div>

                            <button
                              type="button"
                              onClick={handleAddVariantToExisting}
                              className="btn-cyan-primary"
                              style={{ height: '38px', whiteSpace: 'nowrap' }}
                            >
                              <Plus size={14} />
                              <span>Add Variant</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Datalist suggestions */}
                      <datalist id="collar-options">
                        <option value="Peak Lapel" />
                        <option value="Notch Lapel" />
                        <option value="Shawl Lapel" />
                        <option value="Mandarin / Bandhgala" />
                        <option value="Spread Collar" />
                        <option value="Cutaway Collar" />
                        <option value="Button-Down" />
                        <option value="Classic Point" />
                      </datalist>

                      <datalist id="sleeve-options">
                        <option value="Full Sleeve with Functional Buttons" />
                        <option value="French Cuffs (Double Cuff)" />
                        <option value="Single Mitered Button Cuff" />
                        <option value="Classic Long Sleeve" />
                        <option value="Short Sleeve" />
                      </datalist>

                      <datalist id="fit-options">
                        <option value="Bespoke Tailored Fit" />
                        <option value="Slim Fit" />
                        <option value="Classic Regular Fit" />
                        <option value="Oversized / Relaxed Drape" />
                      </datalist>

                      {/* Active Variants Matrix Table */}
                      <div style={{ overflowX: 'auto', border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <table className="table-atelier" style={{ margin: 0 }}>
                          <thead>
                            <tr>
                              <th>Size & Color</th>
                              <th>Tailoring Specifications</th>
                              <th>Variant SKU</th>
                              <th>Surcharge</th>
                              <th>Stock Units</th>
                              <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(!formData.variants || formData.variants.length === 0) ? (
                              <tr>
                                <td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: '#6e6e6e' }}>
                                  No variants configured for this garment yet.
                                </td>
                              </tr>
                            ) : (
                              formData.variants.map((v) => {
                                const surcharge = Number(v.price_adjustment ?? v.priceAdjustment ?? 0);
                                const stock = Number(v.stock_quantity ?? v.stockQuantity ?? 0);
                                return (
                                  <tr key={v.id}>
                                    <td>
                                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        <span style={{ fontWeight: 800, color: '#00878e', fontSize: '0.88rem' }}>
                                          {v.size}
                                        </span>
                                        <span style={{ fontWeight: 600, color: '#0a0a0a', fontSize: '0.8rem' }}>
                                          {v.color}
                                        </span>
                                      </div>
                                    </td>

                                    <td>
                                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: '320px' }}>
                                        {v.collar && (
                                          <span style={{ fontSize: '0.65rem', background: '#f5f5f5', border: '1px solid #e0e0e0', padding: '2px 6px', borderRadius: '3px', fontWeight: 600, color: '#333333' }}>
                                            {v.collar}
                                          </span>
                                        )}
                                        {v.sleeve && (
                                          <span style={{ fontSize: '0.65rem', background: '#f5f5f5', border: '1px solid #e0e0e0', padding: '2px 6px', borderRadius: '3px', fontWeight: 600, color: '#333333' }}>
                                            {v.sleeve}
                                          </span>
                                        )}
                                        {v.fit && (
                                          <span style={{ fontSize: '0.65rem', background: '#f0fcfe', border: '1px solid #00c2cb30', padding: '2px 6px', borderRadius: '3px', fontWeight: 600, color: '#00878e' }}>
                                            {v.fit}
                                          </span>
                                        )}
                                        {v.fabric && (
                                          <span style={{ fontSize: '0.65rem', background: '#f5f5f5', border: '1px solid #e0e0e0', padding: '2px 6px', borderRadius: '3px', fontWeight: 600, color: '#555555' }}>
                                            {v.fabric}
                                          </span>
                                        )}
                                      </div>
                                    </td>

                                    <td>
                                      <span style={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#444444', fontWeight: 600 }}>
                                        {v.sku || 'SKU-STANDARD'}
                                      </span>
                                    </td>

                                    <td>
                                      {surcharge > 0 ? (
                                        <span style={{ fontWeight: 800, color: '#00878e', fontSize: '0.8rem' }}>
                                          +{formatCurrency(surcharge)}
                                        </span>
                                      ) : (
                                        <span style={{ fontSize: '0.74rem', color: '#888888', fontWeight: 500 }}>
                                          Base Price
                                        </span>
                                      )}
                                    </td>

                                    <td>
                                      <span className={stock <= 3 ? 'badge-crimson' : 'badge-emerald'}>
                                        {stock} Units
                                      </span>
                                    </td>

                                    <td style={{ textAlign: 'right' }}>
                                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                                        <button
                                          type="button"
                                          onClick={() => setEditingVariant({ ...v })}
                                          className="btn-secondary"
                                          style={{ padding: '5px 8px', fontSize: '0.7rem' }}
                                          title="Modify Variant Specifications"
                                        >
                                          <Edit2 size={12} color="#00878e" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteVariant(v.id)}
                                          className="btn-crimson"
                                          style={{ padding: '5px 8px', fontSize: '0.7rem' }}
                                          title="Archive Variant"
                                        >
                                          <Trash2 size={12} />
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
                  ) : (
                    /* 3. New Garment Creation Variant Matrix */
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                        <div>
                          <span style={{ fontSize: '0.78rem', color: '#0a0a0a', fontWeight: 800, textTransform: 'uppercase' }}>
                            Preset Garment Matrix Variations
                          </span>
                          <p style={{ fontSize: '0.72rem', color: '#6e6e6e', margin: '2px 0 0 0' }}>
                            Specify tailored variations, sizes (S, M, L, XL, XXL), colors, and stock distribution before inducting the garment.
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => {
                              const standardSizes = ['S', 'M', 'L', 'XL', 'XXL'];
                              const base = formData.variants[0] || {
                                color: 'Obsidian Black',
                                collar: 'Peak Lapel',
                                sleeve: 'Full Sleeve with Functional Buttons',
                                fit: 'Bespoke Tailored Fit',
                                fabric: 'Super 150s Wool & Mulberry Silk',
                                sku: '',
                                priceAdjustment: 0
                              };
                              // Split initialStockNum evenly across the 5 standard sizes
                              const count = standardSizes.length;
                              const baseQty = Math.floor(initialStockNum / count);
                              const remainder = initialStockNum % count;

                              setFormData({
                                ...formData,
                                variants: standardSizes.map((sz, idx) => ({
                                  ...base,
                                  size: sz,
                                  sku: '',
                                  priceAdjustment: 0,
                                  stockQuantity: idx < remainder ? baseQty + 1 : baseQty
                                }))
                              });
                            }}
                            className="btn-secondary"
                            style={{ padding: '6px 12px', fontSize: '0.74rem', fontWeight: 700, color: '#00878e', borderColor: '#00c2cb40', background: '#f0fbfb' }}
                            title="Distribute Initial Stock evenly across standard sizes (S, M, L, XL, XXL)"
                          >
                            <Sparkles size={13} color="#00878e" /> Auto-Distribute Across All Sizes (S, M, L, XL, XXL)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                variants: [
                                  ...formData.variants,
                                  {
                                    size: 'XL',
                                    color: formData.variants[0]?.color || 'Obsidian Black',
                                    collar: formData.variants[0]?.collar || 'Peak Lapel',
                                    sleeve: formData.variants[0]?.sleeve || 'Full Sleeve with Functional Buttons',
                                    fit: formData.variants[0]?.fit || 'Bespoke Tailored Fit',
                                    fabric: formData.variants[0]?.fabric || 'Super 150s Wool & Mulberry Silk',
                                    sku: '',
                                    priceAdjustment: 0,
                                    stockQuantity: unallocatedUnits > 0 ? unallocatedUnits : 0
                                  }
                                ]
                              });
                            }}
                            className="btn-cyan-primary"
                            style={{ padding: '6px 14px', fontSize: '0.75rem', fontWeight: 700 }}
                          >
                            <Plus size={13} /> Add Variant Row
                          </button>
                        </div>
                      </div>

                      {/* Live Stock & Matrix Summary */}
                      <div
                        style={{
                          background: isVariantStockExceeded ? '#fff5f7' : '#ffffff',
                          border: `1px solid ${isVariantStockExceeded ? '#ff3b5c' : '#e0e0e0'}`,
                          borderRadius: '8px',
                          padding: '10px 14px',
                          marginBottom: '14px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '12px'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                          <div>
                            <span style={{ fontSize: '0.66rem', color: '#6e6e6e', textTransform: 'uppercase', fontWeight: 700, display: 'block' }}>
                              Initial Stock Limit
                            </span>
                            <span style={{ fontSize: '1rem', fontWeight: 900, color: '#0a0a0a' }}>
                              {initialStockNum} pcs
                            </span>
                          </div>

                          <div style={{ height: '26px', width: '1px', background: '#ebebeb' }} />

                          <div>
                            <span style={{ fontSize: '0.66rem', color: '#6e6e6e', textTransform: 'uppercase', fontWeight: 700, display: 'block' }}>
                              Allocated to Variants
                            </span>
                            <span style={{ fontSize: '1rem', fontWeight: 900, color: isVariantStockExceeded ? '#ff3b5c' : '#00878e' }}>
                              {totalVariantUnits} pcs {isVariantStockExceeded ? '(EXCEEDED)' : ''}
                            </span>
                          </div>

                          <div style={{ height: '26px', width: '1px', background: '#ebebeb' }} />

                          <div>
                            <span style={{ fontSize: '0.66rem', color: '#6e6e6e', textTransform: 'uppercase', fontWeight: 700, display: 'block' }}>
                              Sizes Breakdown
                            </span>
                            <div style={{ display: 'flex', gap: '5px', marginTop: '3px', flexWrap: 'wrap' }}>
                              {formData.variants.map((v, i) => (
                                <span
                                  key={i}
                                  style={{
                                    background: v.size === 'XL' ? '#e6f8f9' : '#f5f5f5',
                                    border: `1px solid ${v.size === 'XL' ? '#00c2cb' : '#e0e0e0'}`,
                                    borderRadius: '4px',
                                    padding: '2px 7px',
                                    fontSize: '0.72rem',
                                    fontWeight: 800,
                                    color: v.size === 'XL' ? '#00878e' : '#0a0a0a'
                                  }}
                                >
                                  {v.size}: <span style={{ color: '#00878e', fontWeight: 900 }}>{v.stockQuantity || 0}</span>
                                </span>
                              ))}
                            </div>
                          </div>

                          <div style={{ height: '26px', width: '1px', background: '#ebebeb' }} />

                          <div>
                            <span style={{ fontSize: '0.66rem', color: '#6e6e6e', textTransform: 'uppercase', fontWeight: 700, display: 'block' }}>
                              Colorways Active
                            </span>
                            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0a0a0a', marginTop: '3px', display: 'block' }}>
                              {[...new Set(formData.variants.map((v) => v.color).filter(Boolean))].join(', ') || 'None specified'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Stock Exceeded Alert or Balanced Confirmation */}
                      {isVariantStockExceeded ? (
                        <div
                          style={{
                            background: '#fff0f3',
                            border: '1.5px solid #ff3b5c',
                            borderRadius: '8px',
                            padding: '10px 14px',
                            marginBottom: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '10px'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <AlertCircle size={18} color="#ff3b5c" />
                            <div>
                              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#ff3b5c' }}>
                                Inventory Limit Exceeded: Variants Total ({totalVariantUnits} pcs) &gt; Initial Stock ({initialStockNum} pcs)
                              </span>
                              <p style={{ fontSize: '0.71rem', color: '#666666', margin: '2px 0 0 0' }}>
                                Initial stock quantity se zyada variants nahi ho sakte. Please variant units kam karein ya initial stock increase karein.
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, stockQuantity: totalVariantUnits })}
                            className="btn-secondary"
                            style={{ padding: '6px 12px', fontSize: '0.72rem', fontWeight: 700, color: '#ff3b5c', borderColor: '#ff3b5c', background: '#ffffff' }}
                          >
                            🔄 Set Initial Stock to {totalVariantUnits} pcs
                          </button>
                        </div>
                      ) : unallocatedUnits > 0 ? (
                        <div
                          style={{
                            background: '#fbfbfb',
                            border: '1px dashed #00c2cb60',
                            borderRadius: '8px',
                            padding: '8px 14px',
                            marginBottom: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '8px'
                          }}
                        >
                          <span style={{ fontSize: '0.72rem', color: '#555555', fontWeight: 600 }}>
                            📦 <b>{unallocatedUnits} units</b> unallocated remaining (Initial Stock: {initialStockNum} pcs | Allocated: {totalVariantUnits} pcs)
                          </span>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, stockQuantity: totalVariantUnits })}
                            style={{ fontSize: '0.7rem', color: '#00878e', background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 700, textDecoration: 'underline' }}
                          >
                            Set Initial Stock to {totalVariantUnits} pcs
                          </button>
                        </div>
                      ) : (
                        <div
                          style={{
                            background: '#f0fdf4',
                            border: '1px solid #bbf7d0',
                            borderRadius: '8px',
                            padding: '8px 14px',
                            marginBottom: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                          }}
                        >
                          <CheckCircle2 size={16} color="#00c96e" />
                          <span style={{ fontSize: '0.72rem', color: '#15803d', fontWeight: 700 }}>
                            ✓ Perfectly Balanced: All {initialStockNum} units allocated across variants.
                          </span>
                        </div>
                      )}

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {formData.variants.map((v, idx) => (
                          <div
                            key={idx}
                            style={{
                              background: '#f9f9f9',
                              border: '1px solid #e0e0e0',
                              borderRadius: '8px',
                              padding: '12px 14px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '10px'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#00878e' }}>
                                Variation #{idx + 1}
                              </span>
                              {formData.variants.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setFormData({
                                      ...formData,
                                      variants: formData.variants.filter((_, i) => i !== idx)
                                    });
                                  }}
                                  style={{ background: 'transparent', border: 'none', color: '#ff3b5c', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem' }}
                                >
                                  <Trash2 size={12} /> Remove
                                </button>
                              )}
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr 140px 140px 100px', gap: '10px' }}>
                              <div>
                                <label style={{ display: 'block', fontSize: '0.65rem', color: '#6e6e6e', marginBottom: '2px', fontWeight: 700 }}>Size</label>
                                <select
                                  className="input-atelier"
                                  value={v.size}
                                  onChange={(e) => {
                                    const updated = [...formData.variants];
                                    updated[idx].size = e.target.value;
                                    setFormData({ ...formData, variants: updated });
                                  }}
                                >
                                  {['36R', '38R', '40R', '42R', '44R', '46R', 'XS', 'S', 'M', 'L', 'XL', 'XXL'].map((s) => (
                                    <option key={s} value={s}>{s}</option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label style={{ display: 'block', fontSize: '0.65rem', color: '#6e6e6e', marginBottom: '2px', fontWeight: 700 }}>Colorway</label>
                                <input
                                  type="text"
                                  placeholder="e.g. Obsidian Black"
                                  className="input-atelier"
                                  value={v.color}
                                  onChange={(e) => {
                                    const updated = [...formData.variants];
                                    updated[idx].color = e.target.value;
                                    setFormData({ ...formData, variants: updated });
                                  }}
                                />
                              </div>

                              <div>
                                <label style={{ display: 'block', fontSize: '0.65rem', color: '#6e6e6e', marginBottom: '2px', fontWeight: 700 }}>Collar / Lapel</label>
                                <input
                                  type="text"
                                  placeholder="Peak Lapel..."
                                  className="input-atelier"
                                  value={v.collar || ''}
                                  onChange={(e) => {
                                    const updated = [...formData.variants];
                                    updated[idx].collar = e.target.value;
                                    setFormData({ ...formData, variants: updated });
                                  }}
                                />
                              </div>

                              <div>
                                <label style={{ display: 'block', fontSize: '0.65rem', color: '#6e6e6e', marginBottom: '2px', fontWeight: 700 }}>Fit Cut</label>
                                <input
                                  type="text"
                                  placeholder="Bespoke Tailored..."
                                  className="input-atelier"
                                  value={v.fit || ''}
                                  onChange={(e) => {
                                    const updated = [...formData.variants];
                                    updated[idx].fit = e.target.value;
                                    setFormData({ ...formData, variants: updated });
                                  }}
                                />
                              </div>

                              <div>
                                <label style={{ display: 'block', fontSize: '0.65rem', color: '#6e6e6e', marginBottom: '2px', fontWeight: 700 }}>Stock Units</label>
                                <input
                                  type="number"
                                  min="0"
                                  placeholder="10"
                                  className="input-atelier"
                                  value={v.stockQuantity}
                                  onChange={(e) => {
                                    const updated = [...formData.variants];
                                    updated[idx].stockQuantity = Number(e.target.value);
                                    setFormData({ ...formData, variants: updated });
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Modal Footer */}
              <div
                style={{
                  marginTop: '24px',
                  paddingTop: '18px',
                  borderTop: '1px solid #e0e0e0',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px'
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
                  disabled={submitting || isVariantStockExceeded}
                  className="btn-cyan-primary"
                  style={isVariantStockExceeded ? { background: '#ff3b5c', borderColor: '#ff3b5c', cursor: 'not-allowed', opacity: 0.85 } : {}}
                  title={isVariantStockExceeded ? `Variant units (${totalVariantUnits}) cannot exceed Initial Stock (${initialStockNum})` : ''}
                >
                  {submitting
                    ? 'Committing Changes...'
                    : isVariantStockExceeded
                    ? `⚠️ Exceeds Initial Stock (${totalVariantUnits}/${initialStockNum})`
                    : editingProduct
                    ? 'Save Specifications'
                    : 'Publish Garment'}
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
