import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Text, Alert } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Picker } from '@react-native-picker/picker';
import { paymentService } from '../../services/paymentService';
import { userService } from '../../services/userService';
import { Payment, User } from '../../types';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { COLORS, SPACING, FONT_SIZES } from '../../constants/theme';
import { ROUTES } from '../../constants';
import { formatCurrency } from '../../utils/helpers';
import { formatDate } from '../../utils/dateHelpers';
import { PaymentsStackParamList } from '../../navigation/PaymentsNavigator';
import Toast from 'react-native-toast-message';

type NavigationProp = NativeStackNavigationProp<PaymentsStackParamList, typeof ROUTES.PAYMENTS_LIST>;

const PaymentsListScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [filteredPayments, setFilteredPayments] = useState<Payment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterPayments();
  }, [selectedUserId, payments]);

  const loadData = async () => {
    try {
      const [paymentsData, usersData] = await Promise.all([
        paymentService.getPayments(),
        userService.getUsers(),
      ]);
      setPayments(paymentsData);
      setFilteredPayments(paymentsData);
      setUsers(usersData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const filterPayments = () => {
    if (selectedUserId === 'all') {
      setFilteredPayments(payments);
    } else {
      const filtered = payments.filter((payment) => {
        const user = typeof payment.userId === 'object' ? payment.userId : null;
        return user?._id === selectedUserId;
      });
      setFilteredPayments(filtered);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const navigateToCreatePayment = () => {
    navigation.navigate(ROUTES.CREATE_PAYMENT as never);
  };

  const navigateToPaymentDetail = (payment: Payment) => {
    navigation.navigate(ROUTES.PAYMENT_DETAIL, { payment });
  };

  const handleDeletePayment = (payment: Payment) => {
    const user = typeof payment.userId === 'object' ? payment.userId : null;
    Alert.alert(
      'Delete Payment',
      `Are you sure you want to delete this payment for ${user?.name || 'Unknown User'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await paymentService.deletePayment(payment._id);
              Toast.show({
                type: 'success',
                text1: 'Payment Deleted',
                text2: 'Payment has been deleted successfully',
              });
              loadData();
            } catch (error: any) {
              Toast.show({
                type: 'error',
                text1: 'Delete Failed',
                text2: error.message || 'Failed to delete payment',
              });
            }
          },
        },
      ]
    );
  };

  const renderPayment = ({ item }: { item: Payment }) => {
    const user = typeof item.userId === 'object' ? item.userId : null;
    const plan = typeof item.planId === 'object' ? item.planId : null;
    const invoice = typeof item.invoiceId === 'object' ? item.invoiceId : null;
    
    return (
      <Card onPress={() => navigateToPaymentDetail(item)}>
        <View style={styles.cardHeader}>
          <View style={styles.cardContent}>
            <View style={styles.infoRow}>
              <Ionicons name="person" size={18} color={COLORS.primary} />
              <Text style={styles.userName}>{user?.name || 'Unknown User'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="pricetag" size={16} color={COLORS.textSecondary} />
              <Text style={styles.planName}>{plan?.planName || 'Unknown Plan'}</Text>
            </View>
            <View style={styles.paymentInfo}>
              <View style={styles.amountRow}>
                <Ionicons name="cash" size={20} color={COLORS.success} />
                <Text style={styles.amount}>{formatCurrency(item.amount)}</Text>
              </View>
              <View style={styles.methodRow}>
                <Ionicons name="card" size={16} color={COLORS.primary} />
                <Text style={styles.method}>{item.paymentMode}</Text>
              </View>
            </View>
            <View style={styles.statusRow}>
              <Text style={[styles.status, item.status === 'PAID' ? styles.paidStatus : styles.pendingStatus]}>
                {item.status}
              </Text>
              <View style={styles.dateRow}>
                <Ionicons name="calendar" size={14} color={COLORS.textSecondary} />
                <Text style={styles.date}>{formatDate(item.paidAt)}</Text>
              </View>
            </View>
            {invoice && (
              <View style={styles.infoRow}>
                <Ionicons name="document-text" size={14} color={COLORS.info} />
                <Text style={styles.invoice}>Invoice: {invoice.invoiceNumber}</Text>
              </View>
            )}
          </View>
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={() => handleDeletePayment(item)}
          >
            <Ionicons name="trash-outline" size={22} color={COLORS.error} />
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.filterSection}>
        <Card>
          <View style={styles.filterContent}>
            <View style={styles.filterHeader}>
              <View style={styles.filterTitleRow}>
                <Ionicons name="funnel-outline" size={20} color={COLORS.primary} />
                <Text style={styles.filterTitle}>Filter Payments</Text>
              </View>
              {selectedUserId !== 'all' && (
                <TouchableOpacity 
                  onPress={() => setSelectedUserId('all')}
                  style={styles.clearButton}
                >
                  <Text style={styles.clearText}>Clear</Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.pickerContainer}>
              <Text style={styles.pickerLabel}>Select User</Text>
              <View style={styles.pickerWrapper}>
                <Ionicons name="person-outline" size={18} color={COLORS.textSecondary} style={styles.pickerIcon} />
                <Picker
                  selectedValue={selectedUserId}
                  onValueChange={(value) => setSelectedUserId(value)}
                  style={styles.picker}
                  dropdownIconColor={COLORS.primary}
                >
                  <Picker.Item label="All Users" value="all" />
                  {users.map((user) => (
                    <Picker.Item key={user._id} label={user.name} value={user._id} />
                  ))}
                </Picker>
              </View>
            </View>
          </View>
        </Card>
      </View>
      <FlatList
        data={filteredPayments}
        renderItem={renderPayment}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <EmptyState
            message="No payments found"
            actionLabel="Create Payment"
            onAction={navigateToCreatePayment}
          />
        }
      />
      
      <TouchableOpacity style={styles.fab} onPress={navigateToCreatePayment}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  filterSection: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    backgroundColor: COLORS.background,
  },
  filterContent: {
    gap: SPACING.sm,
  },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  filterTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  filterTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: SPACING.xs,
  },
  clearButton: {
    paddingHorizontal: SPACING.xs,
    paddingVertical: 4,
    backgroundColor: COLORS.error + '15',
    borderRadius: 4,
  },
  clearText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.error,
  },
  pickerContainer: {
    gap: SPACING.xs,
  },
  pickerLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  pickerWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingLeft: SPACING.sm,
    overflow: 'hidden',
  },
  pickerIcon: {
    marginRight: SPACING.xs,
  },
  picker: {
    flex: 1,
    height: 50,
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.md,
    fontWeight: '500',
  },
  list: {
    padding: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  cardContent: {
    flex: 1,
  },
  deleteButton: {
    padding: SPACING.xs,
    marginLeft: SPACING.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  userName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginLeft: SPACING.xs,
  },
  planName: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  paymentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amount: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.success,
    marginLeft: SPACING.xs,
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  method: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    fontWeight: '500',
    marginLeft: SPACING.xs,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  status: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 4,
  },
  paidStatus: {
    backgroundColor: COLORS.success + '20',
    color: COLORS.success,
  },
  pendingStatus: {
    backgroundColor: COLORS.warning + '20',
    color: COLORS.warning,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  date: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  invoice: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.info,
    marginLeft: SPACING.xs,
  },
  fab: {
    position: 'absolute',
    right: SPACING.lg,
    bottom: SPACING.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  fabText: {
    fontSize: 24,
    color: COLORS.textWhite,
  },
});

export default PaymentsListScreen;
