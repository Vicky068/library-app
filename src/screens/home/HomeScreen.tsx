import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Modal,
  FlatList,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useLanguage, Language } from '../../context/LanguageContext';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Button from '../../components/common/Button';
import { COLORS, SPACING, FONT_SIZES } from '../../constants/theme';
import { ROUTES } from '../../constants';
import { userService } from '../../services/userService';
import { planService } from '../../services/planService';
import { paymentService } from '../../services/paymentService';
import { notificationService, Notification } from '../../services/notificationService';
import Ionicons from '@expo/vector-icons/Ionicons';

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPlans: 0,
    totalPayments: 0,
    availableSeats: 0,
  });

  useEffect(() => {
    loadDashboardData();
    loadNotifications();
    loadUnreadCount();
  }, []);

  // Set navigation header options
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row', marginRight: 8 }}>
          <TouchableOpacity 
            style={{ padding: 8, position: 'relative' }}
            onPress={() => setShowNotificationsModal(true)}
          >
            <Ionicons name="notifications-outline" size={24} color={COLORS.textWhite} />
            {unreadCount > 0 && (
              <View style={{
                position: 'absolute',
                top: 4,
                right: 4,
                backgroundColor: COLORS.error,
                borderRadius: 10,
                minWidth: 20,
                height: 20,
                justifyContent: 'center',
                alignItems: 'center',
                paddingHorizontal: 4,
              }}>
                <Text style={{ color: 'white', fontSize: 11, fontWeight: 'bold' }}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity 
            style={{ padding: 8 }}
            onPress={() => setShowLanguageModal(true)}
          >
            <Ionicons name="settings-outline" size={24} color={COLORS.textWhite} />
          </TouchableOpacity>
        </View>
      ),
      headerTitle: () => (
        <View>
          <Text style={{ fontSize: 14, color: COLORS.textWhite }}>{t('welcomeBack')}</Text>
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: COLORS.textWhite }}>{user?.name}</Text>
        </View>
      ),
      headerLeft: () => (
        <View style={{ marginLeft: 16 }}>
          <Ionicons name="home" size={32} color={COLORS.textWhite} />
        </View>
      ),
    });
  }, [language, user?.name]);

  const loadDashboardData = async () => {
    try {
      const [users, plans, payments] = await Promise.all([
        userService.getUsers(),
        planService.getPlans(),
        paymentService.getPayments(),
      ]);

      const totalSeats = plans.reduce((sum, plan) => sum + plan.availableSeats, 0);

      setStats({
        totalUsers: users.length,
        totalPlans: plans.length,
        totalPayments: payments.length,
        availableSeats: totalSeats,
      });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const loadNotifications = async () => {
    try {
      setLoadingNotifications(true);
      const response = await notificationService.getNotifications(1, 50);
      setNotifications(response.notifications);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const loadUnreadCount = async () => {
    try {
      const count = await notificationService.getUnreadCount();
      setUnreadCount(count);
    } catch (error) {
      console.error('Error loading unread count:', error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
    loadNotifications();
    loadUnreadCount();
  };

  const handleLanguageChange = async (lang: Language) => {
    await setLanguage(lang);
    setShowLanguageModal(false);
  };

  const handleNotificationPress = async (notification: Notification) => {
    try {
      if (!notification.isRead) {
        await notificationService.markAsRead(notification._id);
        loadNotifications();
        loadUnreadCount();
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      loadNotifications();
      loadUnreadCount();
    } catch (error) {
      console.error('Error marking all as read:', error);
      Alert.alert('Error', 'Failed to mark all notifications as read');
    }
  };

  const formatNotificationTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'user': return 'person';
      case 'plan': return 'list';
      case 'payment': return 'card';
      case 'invoice': return 'document-text';
      default: return 'notifications';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'user': return COLORS.primary;
      case 'plan': return COLORS.success;
      case 'payment': return COLORS.warning;
      case 'invoice': return COLORS.error;
      default: return COLORS.textSecondary;
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.statsContainer}>
        <View style={styles.statCardSmall}>
          <View style={[styles.iconCircleSmall, { backgroundColor: '#E3F2FD' }]}>
            <Ionicons name="people" size={26} color={COLORS.primary} />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statValueSmall}>{stats.totalUsers}</Text>
            <Text style={styles.statLabelSmall}>{t('totalUsers')}</Text>
          </View>
        </View>

        <View style={styles.statCardSmall}>
          <View style={[styles.iconCircleSmall, { backgroundColor: '#E8F5E9' }]}>
            <Ionicons name="list" size={26} color={COLORS.success} />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statValueSmall}>{stats.totalPlans}</Text>
            <Text style={styles.statLabelSmall}>{t('activePlans')}</Text>
          </View>
        </View>

        <View style={styles.statCardSmall}>
          <View style={[styles.iconCircleSmall, { backgroundColor: '#FFF3E0' }]}>
            <Ionicons name="person-add" size={26} color={COLORS.warning} />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statValueSmall}>{stats.availableSeats}</Text>
            <Text style={styles.statLabelSmall}>{t('availableSeats')}</Text>
          </View>
        </View>

        <View style={styles.statCardSmall}>
          <View style={[styles.iconCircleSmall, { backgroundColor: '#E3F2FD' }]}>
            <Ionicons name="card" size={26} color={COLORS.info} />
          </View>
          <View style={styles.statContent}>
            <Text style={styles.statValueSmall}>{stats.totalPayments}</Text>
            <Text style={styles.statLabelSmall}>{t('totalPayments')}</Text>
          </View>
        </View>
      </View>

      <View style={styles.actionsContainer}>
        <Text style={styles.sectionTitle}>{t('quickActions')}</Text>

        <TouchableOpacity 
          style={styles.actionCard}
          onPress={() => navigation.navigate(ROUTES.USERS_STACK)}
        >
          <View style={[styles.actionIcon, { backgroundColor: '#E3F2FD' }]}>
            <Ionicons name="people" size={28} color={COLORS.primary} />
          </View>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>{t('manageUsers')}</Text>
            <Text style={styles.actionSubtitle}>{t('manageUsersDesc')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionCard}
          onPress={() => navigation.navigate(ROUTES.PLANS_STACK)}
        >
          <View style={[styles.actionIcon, { backgroundColor: '#E8F5E9' }]}>
            <Ionicons name="list" size={28} color={COLORS.success} />
          </View>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>{t('managePlans')}</Text>
            <Text style={styles.actionSubtitle}>{t('managePlansDesc')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionCard}
          onPress={() => navigation.navigate(ROUTES.PAYMENTS_STACK)}
        >
          <View style={[styles.actionIcon, { backgroundColor: '#FFF3E0' }]}>
            <Ionicons name="card" size={28} color={COLORS.warning} />
          </View>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>{t('processPayments')}</Text>
            <Text style={styles.actionSubtitle}>{t('processPaymentsDesc')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionCard}
          onPress={() => navigation.navigate(ROUTES.INVOICES_STACK)}
        >
          <View style={[styles.actionIcon, { backgroundColor: '#FFEBEE' }]}>
            <Ionicons name="document-text" size={28} color={COLORS.error} />
          </View>
          <View style={styles.actionContent}>
            <Text style={styles.actionTitle}>{t('viewInvoices')}</Text>
            <Text style={styles.actionSubtitle}>{t('viewInvoicesDesc')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Notifications Modal */}
      <Modal
        visible={showNotificationsModal}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setShowNotificationsModal(false)}
      >
        <View style={styles.notificationModalContainer}>
          <View style={styles.notificationModalHeader}>
            <Text style={styles.notificationModalTitle}>Notifications</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {unreadCount > 0 && (
                <TouchableOpacity onPress={handleMarkAllRead} style={{ padding: 4 }}>
                  <Ionicons name="checkmark-done" size={24} color={COLORS.textWhite} />
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => setShowNotificationsModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.textWhite} />
              </TouchableOpacity>
            </View>
          </View>

          {loadingNotifications ? (
            <LoadingSpinner />
          ) : notifications.length === 0 ? (
            <View style={{ flex: 1, padding: SPACING.xl, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="notifications-off-outline" size={64} color={COLORS.textSecondary} />
              <Text style={{ marginTop: SPACING.md, color: COLORS.textSecondary, fontSize: FONT_SIZES.md }}>
                No notifications yet
              </Text>
            </View>
          ) : (
            <FlatList
              data={notifications}
              keyExtractor={(item) => item._id}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={[
                    styles.notificationItem,
                    !item.isRead && styles.notificationItemUnread
                  ]}
                  onPress={() => handleNotificationPress(item)}
                >
                  <View style={[
                    styles.notificationIcon,
                    { backgroundColor: getNotificationColor(item.type) + '20' }
                  ]}>
                    <Ionicons 
                      name={getNotificationIcon(item.type)} 
                      size={24} 
                      color={getNotificationColor(item.type)} 
                    />
                  </View>
                  <View style={styles.notificationContent}>
                    <Text style={[
                      styles.notificationTitle,
                      !item.isRead && { fontWeight: '700' }
                    ]} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.notificationMessage} numberOfLines={2}>
                      {item.message}
                    </Text>
                    <Text style={styles.notificationTime}>
                      {formatNotificationTime(item.createdAt)}
                    </Text>
                  </View>
                  {!item.isRead && (
                    <View style={styles.unreadDot} />
                  )}
                </TouchableOpacity>
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: SPACING.xl }}
            />
          )}
        </View>
      </Modal>

      {/* Language Selection Modal */}
      <Modal
        visible={showLanguageModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('selectLanguage')}</Text>
              <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={[
                styles.languageOption,
                language === 'en' && styles.languageOptionSelected
              ]}
              onPress={() => handleLanguageChange('en')}
            >
              <View style={styles.languageOptionContent}>
                <Ionicons 
                  name="globe-outline" 
                  size={24} 
                  color={language === 'en' ? COLORS.primary : COLORS.textSecondary} 
                />
                <Text style={[
                  styles.languageOptionText,
                  language === 'en' && styles.languageOptionTextSelected
                ]}>
                  {t('english')}
                </Text>
              </View>
              {language === 'en' && (
                <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              style={[
                styles.languageOption,
                language === 'hi' && styles.languageOptionSelected
              ]}
              onPress={() => handleLanguageChange('hi')}
            >
              <View style={styles.languageOptionContent}>
                <Ionicons 
                  name="globe-outline" 
                  size={24} 
                  color={language === 'hi' ? COLORS.primary : COLORS.textSecondary} 
                />
                <Text style={[
                  styles.languageOptionText,
                  language === 'hi' && styles.languageOptionTextSelected
                ]}>
                  {t('hindi')}
                </Text>
              </View>
              {language === 'hi' && (
                <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: SPACING.xxl + SPACING.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.primary,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerIcon: {
    marginRight: SPACING.md,
  },
  headerText: {
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  headerButton: {
    padding: SPACING.xs,
  },
  greeting: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textWhite,
  },
  userName: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.textWhite,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: SPACING.md,
    gap: SPACING.md,
    backgroundColor: COLORS.background,
  },
  statCardSmall: {
    width: '48%',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    minHeight: 80,
  },
  iconCircleSmall: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  statContent: {
    flex: 1,
  },
  statValueSmall: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  statLabelSmall: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  actionsContainer: {
    padding: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 16,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  actionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  actionSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.lg,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.background,
  },
  languageOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  languageOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  languageOptionText: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  languageOptionTextSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  notificationModalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  notificationModalHeader: {
    backgroundColor: COLORS.primary,
    padding: SPACING.lg,
    paddingTop: SPACING.xl + 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  notificationModalTitle: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.textWhite,
  },
  notificationItem: {
    flexDirection: 'row',
    padding: SPACING.md,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.md,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  notificationItemUnread: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  notificationIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
    flex: 1,
    marginRight: 8,
  },
  notificationMessage: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  unreadDot: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
});

export default HomeScreen;
