// screens/RealReplicaGame.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { useNavigation } from '@react-navigation/native';

const gameData = {
  easy: [
    {
      id: 1,
      title: 'Spoliarium',
      artist: 'Juan Luna',
      image: require('../../assets/images/spoliarium.jpg'),
      hint: 'Look at the color depth and brush stroke details in the gladiators.',
      difference: 'The replica has flatter colors and less detailed shadows.'
    },
    {
      id: 2,
      title: 'Planting Rice',
      artist: 'Fernando Amorsolo',
      image: require('../../assets/images/planting-rice.jpg'),
      hint: 'Notice the golden sunlight technique Amorsolo is famous for.',
      difference: 'The replica lacks the warm, golden luminosity in the lighting.'
    },
    {
      id: 3,
      title: 'The Making of the Philippine Flag',
      artist: 'Fernando Amorsolo',
      image: require('../../assets/images/making-flag.jpg'),
      hint: 'Check the fabric texture and facial expressions of the women.',
      difference: 'The replica has simpler fabric folds and less expressive faces.'
    }
  ],
  medium: [
    {
      id: 4,
      title: 'The Parisian Life',
      artist: 'Juan Luna',
      image: require('../../assets/images/parisian-life.jpg'),
      hint: 'Luna\'s mastery shows in the atmospheric lighting of the café.',
      difference: 'The replica has inconsistent lighting and simplified background details.'
    },
    {
      id: 5,
      title: 'The Blood Compact',
      artist: 'Juan Luna',
      image: require('../../assets/images/blood-compact.jpg'),
      hint: 'Look at the ceremonial details and character positioning.',
      difference: 'The replica has less precise historical costume details.'
    },
    {
      id: 6,
      title: 'Fishing Boats',
      artist: 'Fernando Amorsolo',
      image: require('../../assets/images/fishing-boats.jpg'),
      hint: 'Amorsolo\'s water reflections are particularly masterful.',
      difference: 'The replica has simpler water reflections and boat details.'
    }
  ],
  hard: [
    {
      id: 7,
      title: 'Mi Novia',
      artist: 'Juan Luna',
      image: require('../../assets/images/mi-novia.jpg'),
      hint: 'Luna\'s subtle use of light and shadow defines the subject.',
      difference: 'The replica has harsher shadows and less nuanced skin tones.'
    },
    {
      id: 8,
      title: 'España y Filipinas',
      artist: 'Juan Luna',
      image: require('../../assets/images/espana-filipinas.jpg'),
      hint: 'The allegorical elements require careful symbolic representation.',
      difference: 'The replica has simplified symbolic elements and composition.'
    },
    {
      id: 9,
      title: 'Sunday Morning Going to Town',
      artist: 'Fernando Amorsolo',
      image: require('../../assets/images/sunday-morning.jpg'),
      hint: 'Notice the intricate details in the traditional Filipino clothing.',
      difference: 'The replica has less detailed traditional costume elements.'
    }
  ]
};

const difficultySettings = {
  easy: { questions: 3, timePerQuestion: 0, points: 10, hint: true },
  medium: { questions: 3, timePerQuestion: 30, points: 15, hint: true },
  hard: { questions: 3, timePerQuestion: 20, points: 20, hint: false }
};

