// screens/stories/BasiRevoltStory.js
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

// Static image imports - Reusing Spoliarium assets
import spoliarium_studio from '../../assets/images/spoliarium_studio.jpeg';
import luna_sketching from '../../assets/images/luna_sketching.jpeg';
import ancient_library from '../../assets/images/ancient_library.jpeg';
import morgue_study from '../../assets/images/morgue_study.jpeg';
import gladiator_face from '../../assets/images/gladiator_face.jpeg';
import philippines_map from '../../assets/images/philippines_map.jpeg';
import filipino_gladiator from '../../assets/images/filipino_gladiator.jpeg';
import coded_painting from '../../assets/images/coded_painting.jpeg';
import filipino_community from '../../assets/images/filipino_community.jpeg';
import salon_exhibition from '../../assets/images/salon_exhibition.jpeg';
import defaultImage from '../../assets/images/default.jpeg';

const { width } = Dimensions.get('window');

// Image mapping with fallback - Creative reuse for Basi Revolt context
const imageMap = {
  ilocos_village: spoliarium_studio, // Reuse as village scene
  spanish_officials: salon_exhibition, // Reuse as colonial authority
  basi_making: luna_sketching, // Reuse as traditional craft
  village_meeting: filipino_community, // Perfect for community gathering
  revolt_planning: coded_painting, // Reuse as secret planning
  pedro_mateo: filipino_gladiator, // Reuse as Filipino hero
  battle_scene: gladiator_face, // Reuse for conflict emotion
  spanish_reinforcements: ancient_library, // Reuse as authority/power
  defeat_scene: morgue_study, // Reuse for tragic aftermath
  memorial_statue: philippines_map // Reuse as legacy/remembrance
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
    title: 'The Basi Revolt',
    subtitle: 'Ilocos, September 1807',
    image: 'spoliarium_studio',
    text: "You are living in the peaceful province of Ilocos when Spanish officials announce a devastating decree: the monopoly on basi production. Your people's ancestral tradition of making sugarcane wine is now forbidden, controlled entirely by colonial authorities.",
    choices: [
      {
        text: "Accept the Spanish decree and comply quietly",
        next: 'compliance_path',
        type: 'submissive'
      },
      {
        text: "Secretly continue making basi in hiding",
        next: 'secret_brewing',
        type: 'defiant'
      },
      {
        text: "Organize a community meeting to discuss resistance",
        next: 'community_meeting',
        type: 'organizer'
      }
    ]
  },
  
  compliance_path: {
    id: 'compliance_path',
    title: 'The Weight of Submission',
    subtitle: 'Following Colonial Law',
    image: 'salon_exhibition',
    text: "You watch as Spanish officials destroy your family's basi-making equipment. The economic hardship hits immediately - your main source of income is gone. Your neighbors look at you with disappointment, but you believe compliance will protect your family.",
    choices: [
      {
        text: "Report neighbors who continue making basi illegally",
        next: 'informant_path',
        type: 'collaborator'
      },
      {
        text: "Quietly support the resistance from the shadows",
        next: 'silent_support',
        type: 'sympathizer'
      },
      {
        text: "Try to convince others that compliance is safer",
        next: 'pacifist_plea',
        type: 'pacifist'
      }
    ]
  },

  secret_brewing: {
    id: 'secret_brewing',
    title: 'Hidden Traditions',
    subtitle: 'Brewing in the Shadows',
    image: 'luna_sketching',
    text: "Under cover of darkness, you continue the ancient practice of basi-making. The sweet smell of fermenting sugarcane fills your hidden cellar. Each batch is a small act of rebellion against Spanish tyranny, but the risk grows daily.",
    choices: [
      {
        text: "Share your basi with other secret brewers",
        next: 'underground_network',
        type: 'networker'
      },
      {
        text: "Keep your operation completely secret",
        next: 'lone_rebel',
        type: 'individualist'
      },
      {
        text: "Use your brewing as a cover for planning resistance",
        next: 'brewing_conspiracy',
        type: 'strategist'
      }
    ]
  },

  community_meeting: {
    id: 'community_meeting',
    title: 'Voices of Resistance',
    subtitle: 'The People Gather',
    image: 'village_meeting',
    text: "In the village square under the moonlight, dozens of your neighbors gather. Old and young, farmers and craftsmen - all united by the injustice of the basi monopoly. The air is thick with anger and determination. Someone must speak first.",
    choices: [
      {
        text: "Propose armed resistance against the Spanish",
        next: 'revolt_planning',
        type: 'militant'
      },
      {
        text: "Suggest peaceful petition to colonial authorities",
        next: 'diplomatic_approach',
        type: 'diplomatic'
      },
      {
        text: "Listen to others and build consensus gradually",
        next: 'consensus_building',
        type: 'democratic'
      }
    ]
  },

  revolt_planning: {
    id: 'revolt_planning',
    title: 'The Fire of Revolution',
    subtitle: 'Planning the Uprising',
    image: 'revolt_planning',
    text: "The decision is made - armed resistance is the only path to freedom. You help plan the revolt alongside Pedro Mateo and other brave leaders. Weapons are gathered, strategies discussed, and the date is set: September 16, 1807.",
    choices: [
      {
        text: "Focus on capturing Spanish weapons and supplies",
        next: 'military_strategy',
        type: 'tactical'
      },
      {
        text: "Prioritize protecting civilian lives during the uprising",
        next: 'protective_stance',
        type: 'humanitarian'
      },
      {
        text: "Rally more towns to join the revolution",
        next: 'expanding_revolt',
        type: 'expansionist'
      }
    ]
  },

  military_strategy: {
    id: 'military_strategy',
    title: 'The Battle Begins',
    subtitle: 'Dawn of September 16, 1807',
    image: 'battle_scene',
    text: "The revolt explodes across multiple towns simultaneously. You fight alongside Pedro Mateo as Filipino forces overwhelm Spanish positions. For a brief, glorious moment, it seems like freedom is within reach. The basi flows freely again.",
    choices: [
      {
        text: "Press the attack while you have the advantage",
        next: 'aggressive_campaign',
        type: 'aggressive'
      },
      {
        text: "Consolidate gains and prepare for Spanish counter-attack",
        next: 'defensive_preparation',
        type: 'defensive'
      },
      {
        text: "Attempt to negotiate from a position of strength",
        next: 'negotiation_attempt',
        type: 'diplomatic'
      }
    ]
  },

  defensive_preparation: {
    id: 'defensive_preparation',
    title: 'The Spanish Response',
    subtitle: 'Preparing for the Storm',
    image: 'spanish_reinforcements',
    text: "Spanish reinforcements arrive with superior weapons and training. You've fortified your positions, but the enemy's firepower is overwhelming. The initial euphoria of victory gives way to the grim reality of colonial military might.",
    choices: [
      {
        text: "Fight to the last man for Filipino dignity",
        next: 'heroic_last_stand',
        type: 'heroic'
      },
      {
        text: "Attempt a strategic retreat to preserve lives",
        next: 'tactical_retreat',
        type: 'pragmatic'
      },
      {
        text: "Surrender to minimize bloodshed",
        next: 'surrender_outcome',
        type: 'sacrificial'
      }
    ]
  },

  heroic_last_stand: {
    id: 'heroic_last_stand',
    title: 'Death Before Dishonor',
    subtitle: 'The Final Battle',
    image: 'defeat_scene',
    text: "You stand with the last defenders as Spanish forces close in. Pedro Mateo falls beside you, his blood mixing with spilled basi on the ground. Your resistance ends in defeat, but your sacrifice will be remembered by future generations of Filipinos.",
    choices: [
      {
        text: "Reflect on the legacy of your resistance",
        next: 'legacy_reflection',
        type: 'final'
      }
    ]
  },

  tactical_retreat: {
    id: 'tactical_retreat',
    title: 'Living to Fight Another Day',
    subtitle: 'Strategic Withdrawal',
    image: 'defeat_scene',
    text: "You escape into the mountains with surviving rebels. The revolt has failed, but the spirit of resistance lives on. You spend years in hiding, keeping the memory of the Basi Revolt alive and inspiring future generations.",
    choices: [
      {
        text: "See how your story influenced Philippine history",
        next: 'legacy_reflection',
        type: 'final'
      }
    ]
  },

  surrender_outcome: {
    id: 'surrender_outcome',
    title: 'The Price of Mercy',
    subtitle: 'Choosing Life Over Glory',
    image: 'defeat_scene',
    text: "Your surrender saves many lives, but Spanish retribution is swift and harsh. Leaders are executed, and the basi monopoly is enforced more strictly than ever. Yet your moment of rebellion proved that Filipinos would not accept oppression quietly.",
    choices: [
      {
        text: "Consider the long-term impact of your choices",
        next: 'legacy_reflection',
        type: 'final'
      }
    ]
  },

  legacy_reflection: {
    id: 'legacy_reflection',
    title: 'Seeds of Revolution',
    subtitle: 'The Basi Revolt\'s Legacy',
    image: 'memorial_statue',
    text: "Though the Basi Revolt was crushed, it became one of the first major Filipino uprisings against Spanish rule. Your resistance inspired future revolutionaries like José Rizal and Andrés Bonifacio. The fight for basi was really a fight for Filipino identity and freedom.\n\nToday, monuments honor the heroes of 1807, and basi flows freely as a symbol of Filipino culture reclaimed.",
    choices: [
      {
        text: "View your story results",
        next: 'story_results',
        type: 'results'
      }
    ]
  },

  // Additional intermediate paths for narrative flow
  underground_network: {
    id: 'underground_network',
    title: 'Brothers in Brewing',
    subtitle: 'Building Secret Networks',
    image: 'village_meeting',
    text: "Your secret brewing operation connects with others across Ilocos. A underground network of resistance forms, united by the shared tradition of basi-making. The Spanish underestimate how deeply this tradition runs in Filipino blood.",
    choices: [
      {
        text: "Transform the network into armed resistance",
        next: 'revolt_planning',
        type: 'militant'
      },
      {
        text: "Focus on economic resistance through illegal trade",
        next: 'economic_warfare',
        type: 'economic'
      }
    ]
  },

  economic_warfare: {
    id: 'economic_warfare',
    title: 'The Hidden Economy',
    subtitle: 'Resistance Through Trade',
    image: 'basi_making',
    text: "Your network creates a thriving black market for basi, undermining Spanish economic control. But when authorities discover your operation, they respond with brutal crackdowns that push the community toward open revolt.",
    choices: [
      {
        text: "Join the armed uprising that follows",
        next: 'military_strategy',
        type: 'militant'
      }
    ]
  },

  diplomatic_approach: {
    id: 'diplomatic_approach',
    title: 'The Path of Petition',
    subtitle: 'Seeking Justice Through Law',
    image: 'spanish_officials',
    text: "You draft petitions and appeals to Spanish authorities, citing economic hardship and cultural tradition. The response is dismissive and cruel - Spanish officials mock Filipino 'primitive customs' and threaten harsher penalties.",
    choices: [
      {
        text: "Abandon diplomacy and support armed resistance",
        next: 'revolt_planning',
        type: 'convert'
      },
      {
        text: "Continue peaceful resistance despite the setbacks",
        next: 'persistent_diplomacy',
        type: 'persistent'
      }
    ]
  },

  persistent_diplomacy: {
    id: 'persistent_diplomacy',
    title: 'The Futility of Peace',
    subtitle: 'When Words Fall on Deaf Ears',
    image: 'spanish_officials',
    text: "Your peaceful efforts are met with increasing Spanish oppression. When the armed revolt erupts around you, you realize that sometimes justice can only be won through blood and sacrifice.",
    choices: [
      {
        text: "Support the revolt despite your pacifist beliefs",
        next: 'reluctant_rebel',
        type: 'reluctant'
      }
    ]
  },

  reluctant_rebel: {
    id: 'reluctant_rebel',
    title: 'The Reluctant Revolutionary',
    subtitle: 'When Peace Becomes Impossible',
    image: 'battle_scene',
    text: "Though it goes against your nature, you join the armed resistance. Your diplomatic skills prove valuable in organizing the rebellion and coordinating between different towns. Sometimes peace requires the courage to fight.",
    choices: [
      {
        text: "Take a leadership role in the military campaign",
        next: 'defensive_preparation',
        type: 'leader'
      }
    ]
  },

  story_results: {
    id: 'story_results',
    title: 'Your Revolutionary Journey',
    subtitle: 'The Path You Chose',
    image: 'memorial_statue',
    text: "Your choices have shaped your unique experience of the Basi Revolt. Each decision reflected different approaches to resistance - from quiet compliance to armed rebellion, from individual defiance to community organizing.",
    choices: [
      {
        text: "Experience another revolutionary journey",
        next: 'restart',
        type: 'replay'
      }
    ]
  }
};

