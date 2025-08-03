// screens/UserRoleScreen.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  ActivityIndicator, 
  TouchableOpacity, 
  StyleSheet, 
  TextInput, 
  Modal,
  Dimensions 
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import axios from 'axios';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';
import Toast from 'react-native-toast-message';

const { width } = Dimensions.get('window');

const UserRoleScreen = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [deactivationReason, setDeactivationReason] = useState('');
  const [tempStatus, setTempStatus] = useState('active');

  useEffect(() => {
    const loadData = async () => {
      try {
        const user = await authToken.getUser();
        setCurrentUser(user);
        await fetchUsers();
      } catch (error) {
        console.error('Error loading data:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to load user data',
        });
      }
    };
    loadData();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = await authToken.getToken();
      const response = await axios.get(`${baseURL}/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUsers(response.data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.error || 'Failed to fetch users',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (userId, value) => {
    if (value === 'deactivated') {
      setSelectedUserId(userId);
      setTempStatus(value);
      setShowReasonModal(true);
    } else {
      handleUpdateUser(userId, 'status', value);
    }
  };

  const confirmDeactivation = async () => {
    if (!deactivationReason.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please enter a deactivation reason',
      });
      return;
    }

    try {
      const token = await authToken.getToken();
      await axios.put(
        `${baseURL}/users/${selectedUserId}`,
        { 
          status: tempStatus,
          deactivation_reason: deactivationReason 
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setShowReasonModal(false);
      setDeactivationReason('');
      fetchUsers();
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'User deactivated successfully',
      });
    } catch (error) {
      console.error('Error updating user:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.error || 'Failed to update user',
      });
    }
  };

  const handleUpdateUser = async (userId, field, value) => {
    try {
      const token = await authToken.getToken();
      await axios.put(
        `${baseURL}/users/${userId}`,
        { [field]: value },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      fetchUsers();
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'User updated successfully',
      });
    } catch (error) {
      console.error('Error updating user:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.error || 'Failed to update user',
      });
    }
  };

  const handleDeleteUser = async (userId) => {
    // Your existing delete function implementation
  };

  const getStatusChip = (status) => {
    const isActive = status === 'active';
    return (
      <View style={[styles.statusChip, isActive ? styles.activeChip : styles.inactiveChip]}>
        <View style={[styles.statusDot, isActive ? styles.activeDot : styles.inactiveDot]} />
        <Text style={[styles.statusText, isActive ? styles.activeText : styles.inactiveText]}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Text>
      </View>
    );
  };

  const getRoleChip = (role) => {
    const roleColors = {
      admin: '#fb923c',
      teacher: '#0ea5e9',
      student: '#22c55e'
    };
    
    return (
      <View style={[styles.roleChip, { backgroundColor: `${roleColors[role]}15` }]}>
        <Text style={[styles.roleText, { color: roleColors[role] }]}>
          {role.charAt(0).toUpperCase() + role.slice(1)}
        </Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Loading users...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with Gradient */}
      <View style={styles.header}>
        <Text style={styles.title}>User Management</Text>
        <Text style={styles.subtitle}>Manage user roles and permissions</Text>
      </View>

      {/* Deactivation Reason Modal */}
      <Modal
        visible={showReasonModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowReasonModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Deactivation Required</Text>
              <Text style={styles.modalSubtitle}>
                Please provide a reason for deactivating this user
              </Text>
              
              <TextInput
                style={styles.reasonInput}
                multiline
                numberOfLines={4}
                placeholder="Enter the reason for deactivation..."
                placeholderTextColor="#9CA3AF"
                value={deactivationReason}
                onChangeText={setDeactivationReason}
              />
              
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setShowReasonModal(false);
                    setDeactivationReason('');
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.confirmButton]}
                  onPress={confirmDeactivation}
                >
                  <Text style={styles.confirmButtonText}>Confirm</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {users.map((user) => (
          <View key={user._id} style={styles.userCard}>
            {/* User Info Section */}
            <View style={styles.userHeader}>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>
                  {user.first_name} {user.last_name}
                </Text>
                <Text style={styles.userEmail}>{user.email}</Text>
              </View>
              <View style={styles.userBadges}>
                {getRoleChip(user.role)}
                {getStatusChip(user.status)}
              </View>
            </View>

            {/* Deactivation Reason Display */}
            {user.status === 'deactivated' && user.deactivation_reason && (
              <View style={styles.reasonContainer}>
                <Text style={styles.reasonLabel}>⚠️ Deactivation Reason</Text>
                <Text style={styles.reasonText}>{user.deactivation_reason}</Text>
              </View>
            )}

            {/* Controls Section */}
            <View style={styles.controlsContainer}>
              <View style={styles.pickerRow}>
                <View style={styles.pickerContainer}>
                  <Text style={styles.label}>Role</Text>
                  <View style={styles.pickerWrapper}>
                    <Picker
                      selectedValue={user.role}
                      style={styles.picker}
                      onValueChange={(value) => handleUpdateUser(user._id, 'role', value)}
                      enabled={currentUser?._id !== user._id}
                    >
                      <Picker.Item label="Student" value="student" />
                      <Picker.Item label="Teacher" value="teacher" />
                      <Picker.Item label="Admin" value="admin" />
                    </Picker>
                  </View>
                </View>

                <View style={styles.pickerContainer}>
                  <Text style={styles.label}>Status</Text>
                  <View style={styles.pickerWrapper}>
                    <Picker
                      selectedValue={user.status}
                      style={styles.picker}
                      onValueChange={(value) => handleStatusChange(user._id, value)}
                      enabled={currentUser?._id !== user._id}
                    >
                      <Picker.Item label="Active" value="active" />
                      <Picker.Item label="Deactivated" value="deactivated" />
                    </Picker>
                  </View>
                </View>
              </View>

              {/* Action Buttons */}
              {currentUser?._id !== user._id && (
                <View style={styles.actionsContainer}>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteUser(user._id)}
                  >
                    <Text style={styles.deleteButtonText}>🗑️ Delete</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    paddingTop: 40,
    backgroundColor: '#6366f1',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(79, 70, 229, 0.2)',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#d1d5db',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  userCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.12)',
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 13,
    color: '#6B7280',
  },
  userBadges: {
    alignItems: 'flex-end',
    gap: 8,
  },
  roleChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  roleText: {
    fontSize: 11,
    fontWeight: '600',
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  activeChip: {
    backgroundColor: '#ECFDF5',
  },
  inactiveChip: {
    backgroundColor: '#FEF2F2',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  activeDot: {
    backgroundColor: '#22C55E',
  },
  inactiveDot: {
    backgroundColor: '#EF4444',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  activeText: {
    color: '#22C55E',
  },
  inactiveText: {
    color: '#EF4444',
  },
  reasonContainer: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#EF4444',
  },
  reasonLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#EF4444',
    marginBottom: 4,
  },
  reasonText: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
  },
  controlsContainer: {
    gap: 16,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: 12,
  },
  pickerContainer: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  pickerWrapper: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  picker: {
    height: 40,
    fontSize: 14,
    color: '#374151',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: 8,
  },
  deleteButton: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  deleteButtonText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '600',
  },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width * 0.9,
    maxWidth: 400,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 20,
    lineHeight: 20,
  },
  reasonInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    minHeight: 100,
    textAlignVertical: 'top',
    fontSize: 14,
    color: '#374151',
    backgroundColor: '#F9FAFB',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'flex-end',
  },
  modalButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  confirmButton: {
    backgroundColor: '#8b5cf6',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '600',
  },
  confirmButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default UserRoleScreen;