const RealReplicaGame = () => {
  const navigation = useNavigation();
  const [gameState, setGameState] = useState('start');
  const [difficulty, setDifficulty] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [realPosition, setRealPosition] = useState(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedSide, setSelectedSide] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [gameQuestions, setGameQuestions] = useState([]);
  const [gameResults, setGameResults] = useState([]);
  const [showHint, setShowHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  // Timer effect
  useEffect(() => {
    let interval = null;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => {
          if (time <= 1) {
            handleTimeUp();
            return 0;
          }
          return time - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft, answered]);

  const handleTimeUp = () => {
    if (answered) return;
    
    setAnswered(true);
    setSelectedSide('timeout');
    setTimerActive(false);
    
    const result = {
      question: questionNumber,
      painting: currentQuestion.title,
      artist: currentQuestion.artist,
      selectedSide: 'timeout',
      correctSide: realPosition,
      isCorrect: false,
      points: 0,
      timeUp: true
    };
    
    setGameResults(prev => [...prev, result]);
    
    setTimeout(moveToNext, 2000);
  };

  const generateQuestion = () => {
    if (!gameQuestions[questionNumber - 1]) return;

    setAnswered(false);
    setSelectedSide(null);
    setShowHint(false);
    
    const questionData = gameQuestions[questionNumber - 1];
    const realOnLeft = Math.random() < 0.5;
    
    setRealPosition(realOnLeft ? 'left' : 'right');
    setCurrentQuestion(questionData);
    
    const settings = difficultySettings[difficulty];
    if (settings.timePerQuestion > 0) {
      setTimeLeft(settings.timePerQuestion);
      setTimerActive(true);
    }
  };

  const startGame = (selectedDifficulty) => {
    setDifficulty(selectedDifficulty);
    const settings = difficultySettings[selectedDifficulty];
    const availableQuestions = gameData[selectedDifficulty];
    
    // Take exactly the number of questions specified for each difficulty
    const selected = availableQuestions.slice(0, settings.questions);
    
    setGameState('playing');
    setScore(0);
    setQuestionNumber(1);
    setCorrectAnswers(0);
    setGameResults([]);
    setGameQuestions(selected);
    setCurrentQuestion(null);
    setAnswered(false);
    setSelectedSide(null);
    setShowHint(false);
    setTimeLeft(0);
    setTimerActive(false);
  };

  useEffect(() => {
    if (gameQuestions.length > 0 && questionNumber <= gameQuestions.length && gameState === 'playing') {
      generateQuestion();
    }
  }, [gameQuestions, questionNumber, gameState]);

  const handleAnswer = (side) => {
    if (answered || !currentQuestion) return;
    
    setTimerActive(false);
    setSelectedSide(side);
    setAnswered(true);
    
    const isCorrect = side === realPosition;
    const settings = difficultySettings[difficulty];
    const points = isCorrect ? settings.points : 0;
    
    const result = {
      question: questionNumber,
      painting: currentQuestion.title,
      artist: currentQuestion.artist,
      selectedSide: side,
      correctSide: realPosition,
      isCorrect: isCorrect,
      points: points,
      timeUp: false
    };
    
    setGameResults(prev => [...prev, result]);
    
    if (isCorrect) {
      setScore(prev => prev + points);
      setCorrectAnswers(prev => prev + 1);
    }
    
    setTimeout(moveToNext, 2000);
  };

  const moveToNext = () => {
    const settings = difficultySettings[difficulty];
    if (questionNumber >= settings.questions) {
      setGameState('results');
    } else {
      setQuestionNumber(prev => prev + 1);
    }
  };

  const resetGame = () => {
    setGameState('start');
    setDifficulty(null);
    setScore(0);
    setQuestionNumber(1);
    setCorrectAnswers(0);
    setGameResults([]);
    setGameQuestions([]);
    setCurrentQuestion(null);
    setAnswered(false);
    setSelectedSide(null);
    setShowHint(false);
    setTimeLeft(0);
    setTimerActive(false);
  };

  const getImageStyle = (side, isRealImage) => {
    const baseStyle = styles.gameImage;
    
    if (!answered) {
      return !isRealImage ? [baseStyle, styles.replicaFilter] : baseStyle;
    }
    
    if (side === realPosition) {
      return [baseStyle, styles.correctImage, !isRealImage ? styles.replicaFilter : null];
    }
    
    if (side === selectedSide && selectedSide !== realPosition) {
      return [baseStyle, styles.incorrectImage, !isRealImage ? styles.replicaFilter : null];
    }
    
    return [baseStyle, !isRealImage ? styles.replicaFilter : null];
  };

  const getScoreMessage = () => {
    const settings = difficultySettings[difficulty];
    const percentage = (correctAnswers / settings.questions) * 100;
    if (percentage >= 90) return "Outstanding! You have an expert eye for authentic art!";
    if (percentage >= 70) return "Excellent! You can spot the real deal!";
    if (percentage >= 50) return "Good work! Keep developing your art authentication skills!";
    return "Keep practicing! Art authentication takes time to master!";
  };

  // Start Screen
  if (gameState === 'start') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Icon name="arrow-left" size={20} color="#475569" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Real vs Replica</Text>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>Game</Text>
          </View>
        </View>

        <View style={styles.startContainer}>
          <Icon name="search" size={80} color="#e74c3c" style={styles.startIcon} />
          <Text style={styles.startTitle}>Real vs Replica</Text>
          <Text style={styles.startDescription}>
            Test your ability to distinguish authentic Philippine artworks from replicas! 
            You'll see two images side by side - one real, one replica. Choose wisely!
          </Text>
          
          <TouchableOpacity style={styles.startButton} onPress={() => setGameState('difficulty')}>
            <Text style={styles.startButtonText}>Choose Difficulty</Text>
            <Icon name="chevron-right" size={16} color="white" style={{ marginLeft: 8 }} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Difficulty Selection Screen
  if (gameState === 'difficulty') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => setGameState('start')}>
            <Icon name="arrow-left" size={20} color="#475569" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Choose Difficulty</Text>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>Select</Text>
          </View>
        </View>

        <View style={styles.difficultyContainer}>
          <Text style={styles.difficultyTitle}>Select Your Challenge Level</Text>
          
          <TouchableOpacity style={[styles.difficultyOption, styles.easyOption]} onPress={() => startGame('easy')}>
            <View style={styles.difficultyHeader}>
              <Icon name="leaf" size={24} color="#27ae60" />
              <Text style={styles.difficultyName}>Easy</Text>
            </View>
            <Text style={styles.difficultyDescription}>
              • 3 Questions{'\n'}
              • No Time Limit{'\n'}
              • Hints Available{'\n'}
              • 10 Points per Correct Answer
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.difficultyOption, styles.mediumOption]} onPress={() => startGame('medium')}>
            <View style={styles.difficultyHeader}>
              <Icon name="fire" size={24} color="#f39c12" />
              <Text style={styles.difficultyName}>Medium</Text>
            </View>
            <Text style={styles.difficultyDescription}>
              • 3 Questions{'\n'}
              • 30 Seconds per Question{'\n'}
              • Hints Available{'\n'}
              • 15 Points per Correct Answer
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.difficultyOption, styles.hardOption]} onPress={() => startGame('hard')}>
            <View style={styles.difficultyHeader}>
              <Icon name="skull" size={24} color="#e74c3c" />
              <Text style={styles.difficultyName}>Hard</Text>
            </View>
            <Text style={styles.difficultyDescription}>
              • 3 Questions{'\n'}
              • 20 Seconds per Question{'\n'}
              • No Hints{'\n'}
              • 20 Points per Correct Answer
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Results Screen
  if (gameState === 'results') {
    const settings = difficultySettings[difficulty];
    const maxScore = settings.questions * settings.points;
    
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Icon name="arrow-left" size={20} color="#475569" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Game Results</Text>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>Done!</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.resultsContainer}>
          <View style={styles.resultsSummary}>
            <Icon name="trophy" size={60} color="#e74c3c" />
            <Text style={styles.finalScoreText}>{score} / {maxScore}</Text>
            <Text style={styles.correctAnswersText}>
              {correctAnswers} out of {settings.questions} correct
            </Text>
            <Text style={styles.difficultyBadge}>Difficulty: {difficulty.toUpperCase()}</Text>
            <Text style={styles.scoreMessage}>{getScoreMessage()}</Text>
          </View>

          <View style={styles.resultsDetails}>
            <Text style={styles.resultsDetailsTitle}>Detailed Results:</Text>
            {gameResults.map((result, index) => (
              <View key={index} style={[styles.resultItem, result.isCorrect ? styles.correctResult : styles.incorrectResult]}>
                <Text style={styles.resultQuestionNumber}>Question {result.question}</Text>
                <Text style={styles.resultPainting}>{result.painting} by {result.artist}</Text>
                <Text style={styles.resultAnswer}>
                  {result.timeUp ? 'Time\'s up!' : `You chose: ${result.selectedSide === 'left' ? 'Left' : 'Right'} image`}
                </Text>
                <Text style={styles.resultCorrectAnswer}>
                  Real image was on the: {result.correctSide === 'left' ? 'Left' : 'Right'}
                </Text>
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
  const settings = difficultySettings[difficulty];
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={20} color="#475569" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Real vs Replica</Text>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreText}>Score: {score}</Text>
        </View>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressInfo}>
          <Text style={styles.progressText}>
            Question {questionNumber} of {settings.questions} ({difficulty.toUpperCase()})
          </Text>
          <View style={styles.progressRight}>
            {settings.timePerQuestion > 0 && (
              <Text style={[styles.timerText, timeLeft <= 5 ? styles.timerUrgent : null]}>
                {timeLeft}s
              </Text>
            )}
            <Text style={styles.progressScore}>{correctAnswers} correct</Text>
          </View>
        </View>
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${(questionNumber / settings.questions) * 100}%` }]} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {!currentQuestion ? (
          <ActivityIndicator size="large" color="#e74c3c" style={styles.loader} />
        ) : (
          <>
            <View style={styles.questionContainer}>
              <Text style={styles.questionTitle}>{currentQuestion.title}</Text>
              <Text style={styles.questionArtist}>by {currentQuestion.artist}</Text>
              <Text style={styles.instructionText}>Which image shows the REAL artwork?</Text>
            </View>

            <View style={styles.imagesContainer}>
              <TouchableOpacity style={styles.imageOption} onPress={() => handleAnswer('left')} disabled={answered}>
                <Image
                  source={currentQuestion.image}
                  style={getImageStyle('left', realPosition === 'left')}
                  resizeMode="contain"
                />
                <Text style={styles.imageLabel}>LEFT</Text>
                {answered && realPosition === 'left' && (
                  <View style={styles.correctBadge}>
                    <Icon name="check" size={16} color="white" />
                    <Text style={styles.correctBadgeText}>REAL</Text>
                  </View>
                )}
                {answered && selectedSide === 'left' && realPosition !== 'left' && (
                  <View style={styles.incorrectBadge}>
                    <Icon name="times" size={16} color="white" />
                    <Text style={styles.incorrectBadgeText}>REPLICA</Text>
                  </View>
                )}
              </TouchableOpacity>

              <TouchableOpacity style={styles.imageOption} onPress={() => handleAnswer('right')} disabled={answered}>
                <Image
                  source={currentQuestion.image}
                  style={getImageStyle('right', realPosition === 'right')}
                  resizeMode="contain"
                />
                <Text style={styles.imageLabel}>RIGHT</Text>
                {answered && realPosition === 'right' && (
                  <View style={styles.correctBadge}>
                    <Icon name="check" size={16} color="white" />
                    <Text style={styles.correctBadgeText}>REAL</Text>
                  </View>
                )}
                {answered && selectedSide === 'right' && realPosition !== 'right' && (
                  <View style={styles.incorrectBadge}>
                    <Icon name="times" size={16} color="white" />
                    <Text style={styles.incorrectBadgeText}>REPLICA</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {settings.hint && !answered && (
              <View style={styles.hintContainer}>
                {!showHint ? (
                  <TouchableOpacity style={styles.hintButton} onPress={() => setShowHint(true)}>
                    <Icon name="lightbulb" size={16} color="#f39c12" />
                    <Text style={styles.hintButtonText}>Show Hint</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.hintBox}>
                    <Icon name="lightbulb" size={16} color="#f39c12" />
                    <Text style={styles.hintText}>{currentQuestion.hint}</Text>
                  </View>
                )}
              </View>
            )}

            {answered && (
              <View style={styles.explanationContainer}>
                <Text style={styles.explanationTitle}>Why this is the difference:</Text>
                <Text style={styles.explanationText}>{currentQuestion.difference}</Text>
              </View>
            )}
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
    backgroundColor: '#e74c3c',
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
  progressRight: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  timerText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#e74c3c',
    marginRight: 12,
    minWidth: 30
  },
  timerUrgent: {
    color: '#dc2626',
    backgroundColor: '#fee2e2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4
  },
  progressScore: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e74c3c'
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden'
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#e74c3c',
    borderRadius: 3
  },
  content: {
    flexGrow: 1,
    padding: 16
  },
  loader: {
    marginTop: 40
  },
  questionContainer: {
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
  questionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4
  },
  questionArtist: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 12
  },
  instructionText: {
    fontSize: 16,
    color: '#e74c3c',
    fontWeight: '600',
    textAlign: 'center'
  },
  imagesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16
  },
  imageOption: {
    flex: 1,
    marginHorizontal: 6,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    position: 'relative'
  },
  gameImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 8
  },
  replicaFilter: {
    opacity: 0.85
  },
  correctImage: {
    borderWidth: 3,
    borderColor: '#10b981'
  },
  incorrectImage: {
    borderWidth: 3,
    borderColor: '#ef4444'
  },
  imageLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748b'
  },
  correctBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#10b981',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12
  },
  correctBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4
  },
  incorrectBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#ef4444',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12
  },
  incorrectBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4
  },
  hintContainer: {
    marginBottom: 16
  },
  hintButton: {
    backgroundColor: '#fff3cd',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffeaa7'
  },
  hintButtonText: {
    color: '#f39c12',
    fontWeight: '600',
    marginLeft: 8
  },
  hintBox: {
    backgroundColor: '#fff3cd',
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffeaa7'
  },
  hintText: {
    color: '#856404',
    marginLeft: 8,
    flex: 1,
    lineHeight: 20
  },
  explanationContainer: {
    backgroundColor: '#e3f2fd',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bbdefb',
    marginBottom: 16
  },
  explanationTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1565c0',
    marginBottom: 8
  },
  explanationText: {
    fontSize: 14,
    color: '#1976d2',
    lineHeight: 20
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
  startButton: {
    backgroundColor: '#e74c3c',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#e74c3c',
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
  // Difficulty Selection Styles
  difficultyContainer: {
    flex: 1,
    padding: 20
  },
  difficultyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 32
  },
  difficultyOption: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4
  },
  easyOption: {
    borderLeftWidth: 4,
    borderLeftColor: '#27ae60'
  },
  mediumOption: {
    borderLeftWidth: 4,
    borderLeftColor: '#f39c12'
  },
  hardOption: {
    borderLeftWidth: 4,
    borderLeftColor: '#e74c3c'
  },
  difficultyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  difficultyName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginLeft: 12
  },
  difficultyDescription: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20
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
    color: '#e74c3c',
    marginTop: 16,
    marginBottom: 8
  },
  correctAnswersText: {
    fontSize: 18,
    color: '#1e293b',
    marginBottom: 8
  },
  difficultyBadge: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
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
    color: '#1976d2',
    marginBottom: 2
  },
  resultPoints: {
    fontSize: 12,
    fontWeight: '600',
    color: '#e74c3c'
  },
  resultsActions: {
    marginTop: 16
  },
  playAgainButton: {
    backgroundColor: '#e74c3c',
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#e74c3c',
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
    borderColor: '#e74c3c'
  },
  backToMenuButtonText: {
    color: '#e74c3c',
    fontSize: 16,
    fontWeight: '700'
  }
});

export default RealReplicaGame;