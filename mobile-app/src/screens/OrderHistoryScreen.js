import { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api from '../api/client';
import StatusStamp from '../components/StatusStamp';
import { colors, spacing, radii } from '../theme/tokens';

export default function OrderHistoryScreen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  useFocusEffect(
    useCallback(() => {
      fetchOrders();
    }, [])
  );

  const fetchOrders = async () => {
    setError('');
    try {
      const { data } = await api.get('/orders/my');
      setOrders(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchOrders();
  }, []);

  const handleCancel = async (orderId) => {
    setCancellingId(orderId);
    setError('');
    try {
      const { data } = await api.put(`/orders/${orderId}/cancel`);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data : o)));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel order');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator color={colors.amber} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Your orders</Text>
        <Text style={styles.subtitle}>Track the orders you have submitted.</Text>
      </View>

      {error ? <Text style={styles.inlineError}>{error}</Text> : null}

      {error && orders.length === 0 ? (
        <View style={styles.centerBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.amber} />}
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Text style={styles.emptyTitle}>No orders yet</Text>
              <Text style={styles.emptyText}>Orders you submit will show up here.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.orderCard}>
              <View style={styles.orderTop}>
                <Text style={styles.orderId}>#{item._id.slice(-6).toUpperCase()}</Text>
                <StatusStamp status={item.status} />
              </View>
              <Text style={styles.shopName}>{item.shopkeeper.name}</Text>
              <Text style={styles.shopAddress}>{item.shopkeeper.address}</Text>
              <View style={styles.orderFooter}>
                <Text style={styles.orderItems}>{item.items.length} item{item.items.length > 1 ? 's' : ''}</Text>
                <Text style={styles.orderTotal}>Rs {item.totalAmount.toLocaleString()}</Text>
              </View>
              <Text style={styles.orderDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>

              {item.status === 'pending' && (
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => handleCancel(item._id)}
                  disabled={cancellingId === item._id}
                >
                  {cancellingId === item._id ? (
                    <ActivityIndicator size="small" color={colors.red} />
                  ) : (
                    <Text style={styles.cancelButtonText}>Cancel order</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.md },
  title: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  listContent: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  orderCard: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  orderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  orderId: { fontSize: 12.5, fontWeight: '700', color: colors.textMuted },
  shopName: { fontSize: 15.5, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
  shopAddress: { fontSize: 12.5, color: colors.textSecondary, marginBottom: spacing.sm },
  orderFooter: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  orderItems: { fontSize: 12.5, color: colors.textMuted },
  orderTotal: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  orderDate: { fontSize: 11, color: colors.textMuted },
  cancelButton: {
    marginTop: spacing.md,
    paddingVertical: 9,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.redSoft,
    alignItems: 'center',
  },
  cancelButtonText: { fontSize: 12.5, fontWeight: '700', color: colors.red },
  inlineError: {
    color: colors.red,
    fontSize: 12.5,
    backgroundColor: colors.redSoft,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.sm,
    padding: spacing.sm,
    borderRadius: radii.sm,
  },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  errorText: { color: colors.red, fontSize: 14 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  emptyText: { fontSize: 13, color: colors.textMuted },
});