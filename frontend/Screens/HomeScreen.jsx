import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { useNavigation } from '@react-navigation/native';
import LessonsSection from '../Components/LessonSection'; // Import the separated component
import Announcements from '../Components/Announcements';
const { width, height } = Dimensions.get('window');

const Home = () => {
  const [stats, setStats] = useState({
    totalPoints: 1250,
    badges: 12,
    studyTime: 24,
    streak: 7,
  });
  
  const navigation = useNavigation();
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    // Update stats periodically for demo
    const interval = setInterval(() => {
      setStats({
        totalPoints: Math.floor(Math.random() * 500) + 1000,
        badges: Math.floor(Math.random() * 10) + 10,
        studyTime: Math.floor(Math.random() * 20) + 20,
        streak: Math.floor(Math.random() * 10) + 5,
      });
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const StatsCard = ({ icon, value, label, iconColor = '#f1f5f9' }) => (
    <View style={styles.statsCard}>
      <LinearGradient
        colors={['#6C5CE7', '#7c3aed']}
        style={styles.statsGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.statsIconContainer}>
          <Icon name={icon} size={16} color={iconColor} />
        </View>
        <Text style={styles.statsValue}>{value}</Text>
        <Text style={styles.statsLabel}>{label}</Text>
      </LinearGradient>
    </View>
  );

  const GameCard = ({ 
    icon, 
    title, 
    description, 
    score, 
    buttonText, 
    buttonColor = '#6C5CE7',
    onPress 
  }) => (
    <TouchableOpacity 
      style={styles.gameCard} 
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View style={styles.gameCardContent}>
        <View style={styles.gameIconContainer}>
          <Icon name={icon} size={18} color={buttonColor} />
        </View>
        <Text style={styles.gameTitle}>{title}</Text>
        <Text style={styles.gameDescription}>{description}</Text>
        <Text style={styles.gameScore}>Best: {score}</Text>
        <TouchableOpacity 
          style={[styles.gameButton, { backgroundColor: buttonColor }]} 
          activeOpacity={0.7}
          onPress={onPress}
        >
          <Text style={styles.gameButtonText}>{buttonText}</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const QuickAction = ({ icon, title, subtitle, onPress }) => (
    <TouchableOpacity style={styles.quickAction} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.quickActionContent}>
        <View style={styles.quickActionIcon}>
          <Icon name={icon} size={14} color="#6C5CE7" />
        </View>
        <Text style={styles.quickActionTitle}>{title}</Text>
        <Text style={styles.quickActionSubtitle}>{subtitle}</Text>
      </View>
    </TouchableOpacity>
  );

  const ProgressBar = ({ label, percentage }) => (
    <View style={styles.progressItem}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressLabel}>{label}</Text>
        <Text style={styles.progressPercentage}>{percentage}%</Text>
      </View>
      <View style={styles.progressTrack}>
        <LinearGradient
          colors={['#6C5CE7', '#7c3aed']}
          style={[styles.progressFill, { width: `${percentage}%` }]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        />
      </View>
    </View>
  );

  const ActivityItem = ({ time, activity, badge, badgeColor }) => (
    <View style={styles.activityItem}>
      <View style={[styles.activityBorder, { backgroundColor: badgeColor }]} />
      <View style={styles.activityContent}>
        <Text style={styles.activityTime}>{time}</Text>
        <Text style={styles.activityText}>{activity}</Text>
        <View style={[styles.activityBadge, { backgroundColor: badgeColor }]}>
          <Text style={styles.activityBadgeText}>{badge}</Text>
        </View>
      </View>
    </View>
  );

  const AchievementItem = ({ icon, title, description, iconColor }) => (
    <View style={styles.achievementItem}>
      <View style={[styles.achievementIcon, { backgroundColor: `${iconColor}15` }]}>
        <Icon name={icon} size={14} color={iconColor} />
      </View>
      <View style={styles.achievementContent}>
        <Text style={styles.achievementTitle}>{title}</Text>
        <Text style={styles.achievementDescription}>{description}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#6C5CE7" />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={['#6C5CE7', '#7c3aed']}
          style={styles.backgroundGradient}
        >
          <View style={styles.content}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.welcomeText}>Welcome back</Text>
              <Text style={styles.dateText}>
                {currentDate.toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Text>
            </View>

            {/* Announcements Section */}
            <Announcements />
            
            {/* Stats Overview */}
            <View style={styles.statsContainer}>
              <View style={styles.statsRow}>
                <StatsCard
                  icon="trophy"
                  value={stats.totalPoints.toLocaleString()}
                  label="Points"
                />
                <StatsCard
                  icon="medal"
                  value={stats.badges}
                  label="Badges"
                />
              </View>
              <View style={styles.statsRow}>
                <StatsCard
                  icon="clock"
                  value={`${stats.studyTime}h`}
                  label="Study Time"
                />
                <StatsCard
                  icon="fire"
                  value={`${stats.streak}d`}
                  label="Streak"
                />
              </View>
            </View>

            {/* Lessons Section - Now using the separated component */}
            <LessonsSection 
              navigation={navigation} 
              maxLessons={3} 
            />

            {/* Games Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleContainer}>
                  <Icon name="gamepad" size={10} color="#475569" />
                  <Text style={styles.sectionTitle}>Games</Text>
                </View>
              </View>
              <View style={styles.gamesContainer}>
                <GameCard
                  icon="image"
                  title="Name the Painting"
                  description="Identify Filipino artworks"
                  // score={score} // You might want to track and display the user's high score
                  buttonText="Play"
                  buttonColor="#6C5CE7"
                  onPress={() => navigation.navigate('PaintingGame')}
                />
                <GameCard
                  icon="search"
                  title="Real or Replica?"
                  description="Spot the real artwork"
                  score="720"
                  buttonText="Start"
                  buttonColor="#d97706"
                  onPress={() => navigation.navigate('RealReplicaGame')}
                />
                <GameCard
                  icon="book-open"
                  title="Art Story"
                  description="Discover art history"
                  score="65%"
                  buttonText="Continue"
                  buttonColor="#059669"
                  onPress={() => navigation.navigate('AllArtStory')}
                />
                <GameCard
                  icon="flag"
                  title="Art Quest"
                  description="Complete creative challenges"
                  score="3 active"
                  buttonText="View Quests"
                  buttonColor="#007bff"
                  onPress={() => navigation.navigate('StudentQuestScreen')}
                />
              </View>
            </View>
            
            {/* Quick Actions */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleContainer}>
                  <Icon name="bolt" size={10} color="#475569" />
                  <Text style={styles.sectionTitle}>Quick Actions</Text>
                </View>
              </View>
              <View style={styles.quickActionsContainer}>
                <QuickAction
                  icon="upload"
                  title="Upload Art"
                  subtitle="Share work"
                  onPress={() => navigation.navigate('Upload')}
                />
                <QuickAction
                  icon="robot"
                  title="Ask ArtBot"
                  subtitle="Get help"
                  onPress={() => navigation.navigate('ChatBot')}
                />
                <QuickAction
                  icon="users"
                  title="Study Group"
                  subtitle="Forum Discussion"
                  onPress={() => navigation.navigate('ForumScreen')}
                />
                <QuickAction
                  icon="question-circle"
                  title="Help"
                  subtitle="Support"
                />
              </View>
            </View>

            {/* Progress Overview */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleContainer}>
                  <Icon name="chart-bar" size={10} color="#475569" />
                  <Text style={styles.sectionTitle}>Progress</Text>
                </View>
              </View>
              <View style={styles.progressContainer}>
                <ProgressBar label="Overall" percentage={75} />
                <ProgressBar label="Masters" percentage={90} />
                <ProgressBar label="Pre-Colonial" percentage={60} />
                <ProgressBar label="Modern" percentage={45} />
              </View>
            </View>

            {/* Recent Activities */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleContainer}>
                  <Icon name="clock" size={10} color="#475569" />
                  <Text style={styles.sectionTitle}>Recent Activity</Text>
                </View>
              </View>
              <View style={styles.activitiesContainer}>
                <ActivityItem
                  time="2h"
                  activity="Completed Juan Luna lesson"
                  badge="+50"
                  badgeColor="#059669"
                />
                <ActivityItem
                  time="1d"
                  activity="Earned Art Explorer badge"
                  badge="New"
                  badgeColor="#d97706"
                />
                <ActivityItem
                  time="2d"
                  activity="High score in painting quiz"
                  badge="850"
                  badgeColor="#0284c7"
                />
              </View>
            </View>

            {/* Achievements */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleContainer}>
                  <Icon name="trophy" size={10} color="#475569" />
                  <Text style={styles.sectionTitle}>Achievements</Text>
                </View>
              </View>
              <View style={styles.achievementsContainer}>
                <AchievementItem
                  icon="medal"
                  title="Art Explorer"
                  description="10 lessons completed"
                  iconColor="#d97706"
                />
                <AchievementItem
                  icon="star"
                  title="Quiz Master"
                  description="5 perfect scores"
                  iconColor="#0284c7"
                />
                <AchievementItem
                  icon="fire"
                  title="Streak Keeper"
                  description="7-day streak"
                  iconColor="#dc2626"
                />
                <TouchableOpacity style={styles.viewAllButton} activeOpacity={0.7}>
                  <Text style={styles.viewAllButtonText}>View All</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#6C5CE7',
  },
  scrollView: {
    flex: 1,
  },
  backgroundGradient: {
    flex: 1,
    paddingTop: 10,
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  statsContainer: {
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  statsCard: {
    flex: 1,
    marginHorizontal: 4,
    height: 90,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  statsGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  statsIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  statsValue: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  statsLabel: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 9,
    fontWeight: '500',
    textAlign: 'center',
  },
  section: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 20,
    marginBottom: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    marginLeft: 6,
    letterSpacing: 0.5,
  },
  gamesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gameCard: {
    width: '48%',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  gameCardContent: {
    padding: 12,
    alignItems: 'center',
    minHeight: 140,
    justifyContent: 'space-between',
  },
  gameIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(91,33,182,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  gameTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    textAlign: 'center',
    marginBottom: 3,
  },
  gameDescription: {
    fontSize: 8,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 6,
    lineHeight: 10,
  },
  gameScore: {
    fontSize: 8,
    color: '#94a3b8',
    marginBottom: 6,
    fontWeight: '600',
  },
  gameButton: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  gameButtonText: {
    color: 'white',
    fontSize: 8,
    fontWeight: '700',
  },
  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickAction: {
    width: '48%',
  },
  quickActionContent: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(91,33,182,0.1)',
    minHeight: 70,
    justifyContent: 'center',
  },
  quickActionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(91,33,182,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  quickActionTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 2,
    textAlign: 'center',
  },
  quickActionSubtitle: {
    fontSize: 8,
    color: '#64748b',
    textAlign: 'center',
  },
  progressContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  progressItem: {
    marginBottom: 4,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  progressLabel: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  progressPercentage: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '700',
  },
  progressTrack: {
    height: 5,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  activitiesContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  activityItem: {
    flexDirection: 'row',
    paddingVertical: 4,
  },
  activityBorder: {
    width: 3,
    borderRadius: 2,
    marginRight: 10,
  },
  activityContent: {
    flex: 1,
  },
  activityTime: {
    fontSize: 8,
    color: '#94a3b8',
    marginBottom: 2,
    fontWeight: '600',
  },
  activityText: {
    fontSize: 10,
    color: '#64748b',
    marginBottom: 4,
    fontWeight: '500',
  },
  activityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  activityBadgeText: {
    color: 'white',
    fontSize: 8,
    fontWeight: '700',
  },
  achievementsContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  achievementIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  achievementContent: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 2,
  },
  achievementDescription: {
    fontSize: 9,
    color: '#64748b',
    fontWeight: '500',
  },
  viewAllButton: {
    borderWidth: 1,
    borderColor: '#6C5CE7',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: 'center',
    marginTop: 6,
  },
  viewAllButtonText: {
    color: '#6C5CE7',
    fontSize: 9,
    fontWeight: '700',
  },
});

export default Home;