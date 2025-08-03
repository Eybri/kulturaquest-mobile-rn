import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform, 
  ActivityIndicator,
  Image,
  Alert,
  Modal,
  Dimensions
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import axios from 'axios';
import baseURL from '../assets/common/baseurl';
import { authToken } from '../utils/authToken';

const { width } = Dimensions.get('window');

const ChatInterface = ({ chatType }) => {
  // State management
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userToken, setUserToken] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [modals, setModals] = useState({
    imagePicker: false,
    quiz: false,
    context: false
  });
  const [formData, setFormData] = useState({
    quiz: { topic: '', difficulty: 'medium', count: 5 },
    context: { artworkName: '', artist: '' }
  });
  
  const flatListRef = useRef(null);

  // Initialize authentication
  useEffect(() => {
    initializeAuth();
  }, []);

  useEffect(() => {
    if (isAuthenticated && userToken) {
      fetchChatHistory();
    }
  }, [chatType, isAuthenticated]);

  const initializeAuth = async () => {
    try {
      const token = await authToken.getToken();
      if (token) {
        setUserToken(token);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setIsAuthenticated(false);
    }
  };

  const fetchChatHistory = async () => {
    try {
      const response = await axios.get(`${baseURL}/history`, {
        headers: { Authorization: `Bearer ${userToken}` },
        params: { chatType }
      });
      
      if (response.data.success) {
        const chatMessages = response.data.data.flatMap(msg => [
          {
            _id: `${msg._id}_user`,
            text: msg.userMessage,
            createdAt: msg.createdAt,
            user: { _id: 1 },
          },
          {
            _id: `${msg._id}_bot`,
            text: msg.botResponse,
            createdAt: msg.createdAt,
            user: { _id: 2, name: 'KulturaBot' },
          }
        ]).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        
        setMessages(chatMessages);
      }
    } catch (error) {
      handleApiError(error);
    }
  };

  const handleSendMessage = async () => {
    if ((!inputMessage.trim() && !selectedImage) || !isAuthenticated) return;

    const messageText = inputMessage.trim() || 'Please analyze this image';
    const userMessage = {
      _id: `user_${Date.now()}`,
      text: messageText,
      createdAt: new Date(),
      user: { _id: 1 },
      image: selectedImage?.uri,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('message', messageText);
      formDataToSend.append('chatType', chatType);

      if (selectedImage) {
        formDataToSend.append('image', {
          uri: selectedImage.uri,
          type: selectedImage.type || 'image/jpeg',
          name: selectedImage.fileName || 'image.jpg',
        });
      }

      const response = await axios.post(`${baseURL}/send`, formDataToSend, {
        headers: {
          Authorization: `Bearer ${userToken}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        const botMessage = {
          _id: `bot_${Date.now()}`,
          text: response.data.response,
          createdAt: new Date(),
          user: { _id: 2, name: 'KulturaBot' },
        };
        setMessages(prev => [...prev, botMessage]);
      }
    } catch (error) {
      const errorMessage = {
        _id: `error_${Date.now()}`,
        text: getErrorMessage(error),
        createdAt: new Date(),
        user: { _id: 2, name: 'KulturaBot' },
      };
      setMessages(prev => [...prev, errorMessage]);
      handleApiError(error);
    } finally {
      setIsLoading(false);
      setSelectedImage(null);
    }
  };

  const handleImageSelection = async (source) => {
    closeModal('imagePicker');
    
    try {
      const permissionFunction = source === 'camera' 
        ? ImagePicker.requestCameraPermissionsAsync 
        : ImagePicker.requestMediaLibraryPermissionsAsync;
      
      const { status } = await permissionFunction();
      if (status !== 'granted') {
        Alert.alert('Permission needed', `Camera ${source === 'camera' ? '' : 'roll '}permissions required`);
        return;
      }

      const launchFunction = source === 'camera' 
        ? ImagePicker.launchCameraAsync 
        : ImagePicker.launchImageLibraryAsync;

      const result = await launchFunction({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        setSelectedImage({
          uri: asset.uri,
          type: asset.type || 'image/jpeg',
          fileName: asset.fileName || `${source}_${Date.now()}.jpg`,
          fileSize: asset.fileSize,
          width: asset.width,
          height: asset.height,
        });
      }
    } catch (error) {
      Alert.alert('Error', `Failed to ${source === 'camera' ? 'take photo' : 'pick image'}`);
    }
  };

  const handleSpecialAction = async (actionType) => {
    const data = formData[actionType];
    const endpoint = actionType === 'quiz' ? '/quiz' : '/context';
    const requiredField = actionType === 'quiz' ? 'topic' : 'artworkName';
    
    if (!data[requiredField].trim()) {
      Alert.alert('Error', `Please enter ${requiredField === 'topic' ? 'a topic' : 'an artwork name'}`);
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(`${baseURL}${endpoint}`, data, {
        headers: { Authorization: `Bearer ${userToken}` },
      });

      if (response.data.success) {
        const content = actionType === 'quiz' 
          ? `Quiz for "${data.topic}":\n\n${response.data.questions}`
          : response.data.context;
          
        const botMessage = {
          _id: `${actionType}_${Date.now()}`,
          text: content,
          createdAt: new Date(),
          user: { _id: 2, name: 'KulturaBot' },
        };

        setMessages(prev => [...prev, botMessage]);
        closeModal(actionType);
        resetFormData(actionType);
      }
    } catch (error) {
      Alert.alert('Error', `Failed to ${actionType === 'quiz' ? 'generate quiz' : 'get context'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    Alert.alert('Clear History', 'Clear all messages?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Clear', 
        style: 'destructive',
        onPress: async () => {
          try {
            await axios.delete(`${baseURL}/clear`, {
              headers: { Authorization: `Bearer ${userToken}` },
              data: { chatType }
            });
            setMessages([]);
            Alert.alert('Success', 'Chat history cleared');
          } catch (error) {
            Alert.alert('Error', 'Failed to clear history');
          }
        }
      }
    ]);
  };

  // Helper functions
  const openModal = (modalType) => setModals(prev => ({ ...prev, [modalType]: true }));
  const closeModal = (modalType) => setModals(prev => ({ ...prev, [modalType]: false }));
  
  const updateFormData = (type, field, value) => {
    setFormData(prev => ({
      ...prev,
      [type]: { ...prev[type], [field]: value }
    }));
  };
  
  const resetFormData = (type) => {
    const defaults = {
      quiz: { topic: '', difficulty: 'medium', count: 5 },
      context: { artworkName: '', artist: '' }
    };
    setFormData(prev => ({ ...prev, [type]: defaults[type] }));
  };

  const handleApiError = (error) => {
    if (error.response?.status === 401) {
      authToken.clearAuthData();
      setIsAuthenticated(false);
      setMessages([]);
    }
  };

  const getErrorMessage = (error) => {
    const statusMessages = {
      401: 'Session expired. Please login again.',
      429: 'Too many requests. Please wait.',
      500: 'Server error. Please try again later.',
    };
    return statusMessages[error.response?.status] || 'Network error. Please check connection.';
  };

  const scrollToEnd = () => flatListRef.current?.scrollToEnd({ animated: true });

  const renderMessage = ({ item }) => {
    const isUser = item.user._id === 1;
    return (
      <View style={[styles.messageContainer, isUser ? styles.userMessage : styles.botMessage]}>
        {item.image && <Image source={{ uri: item.image }} style={styles.messageImage} />}
        <Text style={[styles.messageText, isUser ? styles.userText : styles.botText]}>
          {item.text}
        </Text>
        <Text style={[styles.timeText, isUser ? styles.userTime : styles.botTime]}>
          {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    );
  };

  const renderHeaderButton = (iconName, onPress, condition = true, color = "#4A90E2") => (
    <TouchableOpacity
      style={styles.headerButton}
      onPress={onPress}
      disabled={!isAuthenticated || !condition}
    >
      <Icon 
        name={iconName} 
        size={22} 
        color={isAuthenticated && condition ? color : "#BDC3C7"} 
      />
    </TouchableOpacity>
  );

  const renderModal = (type, title, children) => (
    <Modal
      visible={modals[type]}
      transparent
      animationType="fade"
      onRequestClose={() => closeModal(type)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>{title}</Text>
          {children}
        </View>
      </View>
    </Modal>
  );

  const renderButton = (text, onPress, style = styles.primaryButton, textStyle = styles.primaryButtonText, disabled = false) => (
    <TouchableOpacity
      style={[style, disabled && styles.disabledButton]}
      onPress={onPress}
      disabled={disabled}
    >
      {isLoading && (style === styles.primaryButton) ? (
        <ActivityIndicator size="small" color="#fff" />
      ) : (
        <Text style={textStyle}>{text}</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={90}
    >
      {/* Enhanced Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>KulturaBot</Text>
          <Text style={styles.headerSubtitle}>{chatType}</Text>
        </View>
        <View style={styles.headerButtons}>
          {chatType === 'quizReview' && renderHeaderButton('quiz', () => openModal('quiz'))}
          {chatType === 'artExplanation' && renderHeaderButton('info', () => openModal('context'))}
          {renderHeaderButton('clear', handleClearHistory, messages.length > 0, "#E74C3C")}
        </View>
      </View>

      {/* Messages List */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={item => item._id}
        onContentSizeChange={scrollToEnd}
        onLayout={scrollToEnd}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
      />

      {/* Image Preview */}
      {selectedImage && (
        <View style={styles.imagePreview}>
          <Image source={{ uri: selectedImage.uri }} style={styles.previewImage} />
          <TouchableOpacity style={styles.removeButton} onPress={() => setSelectedImage(null)}>
            <Icon name="close" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      )}

      {/* Enhanced Input Area */}
      <View style={styles.inputContainer}>
        <TouchableOpacity
          style={styles.imageButton}
          onPress={() => openModal('imagePicker')}
          disabled={!isAuthenticated || isLoading}
        >
          <Icon name="add-a-photo" size={24} color={isAuthenticated ? "#4A90E2" : "#BDC3C7"} />
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          value={inputMessage}
          onChangeText={setInputMessage}
          placeholder={isAuthenticated ? "Type your message..." : "Please login to chat"}
          placeholderTextColor="#95A5A6"
          multiline
          editable={isAuthenticated && !isLoading}
          onSubmitEditing={handleSendMessage}
        />
        
        <TouchableOpacity
          style={[styles.sendButton, (!isAuthenticated || isLoading) && styles.disabledButton]}
          onPress={handleSendMessage}
          disabled={!isAuthenticated || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Icon name="send" size={20} color="#fff" />
          )}
        </TouchableOpacity>
      </View>

      {/* Image Picker Modal */}
      {renderModal('imagePicker', 'Choose Image Source',
        <>
          <TouchableOpacity style={styles.modalOption} onPress={() => handleImageSelection('camera')}>
            <Icon name="camera-alt" size={24} color="#4A90E2" />
            <Text style={styles.modalOptionText}>Take Photo</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.modalOption} onPress={() => handleImageSelection('library')}>
            <Icon name="photo-library" size={24} color="#4A90E2" />
            <Text style={styles.modalOptionText}>Choose from Gallery</Text>
          </TouchableOpacity>
          
          {renderButton('Cancel', () => closeModal('imagePicker'), styles.cancelButton, styles.cancelButtonText)}
        </>
      )}

      {/* Quiz Modal */}
      {renderModal('quiz', 'Generate Quiz Questions',
        <>
          <TextInput
            style={styles.modalInput}
            placeholder="Enter topic (e.g., Renaissance Art)"
            value={formData.quiz.topic}
            onChangeText={(text) => updateFormData('quiz', 'topic', text)}
          />
          
          <Text style={styles.modalLabel}>Difficulty Level</Text>
          <View style={styles.optionRow}>
            {['easy', 'medium', 'hard'].map(level => (
              <TouchableOpacity
                key={level}
                style={[styles.optionButton, formData.quiz.difficulty === level && styles.selectedOption]}
                onPress={() => updateFormData('quiz', 'difficulty', level)}
              >
                <Text style={[
                  styles.optionText,
                  formData.quiz.difficulty === level && styles.selectedOptionText
                ]}>
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <Text style={styles.modalLabel}>Number of Questions</Text>
          <View style={styles.optionRow}>
            {[3, 5, 10].map(count => (
              <TouchableOpacity
                key={count}
                style={[styles.optionButton, formData.quiz.count === count && styles.selectedOption]}
                onPress={() => updateFormData('quiz', 'count', count)}
              >
                <Text style={[
                  styles.optionText,
                  formData.quiz.count === count && styles.selectedOptionText
                ]}>
                  {count}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <View style={styles.modalButtonRow}>
            {renderButton('Cancel', () => closeModal('quiz'), styles.cancelButton, styles.cancelButtonText)}
            {renderButton('Generate Quiz', () => handleSpecialAction('quiz'), styles.primaryButton, styles.primaryButtonText, isLoading)}
          </View>
        </>
      )}

      {/* Context Modal */}
      {renderModal('context', 'Get Cultural Context',
        <>
          <TextInput
            style={styles.modalInput}
            placeholder="Artwork name (required)"
            value={formData.context.artworkName}
            onChangeText={(text) => updateFormData('context', 'artworkName', text)}
          />
          
          <TextInput
            style={styles.modalInput}
            placeholder="Artist name (optional)"
            value={formData.context.artist}
            onChangeText={(text) => updateFormData('context', 'artist', text)}
          />
          
          <View style={styles.modalButtonRow}>
            {renderButton('Cancel', () => closeModal('context'), styles.cancelButton, styles.cancelButtonText)}
            {renderButton('Get Context', () => handleSpecialAction('context'), styles.primaryButton, styles.primaryButtonText, isLoading)}
          </View>
        </>
      )}

      {/* Auth Warning */}
      {!isAuthenticated && (
        <View style={styles.authWarning}>
          <Icon name="lock" size={16} color="#fff" />
          <Text style={styles.authWarningText}>Please login to use the chat</Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2C3E50',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#7F8C8D',
    marginTop: 2,
    textTransform: 'capitalize',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    marginLeft: 16,
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
  },
  messagesList: {
    padding: 16,
    paddingBottom: 80,
  },
  messageContainer: {
    maxWidth: '85%',
    padding: 14,
    borderRadius: 18,
    marginVertical: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#4A90E2',
    borderBottomRightRadius: 4,
  },
  botMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userText: {
    color: '#fff',
  },
  botText: {
    color: '#2C3E50',
  },
  timeText: {
    fontSize: 10,
    marginTop: 6,
    alignSelf: 'flex-end',
  },
  userTime: {
    color: 'rgba(255,255,255,0.8)',
  },
  botTime: {
    color: '#95A5A6',
  },
  messageImage: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginBottom: 8,
  },
  imagePreview: {
    position: 'relative',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  previewImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(231, 76, 60, 0.9)',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
    alignItems: 'flex-end',
  },
  imageButton: {
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F8F9FA',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#DEE2E6',
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 12,
    maxHeight: 120,
    backgroundColor: '#F8F9FA',
    fontSize: 16,
    color: '#2C3E50',
  },
  sendButton: {
    marginLeft: 12,
    backgroundColor: '#4A90E2',
    borderRadius: 24,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4A90E2',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  disabledButton: {
    backgroundColor: '#BDC3C7',
    shadowOpacity: 0,
    elevation: 0,
  },
  authWarning: {
    position: 'absolute',
    bottom: 80,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(231, 76, 60, 0.95)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  authWarningText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: width - 32,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
    color: '#2C3E50',
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginVertical: 4,
    backgroundColor: '#F8F9FA',
  },
  modalOptionText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#2C3E50',
    fontWeight: '500',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#DEE2E6',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: '#F8F9FA',
    color: '#2C3E50',
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    marginTop: 8,
    color: '#2C3E50',
  },
  optionRow: {
    flexDirection: 'row',
    marginBottom: 20,
    justifyContent: 'space-between',
  },
  optionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DEE2E6',
    marginHorizontal: 4,
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  selectedOption: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  optionText: {
    fontSize: 14,
    color: '#2C3E50',
    fontWeight: '500',
  },
  selectedOptionText: {
    color: '#fff',
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#4A90E2',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginLeft: 8,
    shadowColor: '#4A90E2',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#DEE2E6',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginRight: 8,
  },
  cancelButtonText: {
    color: '#6C757D',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default ChatInterface;