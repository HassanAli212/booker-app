import { useState, useEffect } from 'react';
import api from '../api/client';

const emptyForm = { name: '', description: '', price: '', unit: 'piece', category: 'General', stock: '' };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load products');
    } finally {
      setLoading(false);
    }
  };

  const openNewForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setForm({
      name: product.name,
      description: product.description || '',
      price: product.price,
      unit: product.unit,
      category: product.category,
      stock: product.stock,
    });
    setEditingId(product._id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, price: Number(form.price), stock: Number(form.stock) || 0 };
      if (editingId) {
        const { data } = await api.put(`/products/${editingId}`, payload);
        setProducts((prev) => prev.map((p) => (p._id === editingId ? data : p)));
      } else {
        const { data } = await api.post('/products', payload);
        setProducts((prev) => [data, ...prev]);
      }
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save product');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id) => {
    if (!window.confirm('Remove this product from the catalog?')) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove product');
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Products</h1>
          <p style={styles.subtitle}>What your bookers can offer shopkeepers.</p>
        </div>
        <button style={styles.addBtn} onClick={openNewForm}>+ Add product</button>
      </div>

      {error && <div style={styles.errorBanner}>{error}</div>}

      {loading ? (
        <div style={styles.emptyState}>Loading products…</div>
      ) : products.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyTitle}>No products yet</div>
          <div style={styles.emptyText}>Add your first product so bookers can start placing orders.</div>
        </div>
      ) : (
        <div style={styles.grid}>
          {products.map((p) => (
            <div key={p._id} style={styles.card}>
              <div style={styles.cardTop}>
                <span style={styles.categoryTag}>{p.category}</span>
                <span style={styles.stockTag}>{p.stock} {p.unit} in stock</span>
              </div>
              <div style={styles.cardName}>{p.name}</div>
              {p.description && <div style={styles.cardDesc}>{p.description}</div>}
              <div style={styles.cardFooter}>
                <span style={styles.price}>Rs {p.price.toLocaleString()} <span style={styles.unitLabel}>/ {p.unit}</span></span>
                <div style={styles.cardActions}>
                  <button style={styles.editBtn} onClick={() => openEditForm(p)}>Edit</button>
                  <button style={styles.removeBtn} onClick={() => handleRemove(p._id)}>Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div style={styles.overlay} onClick={() => setShowForm(false)}>
          <form style={styles.formCard} onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
            <div style={styles.formTitle}>{editingId ? 'Edit product' : 'Add product'}</div>

            <label style={styles.label}>
              Name
              <input style={styles.input} required value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>

            <label style={styles.label}>
              Description
              <textarea style={{ ...styles.input, resize: 'vertical', minHeight: 60 }}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </label>

            <div style={styles.row2}>
              <label style={styles.label}>
                Price (Rs)
                <input style={styles.input} type="number" min="0" required value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </label>
              <label style={styles.label}>
                Unit
                <input style={styles.input} value={form.unit}
                  placeholder="piece, box, kg…"
                  onChange={(e) => setForm({ ...form, unit: e.target.value })} />
              </label>
            </div>

            <div style={styles.row2}>
              <label style={styles.label}>
                Category
                <input style={styles.input} value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </label>
              <label style={styles.label}>
                Stock
                <input style={styles.input} type="number" min="0" value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })} />
              </label>
            </div>

            <div style={styles.formActions}>
              <button type="button" style={styles.cancelBtn} onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" style={styles.saveBtn} disabled={saving}>
                {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { padding: '32px 40px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  title: { fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, margin: 0 },
  subtitle: { fontSize: 13.5, color: 'var(--text-secondary)', margin: '4px 0 0' },
  addBtn: {
    padding: '10px 16px',
    background: 'var(--amber)',
    color: 'var(--ink)',
    border: 'none',
    borderRadius: 6,
    fontSize: 13.5,
    fontWeight: 700,
  },
  errorBanner: {
    background: 'var(--red-soft)', color: 'var(--red)', padding: '10px 14px',
    borderRadius: 6, fontSize: 13, marginBottom: 16,
  },
  emptyState: {
    padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)',
    background: 'var(--surface-raised)', border: '1px solid var(--line)', borderRadius: 8,
  },
  emptyTitle: { fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4, fontSize: 15 },
  emptyText: { fontSize: 13 },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: 16,
  },
  card: {
    background: 'var(--surface-raised)',
    border: '1px solid var(--line)',
    borderRadius: 8,
    padding: 18,
  },
  cardTop: { display: 'flex', justifyContent: 'space-between', marginBottom: 10 },
  categoryTag: {
    fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.03em',
    color: 'var(--amber-deep)', background: 'var(--amber-soft)', padding: '3px 8px', borderRadius: 4,
  },
  stockTag: { fontSize: 11.5, color: 'var(--text-muted)' },
  cardName: { fontSize: 15.5, fontWeight: 700, marginBottom: 4 },
  cardDesc: { fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 14, lineHeight: 1.4 },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' },
  price: { fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 700 },
  unitLabel: { fontWeight: 400, color: 'var(--text-muted)', fontSize: 12 },
  cardActions: { display: 'flex', gap: 6 },
  editBtn: {
    padding: '5px 10px', fontSize: 11.5, fontWeight: 600,
    border: '1px solid var(--line-strong)', borderRadius: 5, background: 'transparent',
  },
  removeBtn: {
    padding: '5px 10px', fontSize: 11.5, fontWeight: 600,
    border: '1px solid var(--red-soft)', borderRadius: 5, background: 'transparent', color: 'var(--red)',
  },
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(20,24,31,0.45)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', zIndex: 100,
  },
  formCard: {
    width: 420, background: 'var(--surface-raised)', borderRadius: 10,
    padding: 28, display: 'flex', flexDirection: 'column', gap: 14,
  },
  formTitle: { fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700, marginBottom: 4 },
  label: { display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)' },
  input: {
    padding: '9px 11px', border: '1px solid var(--line-strong)', borderRadius: 6,
    fontSize: 13.5, color: 'var(--text-primary)',
  },
  row2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  formActions: { display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 },
  cancelBtn: {
    padding: '9px 16px', border: '1px solid var(--line-strong)', borderRadius: 6,
    background: 'transparent', fontSize: 13, fontWeight: 600,
  },
  saveBtn: {
    padding: '9px 18px', border: 'none', borderRadius: 6,
    background: 'var(--ink)', color: '#fff', fontSize: 13, fontWeight: 600,
  },
};
