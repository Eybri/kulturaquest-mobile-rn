import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';

const QuestSubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [points, setPoints] = useState('');
  const [status, setStatus] = useState('pending');

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/quest/teacher/submissions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setSubmissions(data.submissions || []);
    } catch (error) {
      console.error('Error fetching submissions:', error);
      Alert.alert('Error', 'Failed to load submissions');
    } finally {
      setLoading(false);
    }
  };

  const updateSubmission = async () => {
    try {
      const token = await authToken.getToken();
      const response = await fetch(
        `${baseURL}/quest/submission/${selectedSubmission._id}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status,
            points_awarded: Number(points)
          })
        }
      );

      if (response.ok) {
        Alert.alert('Success', 'Submission updated successfully');
        setShowModal(false);
        fetchSubmissions();
      } else {
        const data = await response.json();
        Alert.alert('Error', data.message || 'Failed to update submission');
      }
    } catch (error) {
      console.error('Error updating submission:', error);
      Alert.alert('Error', 'Failed to update submission');
    }
  };

  const openSubmission = (submission) => {
    setSelectedSubmission(submission);
    setPoints(submission.points_awarded.toString());
    setStatus(submission.status);
    setShowModal(true);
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
        <Text style={styles.title}>Student Submissions</Text>
        
        {submissions.length === 0 ? (
          <Text style={styles.emptyText}>No submissions yet</Text>
        ) : (
          submissions.map((submission) => (
            <TouchableOpacity
              key={submission._id}
              style={styles.submissionCard}
              onPress={() => openSubmission(submission)}
            >
              <View style={styles.submissionHeader}>
                <Text style={styles.studentName}>
                  {submission.student_id?.first_name} {submission.student_id?.last_name}
                </Text>
                <View style={[
                  styles.statusBadge,
                  submission.status === 'approved' && styles.approvedBadge,
                  submission.status === 'rejected' && styles.rejectedBadge
                ]}>
                  <Text style={styles.statusText}>{submission.status}</Text>
                </View>
              </View>
              
              <Text style={styles.questTitle}>{submission.quest_id?.title}</Text>
              
              {submission.filename && (
                <Image
                  source={{ uri: submission.filename }}
                  style={styles.submissionImage}
                  resizeMode="contain"
                />
              )}
              
              {submission.points_awarded > 0 && (
                <Text style={styles.pointsText}>
                  Points: {submission.points_awarded}/{submission.quest_id?.max_points}
                </Text>
              )}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Submission Detail Modal */}
      <Modal
        visible={showModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {selectedSubmission?.student_id?.first_name}'s Submission
            </Text>
            
            {selectedSubmission?.filename && (
              <Image
                source={{ uri: selectedSubmission.filename }}
                style={styles.modalImage}
                resizeMode="contain"
              />
            )}
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Status</Text>
              <View style={styles.statusButtons}>
                <TouchableOpacity
                  style={[
                    styles.statusButton,
                    status === 'pending' && styles.statusButtonActive
                  ]}
                  onPress={() => setStatus('pending')}
                >
                  <Text>Pending</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.statusButton,
                    status === 'approved' && styles.statusButtonActive
                  ]}
                  onPress={() => setStatus('approved')}
                >
                  <Text>Approved</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.statusButton,
                    status === 'rejected' && styles.statusButtonActive
                  ]}
                  onPress={() => setStatus('rejected')}
                >
                  <Text>Rejected</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Points (Max: {selectedSubmission?.quest_id?.max_points})</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={points}
                onChangeText={setPoints}
                placeholder="Enter points"
              />
            </View>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={updateSubmission}
              >
                <Text style={styles.saveButtonText}>Save</Text>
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
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    padding: 15,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#666',
  },
  submissionCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  submissionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  studentName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: '#e0e0e0',
  },
  approvedBadge: {
    backgroundColor: '#d4edda',
  },
  rejectedBadge: {
    backgroundColor: '#f8d7da',
  },
  statusText: {
    textTransform: 'capitalize',
  },
  questTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  submissionImage: {
    width: '100%',
    height: 200,
    marginBottom: 10,
    borderRadius: 5,
  },
  pointsText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#28a745',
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
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  modalImage: {
    width: '100%',
    height: 200,
    marginBottom: 15,
    borderRadius: 5,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    marginBottom: 5,
    fontWeight: 'bold',
  },
  statusButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusButton: {
    flex: 1,
    padding: 10,
    marginHorizontal: 2,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    borderRadius: 5,
  },
  statusButtonActive: {
    backgroundColor: '#007bff',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    backgroundColor: '#fff',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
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
  saveButton: {
    backgroundColor: '#007bff',
  },
  saveButtonText: {
    color: '#fff',
  },
});

export default QuestSubmissions;