import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaView
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';

const ViewQuestDetails = ({ route, navigation }) => {
  const { questId } = route.params;
  const [quest, setQuest] = useState(null);
  const [creator, setCreator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQuestDetails = async () => {
      try {
        const token = await authToken.getToken();
        
        // Fetch quest details
        const questResponse = await fetch(`${baseURL}/quest/${questId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!questResponse.ok) {
          throw new Error('Failed to fetch quest details');
        }
        
        const questData = await questResponse.json();
        setQuest(questData);
        
        // Fetch creator details if available
        if (questData.teacher_id) {
          const creatorResponse = await fetch(`${baseURL}/users/${questData.teacher_id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          if (creatorResponse.ok) {
            const creatorData = await creatorResponse.json();
            setCreator(creatorData);
          }
        }
        
      } catch (err) {
        console.error('Error fetching quest details:', err);
        setError(err.message || 'Failed to load quest details');
      } finally {
        setLoading(false);
      }
    };

    fetchQuestDetails();
  }, [questId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!quest) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Quest not found</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header with Back Button */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.navigate('QuestScreen')}
        >
          <MaterialIcons name="arrow-back" size={24} color="#007bff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Quest Details</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.container}>
        {/* Quest Images */}
        {quest.reference_images?.length > 0 && (
          <ScrollView horizontal style={styles.imageScroll}>
            {quest.reference_images.map((image, index) => (
              <Image key={index} source={{ uri: image }} style={styles.questImage} />
            ))}
          </ScrollView>
        )}
        
        <View style={styles.contentContainer}>
          {/* Quest Title and Basic Info */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>{quest.title}</Text>
            <View style={styles.metaContainer}>
              <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(quest.difficulty) }]}>
                <Text style={styles.difficultyText}>{quest.difficulty}</Text>
              </View>
              <Text style={styles.points}>{quest.max_points} points</Text>
            </View>
          </View>
          
          {/* Creator Info */}
          {creator && (
            <View style={styles.creatorContainer}>
              <Text style={styles.sectionTitle}>Created By</Text>
              <View style={styles.creatorInfo}>
                <Image 
                  source={{ uri: creator.avatar || 'https://via.placeholder.com/50' }} 
                  style={styles.creatorAvatar} 
                />
                <View style={styles.creatorDetails}>
                  <Text style={styles.creatorName}>{creator.name || 'Unknown'}</Text>
                  <Text style={styles.creatorRole}>{creator.role || 'Teacher'}</Text>
                </View>
              </View>
            </View>
          )}
          
          {/* Quest Details */}
          <View style={styles.detailsSection}>
            <Text style={styles.sectionTitle}>Details</Text>
            <View style={styles.detailRow}>
              <MaterialIcons name="date-range" size={20} color="#666" />
              <Text style={styles.detailText}>Deadline: {formatDate(quest.deadline)}</Text>
            </View>
            <View style={styles.detailRow}>
              <MaterialIcons name="access-time" size={20} color="#666" />
              <Text style={styles.detailText}>Duration: {quest.duration} hours</Text>
            </View>
            <View style={styles.detailRow}>
              <MaterialIcons name="category" size={20} color="#666" />
              <Text style={styles.detailText}>Type: {quest.quest_type}</Text>
            </View>
            <View style={styles.detailRow}>
              <MaterialIcons name="palette" size={20} color="#666" />
              <Text style={styles.detailText}>Category: {quest.category || 'Not specified'}</Text>
            </View>
          </View>
          
          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.descriptionText}>{quest.description}</Text>
          </View>
          
          {/* Learning Objectives */}
          {quest.learning_objectives && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Learning Objectives</Text>
              <Text style={styles.descriptionText}>{quest.learning_objectives}</Text>
            </View>
          )}
          
          {/* Art Mediums */}
          {quest.art_mediums?.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Art Mediums</Text>
              <View style={styles.mediumsContainer}>
                {quest.art_mediums.map((medium, index) => (
                  <View key={index} style={styles.mediumTag}>
                    <Text style={styles.mediumText}>{medium}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
          
          {/* Materials Needed */}
          {quest.materials_needed && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Materials Needed</Text>
              <Text style={styles.descriptionText}>{quest.materials_needed}</Text>
            </View>
          )}
          
          {/* Color Palette */}
          {quest.color_palette && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Color Palette</Text>
              <Text style={styles.descriptionText}>{quest.color_palette}</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const getDifficultyColor = (difficulty) => {
  switch (difficulty) {
    case 'easy': return '#28a745';
    case 'intermediate': return '#ffc107';
    case 'hard': return '#dc3545';
    default: return '#6c757d';
  }
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    padding: 5,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 34, // Same as back button for balance
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  errorText: {
    fontSize: 16,
    color: '#dc3545',
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  imageScroll: {
    maxHeight: 250,
  },
  questImage: {
    width: 300,
    height: 250,
    resizeMode: 'cover',
  },
  contentContainer: {
    padding: 20,
  },
  titleSection: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  difficultyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
    marginRight: 10,
  },
  difficultyText: {
    color: '#fff',
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  points: {
    fontSize: 16,
    color: '#007bff',
    fontWeight: 'bold',
  },
  creatorContainer: {
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  creatorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  creatorAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  creatorDetails: {
    flex: 1,
  },
  creatorName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 3,
  },
  creatorRole: {
    fontSize: 14,
    color: '#666',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  detailsSection: {
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 16,
    marginLeft: 10,
    color: '#333',
  },
  section: {
    marginBottom: 20,
  },
  descriptionText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#555',
  },
  mediumsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  mediumTag: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 8,
  },
  mediumText: {
    fontSize: 14,
    color: '#333',
  },
});

export default ViewQuestDetails;