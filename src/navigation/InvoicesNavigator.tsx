import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES } from '../constants';
import { Invoice } from '../types';

import InvoicesListScreen from '../screens/invoices/InvoicesListScreen';
import InvoiceDetailScreen from '../screens/invoices/InvoiceDetailScreen';
import CreateInvoiceScreen from '../screens/invoices/CreateInvoiceScreen';

export type InvoicesStackParamList = {
  [ROUTES.INVOICES_LIST]: undefined;
  [ROUTES.INVOICE_DETAIL]: { invoice?: Invoice; invoiceId?: string };
  [ROUTES.CREATE_INVOICE]: undefined;
};

const Stack = createNativeStackNavigator<InvoicesStackParamList>();

const InvoicesNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#2196F3' },
        headerTintColor: '#fff',
      }}
    >
      <Stack.Screen
        name={ROUTES.INVOICES_LIST}
        component={InvoicesListScreen}
        options={{ title: 'Invoices' }}
      />
      <Stack.Screen
        name={ROUTES.INVOICE_DETAIL}
        component={InvoiceDetailScreen}
        options={{ title: 'Invoice Details' }}
      />
      <Stack.Screen
        name={ROUTES.CREATE_INVOICE}
        component={CreateInvoiceScreen}
        options={{ title: 'Create Invoice' }}
      />
    </Stack.Navigator>
  );
};

export default InvoicesNavigator;
