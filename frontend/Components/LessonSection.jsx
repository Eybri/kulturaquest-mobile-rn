import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import baseURL from '../assets/common/baseurl';

const LessonsSection = ({ navigation, maxLessons = 3 }) => {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
        setLessons(data.lessons.slice(0, maxLessons));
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
  }, [maxLessons]);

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

  // Format time duration
  const formatDuration = (createdAt) => {
    const now = new Date();
    const created = new Date(createdAt);
    const diffInHours = Math.floor((now - created) / (1000 * 60 * 60));
    
    if (diffInHours < 24) {
      return `${Math.max(1, diffInHours)}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  const LessonCard = ({ lesson }) => (
    <TouchableOpacity 
      style={styles.lessonCard} 
      activeOpacity={0.8} 
      onPress={() => handleLessonPress(lesson)}
    >
      <View style={styles.lessonContent}>
        <View style={styles.lessonHeader}>
          <View style={styles.lessonIconContainer}>
            <Icon 
              name={getCategoryIcon(lesson.category)} 
              size={10} 
              color="#6C5CE7" 
            />
          </View>
          <Text style={styles.lessonTitle} numberOfLines={1}>
            {lesson.title}
          </Text>
        </View>
        <Text style={styles.lessonDescription} numberOfLines={2}>
          {lesson.description || 'No description available'}
        </Text>
        <View style={styles.lessonFooter}>
          <Text style={styles.lessonDuration}>
            {formatDuration(lesson.created_at)}
          </Text>
          <TouchableOpacity 
            style={styles.startButton} 
            activeOpacity={0.7}
            onPress={() => handleLessonPress(lesson)}
          >
            <Text style={styles.startButtonText}>Start</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const handleLessonPress = (lesson) => {
    // Handle lesson selection - navigate to lesson detail
    if (navigation) {
      // Navigate directly to the lesson detail screen
      navigation.navigate('LessonDetailScreen', { 
        lessonId: lesson._id, 
        lesson: lesson 
      });
    } else {
      Alert.alert('Lesson Selected', `You selected: ${lesson.title}`);
    }
  };

  const handleViewAllPress = () => {
    if (navigation) {
      // Navigate to the new AllLessonsScreen
      navigation.navigate('AllLessonScreen');
    } else {
      Alert.alert('View All', 'Navigate to all lessons screen');
    }
  };

  // Loading state
  if (loading) {
    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleContainer}>
            <Icon name="graduation-cap" size={10} color="#475569" />
            <Text style={styles.sectionTitle}>Today's Lessons</Text>
          </View>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6C5CE7" />
          <Text style={styles.loadingText}>Loading lessons...</Text>
        </View>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleContainer}>
            <Icon name="graduation-cap" size={10} color="#475569" />
            <Text style={styles.sectionTitle}>Today's Lessons</Text>
          </View>
        </View>
        <View style={styles.errorContainer}>
          <Icon name="exclamation-triangle" size={24} color="#dc2626" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchLessons}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Success state
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleContainer}>
          <Icon name="graduation-cap" size={10} color="#475569" />
          <Text style={styles.sectionTitle}>Latest Lessons</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{lessons.length}</Text>
        </View>
      </View>
      
      <View style={styles.lessonsGrid}>
        {lessons.length > 0 ? (
          lessons.map((lesson) => (
            <LessonCard key={lesson._id} lesson={lesson} />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Icon name="book-open" size={32} color="#94a3b8" />
            <Text style={styles.emptyText}>No lessons available</Text>
            <Text style={styles.emptySubtext}>Check back later for new content</Text>
          </View>
        )}
      </View>
      
      {lessons.length > 0 && (
        <TouchableOpacity 
          style={styles.viewAllLessonsButton} 
          onPress={handleViewAllPress}
        >
          <Text style={styles.viewAllLessonsButtonText}>View All Lessons</Text>
          <Icon name="arrow-right" size={10} color="#6C5CE7" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 20,
    marginBottom: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    marginLeft: 6,
    letterSpacing: 0.5,
  },
  badge: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    shadowColor: '#0284c7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  badgeText: {
    color: 'white',
    fontSize: 9,
    fontWeight: '700',
  },
  lessonsGrid: {
    gap: 8,
  },
  lessonCard: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  lessonContent: {
    backgroundColor: '#fef3c7',
    padding: 12,
  },
  lessonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  lessonIconContainer: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(91,33,182,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  lessonTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    flex: 1,
  },
  lessonDescription: {
    fontSize: 9,
    color: '#64748b',
    marginBottom: 8,
    lineHeight: 12,
  },
  lessonFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lessonDuration: {
    fontSize: 8,
    color: '#94a3b8',
    fontWeight: '600',
  },
  startButton: {
    backgroundColor: '#475569',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    shadowColor: '#475569',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  startButtonText: {
    color: 'white',
    fontSize: 8,
    fontWeight: '700',
  },
  // Loading states
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  // Error states
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  errorText: {
    marginTop: 10,
    fontSize: 12,
    color: '#dc2626',
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 15,
  },
  retryButton: {
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '700',
  },
  // Empty state
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  emptySubtext: {
    marginTop: 4,
    fontSize: 10,
    color: '#94a3b8',
  },
  // View all lessons button
  viewAllLessonsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#6C5CE7',
    borderRadius: 8,
  },
  viewAllLessonsButtonText: {
    color: '#6C5CE7',
    fontSize: 10,
    fontWeight: '700',
    marginRight: 6,
  },
});

export default LessonsSection;