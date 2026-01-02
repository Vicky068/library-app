import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import Toast from 'react-native-toast-message';
import { planService } from '../../services/planService';
import { Plan } from '../../types';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { COLORS, SPACING, FONT_SIZES } from '../../constants/theme';
import { PLAN_TYPES } from '../../constants';

const EditPlanScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const plan = (route.params as any)?.plan as Plan;

  const [formData, setFormData] = useState({
    planName: plan.planName,
    seatType: plan.seatType as 'REGULAR' | 'PREMIUM' | 'SILENT',
    durationInDays: plan.durationInDays.toString(),
    price: plan.price.toString(),
    totalSeats: plan.totalSeats.toString(),
  });
  const [errors, setErrors] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const validate = (): boolean => {
    const newErrors: any = {};

    if (!formData.planName.trim()) {
      newErrors.planName = 'Plan name is required';
    }

    if (!formData.durationInDays || parseInt(formData.durationInDays) <= 0) {
      newErrors.durationInDays = 'Valid duration is required';
    }

    if (!formData.price || parseFloat(formData.price) <= 0) {
      newErrors.price = 'Valid price is required';
    }

    if (!formData.totalSeats || parseInt(formData.totalSeats) <= 0) {
      newErrors.totalSeats = 'Valid number of seats is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setIsLoading(true);
    try {
      const totalSeats = parseInt(formData.totalSeats);
      const currentUsedSeats = plan.totalSeats - plan.availableSeats;
      const newAvailableSeats = totalSeats - currentUsedSeats;

      await planService.updatePlan(plan._id, {
        planName: formData.planName,
        seatType: formData.seatType,
        durationInDays: parseInt(formData.durationInDays),
        price: parseFloat(formData.price),
        totalSeats: totalSeats,
        availableSeats: newAvailableSeats,
      });
      Toast.show({
        type: 'success',
        text1: 'Plan Updated',
        text2: 'Plan updated successfully',
      });
      setTimeout(() => navigation.goBack(), 1000);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Failed to Update Plan',
        text2: error.message || 'An error occurred',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Input
          label="Plan Name *"
          placeholder="Enter plan name"
          value={formData.planName}
          onChangeText={(value) => handleChange('planName', value)}
          error={errors.planName}
        />

        <View style={styles.pickerContainer}>
          <Text style={styles.label}>Seat Type *</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={formData.seatType}
              onValueChange={(value) => handleChange('seatType', value)}
            >
              {PLAN_TYPES.map((type) => (
                <Picker.Item key={type} label={type} value={type} />
              ))}
            </Picker>
          </View>
        </View>

        <Input
          label="Duration (days) *"
          placeholder="Enter duration in days"
          value={formData.durationInDays}
          onChangeText={(value) => handleChange('durationInDays', value)}
          keyboardType="numeric"
          error={errors.durationInDays}
        />

        <Input
          label="Price *"
          placeholder="Enter price"
          value={formData.price}
          onChangeText={(value) => handleChange('price', value)}
          keyboardType="numeric"
          error={errors.price}
        />

        <Input
          label="Total Seats *"
          placeholder="Enter total seats"
          value={formData.totalSeats}
          onChangeText={(value) => handleChange('totalSeats', value)}
          keyboardType="numeric"
          error={errors.totalSeats}
        />

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Current used seats: {plan.totalSeats - plan.availableSeats}
          </Text>
          <Text style={styles.infoText}>
            Available seats will be adjusted automatically
          </Text>
        </View>

        <Button
          title="Update Plan"
          onPress={handleSubmit}
          isLoading={isLoading}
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
  scrollContent: {
    padding: SPACING.md,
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
  infoBox: {
    backgroundColor: COLORS.info + '10',
    borderLeftWidth: 3,
    borderLeftColor: COLORS.info,
    padding: SPACING.md,
    borderRadius: 8,
    marginBottom: SPACING.md,
  },
  infoText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  button: {
    marginTop: SPACING.lg,
  },
});

export default EditPlanScreen;
