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
  RefreshControl
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';

const ArtStoryScreen = () => {
  const [artStories, setArtStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedStory, setSelectedStory] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    context: '',
    story: ''
  });

  useEffect(() => {
    fetchArtStories();
  }, []);

  const fetchArtStories = async () => {
    try {
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/art/all`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      if (data.success) {
        setArtStories(data.artStories);
      }
    } catch (error) {
      console.error('Error fetching art stories:', error);
      Alert.alert('Error', 'Failed to fetch art stories');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchArtStories();
  };

  const openModal = (story = null) => {
    if (story) {
      setEditMode(true);
      setSelectedStory(story);
      setFormData({
        title: story.title,
        artist: story.artist,
        context: story.context,
        story: story.story
      });
    } else {
      setEditMode(false);
      setSelectedStory(null);
      setFormData({
        title: '',
        artist: '',
        context: '',
        story: ''
      });
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditMode(false);
    setSelectedStory(null);
    setFormData({
      title: '',
      artist: '',
      context: '',
      story: ''
    });
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      Alert.alert('Validation Error', 'Title is required');
      return false;
    }
    if (!formData.artist.trim()) {
      Alert.alert('Validation Error', 'Artist is required');
      return false;
    }
    if (!formData.context.trim()) {
      Alert.alert('Validation Error', 'Context is required');
      return false;
    }
    if (!formData.story.trim()) {
      Alert.alert('Validation Error', 'Story is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const token = await authToken.getToken();
      const url = editMode 
        ? `${baseURL}/art-story/${selectedStory._id}`
        : `${baseURL}/art-story/add`;
      
      const method = editMode ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      
      if (data.success) {
        Alert.alert(
          'Success', 
          editMode ? 'Art story updated successfully' : 'Art story created successfully'
        );
        closeModal();
        fetchArtStories();
      } else {
        Alert.alert('Error', data.error || 'Failed to save art story');
      }
    } catch (error) {
      console.error('Error saving art story:', error);
      Alert.alert('Error', 'Failed to save art story');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (story) => {
    Alert.alert(
      'Confirm Delete',
      `Are you sure you want to delete "${story.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteStory(story._id) }
      ]
    );
  };

  const deleteStory = async (storyId) => {
    try {
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/art-story/destroy/${storyId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (data.success) {
        Alert.alert('Success', 'Art story deleted successfully');
        fetchArtStories();
      } else {
        Alert.alert('Error', data.error || 'Failed to delete art story');
      }
    } catch (error) {
      console.error('Error deleting art story:', error);
      Alert.alert('Error', 'Failed to delete art story');
    }
  };

  const renderStoryCard = (story) => (
    <View key={story._id} style={styles.storyCard}>
      <View style={styles.storyHeader}>
        <Text style={styles.storyTitle}>{story.title}</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.editButton]}
            onPress={() => openModal(story)}
          >
            <Icon name="edit" size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDelete(story)}
          >
            <Icon name="delete" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
      
      <Text style={styles.artistText}>by {story.artist}</Text>
      <Text style={styles.contextText}>{story.context}</Text>
      <Text style={styles.storyText} numberOfLines={3}>
        {story.story}
      </Text>
      <Text style={styles.dateText}>
        Created: {new Date(story.createdAt).toLocaleDateString()}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={styles.loadingText}>Loading art stories...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Art Stories Management</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => openModal()}
        >
          <Icon name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {artStories.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="palette" size={64} color="#ccc" />
            <Text style={styles.emptyStateText}>No art stories yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Create your first art story to get started
            </Text>
          </View>
        ) : (
          artStories.map(renderStoryCard)
        )}
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editMode ? 'Edit Art Story' : 'Add New Art Story'}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <Icon name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Title *</Text>
                <TextInput
                  style={styles.textInput}
                  value={formData.title}
                  onChangeText={(text) => setFormData({...formData, title: text})}
                  placeholder="Enter story title"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Artist *</Text>
                <TextInput
                  style={styles.textInput}
                  value={formData.artist}
                  onChangeText={(text) => setFormData({...formData, artist: text})}
                  placeholder="Enter artist name"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Context *</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={formData.context}
                  onChangeText={(text) => setFormData({...formData, context: text})}
                  placeholder="Enter historical context"
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Story *</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={formData.story}
                  onChangeText={(text) => setFormData({...formData, story: text})}
                  placeholder="Enter the full story"
                  multiline
                  numberOfLines={5}
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={closeModal}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    {editMode ? 'Update' : 'Create'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333'
  },
  addButton: {
    backgroundColor: '#007bff',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center'
  },
  scrollView: {
    flex: 1,
    padding: 16
  },
  storyCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2
  },
  storyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  storyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center'
  },
  editButton: {
    backgroundColor: '#28a745'
  },
  deleteButton: {
    backgroundColor: '#dc3545'
  },
  artistText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#666',
    marginBottom: 4
  },
  contextText: {
    fontSize: 14,
    color: '#777',
    marginBottom: 8
  },
  storyText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    marginBottom: 8
  },
  dateText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right'
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666'
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center'
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '90%',
    maxHeight: '80%',
    elevation: 5
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333'
  },
  modalBody: {
    padding: 16
  },
  inputGroup: {
    marginBottom: 16
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#fafafa'
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top'
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee'
  },
  modalButton: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8
  },
  cancelButton: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd'
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600'
  },
  saveButton: {
    backgroundColor: '#007bff'
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  }
});

export default ArtStoryScreen;