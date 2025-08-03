// screens/LessonScreen.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Alert, 
  ActivityIndicator, 
  Image,
  ScrollView 
} from 'react-native';
import { Button, TextInput, Card, IconButton } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';
import axios from 'axios';

const LessonScreen = () => {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Uncategorized');
  const [selectedImage, setSelectedImage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [currentLessonId, setCurrentLessonId] = useState(null);
  
  // Form validation
  const [titleError, setTitleError] = useState('');
  const [descriptionError, setDescriptionError] = useState('');

  // Category options
  const categories = [
    'Uncategorized',
    'Programming',
    'Design',
    'Business',
    'Marketing',
    'Science',
    'Mathematics',
    'Language',
    'Art',
    'Music',
    'Health',
    'Sports',
    'Other'
  ];

  // Request permissions for image picker
  useEffect(() => {
    (async () => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Sorry, we need camera roll permissions to make this work!');
      }
    })();
  }, []);

  // Fetch all lessons
const fetchLessons = async () => {
  try {
    setRefreshing(true);
    const token = await authToken.getToken();
    const response = await axios.get(`${baseURL}/my/lessons`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    setLessons(response.data.lessons || []);
    setError(null);
  } catch (err) {
    console.error('Error fetching lessons:', err);
    setError('Failed to fetch lessons. Please try again.');
  } finally {
    setLoading(false);
    setRefreshing(false);
  }
};
  useEffect(() => {
    fetchLessons();
  }, []);

  // Image picker
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setSelectedImage(result.assets[0]);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  // Remove selected image
  const removeImage = () => {
    setSelectedImage(null);
  };

  // Validate form
  const validateForm = () => {
    let isValid = true;
    
    if (!title.trim()) {
      setTitleError('Title is required');
      isValid = false;
    } else {
      setTitleError('');
    }
    
    if (!description.trim()) {
      setDescriptionError('Description is required');
      isValid = false;
    } else {
      setDescriptionError('');
    }
    
    return isValid;
  };

  // Handle form submit (create or update)
  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    try {
      setSubmitting(true);
      const token = await authToken.getToken();
      
      // Create FormData for multipart/form-data
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      
      // Add image if selected
      if (selectedImage) {
        formData.append('image', {
          uri: selectedImage.uri,
          type: 'image/jpeg',
          name: 'lesson_image.jpg',
        });
      }
      
      if (isEditing) {
        // Update existing lesson
        await axios.put(`${baseURL}/lesson/${currentLessonId}`, formData, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          }
        });
        Alert.alert('Success', 'Lesson updated successfully!');
      } else {
        // Create new lesson
        await axios.post(`${baseURL}/lesson/add`, formData, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          }
        });
        Alert.alert('Success', 'Lesson created successfully!');
      }
      
      // Reset form and refresh list
      resetForm();
      fetchLessons();
    } catch (err) {
      console.error('Error saving lesson:', err);
      Alert.alert('Error', 'Failed to save lesson. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('Uncategorized');
    setSelectedImage(null);
    setIsEditing(false);
    setCurrentLessonId(null);
    setTitleError('');
    setDescriptionError('');
  };

  // Edit lesson
  const handleEdit = (lesson) => {
    setTitle(lesson.title);
    setDescription(lesson.description);
    setCategory(lesson.category || 'Uncategorized');
    setSelectedImage(lesson.image ? { uri: lesson.image } : null);
    setIsEditing(true);
    setCurrentLessonId(lesson._id);
  };

  // Delete lesson
  const handleDelete = (lessonId) => {
    Alert.alert(
      'Delete Lesson',
      'Are you sure you want to delete this lesson?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => confirmDelete(lessonId) }
      ]
    );
  };

  const confirmDelete = async (lessonId) => {
    try {
      const token = await authToken.getToken();
      await axios.delete(`${baseURL}/lesson/destroy/${lessonId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      fetchLessons();
      Alert.alert('Success', 'Lesson deleted successfully!');
    } catch (err) {
      console.error('Error deleting lesson:', err);
      Alert.alert('Error', 'Failed to delete lesson. Please try again.');
    }
  };

  // Render lesson item
  const renderLessonItem = ({ item }) => (
    <Card style={styles.lessonCard}>
      {item.image && (
        <Card.Cover source={{ uri: item.image }} style={styles.lessonImage} />
      )}
      <Card.Content>
        <Text style={styles.lessonTitle}>{item.title}</Text>
        <Text style={styles.lessonCategory}>Category: {item.category}</Text>
        <Text style={styles.lessonDescription}>{item.description}</Text>
        <Text style={styles.lessonDate}>
          Created: {new Date(item.created_at).toLocaleDateString()}
        </Text>
      </Card.Content>
      <Card.Actions>
        <IconButton
          icon="pencil"
          size={20}
          onPress={() => handleEdit(item)}
        />
        <IconButton
          icon="delete"
          size={20}
          onPress={() => handleDelete(item._id)}
          iconColor="#ff4444"
        />
      </Card.Actions>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <Button mode="contained" onPress={fetchLessons}>
          Retry
        </Button>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>
        {isEditing ? 'Edit Lesson' : 'Create New Lesson'}
      </Text>
      
      {/* Lesson Form */}
      <View style={styles.formContainer}>
        <TextInput
          label="Title"
          value={title}
          onChangeText={setTitle}
          error={!!titleError}
          style={styles.input}
          mode="outlined"
        />
        {titleError ? <Text style={styles.errorText}>{titleError}</Text> : null}
        
        <TextInput
          label="Description"
          value={description}
          onChangeText={setDescription}
          error={!!descriptionError}
          style={styles.input}
          mode="outlined"
          multiline
          numberOfLines={3}
        />
        {descriptionError ? <Text style={styles.errorText}>{descriptionError}</Text> : null}
        
        {/* Category Picker */}
        <View style={styles.pickerContainer}>
          <Text style={styles.pickerLabel}>Category</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={category}
              onValueChange={setCategory}
              style={styles.picker}
            >
              {categories.map((cat) => (
                <Picker.Item key={cat} label={cat} value={cat} />
              ))}
            </Picker>
          </View>
        </View>
        
        {/* Image Upload */}
        <View style={styles.imageContainer}>
          <Text style={styles.imageLabel}>Image (Optional)</Text>
          
          {selectedImage ? (
            <View style={styles.imagePreview}>
              <Image source={{ uri: selectedImage.uri }} style={styles.previewImage} />
              <TouchableOpacity style={styles.removeImageButton} onPress={removeImage}>
                <Text style={styles.removeImageText}>Remove</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.imagePickerButton} onPress={pickImage}>
              <Text style={styles.imagePickerText}>Pick Image</Text>
            </TouchableOpacity>
          )}
        </View>
        
        <View style={styles.buttonGroup}>
          <Button
            mode="contained"
            onPress={handleSubmit}
            style={styles.submitButton}
            loading={submitting}
            disabled={submitting}
          >
            {isEditing ? 'Update' : 'Create'}
          </Button>
          
          {isEditing && (
            <Button
              mode="outlined"
              onPress={resetForm}
              style={styles.cancelButton}
              disabled={submitting}
            >
              Cancel
            </Button>
          )}
        </View>
      </View>
      
      {/* Lessons List */}
      <Text style={styles.listHeader}>Your Lessons</Text>
      <FlatList
        data={lessons}
        renderItem={renderLessonItem}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={fetchLessons}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No lessons found. Create one!</Text>
        }
        scrollEnabled={false}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  formContainer: {
    marginBottom: 20,
  },
  input: {
    marginBottom: 8,
    backgroundColor: 'white',
  },
  pickerContainer: {
    marginBottom: 16,
  },
  pickerLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  pickerWrapper: {
    backgroundColor: 'white',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  picker: {
    height: 50,
  },
  imageContainer: {
    marginBottom: 16,
  },
  imageLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  imagePickerButton: {
    backgroundColor: '#6200ea',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
  },
  imagePickerText: {
    color: 'white',
    fontWeight: 'bold',
  },
  imagePreview: {
    alignItems: 'center',
  },
  previewImage: {
    width: 200,
    height: 150,
    borderRadius: 8,
    marginBottom: 8,
  },
  removeImageButton: {
    backgroundColor: '#ff4444',
    padding: 8,
    borderRadius: 4,
  },
  removeImageText: {
    color: 'white',
    fontWeight: 'bold',
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  submitButton: {
    flex: 1,
    marginRight: 8,
  },
  cancelButton: {
    flex: 1,
  },
  listHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
    color: '#333',
  },
  listContainer: {
    paddingBottom: 20,
  },
  lessonCard: {
    marginBottom: 12,
    elevation: 2,
  },
  lessonImage: {
    height: 200,
  },
  lessonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  lessonCategory: {
    fontSize: 14,
    color: '#6200ea',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  lessonDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  lessonDate: {
    fontSize: 12,
    color: '#888',
  },
  errorText: {
    color: 'red',
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#888',
  },
});

export default LessonScreen;