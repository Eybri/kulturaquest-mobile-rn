// screens/stories/SpoliariumStory.js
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

// Static image imports
import spoliarium_studio from '../../assets/images/spoliarium_studio.jpeg';
import luna_sketching from '../../assets/images/luna_sketching.jpeg';
import ancient_library from '../../assets/images/ancient_library.jpeg';
import morgue_study from '../../assets/images/morgue_study.jpeg';
import gladiator_face from '../../assets/images/gladiator_face.jpeg';
import philippines_map from '../../assets/images/philippines_map.jpeg';
import filipino_gladiator from '../../assets/images/filipino_gladiator.jpeg';
import coded_painting from '../../assets/images/coded_painting.jpeg';
import filipino_community from '../../assets/images/filipino_community.jpeg';
import hidden_symbol from '../../assets/images/hidden_symbol.jpeg';
import salon_exhibition from '../../assets/images/salon_exhibition.jpeg';
import newspaper_reviews from '../../assets/images/newspaper_reviews.jpeg';
import gold_medal from '../../assets/images/gold_medal.jpeg';
import manila_welcome from '../../assets/images/manila_welcome.jpeg';
import luna_portrait from '../../assets/images/luna_portrait.jpeg';
import spoliarium_museum from '../../assets/images/spoliarium_museum.jpeg';
import defaultImage from '../../assets/images/default.jpeg';

const { width } = Dimensions.get('window');

