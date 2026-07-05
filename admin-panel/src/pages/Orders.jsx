import { useState, useEffect } from 'react';
import api from '../api/client';
import StatusStamp from '../components/StatusStamp';

const STATUS_FLOW = ['pending', 'approved', 'processing', 'out_for_delivery', 'delivered', 'rejected'];
const FILTERS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'processing', label: 'Processing' },
  { value: 'out_for_delivery', label: 'Out for delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders();
  }, [filter]);

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/orders', { params: filter ? { status: filter } : {} });
      setOrders(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(true);
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data : o)));
      if (selectedOrder?._id === orderId) setSelectedOrder(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update status');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Orders</h1>
          <p style={styles.subtitle}>Every order placed by your bookers, in one ledger.</p>
        </div>
      </div>

      <div style={styles.filterRow}>
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            style={{
              ...styles.filterChip,
              ...(filter === f.value ? styles.filterChipActive : {}),
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <div style={styles.errorBanner}>{error}</div>}

      {loading ? (
        <div style={styles.emptyState}>Loading orders…</div>
      ) : orders.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyTitle}>No orders here yet</div>
          <div style={styles.emptyText}>Orders placed by bookers will show up in this ledger.</div>
        </div>
      ) : (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Order</th>
                <th style={styles.th}>Shopkeeper</th>
                <th style={styles.th}>Booker</th>
                <th style={styles.th}>Items</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} style={styles.tr}>
                  <td style={{ ...styles.td, fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>
                    #{order._id.slice(-6).toUpperCase()}
                    <div style={styles.dateText}>{new Date(order.createdAt).toLocaleDateString()}</div>
                  </td>
                  <td style={styles.td}>
                    <div style={{ fontWeight: 600 }}>{order.shopkeeper.name}</div>
                    <div style={styles.subText}>{order.shopkeeper.phone}</div>
                  </td>
                  <td style={styles.td}>{order.booker?.name || '—'}</td>
                  <td style={styles.td}>{order.items.length} item{order.items.length > 1 ? 's' : ''}</td>
                  <td style={{ ...styles.td, fontFamily: 'var(--font-mono)' }}>
                    Rs {order.totalAmount.toLocaleString()}
                  </td>
                  <td style={styles.td}>
                    <StatusStamp status={order.status} />
                  </td>
                  <td style={styles.td}>
                    <button style={styles.viewBtn} onClick={() => setSelectedOrder(order)}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedOrder && (
        <OrderDetailPanel
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={handleStatusChange}
          updating={updating}
        />
      )}
    </div>
  );
}

