import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { Admin } from '../../types';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { COLORS, SPACING, FONT_SIZES } from '../../constants/theme';
import { ROUTES } from '../../constants';
import { formatDate } from '../../utils/dateHelpers';
import { ProfileStackParamList } from '../../navigation/ProfileNavigator';

type NavigationProp = NativeStackNavigationProp<ProfileStackParamList, typeof ROUTES.PROFILE>;

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user: contextUser, logout } = useAuth();
  const [profile, setProfile] = useState<Admin | null>(contextUser);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await authService.getProfile();
      setProfile(data);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProfile();
  };

  const handleEditProfile = () => {
    if (profile) {
      navigation.navigate(ROUTES.EDIT_PROFILE, { profile });
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            try {
              await logout();
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to logout');
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  if (!profile) {
    return <LoadingSpinner />;
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Card>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {profile.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.email}>{profile.email}</Text>
        </View>
      </Card>

      <Card title="Account Information">
        <View style={styles.row}>
          <Ionicons name="person-outline" size={20} color={COLORS.primary} style={styles.rowIcon} />
          <Text style={styles.label}>Name:</Text>
          <Text style={styles.value}>{profile.name}</Text>
        </View>
        
        <View style={styles.row}>
          <Ionicons name="mail-outline" size={20} color={COLORS.primary} style={styles.rowIcon} />
          <Text style={styles.label}>Email:</Text>
          <Text style={styles.value}>{profile.email}</Text>
        </View>
        
        <View style={styles.row}>
          <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.primary} style={styles.rowIcon} />
          <Text style={styles.label}>Role:</Text>
          <Text style={[styles.value, styles.roleValue]}>{profile.role}</Text>
        </View>
        
        {profile.createdAt && (
          <View style={styles.row}>
            <Ionicons name="calendar-outline" size={20} color={COLORS.primary} style={styles.rowIcon} />
            <Text style={styles.label}>Member Since:</Text>
            <Text style={styles.value}>{formatDate(profile.createdAt)}</Text>
          </View>
        )}
      </Card>

      <View style={styles.actions}>
        <Button
          title="Edit Profile"
          onPress={handleEditProfile}
          variant="primary"
          style={styles.button}
        />
        
        <Button
          title="Logout"
          onPress={handleLogout}
          variant="outline"
          isLoading={isLoading}
          style={styles.button}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  avatarText: {
    fontSize: FONT_SIZES.xxxl,
    color: COLORS.textWhite,
    fontWeight: 'bold',
  },
  name: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  email: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  rowIcon: {
    marginRight: SPACING.sm,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginRight: SPACING.sm,
    minWidth: 100,
  },
  value: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  roleValue: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  actions: {
    padding: SPACING.md,
  },
  button: {
    marginBottom: SPACING.md,
  },
});

export default ProfileScreen;