// Image mapping with fallback
const imageMap = {
  spoliarium_studio,
  luna_sketching,
  ancient_library,
  morgue_study,
  gladiator_face,
  philippines_map,
  filipino_gladiator,
  coded_painting,
  filipino_community,
  hidden_symbol,
  salon_exhibition,
  newspaper_reviews,
  gold_medal,
  manila_welcome,
  luna_portrait,
  spoliarium_museum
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

// Complete Story data
const storyData = {
  start: {
    id: 'start',
    title: 'The Making of Spoliarium',
    subtitle: 'Paris, 1884',
    image: 'spoliarium_studio',
    text: "You are Juan Luna, a young Filipino artist in Paris. The grand Salon competition approaches, and you have a vision - a massive painting that will shake the art world and speak for your oppressed homeland.",
    choices: [
      {
        text: "Begin sketching the composition immediately",
        next: 'sketch_first',
        type: 'impulsive'
      },
      {
        text: "Research gladiatorial history in the library",
        next: 'research_first',
        type: 'scholarly'
      },
      {
        text: "Visit the morgue to study human anatomy",
        next: 'anatomy_study',
        type: 'realistic'
      }
    ]
  },
  
  sketch_first: {
    id: 'sketch_first',
    title: 'The First Strokes',
    subtitle: 'Following Your Instincts',
    image: 'luna_sketching',
    text: "Your charcoal moves across the canvas with passionate strokes. The composition begins to emerge - fallen gladiators dragged across blood-stained marble. The emotional weight builds with each line.",
    choices: [
      {
        text: "Focus on the fallen gladiator's expression of defeat",
        next: 'defeat_focus',
        type: 'emotional'
      },
      {
        text: "Study the spectators watching the scene",
        next: 'colonial_metaphor',
        type: 'social'
      },
      {
        text: "Perfect the dragging motion and violence",
        next: 'anatomy_study',
        type: 'dramatic'
      }
    ]
  },

  research_first: {
    id: 'research_first',
    title: 'In the Library',
    subtitle: 'Seeking Historical Truth',
    image: 'ancient_library',
    text: "Hours pass as you study ancient texts about Roman gladiatorial games. You discover that 'spoliarium' was the chamber where dead gladiators were stripped of their armor. This systematic dehumanization sparks your artistic vision.",
    choices: [
      {
        text: "Draw parallels to colonial oppression in the Philippines",
        next: 'colonial_metaphor',
        type: 'political'
      },
      {
        text: "Focus on the universal nature of human suffering",
        next: 'defeat_focus',
        type: 'humanistic'
      },
      {
        text: "Study anatomy to make the bodies more realistic",
        next: 'anatomy_study',
        type: 'technical'
      }
    ]
  },

  anatomy_study: {
    id: 'anatomy_study',
    title: 'The Morgue',
    subtitle: 'Confronting Mortality',
    image: 'morgue_study',
    text: "The morgue is cold and silent. You sketch lifeless forms, understanding how muscles relax in death, how dignity can be preserved even in defeat. These studies will make your gladiators hauntingly real.",
    choices: [
      {
        text: "Focus on preserving dignity in death",
        next: 'defeat_focus',
        type: 'noble'
      },
      {
        text: "Show the brutal reality of violence",
        next: 'colonial_metaphor',
        type: 'brutal'
      },
      {
        text: "Capture the peaceful release of death",
        next: 'filipino_features',
        type: 'serene'
      }
    ]
  },

  defeat_focus: {
    id: 'defeat_focus',
    title: 'The Face of Defeat',
    subtitle: 'Capturing Human Emotion',
    image: 'gladiator_face',
    text: "You spend days perfecting the central gladiator's face. His eyes hold the weight of a people's suffering - not just his own death, but the death of hope itself. The emotion is overwhelming.",
    choices: [
      {
        text: "Make the face distinctly Filipino",
        next: 'filipino_features',
        type: 'nationalist'
      },
      {
        text: "Keep the features universal for broader appeal",
        next: 'subtle_resistance',
        type: 'universal'
      },
      {
        text: "Base it on someone you know personally",
        next: 'community_models',
        type: 'personal'
      }
    ]
  },

  colonial_metaphor: {
    id: 'colonial_metaphor',
    title: 'Hidden Messages',
    subtitle: 'Art as Resistance',
    image: 'philippines_map',
    text: "The painting becomes a coded message. The Roman spectators represent Spanish colonizers, indifferent to Filipino suffering. The gladiators are your people - stripped, beaten, but retaining dignity.",
    choices: [
      {
        text: "Make the metaphor subtle but clear",
        next: 'subtle_resistance',
        type: 'strategic'
      },
      {
        text: "Hide symbols only Filipinos would recognize",
        next: 'hidden_flag',
        type: 'cryptic'  
      },
      {
        text: "Let the Filipino community help with the vision",
        next: 'community_models',
        type: 'collaborative'
      }
    ]
  },

  filipino_features: {
    id: 'filipino_features',
    title: 'A Face Like Home',
    subtitle: 'Representing Your People',
    image: 'filipino_gladiator',
    text: "The gladiator's face now unmistakably reflects Filipino features. Other Filipino students in Paris visit your studio, moved to tears by what they see - themselves reflected in classical art.",
    choices: [
      {
        text: "Invite them to model for other figures",
        next: 'community_models',
        type: 'collaborative'
      },
      {
        text: "Work alone to maintain your singular vision",
        next: 'subtle_resistance',
        type: 'independent'
      },
      {
        text: "Add hidden symbols of Philippine identity",
        next: 'hidden_flag',
        type: 'symbolic'
      }
    ]
  },

  subtle_resistance: {
    id: 'subtle_resistance',
    title: 'The Art of Subversion',
    subtitle: 'Speaking Truth to Power',
    image: 'coded_painting',
    text: "You weave resistance into every brushstroke. The lighting suggests hope beyond darkness. Spanish officials will see classical art, but Filipinos will see themselves and their struggle.",
    choices: [
      {
        text: "Add a small Filipino symbol in the background",
        next: 'hidden_flag',
        type: 'symbolic'
      },
      {
        text: "Use colors that evoke the Philippine landscape",
        next: 'salon_preparation',
        type: 'chromatic'
      },
      {
        text: "Focus purely on artistic perfection",
        next: 'salon_preparation',
        type: 'aesthetic'
      }
    ]
  },

  community_models: {
    id: 'community_models',
    title: 'Brotherhood in Art',
    subtitle: 'Collective Memory',
    image: 'filipino_community',
    text: "Your studio becomes a gathering place for Filipinos in Paris. Each model brings their story of separation from home. The painting becomes not just yours, but a collective voice of your people.",
    choices: [
      {
        text: "Incorporate each person's story into the painting",
        next: 'hidden_flag',
        type: 'inclusive'
      },
      {
        text: "Use their presence for emotional authenticity",
        next: 'salon_preparation',
        type: 'emotional'
      },
      {
        text: "Document this moment for future generations",
        next: 'salon_preparation',
        type: 'archival'
      }
    ]
  },

  hidden_flag: {
    id: 'hidden_flag',
    title: 'The Secret Symbol',
    subtitle: 'A Flag in Shadows',
    image: 'hidden_symbol',
    text: "In the marble's reflection, barely visible, you paint the suggestion of three stars and a sun. Future Filipinos will discover this hidden tribute to their homeland, long after Spanish censors approve the work.",
    choices: [
      {
        text: "Prepare for the Salon submission",
        next: 'salon_preparation',
        type: 'completion'
      },
      {
        text: "Add final details to perfect the technique",
        next: 'salon_preparation',
        type: 'perfectionist'
      },
      {
        text: "Step back and contemplate your creation",
        next: 'salon_preparation',
        type: 'contemplative'
      }
    ]
  },

  salon_preparation: {
    id: 'salon_preparation',
    title: 'The Moment of Truth',
    subtitle: 'Paris Salon, 1884',
    image: 'salon_exhibition',
    text: "The Spoliarium hangs in the prestigious Paris Salon, dwarfing other paintings. Critics and artists crowd around it, sensing something revolutionary. You stand unknown in the crowd, watching reactions.",
    choices: [
      {
        text: "Listen to the critics' interpretations",
        next: 'critics_reaction',
        type: 'observant'
      },
      {
        text: "Watch ordinary viewers' emotional responses",
        next: 'artistic_satisfaction',
        type: 'populist'
      },
      {
        text: "Seek out other Filipino artists' reactions",
        next: 'artistic_satisfaction',
        type: 'community'
      }
    ]
  },

  critics_reaction: {
    id: 'critics_reaction',
    title: 'Critical Acclaim',
    subtitle: 'Recognition at Last',
    image: 'newspaper_reviews',
    text: "Critics praise your masterpiece. 'A work of classical beauty with emotional depth,' writes one. 'Luna has achieved what few European artists can,' declares another. But they miss the deeper political meaning.",
    choices: [
      {
        text: "Feel satisfied that the art speaks for itself",
        next: 'artistic_satisfaction',
        type: 'artistic'
      },
      {
        text: "Wish they understood the hidden message",
        next: 'artistic_satisfaction',
        type: 'political'
      },
      {
        text: "Plan to reveal the true meaning someday",
        next: 'triumphant_return',
        type: 'strategic'
      }
    ]
  },

  artistic_satisfaction: {
    id: 'artistic_satisfaction',
    title: 'The Artist\'s Victory',
    subtitle: 'Gold Medal Winner',
    image: 'gold_medal',
    text: "You win the gold medal - the first Filipino to achieve such recognition in European art. Beyond accolades, you know you've created something that will outlive you and speak for your people forever.",
    choices: [
      {
        text: "Return to the Philippines as a celebrated artist",
        next: 'triumphant_return',
        type: 'homecoming'
      },
      {
        text: "Continue painting to train other Filipino artists",
        next: 'triumphant_return',
        type: 'educational'
      },
      {
        text: "Stay in Europe and perfect your craft",
        next: 'legacy_reflection',
        type: 'artistic'
      }
    ]
  },

  triumphant_return: {
    id: 'triumphant_return',
    title: 'Homecoming Hero',
    subtitle: 'The Philippines, 1886',
    image: 'manila_welcome',
    text: "Manila welcomes you as a hero. The Spoliarium's fame has preceded you - every Filipino knows one of their own conquered European art. You sense revolution stirring and know your art can serve the cause of freedom.",
    choices: [
      {
        text: "Use your fame to support the reform movement",
        next: 'political_activism',
        type: 'revolutionary'
      },
      {
        text: "Focus on establishing schools and teaching",
        next: 'political_activism',
        type: 'educational'
      },
      {
        text: "Document the changing Philippines through art",
        next: 'political_activism',
        type: 'documentary'
      }
    ]
  },

  political_activism: {
    id: 'political_activism',
    title: 'Art and Revolution',
    subtitle: 'The Final Act',
    image: 'luna_portrait',
    text: "Your art becomes inseparable from the fight for freedom. The Spoliarium is now understood by all Filipinos as a symbol of their struggle. When you die tragically young in 1899, the painting remains as your eternal voice.",
    choices: [
      {
        text: "See the painting's lasting impact on your people",
        next: 'legacy_reflection',
        type: 'final'
      }
    ]
  },

  legacy_reflection: {
    id: 'legacy_reflection',
    title: 'Eternal Spoliarium',
    subtitle: 'A Legacy in Paint',
    image: 'spoliarium_museum',
    text: "Today, the Spoliarium hangs in the National Museum of the Philippines, still moving viewers to tears. What began as your personal vision became the soul of a nation painted on canvas. Every Filipino child learns your name, and through your art, the struggle for dignity continues.\n\nYour artistic journey shaped not just a painting, but a national symbol that inspires generations.",
    choices: [
      {
        text: "View your story results",
        next: 'story_results',
        type: 'results'
      }
    ]
  },

  story_results: {
    id: 'story_results',
    title: 'Your Artistic Journey',
    subtitle: 'The Path You Chose',
    image: 'spoliarium_museum',
    text: "Your choices have created a unique version of Juan Luna's story. Each decision reflected different aspects of the artistic process - from impulsive creativity to scholarly research, from individual vision to community collaboration.",
    choices: [
      {
        text: "Experience another artistic journey",
        next: 'restart',
        type: 'replay'
      }
    ]
  }
};

const SpoliariumStory = ({ navigation }) => {
  const [currentScene, setCurrentScene] = useState('start');
  const [storyPath, setStoryPath] = useState(['start']);
  const [playerChoices, setPlayerChoices] = useState([]);
  const [currentImage, setCurrentImage] = useState(getImageSource('spoliarium_studio'));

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
      setCurrentImage(getImageSource('spoliarium_studio'));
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
      case 'impulsive':
      case 'dramatic':
      case 'emotional':
        return [baseStyle, styles.emotionalChoice];
      case 'scholarly':
      case 'historical':
      case 'educational':
        return [baseStyle, styles.intellectualChoice];
      case 'realistic':
      case 'political':
      case 'activist':
        return [baseStyle, styles.realisticChoice];
      case 'results':
        return [baseStyle, styles.resultsChoice];
      default:
        return baseStyle;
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

    const getPersonalityResult = (type) => {
      switch (type) {
        case 'emotional':
        case 'impulsive':
        case 'dramatic':
          return "The Passionate Artist - You led with emotion and instinct, creating art that moves hearts.";
        case 'scholarly':
        case 'historical':
        case 'technical':
          return "The Scholar Artist - You combined deep research with artistic skill to create meaningful work.";
        case 'political':
        case 'activist':
        case 'revolutionary':
          return "The Revolutionary Artist - You used art as a weapon for social change and justice.";
        case 'collaborative':
        case 'community':
        case 'inclusive':
          return "The Community Artist - You believed great art comes from collective experience and shared stories.";
        default:
          return "The Balanced Artist - You combined multiple approaches to create a well-rounded masterpiece.";
      }
    };

    return (
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsTitle}>Your Artist Personality:</Text>
        <Text style={styles.personalityResult}>{getPersonalityResult(dominantType)}</Text>
        
        <Text style={styles.resultsSubtitle}>Your Journey Summary:</Text>
        <Text style={styles.journeySummary}>
          You made {playerChoices.length} key decisions that shaped your version of the Spoliarium. 
          Your path emphasized {dominantType} approaches to art-making.
        </Text>
        
        <View style={styles.choiceBreakdown}>
          <Text style={styles.breakdownTitle}>Choice Breakdown:</Text>
          {Object.entries(typeCount).map(([type, count]) => (
            <Text key={type} style={styles.breakdownItem}>
              {type}: {count} choice{count > 1 ? 's' : ''}
            </Text>
          ))}
        </View>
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
          <Icon name="arrow-left" size={20} color="#475569" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Spoliarium Story</Text>
        <TouchableOpacity 
          style={[styles.backButton, { opacity: storyPath.length > 1 ? 1 : 0.3 }]}
          onPress={goBack}
          disabled={storyPath.length <= 1}
        >
          <Icon name="undo" size={20} color="#475569" />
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
                <Icon name="chevron-right" size={14} color="#64748b" />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>
            Scene {storyPath.length} • {playerChoices.length} choices made
          </Text>
          {playerChoices.length > 0 && (
            <Text style={styles.pathText}>
              Your path: {playerChoices.map(c => c.type).join(' → ')}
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
  content: {
    padding: 16
  },
  imageContainer: {
    marginBottom: 24,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'white'
  },
  sceneImage: {
    width: '100%',
    height: 200,
    borderRadius: 12
  },
  storyContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4
  },
  sceneTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4
  },
  sceneSubtitle: {
    fontSize: 16,
    color: '#6366f1',
    fontStyle: 'italic',
    marginBottom: 16
  },
  storyText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#334155'
  },
  resultsContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#0ea5e9'
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0c4a6e',
    marginBottom: 8
  },
  personalityResult: {
    fontSize: 16,
    color: '#0369a1',
    marginBottom: 12,
    fontWeight: '600'
  },
  resultsSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0c4a6e',
    marginBottom: 8
  },
  journeySummary: {
    fontSize: 14,
    color: '#0369a1',
    marginBottom: 12
  },
  choiceBreakdown: {
    marginTop: 8
  },
  breakdownTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0c4a6e',
    marginBottom: 4
  },
  breakdownItem: {
    fontSize: 12,
    color: '#0369a1',
    marginLeft: 8
  },
  choicesContainer: {
    marginBottom: 24
  },
  choice: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  emotionalChoice: {
    borderLeftColor: '#ef4444'
  },
  intellectualChoice: {
    borderLeftColor: '#3b82f6'
  },
  realisticChoice: {
    borderLeftColor: '#10b981'
  },
  resultsChoice: {
    borderLeftColor: '#f59e0b',
    backgroundColor: '#fffbeb'
  },
  choiceText: {
    fontSize: 16,
    color: '#1e293b',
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
    color: '#6366f1',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  progressContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center'
  },
  progressText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500'
  },
  pathText: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
    textAlign: 'center'
  }
});

export default SpoliariumStory;