import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const ChatTypeSelector = ({ activeType, onChangeType }) => {
  const chatTypes = [
    {
      key: 'artExplanation',
      title: 'Art Analysis',
      subtitle: 'Analyze Filipino artworks',
      icon: 'palette',
      color: '#FF6B6B'
    },
    {
      key: 'quizReview',
      title: 'Quiz Review',
      subtitle: 'Study and practice',
      icon: 'quiz',
      color: '#4ECDC4'
    },
    {
      key: 'trivia',
      title: 'Cultural Trivia',
      subtitle: 'Fun facts & stories',
      icon: 'lightbulb',
      color: '#45B7D1'
    }
  ];

  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        {chatTypes.map((type) => (
          <TouchableOpacity
            key={type.key}
            style={[
              styles.typeButton,
              activeType === type.key && styles.activeTypeButton,
              { borderColor: type.color }
            ]}
            onPress={() => onChangeType(type.key)}
          >
            <View style={[styles.iconContainer, { backgroundColor: type.color }]}>
              <Icon 
                name={type.icon} 
                size={24} 
                color="#fff" 
              />
            </View>
            <Text style={[
              styles.typeTitle,
              activeType === type.key && styles.activeTypeTitle
            ]}>
              {type.title}
            </Text>
            <Text style={[
              styles.typeSubtitle,
              activeType === type.key && styles.activeTypeSubtitle
            ]}>
              {type.subtitle}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
    paddingVertical: 12,
  },
  scrollContainer: {
    paddingHorizontal: 16,
  },
  typeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    backgroundColor: '#f8f9fa',
    minWidth: 120,
  },
  activeTypeButton: {
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  typeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
    marginBottom: 4,
  },
  activeTypeTitle: {
    color: '#333',
  },
  typeSubtitle: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  activeTypeSubtitle: {
    color: '#666',
  },
});

export default ChatTypeSelector;