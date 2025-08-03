// screens/stories/PlantingRiceStory.js
import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Dimensions
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';

// Reusing existing images with new context and filters
import spoliarium_studio from '../../assets/images/spoliarium_studio.jpeg'; // Will be "artist_studio"
import luna_sketching from '../../assets/images/luna_sketching.jpeg'; // Will be "amorsolo_sketching"
import ancient_library from '../../assets/images/ancient_library.jpeg'; // Will be "rural_research"
import gladiator_face from '../../assets/images/gladiator_face.jpeg'; // Will be "farmer_portrait"
import filipino_community from '../../assets/images/filipino_community.jpeg'; // Will be "village_gathering"
import manila_welcome from '../../assets/images/manila_welcome.jpeg'; // Will be "countryside_vista"
import spoliarium_museum from '../../assets/images/spoliarium_museum.jpeg'; // Will be "gallery_exhibition"
import defaultImage from '../../assets/images/default.jpeg';

const { width } = Dimensions.get('window');

// Image mapping with new context
const imageMap = {
  artist_studio: spoliarium_studio,
  amorsolo_sketching: luna_sketching,
  rural_research: ancient_library,
  farmer_portrait: gladiator_face,
  village_gathering: filipino_community,
  countryside_vista: manila_welcome,
  gallery_exhibition: spoliarium_museum
};

// Safe image getter with sepia filter simulation
const getImageSource = (imageName) => {
  try {
    return imageMap[imageName] || defaultImage;
  } catch (error) {
    console.warn(`Image not found: ${imageName}`);
    return defaultImage;
  }
};

