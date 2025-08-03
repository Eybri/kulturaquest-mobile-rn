// screens/stories/BloodCompactStory.js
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

// Reusing existing images with new historical context
import spoliarium_studio from '../../assets/images/spoliarium_studio.jpeg'; // Will be "luna_studio"
import luna_sketching from '../../assets/images/luna_sketching.jpeg'; // Will be "historical_research"
import ancient_library from '../../assets/images/ancient_library.jpeg'; // Will be "spanish_archives"
import morgue_study from '../../assets/images/morgue_study.jpeg'; // Will be "treaty_documents"
import gladiator_face from '../../assets/images/gladiator_face.jpeg'; // Will be "sikatuna_portrait"
import philippines_map from '../../assets/images/philippines_map.jpeg'; // Will be "bohol_shores"
import filipino_gladiator from '../../assets/images/filipino_gladiator.jpeg'; // Will be "legaspi_portrait"
import filipino_community from '../../assets/images/filipino_community.jpeg'; // Will be "cultural_meeting"
import salon_exhibition from '../../assets/images/salon_exhibition.jpeg'; // Will be "ceremony_scene"
import spoliarium_museum from '../../assets/images/spoliarium_museum.jpeg'; // Will be "museum_display"
import defaultImage from '../../assets/images/default.jpeg';

const { width } = Dimensions.get('window');

// Image mapping with historical context
const imageMap = {
  luna_studio: spoliarium_studio,
  historical_research: luna_sketching,
  spanish_archives: ancient_library,
  treaty_documents: morgue_study,
  sikatuna_portrait: gladiator_face,
  bohol_shores: philippines_map,
  legaspi_portrait: filipino_gladiator,
  cultural_meeting: filipino_community,
  ceremony_scene: salon_exhibition,
  museum_display: spoliarium_museum
};

// Safe image getter
const getImageSource = (imageName) => {
  try {
    return imageMap[imageName] || defaultImage;
  } catch (error) {
    console.warn(`Image not found: ${imageName}`);
    return defaultImage;
  }
};

