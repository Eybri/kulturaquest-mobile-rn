// components/QuizDetails.js - Fixed startQuiz function
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView, Dimensions } from 'react-native';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';

const { width } = Dimensions.get('window');

const QuizDetails = ({ route, navigation }) => {
  const { quizId } = route.params;
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState('student');

  useEffect(() => {
    fetchQuiz();
    checkUserRole();
  }, []);

  const checkUserRole = async () => {
    const user = await authToken.getUser();
    if (user && (user.role === 'teacher' || user.role === 'admin')) {
      setUserRole(user.role);
    }
  };

  const fetchQuiz = async () => {
    try {
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/quiz/${quizId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) throw new Error('Failed to fetch quiz details');
      
      const responseData = await response.json();
      
      if (responseData.success && responseData.data) {
        setQuiz(responseData.data);
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('Fetch quiz error:', error);
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  // FIXED: Make sure we're passing the correct quizId
  const startQuiz = () => {
    if (!quiz || !quizId) {
      Alert.alert('Error', 'Quiz data not available');
      return;
    }
    
    console.log('Starting quiz with ID:', quizId); // Debug log
    console.log('Quiz object:', quiz); // Debug log
    
    // Use the quizId from route.params, not quiz._id
    navigation.navigate('TakeQuiz', { 
      quizId: quizId, // Use the quizId from route params
      // Optionally pass the quiz data to avoid refetching
      quizData: quiz 
    });
  };

  const viewStats = () => {
    navigation.navigate('QuizStats', { quizId: quiz._id });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'modern':
        return '#6C5CE7';
      case 'classical':
        return '#7c3aed';
      case 'contemporary':
        return '#8B5CF6';
      default:
        return '#94a3b8';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.loadingCard}>
          <Text style={styles.loadingText}>Loading quiz details...</Text>
        </View>
      </View>
    );
  }

  if (!quiz) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>Quiz not found</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Quiz Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>{quiz.title}</Text>
          <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(quiz.category) }]}>
            <Text style={styles.categoryText}>{quiz.category.toUpperCase()}</Text>
          </View>
        </View>
        <View style={styles.headerGradient} />
      </View>

      {/* Quiz Description */}
      {quiz.description && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Description</Text>
          <Text style={styles.description}>{quiz.description}</Text>
        </View>
      )}

      {/* Quiz Metadata */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Quiz Information</Text>
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Text style={styles.metaValue}>{quiz.questions?.length || 0}</Text>
            <Text style={styles.metaLabel}>Questions</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaValue}>{quiz.category}</Text>
            <Text style={styles.metaLabel}>Category</Text>
          </View>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Created by</Text>
          <Text style={styles.metaValue}>{quiz.uploaded_by?.first_name || 'Unknown'}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Created on</Text>
          <Text style={styles.metaValue}>{formatDate(quiz.created_at)}</Text>
        </View>
      </View>

      {/* Questions Preview (for teachers/admins) */}
      {userRole !== 'student' && quiz.questions && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Questions Preview</Text>
          {quiz.questions.slice(0, 3).map((question, index) => (
            <View key={index} style={styles.questionCard}>
              <View style={styles.questionHeader}>
                <Text style={styles.questionNumber}>Q{index + 1}</Text>
                <Text style={styles.questionText}>{question.question}</Text>
              </View>
              <View style={styles.choicesContainer}>
                {question.choices.map((choice, choiceIndex) => (
                  <Text key={choiceIndex} style={styles.choiceText}>
                    {String.fromCharCode(65 + choiceIndex)}. {choice}
                  </Text>
                ))}
              </View>
              <View style={styles.correctAnswerBadge}>
                <Text style={styles.correctAnswerText}>
                  Correct: {question.answer}
                </Text>
              </View>
            </View>
          ))}
          {quiz.questions.length > 3 && (
            <Text style={styles.moreQuestions}>
              ... and {quiz.questions.length - 3} more questions
            </Text>
          )}
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        {userRole === 'student' ? (
          <TouchableOpacity style={styles.primaryButton} onPress={startQuiz}>
            <Text style={styles.primaryButtonText}>Start Quiz</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.buttonRow}>
            <TouchableOpacity 
              style={[styles.secondaryButton, styles.buttonFlex]} 
              onPress={() => navigation.navigate('EditQuiz', { quizId: quiz._id })}
            >
              <Text style={styles.secondaryButtonText}>Edit Quiz</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={[styles.primaryButton, styles.buttonFlex]} onPress={viewStats}>
              <Text style={styles.primaryButtonText}>View Stats</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 20,
  },
  loadingCard: {
    backgroundColor: '#ffffff',
    padding: 30,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  loadingText: {
    fontSize: 16,
    color: '#475569',
    textAlign: 'center',
  },
  errorCard: {
    backgroundColor: '#ffffff',
    padding: 30,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    textAlign: 'center',
  },
  header: {
    position: 'relative',
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  headerContent: {
    position: 'relative',
    zIndex: 2,
  },
  headerGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#6C5CE7',
    background: 'linear-gradient(90deg, #6C5CE7 0%, #7c3aed 100%)',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
    lineHeight: 36,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    lineHeight: 24,
    color: '#475569',
  },
  metaGrid: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  metaItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    marginRight: 8,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingVertical: 4,
  },
  metaLabel: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
  },
  metaValue: {
    fontSize: 14,
    color: '#1e293b',
    fontWeight: '600',
  },
  questionCard: {
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  questionHeader: {
    marginBottom: 12,
  },
  questionNumber: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6C5CE7',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  questionText: {
    fontSize: 15,
    color: '#1e293b',
    lineHeight: 22,
    fontWeight: '500',
  },
  choicesContainer: {
    marginBottom: 12,
  },
  choiceText: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 4,
    paddingLeft: 8,
    lineHeight: 18,
  },
  correctAnswerBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  correctAnswerText: {
    fontSize: 12,
    color: '#16a34a',
    fontWeight: '600',
  },
  moreQuestions: {
    fontSize: 13,
    color: '#94a3b8',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 8,
  },
  buttonContainer: {
    padding: 20,
    paddingBottom: 30,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  buttonFlex: {
    flex: 1,
  },
  primaryButton: {
    backgroundColor: '#6C5CE7',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  secondaryButton: {
    backgroundColor: '#ffffff',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#6C5CE7',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  secondaryButtonText: {
    color: '#6C5CE7',
    fontWeight: '600',
    fontSize: 16,
    letterSpacing: 0.5,
  },
});

export default QuizDetails;