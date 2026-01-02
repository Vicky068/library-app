import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES } from '../constants';
import { Payment } from '../types';

import PaymentsListScreen from '../screens/payments/PaymentsListScreen';
import PaymentDetailScreen from '../screens/payments/PaymentDetailScreen';
import CreatePaymentScreen from '../screens/payments/CreatePaymentScreen';

export type PaymentsStackParamList = {
  [ROUTES.PAYMENTS_LIST]: undefined;
  [ROUTES.PAYMENT_DETAIL]: { payment: Payment };
  [ROUTES.CREATE_PAYMENT]: undefined;
};

const Stack = createNativeStackNavigator<PaymentsStackParamList>();

const PaymentsNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#2196F3' },
        headerTintColor: '#fff',
      }}
    >
      <Stack.Screen
        name={ROUTES.PAYMENTS_LIST}
        component={PaymentsListScreen}
        options={{ title: 'Payments' }}
      />
      <Stack.Screen
        name={ROUTES.PAYMENT_DETAIL}
        component={PaymentDetailScreen}
        options={{ title: 'Payment Details' }}
      />
      <Stack.Screen
        name={ROUTES.CREATE_PAYMENT}
        component={CreatePaymentScreen}
        options={{ 
          title: 'Create Payment',
          headerBackTitle: 'Back',
        }}
      />
    </Stack.Navigator>
  );
};

export default PaymentsNavigator;
