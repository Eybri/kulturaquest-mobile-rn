import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Dimensions } from 'react-native';
import { Card, Title, Paragraph, Chip, DataTable, Button } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { LineChart, BarChart, PieChart, ProgressChart } from 'react-native-chart-kit';
import { Calendar, CalendarList, Agenda } from 'react-native-calendars';
import { baseURL } from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';

const screenWidth = Dimensions.get('window').width;

const TeacherDashboardScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState(null);
  const [error, setError] = useState(null);

  // Chart configuration
  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(98, 0, 238, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#6200ee'
    }
  };

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = await authToken.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      // Fetch all dashboard endpoints
      const endpoints = [
        'overview',
        'engagement',
        'quest-performance',
        'learning-progress',
        'student-distribution',
        'recent-activity',
        'art-trends',
        'category-distribution',
        'time-series'
      ];

      const responses = await Promise.all(
        endpoints.map(endpoint => 
          fetch(`${baseURL}/teacher-dashboard/${endpoint}`, { headers })
            .then(res => res.json())
            .catch(err => {
              console.error(`Error fetching ${endpoint}:`, err);
              return { success: false, error: err.message };
            })
        )
      );

      // Combine all responses into a single dashboard data object
      const combinedData = {
        overview: responses[0].data,
        engagement: responses[1].data,
        questPerformance: responses[2].data,
        learningProgress: responses[3].data,
        studentDistribution: responses[4].data,
        recentActivity: responses[5].data,
        artTrends: responses[6].data,
        categoryDistribution: responses[7].data,
        timeSeries: responses[8].data
      };

      setDashboardData(combinedData);
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      setError(error.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Render loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6200ee" />
        <Text style={styles.loadingText}>Loading Dashboard...</Text>
      </View>
    );
  }

  // Render error state
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="alert-circle" size={50} color="#ff4444" />
        <Text style={styles.errorText}>Error Loading Dashboard</Text>
        <Text style={styles.errorDetail}>{error}</Text>
        <Button 
          mode="contained" 
          onPress={fetchDashboardData}
          style={styles.retryButton}
          labelStyle={styles.buttonLabel}
        >
          Retry
        </Button>
      </View>
    );
  }

  // Render empty state
  if (!dashboardData) {
    return (
      <View style={styles.emptyContainer}>
        <Icon name="database" size={50} color="#888888" />
        <Text style={styles.emptyText}>No dashboard data available</Text>
        <Button 
          mode="contained" 
          onPress={fetchDashboardData}
          style={styles.retryButton}
          labelStyle={styles.buttonLabel}
        >
          Refresh
        </Button>
      </View>
    );
  }

  // Render Overview Tab
  const renderOverview = () => (
    <View style={styles.tabContent}>
      <Title style={styles.sectionTitle}>Dashboard Summary</Title>
      
      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Card.Content>
            <View style={styles.statHeader}>
              <Icon name="sword-cross" size={24} color="#6200ee" />
              <Text style={styles.statLabel}>Total Quests</Text>
            </View>
            <Text style={styles.statValue}>{dashboardData.overview.summary.quests}</Text>
            <Text style={styles.statSubtext}>{dashboardData.overview.summary.activeQuests} active</Text>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content>
            <View style={styles.statHeader}>
              <Icon name="book-open" size={24} color="#6200ee" />
              <Text style={styles.statLabel}>Lessons</Text>
            </View>
            <Text style={styles.statValue}>{dashboardData.overview.summary.lessons}</Text>
          </Card.Content>
        </Card>
      </View>

      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Card.Content>
            <View style={styles.statHeader}>
              <Icon name="account-group" size={24} color="#6200ee" />
              <Text style={styles.statLabel}>Students</Text>
            </View>
            <Text style={styles.statValue}>{dashboardData.overview.summary.students}</Text>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content>
            <View style={styles.statHeader}>
              <Icon name="file-upload" size={24} color="#6200ee" />
              <Text style={styles.statLabel}>Submissions</Text>
            </View>
            <Text style={styles.statValue}>{dashboardData.overview.summary.submissions}</Text>
            <Text style={styles.statSubtext}>{dashboardData.overview.summary.pendingSubmissions} pending</Text>
          </Card.Content>
        </Card>
      </View>

      <Title style={styles.sectionTitle}>Quick Stats</Title>
      <Card style={styles.chartCard}>
        <Card.Content>
          <View style={styles.chartRow}>
            <View style={styles.progressChartContainer}>
              <Text style={styles.chartTitle}>Avg Participation</Text>
              <ProgressChart
                data={{
                  labels: ["Participation"],
                  data: [dashboardData.overview.quickStats.avgStudentParticipation / 100]
                }}
                width={screenWidth - 40}
                height={120}
                strokeWidth={16}
                radius={32}
                chartConfig={chartConfig}
                hideLegend={false}
                style={styles.progressChart}
              />
            </View>

            <View style={styles.quickStat}>
              <Text style={styles.quickStatLabel}>Completion Rate</Text>
              <Text style={styles.quickStatValue}>
                {dashboardData.overview.quickStats.completionRate.toFixed(1)}%
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {dashboardData.overview.quickStats.topPerformingStudent && (
        <Card style={styles.highlightCard}>
          <Card.Content>
            <View style={styles.highlightHeader}>
              <Icon name="trophy" size={24} color="#FFD700" />
              <Text style={styles.highlightTitle}>Top Performer</Text>
            </View>
            <Text style={styles.highlightText}>
              {dashboardData.overview.quickStats.topPerformingStudent.student.first_name}{' '}
              {dashboardData.overview.quickStats.topPerformingStudent.student.last_name}
            </Text>
            <Text style={styles.highlightSubtext}>
              {dashboardData.overview.quickStats.topPerformingStudent.totalPoints} points across{' '}
              {dashboardData.overview.quickStats.topPerformingStudent.count} submissions
            </Text>
          </Card.Content>
        </Card>
      )}
    </View>
  );

  // Render Engagement Tab
  const renderEngagement = () => (
    <View style={styles.tabContent}>
      <Title style={styles.sectionTitle}>Student Engagement</Title>
      
      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>Engagement by Quest Difficulty</Title>
          <BarChart
            data={{
              labels: dashboardData.engagement.difficultyEngagement.map(item => item._id),
              datasets: [{
                data: dashboardData.engagement.difficultyEngagement.map(item => item.avgParticipants)
              }]
            }}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            verticalLabelRotation={30}
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>Weekly Engagement Trends</Title>
          <LineChart
            data={{
              labels: dashboardData.engagement.weeklyTrends.map(item => `${item._id.week}/${item._id.year}`),
              datasets: [{
                data: dashboardData.engagement.weeklyTrends.map(item => item.count)
              }]
            }}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      <Title style={styles.sectionTitle}>Engagement Heatmap</Title>
      <Card style={styles.calendarCard}>
        <Card.Content>
          <Calendar
            markingType={'period'}
            markedDates={generateHeatmapData(dashboardData.engagement.heatmapData)}
            theme={{
              calendarBackground: '#ffffff',
              todayTextColor: '#6200ee',
              dayTextColor: '#2d4150',
              textDisabledColor: '#d9e1e8'
            }}
            style={styles.calendar}
          />
        </Card.Content>
      </Card>
    </View>
  );

  // Render Quest Performance Tab
  const renderQuestPerformance = () => (
    <View style={styles.tabContent}>
      <Title style={styles.sectionTitle}>Quest Performance</Title>
      
      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>Completion Rates</Title>
          <BarChart
            data={{
              labels: dashboardData.questPerformance.performanceData.map(item => item.title.substring(0, 15) + (item.title.length > 15 ? '...' : '')),
              datasets: [{
                data: dashboardData.questPerformance.performanceData.map(item => item.completionRate)
              }]
            }}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            verticalLabelRotation={30}
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>Performance by Difficulty</Title>
          <PieChart
            data={dashboardData.questPerformance.difficultyPerformance.map(item => ({
              name: item._id,
              population: item.avgCompletion * 100,
              color: getColorForDifficulty(item._id),
              legendFontColor: '#7F7F7F',
              legendFontSize: 15
            }))}
            width={screenWidth - 40}
            height={200}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      <Title style={styles.sectionTitle}>Quest Comparison</Title>
      <DataTable>
        <DataTable.Header>
          <DataTable.Title>Quest</DataTable.Title>
          <DataTable.Title numeric>Type</DataTable.Title>
          <DataTable.Title numeric>Participants</DataTable.Title>
          <DataTable.Title numeric>Completion</DataTable.Title>
        </DataTable.Header>

        {dashboardData.questPerformance.performanceData.slice(0, 5).map((quest, index) => (
          <DataTable.Row key={index}>
            <DataTable.Cell>{quest.title}</DataTable.Cell>
            <DataTable.Cell numeric>{quest.quest_type}</DataTable.Cell>
            <DataTable.Cell numeric>{quest.participantCount}</DataTable.Cell>
            <DataTable.Cell numeric>{quest.completionRate.toFixed(1)}%</DataTable.Cell>
          </DataTable.Row>
        ))}
      </DataTable>
    </View>
  );

  // Render Learning Progress Tab
  const renderLearningProgress = () => (
    <View style={styles.tabContent}>
      <Title style={styles.sectionTitle}>Learning Progress</Title>
      
      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>Skill Progression</Title>
          <LineChart
            data={{
              labels: dashboardData.learningProgress.skillProgression.map(item => item._id),
              datasets: [{
                data: dashboardData.learningProgress.skillProgression.map(item => item.avgPoints)
              }]
            }}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      <Title style={styles.sectionTitle}>Recent Quiz Performance</Title>
      {dashboardData.learningProgress.quizPerformance.map((quiz, index) => (
        <Card key={index} style={styles.quizCard}>
          <Card.Content>
            <Text style={styles.quizTitle}>{quiz.quiz.title}</Text>
            <View style={styles.quizStats}>
              <View style={styles.quizStat}>
                <Text style={styles.quizStatLabel}>Avg Score</Text>
                <Text style={styles.quizStatValue}>{(quiz.avgScore * 100).toFixed(1)}%</Text>
              </View>
              <View style={styles.quizStat}>
                <Text style={styles.quizStatLabel}>High Score</Text>
                <Text style={styles.quizStatValue}>{(quiz.highScore * 100).toFixed(1)}%</Text>
              </View>
              <View style={styles.quizStat}>
                <Text style={styles.quizStatLabel}>Low Score</Text>
                <Text style={styles.quizStatValue}>{(quiz.lowScore * 100).toFixed(1)}%</Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      ))}
    </View>
  );

  // Render Student Distribution Tab
  const renderStudentDistribution = () => (
    <View style={styles.tabContent}>
      <Title style={styles.sectionTitle}>Student Distribution</Title>
      
      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>Age Distribution</Title>
          <BarChart
            data={{
              labels: dashboardData.studentDistribution.ageDistribution.map(item => item._id.toString()),
              datasets: [{
                data: dashboardData.studentDistribution.ageDistribution.map(item => item.count)
              }]
            }}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>Performance Tiers</Title>
          <PieChart
            data={dashboardData.studentDistribution.performanceTiers.map((tier, index) => ({
              name: getTierName(index, tier._id),
              population: tier.count,
              color: getTierColor(index),
              legendFontColor: '#7F7F7F',
              legendFontSize: 15
            }))}
            width={screenWidth - 40}
            height={200}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            style={styles.chart}
          />
        </Card.Content>
      </Card>
    </View>
  );

  // Render Recent Activity Tab
  const renderRecentActivity = () => (
    <View style={styles.tabContent}>
      <Title style={styles.sectionTitle}>Recent Activity</Title>
      
      <Title style={styles.subsectionTitle}>Submissions</Title>
      {dashboardData.recentActivity.submissions.map((submission, index) => (
        <Card key={`sub-${index}`} style={styles.activityCard}>
          <Card.Content>
            <View style={styles.activityHeader}>
              <Icon name="file-upload" size={20} color="#4CAF50" />
              <Text style={styles.activityTitle}>{submission.quest_id.title}</Text>
              <Chip icon={getStatusIcon(submission.status)} style={styles.statusChip}>
                {submission.status}
              </Chip>
            </View>
            <Text style={styles.activityText}>
              {submission.student_id.first_name} {submission.student_id.last_name}
            </Text>
            <Text style={styles.activityDate}>
              {new Date(submission.submitted_at).toLocaleString()}
            </Text>
          </Card.Content>
        </Card>
      ))}

      <Title style={styles.subsectionTitle}>Participations</Title>
      {dashboardData.recentActivity.participations.map((participation, index) => (
        <Card key={`part-${index}`} style={styles.activityCard}>
          <Card.Content>
            <View style={styles.activityHeader}>
              <Icon name="account-plus" size={20} color="#2196F3" />
              <Text style={styles.activityTitle}>{participation.quest_id.title}</Text>
            </View>
            <Text style={styles.activityText}>
              {participation.student_id.first_name} {participation.student_id.last_name}
            </Text>
            <Text style={styles.activityDate}>
              {new Date(participation.joined_at).toLocaleString()}
            </Text>
          </Card.Content>
        </Card>
      ))}
    </View>
  );

  // Render Art Trends Tab
  const renderArtTrends = () => (
    <View style={styles.tabContent}>
      <Title style={styles.sectionTitle}>Art Medium Trends</Title>
      
      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>Medium Popularity</Title>
          <BarChart
            data={{
              labels: dashboardData.artTrends.mediumUsage.map(item => item._id),
              datasets: [{
                data: dashboardData.artTrends.mediumUsage.map(item => item.count)
              }]
            }}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            verticalLabelRotation={30}
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>Performance by Medium</Title>
          <LineChart
            data={{
              labels: dashboardData.artTrends.mediumPerformance.map(item => item._id),
              datasets: [
                {
                  data: dashboardData.artTrends.mediumPerformance.map(item => item.avgScore),
                  color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`
                },
                {
                  data: dashboardData.artTrends.mediumPerformance.map(item => item.completionRate * 100),
                  color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`
                }
              ],
              legend: ["Avg Score", "Completion Rate"]
            }}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
          />
        </Card.Content>
      </Card>
    </View>
  );

  // Render Category Distribution Tab
  const renderCategoryDistribution = () => (
    <View style={styles.tabContent}>
      <Title style={styles.sectionTitle}>Category Distribution</Title>
      
      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>Quest Categories</Title>
          <PieChart
            data={dashboardData.categoryDistribution.questCategories.map(item => ({
              name: item._id || 'Uncategorized',
              population: item.count,
              color: getRandomColor(),
              legendFontColor: '#7F7F7F',
              legendFontSize: 15
            }))}
            width={screenWidth - 40}
            height={200}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>Lesson Categories</Title>
          <PieChart
            data={dashboardData.categoryDistribution.lessonCategories.map(item => ({
              name: item._id || 'Uncategorized',
              population: item.count,
              color: getRandomColor(),
              legendFontColor: '#7F7F7F',
              legendFontSize: 15
            }))}
            width={screenWidth - 40}
            height={200}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            style={styles.chart}
          />
        </Card.Content>
      </Card>
    </View>
  );

  // Render Time Series Tab
  const renderTimeSeries = () => (
    <View style={styles.tabContent}>
      <Title style={styles.sectionTitle}>Time Series Analytics</Title>
      
      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>Participation Trends</Title>
          <LineChart
            data={{
              labels: dashboardData.timeSeries.participationTrends.map(item => `${item._id.month}/${item._id.year}`),
              datasets: [{
                data: dashboardData.timeSeries.participationTrends.map(item => item.count)
              }]
            }}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      <Card style={styles.chartCard}>
        <Card.Content>
          <Title>Submission Trends</Title>
          <LineChart
            data={{
              labels: dashboardData.timeSeries.submissionTrends.map(item => `${item._id.month}/${item._id.year}`),
              datasets: [
                {
                  data: dashboardData.timeSeries.submissionTrends.map(item => item.count),
                  color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`
                },
                {
                  data: dashboardData.timeSeries.submissionTrends.map(item => item.avgPoints),
                  color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`
                }
              ],
              legend: ["Submissions", "Avg Points"]
            }}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
          />
        </Card.Content>
      </Card>
    </View>
  );

  // Helper functions
  const getColorForDifficulty = (difficulty) => {
    switch (difficulty) {
      case 'easy': return '#4CAF50';
      case 'intermediate': return '#FFC107';
      case 'hard': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getTierName = (index, id) => {
    if (id === 'Other') return 'Other';
    const ranges = ['0-50%', '51-70%', '71-85%', '86-100%'];
    return ranges[index] || `Tier ${index + 1}`;
  };

  const getTierColor = (index) => {
    const colors = ['#F44336', '#FF9800', '#FFC107', '#4CAF50'];
    return colors[index] || '#9E9E9E';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return 'check';
      case 'pending': return 'clock';
      case 'rejected': return 'close';
      default: return 'help';
    }
  };

  const getRandomColor = () => {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  };

  const generateHeatmapData = (data) => {
    // This would convert your backend heatmap data to the format expected by react-native-calendars
    // For now, we'll return sample data
    const markedDates = {};
    const now = new Date();
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      markedDates[dateStr] = {
        startingDay: i === 0,
        endingDay: i === 29,
        color: i % 5 === 0 ? '#6200ee' : '#b39ddb',
        textColor: 'white'
      };
    }
    
    return markedDates;
  };

  // Render the active tab content
  const renderActiveTab = () => {
    switch (activeTab) {
      case 'overview': return renderOverview();
      case 'engagement': return renderEngagement();
      case 'quest-performance': return renderQuestPerformance();
      case 'learning-progress': return renderLearningProgress();
      case 'student-distribution': return renderStudentDistribution();
      case 'recent-activity': return renderRecentActivity();
      case 'art-trends': return renderArtTrends();
      case 'category-distribution': return renderCategoryDistribution();
      case 'time-series': return renderTimeSeries();
      default: return renderOverview();
    }
  };

  return (
    <View style={styles.container}>
      {/* Tab Navigation */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={styles.tabContainer}
        contentContainerStyle={styles.tabContentContainer}
      >
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
          onPress={() => setActiveTab('overview')}
        >
          <Icon 
            name="view-dashboard" 
            size={20} 
            color={activeTab === 'overview' ? '#ffffff' : '#6200ee'} 
          />
          <Text style={[styles.tabText, activeTab === 'overview' && styles.activeTabText]}>
            Overview
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'engagement' && styles.activeTab]}
          onPress={() => setActiveTab('engagement')}
        >
          <Icon 
            name="account-group" 
            size={20} 
            color={activeTab === 'engagement' ? '#ffffff' : '#6200ee'} 
          />
          <Text style={[styles.tabText, activeTab === 'engagement' && styles.activeTabText]}>
            Engagement
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'quest-performance' && styles.activeTab]}
          onPress={() => setActiveTab('quest-performance')}
        >
          <Icon 
            name="sword-cross" 
            size={20} 
            color={activeTab === 'quest-performance' ? '#ffffff' : '#6200ee'} 
          />
          <Text style={[styles.tabText, activeTab === 'quest-performance' && styles.activeTabText]}>
            Quests
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'learning-progress' && styles.activeTab]}
          onPress={() => setActiveTab('learning-progress')}
        >
          <Icon 
            name="school" 
            size={20} 
            color={activeTab === 'learning-progress' ? '#ffffff' : '#6200ee'} 
          />
          <Text style={[styles.tabText, activeTab === 'learning-progress' && styles.activeTabText]}>
            Progress
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'student-distribution' && styles.activeTab]}
          onPress={() => setActiveTab('student-distribution')}
        >
          <Icon 
            name="account-multiple" 
            size={20} 
            color={activeTab === 'student-distribution' ? '#ffffff' : '#6200ee'} 
          />
          <Text style={[styles.tabText, activeTab === 'student-distribution' && styles.activeTabText]}>
            Students
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'recent-activity' && styles.activeTab]}
          onPress={() => setActiveTab('recent-activity')}
        >
          <Icon 
            name="clock" 
            size={20} 
            color={activeTab === 'recent-activity' ? '#ffffff' : '#6200ee'} 
          />
          <Text style={[styles.tabText, activeTab === 'recent-activity' && styles.activeTabText]}>
            Activity
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'art-trends' && styles.activeTab]}
          onPress={() => setActiveTab('art-trends')}
        >
          <Icon 
            name="palette" 
            size={20} 
            color={activeTab === 'art-trends' ? '#ffffff' : '#6200ee'} 
          />
          <Text style={[styles.tabText, activeTab === 'art-trends' && styles.activeTabText]}>
            Art Trends
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'category-distribution' && styles.activeTab]}
          onPress={() => setActiveTab('category-distribution')}
        >
          <Icon 
            name="shape" 
            size={20} 
            color={activeTab === 'category-distribution' ? '#ffffff' : '#6200ee'} 
          />
          <Text style={[styles.tabText, activeTab === 'category-distribution' && styles.activeTabText]}>
            Categories
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'time-series' && styles.activeTab]}
          onPress={() => setActiveTab('time-series')}
        >
          <Icon 
            name="chart-line" 
            size={20} 
            color={activeTab === 'time-series' ? '#ffffff' : '#6200ee'} 
          />
          <Text style={[styles.tabText, activeTab === 'time-series' && styles.activeTabText]}>
            Trends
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
  },
  emptyText: {
    fontSize: 16,
    color: '#888888',
    marginTop: 10,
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
  tabContentContainer: {
    paddingHorizontal: 10,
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
  subsectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 10,
    color: '#555555',
    marginLeft: 5,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 5,
    borderRadius: 8,
    elevation: 2,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  statLabel: {
    marginLeft: 5,
    fontSize: 14,
    color: '#555555',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#6200ee',
  },
  statSubtext: {
    fontSize: 12,
    color: '#888888',
  },
  chartCard: {
    marginBottom: 15,
    borderRadius: 8,
    elevation: 2,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 8,
  },
  progressChartContainer: {
    flex: 1,
  },
  progressChart: {
    marginVertical: 8,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#555555',
    textAlign: 'center',
    marginBottom: 5,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickStat: {
    marginLeft: 20,
    alignItems: 'center',
  },
  quickStatLabel: {
    fontSize: 14,
    color: '#555555',
  },
  quickStatValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6200ee',
    marginTop: 5,
  },
  highlightCard: {
    marginBottom: 15,
    borderRadius: 8,
    elevation: 2,
    backgroundColor: '#f3e5f5',
  },
  highlightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  highlightTitle: {
    marginLeft: 5,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6200ee',
  },
  highlightText: {
    fontSize: 16,
    color: '#333333',
  },
  highlightSubtext: {
    fontSize: 14,
    color: '#555555',
    marginTop: 5,
  },
  calendarCard: {
    marginBottom: 15,
    borderRadius: 8,
    elevation: 2,
  },
  calendar: {
    borderRadius: 8,
  },
  quizCard: {
    marginBottom: 10,
    borderRadius: 8,
    elevation: 2,
  },
  quizTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 10,
  },
  quizStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quizStat: {
    alignItems: 'center',
  },
  quizStatLabel: {
    fontSize: 12,
    color: '#555555',
  },
  quizStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6200ee',
    marginTop: 5,
  },
  activityCard: {
    marginBottom: 10,
    borderRadius: 8,
    elevation: 2,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  activityTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginLeft: 5,
  },
  activityText: {
    fontSize: 14,
    color: '#555555',
  },
  activityDate: {
    fontSize: 12,
    color: '#888888',
    marginTop: 2,
  },
  statusChip: {
    alignSelf: 'flex-start',
  },
  spacer: {
    height: 20,
  },
});

export default TeacherDashboardScreen;