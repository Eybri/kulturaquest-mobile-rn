// Example usage in your AllLessonsScreen or any other component

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';

// Import the progress components using named imports
import {
  ProgressCard,
  StatusBadge,
  PointsDisplay,
  LessonProgressIndicator
} from '../../Components/Progress';

import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';
import useLessonProgress from '../../Components/UseLessonProgress';

const AllLessonsScreen = ({ navigation }) => {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Use the custom hook for progress management
  const {
    statistics,
    getLessonStatus,
    getLessonProgress,
    startLesson,
    markLessonAsDone,
    getProgressPercentage,
    loading: progressLoading
  } = useLessonProgress();

  // Fetch lessons from backend
  const fetchLessons = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${baseURL}/lessons`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        setLessons(data.lessons);
      } else {
        setError(data.error || 'Failed to fetch lessons');
      }
    } catch (err) {
      console.error('Error fetching lessons:', err);
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLessons();
  }, []);

  // Get appropriate icon for category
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

  // Handle start lesson
  const handleStartLesson = async (lesson) => {
    try {
      await startLesson(lesson._id);
      if (navigation) {
        navigation.navigate('LessonDetailScreen', { 
          lessonId: lesson._id, 
          lesson: lesson 
        });
      }
    } catch (error) {
      console.error('Error starting lesson:', error);
    }
  };

  // Handle mark as done
  const handleMarkAsDone = async (lesson) => {
    await markLessonAsDone(lesson._id, lesson.title, 10);
  };

  // Lesson Card Component
  const LessonCard = ({ lesson }) => {
    const status = getLessonStatus(lesson._id);
    const progress = getLessonProgress(lesson._id);
    
    return (
      <View style={styles.lessonCard}>
        <View style={styles.lessonContent}>
          <View style={styles.lessonHeader}>
            <View style={styles.lessonIconContainer}>
              <Icon 
                name={getCategoryIcon(lesson.category)} 
                size={16} 
                color="#6C5CE7" 
              />
            </View>
            <View style={styles.lessonTitleContainer}>
              <Text style={styles.lessonTitle} numberOfLines={1}>
                {lesson.title}
              </Text>
              {/* Use the StatusBadge component */}
              <StatusBadge 
                status={status} 
                points={progress ? progress.points : 0} 
              />
            </View>
          </View>
          
          <Text style={styles.lessonDescription} numberOfLines={2}>
            {lesson.description || 'No description available'}
          </Text>
          
          <View style={styles.lessonMeta}>
            <Text style={styles.lessonCategory}>{lesson.category}</Text>
            {/* Use the PointsDisplay component */}
            {progress && progress.points > 0 && (
              <PointsDisplay points={progress.points} />
            )}
          </View>
          
          {/* Use the LessonProgressIndicator component */}
          <LessonProgressIndicator 
            status={status} 
            completedAt={progress?.completed_at} 
          />
          
          <View style={styles.lessonActions}>
            {status !== 'completed' && (
              <TouchableOpacity 
                style={[
                  styles.actionButton,
                  styles.startButton,
                  status === 'in_progress' && styles.continueButton
                ]} 
                activeOpacity={0.7}
                onPress={() => handleStartLesson(lesson)}
                disabled={progressLoading}
              >
                <Icon 
                  name={status === 'in_progress' ? 'play' : 'play-circle'} 
                  size={12} 
                  color="white" 
                />
                <Text style={styles.actionButtonText}>
                  {status === 'in_progress' ? 'Continue' : 'Start'}
                </Text>
              </TouchableOpacity>
            )}
            
            {status !== 'not_started' && (
              <TouchableOpacity 
                style={[
                  styles.actionButton,
                  status === 'completed' ? styles.completedButton : styles.markDoneButton
                ]} 
                activeOpacity={0.7}
                onPress={() => status !== 'completed' && handleMarkAsDone(lesson)}
                disabled={status === 'completed' || progressLoading}
              >
                <Icon 
                  name={status === 'completed' ? 'check-circle' : 'check'} 
                  size={12} 
                  color={status === 'completed' ? '#10b981' : 'white'} 
                />
                <Text style={[
                  styles.actionButtonText,
                  status === 'completed' && styles.completedButtonText
                ]}>
                  {status === 'completed' ? 'Completed' : 'Mark Done'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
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
            onPress={() => navigation?.goBack()}
          >
            <Icon name="arrow-left" size={16} color="#475569" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>All Lessons</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6C5CE7" />
          <Text style={styles.loadingText}>Loading lessons...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation?.goBack()}
          >
            <Icon name="arrow-left" size={16} color="#475569" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>All Lessons</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.errorContainer}>
          <Icon name="exclamation-triangle" size={32} color="#dc2626" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchLessons}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Calculate progress stats
  const inProgressCount = Math.max(0, statistics.in_progress - statistics.completed);
  const notStartedCount = Math.max(0, lessons.length - statistics.in_progress);

  // Success state
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation?.goBack()}
        >
          <Icon name="arrow-left" size={16} color="#475569" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Lessons</Text>
        <TouchableOpacity style={styles.refreshButton} onPress={fetchLessons}>
          <Icon name="sync-alt" size={14} color="#6C5CE7" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollViewContent}
      >
        {/* Use the ProgressCard component */}
        <ProgressCard
          completedCount={statistics.completed}
          inProgressCount={inProgressCount}
          notStartedCount={notStartedCount}
          totalPoints={statistics.totalPoints}
          totalLessons={lessons.length}
        />

        {/* Lessons Section */}
        <View style={styles.lessonsSection}>
          <View style={styles.lessonsSectionHeader}>
            <Text style={styles.lessonsSectionTitle}>
              All Lessons ({lessons.length})
            </Text>
          </View>
          
          {lessons.length > 0 ? (
            <View style={styles.lessonsGrid}>
              {lessons.map((lesson) => (
                <LessonCard key={lesson._id} lesson={lesson} />
              ))}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Icon name="book-open" size={48} color="#94a3b8" />
              <Text style={styles.emptyText}>No lessons available</Text>
              <Text style={styles.emptySubtext}>Check back later for new content</Text>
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
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  headerSpacer: {
    width: 32,
  },
  refreshButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    padding: 16,
  },
  
  // Lessons Section Styles
  lessonsSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  lessonsSectionHeader: {
    marginBottom: 16,
  },
  lessonsSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  lessonsGrid: {
    gap: 16,
  },
  
  // Lesson Card Styles
  lessonCard: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#fefefe',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  lessonContent: {
    padding: 16,
  },
  lessonHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  lessonIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(108, 92, 231, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  lessonTitleContainer: {
    flex: 1,
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
  },
  lessonDescription: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 12,
    lineHeight: 20,
  },
  lessonMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  lessonCategory: {
    fontSize: 12,
    color: '#6C5CE7',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  lessonActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 6,
  },
  startButton: {
    backgroundColor: '#6C5CE7',
  },
  continueButton: {
    backgroundColor: '#f59e0b',
  },
  markDoneButton: {
    backgroundColor: '#10b981',
  },
  completedButton: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#10b981',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: 'white',
  },
  completedButtonText: {
    color: '#10b981',
  },

  // Loading/Error/Empty States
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
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748b',
    fontWeight: '600',
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 12,
    color: '#94a3b8',
  },
});

export default AllLessonsScreen;