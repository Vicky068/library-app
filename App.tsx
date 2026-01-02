import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { AuthProvider } from './src/context/AuthContext';
import { LanguageProvider } from './src/context/LanguageContext';
import RootNavigator from './src/navigation/RootNavigator';
import Toast, { BaseToast, ErrorToast } from 'react-native-toast-message';
import { COLORS, FONT_SIZES, SPACING } from './src/constants/theme';

const toastConfig = {
  success: (props: any) => (
    <BaseToast
      {...props}
      style={{
        borderLeftColor: COLORS.success,
        borderLeftWidth: 6,
        backgroundColor: '#fff',
        height: 70,
        paddingHorizontal: SPACING.md,
      }}
      contentContainerStyle={{
        paddingHorizontal: SPACING.sm,
      }}
      text1Style={{
        fontSize: FONT_SIZES.md,
        fontWeight: '700',
        color: COLORS.textPrimary,
      }}
      text2Style={{
        fontSize: FONT_SIZES.sm,
        fontWeight: '400',
        color: COLORS.textSecondary,
      }}
    />
  ),
  error: (props: any) => (
    <ErrorToast
      {...props}
      style={{
        borderLeftColor: COLORS.error,
        borderLeftWidth: 6,
        backgroundColor: '#fff',
        height: 70,
        paddingHorizontal: SPACING.md,
      }}
      contentContainerStyle={{
        paddingHorizontal: SPACING.sm,
      }}
      text1Style={{
        fontSize: FONT_SIZES.md,
        fontWeight: '700',
        color: COLORS.textPrimary,
      }}
      text2Style={{
        fontSize: FONT_SIZES.sm,
        fontWeight: '400',
        color: COLORS.textSecondary,
      }}
    />
  ),
};

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <RootNavigator />
        <StatusBar style="auto" />
        <Toast config={toastConfig} />
      </AuthProvider>
    </LanguageProvider>
  );
}
