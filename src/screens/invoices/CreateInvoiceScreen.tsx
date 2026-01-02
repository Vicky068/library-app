import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import Toast from 'react-native-toast-message';
import { paymentService } from '../../services/paymentService';
import { userService } from '../../services/userService';
import { User } from '../../types';
import Button from '../../components/common/Button';
import { COLORS, SPACING, FONT_SIZES } from '../../constants/theme';

const CreateInvoiceScreen: React.FC = () => {
  const navigation = useNavigation();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const usersData = await userService.getUsers();
      // Filter users who have a plan
      const usersWithPlan = usersData.filter(u => u.planId);
      setUsers(usersWithPlan);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load users');
    } finally {
      setIsLoadingData(false);
    }
  };

  const selectedUser = users.find(u => u._id === selectedUserId);
  const userPlan = selectedUser && typeof selectedUser.planId === 'object' ? selectedUser.planId : null;

  const handleSubmit = async () => {
    if (!selectedUserId) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please select a user',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const invoice = await paymentService.createInvoice(selectedUserId);
      Toast.show({
        type: 'success',
        text1: 'Invoice Created',
        text2: `Invoice: ${invoice.invoiceNumber}`,
      });
      setTimeout(() => navigation.goBack(), 1000);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Failed to Create Invoice',
        text2: error.message || 'An error occurred',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingData) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.infoText}>
        Select a user to create an invoice for next month. The invoice will use the user's current plan.
      </Text>

      <View style={styles.pickerContainer}>
        <Text style={styles.label}>Select User *</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={selectedUserId}
            onValueChange={(value) => setSelectedUserId(value)}
          >
            <Picker.Item label="-- Select User --" value="" />
            {users.map((user) => (
              <Picker.Item 
                key={user._id} 
                label={`${user.name} (${user.contact})`} 
                value={user._id} 
              />
            ))}
          </Picker>
        </View>
      </View>

      {userPlan && (
        <View style={styles.planInfo}>
          <Text style={styles.infoLabel}>User's Current Plan:</Text>
          <Text style={styles.infoText}>Plan: {userPlan.planName}</Text>
          <Text style={styles.infoText}>Type: {userPlan.seatType}</Text>
          <Text style={styles.infoText}>Duration: {userPlan.durationInDays} days</Text>
          <Text style={[styles.infoText, styles.amount]}>
            Amount: ₹{userPlan.price}
          </Text>
          <Text style={styles.noteText}>
            * Invoice will be generated for next month with this plan
          </Text>
        </View>
      )}

      <Button
        title="Create Invoice for Next Month"
        onPress={handleSubmit}
        isLoading={isSubmitting}
        disabled={!selectedUserId}
        style={styles.button}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: SPACING.md,
  },
  infoText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    lineHeight: 20,
  },
  pickerContainer: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    fontWeight: '500',
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
  },
  planInfo: {
    backgroundColor: COLORS.primaryLight + '20',
    padding: SPACING.md,
    borderRadius: 8,
    marginBottom: SPACING.md,
  },
  infoLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  amount: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.success,
    marginTop: SPACING.xs,
  },
  noteText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginTop: SPACING.sm,
  },
  button: {
    marginTop: SPACING.lg,
  },
});

export default CreateInvoiceScreen;
