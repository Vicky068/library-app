import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Text } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { planService } from '../../services/planService';
import { Plan } from '../../types';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { COLORS, SPACING, FONT_SIZES } from '../../constants/theme';
import { ROUTES } from '../../constants';
import { formatCurrency } from '../../utils/helpers';
import { PlansStackParamList } from '../../navigation/PlansNavigator';

type NavigationProp = NativeStackNavigationProp<PlansStackParamList, typeof ROUTES.PLANS_LIST>;

const PlansListScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const data = await planService.getPlans();
      setPlans(data);
    } catch (error) {
      console.error('Error loading plans:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadPlans();
  };

  const navigateToAddPlan = () => {
    navigation.navigate(ROUTES.ADD_PLAN as never);
  };

  const navigateToPlanDetail = (plan: Plan) => {
    navigation.navigate(ROUTES.PLAN_DETAIL, { plan });
  };

  const renderPlan = ({ item }: { item: Plan }) => (
    <Card onPress={() => navigateToPlanDetail(item)}>
      <View style={styles.planHeader}>
        <View style={styles.planNameContainer}>
          <Ionicons name="pricetag" size={24} color={COLORS.primary} style={styles.planIcon} />
          <Text style={styles.planName}>{item.planName}</Text>
        </View>
        <Text style={styles.planType}>{item.seatType}</Text>
      </View>
      <View style={styles.infoRow}>
        <Ionicons name="cash" size={18} color={COLORS.success} />
        <Text style={styles.planPrice}>{formatCurrency(item.price)}</Text>
      </View>
      <View style={styles.infoRow}>
        <Ionicons name="time" size={16} color={COLORS.textSecondary} />
        <Text style={styles.planDuration}> Duration: {item.durationInDays} days</Text>
      </View>
      <View style={styles.infoRow}>
        <Ionicons name="people" size={16} color={COLORS.textSecondary} />
        <Text style={styles.planSeats}>
          {' '}Available Seats: {item.availableSeats} / {item.totalSeats}
        </Text>
      </View>
    </Card>
  );

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={plans}
        renderItem={renderPlan}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <EmptyState
            message="No plans found"
            actionLabel="Add Plan"
            onAction={navigateToAddPlan}
          />
        }
      />
      
      <TouchableOpacity style={styles.fab} onPress={navigateToAddPlan}>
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
  list: {
    padding: SPACING.md,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  planNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  planIcon: {
    marginRight: SPACING.sm,
  },
  planName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  planType: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '500',
  },
  planPrice: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.success,
    marginLeft: SPACING.xs,
  },
  planDuration: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  planSeats: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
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

export default PlansListScreen;
