import React, { createContext, useContext, useEffect, useState } from 'react';
import { authToken } from '../utils/authToken';

const AuthContext = createContext({});

// Define user roles
export const USER_ROLES = {
  STUDENT: 'student',
  TEACHER: 'teacher',
  ADMIN: 'admin'
};

// Define permissions for each role
export const PERMISSIONS = {
  // Student permissions
  ACCESS_GAMES: 'access_games',
  ACCESS_LESSONS: 'access_lessons',
  SUBMIT_ARTWORK: 'submit_artwork',
  VIEW_PROGRESS: 'view_progress',
  VIEW_LEADERBOARD: 'view_leaderboard',
  
  // Teacher permissions
  UPLOAD_LESSONS: 'upload_lessons',
  REVIEW_ARTWORKS: 'review_artworks',
  CREATE_QUESTS: 'create_quests',
  MODERATE_CONTENT: 'moderate_content',
  VIEW_STUDENT_PROGRESS: 'view_student_progress',
  
  // Admin permissions (management only)
  MANAGE_USERS: 'manage_users',
  MANAGE_ROLES: 'manage_roles',
  SYSTEM_MONITORING: 'system_monitoring',
  UPDATE_CONTENT: 'update_content',
  MANAGE_DATABASE: 'manage_database',
  MANAGE_SETTINGS: 'manage_settings'
};

// Role-based permissions mapping - FIXED: Admin only gets management permissions
const ROLE_PERMISSIONS = {
  [USER_ROLES.STUDENT]: [
    PERMISSIONS.ACCESS_GAMES,
    PERMISSIONS.ACCESS_LESSONS,
    PERMISSIONS.SUBMIT_ARTWORK,
    PERMISSIONS.VIEW_PROGRESS,
    PERMISSIONS.VIEW_LEADERBOARD
  ],
  [USER_ROLES.TEACHER]: [
    // Teachers have all student permissions plus additional ones
    PERMISSIONS.ACCESS_GAMES,
    PERMISSIONS.ACCESS_LESSONS,
    PERMISSIONS.SUBMIT_ARTWORK,
    PERMISSIONS.VIEW_PROGRESS,
    PERMISSIONS.VIEW_LEADERBOARD,
    PERMISSIONS.UPLOAD_LESSONS,
    PERMISSIONS.REVIEW_ARTWORKS,
    PERMISSIONS.CREATE_QUESTS,
    PERMISSIONS.MODERATE_CONTENT,
    PERMISSIONS.VIEW_STUDENT_PROGRESS
  ],
  [USER_ROLES.ADMIN]: [
    // Admins ONLY have management permissions - no student/teacher access
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.MANAGE_ROLES,
    PERMISSIONS.SYSTEM_MONITORING,
    PERMISSIONS.UPDATE_CONTENT,
    PERMISSIONS.MANAGE_DATABASE,
    PERMISSIONS.MANAGE_SETTINGS
  ]
};

