import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Payment } from '../../types';
import Card from '../../components/common/Card';
import { COLORS, SPACING, FONT_SIZES } from '../../constants/theme';
import { formatCurrency } from '../../utils/helpers';
import { formatDateTime } from '../../utils/dateHelpers';
import { ROUTES } from '../../constants';

const PaymentDetailScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation<any>();
  const payment = (route.params as any)?.payment as Payment;

  const user = typeof payment.userId === 'object' ? payment.userId : null;
  const plan = typeof payment.planId === 'object' ? payment.planId : null;
  const invoice = typeof payment.invoiceId === 'object' ? payment.invoiceId : null;

  const handleViewInvoice = () => {
    if (invoice && invoice._id) {
      navigation.getParent()?.navigate(ROUTES.INVOICES_STACK, {
        screen: ROUTES.INVOICE_DETAIL,
        params: { invoiceId: invoice._id },
      });
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Amount Card */}
      <Card>
        <View style={styles.amountSection}>
          <View style={styles.amountRow}>
            <View style={styles.amountInfo}>
              <Text style={styles.amountLabel}>Payment Amount</Text>
              <Text style={styles.amountValue}>{formatCurrency(payment.amount)}</Text>
            </View>
            <View style={[styles.statusBadge, payment.status === 'PAID' ? styles.paidBadge : styles.pendingBadge]}>
              <Ionicons 
                name={payment.status === 'PAID' ? 'checkmark-circle' : 'time-outline'} 
                size={18} 
                color={payment.status === 'PAID' ? COLORS.success : COLORS.warning} 
              />
              <Text style={[styles.statusText, payment.status === 'PAID' ? styles.paidText : styles.pendingText]}>
                {payment.status}
              </Text>
            </View>
          </View>
        </View>
      </Card>

      {/* Payment Details */}
      <Card>
        <View style={styles.cardHeader}>
          <Ionicons name="information-circle" size={20} color={COLORS.primary} />
          <Text style={styles.cardTitle}>Payment Details</Text>
        </View>
        <View style={styles.cardDivider} />
        
        <View style={styles.infoRow}>
          <View style={styles.infoLabel}>
            <Ionicons name="calendar-outline" size={18} color={COLORS.textSecondary} />
            <Text style={styles.label}>Payment Date</Text>
          </View>
          <Text style={styles.value}>{formatDateTime(payment.paidAt)}</Text>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.infoLabel}>
            <Ionicons name="wallet-outline" size={18} color={COLORS.textSecondary} />
            <Text style={styles.label}>Payment Method</Text>
          </View>
          <Text style={styles.value}>{payment.paymentMode}</Text>
        </View>
      </Card>

      {/* Invoice Card */}
      {invoice && (
        <TouchableOpacity onPress={handleViewInvoice}>
          <Card>
            <View style={styles.cardHeader}>
              <Ionicons name="document-text-outline" size={20} color={COLORS.primary} />
              <Text style={styles.cardTitle}>Invoice Details</Text>
              <View style={{ flex: 1 }} />
              <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
            </View>
            <View style={styles.cardDivider} />
            
            <View style={styles.infoRow}>
              <View style={styles.infoLabel}>
                <Ionicons name="receipt-outline" size={18} color={COLORS.textSecondary} />
                <Text style={styles.label}>Invoice Number</Text>
              </View>
              <Text style={styles.value}>{invoice.invoiceNumber}</Text>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoLabel}>
                <Ionicons name="cash-outline" size={18} color={COLORS.textSecondary} />
                <Text style={styles.label}>Amount</Text>
              </View>
              <Text style={styles.value}>{formatCurrency(invoice.amount)}</Text>
            </View>

            <View style={styles.viewInvoiceHint}>
              <Text style={styles.viewInvoiceText}>Tap to view full invoice</Text>
            </View>
          </Card>
        </TouchableOpacity>
      )}

      {/* User Information */}
      {user && (
        <Card>
          <View style={styles.cardHeader}>
            <Ionicons name="person-outline" size={20} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Customer Information</Text>
          </View>
          <View style={styles.cardDivider} />
          
          <View style={styles.infoRow}>
            <View style={styles.infoLabel}>
              <Ionicons name="person" size={18} color={COLORS.textSecondary} />
              <Text style={styles.label}>Name</Text>
            </View>
            <Text style={styles.value}>{user.name}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <View style={styles.infoLabel}>
              <Ionicons name="call-outline" size={18} color={COLORS.textSecondary} />
              <Text style={styles.label}>Contact</Text>
            </View>
            <Text style={styles.value}>{user.contact}</Text>
          </View>
          
          {user.email && (
            <View style={styles.infoRow}>
              <View style={styles.infoLabel}>
                <Ionicons name="mail-outline" size={18} color={COLORS.textSecondary} />
                <Text style={styles.label}>Email</Text>
              </View>
              <Text style={styles.value}>{user.email}</Text>
            </View>
          )}

          {user.seatNumber && (
            <View style={styles.infoRow}>
              <View style={styles.infoLabel}>
                <Ionicons name="location-outline" size={18} color={COLORS.textSecondary} />
                <Text style={styles.label}>Seat Number</Text>
              </View>
              <Text style={styles.value}>{user.seatNumber}</Text>
            </View>
          )}
        </Card>
      )}

      {/* Plan Information */}
      {plan && (
        <Card>
          <View style={styles.cardHeader}>
            <Ionicons name="pricetag-outline" size={20} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Plan Information</Text>
          </View>
          <View style={styles.cardDivider} />
          
          <View style={styles.infoRow}>
            <View style={styles.infoLabel}>
              <Ionicons name="bookmark-outline" size={18} color={COLORS.textSecondary} />
              <Text style={styles.label}>Plan Name</Text>
            </View>
            <Text style={styles.value}>{plan.planName}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <View style={styles.infoLabel}>
              <Ionicons name="albums-outline" size={18} color={COLORS.textSecondary} />
              <Text style={styles.label}>Seat Type</Text>
            </View>
            <Text style={styles.value}>{plan.seatType}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <View style={styles.infoLabel}>
              <Ionicons name="time-outline" size={18} color={COLORS.textSecondary} />
              <Text style={styles.label}>Duration</Text>
            </View>
            <Text style={styles.value}>{plan.durationInDays} days</Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoLabel}>
              <Ionicons name="cash-outline" size={18} color={COLORS.textSecondary} />
              <Text style={styles.label}>Plan Price</Text>
            </View>
            <Text style={styles.value}>{formatCurrency(plan.price)}</Text>
          </View>
        </Card>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
  },
  amountSection: {
    paddingVertical: SPACING.xs,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amountInfo: {
    flex: 1,
  },
  amountLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  amountValue: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.success,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
    gap: SPACING.xs,
  },
  paidBadge: {
    backgroundColor: COLORS.success + '15',
  },
  pendingBadge: {
    backgroundColor: COLORS.warning + '15',
  },
  statusText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
  paidText: {
    color: COLORS.success,
  },
  pendingText: {
    color: COLORS.warning,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  cardTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: SPACING.sm,
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  infoLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
  value: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    fontWeight: '600',
    textAlign: 'right',
    flex: 1,
  },
  viewInvoiceHint: {
    marginTop: SPACING.xs,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: 'center',
  },
  viewInvoiceText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
});

export default PaymentDetailScreen;
