import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';

const { width } = Dimensions.get('window');

const CurrentQuizResult = ({ navigation, route }) => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get quizId from route params
  const { quizId } = route.params;

  useEffect(() => {
    if (quizId) {
      fetchCurrentQuizResult();
    } else {
      setError('Quiz ID is required');
      setLoading(false);
    }
  }, [quizId]);

  const fetchCurrentQuizResult = async () => {
    try {
      setError(null);
      setLoading(true);

      const token = await authToken.getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      console.log('Fetching current quiz result for quiz:', quizId);
      
      const response = await fetch(`${baseURL}/quiz/${quizId}/current-result`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      console.log('Quiz result data:', data);
      
      if (data.success) {
        console.log('Questions with answers:', data.data.questionsWithAnswers);
        console.log('Result object:', data.data);
        setResult(data.data);
      } else {
        throw new Error(data.message || 'Failed to fetch quiz result');
      }
    } catch (error) {
      console.error('Error fetching current quiz result:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const getGradeColor = (percentage) => {
    if (percentage >= 70) return '#10B981';
    if (percentage >= 50) return '#F59E0B';
    return '#EF4444';
  };

  const getGradeGradient = (percentage) => {
    if (percentage >= 70) return ['#10B981', '#059669'];
    if (percentage >= 50) return ['#F59E0B', '#D97706'];
    return ['#EF4444', '#DC2626'];
  };

  const getGradeIcon = (percentage) => {
    if (percentage >= 70) return 'checkmark-circle';
    if (percentage >= 50) return 'warning';
    return 'close-circle';
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  const renderQuestionReview = (question, index) => {
    // Add safety checks
    if (!question || !question.options) {
      return (
        <View key={index} style={styles.questionCard}>
          <Text style={styles.errorText}>Question data unavailable</Text>
        </View>
      );
    }

    const isCorrect = question.isCorrect;
    const userAnswer = question.userAnswer;
    const correctAnswer = question.correctAnswer;

    return (
      <View key={index} style={styles.questionCard}>
        <View style={styles.questionHeader}>
          <View style={styles.questionNumberContainer}>
            <Text style={styles.questionNumber}>Question {index + 1}</Text>
          </View>
          <View style={[
            styles.answerStatus,
            { backgroundColor: isCorrect ? '#10B981' : '#EF4444' }
          ]}>
            <Ionicons 
              name={isCorrect ? 'checkmark' : 'close'} 
              size={14} 
              color="#fff" 
            />
          </View>
        </View>
        
        <Text style={styles.questionText}>{question.question || 'Question text unavailable'}</Text>
        
        <View style={styles.answersContainer}>
          {question.options.map((option, optionIndex) => {
            const isUserAnswer = userAnswer === optionIndex;
            const isCorrectAnswer = correctAnswer === optionIndex;
            
            let backgroundColor = '#ffffff';
            let textColor = '#475569';
            let borderColor = '#e2e8f0';
            let iconColor = null;
            let icon = null;
            
            if (isCorrectAnswer) {
              backgroundColor = '#ecfdf5';
              borderColor = '#10B981';
              textColor = '#065f46';
              iconColor = '#10B981';
              icon = 'checkmark-circle';
            } else if (isUserAnswer && !isCorrect) {
              backgroundColor = '#fef2f2';
              borderColor = '#EF4444';
              textColor = '#991b1b';
              iconColor = '#EF4444';
              icon = 'close-circle';
            }
            
            return (
              <View 
                key={optionIndex} 
                style={[
                  styles.optionContainer,
                  { backgroundColor, borderColor }
                ]}
              >
                <Text style={[styles.optionText, { color: textColor }]}>
                  {option}
                </Text>
                {icon && (
                  <Ionicons name={icon} size={18} color={iconColor} />
                )}
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  const renderSummary = () => {
    if (!result) return null;

    const { statistics } = result;
    const gradeColor = getGradeColor(statistics.percentage);
    const gradeGradient = getGradeGradient(statistics.percentage);
    const gradeIcon = getGradeIcon(statistics.percentage);

    return (
      <View style={styles.summaryContainer}>
        <LinearGradient
          colors={['#ffffff', '#f8fafc']}
          style={styles.summaryCard}
        >
          <View style={styles.scoreCircle}>
            <LinearGradient
              colors={gradeGradient}
              style={styles.scoreIconContainer}
            >
              <Ionicons name={gradeIcon} size={32} color="#ffffff" />
            </LinearGradient>
            <Text style={[styles.percentageText, { color: gradeColor }]}>
              {statistics.percentage}%
            </Text>
            <Text style={[styles.gradeText, { color: gradeColor }]}>
              {statistics.passed ? 'PASSED' : 'FAILED'}
            </Text>
          </View>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <LinearGradient
                colors={['#10B981', '#059669']}
                style={styles.statIconContainer}
              >
                <Ionicons name="checkmark" size={16} color="#ffffff" />
              </LinearGradient>
              <Text style={styles.statValue}>{statistics.correctAnswers}</Text>
              <Text style={styles.statLabel}>Correct</Text>
            </View>
            <View style={styles.statItem}>
              <LinearGradient
                colors={['#EF4444', '#DC2626']}
                style={styles.statIconContainer}
              >
                <Ionicons name="close" size={16} color="#ffffff" />
              </LinearGradient>
              <Text style={styles.statValue}>{statistics.totalQuestions - statistics.correctAnswers}</Text>
              <Text style={styles.statLabel}>Incorrect</Text>
            </View>
            <View style={styles.statItem}>
              <LinearGradient
                colors={['#6C5CE7', '#7c3aed']}
                style={styles.statIconContainer}
              >
                <Ionicons name="list" size={16} color="#ffffff" />
              </LinearGradient>
              <Text style={styles.statValue}>{statistics.totalQuestions}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
          </View>
          
          <View style={styles.quizInfo}>
            <Text style={styles.quizTitle}>{result.quiz_id?.title}</Text>
            <Text style={styles.quizCategory}>{result.quiz_id?.category}</Text>
            <Text style={styles.submittedAt}>
              Submitted: {formatDate(statistics.submittedAt)}
            </Text>
          </View>
        </LinearGradient>
      </View>
    );
  };

  if (loading) {
    return (
      <LinearGradient
        colors={['#6C5CE7', '#7c3aed', '#8B5CF6']}
        style={styles.container}
      >
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={20} color="#ffffff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Quiz Result</Text>
          <View style={{ width: 40 }} />
        </View>
        
        <View style={styles.centerContent}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#6C5CE7" />
            <Text style={styles.loadingText}>Loading result...</Text>
          </View>
        </View>
      </LinearGradient>
    );
  }

  if (error) {
    return (
      <LinearGradient
        colors={['#6C5CE7', '#7c3aed', '#8B5CF6']}
        style={styles.container}
      >
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={20} color="#ffffff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Quiz Result</Text>
          <View style={{ width: 40 }} />
        </View>
        
        <View style={styles.centerContent}>
          <View style={styles.errorCard}>
            <View style={styles.errorIconContainer}>
              <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
            </View>
            <Text style={styles.errorTitle}>Error Loading Result</Text>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity 
              style={styles.retryButton} 
              onPress={fetchCurrentQuizResult}
            >
              <LinearGradient
                colors={['#6C5CE7', '#7c3aed']}
                style={styles.retryButtonGradient}
              >
                <Ionicons name="refresh" size={16} color="#ffffff" />
                <Text style={styles.retryButtonText}>Retry</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#6C5CE7', '#7c3aed', '#8B5CF6']}
      style={styles.container}
    >
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.headerButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={20} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Quiz Result</Text>
        <TouchableOpacity 
          style={styles.headerButton}
          onPress={() => navigation.navigate('QuizResults')}
        >
          <Ionicons name="list" size={20} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderSummary()}
        
        <View style={styles.reviewSection}>
          <Text style={styles.reviewTitle}>Question Review</Text>
          {result?.questionsWithAnswers && result.questionsWithAnswers.length > 0 
            ? result.questionsWithAnswers.map(renderQuestionReview)
            : (
              <View style={styles.noQuestionsContainer}>
                <Text style={styles.noQuestionsText}>No question details available</Text>
              </View>
            )
          }
        </View>
        
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.button}
            onPress={() => navigation.navigate('QuizResults')}
          >
            <View style={styles.buttonContent}>
              <Ionicons name="list-outline" size={16} color="#64748b" />
              <Text style={styles.buttonText}>View All Results</Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={() => navigation.navigate('QuizList')}
          >
            <LinearGradient
              colors={['#ffffff', '#f8fafc']}
              style={styles.primaryButtonGradient}
            >
              <Ionicons name="play-outline" size={16} color="#6C5CE7" />
              <Text style={styles.primaryButtonText}>Take Another Quiz</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingCard: {
    backgroundColor: '#ffffff',
    padding: 32,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 15,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  errorCard: {
    backgroundColor: '#ffffff',
    padding: 32,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 15,
    maxWidth: 320,
  },
  errorIconContainer: {
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  retryButton: {
    borderRadius: 12,
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  retryButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  summaryContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  summaryCard: {
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
  },
  scoreCircle: {
    alignItems: 'center',
    marginBottom: 24,
  },
  scoreIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  percentageText: {
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 4,
  },
  gradeText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 24,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  quizInfo: {
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 20,
    width: '100%',
  },
  quizTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 4,
  },
  quizCategory: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
    marginBottom: 8,
  },
  submittedAt: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '500',
  },
  reviewSection: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  reviewTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 16,
  },
  questionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  questionNumberContainer: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  questionNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6C5CE7',
  },
  answerStatus: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  questionText: {
    fontSize: 15,
    color: '#1e293b',
    marginBottom: 16,
    lineHeight: 22,
    fontWeight: '500',
  },
  answersContainer: {
    gap: 8,
  },
  optionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  optionText: {
    fontSize: 14,
    flex: 1,
    marginRight: 12,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 12,
  },
  button: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 8,
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
  },
  primaryButton: {
    flex: 1,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  primaryButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6C5CE7',
  },
  noQuestionsContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  noQuestionsText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default CurrentQuizResult;