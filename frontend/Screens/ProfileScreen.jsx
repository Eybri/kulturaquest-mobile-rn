import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Button, TextInput, ActivityIndicator } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import Icon from 'react-native-vector-icons/FontAwesome5';
import axios from 'axios';
import baseURL from '../assets/common/baseurl';
import authToken from '../utils/authToken';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';

const ProfileScreen = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    birthday: new Date(),
  });
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = useCallback(async () => {
    try {
      setLoading(true);
      const userData = await authToken.getUser();
      setUser(userData);
      setFormData({
        first_name: userData.first_name || '',
        last_name: userData.last_name || '',
        email: userData.email || '',
        birthday: userData.birthday ? new Date(userData.birthday) : new Date(),
      });
    } catch (error) {
      console.error('Error fetching user data:', error);
      Alert.alert('Error', 'Failed to load user data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleEdit = () => {
    setEditing(true);
  };

  const handleCancel = () => {
    setEditing(false);
    setShowPasswordForm(false);
    setImage(null);
    setPasswordData({
      current_password: '',
      new_password: '',
      confirm_password: '',
    });
    fetchUserData();
  };

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (name, value) => {
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setFormData(prev => ({ ...prev, birthday: selectedDate }));
    }
  };

  const pickImage = async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant camera roll permissions to upload images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const validateForm = () => {
    if (!formData.first_name.trim()) {
      Alert.alert('Validation Error', 'First name is required');
      return false;
    }
    if (!formData.last_name.trim()) {
      Alert.alert('Validation Error', 'Last name is required');
      return false;
    }
    if (!formData.email.trim()) {
      Alert.alert('Validation Error', 'Email is required');
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      Alert.alert('Validation Error', 'Please enter a valid email address');
      return false;
    }
    
    return true;
  };

  // FIXED: Combined profile update with image upload
  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      const token = await authToken.getToken();
      
      // Create FormData for multipart/form-data
      const formDataToSend = new FormData();
      formDataToSend.append('first_name', formData.first_name.trim());
      formDataToSend.append('last_name', formData.last_name.trim());
      formDataToSend.append('email', formData.email.trim());
      formDataToSend.append('birthday', formData.birthday.toISOString());
      
      // Add image if selected
      if (image) {
        formDataToSend.append('profile_image', {
          uri: image,
          type: 'image/jpeg',
          name: 'profile.jpg',
        });
      }

      console.log('Sending profile update request with image:', !!image);

      const response = await axios.put(
        `${baseURL}/upload/profile`,
        formDataToSend,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.data.success) {
        // Update user data in local storage
        await authToken.setAuthData(token, response.data.user);
        setUser(response.data.user);
        setEditing(false);
        setImage(null); // Clear selected image
        Alert.alert('Success', 'Profile updated successfully');
      } else {
        throw new Error(response.data.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', error.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const removeImage = async () => {
    try {
      setUploading(true);
      const token = await authToken.getToken();
      
      const response = await axios.delete(`${baseURL}/image`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        // Update user data in local storage
        const updatedUser = response.data.user;
        await authToken.setAuthData(token, updatedUser);
        
        setUser(updatedUser);
        Alert.alert('Success', 'Profile image removed successfully');
      } else {
        throw new Error(response.data.error || 'Failed to remove image');
      }
    } catch (error) {
      console.error('Error removing image:', error);
      Alert.alert('Error', error.response?.data?.error || 'Failed to remove profile image');
    } finally {
      setUploading(false);
    }
  };

  const validatePassword = () => {
    if (!passwordData.current_password) {
      Alert.alert('Validation Error', 'Current password is required');
      return false;
    }
    if (!passwordData.new_password) {
      Alert.alert('Validation Error', 'New password is required');
      return false;
    }
    if (passwordData.new_password.length < 6) {
      Alert.alert('Validation Error', 'New password must be at least 6 characters long');
      return false;
    }
    if (passwordData.new_password !== passwordData.confirm_password) {
      Alert.alert('Validation Error', 'New passwords do not match');
      return false;
    }
    return true;
  };

  const handlePasswordSave = async () => {
    if (!validatePassword()) return;

    try {
      setPasswordLoading(true);
      const token = await authToken.getToken();
      
      const response = await axios.put(
        `${baseURL}/change-password`,
        {
          current_password: passwordData.current_password,
          new_password: passwordData.new_password,
          confirm_password: passwordData.confirm_password,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setPasswordData({
          current_password: '',
          new_password: '',
          confirm_password: '',
        });
        setShowPasswordForm(false);
        Alert.alert('Success', 'Password changed successfully');
      } else {
        throw new Error(response.data.error || 'Failed to change password');
      }
    } catch (error) {
      console.error('Error changing password:', error);
      Alert.alert('Error', error.response?.data?.error || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const renderProfileImage = () => {
    // Use selected image first, then user's profile_pic
    const imageSource = image || user?.profile_pic;
    
    return (
      <TouchableOpacity 
        style={styles.profileImageContainer}
        onPress={editing ? pickImage : null}
        disabled={!editing}
      >
        {imageSource ? (
          <Image 
            source={{ uri: imageSource }} 
            style={styles.profileImage} 
          />
        ) : (
          <View style={styles.profileImagePlaceholder}>
            <Icon name="user" size={50} color="#6b7280" />
          </View>
        )}
        {editing && (
          <View style={styles.profileImageOverlay}>
            <Icon name="camera" size={20} color="white" />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (loading && !user) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator animating={true} color="#4f46e5" size="large" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.profileHeader}>
          {renderProfileImage()}

          {editing && user?.profile_pic && !image && (
            <Button
              mode="text"
              onPress={removeImage}
              loading={uploading}
              disabled={uploading}
              style={styles.removeImageButton}
              textColor="#ef4444"
            >
              Remove Image
            </Button>
          )}

          <Text style={styles.profileName}>
            {user?.first_name} {user?.last_name}
          </Text>
          <Text style={styles.profileRole}>
            {user?.role || 'User'}
          </Text>
        </View>

        <View style={styles.profileForm}>
          <TextInput
            label="First Name"
            value={formData.first_name}
            onChangeText={(text) => handleChange('first_name', text)}
            style={styles.input}
            mode="outlined"
            disabled={!editing}
            error={editing && !formData.first_name.trim()}
          />

          <TextInput
            label="Last Name"
            value={formData.last_name}
            onChangeText={(text) => handleChange('last_name', text)}
            style={styles.input}
            mode="outlined"
            disabled={!editing}
            error={editing && !formData.last_name.trim()}
          />

          <TextInput
            label="Email"
            value={formData.email}
            onChangeText={(text) => handleChange('email', text)}
            style={styles.input}
            mode="outlined"
            disabled={!editing}
            keyboardType="email-address"
            error={editing && !formData.email.trim()}
          />

          <TouchableOpacity
            style={styles.datePickerButton}
            onPress={() => editing && setShowDatePicker(true)}
            disabled={!editing}
          >
            <Text style={styles.datePickerLabel}>Birthday</Text>
            <Text style={[styles.datePickerText, !editing && styles.disabledText]}>
              {formatDate(formData.birthday)}
            </Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={formData.birthday}
              mode="date"
              display="default"
              onChange={handleDateChange}
              maximumDate={new Date()}
            />
          )}

          <View style={styles.actionButtons}>
            {!editing ? (
              <>
                <Button
                  mode="contained"
                  onPress={handleEdit}
                  style={styles.primaryButton}
                  buttonColor="#4f46e5"
                >
                  Edit Profile
                </Button>
                <Button
                  mode="outlined"
                  onPress={() => setShowPasswordForm(!showPasswordForm)}
                  style={styles.secondaryButton}
                  textColor="#4f46e5"
                >
                  Change Password
                </Button>
              </>
            ) : (
              <>
                <Button
                  mode="contained"
                  onPress={handleSave}
                  style={styles.primaryButton}
                  buttonColor="#10b981"
                  loading={loading}
                  disabled={loading}
                >
                  Save Changes
                </Button>
                <Button
                  mode="outlined"
                  onPress={handleCancel}
                  style={styles.secondaryButton}
                  textColor="#ef4444"
                  disabled={loading}
                >
                  Cancel
                </Button>
              </>
            )}
          </View>

          {showPasswordForm && (
            <View style={styles.passwordForm}>
              <Text style={styles.passwordFormTitle}>Change Password</Text>
              
              <TextInput
                label="Current Password"
                value={passwordData.current_password}
                onChangeText={(text) => handlePasswordChange('current_password', text)}
                style={styles.input}
                mode="outlined"
                secureTextEntry
                error={!passwordData.current_password && passwordLoading}
              />

              <TextInput
                label="New Password"
                value={passwordData.new_password}
                onChangeText={(text) => handlePasswordChange('new_password', text)}
                style={styles.input}
                mode="outlined"
                secureTextEntry
                error={passwordData.new_password && passwordData.new_password.length < 6}
              />

              <TextInput
                label="Confirm New Password"
                value={passwordData.confirm_password}
                onChangeText={(text) => handlePasswordChange('confirm_password', text)}
                style={styles.input}
                mode="outlined"
                secureTextEntry
                error={passwordData.confirm_password && passwordData.new_password !== passwordData.confirm_password}
              />

              <View style={styles.passwordButtons}>
                <Button
                  mode="contained"
                  onPress={handlePasswordSave}
                  style={styles.primaryButton}
                  buttonColor="#10b981"
                  loading={passwordLoading}
                  disabled={passwordLoading}
                >
                  Update Password
                </Button>
                <Button
                  mode="outlined"
                  onPress={() => {
                    setShowPasswordForm(false);
                    setPasswordData({
                      current_password: '',
                      new_password: '',
                      confirm_password: '',
                    });
                  }}
                  style={styles.secondaryButton}
                  textColor="#ef4444"
                  disabled={passwordLoading}
                >
                  Cancel
                </Button>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6b7280',
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: 'white',
  },
  profileImagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'white',
  },
  profileImageOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#4f46e5',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  removeImageButton: {
    marginTop: 8,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  profileRole: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  profileForm: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  input: {
    marginBottom: 16,
    backgroundColor: 'white',
  },
  datePickerButton: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 4,
    padding: 16,
    marginBottom: 16,
    backgroundColor: 'white',
  },
  datePickerLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  datePickerText: {
    fontSize: 16,
    color: '#111827',
  },
  disabledText: {
    color: '#9ca3af',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  primaryButton: {
    flex: 1,
    marginRight: 8,
  },
  secondaryButton: {
    flex: 1,
    marginLeft: 8,
    borderColor: '#d1d5db',
  },
  passwordForm: {
    marginTop: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  passwordFormTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  passwordButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
});

export default ProfileScreen;