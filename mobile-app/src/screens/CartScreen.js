import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useCart } from '../context/CartContext';
import { colors, spacing, radii } from '../theme/tokens';

export default function CartScreen({ navigation }) {
  const { items, updateQuantity, removeItem, totalAmount, totalItems } = useCart();

  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptyText}>Go back and add products to start an order.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('Catalog')}>
          <Text style={styles.backButtonText}>Browse products</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.productId}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.itemCard}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemPrice}>Rs {item.price.toLocaleString()} / {item.unit}</Text>
            </View>

            <View style={styles.qtyControls}>
              <TouchableOpacity
                style={styles.qtyButton}
                onPress={() => updateQuantity(item.productId, item.quantity - 1)}
              >
                <Text style={styles.qtyButtonText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{item.quantity}</Text>
              <TouchableOpacity
                style={styles.qtyButton}
                onPress={() => updateQuantity(item.productId, item.quantity + 1)}
              >
                <Text style={styles.qtyButtonText}>+</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.itemSubtotal}>Rs {(item.price * item.quantity).toLocaleString()}</Text>

            <TouchableOpacity onPress={() => removeItem(item.productId)} style={styles.removeButton}>
              <Text style={styles.removeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>{totalItems} item{totalItems > 1 ? 's' : ''}</Text>
          <Text style={styles.totalValue}>Rs {totalAmount.toLocaleString()}</Text>
        </View>
        <TouchableOpacity
          style={styles.continueButton}
          onPress={() => navigation.navigate('ShopkeeperDetails')}
        >
          <Text style={styles.continueButtonText}>Continue to shopkeeper details</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface, position: 'relative', height: '100%' },
  listContent: { padding: spacing.xl, paddingBottom: 140 },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceRaised,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  itemInfo: { flex: 1.4 },
  itemName: { fontSize: 14.5, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
  itemPrice: { fontSize: 12, color: colors.textMuted },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  qtyButton: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyButtonText: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  qtyValue: { fontSize: 14, fontWeight: '700', minWidth: 22, textAlign: 'center' },
  itemSubtotal: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    width: 80,
    textAlign: 'right',
  },
  removeButton: { paddingLeft: spacing.sm },
  removeButtonText: { fontSize: 14, color: colors.textMuted },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surfaceRaised,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    padding: spacing.xl,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  totalLabel: { fontSize: 13.5, color: colors.textSecondary },
  totalValue: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
  continueButton: {
    backgroundColor: colors.ink,
    borderRadius: radii.sm,
    paddingVertical: 15,
    alignItems: 'center',
  },
  continueButtonText: { color: colors.white, fontSize: 14.5, fontWeight: '700' },
  emptyContainer: { flex: 1, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginBottom: 6 },
  emptyText: { fontSize: 13.5, color: colors.textMuted, textAlign: 'center', marginBottom: spacing.xl },
  backButton: {
    backgroundColor: colors.ink,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  backButtonText: { color: colors.white, fontSize: 14, fontWeight: '700' },
});