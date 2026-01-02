import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ROUTES } from '../constants';
import Ionicons from '@expo/vector-icons/Ionicons';

// Import screen stacks
import HomeScreen from '../screens/home/HomeScreen';
import UsersNavigator from './UsersNavigator';
import PlansNavigator from './PlansNavigator';
import PaymentsNavigator from './PaymentsNavigator';
import InvoicesNavigator from './InvoicesNavigator';
import ProfileNavigator from './ProfileNavigator';

const Tab = createBottomTabNavigator();

const MainNavigator: React.FC = () => {
  const getTabColor = (routeName: string, focused: boolean) => {
    if (!focused) return '#757575';
    
    switch (routeName) {
      case ROUTES.HOME:
        return '#2196F3'; // Blue
      case ROUTES.USERS_STACK:
        return '#4CAF50'; // Green
      case ROUTES.PLANS_STACK:
        return '#FF9800'; // Orange
      case ROUTES.PAYMENTS_STACK:
        return '#9C27B0'; // Purple
      case ROUTES.INVOICES_STACK:
        return '#F44336'; // Red
      case ROUTES.PROFILE_STACK:
        return '#00BCD4'; // Cyan
      default:
        return '#2196F3';
    }
  };

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';

          if (route.name === ROUTES.HOME) {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === ROUTES.USERS_STACK) {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === ROUTES.PLANS_STACK) {
            iconName = focused ? 'list' : 'list-outline';
          } else if (route.name === ROUTES.PAYMENTS_STACK) {
            iconName = focused ? 'card' : 'card-outline';
          } else if (route.name === ROUTES.INVOICES_STACK) {
            iconName = focused ? 'document-text' : 'document-text-outline';
          } else if (route.name === ROUTES.PROFILE_STACK) {
            iconName = focused ? 'person' : 'person-outline';
          }

          const iconColor = getTabColor(route.name, focused);
          return <Ionicons name={iconName} size={28} color={iconColor} />;
        },
        headerStyle: {
          backgroundColor: '#2196F3',
        },
        headerTintColor: '#fff',
        tabBarInactiveTintColor: '#757575',
        tabBarActiveTintColor: '#000', // Will be overridden by custom logic
        tabBarStyle: {
          height: 70,
          paddingBottom: 12,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      })}
    >
      <Tab.Screen
        name={ROUTES.HOME}
        component={HomeScreen}
        options={({ route }) => ({
          title: 'Dashboard',
          tabBarLabel: 'Home',
          tabBarActiveTintColor: '#2196F3',
        })}
      />
      <Tab.Screen
        name={ROUTES.USERS_STACK}
        component={UsersNavigator}
        options={{
          headerShown: false,
          title: 'Users',
          tabBarLabel: 'Users',
          tabBarActiveTintColor: '#4CAF50',
        }}
      />
      <Tab.Screen
        name={ROUTES.PLANS_STACK}
        component={PlansNavigator}
        options={{
          headerShown: false,
          title: 'Plans',
          tabBarLabel: 'Plans',
          tabBarActiveTintColor: '#FF9800',
        }}
      />
      <Tab.Screen
        name={ROUTES.PAYMENTS_STACK}
        component={PaymentsNavigator}
        options={{
          headerShown: false,
          title: 'Payments',
          tabBarLabel: 'Payments',
          tabBarActiveTintColor: '#9C27B0',
        }}
      />
      <Tab.Screen
        name={ROUTES.INVOICES_STACK}
        component={InvoicesNavigator}
        options={{
          headerShown: false,
          title: 'Invoices',
          tabBarLabel: 'Invoices',
          tabBarActiveTintColor: '#F44336',
        }}
      />
      <Tab.Screen
        name={ROUTES.PROFILE_STACK}
        component={ProfileNavigator}
        options={{
          headerShown: false,
          title: 'Profile',
          tabBarLabel: 'Profile',
          tabBarActiveTintColor: '#00BCD4',
        }}
      />
    </Tab.Navigator>
  );
};

export default MainNavigator;
