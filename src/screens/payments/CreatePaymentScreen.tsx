import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import Toast from 'react-native-toast-message';
import { paymentService } from '../../services/paymentService';
import { userService } from '../../services/userService';
import { planService } from '../../services/planService';
import { User, Plan } from '../../types';
import Button from '../../components/common/Button';
import { COLORS, SPACING, FONT_SIZES } from '../../constants/theme';
import { PAYMENT_METHODS } from '../../constants';
import { formatCurrency } from '../../utils/helpers';

const CreatePaymentScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as any;
  
  const [users, setUsers] = useState<User[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    userId: params?.prefilledUserId || '',
    planId: params?.prefilledPlanId || '',
    paymentMode: 'CASH' as 'CASH' | 'UPI' | 'CARD',
  });
  
  const [durationMonths, setDurationMonths] = useState<number>(1);
  const [customPrice, setCustomPrice] = useState<string>('');
  const [discount, setDiscount] = useState<string>('');
  const [offerDescription, setOfferDescription] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [usersData, plansData] = await Promise.all([
        userService.getUsers(),
        planService.getPlans(),
      ]);
      setUsers(usersData);
      setPlans(plansData.filter(p => p.availableSeats > 0));
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setIsLoadingData(false);
    }
  };

  const selectedPlan = plans.find(p => p._id === formData.planId);

  const handleSubmit = async () => {
    if (!formData.userId || !formData.planId) {
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please select user and plan',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const priceValue = customPrice ? parseFloat(customPrice) : undefined;
      const discountValue = discount ? parseFloat(discount) : 0;
      
      const paymentData = {
        ...formData,
        customPrice: priceValue,
        discount: discountValue,
        offerDescription: offerDescription || undefined,
        durationMonths: durationMonths,
      };
      
      const payment = await paymentService.createPayment(paymentData);
      const invoice = typeof payment.invoiceId === 'object' ? payment.invoiceId : null;
      Toast.show({
        type: 'success',
        text1: 'Payment Created',
        text2: invoice 
          ? `Invoice: ${invoice.invoiceNumber}`
          : 'Payment processed successfully!',
      });
      setTimeout(() => navigation.goBack(), 1000);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Payment Failed',
        text2: error.message || 'Failed to process payment',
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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {(params?.prefilledUserId || params?.prefilledPlanId) && (
          <View style={styles.prefilledBanner}>
            <Text style={styles.prefilledText}>
              ✓ User and Plan information pre-filled from invoice
            </Text>
          </View>
        )}
        
        <View style={styles.pickerContainer}>
          <Text style={styles.label}>Select User *</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={formData.userId}
              onValueChange={(value) => setFormData({ ...formData, userId: value })}
            >
              <Picker.Item label="-- Select User --" value="" />
              {users.map((user) => (
                <Picker.Item key={user._id} label={`${user.name} (${user.contact})`} value={user._id} />
              ))}
            </Picker>
          </View>
        </View>

        <View style={styles.pickerContainer}>
          <Text style={styles.label}>Select Plan *</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={formData.planId}
              onValueChange={(value) => setFormData({ ...formData, planId: value })}
            >
              <Picker.Item label="-- Select Plan --" value="" />
              {plans.map((plan) => (
                <Picker.Item
                  key={plan._id}
                  label={`${plan.planName} - ${formatCurrency(plan.price)} (${plan.availableSeats} seats)`}
                  value={plan._id}
                />
              ))}
            </Picker>
          </View>
        </View>

        {selectedPlan && (
          <View style={styles.planInfo}>
            <Text style={styles.infoLabel}>Plan Details:</Text>
            <Text style={styles.infoText}>Seat Type: {selectedPlan.seatType}</Text>
            <Text style={styles.infoText}>Duration: {selectedPlan.durationInDays} days</Text>
            <Text style={[styles.infoText, styles.amount]}>
              Base Price: {formatCurrency(selectedPlan.price)}
            </Text>
          </View>
        )}

        {/* Duration Selection */}
        <View style={styles.sectionContainer}>
          <Text style={styles.label}>Payment Duration (Months) *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter duration in months (e.g., 1, 3, 6, 12)"
            placeholderTextColor={COLORS.textSecondary}
            keyboardType="numeric"
            value={durationMonths.toString()}
            onChangeText={(value) => {
              const num = parseInt(value) || 1;
              setDurationMonths(num > 0 ? num : 1);
            }}
          />
          <Text style={styles.durationNote}>
            Plan will be active for {durationMonths} month{durationMonths !== 1 ? 's' : ''} ({durationMonths * 30} days)
          </Text>
        </View>

        {/* Custom Price */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Custom Price (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder={selectedPlan ? `Base: ${formatCurrency(selectedPlan.price)}` : 'Enter custom price'}
            placeholderTextColor={COLORS.textSecondary}
            keyboardType="numeric"
            value={customPrice}
            onChangeText={setCustomPrice}
          />
        </View>

        {/* Discount */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Discount Amount</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter discount (₹)"
            placeholderTextColor={COLORS.textSecondary}
            keyboardType="numeric"
            value={discount}
            onChangeText={setDiscount}
          />
        </View>

        {/* Offer Description */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Offer/Note (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="e.g., New year offer, Referral discount"
            placeholderTextColor={COLORS.textSecondary}
            value={offerDescription}
            onChangeText={setOfferDescription}
            multiline
            numberOfLines={2}
          />
        </View>

        {/* Final Amount Display */}
        {selectedPlan && (
          <View style={styles.finalAmountContainer}>
            <Text style={styles.finalAmountLabel}>Total Amount</Text>
            <Text style={styles.finalAmountValue}>
              ₹{(() => {
                const basePrice = customPrice ? parseFloat(customPrice) : selectedPlan.price;
                const discountAmount = discount ? parseFloat(discount) : 0;
                return Math.max(0, basePrice - discountAmount);
              })()}
            </Text>
            <Text style={styles.durationNote}>
              for {durationMonths} {durationMonths === 1 ? 'month' : 'months'}
            </Text>
          </View>
        )}

        <View style={styles.pickerContainer}>
          <Text style={styles.label}>Payment Method *</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={formData.paymentMode}
              onValueChange={(value) => setFormData({ ...formData, paymentMode: value })}
            >
              {PAYMENT_METHODS.map((method) => (
                <Picker.Item key={method} label={method} value={method} />
              ))}
            </Picker>
          </View>
        </View>

        <Button
          title="Process Payment"
          onPress={handleSubmit}
          isLoading={isSubmitting}
          style={styles.button}
        />
      </ScrollView>
    </KeyboardAvoidingView>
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
  prefilledBanner: {
    backgroundColor: COLORS.success + '15',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.success,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderRadius: 8,
  },
  prefilledText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.success,
    fontWeight: '600',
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
  infoText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  amount: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.success,
    marginTop: SPACING.xs,
  },
  sectionContainer: {
    marginBottom: SPACING.md,
  },
  durationButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  durationButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
  },
  durationButtonActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  durationButtonText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  durationButtonTextActive: {
    color: COLORS.primary,
  },
  inputContainer: {
    marginBottom: SPACING.md,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  finalAmountContainer: {
    backgroundColor: COLORS.primary + '10',
    padding: SPACING.lg,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  finalAmountLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  finalAmountValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  durationNote: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  button: {
    marginTop: SPACING.lg,
  },
});

export default CreatePaymentScreen;