// Condensed story focusing on the historical moment
const storyData = {
  start: {
    id: 'start',
    title: 'The Treaty of Brotherhood',
    subtitle: 'Juan Luna\'s Studio, Madrid 1886',
    image: 'luna_studio',
    filter: 'historical',
    text: "You are Juan Luna, fresh from your Spoliarium triumph. The Spanish government commissions you to paint a 'peaceful' moment from colonial history - the 1565 Blood Compact between Spanish explorer Miguel López de Legazpi and Datu Sikatuna of Bohol. But you see deeper meanings in this first treaty.",
    choices: [
      {
        text: "Research the Spanish version of events first",
        next: 'spanish_perspective',
        type: 'colonial'
      },
      {
        text: "Seek Filipino oral traditions about the treaty",
        next: 'filipino_perspective',
        type: 'indigenous'
      },
      {
        text: "Study the diplomatic customs of both cultures",
        next: 'cultural_study',
        type: 'balanced'
      }
    ]
  },
  
  spanish_perspective: {
    id: 'spanish_perspective',
    title: 'Colonial Archives',
    subtitle: 'The Conqueror\'s Tale',
    image: 'spanish_archives',
    filter: 'formal',
    text: "Spanish chronicles describe a civilized ceremony - Europeans bringing Christianity and civilization to grateful natives. But between the lines, you read of military threats, superior weapons, and calculated diplomacy designed to secure Spanish dominance.",
    choices: [
      {
        text: "Paint the official Spanish narrative",
        next: 'diplomatic_scene',
        type: 'compliant'
      },
      {
        text: "Subtly question the power dynamics",
        next: 'hidden_tension',
        type: 'subversive'
      }
    ]
  },

  filipino_perspective: {
    id: 'filipino_perspective',
    title: 'Stories from the Islands',
    subtitle: 'The Other Side of History',
    image: 'bohol_shores',
    filter: 'native',
    text: "Through Filipino scholars and old tales, you learn that Sikatuna was a shrewd leader who knew the Spanish had superior weapons. The blood compact was survival strategy - appearing to submit while protecting his people's autonomy. This was not submission, but diplomatic genius.",
    choices: [
      {
        text: "Show Sikatuna as an equal negotiator",
        next: 'equal_dignity',
        type: 'respectful'
      },
      {
        text: "Emphasize the tragic necessity of the moment",
        next: 'tragic_necessity',
        type: 'melancholic'
      }
    ]
  },

  cultural_study: {
    id: 'cultural_study',
    title: 'Two Worlds Meeting',
    subtitle: 'Understanding Both Sides',
    image: 'treaty_documents',
    filter: 'scholarly',
    text: "You study both Spanish diplomatic protocol and pre-colonial Filipino alliances. The blood compact was familiar to Filipinos - a traditional sandugo ceremony. But for Spanish, it was exotic theater that served their colonization goals. Two very different understandings of the same ritual.",
    choices: [
      {
        text: "Highlight the cultural misunderstanding",
        next: 'cultural_clash',
        type: 'analytical'
      },
      {
        text: "Focus on the shared human moment",
        next: 'human_connection',
        type: 'universal'
      }
    ]
  },

  diplomatic_scene: {
    id: 'diplomatic_scene',
    title: 'Civilized Theater',
    subtitle: 'The Official Version',
    image: 'ceremony_scene',
    filter: 'formal',
    text: "Your painting shows a dignified ceremony - Spanish explorers in fine armor meeting a noble but primitive chieftain. It's what your patrons expect, but you feel uncomfortable painting this sanitized version that erases the violence of conquest.",
    choices: [
      {
        text: "Add subtle details that hint at the truth",
        next: 'hidden_messages',
        type: 'coded'
      },
      {
        text: "Focus on making it artistically beautiful",
        next: 'artistic_beauty',
        type: 'aesthetic'
      }
    ]
  },

  hidden_tension: {
    id: 'hidden_tension',
    title: 'Reading Between Lines',
    subtitle: 'Subtle Resistance',
    image: 'cultural_meeting',
    filter: 'tense',
    text: "You paint the ceremony, but Spanish soldiers lurk in the background, weapons visible. Sikatuna's expression shows wisdom and wariness, not gratitude. The blood compact cup trembles slightly - is it reverence or fear?",
    choices: [
      {
        text: "Make the tension more obvious",
        next: 'obvious_critique',
        type: 'bold'
      },
      {
        text: "Keep the criticism subtle but clear",
        next: 'masterful_subversion',
        type: 'strategic'
      }
    ]
  },

  equal_dignity: {
    id: 'equal_dignity',
    title: 'Leaders as Equals',
    subtitle: 'Respect Across Cultures',
    image: 'sikatuna_portrait',
    filter: 'noble',
    text: "Your Sikatuna stands as tall as Legazpi, his bearing regal, his intelligence evident. This is no primitive chief meeting civilization - this is one leader recognizing another. The blood compact becomes a meeting of equals, not colonizer and colonized.",
    choices: [
      {
        text: "Emphasize the mutual respect in the moment",
        next: 'mutual_recognition',
        type: 'diplomatic'
      },
      {
        text: "Show the weight of historical consequence",
        next: 'fateful_moment',
        type: 'prophetic'
      }
    ]
  },

  tragic_necessity: {
    id: 'tragic_necessity',
    title: 'The Price of Survival',
    subtitle: 'A Leader\'s Burden',
    image: 'sikatuna_portrait',
    filter: 'melancholic',
    text: "Sikatuna's eyes carry the weight of impossible choices. Submit to these strangers or watch his people die from their superior weapons. The blood compact is painted not as friendship, but as a leader's sacrifice for his people's survival.",
    choices: [
      {
        text: "Paint the nobility found in impossible choices",
        next: 'noble_sacrifice',
        type: 'heroic'
      },
      {
        text: "Show the beginning of colonial tragedy",
        next: 'prophetic_sorrow',
        type: 'tragic'
      }
    ]
  },

  cultural_clash: {
    id: 'cultural_clash',
    title: 'Lost in Translation',
    subtitle: 'Two Ceremonies, One Moment',
    image: 'cultural_meeting',
    filter: 'complex',
    text: "Your painting captures the irony - Filipinos performing their traditional sandugo while Spanish see primitive submission. Neither side truly understands what the other means. It's a masterpiece of miscommunication that will shape centuries.",
    choices: [
      {
        text: "Emphasize the tragic misunderstanding",
        next: 'tragic_irony',
        type: 'ironic'
      },
      {
        text: "Focus on the hope for mutual understanding",
        next: 'hopeful_bridge',
        type: 'optimistic'
      }
    ]
  },

  human_connection: {
    id: 'human_connection',
    title: 'Beyond Politics',
    subtitle: 'The Universal Moment',
    image: 'ceremony_scene',
    filter: 'warm',
    text: "Strip away the politics and you see two men sharing blood, making promises they hope to keep. Your painting captures this human moment - before conquest, before resistance, just two leaders trying to avoid war for their people.",
    choices: [
      {
        text: "Celebrate this moment of peace",
        next: 'peaceful_ideal',
        type: 'idealistic'
      },
      {
        text: "Show how fragile such moments are",
        next: 'fragile_peace',
        type: 'realistic'
      }
    ]
  },

  hidden_messages: {
    id: 'hidden_messages',
    title: 'Coded Truth',
    subtitle: 'Art as Resistance',
    image: 'legaspi_portrait',
    filter: 'shadowed',
    text: "Spanish officials see a celebration of successful colonization. But Filipinos will notice Sikatuna's clenched fist behind his back, the worried faces of his counselors, the way Spanish soldiers grip their weapons. Your painting tells two different stories.",
    choices: [
      {
        text: "Perfect this double meaning",
        next: 'masterful_subversion',
        type: 'masterful'
      }
    ]
  },

  artistic_beauty: {
    id: 'artistic_beauty',
    title: 'Art Over Politics',
    subtitle: 'Beauty as Truth',
    image: 'ceremony_scene',
    filter: 'beautiful',
    text: "Perhaps truth lies not in politics but in perfect artistry. Your masterful technique, dramatic lighting, and composition create something beautiful regardless of historical interpretation. Art transcends the limitations of its subject matter.",
    choices: [
      {
        text: "Let artistic excellence speak for itself",
        next: 'transcendent_art',
        type: 'transcendent'
      }
    ]
  },

  masterful_subversion: {
    id: 'masterful_subversion',
    title: 'The Perfect Deception',
    subtitle: 'Hiding Truth in Plain Sight',
    image: 'museum_display',
    filter: 'masterful',
    text: "Your masterpiece hangs in Spanish institutions, praised as a celebration of colonial success. But every Filipino who sees it understands the real story - the dignity of their ancestors, the complexity of first contact, the beginning of a long struggle for independence. You have created a painting that serves two masters while remaining true to your vision.",
    choices: [
      {
        text: "See your artistic legacy",
        next: 'story_results',
        type: 'completion'
      }
    ]
  },

  // Direct paths to ending for other branches
  obvious_critique: {
    id: 'obvious_critique',
    title: 'Bold Statement',
    subtitle: 'Truth Without Disguise',
    image: 'cultural_meeting',
    filter: 'stark',
    text: "Your painting clearly shows Spanish aggression and Filipino resistance. It's honest but dangerous - Spanish patrons may reject it, but history will remember your courage to show the truth of colonial first contact.",
    choices: [
      {
        text: "Stand by your artistic integrity",
        next: 'story_results',
        type: 'completion'
      }
    ]
  },

  mutual_recognition: {
    id: 'mutual_recognition',
    title: 'Dignity Recognized',
    subtitle: 'Leaders Meeting as Equals',
    image: 'ceremony_scene',
    filter: 'respectful',
    text: "Your Blood Compact shows what might have been - two civilizations meeting with mutual respect rather than conquest. While history took a different path, your painting preserves the possibility of dignity in first contact.",
    choices: [
      {
        text: "Complete your vision of respectful encounter",
        next: 'story_results',
        type: 'completion'
      }
    ]
  },

  fateful_moment: {
    id: 'fateful_moment',
    title: 'The Turning Point',
    subtitle: 'When History Changed',
    image: 'bohol_shores',
    filter: 'momentous',
    text: "Your painting captures the exact moment when the Philippines' future was decided. Everything after - centuries of colonization, revolution, independence - begins with this handshake, this shared cup of blood. You've painted the birth of modern Philippine history.",
    choices: [
      {
        text: "Reflect on your historical masterpiece",
        next: 'story_results',
        type: 'completion'
      }
    ]
  },

  // Additional ending paths
  noble_sacrifice: {
    id: 'noble_sacrifice',
    title: 'A Leader\'s Choice',
    image: 'sikatuna_portrait',
    filter: 'heroic',
    text: "Your Sikatuna becomes a model for Filipino leadership - making impossible choices with dignity, protecting his people even at personal cost. The blood compact transforms from submission to sacrifice.",
    choices: [{ text: "Honor this vision of leadership", next: 'story_results', type: 'completion' }]
  },

  prophetic_sorrow: {
    id: 'prophetic_sorrow',
    image: 'bohol_shores',
    filter: 'sorrowful',
    text: "Your painting shows Sikatuna already knowing what this treaty will cost his descendants. It's a moment of prophecy - he sees centuries of struggle ahead but chooses to buy time for his people.",
    choices: [{ text: "Complete this tragic vision", next: 'story_results', type: 'completion' }]
  },

  story_results: {
    id: 'story_results',
    title: 'Your Historical Vision',
    subtitle: 'The Blood Compact Interpreted',
    image: 'museum_display',
    filter: 'legacy',
    text: "Your version of 'The Blood Compact' reflects your unique interpretation of this pivotal moment in Philippine history. Each choice shaped how you portrayed the first meeting between Spanish and Filipino civilizations - as conquest, diplomacy, tragedy, or hope.",
    choices: [
      {
        text: "Paint another historical moment",
        next: 'restart',
        type: 'replay'
      }
    ]
  }
};