const BasiRevoltStory = ({ navigation }) => {
  const [currentScene, setCurrentScene] = useState('start');
  const [storyPath, setStoryPath] = useState(['start']);
  const [playerChoices, setPlayerChoices] = useState([]);
  const [currentImage, setCurrentImage] = useState(getImageSource('spoliarium_studio'));
  const [storyFilter, setStoryFilter] = useState('sepia'); // Add vintage filter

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

  const toggleFilter = () => {
    const filters = ['none', 'sepia', 'vintage', 'historic'];
    const currentIndex = filters.indexOf(storyFilter);
    const nextIndex = (currentIndex + 1) % filters.length;
    setStoryFilter(filters[nextIndex]);
  };

  const getImageStyle = () => {
    const baseStyle = styles.sceneImage;
    switch (storyFilter) {
      case 'sepia':
        return [baseStyle, { tintColor: '#8B4513', opacity: 0.8 }];
      case 'vintage':
        return [baseStyle, styles.vintageFilter];
      case 'historic':
        return [baseStyle, styles.historicFilter];
      default:
        return baseStyle;
    }
  };

  const getChoiceStyle = (choiceType) => {
    const baseStyle = styles.choice;
    switch (choiceType) {
      case 'militant':
      case 'aggressive':
      case 'defiant':
        return [baseStyle, styles.militantChoice];
      case 'diplomatic':
      case 'pacifist':
      case 'submissive':
        return [baseStyle, styles.peacefulChoice];
      case 'organizer':
      case 'democratic':
      case 'networker':
        return [baseStyle, styles.organizerChoice];
      case 'heroic':
      case 'sacrificial':
        return [baseStyle, styles.heroicChoice];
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

    const getRevolutionaryResult = (type) => {
      switch (type) {
        case 'militant':
        case 'aggressive':
        case 'defiant':
          return "The Fierce Warrior - You chose the path of armed resistance, believing freedom must be won through blood and courage.";
        case 'diplomatic':
        case 'pacifist':
        case 'persistent':
          return "The Peaceful Resister - You sought change through words and negotiation, even when violence surrounded you.";
        case 'organizer':
        case 'democratic':
        case 'networker':
          return "The Community Leader - You understood that revolution succeeds through unity and collective action.";
        case 'heroic':
        case 'sacrificial':
          return "The Noble Martyr - You were willing to sacrifice everything for the cause of Filipino freedom and dignity.";
        case 'pragmatic':
        case 'strategic':
          return "The Tactical Mind - You balanced idealism with realism, making hard choices to preserve the revolution.";
        default:
          return "The Complex Revolutionary - You navigated multiple approaches, showing the difficult choices facing Filipino patriots.";
      }
    };

    return (
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsTitle}>Your Revolutionary Spirit:</Text>
        <Text style={styles.personalityResult}>{getRevolutionaryResult(dominantType)}</Text>
        
        <Text style={styles.resultsSubtitle}>Historical Impact:</Text>
        <Text style={styles.journeySummary}>
          Your path through the Basi Revolt involved {playerChoices.length} critical decisions. 
          Your approach emphasized {dominantType} methods of resistance against colonial oppression.
        </Text>
        
        <View style={styles.choiceBreakdown}>
          <Text style={styles.breakdownTitle}>Revolutionary Profile:</Text>
          {Object.entries(typeCount).map(([type, count]) => (
            <Text key={type} style={styles.breakdownItem}>
              {type}: {count} choice{count > 1 ? 's' : ''}
            </Text>
          ))}
        </View>

        <Text style={styles.historicalNote}>
          💡 Historical Note: The Basi Revolt was one of the longest Filipino uprisings against Spanish rule, 
          lasting 13 days and inspiring future revolutionary movements.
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
          <Icon name="arrow-left" size={20} color="#475569" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Basi Revolt Story</Text>
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={toggleFilter}
        >
          <Icon name="filter" size={16} color="#475569" />
          <Text style={styles.filterText}>{storyFilter}</Text>
        </TouchableOpacity>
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
            style={getImageStyle()}
            resizeMode="cover"
            onError={() => setCurrentImage(defaultImage)}
          />
          <View style={styles.imageOverlay}>
            <Text style={styles.filterLabel}>{storyFilter.toUpperCase()}</Text>
          </View>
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
    backgroundColor: '#f1f5f9'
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
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f1f5f9'
  },
  filterText: {
    fontSize: 12,
    marginLeft: 4,
    color: '#475569',
    textTransform: 'uppercase'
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
  vintageFilter: {
    opacity: 0.9,
    tintColor: '#D2691E'
  },
  historicFilter: {
    opacity: 0.85,
    tintColor: '#8B4513'
  },
  imageOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4
  },
  filterLabel: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600'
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
    color: '#dc2626',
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
    backgroundColor: '#fef3c7',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#f59e0b'
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#92400e',
    marginBottom: 8
  },
  personalityResult: {
    fontSize: 16,
    color: '#b45309',
    marginBottom: 12,
    fontWeight: '600'
  },
  resultsSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#92400e',
    marginBottom: 8
  },
  journeySummary: {
    fontSize: 14,
    color: '#b45309',
    marginBottom: 12
  },
  choiceBreakdown: {
    marginTop: 8
  },
  breakdownTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400e',
    marginBottom: 4
  },
  breakdownItem: {
    fontSize: 12,
    color: '#b45309',
    marginLeft: 8
  },
  historicalNote: {
    fontSize: 13,
    color: '#78350f',
    marginTop: 12,
    fontStyle: 'italic',
    backgroundColor: '#fbbf24',
    padding: 8,
    borderRadius: 4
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
  militantChoice: {
    borderLeftColor: '#dc2626',
    backgroundColor: '#fef2f2'
  },
  peacefulChoice: {
    borderLeftColor: '#059669',
    backgroundColor: '#f0fdf4'
  },
  organizerChoice: {
    borderLeftColor: '#2563eb',
    backgroundColor: '#eff6ff'
  },
  heroicChoice: {
    borderLeftColor: '#7c2d12',
    backgroundColor: '#fefbeb'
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
    color: '#dc2626',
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

export default BasiRevoltStory;