import { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TextInput,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, radii } from '../theme/tokens';

export default function CatalogScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const { items, addItem, totalItems, totalAmount } = useCart();
  const { user, logout } = useAuth();

  useFocusEffect(
    useCallback(() => {
      fetchProducts();
    }, [])
  );

  const fetchProducts = async () => {
    setError('');
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load products');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchProducts();
  }, []);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const getQuantityInCart = (productId) => {
    const item = items.find((i) => i.productId === productId);
    return item ? item.quantity : 0;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hi, {user?.name?.split(' ')[0]}</Text>
          <Text style={styles.subGreeting}>Pick products to build an order</Text>
        </View>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logout}>Log out</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Search products…"
        placeholderTextColor={colors.textMuted}
        value={search}
        onChangeText={setSearch}
      />

      {error ? (
        <View style={styles.centerBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator color={colors.amber} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.amber} />}
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Text style={styles.emptyTitle}>No products found</Text>
              <Text style={styles.emptyText}>Check back later or pull to refresh.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const qty = getQuantityInCart(item._id);
            const isOutOfStock = item.stock <= 0;
            const atStockLimit = qty >= item.stock;

            return (
              <View style={[styles.productCard, isOutOfStock && styles.productCardDisabled]}>
                <View style={styles.productInfo}>
                  <View style={styles.nameRow}>
                    <Text style={styles.productName}>{item.name}</Text>
                    {isOutOfStock && (
                      <View style={styles.outOfStockBadge}>
                        <Text style={styles.outOfStockBadgeText}>Out of stock</Text>
                      </View>
                    )}
                  </View>
                  {item.description ? (
                    <Text style={styles.productDesc} numberOfLines={2}>{item.description}</Text>
                  ) : null}
                  <Text style={styles.productPrice}>
                    Rs {item.price.toLocaleString()} <Text style={styles.productUnit}>/ {item.unit}</Text>
                  </Text>
                  {!isOutOfStock && (
                    <Text style={[styles.stockText, item.stock <= 10 && styles.lowStockText]}>
                      {item.stock} {item.unit} in stock
                    </Text>
                  )}
                </View>
                <TouchableOpacity
                  style={[
                    styles.addButton,
                    qty > 0 && styles.addButtonActive,
                    (isOutOfStock || atStockLimit) && styles.addButtonDisabled,
                  ]}
                  onPress={() => addItem(item)}
                  disabled={isOutOfStock || atStockLimit}
                >
                  <Text
                    style={[
                      styles.addButtonText,
                      qty > 0 && styles.addButtonTextActive,
                      (isOutOfStock || atStockLimit) && styles.addButtonTextDisabled,
                    ]}
                  >
                    {isOutOfStock ? 'Unavailable' : qty > 0 ? `${qty} added` : 'Add'}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          }}
        />
      )}

      {totalItems > 0 && (
        <TouchableOpacity style={styles.cartBar} onPress={() => navigation.navigate('Cart')}>
          <View>
            <Text style={styles.cartBarCount}>{totalItems} item{totalItems > 1 ? 's' : ''}</Text>
            <Text style={styles.cartBarTotal}>Rs {totalAmount.toLocaleString()}</Text>
          </View>
          <Text style={styles.cartBarAction}>Review order →</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface, position: 'relative', height: '100%' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  greeting: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  subGreeting: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  logout: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
  searchInput: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.md,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: 11,
    fontSize: 14,
    borderWidth: 1,
    borderColor: colors.line,
  },
  listContent: { paddingHorizontal: spacing.xl, paddingBottom: 100 },
  productCard: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceRaised,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  productInfo: { flex: 1, marginRight: spacing.md },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: 3, flexWrap: 'wrap' },
  productName: { fontSize: 15.5, fontWeight: '700', color: colors.textPrimary },
  productDesc: { fontSize: 12.5, color: colors.textSecondary, marginBottom: 6 },
  productPrice: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  productUnit: { fontSize: 12, fontWeight: '400', color: colors.textMuted },
  stockText: { fontSize: 11.5, color: colors.textMuted, marginTop: 4 },
  lowStockText: { color: colors.amberDeep, fontWeight: '600' },
  productCardDisabled: { opacity: 0.6 },
  outOfStockBadge: {
    backgroundColor: colors.redSoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  outOfStockBadgeText: { fontSize: 10.5, fontWeight: '700', color: colors.red, textTransform: 'uppercase' },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radii.sm,
    borderWidth: 1.5,
    borderColor: colors.ink,
  },
  addButtonActive: {
    backgroundColor: colors.ink,
  },
  addButtonDisabled: {
    borderColor: colors.lineStrong,
    backgroundColor: colors.surface,
  },
  addButtonText: { fontSize: 13, fontWeight: '700', color: colors.ink },
  addButtonTextActive: { color: colors.white },
  addButtonTextDisabled: { color: colors.textMuted },
  centerBox: { padding: 60, alignItems: 'center' },
  errorText: { color: colors.red, fontSize: 14 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  emptyText: { fontSize: 13, color: colors.textMuted },
  cartBar: {
    position: 'absolute',
    bottom: spacing.lg,
    left: spacing.xl,
    right: spacing.xl,
    backgroundColor: colors.ink,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  cartBarCount: { color: '#B7B3A6', fontSize: 11.5, fontWeight: '600' },
  cartBarTotal: { color: colors.white, fontSize: 16, fontWeight: '700' },
  cartBarAction: { color: colors.amber, fontSize: 13.5, fontWeight: '700' },
});