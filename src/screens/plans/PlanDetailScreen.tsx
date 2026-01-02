import React, { useLayoutEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Plan } from '../../types';
import Card from '../../components/common/Card';
import { COLORS, SPACING, FONT_SIZES } from '../../constants/theme';
import { ROUTES } from '../../constants';
import { formatCurrency } from '../../utils/helpers';
import { formatDate } from '../../utils/dateHelpers';

const PlanDetailScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const plan = (route.params as any)?.plan as Plan;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate(ROUTES.EDIT_PLAN as never, { plan } as never)}
          style={{ marginRight: 16 }}
        >
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Edit</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, plan]);

  return (
    <ScrollView style={styles.container}>
      <Card>
        <View style={styles.row}>
          <Text style={styles.label}>Plan Name:</Text>
          <Text style={styles.value}>{plan.planName}</Text>
        </View>
        
        <View style={styles.row}>
          <Text style={styles.label}>Seat Type:</Text>
          <Text style={[styles.value, styles.typeValue]}>{plan.seatType}</Text>
        </View>
        
        <View style={styles.row}>
          <Text style={styles.label}>Price:</Text>
          <Text style={[styles.value, styles.priceValue]}>
            {formatCurrency(plan.price)}
          </Text>
        </View>
        
        <View style={styles.row}>
          <Text style={styles.label}>Duration:</Text>
          <Text style={styles.value}>{plan.durationInDays} days</Text>
        </View>
        
        <View style={styles.row}>
          <Text style={styles.label}>Total Seats:</Text>
          <Text style={styles.value}>{plan.totalSeats}</Text>
        </View>
        
        <View style={styles.row}>
          <Text style={styles.label}>Available Seats:</Text>
          <Text style={styles.value}>{plan.availableSeats}</Text>
        </View>
        
        <View style={styles.row}>
          <Text style={styles.label}>Created:</Text>
          <Text style={styles.value}>{formatDate(plan.createdAt)}</Text>
        </View>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
  },
  row: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  value: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  typeValue: {
    color: COLORS.primary,
  },
  priceValue: {
    color: COLORS.success,
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
  },
});

export default PlanDetailScreen;