// Condensed Story data focusing on key moments
const storyData = {
  start: {
    id: 'start',
    title: 'Golden Fields of Memory',
    subtitle: 'Fernando Amorsolo\'s Studio, 1920s',
    image: 'artist_studio',
    filter: 'warm',
    text: "You are Fernando Amorsolo, the master of Philippine light. Your studio overlooks the bustling streets of Manila, but your heart yearns for the peaceful rice fields of your childhood. A commission arrives - paint the essence of Filipino rural life.",
    choices: [
      {
        text: "Sketch from childhood memories immediately",
        next: 'memory_sketch',
        type: 'nostalgic'
      },
      {
        text: "Travel to the countryside for authentic scenes",
        next: 'countryside_journey',
        type: 'authentic'
      },
      {
        text: "Study agricultural techniques first",
        next: 'research_farming',
        type: 'methodical'
      }
    ]
  },
  
  memory_sketch: {
    id: 'memory_sketch',
    title: 'Memories in Golden Light',
    subtitle: 'Drawing from the Heart',
    image: 'amorsolo_sketching',
    filter: 'sepia',
    text: "Your brush captures the warm glow of childhood summers. You remember your lola's stories of planting season, the rhythm of farmers bent over emerald fields, the way sunlight danced on water between rice stalks.",
    choices: [
      {
        text: "Focus on the backbreaking labor of farming",
        next: 'labor_reality',
        type: 'realistic'
      },
      {
        text: "Emphasize the harmony between people and nature",
        next: 'harmonious_scene',
        type: 'idealistic'
      }
    ]
  },

  countryside_journey: {
    id: 'countryside_journey',
    title: 'Return to the Fields',
    subtitle: 'Seeking Authentic Truth',
    image: 'countryside_vista',
    filter: 'bright',
    text: "The train carries you away from Manila's smoke to provinces where time moves with the seasons. Here, families still plant rice as their ancestors did, their movements a dance passed down through generations.",
    choices: [
      {
        text: "Join the farmers to understand their work",
        next: 'working_alongside',
        type: 'immersive'
      },
      {
        text: "Observe and sketch from a respectful distance",
        next: 'observer_artist',
        type: 'documentary'
      }
    ]
  },

  research_farming: {
    id: 'research_farming',
    title: 'The Science of Sustenance',
    subtitle: 'Understanding the Process',
    image: 'rural_research',
    filter: 'cool',
    text: "Books and agricultural guides teach you the technical aspects - transplanting timing, water management, harvest cycles. But you realize that rice farming is more than technique; it's the heartbeat of Filipino culture.",
    choices: [
      {
        text: "Focus on the technical accuracy of farming",
        next: 'technical_approach',
        type: 'precise'
      },
      {
        text: "Blend technique with cultural significance",
        next: 'cultural_blend',
        type: 'balanced'
      }
    ]
  },

  working_alongside: {
    id: 'working_alongside',
    title: 'Hands in the Mud',
    subtitle: 'Learning Through Labor',
    image: 'village_gathering',
    filter: 'earthy',
    text: "Your city hands blister as you plant alongside weathered farmers. They laugh at your clumsy technique but welcome you warmly. Through shared work, you understand that rice planting is community, survival, and hope combined.",
    choices: [
      {
        text: "Paint the dignity found in hard work",
        next: 'dignified_labor',
        type: 'respectful'
      },
      {
        text: "Capture the joy within the struggle",
        next: 'joyful_hardship',
        type: 'uplifting'
      }
    ]
  },

  observer_artist: {
    id: 'observer_artist',
    title: 'The Watching Eye',
    subtitle: 'Artist as Witness',
    image: 'farmer_portrait',
    filter: 'portrait',
    text: "From the field's edge, you sketch quickly - a bent back catching light, calloused hands gentle with green shoots, faces concentrated yet peaceful. You're documenting a way of life that connects Filipinos to their land.",
    choices: [
      {
        text: "Focus on individual faces and expressions",
        next: 'human_focus',
        type: 'personal'
      },
      {
        text: "Capture the broader landscape and community",
        next: 'landscape_community',
        type: 'panoramic'
      }
    ]
  },

  labor_reality: {
    id: 'labor_reality',
    title: 'The Weight of Work',
    subtitle: 'Honest Struggle',
    image: 'farmer_portrait',
    filter: 'dramatic',
    text: "Your painting shows the reality - aching backs, mud-stained clothes, the physical cost of feeding a nation. Yet in the farmers' faces, you paint determination and pride that transforms hardship into nobility.",
    choices: [
      {
        text: "Balance struggle with hope and resilience",
        next: 'final_masterpiece',
        type: 'balanced'
      }
    ]
  },

  harmonious_scene: {
    id: 'harmonious_scene',
    title: 'Paradise in the Paddies',
    subtitle: 'Idealized Beauty',
    image: 'countryside_vista',
    filter: 'golden',
    text: "Your canvas glows with golden light. Farmers work in peaceful rhythm, children play nearby, and the scene radiates the timeless beauty of rural Philippines. Critics will call it idealized, but you're painting the soul of your people.",
    choices: [
      {
        text: "Add subtle hints of life's challenges",
        next: 'final_masterpiece',
        type: 'nuanced'
      }
    ]
  },

  technical_approach: {
    id: 'technical_approach',
    title: 'Precision in Paint',
    subtitle: 'Agricultural Accuracy',
    image: 'amorsolo_sketching',
    filter: 'precise',
    text: "Every detail is correct - the proper spacing of rice shoots, accurate water levels, authentic tools. Your painting becomes an educational document as much as art, preserving traditional knowledge.",
    choices: [
      {
        text: "Combine accuracy with artistic beauty",
        next: 'final_masterpiece',
        type: 'scientific'
      }
    ]
  },

  cultural_blend: {
    id: 'cultural_blend',
    title: 'Technique Meets Tradition',
    subtitle: 'The Complete Picture',
    image: 'village_gathering',
    filter: 'warm',
    text: "Your painting shows both the how and why of rice farming. Technical accuracy serves a deeper purpose - honoring the knowledge passed down through generations of Filipino farmers.",
    choices: [
      {
        text: "Create your definitive rice planting masterpiece",
        next: 'final_masterpiece',
        type: 'comprehensive'
      }
    ]
  },

  dignified_labor: {
    id: 'dignified_labor',
    title: 'Noble Hands',
    subtitle: 'Dignity in Work',
    image: 'farmer_portrait',
    filter: 'respectful',
    text: "Your brushwork elevates agricultural labor to high art. Each farmer becomes a hero, their work sacred, their connection to the land profound. You're not just painting rice planting - you're celebrating Filipino resilience.",
    choices: [
      {
        text: "Complete your tribute to Filipino farmers",
        next: 'final_masterpiece',
        type: 'tribute'
      }
    ]
  },

  joyful_hardship: {
    id: 'joyful_hardship',
    title: 'Light in Labor',
    subtitle: 'Finding Joy in Toil',
    image: 'village_gathering',
    filter: 'bright',
    text: "Despite the hard work, your painting captures laughter, community songs during planting, children learning at their parents' sides. You show that even difficult work can be joyful when shared.",
    choices: [
      {
        text: "Paint the complete story of rice planting",
        next: 'final_masterpiece',
        type: 'joyful'
      }
    ]
  },

  human_focus: {
    id: 'human_focus',
    title: 'Faces of the Fields',
    subtitle: 'Individual Stories',
    image: 'farmer_portrait',
    filter: 'intimate',
    text: "Each face tells a story - the young farmer learning from his father, the grandmother supervising from the shade, children carrying water. Your painting becomes a gallery of Filipino rural life.",
    choices: [
      {
        text: "Weave all these stories into one masterpiece",
        next: 'final_masterpiece',
        type: 'narrative'
      }
    ]
  },

  landscape_community: {
    id: 'landscape_community',
    title: 'The Bigger Picture',
    subtitle: 'Community and Land',
    image: 'countryside_vista',
    filter: 'panoramic',
    text: "Your wide canvas shows the entire ecosystem - terraced fields climbing hillsides, carabao in wallows, families working together. It's not just rice planting; it's Filipino civilization.",
    choices: [
      {
        text: "Create your vision of Filipino agricultural life",
        next: 'final_masterpiece',
        type: 'epic'
      }
    ]
  },

  final_masterpiece: {
    id: 'final_masterpiece',
    title: 'Planting Rice Completed',
    subtitle: 'A Vision Realized',
    image: 'gallery_exhibition',
    filter: 'golden',
    text: "Your masterpiece 'Planting Rice' is complete. Bathed in your signature golden light, it captures not just an agricultural activity but the essence of Filipino identity - patient, hardworking, connected to the land, and beautiful in its simplicity.\n\nThe painting will become an icon, reproduced in textbooks and treasured in galleries, reminding future generations of their roots in the rich soil of the Philippines.",
    choices: [
      {
        text: "See your artistic journey results",
        next: 'story_results',
        type: 'completion'
      }
    ]
  },

  story_results: {
    id: 'story_results',
    title: 'Your Artistic Vision',
    subtitle: 'The Path You Painted',
    image: 'gallery_exhibition',
    filter: 'classic',
    text: "Your choices shaped how you approached this iconic painting. Each decision reflected different aspects of artistic creation - from nostalgic memory to authentic research, from idealistic beauty to realistic struggle.",
    choices: [
      {
        text: "Paint another masterpiece",
        next: 'restart',
        type: 'replay'
      }
    ]
  }
};

