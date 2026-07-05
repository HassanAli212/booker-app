import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useCart } from '../context/CartContext';
import api from '../api/client';
import { colors, spacing, radii } from '../theme/tokens';

export default function ShopkeeperDetailsScreen({ navigation }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedSummary, setSubmittedSummary] = useState(null);
  const { items, totalAmount, clearCart } = useCart();

  const handleSubmit = async () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError('Shopkeeper name, phone and address are all required');
      return;
    }
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        shopkeeper: { name: name.trim(), phone: phone.trim(), address: address.trim() },
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        notes: notes.trim(),
      };

      await api.post('/orders', payload);

      // Capture summary before clearing the cart, so the confirmation screen
      // can still show what was ordered.
      setSubmittedSummary({ shopName: name.trim(), total: totalAmount, itemCount: items.length });
      clearCart();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedSummary) {
    return (
      <View style={styles.successContainer}>
        <View style={styles.successIcon}>
          <Text style={styles.successIconText}>✓</Text>
        </View>
        <Text style={styles.successTitle}>Order submitted</Text>
        <Text style={styles.successText}>
          The order for {submittedSummary.shopName} ({submittedSummary.itemCount} item
          {submittedSummary.itemCount > 1 ? 's' : ''}, Rs {submittedSummary.total.toLocaleString()})
          has been sent to the admin for processing.
        </Text>
        <TouchableOpacity
          style={styles.submitButton}
          onPress={() => navigation.navigate('Catalog')}
        >
          <Text style={styles.submitButtonText}>Back to catalog</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Shopkeeper details</Text>
      <Text style={styles.subtitle}>Who is this order for?</Text>

      <View style={styles.form}>
        <Text style={styles.label}>Shop / shopkeeper name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="e.g. Al-Falah General Store"
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.label}>Phone number</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          placeholder="03XX-XXXXXXX"
          placeholderTextColor={colors.textMuted}
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>Address</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={address}
          onChangeText={setAddress}
          placeholder="Shop address / area / landmark"
          placeholderTextColor={colors.textMuted}
          multiline
          numberOfLines={3}
        />

        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Anything the admin should know about this order"
          placeholderTextColor={colors.textMuted}
          multiline
          numberOfLines={2}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Order total</Text>
        <Text style={styles.summaryValue}>Rs {totalAmount.toLocaleString()}</Text>
      </View>

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={submitting}>
        {submitting ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <Text style={styles.submitButtonText}>Submit order</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.xl, paddingBottom: spacing.xxl },
  title: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
  subtitle: { fontSize: 13.5, color: colors.textSecondary, marginBottom: spacing.xl },
  form: { gap: 2 },
  label: { fontSize: 12.5, fontWeight: '600', color: colors.textSecondary, marginBottom: spacing.xs, marginTop: spacing.md },
  input: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    fontSize: 14.5,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.line,
  },
  textArea: { minHeight: 70, textAlignVertical: 'top' },
  error: {
    color: colors.red,
    fontSize: 13,
    marginTop: spacing.md,
    backgroundColor: colors.redSoft,
    padding: spacing.sm,
    borderRadius: radii.sm,
  },
  summaryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.ink,
    borderRadius: radii.md,
    padding: spacing.lg,
    marginTop: spacing.xl,
  },
  summaryLabel: { color: '#B7B3A6', fontSize: 13.5, fontWeight: '600' },
  summaryValue: { color: colors.white, fontSize: 18, fontWeight: '700' },
  submitButton: {
    backgroundColor: colors.amber,
    borderRadius: radii.sm,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  submitButtonText: { color: colors.ink, fontSize: 15, fontWeight: '700' },
  successContainer: {
    flex: 1,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  successIconText: { fontSize: 28, color: colors.green, fontWeight: '700' },
  successTitle: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.sm },
  successText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 20,
  },
});