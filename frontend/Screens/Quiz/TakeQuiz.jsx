// screens/TakeQuiz.js - Fixed version with proper state reset
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';

const { width } = Dimensions.get('window');

const TakeQuiz = ({ route, navigation }) => {
  const { quizId } = route.params;
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes in seconds
  const [userAnswers, setUserAnswers] = useState([]); // Track all answers
  const [submittingResults, setSubmittingResults] = useState(false);

  // Reset all state when quizId changes
  useEffect(() => {
    // Reset all state variables when navigating to a new quiz
    setQuiz(null);
    setLoading(true);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setQuizCompleted(false);
    setTimeRemaining(600);
    setUserAnswers([]);
    setSubmittingResults(false);
  }, [quizId]); // This effect runs whenever quizId changes

  // Fetch quiz data
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const token = await authToken.getToken();
        const response = await fetch(`${baseURL}/quiz/${quizId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch quiz');
        }

        const data = await response.json();
        if (data.success) {
          setQuiz(data.data);
          // Initialize userAnswers array with the correct length
          setUserAnswers(new Array(data.data.questions.length).fill(null));
        } else {
          throw new Error(data.message || 'Quiz not found');
        }
      } catch (error) {
        Alert.alert('Error', error.message);
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    };

    // Only fetch if we have a quizId and we're not already loading
    if (quizId && loading) {
      fetchQuiz();
    }

    // Timer countdown
    let timer;
    if (!quizCompleted && !submittingResults) {
      timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            handleQuizCompletion();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timer) {
        clearInterval(timer);
      }
    };
  }, [quizId, loading, quizCompleted, submittingResults]);

  const handleOptionSelect = (option) => {
    setSelectedOption(option);
    
    // Update user's answers
    const updatedAnswers = [...userAnswers];
    updatedAnswers[currentQuestionIndex] = {
      questionIndex: currentQuestionIndex,
      question: quiz.questions[currentQuestionIndex].question,
      selectedOption: option,
      correctAnswer: quiz.questions[currentQuestionIndex].answer,
      isCorrect: option === quiz.questions[currentQuestionIndex].answer
    };
    setUserAnswers(updatedAnswers);
  };

  const handleNextQuestion = () => {
    const currentQuestion = quiz.questions[currentQuestionIndex];
    
    // Check if answer is correct and update score
    if (selectedOption === currentQuestion.answer) {
      setScore(prevScore => prevScore + 1);
    }

    // Move to next question or complete quiz
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      // Check if we already have an answer for the next question
      const nextAnswer = userAnswers[currentQuestionIndex + 1];
      setSelectedOption(nextAnswer ? nextAnswer.selectedOption : null);
    } else {
      handleQuizCompletion();
    }
  };

  const handleQuizCompletion = async () => {
    if (submittingResults) return; // Prevent multiple submissions
    
    setSubmittingResults(true);
    
    try {
      const token = await authToken.getToken();
      
      // Calculate final score
      const finalScore = userAnswers.filter(answer => answer && answer.isCorrect).length;
      
      console.log('Submitting quiz result:', {
        quiz_id: quizId,
        answers: userAnswers,
        score: finalScore,
        total: quiz.questions.length
      });

      const response = await fetch(`${baseURL}/quiz/results`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          quiz_id: quizId,
          answers: userAnswers,
          score: finalScore,
          total: quiz.questions.length
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to save quiz results');
      }

      if (data.success) {
        console.log('Quiz result saved successfully:', data.data);
        setScore(finalScore); // Update the score state
        setQuizCompleted(true);
      } else {
        throw new Error(data.message || 'Failed to save quiz results');
      }
    } catch (error) {
      console.error('Error submitting quiz results:', error);
      Alert.alert('Error', 'Failed to submit quiz results: ' + error.message);
      // Don't set quiz as completed if submission failed
    } finally {
      setSubmittingResults(false);
    }
  };

  const viewResults = async () => {
    try {
      navigation.navigate('QuizResults', { quizId });
    } catch (error) {
      console.error('Error navigating to results:', error);
    }
  };

  if (loading) {
    return (
      <LinearGradient
        colors={['#6C5CE7', '#7c3aed', '#8B5CF6']}
        style={styles.loadingContainer}
      >
        <View style={styles.loadingCard}>
          <ActivityIndicator size="large" color="#6C5CE7" />
          <Text style={styles.loadingText}>Loading quiz...</Text>
        </View>
      </LinearGradient>
    );
  }

  if (!quiz) {
    return (
      <LinearGradient
        colors={['#6C5CE7', '#7c3aed']}
        style={styles.container}
      >
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>Quiz not found</Text>
        </View>
      </LinearGradient>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;

  if (quizCompleted) {
    return (
      <LinearGradient
        colors={['#6C5CE7', '#7c3aed', '#8B5CF6']}
        style={styles.container}
      >
        <View style={styles.resultContainer}>
          <LinearGradient
            colors={['#ffffff', '#f8fafc']}
            style={styles.resultCard}
          >
            <View style={styles.iconContainer}>
              <LinearGradient
                colors={['#6C5CE7', '#7c3aed']}
                style={styles.iconGradient}
              >
                <Icon name="celebration" size={32} color="#ffffff" />
              </LinearGradient>
            </View>
            
            <Text style={styles.resultTitle}>Quiz Completed!</Text>
            <Text style={styles.resultSubtitle}>Great job on finishing the quiz</Text>
            
            <View style={styles.scoreContainer}>
              <Text style={styles.scoreLabel}>Your Score</Text>
              <View style={styles.scoreDisplay}>
                <Text style={styles.scoreNumber}>{score}</Text>
                <Text style={styles.scoreTotal}>/{quiz.questions.length}</Text>
              </View>
              <Text style={styles.percentageText}>
                {Math.round((score / quiz.questions.length) * 100)}% Correct
              </Text>
            </View>

            <View style={styles.resultButtons}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
              >
                <Icon name="arrow-back" size={16} color="#64748b" />
                <Text style={styles.backButtonText}>Back to Quiz</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.viewResultsButton}
                onPress={viewResults}
              >
                <LinearGradient
                  colors={['#6C5CE7', '#7c3aed']}
                  style={styles.viewResultsGradient}
                >
                  <Icon name="analytics" size={16} color="#ffffff" />
                  <Text style={styles.viewResultsText}>View Details</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      </LinearGradient>
    );
  }

  if (submittingResults) {
    return (
      <LinearGradient
        colors={['#6C5CE7', '#7c3aed', '#8B5CF6']}
        style={styles.loadingContainer}
      >
        <View style={styles.loadingCard}>
          <ActivityIndicator size="large" color="#6C5CE7" />
          <Text style={styles.loadingText}>Submitting your results...</Text>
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
          style={styles.backIconButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-back" size={20} color="#ffffff" />
        </TouchableOpacity>
        
        <View style={styles.timerContainer}>
          <Icon name="timer" size={14} color="#475569" />
          <Text style={styles.timerText}>
            {minutes}:{seconds < 10 ? `0${seconds}` : seconds}
          </Text>
        </View>
        
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>
            {currentQuestionIndex + 1}/{quiz.questions.length}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressBarFill, 
                  { width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%` }
                ]} 
              />
            </View>
          </View>

          <View style={styles.questionCard}>
            <Text style={styles.questionLabel}>Question {currentQuestionIndex + 1}</Text>
            <Text style={styles.questionText}>{currentQuestion.question}</Text>
          </View>
          
          <View style={styles.optionsContainer}>
            {currentQuestion.choices.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  selectedOption === option && styles.optionButtonSelected
                ]}
                onPress={() => handleOptionSelect(option)}
                activeOpacity={0.8}
              >
                <View style={[
                  styles.optionIndicator,
                  selectedOption === option && styles.optionIndicatorSelected
                ]}>
                  {selectedOption === option ? (
                    <Icon name="check" size={14} color="#ffffff" />
                  ) : (
                    <Text style={styles.optionLetter}>
                      {String.fromCharCode(65 + index)}
                    </Text>
                  )}
                </View>
                <Text style={[
                  styles.optionText,
                  selectedOption === option && styles.optionTextSelected
                ]}>
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.nextButton,
            selectedOption === null && styles.nextButtonDisabled
          ]}
          onPress={handleNextQuestion}
          disabled={selectedOption === null}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={selectedOption === null ? ['#94a3b8', '#94a3b8'] : ['#ffffff', '#f8fafc']}
            style={styles.nextButtonGradient}
          >
            <Text style={[
              styles.nextButtonText,
              selectedOption === null && styles.nextButtonTextDisabled
            ]}>
              {currentQuestionIndex < quiz.questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
            </Text>
            <Icon 
              name={currentQuestionIndex < quiz.questions.length - 1 ? "arrow-forward" : "check"} 
              size={16} 
              color={selectedOption === null ? '#ffffff' : '#6C5CE7'} 
            />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    margin: 20,
    padding: 32,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 15,
  },
  errorText: {
    fontSize: 16,
    color: '#64748b',
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  timerText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  progressContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  scrollContainer: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  progressBarContainer: {
    marginBottom: 24,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 2,
  },
  questionCard: {
    backgroundColor: '#ffffff',
    padding: 24,
    borderRadius: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
  },
  questionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    lineHeight: 26,
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  optionButtonSelected: {
    borderColor: '#6C5CE7',
    backgroundColor: '#f8fafc',
    shadowColor: '#6C5CE7',
    shadowOpacity: 0.2,
  },
  optionIndicator: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  optionIndicatorSelected: {
    backgroundColor: '#6C5CE7',
  },
  optionLetter: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748b',
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    color: '#475569',
    fontWeight: '500',
  },
  optionTextSelected: {
    color: '#1e293b',
    fontWeight: '600',
  },
  footer: {
    padding: 20,
    paddingBottom: 40,
  },
  nextButton: {
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
  },
  nextButtonDisabled: {
    shadowOpacity: 0.05,
  },
  nextButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    gap: 8,
  },
  nextButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6C5CE7',
  },
  nextButtonTextDisabled: {
    color: '#ffffff',
  },
  resultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  resultCard: {
    width: '100%',
    maxWidth: 360,
    padding: 32,
    borderRadius: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 20,
  },
  iconContainer: {
    marginBottom: 24,
  },
  iconGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 6,
  },
  resultSubtitle: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 32,
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  scoreLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  scoreDisplay: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  scoreNumber: {
    fontSize: 48,
    fontWeight: '800',
    color: '#6C5CE7',
  },
  scoreTotal: {
    fontSize: 24,
    fontWeight: '600',
    color: '#94a3b8',
  },
  percentageText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  resultButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  backButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: '#f1f5f9',
    borderRadius: 14,
    gap: 6,
  },
  backButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
  },
  viewResultsButton: {
    flex: 1,
    borderRadius: 14,
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  viewResultsGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    gap: 6,
  },
  viewResultsText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
  },
});

export default TakeQuiz;