import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES } from '../constants';
import { User } from '../types';

import UsersListScreen from '../screens/users/UsersListScreen';
import UserDetailScreen from '../screens/users/UserDetailScreen';
import AddUserScreen from '../screens/users/AddUserScreen';
import EditUserScreen from '../screens/users/EditUserScreen';

export type UsersStackParamList = {
  [ROUTES.USERS_LIST]: undefined;
  [ROUTES.USER_DETAIL]: { user: User };
  [ROUTES.ADD_USER]: undefined;
  [ROUTES.EDIT_USER]: { user: User };
};

const Stack = createNativeStackNavigator<UsersStackParamList>();

const UsersNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#2196F3' },
        headerTintColor: '#fff',
      }}
    >
      <Stack.Screen
        name={ROUTES.USERS_LIST}
        component={UsersListScreen}
        options={{ title: 'Students' }}
      />
      <Stack.Screen
        name={ROUTES.USER_DETAIL}
        component={UserDetailScreen}
        options={{ title: 'Student Details' }}
      />
      <Stack.Screen
        name={ROUTES.ADD_USER}
        component={AddUserScreen}
        options={{ title: 'Add Student' }}
      />
      <Stack.Screen
        name={ROUTES.EDIT_USER}
        component={EditUserScreen}
        options={{ title: 'Edit Student' }}
      />
    </Stack.Navigator>
  );
};

export default UsersNavigator;
