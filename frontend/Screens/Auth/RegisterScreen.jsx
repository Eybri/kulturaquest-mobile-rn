import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Dimensions,
  StatusBar,
  Platform,
  Animated,
  KeyboardAvoidingView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import baseURL from '../../assets/common/baseurl';
import Toast from 'react-native-toast-message';

const { width, height } = Dimensions.get('window');

const Register = ({ navigation }) => {
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    confirm_password: '',
    birthday: new Date(),
    role: 'student'
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Focus states
  const [firstNameFocused, setFirstNameFocused] = useState(false);
  const [lastNameFocused, setLastNameFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [confirmPasswordFocused, setConfirmPasswordFocused] = useState(false);

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const buttonScaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Initial entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Floating animation for background elements
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 4000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 4000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Pulse animation for decorative elements
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const showToast = (type, text1, text2) => {
    Toast.show({
      type,
      text1,
      text2,
      position: 'bottom',
      visibilityTime: 3000,
    });
  };

  const animateButton = (callback) => {
    Animated.sequence([
      Animated.timing(buttonScaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonScaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(callback);
  };

  const handleChange = (field, value) => setForm({ ...form, [field]: value });

  const handleDateChange = (event, date) => {
    setShowDatePicker(false);
    if (date) handleChange('birthday', date);
  };

  const handleSubmit = async () => {
    if (!form.first_name || !form.last_name || !form.email || !form.password || !form.confirm_password) {
      showToast('error', 'Error', 'Please fill in all fields');
      return;
    }

    if (form.password !== form.confirm_password) {
      showToast('error', 'Error', 'Passwords do not match');
      return;
    }

    if (form.password.length < 6) {
      showToast('error', 'Error', 'Password must be at least 6 characters');
      return;
    }

    animateButton(() => {
      performRegistration();
    });
  };

  const performRegistration = async () => {
    setIsLoading(true);

    try {
      const userData = {
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        password: form.password,
        birthday: form.birthday.toISOString().split('T')[0],
        role: form.role
      };

      const response = await axios.post(`${baseURL}/register`, userData, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 15000
      });

      showToast('success', 'Registration Successful', 'Your account has been created! Please log in to continue.');
      
      setTimeout(() => {
        navigation.replace('Login');
      }, 1500);

      setForm({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        confirm_password: '',
        birthday: new Date(),
        role: 'student'
      });

    } catch (error) {
      let errorMessage = 'Registration failed. Please try again.';
      if (error.response) {
        if (error.response.data && error.response.data.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.status === 409) {
          errorMessage = 'Email already exists. Please use a different email.';
        }
      }
      showToast('error', 'Registration Failed', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor="#475569" />
      
      {/* Background with gradient */}
      <LinearGradient
        colors={['#475569', '#64748b', '#94a3b8']}
        style={styles.background}
      />

      {/* Floating background elements */}
      <Animated.View
        style={[
          styles.floatingElement1,
          {
            transform: [
              {
                translateY: floatAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -30],
                }),
              },
              {
                translateX: floatAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 20],
                }),
              },
              { scale: pulseAnim },
            ],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.floatingElement2,
          {
            transform: [
              {
                translateY: floatAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 25],
                }),
              },
              {
                translateX: floatAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -15],
                }),
              },
              { scale: pulseAnim },
            ],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.floatingElement3,
          {
            transform: [
              {
                translateY: floatAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -15],
                }),
              },
              { scale: pulseAnim },
            ],
          },
        ]}
      />

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Main Card */}
        <Animated.View
          style={[
            styles.card,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Ionicons name="person-add" size={40} color="#475569" />
            </View>
            <Text style={styles.title}>Join KulturaQuest</Text>
            <Text style={styles.subtitle}>Discover and share cultural treasures</Text>
          </View>

          {/* Name Row */}
          <View style={styles.row}>
            <View style={[styles.inputContainer, styles.half]}>
              <View style={styles.inputWrapper}>
                <Ionicons 
                  name="person" 
                  size={20} 
                  color={firstNameFocused ? '#475569' : '#94a3b8'} 
                  style={styles.inputIcon}
                />
                <TextInput
                  placeholder="First Name"
                  style={[
                    styles.input,
                    firstNameFocused && styles.inputFocused,
                  ]}
                  placeholderTextColor="#94a3b8"
                  value={form.first_name}
                  onChangeText={(t) => handleChange('first_name', t)}
                  onFocus={() => setFirstNameFocused(true)}
                  onBlur={() => setFirstNameFocused(false)}
                />
              </View>
            </View>

            <View style={[styles.inputContainer, styles.half]}>
              <View style={styles.inputWrapper}>
                <Ionicons 
                  name="person" 
                  size={20} 
                  color={lastNameFocused ? '#475569' : '#94a3b8'} 
                  style={styles.inputIcon}
                />
                <TextInput
                  placeholder="Last Name"
                  style={[
                    styles.input,
                    lastNameFocused && styles.inputFocused,
                  ]}
                  placeholderTextColor="#94a3b8"
                  value={form.last_name}
                  onChangeText={(t) => handleChange('last_name', t)}
                  onFocus={() => setLastNameFocused(true)}
                  onBlur={() => setLastNameFocused(false)}
                />
              </View>
            </View>
          </View>

          {/* Email Input */}
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Ionicons 
                name="mail" 
                size={20} 
                color={emailFocused ? '#475569' : '#94a3b8'} 
                style={styles.inputIcon}
              />
              <TextInput
                placeholder="Email"
                style={[
                  styles.input,
                  emailFocused && styles.inputFocused,
                ]}
                placeholderTextColor="#94a3b8"
                keyboardType="email-address"
                autoCapitalize="none"
                value={form.email}
                onChangeText={(t) => handleChange('email', t)}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
              />
            </View>
          </View>

          {/* Password Input */}
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Ionicons 
                name="lock-closed" 
                size={20} 
                color={passwordFocused ? '#475569' : '#94a3b8'} 
                style={styles.inputIcon}
              />
              <TextInput
                placeholder="Password"
                style={[
                  styles.input,
                  passwordFocused && styles.inputFocused,
                ]}
                placeholderTextColor="#94a3b8"
                secureTextEntry={!showPassword}
                value={form.password}
                onChangeText={(t) => handleChange('password', t)}
                onFocus={() => setPasswordFocused(true)}
                onBlur={() => setPasswordFocused(false)}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
                activeOpacity={0.7}
              >
                <Ionicons 
                  name={showPassword ? 'eye' : 'eye-off'} 
                  size={20} 
                  color="#94a3b8" 
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Confirm Password Input */}
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Ionicons 
                name="lock-closed" 
                size={20} 
                color={confirmPasswordFocused ? '#475569' : '#94a3b8'} 
                style={styles.inputIcon}
              />
              <TextInput
                placeholder="Confirm Password"
                style={[
                  styles.input,
                  confirmPasswordFocused && styles.inputFocused,
                ]}
                placeholderTextColor="#94a3b8"
                secureTextEntry={!showConfirmPassword}
                value={form.confirm_password}
                onChangeText={(t) => handleChange('confirm_password', t)}
                onFocus={() => setConfirmPasswordFocused(true)}
                onBlur={() => setConfirmPasswordFocused(false)}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                activeOpacity={0.7}
              >
                <Ionicons 
                  name={showConfirmPassword ? 'eye' : 'eye-off'} 
                  size={20} 
                  color="#94a3b8" 
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Birthday Picker */}
          <View style={styles.inputContainer}>
            <TouchableOpacity 
              style={styles.inputWrapper}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.7}
            >
              <Ionicons 
                name="calendar" 
                size={20} 
                color="#94a3b8" 
                style={styles.inputIcon}
              />
              <Text style={[styles.input, styles.dateText]}>
                {form.birthday ? form.birthday.toDateString() : 'Select Birthday'}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#94a3b8" />
            </TouchableOpacity>
          </View>

          {/* Register Button */}
          <Animated.View style={{ transform: [{ scale: buttonScaleAnim }] }}>
            <TouchableOpacity 
              style={[
                styles.button,
                isLoading && styles.buttonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#475569', '#64748b']}
                style={styles.buttonGradient}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text style={styles.buttonText}>Create Account</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Login Link */}
          <View style={styles.linksContainer}>
            <TouchableOpacity 
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.7}
            >
              <Text style={styles.link}>
                Already have an account? <Text style={styles.linkBold}>Log in</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Date Picker Modal */}
      {showDatePicker && (
        <DateTimePicker
          value={form.birthday}
          mode="date"
          display="default"
          onChange={handleDateChange}
          maximumDate={new Date()}
        />
      )}
      
      <Toast />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: height,
  },
  floatingElement1: {
    position: 'absolute',
    top: height * 0.1,
    left: width * 0.1,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  floatingElement2: {
    position: 'absolute',
    top: height * 0.3,
    right: width * 0.1,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  floatingElement3: {
    position: 'absolute',
    bottom: height * 0.2,
    left: width * 0.2,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 44 : StatusBar.currentHeight + 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 24,
    padding: 32,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 15,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(71, 85, 105, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#475569',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  half: {
    width: '48%',
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(248, 250, 252, 0.8)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 14,
    paddingVertical: 2,
    minHeight: 48,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#475569',
  },
  inputFocused: {
    borderColor: '#475569',
  },
  dateText: {
    color: '#475569',
  },
  eyeIcon: {
    padding: 6,
  },
  button: {
    borderRadius: 12,
    marginTop: 8,
    marginBottom: 20,
    shadowColor: '#475569',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  buttonGradient: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
  linksContainer: {
    alignItems: 'center',
  },
  link: {
    textAlign: 'center',
    color: '#64748b',
    fontSize: 14,
  },
  linkBold: {
    color: '#475569',
    fontWeight: '600',
  },
});

export default Register;