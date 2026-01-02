import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  Image,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { API_BASE_URL } from '../../config/env';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { userService } from '../../services/userService';
import { User } from '../../types';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../constants/theme';
import { ROUTES } from '../../constants';
import { UsersStackParamList } from '../../navigation/UsersNavigator';

type NavigationProp = NativeStackNavigationProp<UsersStackParamList, typeof ROUTES.USERS_LIST>;

const UsersListScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchQuery, users, filterStatus]);

  const loadUsers = async () => {
    try {
      const data = await userService.getUsers();
      setUsers(data);
      setFilteredUsers(data);
    } catch (error: any) {
      console.error('Error loading users:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const filterUsers = () => {
    const query = searchQuery.trim().toLowerCase();

    let list = users;

    if (filterStatus === 'ACTIVE') {
      list = list.filter((u) => u.isActive);
    } else if (filterStatus === 'INACTIVE') {
      list = list.filter((u) => !u.isActive);
    }

    if (!query) {
      setFilteredUsers(list);
      return;
    }

    const filtered = list.filter(
      (user) =>
        user.name.toLowerCase().includes(query) ||
        user.contact.includes(query) ||
        user.email?.toLowerCase().includes(query)
    );
    setFilteredUsers(filtered);
  };

  const onRefresh = () => {
    setRefreshing(true);
    setSearchQuery('');
    loadUsers();
  };

  const navigateToAddUser = () => {
    navigation.navigate(ROUTES.ADD_USER as never);
  };

  const navigateToUserDetail = (user: User) => {
    navigation.navigate(ROUTES.USER_DETAIL, { user });
  };

  const renderUser = ({ item }: { item: User }) => {
    const getInitials = (name: string) => {
      const names = name.split(' ');
      if (names.length >= 2) {
        return names[0][0] + names[1][0];
      }
      return names[0][0];
    };

    return (
      <Card onPress={() => navigateToUserDetail(item)}>
        <View style={styles.userRow}>
          <View style={styles.avatarContainer}>
            {item.photo ? (
              <Image
                source={{ uri: `http://147.93.159.78:5000${item.photo}` }}
                style={styles.userAvatar}
              />
            ) : (
              <View style={styles.userAvatarPlaceholder}>
                <Text style={styles.initialsText}>{getInitials(item.name)}</Text>
              </View>
            )}
          </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.name}</Text>
          <View style={styles.infoRow}>
            <Ionicons name="call" size={14} color={COLORS.textSecondary} />
            <Text style={styles.userContact}> {item.contact}</Text>
          </View>
          {item.email && (
            <View style={styles.infoRow}>
              <Ionicons name="mail" size={14} color={COLORS.textSecondary} />
              <Text style={styles.userEmail}> {item.email}</Text>
            </View>
          )}
          {item.seatNumber && (
            <View style={styles.infoRow}>
              <Ionicons name="business" size={14} color={COLORS.textSecondary} />
              <Text style={styles.seatNumber}> Seat: {item.seatNumber}</Text>
            </View>
          )}
        </View>
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={[styles.toggleButton, item.isActive ? styles.deactivateButton : styles.activateButton]}
            onPress={async () => {
              try {
                const updated = await userService.setActive(item._id, !item.isActive);
                Toast.show({ type: 'success', text1: 'Updated', text2: `${updated.name} is now ${updated.isActive ? 'Active' : 'Inactive'}` });
                await loadUsers();
              } catch (err: any) {
                Toast.show({ type: 'error', text1: 'Error', text2: err.message || 'Failed to update status' });
              }
            }}
          >
            <Text style={[styles.toggleButtonText, item.isActive ? styles.deactivateButtonText : styles.activateButtonText]}>
              {item.isActive ? 'Deactivate' : 'Activate'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Card>
    );
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, contact, or email..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={COLORS.textSecondary}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filterStatus === 'ACTIVE' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('ACTIVE')}
        >
          <Text style={[styles.filterText, filterStatus === 'ACTIVE' && styles.filterTextActive]}>Active</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filterStatus === 'INACTIVE' && styles.filterButtonActive]}
          onPress={() => setFilterStatus('INACTIVE')}
        >
          <Text style={[styles.filterText, filterStatus === 'INACTIVE' && styles.filterTextActive]}>Inactive</Text>
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={filteredUsers}
        renderItem={renderUser}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <EmptyState
            message={searchQuery ? 'No students found matching your search' : 'No students found'}
            actionLabel={searchQuery ? undefined : 'Add Student'}
            onAction={searchQuery ? undefined : navigateToAddUser}
          />
        }
      />
      
      <TouchableOpacity style={styles.fab} onPress={navigateToAddUser}>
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  clearButton: {
    marginLeft: SPACING.sm,
    padding: SPACING.sm,
  },
  clearText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.textSecondary,
  },
  list: {
    padding: SPACING.md,
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  avatarContainer: {
    marginRight: SPACING.md,
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  userAvatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialsText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  userContact: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  userEmail: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  seatNumber: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    marginLeft: SPACING.sm,
  },
  activeBadge: {
    backgroundColor: COLORS.success + '20',
  },
  inactiveBadge: {
    backgroundColor: COLORS.error + '20',
  },
  statusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  actionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleButton: {
    marginTop: SPACING.xs,
    marginLeft: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: 8,
    minWidth: 90,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  activateButton: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  deactivateButton: {
    backgroundColor: COLORS.error,
    borderColor: COLORS.error,
  },
  toggleButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  activateButtonText: {
    color: COLORS.textWhite,
  },
  deactivateButtonText: {
    color: COLORS.textWhite,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
  },
  filterButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 8,
    backgroundColor: 'transparent',
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  filterTextActive: {
    color: COLORS.textWhite,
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

export default UsersListScreen;
