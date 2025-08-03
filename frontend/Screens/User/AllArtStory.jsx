import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';

const artStories = [
  {
    id: 1,
    title: 'Spoliarium by Juan Luna',
    description: 'A massive masterpiece depicting fallen gladiators, symbolizing colonial oppression',
    year: '1884',
    icon: 'palette',
    screenName: 'SpoliariumStory' // Added screen name reference
  },
  {
    id: 2,
    title: 'The Basi Revolt',
    description: '14 paintings showing the 1807 Ilocos rebellion against Spanish wine monopoly',
    year: 'Early 1800s',
    icon: 'wine-glass-alt',
    screenName: 'BasiRevoltStory' 
  },
  {
    id: 3,
    title: 'Planting Rice by Fernando Amorsolo',
    description: 'Iconic rural scene showcasing Filipino agricultural life under golden sunlight',
    year: '1949',
    icon: 'sun',
    screenName: 'PlantingRiceStory'
  },
  {
    id: 4,
    title: 'The Blood Compact by Juan Luna',
    description: 'Depicts the 1565 peace treaty between Spanish explorers and Datu Sikatuna',
    year: '1886',
    icon: 'handshake',
    screenName: 'BloodCompactStory'
  }
];

const AllArtStory = ({ navigation }) => {
const handleCardPress = (story) => {
  if (story.screenName === 'SpoliariumStory') {
    navigation.navigate('SpoliariumStory');
  } else if (story.screenName === 'BasiRevoltStory') {
    navigation.navigate('BasiRevoltStory');
  } else if (story.screenName === 'PlantingRiceStory') {
    navigation.navigate('PlantingRiceStory');
} else if (story.screenName === 'BloodCompactStory') {
    navigation.navigate('BloodCompactStory');
  } else {
    navigation.navigate('ArtStoryDetail', { story }); // Default navigation
  }
};


  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Choose an Art Story</Text>
      
      {artStories.map((story) => (
        <TouchableOpacity 
          key={story.id}
          style={styles.card}
          onPress={() => handleCardPress(story)}
        >
          <View style={styles.cardContent}>
            <Icon name={story.icon} size={24} color="#6C5CE7" style={styles.icon} />
            <View style={styles.textContainer}>
              <Text style={styles.title}>{story.title}</Text>
              <Text style={styles.description}>{story.description}</Text>
              <Text style={styles.year}>{story.year}</Text>
            </View>
            <Icon name="chevron-right" size={16} color="#64748b" />
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};
const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f8fafc'
  },
  header: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 20,
    textAlign: 'center'
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  icon: {
    marginRight: 16
  },
  textContainer: {
    flex: 1
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4
  },
  description: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4
  },
  year: {
    fontSize: 12,
    color: '#94a3b8',
    fontStyle: 'italic'
  }
});

export default AllArtStory;