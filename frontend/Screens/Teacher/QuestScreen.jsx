import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Image,
  Platform
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';

const QuestScreen = ({ navigation }) => {
  const [quests, setQuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedQuest, setSelectedQuest] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [artMediumInput, setArtMediumInput] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    deadline: new Date(),
    duration: '',
    difficulty: 'easy',
    quest_type: 'individual',
    max_points: '',
    learning_objectives: '',
    art_mediums: [],
    materials_needed: '',
    category: '',
    color_palette: '',
    reference_images: []
  });

  const difficultyOptions = ['easy', 'intermediate', 'hard'];
  const questTypeOptions = ['individual', 'group'];
  const categoryOptions = ['portrait', 'landscape', 'abstract', 'still life', 'conceptual'];

  useEffect(() => {
    fetchQuests();
    getCurrentUser();
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Sorry, we need camera roll permissions to make this work!');
    }
  };

  const getCurrentUser = async () => {
    try {
      const userData = await authToken.getUser();
      setCurrentUser(userData);
    } catch (error) {
      console.error('Error getting current user:', error);
    }
  };

  const fetchQuests = async () => {
    try {
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/quest/all`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setQuests(data);
      } else {
        throw new Error('Failed to fetch quests');
      }
    } catch (error) {
      console.error('Error fetching quests:', error);
      Alert.alert('Error', 'Failed to fetch quests');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const resetForm = () => ({
    title: '',
    description: '',
    deadline: new Date(),
    duration: '',
    difficulty: 'easy',
    quest_type: 'individual',
    max_points: '',
    learning_objectives: '',
    art_mediums: [],
    materials_needed: '',
    category: '',
    color_palette: '',
    reference_images: []
  });

  const openModal = (quest = null) => {
    setArtMediumInput(''); // Clear art medium input
    if (quest) {
      setEditMode(true);
      setSelectedQuest(quest);
      setFormData({
        ...quest,
        deadline: new Date(quest.deadline),
        duration: quest.duration.toString(),
        max_points: quest.max_points.toString(),
        art_mediums: quest.art_mediums || [],
        reference_images: quest.reference_images || []
      });
    } else {
      setEditMode(false);
      setSelectedQuest(null);
      setFormData(resetForm());
    }
    setModalVisible(true);
  };

  const validateForm = () => {
    const required = ['title', 'description', 'duration', 'max_points'];
    for (let field of required) {
      if (!formData[field]?.toString().trim()) {
        Alert.alert('Validation Error', `${field.replace('_', ' ')} is required`);
        return false;
      }
    }
    return true;
  };

  const pickImages = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
        selectionLimit: 5,
      });

      if (!result.canceled && result.assets) {
        const newImages = result.assets.map(asset => ({
          uri: asset.uri,
          type: 'image/jpeg',
          name: `image_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`,
        }));
        
        setFormData(prev => ({
          ...prev,
          reference_images: [...prev.reference_images, ...newImages]
        }));
      }
    } catch (error) {
      console.error('Error picking images:', error);
      Alert.alert('Error', 'Failed to pick images');
    }
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      reference_images: prev.reference_images.filter((_, i) => i !== index)
    }));
  };

  const addArtMedium = (medium) => {
    const trimmedMedium = medium.trim();
    if (trimmedMedium && !formData.art_mediums.includes(trimmedMedium)) {
      setFormData(prev => ({
        ...prev,
        art_mediums: [...prev.art_mediums, trimmedMedium]
      }));
    }
  };

  const removeArtMedium = (index) => {
    setFormData(prev => ({
      ...prev,
      art_mediums: prev.art_mediums.filter((_, i) => i !== index)
    }));
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setFormData(prev => ({ ...prev, deadline: selectedDate }));
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const token = await authToken.getToken();
      const url = editMode 
        ? `${baseURL}/quest/update/${selectedQuest._id}`
        : `${baseURL}/quest/add`;
      
      const formDataToSend = new FormData();
      
      // Add form fields (excluding teacher_id as it comes from auth token)
      Object.keys(formData).forEach(key => {
        if (key === 'art_mediums') {
          // Send art_mediums as JSON string
          formDataToSend.append(key, JSON.stringify(formData[key] || []));
        } else if (key === 'deadline') {
          formDataToSend.append(key, formData[key].toISOString());
        } else if (key !== 'reference_images' && key !== 'teacher_id') {
          formDataToSend.append(key, formData[key]?.toString() || '');
        }
      });

      // Add images - handle both new images (objects) and existing images (strings)
      if (formData.reference_images && formData.reference_images.length > 0) {
        formData.reference_images.forEach((image, index) => {
          if (typeof image === 'object' && image.uri) {
            // New image with uri, type, name
            formDataToSend.append('reference_images', {
              uri: image.uri,
              type: image.type || 'image/jpeg',
              name: image.name || `image_${index}.jpg`,
            });
          }
          // Note: For existing images (strings), we'll handle them separately
        });
        
        // Send existing image URLs as a separate field
        const existingImages = formData.reference_images.filter(img => typeof img === 'string');
        if (existingImages.length > 0) {
          formDataToSend.append('existing_images', JSON.stringify(existingImages));
        }
      }

      console.log('FormData being sent:');
      // Debug: Log what we're sending
      for (let pair of formDataToSend.entries()) {
        console.log(pair[0], pair[1]);
      }

      const response = await fetch(url, {
        method: editMode ? 'PUT' : 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        body: formDataToSend
      });

      const data = await response.json();
      
      if (response.ok) {
        Alert.alert('Success', editMode ? 'Quest updated successfully' : 'Quest created successfully');
        setModalVisible(false);
        fetchQuests();
      } else {
        console.error('Server error response:', data);
        throw new Error(data.error || data.message || 'Failed to save quest');
      }
    } catch (error) {
      console.error('Error saving quest:', error);
      Alert.alert('Error', error.message || 'Failed to save quest');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (questId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this quest?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteQuest(questId) }
      ]
    );
  };

  const deleteQuest = async (questId) => {
    try {
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/quest/destroy/${questId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        Alert.alert('Success', 'Quest deleted successfully');
        fetchQuests();
      } else {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete quest');
      }
    } catch (error) {
      console.error('Error deleting quest:', error);
      Alert.alert('Error', error.message || 'Failed to delete quest');
    }
  };

  const canEditOrDelete = (quest) => {
    return currentUser && (
      currentUser.role === 'admin' || 
      currentUser._id === quest.teacher_id
    );
  };

  const renderDifficultyBadge = (difficulty) => {
    const colors = { easy: '#28a745', intermediate: '#ffc107', hard: '#dc3545' };
    return (
      <View style={[styles.badge, { backgroundColor: colors[difficulty] }]}>
        <Text style={styles.badgeText}>{difficulty}</Text>
      </View>
    );
  };

const renderQuestCard = (quest) => (
  <TouchableOpacity 
    key={quest._id} 
    style={styles.questCard}
    onPress={() => navigation.navigate('QuestDetails', { questId: quest._id })}
  >
    {quest.reference_images?.length > 0 && (
      <ScrollView horizontal style={styles.imageScroll}>
        {quest.reference_images.map((image, index) => (
          <Image key={index} source={{ uri: image }} style={styles.questImage} />
        ))}
      </ScrollView>
    )}
    
    <View style={styles.questContent}>
      <View style={styles.questHeader}>
        <Text style={styles.questTitle}>{quest.title}</Text>
        {canEditOrDelete(quest) && (
          <View style={styles.questActions}>
            <TouchableOpacity onPress={(e) => {
              e.stopPropagation(); // Prevent triggering the parent TouchableOpacity
              openModal(quest);
            }}>
              <MaterialIcons name="edit" size={20} color="#4CAF50" />
            </TouchableOpacity>
            <TouchableOpacity onPress={(e) => {
              e.stopPropagation(); // Prevent triggering the parent TouchableOpacity
              handleDelete(quest._id);
            }}>
              <MaterialIcons name="delete" size={20} color="#F44336" />
            </TouchableOpacity>
          </View>
        )}
      </View>
      
      <Text style={styles.questDescription}>{quest.description}</Text>
      
      <View style={styles.questMeta}>
        {renderDifficultyBadge(quest.difficulty)}
        <Text style={styles.questType}>{quest.quest_type}</Text>
        <Text style={styles.questPoints}>{quest.max_points} points</Text>
      </View>
      
      {quest.art_mediums?.length > 0 && (
        <View style={styles.mediumsContainer}>
          {quest.art_mediums.map((medium, index) => (
            <View key={index} style={styles.mediumTag}>
              <Text style={styles.mediumText}>{medium}</Text>
            </View>
          ))}
        </View>
      )}
      
      <View style={styles.questFooter}>
        <Text style={styles.questCategory}>{quest.category}</Text>
        <Text style={styles.questDeadline}>
          Due: {new Date(quest.deadline).toLocaleDateString()}
        </Text>
      </View>
    </View>
  </TouchableOpacity>
);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Quests</Text>
        {currentUser?.role === 'teacher' && (
          <TouchableOpacity style={styles.addButton} onPress={() => openModal()}>
            <MaterialIcons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {
          setRefreshing(true);
          fetchQuests();
        }} />}
      >
        {quests.length === 0 ? (
          <View style={styles.emptyState}>
            <Text>No quests available</Text>
          </View>
        ) : (
          quests.map(renderQuestCard)
        )}
      </ScrollView>

      {/* Modal */}
      <Modal
        animationType="slide"
        transparent={false}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editMode ? 'Edit Quest' : 'Create Quest'}
            </Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <MaterialIcons name="close" size={24} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <TextInput
              style={styles.input}
              placeholder="Title*"
              value={formData.title}
              onChangeText={(text) => setFormData({...formData, title: text})}
            />

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Description*"
              multiline
              value={formData.description}
              onChangeText={(text) => setFormData({...formData, description: text})}
            />

            {/* Date Picker */}
            <TouchableOpacity 
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}
            >
              <MaterialIcons name="date-range" size={20} color="#666" />
              <Text style={styles.dateText}>
                Deadline: {formData.deadline.toLocaleDateString()}
              </Text>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={formData.deadline}
                mode="date"
                display="default"
                onChange={handleDateChange}
                minimumDate={new Date()}
              />
            )}

            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Duration (hours)*"
                keyboardType="numeric"
                value={formData.duration}
                onChangeText={(text) => setFormData({...formData, duration: text})}
              />
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Max Points*"
                keyboardType="numeric"
                value={formData.max_points}
                onChangeText={(text) => setFormData({...formData, max_points: text})}
              />
            </View>

            {/* Options Sections */}
            {[
              { title: 'Difficulty', options: difficultyOptions, key: 'difficulty' },
              { title: 'Quest Type', options: questTypeOptions, key: 'quest_type' },
              { title: 'Category', options: categoryOptions, key: 'category' }
            ].map(section => (
              <View key={section.key}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.optionsRow}>
                    {section.options.map(option => (
                      <TouchableOpacity
                        key={option}
                        style={[
                          styles.optionButton,
                          formData[section.key] === option && styles.selectedOption
                        ]}
                        onPress={() => setFormData({...formData, [section.key]: option})}
                      >
                        <Text style={[
                          styles.optionText,
                          formData[section.key] === option && styles.selectedOptionText
                        ]}>
                          {option}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>
            ))}

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Learning Objectives"
              multiline
              value={formData.learning_objectives}
              onChangeText={(text) => setFormData({...formData, learning_objectives: text})}
            />

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Materials Needed"
              multiline
              value={formData.materials_needed}
              onChangeText={(text) => setFormData({...formData, materials_needed: text})}
            />

            <TextInput
              style={styles.input}
              placeholder="Color Palette"
              value={formData.color_palette}
              onChangeText={(text) => setFormData({...formData, color_palette: text})}
            />

            {/* Art Mediums */}
            <Text style={styles.sectionTitle}>Art Mediums</Text>
            <View style={styles.mediumsContainer}>
              {formData.art_mediums.map((medium, index) => (
                <View key={index} style={styles.mediumTag}>
                  <Text style={styles.mediumText}>{medium}</Text>
                  <TouchableOpacity onPress={() => removeArtMedium(index)}>
                    <MaterialIcons name="close" size={16} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
            <View style={styles.row}>
              <TextInput
                style={[styles.input, { flex: 1, marginRight: 10, marginBottom: 0 }]}
                placeholder="Add art medium"
                value={artMediumInput}
                onChangeText={setArtMediumInput}
                onSubmitEditing={() => {
                  if (artMediumInput.trim()) {
                    addArtMedium(artMediumInput.trim());
                    setArtMediumInput('');
                  }
                }}
                returnKeyType="done"
              />
              <TouchableOpacity 
                style={styles.addMediumButton}
                onPress={() => {
                  if (artMediumInput.trim()) {
                    addArtMedium(artMediumInput.trim());
                    setArtMediumInput('');
                  }
                }}
              >
                <MaterialIcons name="add" size={20} color="#007bff" />
              </TouchableOpacity>
            </View>

            {/* Image Upload */}
            <Text style={styles.sectionTitle}>Reference Images</Text>
            <TouchableOpacity style={styles.imageUploadButton} onPress={pickImages}>
              <MaterialIcons name="add-a-photo" size={24} />
              <Text>Add Images</Text>
            </TouchableOpacity>

            {formData.reference_images.length > 0 && (
              <ScrollView horizontal style={styles.imagePreviewContainer}>
                {formData.reference_images.map((image, index) => (
                  <View key={index} style={styles.imagePreviewWrapper}>
                    <Image
                      source={{ uri: typeof image === 'string' ? image : image.uri }}
                      style={styles.imagePreview}
                    />
                    <TouchableOpacity 
                      style={styles.removeImageButton}
                      onPress={() => removeImage(index)}
                    >
                      <MaterialIcons name="close" size={16} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            )}
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.submitButton]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {editMode ? 'Update' : 'Create'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#007bff',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContainer: {
    padding: 15,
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
  imageScroll: {
    maxHeight: 200,
  },
  questImage: {
    width: 200,
    height: 200,
    resizeMode: 'cover',
  },
  questContent: {
    padding: 15,
  },
  questHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  questTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  questActions: {
    flexDirection: 'row',
    gap: 15,
  },
  questDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  questMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  questType: {
    fontSize: 12,
    color: '#666',
  },
  questPoints: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#007bff',
  },
  mediumsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginBottom: 10,
  },
  mediumTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 5,
  },
  mediumText: {
    fontSize: 12,
  },
  questFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  questCategory: {
    fontSize: 12,
    color: '#007bff',
  },
  questDeadline: {
    fontSize: 12,
    color: '#666',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalContent: {
    padding: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    padding: 10,
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    padding: 10,
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
    gap: 10,
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  halfInput: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 5,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
  optionButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  selectedOption: {
    backgroundColor: '#007bff',
    borderColor: '#007bff',
  },
  optionText: {
    color: '#333',
  },
  selectedOptionText: {
    color: '#fff',
  },
  imageUploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    marginBottom: 15,
    justifyContent: 'center',
  },
  imagePreviewContainer: {
    marginBottom: 15,
  },
  imagePreviewWrapper: {
    position: 'relative',
    marginRight: 10,
  },
  imagePreview: {
    width: 100,
    height: 100,
    borderRadius: 4,
  },
  removeImageButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    marginRight: 10,
  },
  cancelButtonText: {
    color: '#333',
  },
  addMediumButton: {
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#007bff',
    marginBottom: 15,
  },
  submitButton: {
    backgroundColor: '#007bff',
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default QuestScreen;