import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, Text, TouchableOpacity, Alert } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Picker } from '@react-native-picker/picker';
import { paymentService } from '../../services/paymentService';
import { userService } from '../../services/userService';
import { Invoice, User } from '../../types';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { COLORS, SPACING, FONT_SIZES } from '../../constants/theme';
import { ROUTES } from '../../constants';
import { formatCurrency } from '../../utils/helpers';
import { formatDate } from '../../utils/dateHelpers';
import { InvoicesStackParamList } from '../../navigation/InvoicesNavigator';

type NavigationProp = NativeStackNavigationProp<InvoicesStackParamList, typeof ROUTES.INVOICES_LIST>;

const InvoicesListScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterInvoices();
  }, [selectedUserId, invoices]);

  const loadData = async () => {
    try {
      const [invoicesData, usersData] = await Promise.all([
        paymentService.getInvoices(),
        userService.getUsers(),
      ]);
      setInvoices(invoicesData);
      setFilteredInvoices(invoicesData);
      setUsers(usersData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const filterInvoices = () => {
    if (selectedUserId === 'all') {
      setFilteredInvoices(invoices);
    } else {
      const filtered = invoices.filter((invoice) => {
        const user = typeof invoice.userId === 'object' ? invoice.userId : null;
        return user?._id === selectedUserId;
      });
      setFilteredInvoices(filtered);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const navigateToInvoiceDetail = (invoice: Invoice) => {
    navigation.navigate(ROUTES.INVOICE_DETAIL, { invoiceId: invoice._id });
  };

  const navigateToCreatePayment = () => {
    navigation.navigate(ROUTES.CREATE_INVOICE as never);
  };

  const handleDeleteInvoice = (invoice: Invoice) => {
    const user = typeof invoice.userId === 'object' ? invoice.userId : null;
    Alert.alert(
      'Delete Invoice',
      `Are you sure you want to delete invoice ${invoice.invoiceNumber} for ${user?.name || 'Unknown User'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await paymentService.deleteInvoice(invoice._id);
              Toast.show({
                type: 'success',
                text1: 'Invoice Deleted',
                text2: 'Invoice has been deleted successfully',
              });
              loadData();
            } catch (error: any) {
              Toast.show({
                type: 'error',
                text1: 'Delete Failed',
                text2: error.message || 'Failed to delete invoice',
              });
            }
          },
        },
      ]
    );
  };

  const renderInvoice = ({ item }: { item: Invoice }) => {
    const user = typeof item.userId === 'object' ? item.userId : null;
    const plan = typeof item.planId === 'object' ? item.planId : null;

    return (
      <Card onPress={() => navigateToInvoiceDetail(item)}>
        <View style={styles.cardContainer}>
          <View style={styles.cardContent}>
            <View style={styles.invoiceHeader}>
              <View style={styles.infoRow}>
                <Ionicons name="document-text" size={20} color={COLORS.primary} />
                <Text style={styles.invoiceNumber}>{item.invoiceNumber}</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="cash" size={18} color={COLORS.success} />
                <Text style={styles.amount}>{formatCurrency(item.amount)}</Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="person" size={16} color={COLORS.textSecondary} />
              <Text style={styles.userName}>{user?.name || 'Unknown User'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="pricetag" size={14} color={COLORS.textSecondary} />
              <Text style={styles.planName}>{plan?.planName || 'Unknown Plan'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="calendar" size={14} color={COLORS.textSecondary} />
              <Text style={styles.date}>Issued: {formatDate(item.issuedDate)}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteInvoice(item)}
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
                <Text style={styles.filterTitle}>Filter Invoices</Text>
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
        data={filteredInvoices}
        renderItem={renderInvoice}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <EmptyState
            message="No invoices found"
            actionLabel="Create Invoice"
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
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.error + '15',
    borderRadius: 6,
  },
  clearText: {
    fontSize: FONT_SIZES.sm,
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
  cardContainer: {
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
  invoiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  invoiceNumber: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: SPACING.xs,
  },
  amount: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.success,
    marginLeft: SPACING.xs,
  },
  userName: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    marginLeft: SPACING.xs,
  },
  planName: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    marginLeft: SPACING.xs,
  },
  date: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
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

export default InvoicesListScreen;
