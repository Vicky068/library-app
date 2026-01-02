import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES } from '../constants';
import { Plan } from '../types';

import PlansListScreen from '../screens/plans/PlansListScreen';
import PlanDetailScreen from '../screens/plans/PlanDetailScreen';
import AddPlanScreen from '../screens/plans/AddPlanScreen';
import EditPlanScreen from '../screens/plans/EditPlanScreen';

export type PlansStackParamList = {
  [ROUTES.PLANS_LIST]: undefined;
  [ROUTES.PLAN_DETAIL]: { plan: Plan };
  [ROUTES.ADD_PLAN]: undefined;
  [ROUTES.EDIT_PLAN]: { plan: Plan };
};

const Stack = createNativeStackNavigator<PlansStackParamList>();

const PlansNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#2196F3' },
        headerTintColor: '#fff',
      }}
    >
      <Stack.Screen
        name={ROUTES.PLANS_LIST}
        component={PlansListScreen}
        options={{ title: 'Plans' }}
      />
      <Stack.Screen
        name={ROUTES.PLAN_DETAIL}
        component={PlanDetailScreen}
        options={{ title: 'Plan Details' }}
      />
      <Stack.Screen
        name={ROUTES.ADD_PLAN}
        component={AddPlanScreen}
        options={{ title: 'Add Plan' }}
      />
      <Stack.Screen
        name={ROUTES.EDIT_PLAN}
        component={EditPlanScreen}
        options={{ title: 'Edit Plan' }}
      />
    </Stack.Navigator>
  );
};

export default PlansNavigator;
