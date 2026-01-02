import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert, Image, Linking, TextInput } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Picker } from '@react-native-picker/picker';
import * as DocumentPicker from 'expo-document-picker';
import { User, Plan, Document, Payment } from '../../types';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { COLORS, SPACING, FONT_SIZES } from '../../constants/theme';
import { formatDate } from '../../utils/dateHelpers';
import { ROUTES, PAYMENT_METHODS } from '../../constants';
import { planService } from '../../services/planService';
import { userService } from '../../services/userService';
import Toast from 'react-native-toast-message';
import { API_BASE_URL } from '../../config/env';

interface PlanHistory {
  planId: Plan;
  startDate: string;
  endDate: string;
  assignedAt: string;
}

const UserDetailScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation<any>();
  const initialUser = (route.params as any)?.user as User;
  
  const [currentUser, setCurrentUser] = useState<User>(initialUser);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [planHistory, setPlanHistory] = useState<PlanHistory[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<Payment[]>([]);
  const [availablePlans, setAvailablePlans] = useState<Plan[]>([]);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [paymentMode, setPaymentMode] = useState<string>('CASH');
  const [customPrice, setCustomPrice] = useState<string>('');
  const [discount, setDiscount] = useState<string>('');
  const [offerDescription, setOfferDescription] = useState<string>('');
  const [durationMonths, setDurationMonths] = useState<number>(1);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isLoadingPayments, setIsLoadingPayments] = useState(true);
  const [isAssigningPlan, setIsAssigningPlan] = useState(false);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);

  React.useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity 
          style={{ marginRight: 16, padding: 8 }}
          onPress={() => navigation.navigate(ROUTES.EDIT_USER, { user: currentUser })}
        >
          <Text style={{ color: COLORS.textWhite, fontSize: 16, fontWeight: '600' }}>
            Edit
          </Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, currentUser]);

  useEffect(() => {
    loadUserData();
    loadPlanHistory();
    loadPaymentHistory();
    loadAvailablePlans();
    loadDocuments();
  }, []);

  // Reload user data when returning from edit screen
  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadUserData();
      loadDocuments();
    });
    return unsubscribe;
  }, [navigation]);

  const loadUserData = async () => {
    try {
      const userData = await userService.getUserById(initialUser._id);
      setCurrentUser(userData);
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadDocuments = async () => {
    try {
      const docs = await userService.getUserDocuments(initialUser._id);
      setDocuments(docs);
    } catch (error) {
      console.error('Error loading documents:', error);
    }
  };

  const loadPlanHistory = async () => {
    try {
      const history = await userService.getPlanHistory(initialUser._id);
      setPlanHistory(history);
    } catch (error) {
      console.error('Error loading plan history:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const loadPaymentHistory = async () => {
    try {
      const payments = await userService.getUserPayments(initialUser._id);
      setPaymentHistory(payments);
    } catch (error) {
      console.error('Error loading payment history:', error);
    } finally {
      setIsLoadingPayments(false);
    }
  };

  const loadAvailablePlans = async () => {
    try {
      const plans = await planService.getPlans();
      setAvailablePlans(plans);
    } catch (error) {
      console.error('Error loading plans:', error);
    }
  };

  const handleAssignPlan = async (planId: string, paymentMode: string) => {
    setIsAssigningPlan(true);
    try {
      const priceValue = customPrice ? parseFloat(customPrice) : undefined;
      const discountValue = discount ? parseFloat(discount) : 0;
      
      await userService.assignPlan(
        initialUser._id, 
        planId, 
        paymentMode,
        priceValue,
        discountValue,
        offerDescription || undefined,
        durationMonths
      );
      Toast.show({
        type: 'success',
        text1: 'Plan Assigned',
        text2: 'Plan assigned and payment recorded successfully',
      });
      setShowPaymentModal(false);
      setShowPlanModal(false);
      // Reload user data, plan history, and payment history
      await loadUserData();
      await loadPlanHistory();
      await loadPaymentHistory();
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Failed to Assign Plan',
        text2: error.message || 'An error occurred',
      });
    } finally {
      setIsAssigningPlan(false);
    }
  };

  const showAssignPlanDialog = (plan: Plan) => {
    setSelectedPlan(plan);
    setPaymentMode('CASH');
    setShowPlanModal(false);
    setShowPaymentModal(true);
  };
  
  const getPlanInfo = () => {
    if (typeof currentUser.planId === 'object' && currentUser.planId) {
      return currentUser.planId;
    }
    return null;
  };

  const plan = getPlanInfo();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return;
      }

      if (result.assets && result.assets[0]) {
        const file = result.assets[0];
        setIsUploadingDoc(true);
        
        try {
          await userService.uploadDocument(currentUser._id, file.uri);
          await loadDocuments();
          Toast.show({
            type: 'success',
            text1: 'Document Uploaded',
            text2: 'Document uploaded successfully',
          });
        } catch (error: any) {
          Toast.show({
            type: 'error',
            text1: 'Upload Failed',
            text2: error.message || 'Failed to upload document',
          });
        } finally {
          setIsUploadingDoc(false);
        }
      }
    } catch (error) {
      console.error('Error picking document:', error);
    }
  };

  const handleDeleteDocument = (docId: string, docName: string) => {
    Alert.alert(
      'Delete Document',
      `Are you sure you want to delete "${docName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await userService.deleteDocument(currentUser._id, docId);
              await loadDocuments();
              Toast.show({
                type: 'success',
                text1: 'Document Deleted',
                text2: 'Document deleted successfully',
              });
            } catch (error: any) {
              Toast.show({
                type: 'error',
                text1: 'Delete Failed',
                text2: error.message || 'Failed to delete document',
              });
            }
          },
        },
      ]
    );
  };

  const openDocument = (documentPath: string) => {
    try {
      let url = documentPath;
      // If path is relative (starts with /uploads), prefix with API base URL
      if (!/^https?:\/\//i.test(documentPath)) {
        url = `${API_BASE_URL}${documentPath}`;
      }
      const encoded = encodeURI(url);
      Linking.canOpenURL(encoded)
        .then((supported) => {
          if (supported) {
            return Linking.openURL(encoded);
          } else {
            Toast.show({ type: 'error', text1: 'Error', text2: 'Cannot open this document on device' });
          }
        })
        .catch(() => {
          Toast.show({ type: 'error', text1: 'Error', text2: 'Could not open document' });
        });
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Could not open document' });
    }
  };

  const downloadDocument = (documentPath: string, filename?: string) => {
    try {
      let url = documentPath;
      if (!/^https?:\/\//i.test(documentPath)) {
        url = `${API_BASE_URL}${documentPath}`;
      }
      const encoded = encodeURI(url);
      // Open in browser so user can download/save the file
      Linking.canOpenURL(encoded)
        .then((supported) => {
          if (supported) {
            Toast.show({ type: 'info', text1: 'Opening', text2: `Opening ${filename || 'document'} for download` });
            return Linking.openURL(encoded);
          } else {
            Toast.show({ type: 'error', text1: 'Error', text2: 'Cannot open this document on device' });
          }
        })
        .catch(() => {
          Toast.show({ type: 'error', text1: 'Error', text2: 'Could not open document' });
        });
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Could not open document' });
    }
  };

  const getFileIcon = (mimetype: string) => {
    if (mimetype.includes('pdf')) return 'document-text';
    if (mimetype.includes('word') || mimetype.includes('doc')) return 'document';
    if (mimetype.includes('sheet') || mimetype.includes('excel')) return 'grid';
    if (mimetype.includes('image')) return 'image';
    return 'document-attach';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <ScrollView style={styles.container}>
      {/* User Profile Card */}
      <Card style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            {currentUser.photo ? (
              <Image 
                source={{ uri: `${API_BASE_URL}${currentUser.photo}` }} 
                style={styles.avatarImage}
              />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{getInitials(currentUser.name)}</Text>
              </View>
            )}
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.userName}>{currentUser.name}</Text>
            <View style={[styles.statusBadge, currentUser.isActive ? styles.activeBadge : styles.inactiveBadge]}>
              <View style={[styles.statusDot, currentUser.isActive ? styles.activeDot : styles.inactiveDot]} />
              <Text style={[styles.statusText, currentUser.isActive ? styles.activeStatusText : styles.inactiveStatusText]}>
                {currentUser.isActive ? 'Active' : 'Inactive'}
              </Text>
            </View>
          </View>
        </View>
      </Card>

      {/* Contact Information */}
      <Card>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        
        <View style={styles.infoRow}>
          <View style={styles.iconContainer}>
            <Ionicons name="call" size={20} color={COLORS.primary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Phone Number</Text>
            <Text style={styles.infoValue}>{currentUser.contact}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.iconContainer}>
            <Ionicons name="mail" size={20} color={COLORS.primary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Email Address</Text>
            <Text style={styles.infoValue}>{currentUser.email || 'N/A'}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.iconContainer}>
            <Ionicons name="people" size={20} color={COLORS.primary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Parent/Guardian Name</Text>
            <Text style={styles.infoValue}>{currentUser.parentName || 'N/A'}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.iconContainer}>
            <Ionicons name="call-outline" size={20} color={COLORS.primary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Parent/Guardian Contact</Text>
            <Text style={styles.infoValue}>{currentUser.parentContact || 'N/A'}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.iconContainer}>
            <Ionicons name="home" size={20} color={COLORS.primary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Permanent Address</Text>
            <Text style={styles.infoValue}>{currentUser.permanentAddress || 'N/A'}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.iconContainer}>
            <Ionicons name="location" size={20} color={COLORS.primary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Local Address</Text>
            <Text style={styles.infoValue}>{currentUser.localAddress || 'N/A'}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.iconContainer}>
            <Ionicons name="card" size={20} color={COLORS.primary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Document Number</Text>
            <Text style={styles.infoValue}>{currentUser.documentNumber || 'N/A'}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.iconContainer}>
            <Ionicons name="desktop" size={20} color={COLORS.primary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Seat Number</Text>
            <Text style={styles.infoValue}>{currentUser.seatNumber || 'N/A'}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.iconContainer}>
            <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Join Date</Text>
            <Text style={styles.infoValue}>{currentUser.joinDate ? formatDate(currentUser.joinDate) : 'N/A'}</Text>
          </View>
        </View>

        <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
          <View style={styles.iconContainer}>
            <Ionicons name="time-outline" size={20} color={COLORS.primary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Shift</Text>
            <Text style={styles.infoValue}>{currentUser.shift || 'N/A'}</Text>
          </View>
        </View>
      </Card>
      
      {/* Current Plan Section */}
      {plan && (
        <Card>
          <View style={styles.planHeader}>
            <View style={styles.planHeaderLeft}>
              <Ionicons name="ribbon" size={24} color={COLORS.primary} />
              <Text style={styles.sectionTitle}>Current Plan</Text>
            </View>
          </View>

          <View style={styles.planCard}>
            <View style={styles.planCardHeader}>
              <View>
                <Text style={styles.planCardTitle}>{plan.planName}</Text>
                <Text style={styles.planCardSubtitle}>{plan.seatType}</Text>
              </View>
              <View style={styles.durationBadge}>
                <Ionicons name="time" size={16} color={COLORS.primary} />
                <Text style={styles.durationText}>{plan.durationInDays} days</Text>
              </View>
            </View>

            {currentUser.planStartDate && currentUser.planEndDate && (
              <View style={styles.planDates}>
                <View style={styles.dateItem}>
                  <Ionicons name="play-circle" size={16} color={COLORS.success} />
                  <Text style={styles.dateLabel}>Start Date</Text>
                  <Text style={styles.dateValue}>{formatDate(currentUser.planStartDate)}</Text>
                </View>
                <View style={styles.dateDivider} />
                <View style={styles.dateItem}>
                  <Ionicons name="stop-circle" size={16} color={COLORS.error} />
                  <Text style={styles.dateLabel}>End Date</Text>
                  <Text style={styles.dateValue}>{formatDate(currentUser.planEndDate)}</Text>
                </View>
              </View>
            )}

            {/* Pricing Information */}
            <View style={styles.pricingSection}>
              {currentUser.currentPlanDiscount && currentUser.currentPlanDiscount > 0 ? (
                <>
                  <View style={styles.priceRow}>
                    <Text style={styles.priceRowLabel}>Original Price:</Text>
                    <Text style={styles.priceRowValue}>₹{currentUser.currentPlanPrice || plan.price}</Text>
                  </View>
                  <View style={styles.priceRow}>
                    <Text style={styles.priceRowLabel}>Discount:</Text>
                    <Text style={[styles.priceRowValue, styles.discountText]}>-₹{currentUser.currentPlanDiscount}</Text>
                  </View>
                  <View style={styles.dividerLine} />
                  <View style={styles.priceRow}>
                    <Text style={styles.finalPriceText}>Final Price:</Text>
                    <Text style={styles.finalPriceAmount}>₹{currentUser.currentPlanFinalPrice}</Text>
                  </View>
                </>
              ) : (
                <View style={styles.priceRow}>
                  <Text style={styles.finalPriceText}>Price:</Text>
                  <Text style={styles.finalPriceAmount}>₹{currentUser.currentPlanFinalPrice || plan.price}</Text>
                </View>
              )}
              
              {currentUser.currentPlanOffer && (
                <View style={styles.offerBadge}>
                  <Ionicons name="gift" size={14} color={COLORS.success} />
                  <Text style={styles.offerText}>{currentUser.currentPlanOffer}</Text>
                </View>
              )}

              {currentUser.currentPlanDuration && (
                <View style={styles.durationInfo}>
                  <Ionicons name="calendar-outline" size={14} color={COLORS.textSecondary} />
                  <Text style={styles.durationInfoText}>{currentUser.currentPlanDuration} month(s) duration</Text>
                </View>
              )}
            </View>
          </View>

          <Button
            title="Change Plan"
            onPress={() => setShowPlanModal(true)}
            style={styles.changePlanButton}
          />
        </Card>
      )}

      {!plan && (
        <Card>
          <View style={styles.noPlanContainer}>
            <View style={styles.noPlanIcon}>
              <Ionicons name="alert-circle-outline" size={48} color={COLORS.textSecondary} />
            </View>
            <Text style={styles.noPlanTitle}>No Active Plan</Text>
            <Text style={styles.noPlanText}>Assign a plan to activate this student</Text>
            <Button
              title="Assign Plan"
              onPress={() => setShowPlanModal(true)}
              style={styles.assignPlanButton}
            />
          </View>
        </Card>
      )}

      {/* Documents Section */}
      <Card>
        <View style={styles.planHeader}>
          <View style={styles.planHeaderLeft}>
            <Ionicons name="folder-outline" size={24} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Documents</Text>
          </View>
          <TouchableOpacity 
            onPress={pickDocument}
            style={styles.uploadButton}
            disabled={isUploadingDoc}
          >
            <Ionicons name="cloud-upload-outline" size={20} color={COLORS.primary} />
            <Text style={styles.uploadButtonText}>
              {isUploadingDoc ? 'Uploading...' : 'Upload'}
            </Text>
          </TouchableOpacity>
        </View>

        {documents.length === 0 ? (
          <View style={styles.noDocuments}>
            <Ionicons name="document-outline" size={48} color={COLORS.textSecondary} />
            <Text style={styles.noDocumentsText}>No documents uploaded</Text>
          </View>
        ) : (
          <View style={styles.documentsList}>
            {documents.map((doc) => (
              <View key={doc._id} style={styles.documentItem}>
                <TouchableOpacity
                  style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}
                  onPress={() => openDocument(doc.path)}
                >
                  <View style={styles.documentIconContainer}>
                    <Ionicons
                      name={getFileIcon(doc.mimetype) as any}
                      size={28}
                      color={COLORS.primary}
                    />
                  </View>
                  <View style={styles.documentInfo}>
                    <Text style={styles.documentName} numberOfLines={1}>
                      {doc.originalName}
                    </Text>
                    <View style={styles.documentMeta}>
                      <Text style={styles.documentSize}>{formatFileSize(doc.size)}</Text>
                      <Text style={styles.documentDot}>•</Text>
                      <Text style={styles.documentDate}>{formatDate(doc.uploadedAt)}</Text>
                    </View>
                  </View>
                </TouchableOpacity>

                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <TouchableOpacity
                    onPress={() => downloadDocument(doc.path, doc.originalName)}
                    style={styles.deleteDocButton}
                  >
                    <Ionicons name="download-outline" size={20} color={COLORS.primary} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </Card>

      {/* Payment History */}
      <Card>
        <View style={styles.planHeader}>
          <View style={styles.planHeaderLeft}>
            <Ionicons name="wallet-outline" size={24} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Payment History</Text>
          </View>
        </View>

        {isLoadingPayments ? (
          <LoadingSpinner />
        ) : paymentHistory.length === 0 ? (
          <View style={styles.emptyHistory}>
            <Ionicons name="cash-outline" size={48} color={COLORS.textSecondary} />
            <Text style={styles.noHistoryText}>No payment history available</Text>
          </View>
        ) : (
          <View style={styles.paymentsList}>
            {paymentHistory.map((payment, index) => {
              const plan = typeof payment.planId === 'object' ? payment.planId : null;
              return (
                <TouchableOpacity
                  key={payment._id || index}
                  style={styles.paymentItem}
                  onPress={() => navigation.navigate(ROUTES.PAYMENT_DETAIL, { payment })}
                >
                  <View style={styles.paymentItemHeader}>
                    <View style={styles.paymentIconContainer}>
                      <Ionicons 
                        name={payment.paymentMode === 'CASH' ? 'cash' : payment.paymentMode === 'UPI' ? 'phone-portrait' : 'card'} 
                        size={24} 
                        color={COLORS.primary} 
                      />
                    </View>
                    <View style={styles.paymentItemContent}>
                      <Text style={styles.paymentPlanName}>
                        {plan?.planName || 'Plan Payment'}
                      </Text>
                      <View style={styles.paymentMetaRow}>
                        <Text style={styles.paymentMethod}>{payment.paymentMode}</Text>
                        <Text style={styles.bulletSeparator}>•</Text>
                        <Text style={styles.paymentDate}>{formatDate(payment.paidAt)}</Text>
                      </View>
                    </View>
                    <View style={styles.paymentAmountContainer}>
                      <Text style={styles.paymentAmount}>₹{payment.amount}</Text>
                      <View style={[
                        styles.paymentStatusBadge,
                        payment.status === 'PAID' ? styles.paidStatusBadge : styles.pendingStatusBadge
                      ]}>
                        <Text style={[
                          styles.paymentStatusText,
                          payment.status === 'PAID' ? styles.paidStatusText : styles.pendingStatusText
                        ]}>
                          {payment.status}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.paymentItemFooter}>
                    <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </Card>

      {/* Plan History */}
      <Card>
        <View style={styles.planHeader}>
          <View style={styles.planHeaderLeft}>
            <Ionicons name="calendar-outline" size={24} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Plan History</Text>
          </View>
        </View>

        {isLoadingHistory ? (
          <LoadingSpinner />
        ) : planHistory.length === 0 ? (
          <View style={styles.emptyHistory}>
            <Ionicons name="document-text-outline" size={48} color={COLORS.textSecondary} />
            <Text style={styles.noHistoryText}>No plan history available</Text>
          </View>
        ) : (
          <View style={styles.timeline}>
            {planHistory.map((historyItem, index) => {
              const historyPlan = historyItem.planId;
              return (
                <View key={index} style={styles.timelineItem}>
                  <View style={styles.timelineIndicator}>
                    <View style={styles.timelineDot} />
                    {index < planHistory.length - 1 && <View style={styles.timelineLine} />}
                  </View>
                  
                  <View style={styles.historyCard}>
                    <View style={styles.planBadgeRow}>
                      <View style={styles.planTypeBadge}>
                        <Ionicons name="ribbon" size={14} color={COLORS.primary} />
                        <Text style={styles.planTypeBadgeText}>Plan Assigned</Text>
                      </View>
                      <Text style={styles.historyDate}>{formatDate(historyItem.assignedAt)}</Text>
                    </View>
                    
                    <View style={styles.historyCardHeader}>
                      <View style={styles.historyCardLeft}>
                        <Text style={styles.historyPlanName}>
                          {historyPlan?.planName || 'N/A'}
                        </Text>
                        <View style={styles.planDetailsRow}>
                          <Ionicons name="desktop-outline" size={14} color={COLORS.textSecondary} />
                          <Text style={styles.historyDetailText}>
                            {historyPlan?.seatType || 'N/A'}
                          </Text>
                          {historyPlan?.durationInDays && (
                            <>
                              <Text style={styles.bulletSeparator}>•</Text>
                              <Ionicons name="time-outline" size={14} color={COLORS.textSecondary} />
                              <Text style={styles.historyDetailText}>
                                {historyPlan.durationInDays} days
                              </Text>
                            </>
                          )}
                        </View>
                      </View>
                      <View style={styles.historyCardRight}>
                        <Text style={styles.historyAmount}>₹{historyPlan?.price || 0}</Text>
                      </View>
                    </View>
                    
                    <View style={styles.historyFooter}>
                      <View style={styles.dateRangeContainer}>
                        <Ionicons name="calendar" size={14} color={COLORS.textSecondary} />
                        <Text style={styles.dateRangeText}>
                          {formatDate(historyItem.startDate)} - {formatDate(historyItem.endDate)}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </Card>

      <Modal
        visible={showPlanModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPlanModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select a Plan</Text>
              <TouchableOpacity onPress={() => setShowPlanModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.plansList}>
              {availablePlans.map((plan) => (
                <TouchableOpacity
                  key={plan._id}
                  style={styles.planItem}
                  onPress={() => showAssignPlanDialog(plan)}
                  disabled={isAssigningPlan}
                >
                  <View style={styles.planInfo}>
                    <Text style={styles.planName}>{plan.planName}</Text>
                    <Text style={styles.planDetails}>
                      {plan.seatType} • {plan.durationInDays} days
                    </Text>
                    <Text style={styles.planSeats}>
                      Available Seats: {plan.availableSeats}/{plan.totalSeats}
                    </Text>
                  </View>
                  <Text style={styles.planPrice}>₹{plan.price}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Payment Mode Modal */}
      <Modal
        visible={showPaymentModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPaymentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.paymentModalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Payment Details</Text>
              <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
            
            {selectedPlan && (
              <ScrollView style={styles.paymentModalScrollView} showsVerticalScrollIndicator={false}>
                <View style={styles.paymentModalContent}>
                <View style={styles.selectedPlanInfo}>
                  <View style={styles.planIconWrapper}>
                    <Ionicons name="pricetag" size={28} color={COLORS.primary} />
                  </View>
                  <Text style={styles.selectedPlanLabel}>Plan Selected</Text>
                  <Text style={styles.selectedPlanName}>{selectedPlan.planName}</Text>
                  <View style={styles.modalPlanDetailsRow}>
                    <Text style={styles.planDetailText}>{selectedPlan.seatType}</Text>
                    <View style={styles.dot} />
                    <Text style={styles.planDetailText}>{selectedPlan.durationInDays} days</Text>
                  </View>
                  <View style={styles.priceContainer}>
                    <Text style={styles.priceLabel}>Base Price</Text>
                    <Text style={styles.selectedPlanPrice}>₹{selectedPlan.price}</Text>
                  </View>
                </View>

                {/* Duration Selection */}
                <View style={styles.inputSection}>
                  <Text style={styles.inputLabel}>Duration (Months)</Text>
                  <TextInput
                    style={styles.priceInput}
                    placeholder="Enter duration in months (e.g., 1, 3, 6, 12)"
                    placeholderTextColor={COLORS.textSecondary}
                    keyboardType="numeric"
                    value={durationMonths.toString()}
                    onChangeText={(value) => {
                      const num = parseInt(value) || 1;
                      setDurationMonths(num > 0 ? num : 1);
                    }}
                  />
                  <Text style={styles.durationNote}>
                    Plan will be active for {durationMonths} month{durationMonths !== 1 ? 's' : ''} ({durationMonths * 30} days)
                  </Text>
                </View>

                {/* Custom Price */}
                <View style={styles.inputSection}>
                  <Text style={styles.inputLabel}>Custom Price (Optional)</Text>
                  <TextInput
                    style={styles.priceInput}
                    placeholder={`Base: ₹${selectedPlan.price}`}
                    placeholderTextColor={COLORS.textSecondary}
                    keyboardType="numeric"
                    value={customPrice}
                    onChangeText={setCustomPrice}
                  />
                </View>

                {/* Discount */}
                <View style={styles.inputSection}>
                  <Text style={styles.inputLabel}>Discount Amount</Text>
                  <TextInput
                    style={styles.priceInput}
                    placeholder="Enter discount (₹)"
                    placeholderTextColor={COLORS.textSecondary}
                    keyboardType="numeric"
                    value={discount}
                    onChangeText={setDiscount}
                  />
                </View>

                {/* Offer Description */}
                <View style={styles.inputSection}>
                  <Text style={styles.inputLabel}>Offer/Note (Optional)</Text>
                  <TextInput
                    style={[styles.priceInput, styles.textArea]}
                    placeholder="e.g., New year offer, Referral discount"
                    placeholderTextColor={COLORS.textSecondary}
                    value={offerDescription}
                    onChangeText={setOfferDescription}
                    multiline
                    numberOfLines={2}
                  />
                </View>

                {/* Final Price Calculation */}
                <View style={styles.finalPriceContainer}>
                  <Text style={styles.finalPriceLabel}>Final Amount</Text>
                  <Text style={styles.finalPriceValue}>
                    ₹{(() => {
                      const basePrice = customPrice ? parseFloat(customPrice) : selectedPlan.price;
                      const discountAmount = discount ? parseFloat(discount) : 0;
                      return Math.max(0, basePrice - discountAmount);
                    })()}
                  </Text>
                </View>

                <View style={styles.paymentModeSection}>
                  <Text style={styles.paymentModeLabel}>Select Payment Mode</Text>
                  <View style={styles.pickerWrapper}>
                    <Ionicons name="wallet-outline" size={20} color={COLORS.textSecondary} style={styles.pickerIcon} />
                    <Picker
                      selectedValue={paymentMode}
                      onValueChange={(value) => setPaymentMode(value)}
                      style={styles.picker}
                    >
                      {PAYMENT_METHODS.map((method) => (
                        <Picker.Item key={method} label={method} value={method} />
                      ))}
                    </Picker>
                  </View>
                </View>

                <Button
                  title="Confirm & Pay"
                  onPress={() => handleAssignPlan(selectedPlan._id, paymentMode)}
                  isLoading={isAssigningPlan}
                  style={styles.confirmButton}
                />
              </View>
              </ScrollView>
            )}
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
    padding: SPACING.md,
  },
  profileCard: {
    marginBottom: SPACING.md,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    marginRight: SPACING.md,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
  avatarImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    alignSelf: 'flex-start',
  },
  activeBadge: {
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
  },
  inactiveBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  activeDot: {
    backgroundColor: '#22c55e',
  },
  inactiveDot: {
    backgroundColor: '#ef4444',
  },
  statusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  activeStatusText: {
    color: COLORS.success,
  },
  inactiveStatusText: {
    color: COLORS.error,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${COLORS.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  planHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  planCard: {
    backgroundColor: `${COLORS.primary}10`,
    borderRadius: 12,
    padding: SPACING.md,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    marginBottom: SPACING.md,
  },
  planCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  planCardTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  planCardSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 8,
    gap: 4,
  },
  durationText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  planDates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    padding: SPACING.sm,
  },
  dateItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  dateDivider: {
    width: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.sm,
  },
  dateLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dateValue: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  changePlanButton: {
    marginTop: SPACING.sm,
  },
  pricingSection: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    padding: SPACING.md,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  priceRowLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  priceRowValue: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  discountText: {
    color: COLORS.success,
  },
  dividerLine: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.sm,
  },
  finalPriceText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  finalPriceAmount: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  offerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.success + '15',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 6,
    marginTop: SPACING.sm,
  },
  offerText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.success,
    fontWeight: '600',
  },
  durationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: SPACING.xs,
  },
  durationInfoText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  noPlanContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  noPlanIcon: {
    marginBottom: SPACING.md,
  },
  noPlanTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  noPlanText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  assignPlanButton: {
    minWidth: 150,
  },
  timeline: {
    paddingLeft: SPACING.xs,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  timelineIndicator: {
    alignItems: 'center',
    marginRight: SPACING.md,
    paddingTop: 4,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: `${COLORS.primary}30`,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: COLORS.border,
    marginTop: 4,
  },
  historyCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  planBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  planTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${COLORS.primary}15`,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  planTypeBadgeText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.primary,
    fontWeight: '600',
  },
  historyCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  historyCardLeft: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  historyCardRight: {
    alignItems: 'flex-end',
  },
  historyPlanName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  planDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
  },
  bulletSeparator: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginHorizontal: 4,
  },
  historyAmount: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.success,
  },
  historyDetailText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  historyFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  dateRangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateRangeText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  historyDate: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  emptyHistory: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  noHistoryText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: SPACING.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  plansList: {
    padding: SPACING.md,
  },
  planItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  planDetails: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  planSeats: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },
  planPrice: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginLeft: SPACING.md,
  },
  paymentModalContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  paymentModalContainer: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    overflow: 'hidden',
  },
  paymentModalScrollView: {
    flexGrow: 0,
  },
  selectedPlanInfo: {
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
    borderRadius: 16,
    marginBottom: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  planIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  selectedPlanLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  selectedPlanName: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  modalPlanDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  planDetailText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.textSecondary,
    marginHorizontal: SPACING.sm,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.success + '10',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
  },
  priceLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  selectedPlanPrice: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.success,
  },
  paymentModeSection: {
    marginBottom: SPACING.lg,
  },
  paymentModeLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  pickerWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    paddingLeft: SPACING.md,
  },
  pickerIcon: {
    marginRight: SPACING.xs,
  },
  picker: {
    flex: 1,
    height: 50,
  },
  confirmButton: {
    marginTop: SPACING.md,
  },
  inputSection: {
    marginBottom: SPACING.md,
  },
  inputLabel: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  priceInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: SPACING.md,
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  textArea: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  durationButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  durationButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    alignItems: 'center',
  },
  durationButtonActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  durationButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  durationButtonTextActive: {
    color: COLORS.primary,
  },
  durationNote: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    fontStyle: 'italic',
  },
  finalPriceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  finalPriceLabel: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  finalPriceValue: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS.primaryLight,
  },
  uploadButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.primary,
  },
  noDocuments: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  noDocumentsText: {
    marginTop: SPACING.sm,
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
  },
  documentsList: {
    gap: SPACING.xs,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  documentIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  documentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  documentSize: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  documentDot: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  documentDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  deleteDocButton: {
    padding: SPACING.sm,
  },
  paymentsList: {
    gap: SPACING.xs,
  },
  paymentItem: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  paymentItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  paymentIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  paymentItemContent: {
    flex: 1,
  },
  paymentPlanName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  paymentMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  paymentMethod: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  paymentDate: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  paymentAmountContainer: {
    alignItems: 'flex-end',
  },
  paymentAmount: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  paymentStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  paidStatusBadge: {
    backgroundColor: COLORS.success + '20',
  },
  pendingStatusBadge: {
    backgroundColor: COLORS.warning + '20',
  },
  paymentStatusText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  paidStatusText: {
    color: COLORS.success,
  },
  pendingStatusText: {
    color: COLORS.warning,
  },
  paymentItemFooter: {
    alignItems: 'flex-end',
    marginTop: SPACING.xs,
  },
});

export default UserDetailScreen;
