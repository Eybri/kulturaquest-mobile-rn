import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  ScrollView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import authToken from '../../utils/authToken';
import baseURL from '../../assets/common/baseurl';

const UploadScreen = () => {
  const navigation = useNavigation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    checkAuthentication();
  }, []);

  const checkAuthentication = async () => {
    try {
      setLoading(true);
      const token = await authToken.getToken();
      const userData = await authToken.getUser();

      if (!token || !userData) {
        showToast('error', 'Authentication Required', 'Please login to upload artwork');
        setTimeout(() => navigation.navigate('Login'), 3000);
        return;
      }

      if (userData.role !== 'student') {
        showToast('error', 'Access Denied', 'Only students can upload artworks');
        setTimeout(() => navigation.goBack(), 3000);
        return;
      }

      setUser(userData);
    } catch (error) {
      console.error('Auth check error:', error);
      showToast('error', 'Authentication Error', 'Please try logging in again');
      setTimeout(() => navigation.navigate('Login'), 3000);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (type, text1, text2) => {
    Toast.show({ type, text1, text2, visibilityTime: 3000 });
  };

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant permission to access your photos to upload artwork.', [{ text: 'OK' }]);
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    Alert.alert('Select Image', 'Choose how you want to select your artwork', [
      { text: 'Camera', onPress: openCamera },
      { text: 'Gallery', onPress: openGallery },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Camera permission is required');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0]);
    }
  };

  const openGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0]);
    }
  };

  const validateForm = () => {
    if (!selectedImage) {
      showToast('error', 'Image Required', 'Please select an artwork image');
      return false;
    }
    if (!title.trim()) {
      showToast('error', 'Title Required', 'Please enter a title for your artwork');
      return false;
    }
    if (!description.trim()) {
      showToast('error', 'Description Required', 'Please enter a description for your artwork');
      return false;
    }
    return true;
  };

  const uploadArtwork = async () => {
    if (!validateForm()) return;

    try {
      setUploading(true);
      const token = await authToken.getToken();

      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      
      const fileExtension = selectedImage.uri.split('.').pop() || 'jpg';
      const fileName = `artwork_${Date.now()}.${fileExtension}`;
      
      formData.append('image', {
        uri: selectedImage.uri,
        type: selectedImage.mimeType || selectedImage.type || 'image/jpeg',
        name: fileName,
      });

      const response = await fetch(`${baseURL}/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.success) {
        showToast('success', 'Upload Successful', 'Your artwork has been submitted for review');
        setSelectedImage(null);
        setTitle('');
        setDescription('');
        setTimeout(() => navigation.navigate('ArtGallery'), 2000);
      } else {
        throw new Error(data.error || `Upload failed with status ${response.status}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      
      let errorMessage = 'Please try again';
      if (error.message.includes('Network')) errorMessage = 'Check your internet connection';
      else if (error.message.includes('401')) errorMessage = 'Please login again';
      else if (error.message.includes('403')) errorMessage = 'Access denied - students only';
      else if (error.message.includes('413')) errorMessage = 'File too large - max 50MB';
      else if (error.message.includes('Unsupported file type')) errorMessage = 'Use JPG, JPEG, PNG, JFIF, or WEBP format';
      
      showToast('error', 'Upload Failed', errorMessage);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3D5AFE" />
        <Text style={styles.loadingText}>Checking authentication...</Text>
      </View>
    );
  }

  if (!user) return null;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Upload Artwork</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Welcome Card */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeIcon}>
            <Ionicons name="brush" size={28} color="#4f46e5" />
          </View>
          <Text style={styles.welcomeTitle}>Welcome, {user.name}!</Text>
          <Text style={styles.welcomeSubtitle}>Share your creativity with the world</Text>
        </View>

        {/* Image Upload */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Artwork</Text>
          <TouchableOpacity style={styles.imageUploadCard} onPress={pickImage} disabled={uploading}>
            {selectedImage ? (
              <View style={styles.selectedImageContainer}>
                <Image source={{ uri: selectedImage.uri }} style={styles.selectedImage} />
                <TouchableOpacity style={styles.changeImageButton} onPress={pickImage}>
                  <Ionicons name="camera" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.uploadPlaceholder}>
                <View style={styles.uploadIconContainer}>
                  <Ionicons name="cloud-upload" size={32} color="#4f46e5" />
                </View>
                <Text style={styles.uploadText}>Tap to select image</Text>
                <Text style={styles.uploadSubtext}>Camera or Gallery</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Form Fields */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Artwork Details</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Title</Text>
            <TextInput
              style={styles.textInput}
              value={title}
              onChangeText={setTitle}
              placeholder="Enter artwork title"
              placeholderTextColor="#9E9E9E"
              maxLength={100}
              editable={!uploading}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Describe your artwork, inspiration, or technique used..."
              placeholderTextColor="#9E9E9E"
              multiline
              numberOfLines={4}
              maxLength={500}
              editable={!uploading}
            />
            <Text style={styles.charCount}>{description.length}/500</Text>
          </View>
        </View>

        {/* Upload Button */}
        <TouchableOpacity
          style={[styles.uploadButton, uploading && styles.uploadButtonDisabled]}
          onPress={uploadArtwork}
          disabled={uploading}
        >
          {uploading ? (
            <View style={styles.uploadingContainer}>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text style={styles.uploadButtonText}>Uploading...</Text>
            </View>
          ) : (
            <>
              <Ionicons name="cloud-upload" size={20} color="#FFFFFF" style={styles.uploadIcon} />
              <Text style={styles.uploadButtonText}>Upload Artwork</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Guidelines */}
        <View style={styles.guidelinesCard}>
          <View style={styles.guidelinesHeader}>
            <Ionicons name="information-circle" size={20} color="#4f46e5" />
            <Text style={styles.guidelinesTitle}>Upload Guidelines</Text>
          </View>
          <View style={styles.guidelinesList}>
            <Text style={styles.guidelineItem}>• Your artwork will be reviewed before being published</Text>
            <Text style={styles.guidelineItem}>• Ensure image quality is clear and well-lit</Text>
            <Text style={styles.guidelineItem}>• Original artwork only - no copyrighted material</Text>
            <Text style={styles.guidelineItem}>• Appropriate content only - follow community guidelines</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 54 : 20,
    paddingBottom: 20,
    backgroundColor: '#3D5AFE',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 8,
    shadowColor: '#3D5AFE',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  backButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 16,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  welcomeCard: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 16,
    marginBottom: 24,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  welcomeIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E8EAFD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 16,
  },
  imageUploadCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  selectedImageContainer: {
    position: 'relative',
  },
  selectedImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  changeImageButton: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: '#3D5AFE',
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#3D5AFE',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  uploadPlaceholder: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
    borderRadius: 16,
    margin: 2,
  },
  uploadIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E8EAFD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  uploadText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
  },
  uploadSubtext: {
    fontSize: 14,
    color: '#666666',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#212121',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'right',
    marginTop: 6,
  },
  uploadButton: {
    backgroundColor: '#4f46e5',
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    elevation: 6,
    shadowColor: '#3D5AFE',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  uploadButtonDisabled: {
    backgroundColor: '#4f46e5',
    elevation: 2,
    shadowOpacity: 0.1,
  },
  uploadButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  uploadIcon: {
    marginRight: 8,
  },
  uploadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  guidelinesCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  guidelinesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  guidelinesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginLeft: 8,
  },
  guidelinesList: {
    paddingLeft: 8,
  },
  guidelineItem: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 8,
  },
});

export default UploadScreen;