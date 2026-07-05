import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/client';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Analytics() {
  const [overview, setOverview] = useState(null);
  const [bookers, setBookers] = useState([]);
  const [trend, setTrend] = useState([]);
  const [period, setPeriod] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAll();
  }, [period]);

  const fetchAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [overviewRes, bookersRes, trendRes] = await Promise.all([
        api.get('/analytics/overview'),
        api.get('/analytics/bookers', { params: { period } }),
        api.get('/analytics/monthly-trend', { params: { months: 6 } }),
      ]);
      setOverview(overviewRes.data);
      setBookers(bookersRes.data);
      setTrend(
        trendRes.data.map((t) => ({
          label: `${MONTH_NAMES[t.month - 1]}`,
          orders: t.totalOrders,
          revenue: t.totalRevenue,
        }))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={styles.page}>Loading analytics…</div>;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>Performance</h1>
        <p style={styles.subtitle}>How your bookers and your business are doing.</p>
      </div>

      {error && <div style={styles.errorBanner}>{error}</div>}

      {overview && (
        <div style={styles.cardRow}>
          <StatCard label="Total orders" value={overview.totalOrders.toLocaleString()} />
          <StatCard label="Total revenue" value={`Rs ${overview.totalRevenue.toLocaleString()}`} />
          <StatCard label="Active bookers" value={overview.totalBookers.toLocaleString()} />
          <StatCard label="Orders this month" value={overview.ordersThisMonth.toLocaleString()} accent />
        </div>
      )}

      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Order trend</h2>
          <span style={styles.sectionNote}>Last 6 months</span>
        </div>
        <div style={styles.chartCard}>
          {trend.length === 0 ? (
            <div style={styles.emptyChart}>Not enough order history yet to show a trend.</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={trend} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ fontSize: 12.5, borderRadius: 6, border: '1px solid var(--line)' }}
                  formatter={(value, name) => [value, name === 'orders' ? 'Orders' : 'Revenue (Rs)']}
                />
                <Line type="monotone" dataKey="orders" stroke="var(--amber)" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Booker leaderboard</h2>
          <div style={styles.periodToggle}>
            <button
              style={{ ...styles.periodBtn, ...(period === 'month' ? styles.periodBtnActive : {}) }}
              onClick={() => setPeriod('month')}
            >
              This month
            </button>
            <button
              style={{ ...styles.periodBtn, ...(period === 'all' ? styles.periodBtnActive : {}) }}
              onClick={() => setPeriod('all')}
            >
              All time
            </button>
          </div>
        </div>

        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Rank</th>
                <th style={styles.th}>Booker</th>
                <th style={styles.th}>Orders</th>
                <th style={styles.th}>Revenue</th>
                <th style={styles.th}>Delivered</th>
                <th style={styles.th}>Rejected</th>
              </tr>
            </thead>
            <tbody>
              {bookers.map((b, i) => (
                <tr key={b.bookerId} style={styles.tr}>
                  <td style={styles.td}>
                    {i === 0 && b.totalOrders > 0 ? (
                      <span style={styles.rankBadge}>#1</span>
                    ) : (
                      <span style={styles.rankPlain}>#{i + 1}</span>
                    )}
                  </td>
                  <td style={styles.td}>
                    <div style={{ fontWeight: 600 }}>{b.name}</div>
                    <div style={styles.subText}>{b.email}</div>
                  </td>
                  <td style={{ ...styles.td, fontFamily: 'var(--font-mono)' }}>{b.totalOrders}</td>
                  <td style={{ ...styles.td, fontFamily: 'var(--font-mono)' }}>Rs {b.totalRevenue.toLocaleString()}</td>
                  <td style={styles.td}>{b.delivered}</td>
                  <td style={styles.td}>{b.rejected}</td>
                </tr>
              ))}
              {bookers.length === 0 && (
                <tr>
                  <td style={styles.td} colSpan={6}>No bookers found yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div style={{ ...styles.statCard, ...(accent ? styles.statCardAccent : {}) }}>
      <div style={styles.statLabel}>{label}</div>
      <div style={styles.statValue}>{value}</div>
    </div>
  );
}

const styles = {
  page: { padding: '32px 40px' },
  header: { marginBottom: 24 },
  title: { fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, margin: 0 },
  subtitle: { fontSize: 13.5, color: 'var(--text-secondary)', margin: '4px 0 0' },
  errorBanner: {
    background: 'var(--red-soft)', color: 'var(--red)', padding: '10px 14px',
    borderRadius: 6, fontSize: 13, marginBottom: 16,
  },
  cardRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 14,
    marginBottom: 32,
  },
  statCard: {
    background: 'var(--surface-raised)',
    border: '1px solid var(--line)',
    borderRadius: 8,
    padding: '16px 18px',
  },
  statCardAccent: {
    background: 'var(--ink)',
    borderColor: 'var(--ink)',
  },
  statLabel: { fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600 },
  statValue: { fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 },
  section: { marginBottom: 32 },
  sectionHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: 700, margin: 0, fontFamily: 'var(--font-display)' },
  sectionNote: { fontSize: 12, color: 'var(--text-muted)' },
  chartCard: {
    background: 'var(--surface-raised)', border: '1px solid var(--line)', borderRadius: 8, padding: '16px 12px',
  },
  emptyChart: { padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 },
  periodToggle: { display: 'flex', gap: 6 },
  periodBtn: {
    padding: '6px 12px', fontSize: 12, fontWeight: 600,
    border: '1px solid var(--line-strong)', borderRadius: 20, background: 'transparent', color: 'var(--text-secondary)',
  },
  periodBtnActive: { background: 'var(--ink)', borderColor: 'var(--ink)', color: '#fff' },
  tableWrap: {
    background: 'var(--surface-raised)', border: '1px solid var(--line)', borderRadius: 8, overflow: 'hidden',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    textAlign: 'left', fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase',
    color: 'var(--text-muted)', padding: '12px 16px', borderBottom: '1px solid var(--line)', background: '#F4F2EC',
  },
  tr: { borderBottom: '1px solid var(--line)' },
  td: { padding: '12px 16px', fontSize: 13.5, verticalAlign: 'top' },
  subText: { fontSize: 12, color: 'var(--text-muted)', marginTop: 2 },
  rankBadge: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 12,
    color: 'var(--amber-deep)', background: 'var(--amber-soft)',
    width: 28, height: 22, borderRadius: 4,
  },
  rankPlain: { fontFamily: 'var(--font-mono)', fontSize: 12.5, color: 'var(--text-muted)' },
};