const PlantingRiceStory = ({ navigation }) => {
  const [currentScene, setCurrentScene] = useState('start');
  const [storyPath, setStoryPath] = useState(['start']);
  const [playerChoices, setPlayerChoices] = useState([]);
  const [currentImage, setCurrentImage] = useState(getImageSource('artist_studio'));

  const scene = storyData[currentScene];

  const makeChoice = (choice) => {
    const newChoices = [...playerChoices, {
      sceneId: currentScene,
      choice: choice.text,
      type: choice.type
    }];
    
    setPlayerChoices(newChoices);
    
    if (choice.next === 'restart') {
      setCurrentScene('start');
      setStoryPath(['start']);
      setPlayerChoices([]);
      setCurrentImage(getImageSource('artist_studio'));
    } else if (choice.next && storyData[choice.next]) {
      setCurrentScene(choice.next);
      setStoryPath([...storyPath, choice.next]);
      setCurrentImage(getImageSource(storyData[choice.next].image));
    }
  };

  const goBack = () => {
    if (storyPath.length > 1) {
      const newPath = storyPath.slice(0, -1);
      const prevScene = newPath[newPath.length - 1];
      const newChoices = playerChoices.slice(0, -1);
      
      setStoryPath(newPath);
      setPlayerChoices(newChoices);
      setCurrentScene(prevScene);
      setCurrentImage(getImageSource(storyData[prevScene].image));
    }
  };

  const getChoiceStyle = (choiceType) => {
    const baseStyle = styles.choice;
    switch (choiceType) {
      case 'nostalgic':
      case 'idealistic':
      case 'joyful':
        return [baseStyle, styles.warmChoice];
      case 'authentic':
      case 'realistic':
      case 'documentary':
        return [baseStyle, styles.earthChoice];
      case 'methodical':
      case 'precise':
      case 'scientific':
        return [baseStyle, styles.coolChoice];
      case 'completion':
        return [baseStyle, styles.completionChoice];
      default:
        return baseStyle;
    }
  };

  const getImageFilter = (filter) => {
    switch (filter) {
      case 'warm':
        return { tintColor: 'rgba(255, 204, 102, 0.1)' };
      case 'sepia':
        return { tintColor: 'rgba(181, 155, 124, 0.15)' };
      case 'bright':
        return { tintColor: 'rgba(255, 255, 255, 0.05)' };
      case 'cool':
        return { tintColor: 'rgba(102, 153, 255, 0.1)' };
      case 'earthy':
        return { tintColor: 'rgba(139, 89, 42, 0.1)' };
      case 'golden':
        return { tintColor: 'rgba(255, 215, 0, 0.15)' };
      case 'dramatic':
        return { tintColor: 'rgba(0, 0, 0, 0.1)' };
      default:
        return {};
    }
  };

  const renderResults = () => {
    if (currentScene !== 'story_results') return null;

    const choiceTypes = playerChoices.map(c => c.type);
    const typeCount = choiceTypes.reduce((acc, type) => {
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});

    const dominantType = Object.keys(typeCount).reduce((a, b) => 
      typeCount[a] > typeCount[b] ? a : b
    );

    const getArtisticStyle = (type) => {
      switch (type) {
        case 'nostalgic':
        case 'idealistic':
        case 'joyful':
          return "The Romantic Realist - Your painting glows with warmth and captures the idealized beauty of rural life.";
        case 'authentic':
        case 'realistic':
        case 'documentary':
          return "The Social Documentarian - Your work honestly portrays the reality of Filipino agricultural life.";
        case 'methodical':
        case 'precise':
        case 'scientific':
          return "The Academic Artist - Your painting combines artistic beauty with educational accuracy.";
        case 'immersive':
        case 'respectful':
        case 'tribute':
          return "The People's Artist - Your work celebrates and honors the dignity of Filipino farmers.";
        default:
          return "The Balanced Master - Your painting captures multiple dimensions of Filipino rural life.";
      }
    };

    return (
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsTitle}>Your Artistic Style:</Text>
        <Text style={styles.styleResult}>{getArtisticStyle(dominantType)}</Text>
        
        <Text style={styles.resultsSubtitle}>Your Vision Summary:</Text>
        <Text style={styles.visionSummary}>
          Your version of "Planting Rice" reflects a {dominantType} approach to depicting Filipino agricultural life. 
          You made {playerChoices.length} key artistic decisions that shaped your masterpiece.
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={20} color="#8B4513" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Planting Rice</Text>
        <TouchableOpacity 
          style={[styles.backButton, { opacity: storyPath.length > 1 ? 1 : 0.3 }]}
          onPress={goBack}
          disabled={storyPath.length <= 1}
        >
          <Icon name="undo" size={20} color="#8B4513" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.imageContainer}>
          <Image
            source={currentImage}
            style={styles.sceneImage}
            resizeMode="cover"
            onError={() => setCurrentImage(defaultImage)}
          />
          <View style={[styles.imageFilter, getImageFilter(scene.filter)]} />
        </View>

        <View style={styles.storyContainer}>
          <Text style={styles.sceneTitle}>{scene.title}</Text>
          <Text style={styles.sceneSubtitle}>{scene.subtitle}</Text>
          <Text style={styles.storyText}>{scene.text}</Text>
          
          {renderResults()}
        </View>

        <View style={styles.choicesContainer}>
          {scene.choices.map((choice, index) => (
            <TouchableOpacity
              key={index}
              style={getChoiceStyle(choice.type)}
              onPress={() => makeChoice(choice)}
            >
              <Text style={styles.choiceText}>{choice.text}</Text>
              <View style={styles.choiceTypeContainer}>
                <Text style={styles.choiceType}>{choice.type}</Text>
                <Icon name="chevron-right" size={14} color="#8B4513" />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>
            Scene {storyPath.length} • {playerChoices.length} artistic decisions made
          </Text>
          {playerChoices.length > 0 && (
            <Text style={styles.pathText}>
              Your style: {playerChoices.map(c => c.type).join(' → ')}
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8DC' // Cream background like old paper
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#F5DEB3', // Wheat color
    borderBottomWidth: 1,
    borderBottomColor: '#DEB887'
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#FAEBD7' // Antique white
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#8B4513' // Saddle brown
  },
  content: {
    padding: 16
  },
  imageContainer: {
    marginBottom: 24,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'white',
    position: 'relative'
  },
  sceneImage: {
    width: '100%',
    height: 200,
    borderRadius: 12
  },
  imageFilter: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 12
  },
  storyContainer: {
    backgroundColor: '#FFFEF7', // Very light cream
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#F0E68C', // Khaki
    shadowColor: '#8B4513',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4
  },
  sceneTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#654321', // Dark brown
    marginBottom: 4
  },
  sceneSubtitle: {
    fontSize: 16,
    color: '#CD853F', // Peru color
    fontStyle: 'italic',
    marginBottom: 16
  },
  storyText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#5D4E37' // Dark olive brown
  },
  resultsContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#FFF8DC',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#DAA520' // Goldenrod
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#B8860B', // Dark goldenrod
    marginBottom: 8
  },
  styleResult: {
    fontSize: 16,
    color: '#8B4513',
    marginBottom: 12,
    fontWeight: '600'
  },
  resultsSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#B8860B',
    marginBottom: 8
  },
  visionSummary: {
    fontSize: 14,
    color: '#8B4513',
    marginBottom: 12
  },
  choicesContainer: {
    marginBottom: 24
  },
  choice: {
    backgroundColor: '#FFFEF7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#DEB887',
    borderWidth: 1,
    borderColor: '#F5DEB3',
    shadowColor: '#8B4513',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  warmChoice: {
    borderLeftColor: '#FF6347', // Tomato - warm colors
    backgroundColor: '#FFF5EE' // Seashell
  },
  earthChoice: {
    borderLeftColor: '#8B4513', // Saddle brown - earthy colors
    backgroundColor: '#F5F5DC' // Beige
  },
  coolChoice: {
    borderLeftColor: '#4682B4', // Steel blue - cool analytical
    backgroundColor: '#F0F8FF' // Alice Blue
  },
  completionChoice: {
    borderLeftColor: '#DAA520', // Goldenrod - completion
    backgroundColor: '#FFFACD' // Lemon chiffon
  },
  choiceText: {
    fontSize: 16,
    color: '#654321',
    marginBottom: 8,
    fontWeight: '500'
  },
  choiceTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  choiceType: {
    fontSize: 12,
    color: '#CD853F',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  progressContainer: {
    backgroundColor: '#FFFEF7',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F5DEB3'
  },
  progressText: {
    fontSize: 14,
    color: '#8B4513',
    fontWeight: '500'
  },
  pathText: {
    fontSize: 12,
    color: '#CD853F',
    marginTop: 4,
    textAlign: 'center'
  }
});

export default PlantingRiceStory;