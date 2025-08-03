import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  StatusBar,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../Context/AuthContext';

const { width, height } = Dimensions.get('window');

const slides = [
  {
    key: '1',
    title: 'Welcome to KulturaQuest!',
    text: 'Discover Philippine art through fun, interactive games',
    icon: 'sparkles',
    gradientColors: ['#fef3c7', '#fed7aa'],
    accentColor: '#f59e0b',
  },
  {
    key: '2',
    title: 'Name the Painting',
    text: 'Identify famous Filipino artworks and test your knowledge',
    icon: 'brush',
    gradientColors: ['#dbeafe', '#e0e7ff'],
    accentColor: '#3b82f6',
  },
  {
    key: '3',
    title: 'Learn Their Stories',
    text: 'Understand the meaning behind masterpieces',
    icon: 'book',
    gradientColors: ['#f3e8ff', '#fce7f3'],
    accentColor: '#8b5cf6',
  },
];

const Onboarding = ({ navigation }) => {
  const { completeOnboarding } = useAuth();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Start bounce animation for icon
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -10,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Start floating animation for background elements
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Start pulse animation for decorative elements
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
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

  const animateSlideTransition = (callback) => {
    if (isAnimating) return;
    setIsAnimating(true);
    
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0.8,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      callback();
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setIsAnimating(false);
      });
    });
  };

  const nextSlide = () => {
    animateSlideTransition(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    });
  };

  const prevSlide = () => {
    animateSlideTransition(() => {
      setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    });
  };

  const handleComplete = () => {
    completeOnboarding();
  };

  const currentSlideData = slides[currentSlide];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Animated Background */}
      <LinearGradient
        colors={currentSlideData.gradientColors}
        style={styles.background}
      />

      {/* Floating Background Elements */}
      <Animated.View
        style={[
          styles.floatingElement1,
          {
            transform: [
              {
                translateY: floatAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -20],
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
                  outputRange: [0, 15],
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
                  outputRange: [0, -10],
                }),
              },
              { scale: pulseAnim },
            ],
          },
        ]}
      />

      {/* Main Content */}
      <View style={styles.content}>
        {/* Card Container */}
        <Animated.View
          style={[
            styles.card,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Icon with bounce animation */}
          <Animated.View
            style={[
              styles.iconContainer,
              {
                transform: [{ translateY: bounceAnim }],
              },
            ]}
          >
            <Ionicons
              name={currentSlideData.icon}
              size={64}
              color={currentSlideData.accentColor}
            />
          </Animated.View>

          {/* Title */}
          <Text style={[styles.title, { color: '#475569' }]}>
            {currentSlideData.title}
          </Text>

          {/* Description */}
          <Text style={[styles.text, { color: '#64748b' }]}>
            {currentSlideData.text}
          </Text>

          {/* Progress Dots */}
          <View style={styles.progressContainer}>
            {slides.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.progressDot,
                  {
                    backgroundColor: index === currentSlide 
                      ? currentSlideData.accentColor 
                      : '#94a3b8',
                    transform: [{ scale: index === currentSlide ? 1.2 : 1 }],
                  },
                ]}
              />
            ))}
          </View>

          {/* Navigation */}
          <View style={styles.navigationContainer}>
            {/* Previous Button */}
            <TouchableOpacity
              onPress={prevSlide}
              disabled={currentSlide === 0}
              style={[
                styles.navButton,
                {
                  backgroundColor: currentSlide === 0 ? '#f1f5f9' : '#e2e8f0',
                  opacity: currentSlide === 0 ? 0.5 : 1,
                },
              ]}
              activeOpacity={0.8}
            >
              <Ionicons
                name="chevron-back"
                size={20}
                color="#475569"
              />
            </TouchableOpacity>

            {/* Center Content */}
            <View style={styles.centerContent}>
              {currentSlide === slides.length - 1 ? (
                <TouchableOpacity
                  onPress={handleComplete}
                  style={[
                    styles.getStartedButton,
                    { backgroundColor: '#475569' },
                  ]}
                  activeOpacity={0.9}
                >
                  <Text style={styles.getStartedText}>Get Started</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.slideCounter}>
                  {currentSlide + 1} of {slides.length}
                </Text>
              )}
            </View>

            {/* Next Button */}
            <TouchableOpacity
              onPress={nextSlide}
              disabled={currentSlide === slides.length - 1}
              style={[
                styles.navButton,
                {
                  backgroundColor: currentSlide === slides.length - 1 
                    ? '#f1f5f9' 
                    : currentSlideData.accentColor,
                  opacity: currentSlide === slides.length - 1 ? 0.5 : 1,
                },
              ]}
              activeOpacity={0.8}
            >
              <Ionicons
                name="chevron-forward"
                size={20}
                color={currentSlide === slides.length - 1 ? '#475569' : 'white'}
              />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Skip Button */}
        <TouchableOpacity
          onPress={handleComplete}
          style={styles.skipButton}
          activeOpacity={0.7}
        >
          <Text style={styles.skipText}>Skip for now</Text>
        </TouchableOpacity>
      </View>
    </View>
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
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  floatingElement2: {
    position: 'absolute',
    bottom: height * 0.2,
    right: width * 0.1,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  floatingElement3: {
    position: 'absolute',
    top: height * 0.5,
    left: width * 0.2,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 44 : StatusBar.currentHeight,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 24,
    padding: 32,
    width: width - 48,
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
  },
  iconContainer: {
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 28,
  },
  text: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 32,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  navigationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  navButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  getStartedButton: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  getStartedText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  slideCounter: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '500',
  },
  skipButton: {
    marginTop: 24,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  skipText: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '500',
  },
});

export default Onboarding;