const BloodCompactStory = ({ navigation }) => {
  const [currentScene, setCurrentScene] = useState('start');
  const [storyPath, setStoryPath] = useState(['start']);
  const [playerChoices, setPlayerChoices] = useState([]);
  const [currentImage, setCurrentImage] = useState(getImageSource('luna_studio'));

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
      setCurrentImage(getImageSource('luna_studio'));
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
      case 'colonial':
      case 'compliant':
      case 'formal':
        return [baseStyle, styles.colonialChoice];
      case 'indigenous':
      case 'respectful':
      case 'noble':
        return [baseStyle, styles.indigenousChoice];
      case 'balanced':
      case 'diplomatic':
      case 'analytical':
        return [baseStyle, styles.diplomaticChoice];
      case 'subversive':
      case 'bold':
      case 'strategic':
        return [baseStyle, styles.resistanceChoice];
      case 'completion':
        return [baseStyle, styles.completionChoice];
      default:
        return baseStyle;
    }
  };

  const getImageFilter = (filter) => {
    switch (filter) {
      case 'historical':
        return { tintColor: 'rgba(139, 69, 19, 0.1)' }; // Saddle brown
      case 'formal':
        return { tintColor: 'rgba(25, 25, 112, 0.1)' }; // Midnight blue
      case 'native':
        return { tintColor: 'rgba(160, 82, 45, 0.15)' }; // Sienna
      case 'scholarly':
        return { tintColor: 'rgba(105, 105, 105, 0.1)' }; // Dim gray
      case 'tense':
        return { tintColor: 'rgba(220, 20, 60, 0.1)' }; // Crimson
      case 'noble':
        return { tintColor: 'rgba(218, 165, 32, 0.1)' }; // Goldenrod
      case 'melancholic':
        return { tintColor: 'rgba(75, 0, 130, 0.1)' }; // Indigo
      case 'complex':
        return { tintColor: 'rgba(128, 128, 0, 0.1)' }; // Olive
      case 'warm':
        return { tintColor: 'rgba(255, 140, 0, 0.1)' }; // Dark orange
      case 'shadowed':
        return { tintColor: 'rgba(47, 79, 79, 0.15)' }; // Dark slate gray
      case 'beautiful':
        return { tintColor: 'rgba(255, 215, 0, 0.1)' }; // Gold
      case 'masterful':
        return { tintColor: 'rgba(72, 61, 139, 0.1)' }; // Dark slate blue
      case 'legacy':
        return { tintColor: 'rgba(184, 134, 11, 0.1)' }; // Dark goldenrod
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

    const getHistoricalPerspective = (type) => {
      switch (type) {
        case 'colonial':
        case 'compliant':
        case 'formal':
          return "The Official Historian - Your painting reflects the Spanish colonial perspective on first contact.";
        case 'indigenous':
        case 'respectful':
        case 'noble':
          return "The Indigenous Advocate - Your work honors Filipino dignity and perspective in this historical moment.";
        case 'subversive':
        case 'bold':
        case 'strategic':
          return "The Revolutionary Artist - You used art to subtly resist colonial narratives and reveal hidden truths.";
        case 'balanced':
        case 'diplomatic':
        case 'analytical':
          return "The Scholarly Interpreter - Your painting attempts to understand both Spanish and Filipino perspectives.";
        case 'tragic':
        case 'melancholic':
        case 'prophetic':
          return "The Tragic Historian - You emphasized the sorrowful consequences of this pivotal moment.";
        default:
          return "The Complex Chronicler - Your painting captures multiple dimensions of this historical encounter.";
      }
    };

    return (
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsTitle}>Your Historical Perspective:</Text>
        <Text style={styles.perspectiveResult}>{getHistoricalPerspective(dominantType)}</Text>
        
        <Text style={styles.resultsSubtitle}>Your Interpretation:</Text>
        <Text style={styles.interpretationSummary}>
          Your Blood Compact emphasizes {dominantType} elements in depicting this crucial moment when Spanish and Filipino civilizations first met. 
          You made {playerChoices.length} key interpretive decisions that shaped your historical narrative.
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
        <Text style={styles.headerTitle}>The Blood Compact</Text>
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
            Scene {storyPath.length} • {playerChoices.length} historical choices made
          </Text>
          {playerChoices.length > 0 && (
            <Text style={styles.pathText}>
              Your perspective: {playerChoices.map(c => c.type).join(' → ')}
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
    backgroundColor: '#F5F5DC' // Beige - parchment-like
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#DEB887', // Burlywood
    borderBottomWidth: 1,
    borderBottomColor: '#D2B48C'
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F5DEB3' // Wheat
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#654321' // Dark brown
  },
  content: {
    padding: 16
  },
  imageContainer: {
    marginBottom: 24,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'white',
    position: 'relative',
    borderWidth: 2,
    borderColor: '#CD853F' // Peru
  },
  sceneImage: {
    width: '100%',
    height: 200,
    borderRadius: 10
  },
  imageFilter: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 10
  },
  storyContainer: {
    backgroundColor: '#FFFEF7', // Very light cream
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#D2691E', // Chocolate
    shadowColor: '#8B4513',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5
  },
  sceneTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#8B0000', // Dark red
    marginBottom: 4
  },
  sceneSubtitle: {
    fontSize: 16,
    color: '#A0522D', // Sienna
    fontStyle: 'italic',
    marginBottom: 16
  },
  storyText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#556B2F' // Dark olive green
  },
  resultsContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#FDF5E6', // Old lace
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#CD853F' // Peru
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#8B0000', // Dark red
    marginBottom: 8
  },
  perspectiveResult: {
    fontSize: 16,
    color: '#A0522D', // Sienna
    marginBottom: 12,
    fontWeight: '600'
  },
  resultsSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8B0000',
    marginBottom: 8
  },
  interpretationSummary: {
    fontSize: 14,
    color: '#A0522D',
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
    borderLeftWidth: 5,
    borderLeftColor: '#D2691E',
    borderWidth: 1,
    borderColor: '#DEB887',
    shadowColor: '#8B4513',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3
  },
  colonialChoice: {
    borderLeftColor: '#191970', // Midnight blue - Spanish colonial
    backgroundColor: '#F0F8FF' // Alice blue
  },
  indigenousChoice: {
    borderLeftColor: '#A0522D', // Sienna - Indigenous
    backgroundColor: '#FDF5E6' // Old lace
  },
  diplomaticChoice: {
    borderLeftColor: '#808000', // Olive - Diplomatic balance
    backgroundColor: '#F5F5DC' // Beige
  },
  resistanceChoice: {
    borderLeftColor: '#DC143C', // Crimson - Resistance
    backgroundColor: '#FFE4E1' // Misty rose
  },
  completionChoice: {
    borderLeftColor: '#B8860B', // Dark goldenrod - Completion
    backgroundColor: '#FFFACD' // Lemon chiffon
  },
  choiceText: {
    fontSize: 16,
    color: '#654321', // Dark brown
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
    color: '#A0522D', // Sienna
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
    borderColor: '#DEB887'
  },
  progressText: {
    fontSize: 14,
    color: '#8B4513',
    fontWeight: '500'
  },
  pathText: {
    fontSize: 12,
    color: '#A0522D',
    marginTop: 4,
    textAlign: 'center'
  }
});

export default BloodCompactStory;