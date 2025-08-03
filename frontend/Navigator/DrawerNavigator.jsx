import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Alert, ScrollView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth, USER_ROLES, PERMISSIONS } from '../Context/AuthContext';
import Home from '../Screens/HomeScreen';
import ChatBot from '../Screens/User/ChatScreen';
import MuseumExplorer from '../Screens/User/MuseumExplorer';
import LessonScreen from '../Screens/Lesson/LessonScreen';
import UploadScreen from '../Screens/Gallery/UploadScreen';
import AdminView from '../Screens/Gallery/AdminView';
import UserView from '../Screens/Gallery/UserView';
import ProfileScreen from '../Screens/ProfileScreen';
import UserRoleScreen from '../Screens/Admin/UserRoleScreen';
import AnnouncementScreen from '../Screens/User/AnnouncementScreen';
import QuizList from '../Screens/Quiz/QuizList';
import QuizForm from '../Screens/Quiz/QuizForm';
import QuizDetails from '../Screens/Quiz/QuizDetails';
import TakeQuiz from '../Screens/Quiz/TakeQuiz';
import QuizResults from '../Screens/Quiz/QuizResults';
import ArtStoryScreen from '../Screens/Teacher/ArtStoryScreen';
import QuestScreen from '../Screens/Teacher/QuestScreen';
import QuestDetails from '../Screens/Teacher/QuestDetails';
import StudentQuestScreen from '../Screens/User/StudentQuestScreen';
import QuestSubmissions from '../Screens/Teacher/QuestSubmission';
import AllLessonScreen from '../Screens/Lesson/AllLessonScreen';
import LessonDetailScreen from '../Screens/Lesson/LessonDetailScreen';
import ForumScreen from '../Screens/User/ForumScreen';
import PaintingGame from '../Screens/User/PaintingGame';
import RealReplicaGame from '../Screens/User/RealReplicaGame';
import AllArtStory from '../Screens/User/AllArtStory';
import SpoliariumStory from '../Screens/User/SpoliariumStory';
import TeacherDashboard from '../Screens/Teacher/TeacherDashboard';
import BasiRevoltStory from '../Screens/User/BasiRevoltStory';
import PlantingRiceStory from '../Screens/User/PlantingRiceStory';
import BloodCompactStory from '../Screens/User/BloodCompactStory';
// import LeaderboardScreen from '../Screens/User/LeaderBoardScreen';

const Drawer = createDrawerNavigator();

