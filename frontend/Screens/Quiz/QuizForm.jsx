import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, Dimensions } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';

const { width } = Dimensions.get('window');

const QuizForm = ({ route, navigation }) => {
  const { quizId } = route.params || {};
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('modern');
  const [questions, setQuestions] = useState([{ text: '', options: ['', '', '', ''], correctOption: 0 }]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (quizId) {
      fetchQuiz();
    }
  }, [quizId]);

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/quiz/${quizId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to fetch quiz');
      }

      const responseData = await response.json();
      console.log('Fetched quiz data:', responseData);
      
      if (!responseData.success) {
        throw new Error(responseData.message || 'Failed to fetch quiz');
      }

      const quiz = responseData.data;
      
      setTitle(quiz.title || '');
      setDescription(quiz.description || '');
      setCategory(quiz.category || 'modern');
      
      if (quiz.questions && Array.isArray(quiz.questions)) {
        const transformedQuestions = quiz.questions.map(q => ({
          text: q.question || '',
          options: q.choices || ['', '', '', ''],
          correctOption: q.choices ? q.choices.indexOf(q.answer) : 0
        }));
        setQuestions(transformedQuestions);
      } else {
        setQuestions([{ text: '', options: ['', '', '', ''], correctOption: 0 }]);
      }
    } catch (error) {
      console.error('Fetch quiz error:', error);
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuestionChange = (text, index) => {
    const newQuestions = [...questions];
    newQuestions[index].text = text;
    setQuestions(newQuestions);
  };

  const handleOptionChange = (text, qIndex, oIndex) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].options[oIndex] = text;
    setQuestions(newQuestions);
  };

  const handleCorrectOptionChange = (qIndex, oIndex) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].correctOption = oIndex;
    setQuestions(newQuestions);
  };

  const addQuestion = () => {
    setQuestions([...questions, { text: '', options: ['', '', '', ''], correctOption: 0 }]);
  };

  const removeQuestion = (index) => {
    if (questions.length <= 1) {
      Alert.alert('Warning', 'A quiz must have at least one question');
      return;
    }
    const newQuestions = [...questions];
    newQuestions.splice(index, 1);
    setQuestions(newQuestions);
  };

  const validateForm = () => {
    if (!title.trim()) {
      Alert.alert('Validation Error', 'Please enter a title for the quiz');
      return false;
    }

    if (!category) {
      Alert.alert('Validation Error', 'Please select a category');
      return false;
    }

    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];
      if (!question.text.trim()) {
        Alert.alert('Validation Error', `Question ${i + 1} must have text`);
        return false;
      }

      const validOptions = question.options.filter(opt => opt.trim() !== '');
      if (validOptions.length < 2) {
        Alert.alert('Validation Error', `Question ${i + 1} must have at least 2 options`);
        return false;
      }

      if (question.options[question.correctOption].trim() === '') {
        Alert.alert('Validation Error', `Question ${i + 1}: Correct option cannot be empty`);
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      const token = await authToken.getToken();
      const user = await authToken.getUser();

      if (!token || !user) {
        throw new Error('Authentication required');
      }

      const quizData = {
        title: title.trim(),
        description: description.trim(),
        category: category,
        questions: questions.map(q => ({
          question: q.text.trim(),
          choices: q.options.map(opt => opt.trim()).filter(opt => opt !== ''),
          answer: q.options[q.correctOption].trim()
        })),
        uploaded_by: user._id
      };

      console.log('Submitting quiz:', quizData);

      const method = quizId ? 'PUT' : 'POST';
      const url = quizId ? `${baseURL}/quiz/${quizId}` : `${baseURL}/quiz/add`;

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(quizData)
      });

      const responseText = await response.text();
      console.log('Raw response:', responseText);

      if (!response.ok) {
        throw new Error(responseText || 'Request failed');
      }

      const responseData = JSON.parse(responseText);
      
      Alert.alert('Success', quizId ? 'Quiz updated successfully' : 'Quiz created successfully');
      
      if (quizId) {
        navigation.navigate('QuizDetails', { quizId: quizId });
      } else {
        navigation.navigate('QuizList');
      }
    } catch (error) {
      console.error('Quiz submission error:', error);
      Alert.alert(
        'Error', 
        error.message || 'Failed to submit quiz. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading && quizId) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.loadingCard}>
          <Text style={styles.loadingText}>Loading quiz data...</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {quizId ? 'Edit Quiz' : 'Create New Quiz'}
        </Text>
        <Text style={styles.headerSubtitle}>
          {quizId ? 'Update your quiz details' : 'Build an engaging quiz for your students'}
        </Text>
      </View>

      {/* Basic Information Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Basic Information</Text>
        
        <Text style={styles.label}>Quiz Title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Enter a catchy quiz title"
          placeholderTextColor="#94a3b8"
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.multilineInput]}
          value={description}
          onChangeText={setDescription}
          placeholder="Describe what this quiz is about..."
          placeholderTextColor="#94a3b8"
          multiline
          numberOfLines={3}
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={category}
            style={styles.picker}
            onValueChange={(itemValue) => setCategory(itemValue)}
          >
            <Picker.Item label="Modern" value="modern" />
            <Picker.Item label="Classical" value="classical" />
            <Picker.Item label="Contemporary" value="contemporary" />
          </Picker>
        </View>
      </View>

      {/* Questions Section */}
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text style={styles.cardTitle}>Questions</Text>
          <Text style={styles.questionCount}>{questions.length} question{questions.length !== 1 ? 's' : ''}</Text>
        </View>
        
        {questions.map((question, qIndex) => (
          <View key={qIndex} style={styles.questionCard}>
            <View style={styles.questionHeader}>
              <View style={styles.questionBadge}>
                <Text style={styles.questionBadgeText}>Q{qIndex + 1}</Text>
              </View>
              <TouchableOpacity 
                style={styles.removeButton}
                onPress={() => removeQuestion(qIndex)}
              >
                <Text style={styles.removeButtonText}>Remove</Text>
              </TouchableOpacity>
            </View>
            
            <Text style={styles.label}>Question Text</Text>
            <TextInput
              style={[styles.input, styles.questionInput]}
              value={question.text}
              onChangeText={(text) => handleQuestionChange(text, qIndex)}
              placeholder="Enter your question here..."
              placeholderTextColor="#94a3b8"
              multiline
            />
            
            <Text style={styles.label}>Answer Options</Text>
            <Text style={styles.helperText}>Select the correct answer by tapping the circle</Text>
            
            {question.options.map((option, oIndex) => (
              <View key={oIndex} style={styles.optionRow}>
                <TouchableOpacity 
                  style={styles.radioButton}
                  onPress={() => handleCorrectOptionChange(qIndex, oIndex)}
                >
                  <View style={[
                    styles.radioOuter,
                    question.correctOption === oIndex && styles.radioOuterSelected
                  ]}>
                    {question.correctOption === oIndex && <View style={styles.radioInner} />}
                  </View>
                </TouchableOpacity>
                
                <TextInput
                  style={[styles.input, styles.optionInput]}
                  value={option}
                  onChangeText={(text) => handleOptionChange(text, qIndex, oIndex)}
                  placeholder={`Option ${String.fromCharCode(65 + oIndex)}`}
                  placeholderTextColor="#94a3b8"
                />
              </View>
            ))}
          </View>
        ))}

        <TouchableOpacity style={styles.addButton} onPress={addQuestion}>
          <Text style={styles.addButtonText}>+ Add Another Question</Text>
        </TouchableOpacity>
      </View>

      {/* Submit Button */}
      <View style={styles.submitContainer}>
        <TouchableOpacity 
          style={[styles.submitButton, loading && styles.submitButtonDisabled]} 
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Processing...' : quizId ? 'Update Quiz' : 'Create Quiz'}
          </Text>
        </TouchableOpacity>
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
  header: {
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
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 15,
    color: '#64748b',
    lineHeight: 22,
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
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  questionCount: {
    fontSize: 13,
    color: '#64748b',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 4,
  },
  helperText: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1e293b',
    marginBottom: 16,
  },
  multilineInput: {
    minHeight: 80,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  pickerContainer: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
  picker: {
    color: '#1e293b',
  },
  questionCard: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  questionBadge: {
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  questionBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  removeButton: {
    backgroundColor: '#fef2f2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  removeButtonText: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '500',
  },
  questionInput: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  radioButton: {
    marginRight: 12,
    padding: 4,
  },
  radioOuter: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  radioOuterSelected: {
    borderColor: '#6C5CE7',
  },
  radioInner: {
    height: 10,
    width: 10,
    borderRadius: 5,
    backgroundColor: '#6C5CE7',
  },
  optionInput: {
    flex: 1,
    marginBottom: 0,
  },
  addButton: {
    backgroundColor: '#f8fafc',
    borderWidth: 2,
    borderColor: '#6C5CE7',
    borderStyle: 'dashed',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  addButtonText: {
    color: '#6C5CE7',
    fontWeight: '600',
    fontSize: 15,
  },
  submitContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 30,
  },
  submitButton: {
    backgroundColor: '#6C5CE7',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonDisabled: {
    backgroundColor: '#94a3b8',
    shadowOpacity: 0.1,
  },
  submitButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 16,
    letterSpacing: 0.5,
  },
});

export default QuizForm;