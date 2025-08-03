import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Image } from 'react-native';
import { Card, Title, Paragraph, Chip } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { baseURL } from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';

const LeaderboardScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('daily');
  const [dailyLeaderboard, setDailyLeaderboard] = useState(null);
  const [weeklyLeaderboard, setWeeklyLeaderboard] = useState(null);
  const [userPosition, setUserPosition] = useState(null);
  const [topPerformers, setTopPerformers] = useState([]);
  const [error, setError] = useState(null);

  const fetchLeaderboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = await authToken.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      // Fetch all leaderboard data
      const [dailyRes, weeklyRes, userRes, topRes] = await Promise.all([
        fetch(`${baseURL}/leaderboard/daily`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${baseURL}/leaderboard/weekly`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${baseURL}/leaderboard/me`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${baseURL}/leaderboard/top-performers`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      // Check responses
      if (!dailyRes.ok) throw new Error('Failed to load daily leaderboard');
      if (!weeklyRes.ok) throw new Error('Failed to load weekly leaderboard');
      if (!userRes.ok) throw new Error('Failed to load user position');
      if (!topRes.ok) throw new Error('Failed to load top performers');

      // Parse responses
      const dailyData = await dailyRes.json();
      const weeklyData = await weeklyRes.json();
      const userData = await userRes.json();
      const topData = await topRes.json();

      setDailyLeaderboard(dailyData.data);
      setWeeklyLeaderboard(weeklyData.data);
      setUserPosition(userData.data);
      setTopPerformers(topData.data);
      
    } catch (error) {
      console.error('Leaderboard fetch error:', error);
      setError(error.message || 'Failed to load leaderboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboardData();
  }, []);

  const renderDailyLeaderboard = () => (
    <View style={styles.tabContent}>
      <Title style={styles.sectionTitle}>Today's Top Performers</Title>
      
      {dailyLeaderboard?.top_performers?.length > 0 ? (
        dailyLeaderboard.top_performers.map((item, index) => (
          <Card key={index} style={styles.leaderboardCard}>
            <Card.Content style={styles.leaderboardItem}>
              <View style={styles.positionContainer}>
                <Text style={styles.positionText}>{item.position}</Text>
              </View>
              <Image 
                source={item.user.profile_pic ? { uri: item.user.profile_pic } : require('../assets/default-profile.png')}
                style={styles.profileImage}
              />
              <View style={styles.userInfo}>
                <Text style={styles.userName}>
                  {item.user.first_name} {item.user.last_name}
                </Text>
                <Text style={styles.pointsText}>{item.points} points</Text>
              </View>
              {item.position === 1 && (
                <Icon name="crown" size={24} color="#FFD700" style={styles.crownIcon} />
              )}
            </Card.Content>
          </Card>
        ))
      ) : (
        <Text style={styles.noDataText}>No leaderboard data available for today</Text>
      )}
    </View>
  );

  const renderWeeklyLeaderboard = () => (
    <View style={styles.tabContent}>
      <Title style={styles.sectionTitle}>Weekly Leaderboard</Title>
      <Text style={styles.dateRange}>
        {weeklyLeaderboard?.start_date} to {weeklyLeaderboard?.end_date}
      </Text>
      
      {weeklyLeaderboard?.leaderboard?.length > 0 ? (
        weeklyLeaderboard.leaderboard.map((item, index) => (
          <Card key={index} style={styles.leaderboardCard}>
            <Card.Content style={styles.leaderboardItem}>
              <View style={styles.positionContainer}>
                <Text style={styles.positionText}>{index + 1}</Text>
              </View>
              <Image 
                source={item.user.profile_pic ? { uri: item.user.profile_pic } : require('../assets/default-profile.png')}
                style={styles.profileImage}
              />
              <View style={styles.userInfo}>
                <Text style={styles.userName}>
                  {item.user.first_name} {item.user.last_name}
                </Text>
                <Text style={styles.pointsText}>{item.points} points</Text>
              </View>
              {index < 3 && (
                <Icon 
                  name="medal" 
                  size={24} 
                  color={index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : '#CD7F32'} 
                  style={styles.medalIcon} 
                />
              )}
            </Card.Content>
          </Card>
        ))
      ) : (
        <Text style={styles.noDataText}>No weekly leaderboard data available</Text>
      )}
    </View>
  );

  const renderUserPosition = () => (
    <View style={styles.tabContent}>
      <Title style={styles.sectionTitle}>Your Position</Title>
      
      <Card style={styles.userCard}>
        <Card.Content>
          <View style={styles.userHeader}>
            <Image 
              source={userPosition?.user?.profile_pic ? { uri: userPosition.user.profile_pic } : require('../assets/default-profile.png')}
              style={styles.userProfileImage}
            />
            <Text style={styles.userNameLarge}>
              {userPosition?.user || 'Your Position'}
            </Text>
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Daily Rank</Text>
              <Text style={styles.statValue}>
                {userPosition?.daily?.position ? `#${userPosition.daily.position}` : 'N/A'}
              </Text>
              <Text style={styles.statSubtext}>{userPosition?.daily?.points || 0} points</Text>
            </View>

            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Weekly Rank</Text>
              <Text style={styles.statValue}>
                {userPosition?.weekly?.position ? `#${userPosition.weekly.position}` : 'N/A'}
              </Text>
              <Text style={styles.statSubtext}>{userPosition?.weekly?.points || 0} points</Text>
            </View>

            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Total Awards</Text>
              <Text style={styles.statValue}>{userPosition?.total_awards || 0}</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      <Title style={styles.sectionTitle}>All-Time Top Performers</Title>
      {topPerformers.length > 0 ? (
        topPerformers.map((user, index) => (
          <Card key={index} style={styles.topPerformerCard}>
            <Card.Content style={styles.leaderboardItem}>
              <View style={styles.positionContainer}>
                <Text style={styles.positionText}>{index + 1}</Text>
              </View>
              <Image 
                source={user.profile_pic ? { uri: user.profile_pic } : require('../assets/default-profile.png')}
                style={styles.profileImage}
              />
              <View style={styles.userInfo}>
                <Text style={styles.userName}>
                  {user.first_name} {user.last_name}
                </Text>
                <Text style={styles.pointsText}>{user.total_points} points</Text>
                <Text style={styles.awardsText}>{user.total_awards} awards</Text>
              </View>
            </Card.Content>
          </Card>
        ))
      ) : (
        <Text style={styles.noDataText}>No top performers data available</Text>
      )}
    </View>
  );

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'daily': return renderDailyLeaderboard();
      case 'weekly': return renderWeeklyLeaderboard();
      case 'me': return renderUserPosition();
      default: return renderDailyLeaderboard();
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6200ee" />
        <Text style={styles.loadingText}>Loading leaderboard...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="alert-circle" size={50} color="#ff4444" />
        <Text style={styles.errorText}>Error Loading Leaderboard</Text>
        <Text style={styles.errorDetail}>{error}</Text>
        <Button 
          mode="contained" 
          onPress={fetchLeaderboardData}
          style={styles.retryButton}
          labelStyle={styles.buttonLabel}
        >
          Retry
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Tab Navigation */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={styles.tabContainer}
      >
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'daily' && styles.activeTab]}
          onPress={() => setActiveTab('daily')}
        >
          <Icon 
            name="calendar-today" 
            size={20} 
            color={activeTab === 'daily' ? '#ffffff' : '#6200ee'} 
          />
          <Text style={[styles.tabText, activeTab === 'daily' && styles.activeTabText]}>
            Daily
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'weekly' && styles.activeTab]}
          onPress={() => setActiveTab('weekly')}
        >
          <Icon 
            name="calendar-week" 
            size={20} 
            color={activeTab === 'weekly' ? '#ffffff' : '#6200ee'} 
          />
          <Text style={[styles.tabText, activeTab === 'weekly' && styles.activeTabText]}>
            Weekly
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'me' && styles.activeTab]}
          onPress={() => setActiveTab('me')}
        >
          <Icon 
            name="account" 
            size={20} 
            color={activeTab === 'me' ? '#ffffff' : '#6200ee'} 
          />
          <Text style={[styles.tabText, activeTab === 'me' && styles.activeTabText]}>
            My Stats
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Main Content */}
      <ScrollView style={styles.contentContainer}>
        {renderActiveTab()}
        <View style={styles.spacer} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  loadingText: {
    marginTop: 20,
    color: '#6200ee',
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ff4444',
    marginTop: 10,
  },
  errorDetail: {
    fontSize: 14,
    color: '#555555',
    marginTop: 5,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#6200ee',
    borderRadius: 4,
  },
  buttonLabel: {
    color: '#ffffff',
  },
  tabContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5,
    borderRadius: 20,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#6200ee',
  },
  activeTab: {
    backgroundColor: '#6200ee',
  },
  tabText: {
    marginLeft: 5,
    color: '#6200ee',
  },
  activeTabText: {
    color: '#ffffff',
  },
  contentContainer: {
    flex: 1,
    padding: 10,
  },
  tabContent: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333333',
    marginLeft: 5,
  },
  dateRange: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 15,
    marginLeft: 5,
  },
  leaderboardCard: {
    marginBottom: 10,
    borderRadius: 8,
    elevation: 2,
  },
  leaderboardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  positionContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6200ee',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  positionText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
  },
  pointsText: {
    fontSize: 14,
    color: '#6200ee',
    marginTop: 2,
  },
  awardsText: {
    fontSize: 12,
    color: '#888888',
    marginTop: 2,
  },
  crownIcon: {
    marginLeft: 10,
  },
  medalIcon: {
    marginLeft: 10,
  },
  noDataText: {
    fontSize: 16,
    color: '#888888',
    textAlign: 'center',
    marginTop: 20,
  },
  userCard: {
    marginBottom: 20,
    borderRadius: 8,
    elevation: 2,
    backgroundColor: '#f3e5f5',
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  userProfileImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 15,
  },
  userNameLarge: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 14,
    color: '#666666',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6200ee',
    marginTop: 5,
  },
  statSubtext: {
    fontSize: 12,
    color: '#888888',
  },
  topPerformerCard: {
    marginBottom: 10,
    borderRadius: 8,
    elevation: 1,
  },
  spacer: {
    height: 20,
  },
});

export default LeaderboardScreen;