// Custom Header Component
const CustomHeader = ({ navigation, title }) => {
  const { user, getRoleDisplayName } = useAuth();
  
  return (
    <View style={styles.headerContainer}>
      <SafeAreaView style={styles.headerContent}>
        <TouchableOpacity 
          onPress={() => navigation.openDrawer()} 
          style={styles.menuButton}
        >
          <Ionicons name="menu" size={24} color="white" />
        </TouchableOpacity>
        
        <View style={styles.brandContainer}>
          <Text style={styles.brandText}>KulturaQuest</Text>
        </View>
        
        <View style={styles.rightSection}>
          <View style={styles.roleIndicator}>
            <Text style={styles.roleText}>{getRoleDisplayName()}</Text>
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons name="notifications" size={20} color="white" />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
};

// Profile Avatar Component
const ProfileAvatar = ({ user, size = 80 }) => {
  const initials = user?.first_name && user?.last_name 
    ? `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase()
    : user?.first_name 
      ? user.first_name.charAt(0).toUpperCase()
      : user?.last_name
        ? user.last_name.charAt(0).toUpperCase()
        : 'U';

  if (user?.profile_picture) {
    return (
      <Image 
        source={{ uri: user.profile_picture }} 
        style={[styles.profileImage, { width: size, height: size, borderRadius: size / 2 }]}
        onError={() => {
          // Fallback to initials if image fails to load
          console.log('Profile image failed to load');
        }}
      />
    );
  }

  return (
    <View style={[styles.profilePlaceholder, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.profileInitials, { fontSize: size * 0.4 }]}>
        {initials}
      </Text>
    </View>
  );
};

// UPDATED: Custom Drawer Content with Profile Display
const CustomDrawerContent = ({ navigation }) => {
  const { logout, user, getRoleDisplayName, getRoleMenuItems } = useAuth();

  // Get role-specific menu items
  const menuItems = getRoleMenuItems();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await logout();
          }
        }
      ]
    );
  };

  const handleProfilePress = () => {
    navigation.navigate('ProfileScreen');
  };

  // Get role-based color scheme
  const getRoleColor = () => {
    switch (user?.role) {
      case USER_ROLES.ADMIN:
        return '#dc2626'; // Red for admin
      case USER_ROLES.TEACHER:
        return '#059669'; // Green for teacher
      case USER_ROLES.STUDENT:
        return '#4f46e5'; // Blue for student
      default:
        return '#6b7280'; // Gray for unknown
    }
  };

  const roleColor = getRoleColor();

  return (
    <SafeAreaView style={styles.drawerContainer}>
      {/* Drawer Header with Profile */}
      <View style={[styles.drawerHeader, { backgroundColor: roleColor }]}>
        <TouchableOpacity 
          style={styles.profileContainer}
          onPress={handleProfilePress}
          activeOpacity={0.7}
        >
          <ProfileAvatar user={user} size={80} />
          <View style={styles.profileInfo}>
            <Text style={styles.userName}>
              {user?.first_name || user?.last_name 
                ? `${user?.first_name || ''} ${user?.last_name || ''}`.trim()
                : 'User'
              }
            </Text>
            <Text style={styles.userEmail}>
              {user?.email || 'No email provided'}
            </Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>{getRoleDisplayName()}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {/* Scrollable Menu Items */}
      <ScrollView 
        style={styles.menuScrollView}
        contentContainerStyle={styles.menuContainer}
        showsVerticalScrollIndicator={false}
      >
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={() => navigation.navigate(item.screen)}
          >
            <Ionicons name={item.icon} size={20} color={roleColor} />
            <Text style={styles.menuItemText}>{item.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Bottom Section - Logout */}
      <View style={styles.drawerFooter}>
        <View style={styles.userInfo}>
          <Text style={styles.userInfoText}>
            Logged in as {getRoleDisplayName()}
          </Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out" size={20} color="#ef4444" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const DrawerNavigator = () => {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={({ navigation }) => ({
        header: ({ route }) => (
          <CustomHeader navigation={navigation} title={route.name} />
        ),
        drawerStyle: {
          backgroundColor: 'transparent',
          width: 300,
        },
        overlayColor: 'rgba(0, 0, 0, 0.5)',
      })}
    >
      {/* Common screens */}
      <Drawer.Screen 
        name="Home" 
        component={Home}
        options={{
          title: 'Dashboard'
        }}
      />
      <Drawer.Screen 
        name="ProfileScreen" 
        component={ProfileScreen}
        options={{ 
          title: 'My Profile',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          )
        }}
      />
      <Drawer.Screen 
        name="QuestScreen" 
        component={QuestScreen}
      />
      
      {/* Student/Teacher screens */}
      <Drawer.Screen 
        name="MuseumExplorer" 
        component={MuseumExplorer}
      />
      <Drawer.Screen 
        name="TakeQuiz" 
        component={TakeQuiz}
      />
      <Drawer.Screen 
        name="QuizResults" 
        component={QuizResults}
      />
      <Drawer.Screen 
        name="ChatBot" 
        component={ChatBot}
      />
      <Drawer.Screen 
        name="Upload" 
        component={UploadScreen}
      />
      <Drawer.Screen 
        name="Lessons" 
        component={LessonScreen}
      />
      <Drawer.Screen 
        name="UserView" 
        component={UserView}
      />
      
      {/* Teacher-specific screens */}
      <Drawer.Screen 
        name="ArtStoryScreen" 
        component={ArtStoryScreen}
      />
      <Drawer.Screen 
        name="StudentQuestScreen" 
        component={StudentQuestScreen}
      />
      <Drawer.Screen 
        name="Upload Lessons" 
        component={LessonScreen}
      />
      <Drawer.Screen 
        name="AnnouncementScreen" 
        component={AnnouncementScreen}
      />
      <Drawer.Screen 
        name="QuizList" 
        component={QuizList}
      />
      <Drawer.Screen 
        name="QuizForm" 
        component={QuizForm}
      />
      <Drawer.Screen 
        name="QuizDetails" 
        component={QuizDetails}
      />
      {/* Admin-specific screens */}
      <Drawer.Screen 
        name="UserManagement" 
        component={UserRoleScreen}
      />
      <Drawer.Screen 
        name="AdminView" 
        component={AdminView}
      />
      <Drawer.Screen 
        name="QuestSubmission" 
        component={QuestSubmissions}
      />
      <Drawer.Screen 
        name="QuestDetails" 
        component={QuestDetails}
      />
      <Drawer.Screen 
        name="AllLessonScreen" 
        component={AllLessonScreen}
      />
      <Drawer.Screen 
        name="LessonDetailScreen" 
        component={LessonDetailScreen}
      />
      <Drawer.Screen 
        name="ForumScreen" 
        component={ForumScreen}
      />
      <Drawer.Screen 
        name="PaintingGame" 
        component={PaintingGame}
      />
      <Drawer.Screen 
        name="RealReplicaGame" 
        component={RealReplicaGame}
      />
      <Drawer.Screen 
        name="AllArtStory" 
        component={AllArtStory}
      />
      <Drawer.Screen 
        name="SpoliariumStory" 
        component={SpoliariumStory}
      />
      <Drawer.Screen 
        name="TeacherDashboard" 
        component={TeacherDashboard}
      />
      <Drawer.Screen 
        name="BasiRevoltStory" 
        component={BasiRevoltStory}
      />
      <Drawer.Screen 
        name="PlantingRiceStory" 
        component={PlantingRiceStory}
      />
      <Drawer.Screen 
        name="BloodCompactStory" 
        component={BloodCompactStory}
      />
      {/* <Drawer.Screen 
        name="LeaderboardScreen" 
        component={LeaderboardScreen}
      /> */}
    </Drawer.Navigator>
  );
};

// Placeholder screen component for screens that haven't been implemented yet
const PlaceholderScreen = ({ route }) => {
  const { getRoleDisplayName } = useAuth();
  
  return (
    <View style={styles.placeholderContainer}>
      <Ionicons name="construct" size={64} color="#6b7280" />
      <Text style={styles.placeholderTitle}>{route.name}</Text>
      <Text style={styles.placeholderSubtitle}>
        {getRoleDisplayName()} - This screen is coming soon!
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  // Header Styles
  headerContainer: {
    backgroundColor: 'rgba(31, 41, 55, 0.95)',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  menuButton: {
    padding: 4,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 16,
  },
  brandText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  roleIndicator: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  notificationButton: {
    position: 'relative',
    padding: 4,
  },
  notificationDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 8,
    height: 8,
    backgroundColor: '#ef4444',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'white',
  },

  // Profile Avatar Styles
  profileImage: {
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  profilePlaceholder: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitials: {
    color: 'white',
    fontWeight: '700',
    textAlign: 'center',
  },

  // Drawer Styles
  drawerContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  drawerHeader: {
    padding: 24,
    paddingBottom: 20,
  },
  profileContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    alignItems: 'center',
    marginTop: 12,
  },
  userName: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  userEmail: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    marginTop: 4,
    textAlign: 'center',
  },
  roleBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 8,
  },
  roleBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  menuScrollView: {
    flex: 1,
  },
  menuContainer: {
    paddingTop: 16,
    paddingBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  menuItemText: {
    marginLeft: 16,
    fontSize: 16,
    color: '#1f2937',
    fontWeight: '500',
  },
  drawerFooter: {
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    padding: 16,
  },
  userInfo: {
    marginBottom: 12,
  },
  userInfoText: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  logoutText: {
    marginLeft: 16,
    fontSize: 16,
    color: '#ef4444',
    fontWeight: '500',
  },

  // Placeholder styles
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  placeholderTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2937',
    marginTop: 16,
  },
  placeholderSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 8,
  },
});

export default DrawerNavigator;