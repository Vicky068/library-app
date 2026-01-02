import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Invoice } from '../../types';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { COLORS, SPACING, FONT_SIZES } from '../../constants/theme';
import { formatCurrency } from '../../utils/helpers';
import { formatDateTime } from '../../utils/dateHelpers';
import { ROUTES } from '../../constants';
import { paymentService } from '../../services/paymentService';

const InvoiceDetailScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation<any>();
  const params = route.params as any;
  const [invoice, setInvoice] = useState<Invoice | null>(params?.invoice || null);
  const [isLoading, setIsLoading] = useState(!params?.invoice);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadInvoice = async () => {
      if (params?.invoiceId && !params?.invoice) {
        try {
          setIsLoading(true);
          const fetchedInvoice = await paymentService.getInvoiceById(params.invoiceId);
          setInvoice(fetchedInvoice);
        } catch (err: any) {
          setError(err.message || 'Failed to load invoice');
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };
    loadInvoice();
  }, [params?.invoiceId]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error || !invoice) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={COLORS.error} />
          <Text style={styles.errorText}>{error || 'Invoice not found'}</Text>
          <Button
            title="Go Back"
            onPress={() => navigation.goBack()}
            style={{ marginTop: SPACING.lg }}
          />
        </View>
      </View>
    );
  }

  const user = typeof invoice?.userId === 'object' ? invoice.userId : null;
  const plan = typeof invoice?.planId === 'object' ? invoice.planId : null;

  return (
    <ScrollView style={styles.container}>
      {/* Invoice Header */}
      <Card>
        <View style={styles.invoiceHeader}>
          <View style={styles.headerInfo}>
            <Text style={styles.headerLabel}>Invoice Number</Text>
            <Text style={styles.invoiceNumber}>{invoice.invoiceNumber}</Text>
          </View>
          <View style={styles.amountInfo}>
            <Text style={styles.amountLabel}>Amount</Text>
            <Text style={styles.amount}>{formatCurrency(invoice.amount)}</Text>
          </View>
        </View>
      </Card>

      {/* Issue Date */}
      <Card>
        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
          <View style={styles.infoTextContainer}>
            <Text style={styles.infoLabel}>Issued Date</Text>
            <Text style={styles.infoValue}>{formatDateTime(invoice.issuedDate)}</Text>
          </View>
        </View>
      </Card>

      {/* Customer Information */}
      {user && (
        <Card>
          <View style={styles.cardHeader}>
            <Ionicons name="person" size={22} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Customer Information</Text>
          </View>
          <View style={styles.cardDivider} />
          
          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={18} color={COLORS.textSecondary} />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Name</Text>
              <Text style={styles.infoValue}>{user.name}</Text>
            </View>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="call-outline" size={18} color={COLORS.textSecondary} />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Contact</Text>
              <Text style={styles.infoValue}>{user.contact}</Text>
            </View>
          </View>
          
          {user.email && (
            <View style={styles.infoRow}>
              <Ionicons name="mail-outline" size={18} color={COLORS.textSecondary} />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{user.email}</Text>
              </View>
            </View>
          )}
          
          {user.permanentAddress && (
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={18} color={COLORS.textSecondary} />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Permanent Address</Text>
                <Text style={styles.infoValue}>{user.permanentAddress}</Text>
              </View>
            </View>
          )}
          
          {user.localAddress && (
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={18} color={COLORS.textSecondary} />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Local Address</Text>
                <Text style={styles.infoValue}>{user.localAddress}</Text>
              </View>
            </View>
          )}
          
          {user.seatNumber && (
            <View style={styles.infoRow}>
              <Ionicons name="easel-outline" size={18} color={COLORS.textSecondary} />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Seat Number</Text>
                <Text style={styles.infoValue}>{user.seatNumber}</Text>
              </View>
            </View>
          )}
        </Card>
      )}

      {/* Plan Details */}
      {plan && (
        <Card>
          <View style={styles.cardHeader}>
            <Ionicons name="pricetag" size={22} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Plan Details</Text>
          </View>
          <View style={styles.cardDivider} />
          
          <View style={styles.infoRow}>
            <Ionicons name="bookmark-outline" size={18} color={COLORS.textSecondary} />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Plan Name</Text>
              <Text style={styles.infoValue}>{plan.planName}</Text>
            </View>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="cube-outline" size={18} color={COLORS.textSecondary} />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Seat Type</Text>
              <Text style={styles.infoValue}>{plan.seatType}</Text>
            </View>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={18} color={COLORS.textSecondary} />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Duration</Text>
              <Text style={styles.infoValue}>{plan.durationInDays} days</Text>
            </View>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="cash-outline" size={18} color={COLORS.textSecondary} />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Price</Text>
              <Text style={[styles.infoValue, styles.priceValue]}>{formatCurrency(plan.price)}</Text>
            </View>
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
  invoiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerInfo: {
    flex: 1,
  },
  headerLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  invoiceNumber: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  amountInfo: {
    alignItems: 'flex-end',
  },
  amountLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  amount: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.success,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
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
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  infoLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  priceValue: {
    color: COLORS.success,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.error,
    marginTop: SPACING.md,
    fontWeight: '600',
  },
});

export default InvoiceDetailScreen;
