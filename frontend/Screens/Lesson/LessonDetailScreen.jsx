import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Image,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';

const { width, height } = Dimensions.get('window');

const LessonDetailScreen = ({ navigation, route }) => {
  const { lessonId, lesson: initialLesson } = route.params;
  const [lesson, setLesson] = useState(initialLesson || null);
  const [loading, setLoading] = useState(!initialLesson);
  const [error, setError] = useState(null);
  const [progressLoading, setProgressLoading] = useState(false);
  
  // Progress state
  const [progress, setProgress] = useState({
    status: 'not_started',
    points: 0,
    completed_at: null,
    started_at: null
  });
  
  const [readingTime, setReadingTime] = useState(0);
  const [studyTimer, setStudyTimer] = useState(null);

  // Fetch lesson details if not provided
  const fetchLessonDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${baseURL}/lesson/${lessonId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        setLesson(data.lesson);
        await fetchLessonProgress(data.lesson._id);
      } else {
        setError(data.error || 'Failed to fetch lesson details');
      }
    } catch (err) {
      console.error('Error fetching lesson:', err);
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch lesson progress from API
  const fetchLessonProgress = async (lessonId) => {
    try {
      const token = await authToken.getToken();
      
      const response = await fetch(`${baseURL}/lesson/${lessonId}/progress`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      
      if (data.success) {
        setProgress({
          status: data.progress.status,
          points: data.progress.points,
          completed_at: data.progress.completed_at,
          started_at: data.progress.createdAt
        });
      } else {
        // No progress found - lesson not started
        setProgress({
          status: 'not_started',
          points: 0,
          completed_at: null,
          started_at: null
        });
      }
    } catch (err) {
      console.log('No progress found for this lesson');
      setProgress({
        status: 'not_started',
        points: 0,
        completed_at: null,
        started_at: null
      });
    }
  };

  // Update lesson progress via API
  const updateLessonProgress = async (status, points = null) => {
    try {
      setProgressLoading(true);
      const token = await authToken.getToken();
      
      const requestBody = {
        lesson_id: lessonId,
        status: status
      };
      
      if (points !== null) {
        requestBody.points = points;
      }
      
      const response = await fetch(`${baseURL}/lesson/${lessonId}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody)
      });

      const data = await response.json();
      
      if (data.success) {
        setProgress({
          status: data.progress.status,
          points: data.progress.points,
          completed_at: data.progress.completed_at,
          started_at: data.progress.createdAt
        });
        return true;
      } else {
        Alert.alert('Error', data.error || 'Failed to update progress');
        return false;
      }
    } catch (err) {
      console.error('Error updating progress:', err);
      Alert.alert('Error', 'Failed to update lesson progress');
      return false;
    } finally {
      setProgressLoading(false);
    }
  };

  // Complete lesson via API
  const completeLessonProgress = async (earnedPoints = 10) => {
    try {
      setProgressLoading(true);
      const token = await authToken.getToken();
      
      const response = await fetch(`${baseURL}/lesson/${lessonId}/complete`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ points: earnedPoints })
      });

      const data = await response.json();
      
      if (data.success) {
        setProgress({
          status: 'completed',
          points: data.progress.points,
          completed_at: data.progress.completed_at,
          started_at: data.progress.createdAt
        });
        return true;
      } else {
        Alert.alert('Error', data.error || 'Failed to complete lesson');
        return false;
      }
    } catch (err) {
      console.error('Error completing lesson:', err);
      Alert.alert('Error', 'Failed to complete lesson');
      return false;
    } finally {
      setProgressLoading(false);
    }
  };

  useEffect(() => {
    if (!lesson) {
      fetchLessonDetails();
    } else {
      fetchLessonProgress(lessonId);
    }

    return () => {
      if (studyTimer) {
        clearInterval(studyTimer);
      }
    };
  }, [lessonId]);

  // Start study timer
  const startStudyTimer = () => {
    if (studyTimer) clearInterval(studyTimer);
    
    const timer = setInterval(() => {
      setReadingTime(prev => prev + 1);
    }, 1000);
    
    setStudyTimer(timer);
  };

  // Stop study timer
  const stopStudyTimer = () => {
    if (studyTimer) {
      clearInterval(studyTimer);
      setStudyTimer(null);
    }
  };

  // Handle start lesson
  const handleStartLesson = async () => {
    const success = await updateLessonProgress('in_progress');
    
    if (success) {
      startStudyTimer();
      Alert.alert(
        'Lesson Started!',
        'Your learning session has begun. Take your time to read and understand the content.',
        [{ text: 'Got it!', style: 'default' }]
      );
    }
  };

  // Handle continue reading
  const handleContinueReading = async () => {
    startStudyTimer();
    // You can add additional progress updates here if needed
  };

  // Handle mark as complete
  const handleMarkComplete = () => {
    Alert.alert(
      'Complete Lesson',
      'Are you sure you have finished studying this lesson? You will earn 10 points!',
      [
        { text: 'Not yet', style: 'cancel' },
        {
          text: 'Yes, Complete',
          style: 'default',
          onPress: async () => {
            const success = await completeLessonProgress(10);
            
            if (success) {
              stopStudyTimer();
              Alert.alert(
                '🎉 Congratulations!',
                `You have successfully completed "${lesson.title}"!\n\nPoints Earned: ${progress.points}\nStudy Time: ${formatTime(readingTime)}`,
                [
                  {
                    text: 'Continue Learning',
                    onPress: () => navigation.goBack()
                  }
                ]
              );
            }
          }
        }
      ]
    );
  };

  // Format time display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  // Get category icon
  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'art':
      case 'painting':
        return 'paint-brush';
      case 'history':
        return 'history';
      case 'culture':
        return 'globe-asia';
      case 'music':
        return 'music';
      case 'literature':
        return 'book';
      default:
        return 'graduation-cap';
    }
  };

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Get progress percentage for display
  const getProgressPercentage = () => {
    switch (progress.status) {
      case 'completed':
        return 100;
      case 'in_progress':
        return 50;
      default:
        return 0;
    }
  };

  // Progress Circle Component
  const ProgressCircle = ({ progress, size = 60 }) => {
    return (
      <View style={[styles.progressCircle, { width: size, height: size }]}>
        <View style={styles.progressBackground}>
          <View 
            style={[
              styles.progressFill, 
              { 
                width: `${progress}%`,
                backgroundColor: progress === 100 ? '#10b981' : '#6C5CE7'
              }
            ]} 
          />
        </View>
        <Text style={[styles.progressText, { fontSize: size * 0.2 }]}>
          {progress}%
        </Text>
      </View>
    );
  };

  // Loading state
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <Icon name="arrow-left" size={16} color="#475569" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Loading...</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6C5CE7" />
          <Text style={styles.loadingText}>Loading lesson details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (error || !lesson) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <Icon name="arrow-left" size={16} color="#475569" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Error</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.errorContainer}>
          <Icon name="exclamation-triangle" size={32} color="#dc2626" />
          <Text style={styles.errorText}>{error || 'Lesson not found'}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchLessonDetails}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Main content
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => {
            stopStudyTimer();
            navigation.goBack();
          }}
        >
          <Icon name="arrow-left" size={16} color="#475569" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {lesson.title}
        </Text>
        <TouchableOpacity 
          style={styles.shareButton}
          onPress={() => Alert.alert('Share', 'Share functionality can be implemented here')}
        >
          <Icon name="share-alt" size={14} color="#6C5CE7" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollViewContent}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          {lesson.image && (
            <Image 
              source={{ uri: lesson.image }} 
              style={styles.lessonImage}
              resizeMode="cover"
            />
          )}
          <View style={styles.heroOverlay}>
            <View style={styles.categoryBadge}>
              <Icon 
                name={getCategoryIcon(lesson.category)} 
                size={12} 
                color="white" 
              />
              <Text style={styles.categoryText}>{lesson.category}</Text>
            </View>
          </View>
        </View>

        {/* Lesson Info */}
        <View style={styles.lessonInfo}>
          <Text style={styles.lessonTitle}>{lesson.title}</Text>
          <Text style={styles.lessonDate}>
            Published on {formatDate(lesson.created_at)}
          </Text>
        </View>

        {/* Progress Section */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressSectionTitle}>Your Progress</Text>
            <ProgressCircle progress={getProgressPercentage()} />
          </View>
          
          <View style={styles.progressStats}>
            <View style={styles.progressStat}>
              <Icon name="clock" size={14} color="#6b7280" />
              <Text style={styles.progressStatLabel}>Study Time</Text>
              <Text style={styles.progressStatValue}>{formatTime(readingTime)}</Text>
            </View>
            <View style={styles.progressStat}>
              <Icon name="trophy" size={14} color="#6b7280" />
              <Text style={styles.progressStatLabel}>Points</Text>
              <Text style={styles.progressStatValue}>{progress.points}</Text>
            </View>
            <View style={styles.progressStat}>
              <Icon name="book-open" size={14} color="#6b7280" />
              <Text style={styles.progressStatLabel}>Status</Text>
              <Text style={[
                styles.progressStatValue,
                { color: progress.status === 'completed' ? '#10b981' : 
                         progress.status === 'in_progress' ? '#f59e0b' : '#6b7280' }
              ]}>
                {progress.status === 'completed' ? 'Completed' : 
                 progress.status === 'in_progress' ? 'In Progress' : 'Not Started'}
              </Text>
            </View>
          </View>
        </View>

        {/* Lesson Content */}
        <View style={styles.contentSection}>
          <Text style={styles.contentTitle}>Lesson Overview</Text>
          <Text style={styles.contentText}>
            {lesson.description || 'This lesson will provide you with valuable insights and knowledge. Take your time to read through the content and make sure you understand the key concepts.'}
          </Text>
          
          {/* Additional Study Content */}
          <Text style={styles.contentSubtitle}>Key Learning Points</Text>
          <View style={styles.learningPoints}>
            <View style={styles.learningPoint}>
              <Icon name="check-circle" size={12} color="#10b981" />
              <Text style={styles.learningPointText}>
                Understand the core concepts of {lesson.category.toLowerCase()}
              </Text>
            </View>
            <View style={styles.learningPoint}>
              <Icon name="check-circle" size={12} color="#10b981" />
              <Text style={styles.learningPointText}>
                Apply the knowledge in practical scenarios
              </Text>
            </View>
            <View style={styles.learningPoint}>
              <Icon name="check-circle" size={12} color="#10b981" />
              <Text style={styles.learningPointText}>
                Build upon previous learning experiences
              </Text>
            </View>
          </View>

          <Text style={styles.contentSubtitle}>Study Materials</Text>
          <Text style={styles.contentText}>
            This lesson contains comprehensive study materials designed to enhance your understanding. 
            Make sure to take notes and review the content multiple times for better retention.
          </Text>

          <Text style={styles.contentSubtitle}>Tips for Success</Text>
          <Text style={styles.contentText}>
            • Take breaks every 25-30 minutes{'\n'}
            • Review your notes after completing the lesson{'\n'}
            • Practice applying the concepts{'\n'}
            • Don't hesitate to revisit difficult sections
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          {progress.status === 'not_started' ? (
            <TouchableOpacity 
              style={[styles.primaryButton, progressLoading && styles.disabledButton]}
              onPress={handleStartLesson}
              disabled={progressLoading}
            >
              {progressLoading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Icon name="play" size={16} color="white" />
              )}
              <Text style={styles.primaryButtonText}>
                {progressLoading ? 'Starting...' : 'Start Learning'}
              </Text>
            </TouchableOpacity>
          ) : progress.status === 'in_progress' ? (
            <View style={styles.actionButtonsRow}>
              <TouchableOpacity 
                style={styles.secondaryButton}
                onPress={handleContinueReading}
              >
                <Icon name="book-reader" size={14} color="#6C5CE7" />
                <Text style={styles.secondaryButtonText}>Continue Reading</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.primaryButton, progressLoading && styles.disabledButton]}
                onPress={handleMarkComplete}
                disabled={progressLoading}
              >
                {progressLoading ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Icon name="check" size={14} color="white" />
                )}
                <Text style={styles.primaryButtonText}>
                  {progressLoading ? 'Completing...' : 'Mark Complete'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.completedSection}>
              <Icon name="trophy" size={32} color="#f59e0b" />
              <Text style={styles.completedTitle}>Lesson Completed!</Text>
              <Text style={styles.completedSubtitle}>
                Great job! You've earned {progress.points} points for completing this lesson.
              </Text>
              {progress.completed_at && (
                <Text style={styles.completedDate}>
                  Completed on {formatDate(progress.completed_at)}
                </Text>
              )}
              <TouchableOpacity 
                style={styles.secondaryButton}
                onPress={() => navigation.goBack()}
              >
                <Icon name="arrow-left" size={14} color="#6C5CE7" />
                <Text style={styles.secondaryButtonText}>Back to Lessons</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
    marginHorizontal: 16,
  },
  shareButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  headerSpacer: {
    width: 32,
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingBottom: 32,
  },

  // Hero Section
  heroSection: {
    height: 200,
    backgroundColor: '#6C5CE7',
    position: 'relative',
  },
  lessonImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(108, 92, 231, 0.7)',
    justifyContent: 'flex-end',
    padding: 20,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  categoryText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
    textTransform: 'capitalize',
  },

  // Lesson Info
  lessonInfo: {
    backgroundColor: 'white',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  lessonTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 8,
    lineHeight: 32,
  },
  lessonDate: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },

  // Progress Section
  progressSection: {
    backgroundColor: 'white',
    padding: 20,
    marginTop: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  progressSectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  progressCircle: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressBackground: {
    position: 'absolute',
    width: '80%',
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontWeight: '700',
    color: '#1e293b',
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  progressStat: {
    alignItems: 'center',
    flex: 1,
  },
  progressStatLabel: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
    marginBottom: 2,
  },
  progressStatValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },

  // Content Section
  contentSection: {
    backgroundColor: 'white',
    padding: 20,
    marginTop: 1,
  },
  contentTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  contentSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginTop: 24,
    marginBottom: 12,
  },
  contentText: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 24,
    marginBottom: 16,
  },
  learningPoints: {
    marginBottom: 16,
  },
  learningPoint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  learningPointText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 10,
    flex: 1,
    lineHeight: 20,
  },

  // Action Section
  actionSection: {
    padding: 20,
    backgroundColor: 'white',
    marginTop: 1,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6C5CE7',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#6C5CE7',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    flex: 1,
  },
  secondaryButtonText: {
    color: '#6C5CE7',
    fontSize: 14,
    fontWeight: '700',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  disabledButton: {
    opacity: 0.6,
  },
  completedSection: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  completedTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginTop: 12,
    marginBottom: 8,
  },
  completedSubtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 8,
  },
  completedDate: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 24,
  },

  // Loading/Error States
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  errorText: {
    marginTop: 16,
    fontSize: 14,
    color: '#dc2626',
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
  },
});

export default LessonDetailScreen;