// Define role-specific menu items
export const ROLE_MENU_ITEMS = {
  [USER_ROLES.STUDENT]: [
    { 
      name: 'Dashboard', 
      icon: 'home', 
      screen: 'Home',
      permission: PERMISSIONS.ACCESS_LESSONS
    },
    { 
      name: 'My Profile', 
      icon: 'person', 
      screen: 'ProfileScreen',
      permission: PERMISSIONS.ACCESS_LESSONS
    },
    { 
      name: 'Games', 
      icon: 'game-controller', 
      screen: 'Games',
      permission: PERMISSIONS.ACCESS_GAMES
    },
    { 
      name: 'Lessons', 
      icon: 'book', 
      screen: 'Lessons',
      permission: PERMISSIONS.ACCESS_LESSONS
    },
    { 
      name: 'Art Gallery', 
      icon: 'images', 
      screen: 'UserView',
      permission: PERMISSIONS.SUBMIT_ARTWORK
    },
    { 
      name: 'Quiz', 
      icon: 'stats-chart', 
      screen: 'QuizList',
      permission: PERMISSIONS.VIEW_PROGRESS
    },
    { 
      name: 'Leaderboard', 
      icon: 'trophy', 
      screen: 'Leaderboard',
      permission: PERMISSIONS.VIEW_LEADERBOARD
    },
    { 
      name: 'Museum Explorer', 
      icon: 'library', 
      screen: 'MuseumExplorer',
      permission: PERMISSIONS.ACCESS_LESSONS
    },
    //   { 
    //   name: 'Leaderboard', 
    //   icon: 'bar-chart', 
    //   screen: 'LeaderboardScreen',
    //   permission: PERMISSIONS.ACCESS_LESSONS
    // },
    // { 
    //   name: 'Help Center', 
    //   icon: 'help-circle', 
    //   screen: 'Help',
    //   permission: null
    // }
  ],
  
  [USER_ROLES.TEACHER]: [
    { 
      name: 'Dashboard', 
      icon: 'home', 
      screen: 'TeacherDashboard',
      permission: PERMISSIONS.ACCESS_LESSONS
    },
    { 
      name: 'My Profile', 
      icon: 'person', 
      screen: 'ProfileScreen',
      permission: PERMISSIONS.ACCESS_LESSONS
    },
    { 
      name: 'Art Story', 
      icon: 'cloud-upload', 
      screen: 'ArtStoryScreen',
      permission: PERMISSIONS.UPLOAD_LESSONS
    },
    { 
      name: 'Announcement', 
      icon: 'eye', 
      screen: 'AnnouncementScreen',
      permission: PERMISSIONS.REVIEW_ARTWORKS
    },
    { 
      name: 'Quizzes', 
      icon: 'add-circle', 
      screen: 'QuizList',
      permission: PERMISSIONS.CREATE_QUESTS
    },
    { 
      name: 'Student Progress', 
      icon: 'people', 
      screen: 'StudentProgress',
      permission: PERMISSIONS.VIEW_STUDENT_PROGRESS
    },
    { 
      name: 'Content Moderation', 
      icon: 'shield-checkmark', 
      screen: 'ContentModeration',
      permission: PERMISSIONS.MODERATE_CONTENT
    },
    { 
      name: 'Lessons', 
      icon: 'book', 
      screen: 'Lessons',
      permission: PERMISSIONS.ACCESS_LESSONS
    },
    { 
      name: 'Museum Explorer', 
      icon: 'library', 
      screen: 'MuseumExplorer',
      permission: PERMISSIONS.ACCESS_LESSONS
    },
    { 
      name: 'Quest Management', 
      icon: 'clipboard-list', 
      screen: 'QuestScreen',
      permission: PERMISSIONS.ACCESS_LESSONS
    },
    { 
      name: 'Quest Submissions', 
      icon: 'file-check', 
      screen: 'QuestSubmission',
      permission: PERMISSIONS.ACCESS_LESSONS
    }
  ],
  
  [USER_ROLES.ADMIN]: [
    { 
      name: 'Admin Dashboard', 
      icon: 'speedometer', 
      screen: 'AdminDashboard',
      permission: PERMISSIONS.SYSTEM_MONITORING
    },
    { 
      name: 'My Profile', 
      icon: 'person', 
      screen: 'ProfileScreen',
      permission: PERMISSIONS.ACCESS_LESSONS
    },
    { 
      name: 'User Management', 
      icon: 'person-add', 
      screen: 'UserManagement',
      permission: PERMISSIONS.MANAGE_USERS
    },

    { 
      name: 'System Monitor', 
      icon: 'analytics', 
      screen: 'SystemMonitor',
      permission: PERMISSIONS.SYSTEM_MONITORING
    },
    { 
      name: 'Database Management', 
      icon: 'server', 
      screen: 'DatabaseManagement',
      permission: PERMISSIONS.MANAGE_DATABASE
    },
    { 
      name: 'Content Management', 
      icon: 'document-text', 
      screen: 'AdminView',
      permission: PERMISSIONS.UPDATE_CONTENT
    },
    { 
      name: 'System Settings', 
      icon: 'settings', 
      screen: 'SystemSettings',
      permission: PERMISSIONS.MANAGE_SETTINGS
    },
    { 
      name: 'Help Center', 
      icon: 'help-circle', 
      screen: 'Help',
      permission: null
    }
  ]
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await authToken.getToken();
      const userData = await authToken.getUser();
      
      if (token && userData) {
        setIsAuthenticated(true);
        setUser(userData);
      }
      
      // Check if user has seen onboarding
      setHasSeenOnboarding(!!token);
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (userData, token) => {
    await authToken.setAuthData(token, userData);
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    await authToken.clearAuthData();
    setUser(null);
    setIsAuthenticated(false);
  };

  const completeOnboarding = () => {
    setHasSeenOnboarding(true);
  };

  // Helper function to check if user has a specific permission
  const hasPermission = (permission) => {
    if (!user || !user.role) return false;
    
    const userPermissions = ROLE_PERMISSIONS[user.role] || [];
    return userPermissions.includes(permission);
  };

  // Helper function to check if user has a specific role
  const hasRole = (role) => {
    return user?.role === role;
  };

  // Helper function to check if user has any of the specified roles
  const hasAnyRole = (roles) => {
    return roles.includes(user?.role);
  };

  // Helper function to get user's role display name
  const getRoleDisplayName = () => {
    switch (user?.role) {
      case USER_ROLES.STUDENT:
        return 'Student';
      case USER_ROLES.TEACHER:
        return 'Teacher';
      case USER_ROLES.ADMIN:
        return 'Administrator';
      default:
        return 'User';
    }
  };

  // NEW: Get role-specific menu items
  const getRoleMenuItems = () => {
    if (!user?.role) return [];
    
    const roleMenuItems = ROLE_MENU_ITEMS[user.role] || [];
    
    // Filter by permissions (double-check security)
    return roleMenuItems.filter(item => 
      !item.permission || hasPermission(item.permission)
    );
  };

  return (
    <AuthContext.Provider 
      value={{ 
        isAuthenticated, 
        user, 
        isLoading, 
        hasSeenOnboarding,
        login, 
        logout, 
        completeOnboarding,
        hasPermission,
        hasRole,
        hasAnyRole,
        getRoleDisplayName,
        getRoleMenuItems, // NEW: Expose role-specific menu items
        USER_ROLES,
        PERMISSIONS
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
