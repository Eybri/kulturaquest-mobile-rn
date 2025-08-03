// screens/PaintingGame.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { useNavigation } from '@react-navigation/native';

const paintings = [
  {
    id: 1,
    title: 'Spoliarium',
    artist: 'Juan Luna',
    year: 1884,
    image: require('../../assets/images/spoliarium.jpg'),
    description: 'This massive painting depicts dying gladiators being dragged across the floor of a Roman arena.'
  },
  {
    id: 2,
    title: 'The Parisian Life',
    artist: 'Juan Luna',
    year: 1892,
    image: require('../../assets/images/parisian-life.jpg'),
    description: 'Also known as "Interior d\'un Café", this painting shows three figures in a Parisian café.'
  },
  {
    id: 3,
    title: 'Planting Rice',
    artist: 'Fernando Amorsolo',
    year: 1949,
    image: require('../../assets/images/planting-rice.jpg'),
    description: 'Depicts Filipino farmers planting rice under the bright Philippine sun.'
  },
  {
    id: 4,
    title: 'The Blood Compact',
    artist: 'Juan Luna',
    year: 1886,
    image: require('../../assets/images/blood-compact.jpg'),
    description: 'Commemorates the 1565 Sandugo (blood compact) between Spanish explorer Miguel López de Legazpi and Datu Sikatuna of Bohol.'
  },
  {
    id: 5,
    title: 'The Making of the Philippine Flag',
    artist: 'Fernando Amorsolo',
    year: 1955,
    image: require('../../assets/images/making-flag.jpg'),
    description: 'Shows Marcela Agoncillo, Lorenza Agoncillo, and Delfina Herbosa de Natividad sewing the first Philippine flag.'
  },
  {
    id: 6,
    title: 'Fishing Boats',
    artist: 'Fernando Amorsolo',
    year: 1940,
    image: require('../../assets/images/fishing-boats.jpg'),
    description: 'A peaceful scene of Filipino fishermen preparing their boats for the day\'s catch.'
  },
  {
    id: 7,
    title: 'Mi Novia',
    artist: 'Juan Luna',
    year: 1877,
    image: require('../../assets/images/mi-novia.jpg'),
    description: 'A portrait of a Spanish woman in traditional dress, showcasing Luna\'s mastery of light and shadow.'
  },
  {
    id: 8,
    title: 'The Fruit Vendor',
    artist: 'Fernando Amorsolo',
    year: 1938,
    image: require('../../assets/images/fruit-vendor.jpg'),
    description: 'A vibrant scene of a Filipino woman selling tropical fruits in a local market.'
  },
  {
    id: 9,
    title: 'España y Filipinas',
    artist: 'Juan Luna',
    year: 1886,
    image: require('../../assets/images/espana-filipinas.jpg'),
    description: 'An allegorical painting representing the relationship between Spain and the Philippines.'
  },
  {
    id: 10,
    title: 'Sunday Morning Going to Town',
    artist: 'Fernando Amorsolo',
    year: 1958,
    image: require('../../assets/images/sunday-morning.jpg'),
    description: 'A family scene showing Filipinos dressed in their Sunday best heading to town.'
  }
];

