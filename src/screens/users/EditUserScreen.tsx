import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation, useRoute } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import * as ImagePicker from 'expo-image-picker';
import Ionicons from '@expo/vector-icons/Ionicons';
import { userService } from '../../services/userService';
import { planService } from '../../services/planService';
import { User } from '../../types';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { COLORS, SPACING, FONT_SIZES } from '../../constants/theme';
import { validateEmail, validatePhone } from '../../utils/helpers';
import { API_BASE_URL } from '../../config/env';

const EditUserScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const user = (route.params as any)?.user as User;

  const [formData, setFormData] = useState({
    name: user.name || '',
    contact: user.contact || '',
    email: user.email || '',
    parentName: user.parentName || '',
    parentContact: user.parentContact || '',
    permanentAddress: user.permanentAddress || '',
    localAddress: user.localAddress || '',
    documentNumber: user.documentNumber || '',
    seatNumber: user.seatNumber || '',
    joinDate: user.joinDate ? user.joinDate.split('T')[0] : '',
    shift: user.shift || '',
  });
  const [photoUri, setPhotoUri] = useState<string | null>(user.photo ? `${API_BASE_URL}${user.photo}` : null);
  const [newPhotoSelected, setNewPhotoSelected] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);
  const [availableSeatsCount, setAvailableSeatsCount] = useState(0);
  const [occupiedSeats, setOccupiedSeats] = useState<string[]>([]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(user.joinDate ? new Date(user.joinDate) : new Date());

  useEffect(() => {
    loadAvailableSeatsInfo();
  }, []);

  const loadAvailableSeatsInfo = async () => {
    try {
      const [plans, users] = await Promise.all([
        planService.getPlans(),
        userService.getUsers(),
      ]);
      
      const totalAvailable = plans.reduce((sum, plan) => sum + plan.availableSeats, 0);
      setAvailableSeatsCount(totalAvailable);
      
      // Get occupied seats, excluding the current user's seat
      const occupied = users
        .filter(u => u.seatNumber && u._id !== user._id)
        .map(u => u.seatNumber!)
        .sort();
      setOccupiedSeats(occupied);
    } catch (error) {
      console.error('Error loading seats info:', error);
    }
  };

  const handleChange = (field: string, value: string) => {
    // For seatNumber, only allow 2-3 digits
    if (field === 'seatNumber') {
      if (value && !/^\d{0,3}$/.test(value)) {
        return; // Don't update if it's not a valid format
      }
    }
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant permission to access photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
      setNewPhotoSelected(true);
    }
  };

  const removeImage = () => {
    setPhotoUri(null);
    setNewPhotoSelected(true);
  };

  const validate = (): boolean => {
    const newErrors: any = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.contact.trim()) {
      newErrors.contact = 'Contact is required';
    } else if (!validatePhone(formData.contact)) {
      newErrors.contact = 'Invalid phone number';
    }

    if (formData.email && !validateEmail(formData.email)) {
      newErrors.email = 'Invalid email address';
    }

    if (formData.parentContact && !validatePhone(formData.parentContact)) {
      newErrors.parentContact = 'Invalid parent phone number';
    }

    if (formData.seatNumber && (formData.seatNumber.length < 1 || formData.seatNumber.length > 3 || !/^\d+$/.test(formData.seatNumber))) {
      newErrors.seatNumber = 'Seat number must be 1-3 digits only';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setIsLoading(true);
    try {
      // Only pass photoUri if a new photo was selected
      const photoToUpload = newPhotoSelected ? (photoUri || undefined) : undefined;
      await userService.updateUser(user._id, formData, photoToUpload);
      Toast.show({
        type: 'success',
        text1: 'Student Updated',
        text2: 'Student information updated successfully',
      });
      setTimeout(() => navigation.goBack(), 1000);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Failed to Update Student',
        text2: error.message || 'An error occurred',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Image Upload Section */}
        <View style={styles.imageSection}>
          <Text style={styles.imageLabel}>Profile Photo</Text>
          {photoUri ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: photoUri }} style={styles.profileImage} />
              <TouchableOpacity
                style={styles.changeImageButton}
                onPress={pickImage}
              >
                <Ionicons name="camera" size={20} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.removeImageButton}
                onPress={removeImage}
              >
                <Ionicons name="close-circle" size={28} color="#EF4444" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.imagePickerButton}
              onPress={pickImage}
            >
              <Ionicons name="camera" size={40} color="#6366F1" />
              <Text style={styles.imagePickerText}>Upload Photo</Text>
            </TouchableOpacity>
          )}
        </View>

        <Input
          label="Name *"
          placeholder="Enter name"
          value={formData.name}
          onChangeText={(value) => handleChange('name', value)}
          error={errors.name}
        />

        <Input
          label="Contact *"
          placeholder="Enter phone number"
          value={formData.contact}
          onChangeText={(value) => handleChange('contact', value)}
          keyboardType="phone-pad"
          error={errors.contact}
        />

        <Input
          label="Email"
          placeholder="Enter email (optional)"
          value={formData.email}
          onChangeText={(value) => handleChange('email', value)}
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
        />

        <Input
          label="Parent/Guardian Name"
          placeholder="Enter parent or guardian name (optional)"
          value={formData.parentName}
          onChangeText={(value) => handleChange('parentName', value)}
        />

        <Input
          label="Parent/Guardian Contact"
          placeholder="Enter parent or guardian contact (optional)"
          value={formData.parentContact}
          onChangeText={(value) => handleChange('parentContact', value)}
          keyboardType="phone-pad"
          error={errors.parentContact}
        />

        <Input
          label="Permanent Address"
          placeholder="Enter permanent address (optional)"
          value={formData.permanentAddress}
          onChangeText={(value) => handleChange('permanentAddress', value)}
          multiline
          numberOfLines={3}
        />

        <Input
          label="Local Address"
          placeholder="Enter local/current address (optional)"
          value={formData.localAddress}
          onChangeText={(value) => handleChange('localAddress', value)}
          multiline
          numberOfLines={3}
        />

        <Input
          label="Document Number"
          placeholder="Enter Aadhaar/ID/School ID (optional)"
          value={formData.documentNumber}
          onChangeText={(value) => handleChange('documentNumber', value)}
        />

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Join Date</Text>
          <TouchableOpacity
            style={styles.datePickerButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
            <Text style={styles.datePickerText}>
              {formData.joinDate || 'Select Join Date (Optional)'}
            </Text>
          </TouchableOpacity>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display="default"
            onChange={(event, date) => {
              setShowDatePicker(Platform.OS === 'ios');
              if (date) {
                setSelectedDate(date);
                const formattedDate = date.toISOString().split('T')[0];
                handleChange('joinDate', formattedDate);
              }
            }}
          />
        )}

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Shift</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={formData.shift}
              onValueChange={(value) => handleChange('shift', value)}
              style={styles.picker}
            >
              <Picker.Item label="Select Shift (Optional)" value="" />
              <Picker.Item label="Full" value="Full" />
              <Picker.Item label="6 hours (8-2)" value="6 hours (8-2)" />
              <Picker.Item label="6 hours (2-8)" value="6 hours (2-8)" />
            </Picker>
          </View>
        </View>

        <Input
          label="Seat Number"
          placeholder="Enter seat number (optional)"
          value={formData.seatNumber}
          onChangeText={(value) => handleChange('seatNumber', value)}
          keyboardType="numeric"
          maxLength={3}
          error={errors.seatNumber}
        />
        
        <View style={styles.seatsInfo}>
          <Text style={styles.seatsInfoTitle}>
            Available Seats: {availableSeatsCount}
          </Text>
          {user.seatNumber && (
            <Text style={styles.currentSeatText}>
              Current Seat: {user.seatNumber}
            </Text>
          )}
          {occupiedSeats.length > 0 && (
            <View style={styles.occupiedSeatsContainer}>
              <Text style={styles.occupiedSeatsTitle}>Other Occupied Seats:</Text>
              <Text style={styles.occupiedSeatsText}>
                {occupiedSeats.join(', ')}
              </Text>
            </View>
          )}
        </View>

        <Button
          title="Update Student"
          onPress={handleSubmit}
          isLoading={isLoading}
          style={styles.button}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.md,
  },
  button: {
    marginTop: SPACING.lg,
  },
  imageSection: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  imageLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
    alignSelf: 'flex-start',
  },
  imagePickerButton: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
  },
  imagePickerText: {
    marginTop: SPACING.sm,
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  imageContainer: {
    position: 'relative',
  },
  profileImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#E5E7EB',
  },
  changeImageButton: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  removeImageButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
  },
  seatsInfo: {
    backgroundColor: COLORS.primaryLight,
    padding: SPACING.md,
    borderRadius: 8,
    marginBottom: SPACING.md,
  },
  seatsInfoTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  currentSeatText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.success,
    marginTop: SPACING.xs,
  },
  occupiedSeatsContainer: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  occupiedSeatsTitle: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  occupiedSeatsText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
  },
  picker: {
    height: Platform.OS === 'ios' ? 180 : 55,
    marginTop: Platform.OS === 'ios' ? 0 : -8,
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  datePickerText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textPrimary,
    flex: 1,
  },
});

export default EditUserScreen;
