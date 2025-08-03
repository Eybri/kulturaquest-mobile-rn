import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  Alert,
  Modal,
  Dimensions,
  Platform
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';

const { width } = Dimensions.get('window');

const StudentQuestScreen = ({ navigation }) => {
  const [quests, setQuests] = useState([]);
  const [joinedQuests, setJoinedQuests] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuest, setSelectedQuest] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [previewImage, setPreviewImage] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        await Promise.all([
          fetchAllQuests(),
          fetchJoinedQuests(),
          fetchSubmissions()
        ]);
      } catch (error) {
        console.error('Error fetching data:', error);
        Alert.alert('Error', 'Failed to load quest data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const fetchAllQuests = async () => {
    try {
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/quest/all`, {
        method: 'GET',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setQuests(data || []);
    } catch (error) {
      console.error('Error fetching quests:', error);
      throw error;
    }
  };

  const fetchJoinedQuests = async () => {
    try {
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/quest/joined`, {
        method: 'GET',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setJoinedQuests(data?.participations || []);
    } catch (error) {
      console.error('Error fetching joined quests:', error);
      throw error;
    }
  };

  const fetchSubmissions = async () => {
    try {
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/quest/submissions`, {
        method: 'GET',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setSubmissions(data?.submissions || []);
    } catch (error) {
      console.error('Error fetching submissions:', error);
      throw error;
    }
  };

  const joinQuest = async (questId) => {
    try {
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/quest/join/${questId}`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        Alert.alert('Success', 'You have joined the quest!');
        await fetchJoinedQuests();
      } else {
        const data = await response.json();
        Alert.alert('Error', data?.message || 'Failed to join quest');
      }
    } catch (error) {
      console.error('Error joining quest:', error);
      Alert.alert('Error', 'Failed to join quest');
    }
  };

const submitWork = async () => {
  try {
    setUploading(true);
    
    // Request permissions
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Sorry, we need camera roll permissions to make this work!');
        setUploading(false);
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      setUploading(false);
      return;
    }

    const asset = result.assets[0];
    console.log('Selected asset:', asset);

    // Create FormData
    const formData = new FormData();
    formData.append('filename', {
      uri: asset.uri,
      type: asset.mimeType || 'image/jpeg',
      name: asset.fileName || `submission_${Date.now()}.jpg`,
    });

    const token = await authToken.getToken();
    console.log('Submitting to:', `${baseURL}/quest/submit/${selectedQuest._id}`);
    console.log('FormData:', formData);

    // Add timeout to the fetch request
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000); // 15 second timeout

    const response = await fetch(`${baseURL}/quest/submit/${selectedQuest._id}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        // Don't set Content-Type - let React Native set it automatically
      },
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Server response error:', errorText);
      throw new Error(`Server error: ${response.status}`);
    }

    const responseData = await response.json();
    console.log('Success response:', responseData);
    
    Alert.alert('Success', 'Your work has been submitted!');
    setShowSubmitModal(false);
    await fetchSubmissions();
  } catch (error) {
    console.error('Error submitting work:', error);
    
    if (error.name === 'AbortError') {
      Alert.alert('Timeout', 'The upload took too long. Please try again with a smaller file.');
    } else if (error.message.includes('Network request failed')) {
      Alert.alert('Network Error', 'Please check your internet connection and server URL');
      console.log('Verify your baseURL:', baseURL);
    } else {
      Alert.alert('Error', error.message || 'Failed to submit work');
    }
  } finally {
    setUploading(false);
  }
};
  const openImagePreview = (imageUri) => {
    setPreviewImage(imageUri);
    setShowImagePreview(true);
  };

  const renderQuestCard = (quest) => {
    const isJoined = joinedQuests?.some(q => q?.quest_id?._id === quest._id);
    const submission = submissions?.find(s => s?.quest_id?._id === quest._id);

    return (
      <View key={quest._id} style={styles.questCard}>
        {quest.reference_images?.[0] && (
          <View style={styles.imageContainer}>
            <Image source={{ uri: quest.reference_images[0] }} style={styles.questImage} />
            <TouchableOpacity 
              style={styles.previewButton}
              onPress={() => openImagePreview(quest.reference_images[0])}
            >
              <MaterialIcons name="remove-red-eye" size={20} color="#fff" />
              <Text style={styles.previewButtonText}>Preview</Text>
            </TouchableOpacity>
          </View>
        )}
        
        <View style={styles.questContent}>
          <Text style={styles.questTitle}>{quest.title}</Text>
          <Text style={styles.questDescription}>{quest.description}</Text>
          
          <View style={styles.questMeta}>
            <Text style={styles.questPoints}>{quest.max_points} points</Text>
            <Text style={styles.questDeadline}>
              Due: {new Date(quest.deadline).toLocaleDateString()}
            </Text>
          </View>

          {isJoined ? (
            submission ? (
              <View style={styles.submissionStatus}>
                <Text style={styles.statusText}>
                  Status: {submission.status}
                </Text>
                {submission.points_awarded > 0 && (
                  <Text style={styles.pointsText}>
                    Points Awarded: {submission.points_awarded}
                  </Text>
                )}
              </View>
            ) : (
              <TouchableOpacity
                style={styles.submitButton}
                onPress={() => {
                  setSelectedQuest(quest);
                  setShowSubmitModal(true);
                }}
              >
                <Text style={styles.submitButtonText}>Submit Work</Text>
              </TouchableOpacity>
            )
          ) : (
            <TouchableOpacity
              style={styles.joinButton}
              onPress={() => joinQuest(quest._id)}
            >
              <Text style={styles.joinButtonText}>Join Quest</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.sectionTitle}>Available Quests</Text>
        
        {quests.length > 0 ? (
          quests.map(renderQuestCard)
        ) : (
          <Text style={styles.emptyText}>No quests available</Text>
        )}
      </ScrollView>

      {/* Submit Work Modal */}
      <Modal
        visible={showSubmitModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowSubmitModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Submit Work for {selectedQuest?.title}</Text>
            <Text style={styles.modalText}>
              Upload your completed artwork or project files
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowSubmitModal(false)}
                disabled={uploading}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.submitButton]}
                onPress={submitWork}
                disabled={uploading}
              >
                {uploading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitButtonText}>Upload Work</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Image Preview Modal */}
      <Modal
        visible={showImagePreview}
        transparent={true}
        onRequestClose={() => setShowImagePreview(false)}
      >
        <View style={styles.imagePreviewOverlay}>
          <TouchableOpacity 
            style={styles.closePreviewButton}
            onPress={() => setShowImagePreview(false)}
          >
            <MaterialIcons name="close" size={30} color="#fff" />
          </TouchableOpacity>
          <Image 
            source={{ uri: previewImage }} 
            style={styles.fullSizeImage} 
            resizeMode="contain"
          />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    padding: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#666',
  },
  questCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 15,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  imageContainer: {
    position: 'relative',
  },
  questImage: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  previewButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  previewButtonText: {
    color: '#fff',
    marginLeft: 5,
    fontSize: 14,
  },
  questContent: {
    padding: 15,
  },
  questTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  questDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  questMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  questPoints: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007bff',
  },
  questDeadline: {
    fontSize: 14,
    color: '#666',
  },
  joinButton: {
    backgroundColor: '#007bff',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  joinButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#28a745',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  submissionStatus: {
    backgroundColor: '#f8f9fa',
    padding: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  statusText: {
    fontSize: 14,
    color: '#333',
  },
  pointsText: {
    fontSize: 14,
    color: '#28a745',
    fontWeight: 'bold',
    marginTop: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    width: '85%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalText: {
    fontSize: 16,
    marginBottom: 20,
    color: '#666',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    padding: 12,
    borderRadius: 5,
    width: '48%',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cancelButtonText: {
    color: '#333',
  },
  imagePreviewOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullSizeImage: {
    width: width - 40,
    height: width - 40,
  },
  closePreviewButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 1,
  },
});

export default StudentQuestScreen;