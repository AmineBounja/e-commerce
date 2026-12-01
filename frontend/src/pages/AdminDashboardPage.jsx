import { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Trash2, X } from 'lucide-react';
import api from '../api/client';
import { formatDate, formatPrice, ORDER_STATUS_LABELS } from '../utils/formatters';

const EMPTY_PRODUCT = {
  name: '',
  description: '',
  price: '',
  stockQuantity: 10,
  imageUrl: '',
  featured: false,
  active: true,
  categoryId: '',
};

const EMPTY_CATEGORY = {
  name: '',
  description: '',
  imageUrl: '',
};

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('overview');
  const [summary, setSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [productModal, setProductModal] = useState({ open: false, editingId: null, form: EMPTY_PRODUCT });
  const [categoryModal, setCategoryModal] = useState({ open: false, editingId: null, form: EMPTY_CATEGORY });

  const loadAll = useCallback(async () => {
    try {
      const [sumRes, prodRes, catRes, ordRes] = await Promise.all([
        api.get('/admin/summary'),
        api.get('/admin/products', { params: { size: 50 } }),
        api.get('/categories'),
        api.get('/admin/orders'),
      ]);
      setSummary(sumRes.data);
      setProducts(prodRes.data.content || []);
      setCategories(catRes.data || []);
      setOrders(ordRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement du tableau de bord');
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3500);
  };

  // Product CRUD
  const openCreateProduct = () => {
    setProductModal({
      open: true,
      editingId: null,
      form: { ...EMPTY_PRODUCT, categoryId: categories[0]?.id || '' },
    });
  };

  const openEditProduct = (p) => {
    setProductModal({
      open: true,
      editingId: p.id,
      form: {
        name: p.name,
        description: p.description,
        price: p.price,
        stockQuantity: p.stockQuantity,
        imageUrl: p.imageUrl || '',
        featured: p.featured,
        active: p.active,
        categoryId: p.categoryId,
      },
    });
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...productModal.form,
      price: Number(productModal.form.price),
      stockQuantity: Number(productModal.form.stockQuantity),
      categoryId: Number(productModal.form.categoryId),
    };
    try {
      if (productModal.editingId) {
        await api.put(`/products/${productModal.editingId}`, payload);
        showNotice('Produit mis à jour');
      } else {
        await api.post('/products', payload);
        showNotice('Produit créé');
      }
      setProductModal({ open: false, editingId: null, form: EMPTY_PRODUCT });
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la sauvegarde du produit');
    }
  };

  const deleteProduct = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      showNotice('Produit supprimé');
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de supprimer ce produit');
    }
  };

  // Category CRUD
  const saveCategory = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (categoryModal.editingId) {
        await api.put(`/categories/${categoryModal.editingId}`, categoryModal.form);
        showNotice('Catégorie mise à jour');
      } else {
        await api.post('/categories', categoryModal.form);
        showNotice('Catégorie créée');
      }
      setCategoryModal({ open: false, editingId: null, form: EMPTY_CATEGORY });
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la sauvegarde de la catégorie');
    }
  };

  const deleteCategory = async (id) => {
    try {
      await api.delete(`/categories/${id}`);
      showNotice('Catégorie supprimée');
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de supprimer cette catégorie');
    }
  };

  // Order status update
  const updateOrderStatus = async (orderId, status) => {
    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status });
      showNotice(`Commande mise à jour (${ORDER_STATUS_LABELS[status]})`);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du changement de statut');
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem' }}>Tableau de bord Administrateur</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--ink-subtle)', fontSize: '0.9rem' }}>
            Pilotez le catalogue produits, les catégories et le traitement des commandes clients.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setCategoryModal({ open: true, editingId: null, form: EMPTY_CATEGORY })}>
            <Plus size={15} /> Catégorie
          </button>
          <button type="button" className="btn btn-accent btn-sm" onClick={openCreateProduct}>
            <Plus size={15} /> Nouveau produit
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="tabs">
        <button type="button" className={`tab-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
          Vue d'ensemble
        </button>
        <button type="button" className={`tab-btn ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>
          Produits ({products.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'categories' ? 'active' : ''}`} onClick={() => setTab('categories')}>
          Catégories ({categories.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>
          Commandes ({orders.length})
        </button>
      </div>

      {tab === 'overview' && summary && (
        <div>
          <div className="kpi-grid">
            <div className="card kpi-card">
              <div className="kpi-label">Chiffre d'affaires actif</div>
              <div className="kpi-value">{formatPrice(summary.totalRevenue)}</div>
            </div>
            <div className="card kpi-card">
              <div className="kpi-label">Total commandes</div>
              <div className="kpi-value">{summary.totalOrders}</div>
            </div>
            <div className="card kpi-card">
              <div className="kpi-label">Commandes en attente</div>
              <div className="kpi-value" style={{ color: 'var(--warning)' }}>{summary.pendingOrders}</div>
            </div>
            <div className="card kpi-card">
              <div className="kpi-label">Produits &amp; Utilisateurs</div>
              <div className="kpi-value">
                {summary.totalProducts} <span style={{ fontSize: '0.95rem', color: 'var(--ink-subtle)', fontWeight: 500 }}>/ {summary.totalCustomers} comptes</span>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <h3 style={{ marginBottom: '1rem', fontSize: '1.05rem' }}>Répartition des commandes par statut</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {Object.entries(summary.ordersByStatus || {}).map(([status, count]) => (
                <div key={status} className="card" style={{ padding: '0.75rem 1rem', minWidth: 145, background: 'var(--bg)' }}>
                  <span className={`status-badge status-${status}`}>{ORDER_STATUS_LABELS[status] || status}</span>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: '0.35rem' }}>{count}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Catégorie</th>
                <th>Prix</th>
                <th>Stock</th>
                <th>Statut</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <img
                        src={p.imageUrl || 'https://placehold.co/80x60'}
                        alt={p.name}
                        style={{ width: 46, height: 46, borderRadius: 8, objectFit: 'cover' }}
                      />
                      <div>
                        <div style={{ fontWeight: 700 }}>{p.name}</div>
                        {p.featured && <span style={{ fontSize: '0.72rem', color: 'var(--accent)', fontWeight: 600 }}>En vedette</span>}
                      </div>
                    </div>
                  </td>
                  <td>{p.categoryName}</td>
                  <td style={{ fontWeight: 700 }}>{formatPrice(p.price)}</td>
                  <td>{p.stockQuantity}</td>
                  <td>
                    <span className={`status-badge ${p.active ? 'status-DELIVERED' : 'status-CANCELLED'}`}>
                      {p.active ? 'Actif' : 'Masqué'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditProduct(p)}>
                        <Edit3 size={14} />
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteProduct(p.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'categories' && (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Slug</th>
                <th>Description</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 700 }}>{c.name}</td>
                  <td style={{ color: 'var(--ink-subtle)' }}>{c.slug}</td>
                  <td>{c.description || '—'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() =>
                          setCategoryModal({
                            open: true,
                            editingId: c.id,
                            form: { name: c.name, description: c.description || '', imageUrl: c.imageUrl || '' },
                          })
                        }
                      >
                        <Edit3 size={14} />
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteCategory(c.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orders' && (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>N° Commande</th>
                <th>Client</th>
                <th>Date</th>
                <th>Montant</th>
                <th>Statut</th>
                <th>Mettre à jour</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td style={{ fontWeight: 700 }}>{o.orderNumber}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{o.customerName}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-subtle)' }}>{o.customerEmail}</div>
                  </td>
                  <td style={{ fontSize: '0.84rem' }}>{formatDate(o.createdAt)}</td>
                  <td style={{ fontWeight: 700 }}>{formatPrice(o.totalAmount)}</td>
                  <td>
                    <span className={`status-badge status-${o.status}`}>
                      {ORDER_STATUS_LABELS[o.status] || o.status}
                    </span>
                  </td>
                  <td>
                    <select
                      className="select"
                      style={{ width: 'auto', padding: '0.35rem 0.65rem', fontSize: '0.84rem' }}
                      value={o.status}
                      disabled={o.status === 'CANCELLED'}
                      onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                    >
                      {Object.entries(ORDER_STATUS_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {productModal.open && (
        <div className="modal-backdrop" onClick={() => setProductModal({ open: false, editingId: null, form: EMPTY_PRODUCT })}>
          <div className="card modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>{productModal.editingId ? 'Modifier le produit' : 'Nouveau produit'}</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setProductModal({ open: false, editingId: null, form: EMPTY_PRODUCT })}
              >
                <X size={15} />
              </button>
            </div>
            <form onSubmit={saveProduct}>
              <div className="form-group">
                <label className="form-label">Nom du produit</label>
                <input
                  className="input"
                  required
                  value={productModal.form.name}
                  onChange={(e) => setProductModal({ ...productModal, form: { ...productModal.form, name: e.target.value } })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Catégorie</label>
                  <select
                    className="select"
                    required
                    value={productModal.form.categoryId}
                    onChange={(e) =>
                      setProductModal({ ...productModal, form: { ...productModal.form, categoryId: e.target.value } })
                    }
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Prix (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="input"
                    required
                    value={productModal.form.price}
                    onChange={(e) =>
                      setProductModal({ ...productModal, form: { ...productModal.form, price: e.target.value } })
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Stock</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    required
                    value={productModal.form.stockQuantity}
                    onChange={(e) =>
                      setProductModal({ ...productModal, form: { ...productModal.form, stockQuantity: e.target.value } })
                    }
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">URL de l'image</label>
                <input
                  className="input"
                  placeholder="https://..."
                  value={productModal.form.imageUrl}
                  onChange={(e) =>
                    setProductModal({ ...productModal, form: { ...productModal.form, imageUrl: e.target.value } })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="textarea"
                  rows={3}
                  required
                  value={productModal.form.description}
                  onChange={(e) =>
                    setProductModal({ ...productModal, form: { ...productModal.form, description: e.target.value } })
                  }
                />
              </div>
              <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.25rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.88rem' }}>
                  <input
                    type="checkbox"
                    checked={productModal.form.featured}
                    onChange={(e) =>
                      setProductModal({ ...productModal, form: { ...productModal.form, featured: e.target.checked } })
                    }
                  />
                  Produit vedette
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.88rem' }}>
                  <input
                    type="checkbox"
                    checked={productModal.form.active}
                    onChange={(e) =>
                      setProductModal({ ...productModal, form: { ...productModal.form, active: e.target.checked } })
                    }
                  />
                  Visible dans le catalogue
                </label>
              </div>
              <button type="submit" className="btn btn-accent" style={{ width: '100%' }}>
                Enregistrer le produit
              </button>
            </form>
          </div>
        </div>
      )}

      {categoryModal.open && (
        <div className="modal-backdrop" onClick={() => setCategoryModal({ open: false, editingId: null, form: EMPTY_CATEGORY })}>
          <div className="card modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>{categoryModal.editingId ? 'Modifier la catégorie' : 'Nouvelle catégorie'}</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setCategoryModal({ open: false, editingId: null, form: EMPTY_CATEGORY })}
              >
                <X size={15} />
              </button>
            </div>
            <form onSubmit={saveCategory}>
              <div className="form-group">
                <label className="form-label">Nom de la catégorie</label>
                <input
                  className="input"
                  required
                  value={categoryModal.form.name}
                  onChange={(e) =>
                    setCategoryModal({ ...categoryModal, form: { ...categoryModal.form, name: e.target.value } })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={categoryModal.form.description}
                  onChange={(e) =>
                    setCategoryModal({ ...categoryModal, form: { ...categoryModal.form, description: e.target.value } })
                  }
                />
              </div>
              <button type="submit" className="btn btn-accent" style={{ width: '100%' }}>
                Enregistrer la catégorie
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
