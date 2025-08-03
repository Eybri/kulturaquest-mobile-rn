import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Button, Modal, TextInput, Card } from 'react-native-paper';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Toast from 'react-native-toast-message';

const AnnouncementScreen = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [currentAnnouncement, setCurrentAnnouncement] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    message: ''
  });
  const [currentUser, setCurrentUser] = useState(null);

  // Fetch current user and announcements
  useEffect(() => {
    const initialize = async () => {
      const user = await authToken.getUser();
      setCurrentUser(user);
      fetchAnnouncements();
    };
    initialize();
  }, []);

  // Fetch announcements
  const fetchAnnouncements = async () => {
    try {
      setRefreshing(true);
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/announcements/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setAnnouncements(data.announcements);
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Failed to load announcements',
        position: 'bottom'
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Handle create announcement
  const handleCreate = async () => {
    if (!formData.title || !formData.message) {
      Toast.show({
        type: 'error',
        text1: 'Title and message are required',
        position: 'bottom'
      });
      return;
    }

    try {
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/announcement/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (data.success) {
        setModalVisible(false);
        setFormData({ title: '', message: '' });
        fetchAnnouncements();
        Toast.show({
          type: 'success',
          text1: 'Announcement posted',
          position: 'bottom'
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Failed to post announcement',
        position: 'bottom'
      });
    }
  };

  // Handle update announcement
  const handleUpdate = async () => {
    if (!formData.title || !formData.message) {
      Toast.show({
        type: 'error',
        text1: 'Title and message are required',
        position: 'bottom'
      });
      return;
    }

    try {
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/announcement/${currentAnnouncement._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (data.success) {
        setEditModalVisible(false);
        setCurrentAnnouncement(null);
        setFormData({ title: '', message: '' });
        fetchAnnouncements();
        Toast.show({
          type: 'success',
          text1: 'Announcement updated',
          position: 'bottom'
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Failed to update announcement',
        position: 'bottom'
      });
    }
  };

  // Handle delete announcement
  const handleDelete = async (id) => {
    try {
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/announcement/destroy/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        fetchAnnouncements();
        Toast.show({
          type: 'success',
          text1: 'Announcement deleted',
          position: 'bottom'
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Failed to delete announcement',
        position: 'bottom'
      });
    }
  };

  // Open create modal with empty form
  const openCreateModal = () => {
    setFormData({ title: '', message: '' });
    setModalVisible(true);
  };

  // Open edit modal with announcement data
  const openEditModal = (announcement) => {
    setCurrentAnnouncement(announcement);
    setFormData({
      title: announcement.title,
      message: announcement.message
    });
    setEditModalVisible(true);
  };

  // Close create modal and reset form
  const closeCreateModal = () => {
    setModalVisible(false);
    setFormData({ title: '', message: '' });
  };

  // Close edit modal and reset form
  const closeEditModal = () => {
    setEditModalVisible(false);
    setCurrentAnnouncement(null);
    setFormData({ title: '', message: '' });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Announcements</Text>
        <Button
          mode="contained"
          onPress={openCreateModal}
          style={styles.addButton}
          icon="plus"
        >
          New
        </Button>
      </View>

      {/* Announcements List */}
      <FlatList
        data={announcements}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={fetchAnnouncements}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <View style={styles.actions}>
                  <TouchableOpacity onPress={() => openEditModal(item)}>
                    <Icon name="edit" size={20} color="#666" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(item._id)}>
                    <Icon name="delete" size={20} color="#666" />
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={styles.cardMessage}>{item.message}</Text>
              <Text style={styles.cardFooter}>
                {new Date(item.date_posted).toLocaleDateString()}
              </Text>
            </Card.Content>
          </Card>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No announcements yet</Text>
            <Button 
              mode="contained" 
              onPress={openCreateModal}
              style={styles.emptyButton}
            >
              Create your first announcement
            </Button>
          </View>
        }
      />

      {/* Create Announcement Modal */}
      <Modal
        visible={modalVisible}
        onDismiss={closeCreateModal}
        contentContainerStyle={styles.modalContainer}
      >
        <Card>
          <Card.Title title="New Announcement" />
          <Card.Content>
            <TextInput
              label="Title"
              value={formData.title}
              onChangeText={(text) => setFormData({ ...formData, title: text })}
              style={styles.input}
              mode="outlined"
              placeholder="What's the title?"
            />
            <TextInput
              label="Message"
              value={formData.message}
              onChangeText={(text) => setFormData({ ...formData, message: text })}
              style={[styles.input, styles.messageInput]}
              mode="outlined"
              multiline
              numberOfLines={4}
              placeholder="What's on your mind?"
            />
            <View style={styles.modalButtons}>
              <Button
                mode="text"
                onPress={closeCreateModal}
                style={styles.cancelButton}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={handleCreate}
                style={styles.submitButton}
              >
                Post
              </Button>
            </View>
          </Card.Content>
        </Card>
      </Modal>

      {/* Edit Announcement Modal */}
      <Modal
        visible={editModalVisible}
        onDismiss={closeEditModal}
        contentContainerStyle={styles.modalContainer}
      >
        <Card>
          <Card.Title title="Edit Announcement" />
          <Card.Content>
            <TextInput
              label="Title"
              value={formData.title}
              onChangeText={(text) => setFormData({ ...formData, title: text })}
              style={styles.input}
              mode="outlined"
            />
            <TextInput
              label="Message"
              value={formData.message}
              onChangeText={(text) => setFormData({ ...formData, message: text })}
              style={[styles.input, styles.messageInput]}
              mode="outlined"
              multiline
              numberOfLines={4}
            />
            <View style={styles.modalButtons}>
              <Button
                mode="text"
                onPress={closeEditModal}
                style={styles.cancelButton}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={handleUpdate}
                style={styles.submitButton}
              >
                Update
              </Button>
            </View>
          </Card.Content>
        </Card>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff'
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold'
  },
  addButton: {
    borderRadius: 20,
    backgroundColor: '#1877f2'
  },
  card: {
    marginBottom: 12,
    borderWidth: 0,
    backgroundColor: '#fff'
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1
  },
  cardMessage: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333'
  },
  cardFooter: {
    fontSize: 12,
    color: '#65676b'
  },
  actions: {
    flexDirection: 'row',
    gap: 12
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32
  },
  emptyText: {
    fontSize: 16,
    color: '#65676b',
    marginBottom: 16
  },
  emptyButton: {
    borderRadius: 20,
    backgroundColor: '#1877f2'
  },
  modalContainer: {
    padding: 16,
    width: '90%',
    alignSelf: 'center'
  },
  input: {
    marginBottom: 12,
    backgroundColor: '#fff'
  },
  messageInput: {
    minHeight: 100,
    textAlignVertical: 'top'
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
    gap: 8
  },
  cancelButton: {
    color: '#65676b'
  },
  submitButton: {
    backgroundColor: '#1877f2'
  }
});

export default AnnouncementScreen;