const PaintingGame = () => {
  const navigation = useNavigation();
  const [gameState, setGameState] = useState('start'); // 'start', 'playing', 'results'
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [options, setOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [usedPaintings, setUsedPaintings] = useState([]);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [gameQuestions, setGameQuestions] = useState([]);
  const [gameResults, setGameResults] = useState([]);

  const TOTAL_QUESTIONS = 10;

  // Generate a new question
  const generateQuestion = () => {
    // Check if we have valid game questions and question number
    if (!gameQuestions || gameQuestions.length === 0 || questionNumber > gameQuestions.length) {
      return;
    }

    setLoading(true);
    setAnswered(false);
    setSelectedOption(null);
    
    // Use the pre-selected question for this turn
    const correctAnswer = gameQuestions[questionNumber - 1];
    
    // Additional safety check
    if (!correctAnswer) {
      setLoading(false);
      return;
    }
    
    // Generate 3 wrong options from all paintings except the correct one
    const wrongOptions = paintings
      .filter(p => p.id !== correctAnswer.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    
    // Combine and shuffle options
    const allOptions = [...wrongOptions, correctAnswer]
      .sort(() => 0.5 - Math.random());
    
    setCurrentQuestion(correctAnswer);
    setOptions(allOptions);
    setLoading(false);
  };

  const startGame = () => {
    // Create a randomized set of 10 questions for this game
    const shuffledPaintings = [...paintings].sort(() => 0.5 - Math.random());
    const selectedQuestions = shuffledPaintings.slice(0, TOTAL_QUESTIONS);
    
    setGameState('playing');
    setScore(0);
    setQuestionNumber(1);
    setUsedPaintings([]);
    setCorrectAnswers(0);
    setGameResults([]);
    setGameQuestions(selectedQuestions);
    setCurrentQuestion(null); // Reset current question
    setOptions([]); // Reset options
    setAnswered(false);
    setSelectedOption(null);
  };

  // Add useEffect to generate question when gameQuestions changes
  useEffect(() => {
    if (gameQuestions.length > 0 && questionNumber <= TOTAL_QUESTIONS && gameState === 'playing') {
      generateQuestion();
    }
  }, [gameQuestions, questionNumber, gameState]);

  const handleAnswer = (option) => {
    if (answered || !currentQuestion) return;
    
    setSelectedOption(option.id);
    setAnswered(true);
    
    const isCorrect = option.id === currentQuestion.id;
    const points = isCorrect ? 10 : 0;
    
    // Record the result
    const result = {
      question: questionNumber,
      painting: currentQuestion.title,
      artist: currentQuestion.artist,
      selectedAnswer: option.title,
      correctAnswer: currentQuestion.title,
      isCorrect: isCorrect,
      points: points
    };
    
    setGameResults(prev => [...prev, result]);
    
    if (isCorrect) {
      setScore(prev => prev + points);
      setCorrectAnswers(prev => prev + 1);
    }
    
    // Show feedback and move to next question or results
    setTimeout(() => {
      if (questionNumber >= TOTAL_QUESTIONS) {
        setGameState('results');
      } else {
        setQuestionNumber(prev => prev + 1);
      }
    }, 2000); // 2 second delay to show the correct/incorrect styling
  };

  const resetGame = () => {
    setGameState('start');
    setScore(0);
    setQuestionNumber(1);
    setUsedPaintings([]);
    setCorrectAnswers(0);
    setGameResults([]);
    setGameQuestions([]);
    setCurrentQuestion(null);
    setOptions([]);
    setAnswered(false);
    setSelectedOption(null);
  };

  const getOptionStyle = (option) => {
    if (!answered || !currentQuestion) return styles.option;
    
    if (option.id === currentQuestion.id) {
      return [styles.option, styles.correctOption];
    }
    
    if (option.id === selectedOption && selectedOption !== currentQuestion.id) {
      return [styles.option, styles.incorrectOption];
    }
    
    return styles.option;
  };

  const getScoreMessage = () => {
    const percentage = (correctAnswers / TOTAL_QUESTIONS) * 100;
    if (percentage >= 90) return "Excellent! You're an art expert!";
    if (percentage >= 70) return "Great job! You know your Philippine art!";
    if (percentage >= 50) return "Good effort! Keep learning about art!";
    return "Keep studying Philippine art! You'll improve!";
  };

  // Start Screen
  if (gameState === 'start') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Icon name="arrow-left" size={20} color="#475569" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Name the Painting</Text>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>Quiz</Text>
          </View>
        </View>

        <View style={styles.startContainer}>
          <Icon name="palette" size={80} color="#6C5CE7" style={styles.startIcon} />
          <Text style={styles.startTitle}>Philippine Art Quiz</Text>
          <Text style={styles.startDescription}>
            Test your knowledge of famous Philippine paintings! 
            You'll be shown 10 paintings and need to identify their titles.
          </Text>
          
          <View style={styles.gameInfoContainer}>
            <View style={styles.gameInfoItem}>
              <Icon name="list-ol" size={20} color="#6C5CE7" />
              <Text style={styles.gameInfoText}>10 Questions</Text>
            </View>
            <View style={styles.gameInfoItem}>
              <Icon name="star" size={20} color="#6C5CE7" />
              <Text style={styles.gameInfoText}>10 Points per Correct Answer</Text>
            </View>
            <View style={styles.gameInfoItem}>
              <Icon name="clock" size={20} color="#6C5CE7" />
              <Text style={styles.gameInfoText}>No Time Limit</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.startButton} onPress={startGame}>
            <Text style={styles.startButtonText}>Start Quiz</Text>
            <Icon name="play" size={16} color="white" style={{ marginLeft: 8 }} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Results Screen
  if (gameState === 'results') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Icon name="arrow-left" size={20} color="#475569" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Quiz Results</Text>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>Done!</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.resultsContainer}>
          <View style={styles.resultsSummary}>
            <Icon name="trophy" size={60} color="#6C5CE7" />
            <Text style={styles.finalScoreText}>{score} / {TOTAL_QUESTIONS * 10}</Text>
            <Text style={styles.correctAnswersText}>
              {correctAnswers} out of {TOTAL_QUESTIONS} correct
            </Text>
            <Text style={styles.scoreMessage}>{getScoreMessage()}</Text>
          </View>

          <View style={styles.resultsDetails}>
            <Text style={styles.resultsDetailsTitle}>Detailed Results:</Text>
            {gameResults.map((result, index) => (
              <View key={index} style={[styles.resultItem, result.isCorrect ? styles.correctResult : styles.incorrectResult]}>
                <Text style={styles.resultQuestionNumber}>Question {result.question}</Text>
                <Text style={styles.resultPainting}>{result.painting} by {result.artist}</Text>
                <Text style={styles.resultAnswer}>
                  Your answer: {result.selectedAnswer}
                </Text>
                {!result.isCorrect && (
                  <Text style={styles.resultCorrectAnswer}>
                    Correct answer: {result.correctAnswer}
                  </Text>
                )}
                <Text style={styles.resultPoints}>
                  {result.isCorrect ? '+' : ''}{result.points} points
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.resultsActions}>
            <TouchableOpacity style={styles.playAgainButton} onPress={resetGame}>
              <Icon name="redo" size={16} color="white" style={{ marginRight: 8 }} />
              <Text style={styles.playAgainButtonText}>Play Again</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.backToMenuButton} onPress={() => navigation.goBack()}>
              <Text style={styles.backToMenuButtonText}>Back to Menu</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Game Screen
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={20} color="#475569" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Name the Painting</Text>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreText}>Score: {score}</Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressInfo}>
          <Text style={styles.progressText}>
            Question {questionNumber} of {TOTAL_QUESTIONS}
          </Text>
          <Text style={styles.progressScore}>
            {correctAnswers} correct
          </Text>
        </View>
        <View style={styles.progressBarContainer}>
          <View 
            style={[
              styles.progressBar, 
              { width: `${(questionNumber / TOTAL_QUESTIONS) * 100}%` }
            ]} 
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {loading || !currentQuestion ? (
          <ActivityIndicator size="large" color="#6C5CE7" style={styles.loader} />
        ) : (
          <>
            <View style={styles.paintingContainer}>
              <Image
                source={currentQuestion.image}
                style={styles.paintingImage}
                resizeMode="contain"
              />
              <Text style={styles.hintText}>Hint: {currentQuestion.description}</Text>
            </View>

            <View style={styles.optionsContainer}>
              {options.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={getOptionStyle(option)}
                  onPress={() => handleAnswer(option)}
                  disabled={answered}
                >
                  <Text style={styles.optionText}>{option.title}</Text>
                  <Text style={styles.artistText}>{option.artist}, {option.year}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0'
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f1f5f9'
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b'
  },
  scoreContainer: {
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16
  },
  scoreText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 14
  },
  progressContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0'
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b'
  },
  progressScore: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6C5CE7'
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden'
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#6C5CE7',
    borderRadius: 3
  },
  content: {
    flexGrow: 1,
    padding: 16
  },
  loader: {
    marginTop: 40
  },
  paintingContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4
  },
  paintingImage: {
    width: '100%',
    height: 250,
    borderRadius: 8,
    marginBottom: 12
  },
  hintText: {
    fontSize: 14,
    color: '#64748b',
    fontStyle: 'italic',
    textAlign: 'center'
  },
  optionsContainer: {
    marginBottom: 16
  },
  option: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  correctOption: {
    backgroundColor: '#d1fae5',
    borderWidth: 2,
    borderColor: '#10b981'
  },
  incorrectOption: {
    backgroundColor: '#fee2e2',
    borderWidth: 2,
    borderColor: '#ef4444'
  },
  optionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4
  },
  artistText: {
    fontSize: 14,
    color: '#64748b'
  },
  // Start Screen Styles
  startContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32
  },
  startIcon: {
    marginBottom: 24
  },
  startTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
    textAlign: 'center'
  },
  startDescription: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24
  },
  gameInfoContainer: {
    marginBottom: 32
  },
  gameInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  gameInfoText: {
    fontSize: 16,
    color: '#1e293b',
    marginLeft: 12,
    fontWeight: '500'
  },
  startButton: {
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6
  },
  startButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700'
  },
  // Results Screen Styles
  resultsContainer: {
    padding: 16
  },
  resultsSummary: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4
  },
  finalScoreText: {
    fontSize: 36,
    fontWeight: '700',
    color: '#6C5CE7',
    marginTop: 16,
    marginBottom: 8
  },
  correctAnswersText: {
    fontSize: 18,
    color: '#1e293b',
    marginBottom: 8
  },
  scoreMessage: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    fontStyle: 'italic'
  },
  resultsDetails: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4
  },
  resultsDetailsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16
  },
  resultItem: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8
  },
  correctResult: {
    backgroundColor: '#d1fae5',
    borderLeftWidth: 4,
    borderLeftColor: '#10b981'
  },
  incorrectResult: {
    backgroundColor: '#fee2e2',
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444'
  },
  resultQuestionNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 4
  },
  resultPainting: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4
  },
  resultAnswer: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 2
  },
  resultCorrectAnswer: {
    fontSize: 12,
    color: '#ef4444',
    marginBottom: 2
  },
  resultPoints: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6C5CE7'
  },
  resultsActions: {
    marginTop: 16
  },
  playAgainButton: {
    backgroundColor: '#6C5CE7',
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6
  },
  playAgainButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700'
  },
  backToMenuButton: {
    backgroundColor: 'white',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#6C5CE7'
  },
  backToMenuButtonText: {
    color: '#6C5CE7',
    fontSize: 16,
    fontWeight: '700'
  }
});

export default PaintingGame;