function OrderDetailPanel({ order, onClose, onStatusChange, updating }) {
  return (
    <div style={styles.drawerOverlay} onClick={onClose}>
      <div style={styles.drawer} onClick={(e) => e.stopPropagation()}>
        <div style={styles.drawerHeader}>
          <div>
            <div style={styles.drawerOrderId}>#{order._id.slice(-6).toUpperCase()}</div>
            <div style={styles.drawerDate}>{new Date(order.createdAt).toLocaleString()}</div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <Section title="Shopkeeper">
          <div style={styles.kv}><span>Name</span><span>{order.shopkeeper.name}</span></div>
          <div style={styles.kv}><span>Phone</span><span style={{ fontFamily: 'var(--font-mono)' }}>{order.shopkeeper.phone}</span></div>
          <div style={styles.kv}><span>Address</span><span>{order.shopkeeper.address}</span></div>
        </Section>

        <Section title="Items">
          {order.items.map((item, i) => (
            <div key={i} style={styles.itemRow}>
              <span>{item.name} × {item.quantity}</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>Rs {item.subtotal.toLocaleString()}</span>
            </div>
          ))}
          <div style={styles.totalRow}>
            <span>Total</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>Rs {order.totalAmount.toLocaleString()}</span>
          </div>
        </Section>

        <Section title="Update status">
          <div style={styles.statusButtons}>
            {STATUS_FLOW.map((s) => (
              <button
                key={s}
                disabled={updating || order.status === s}
                onClick={() => onStatusChange(order._id, s)}
                style={{
                  ...styles.statusBtn,
                  ...(order.status === s ? styles.statusBtnActive : {}),
                }}
              >
                {s.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={styles.section}>
      <div style={styles.sectionTitle}>{title}</div>
      {children}
    </div>
  );
}

const styles = {
  page: { padding: '32px 40px' },
  header: { marginBottom: 20 },
  title: { fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, margin: 0 },
  subtitle: { fontSize: 13.5, color: 'var(--text-secondary)', margin: '4px 0 0' },
  filterRow: { display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' },
  filterChip: {
    padding: '6px 14px',
    borderRadius: 20,
    border: '1px solid var(--line-strong)',
    background: 'transparent',
    fontSize: 12.5,
    fontWeight: 500,
    color: 'var(--text-secondary)',
  },
  filterChipActive: {
    background: 'var(--ink)',
    borderColor: 'var(--ink)',
    color: '#fff',
  },
  errorBanner: {
    background: 'var(--red-soft)',
    color: 'var(--red)',
    padding: '10px 14px',
    borderRadius: 6,
    fontSize: 13,
    marginBottom: 16,
  },
  emptyState: {
    padding: '60px 20px',
    textAlign: 'center',
    color: 'var(--text-muted)',
    background: 'var(--surface-raised)',
    border: '1px solid var(--line)',
    borderRadius: 8,
  },
  emptyTitle: { fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4, fontSize: 15 },
  emptyText: { fontSize: 13 },
  tableWrap: {
    background: 'var(--surface-raised)',
    border: '1px solid var(--line)',
    borderRadius: 8,
    overflow: 'hidden',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    textAlign: 'left',
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
    padding: '12px 16px',
    borderBottom: '1px solid var(--line)',
    background: '#F4F2EC',
  },
  tr: {
    borderBottom: '1px solid var(--line)',
  },
  td: {
    padding: '14px 16px',
    fontSize: 13.5,
    verticalAlign: 'top',
  },
  subText: { fontSize: 12, color: 'var(--text-muted)', marginTop: 2 },
  dateText: { fontSize: 11, color: 'var(--text-muted)', marginTop: 2 },
  viewBtn: {
    padding: '6px 12px',
    border: '1px solid var(--line-strong)',
    borderRadius: 6,
    background: 'transparent',
    fontSize: 12.5,
    fontWeight: 600,
  },
  drawerOverlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(20,24,31,0.45)',
    display: 'flex',
    justifyContent: 'flex-end',
    zIndex: 100,
  },
  drawer: {
    width: 420,
    background: 'var(--surface-raised)',
    height: '100%',
    overflowY: 'auto',
    padding: '28px 28px 40px',
  },
  drawerHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  drawerOrderId: { fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 700 },
  drawerDate: { fontSize: 12, color: 'var(--text-muted)', marginTop: 2 },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    fontSize: 16,
    color: 'var(--text-muted)',
  },
  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
    marginBottom: 10,
  },
  kv: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 13.5,
    padding: '6px 0',
    borderBottom: '1px solid var(--line)',
  },
  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 13.5,
    padding: '6px 0',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 14,
    fontWeight: 700,
    paddingTop: 10,
    marginTop: 6,
    borderTop: '1px solid var(--line-strong)',
  },
  statusButtons: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusBtn: {
    padding: '7px 12px',
    fontSize: 12,
    fontWeight: 600,
    textTransform: 'capitalize',
    border: '1px solid var(--line-strong)',
    borderRadius: 6,
    background: 'transparent',
    color: 'var(--text-secondary)',
  },
  statusBtnActive: {
    background: 'var(--ink)',
    borderColor: 'var(--ink)',
    color: '#fff',
  },
};
