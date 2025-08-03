// components/ProgressComponents.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';

// Main Progress Card Component
export const ProgressCard = ({ 
  completedCount, 
  inProgressCount, 
  notStartedCount, 
  totalPoints, 
  totalLessons 
}) => {
  const percentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  
  return (
    <View style={styles.progressContainer}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressTitle}>Learning Progress</Text>
        <Text style={styles.progressPercentage}>{percentage}%</Text>
      </View>
      
      <View style={styles.progressBarBackground}>
        <View 
          style={[
            styles.progressBarFill, 
            { width: `${percentage}%` }
          ]} 
        />
      </View>
      
      <View style={styles.progressStats}>
        <ProgressStat 
          icon="check-circle" 
          color="#10b981" 
          count={completedCount} 
          label="Completed" 
        />
        <ProgressStat 
          icon="play-circle" 
          color="#f59e0b" 
          count={inProgressCount} 
          label="In Progress" 
        />
        <ProgressStat 
          icon="circle" 
          color="#6b7280" 
          count={notStartedCount} 
          label="Not Started" 
        />
      </View>
      
      <View style={styles.pointsContainer}>
        <Icon name="star" size={14} color="#fbbf24" />
        <Text style={styles.pointsText}>
          {totalPoints} Total Points
        </Text>
      </View>
    </View>
  );
};

// Individual Progress Stat Component
export const ProgressStat = ({ icon, color, count, label }) => (
  <View style={styles.progressStat}>
    <Icon name={icon} size={12} color={color} />
    <Text style={styles.progressStatText}>
      {count} {label}
    </Text>
  </View>
);

// Compact Progress Bar (for smaller spaces)
export const CompactProgressBar = ({ percentage }) => (
  <View style={styles.compactProgressContainer}>
    <View style={styles.compactProgressBarBackground}>
      <View 
        style={[
          styles.compactProgressBarFill, 
          { width: `${percentage}%` }
        ]} 
      />
    </View>
    <Text style={styles.compactProgressText}>{percentage}%</Text>
  </View>
);

// Status Badge Component
export const StatusBadge = ({ status, points = 0 }) => {
  const getStatusConfig = (status) => {
    switch (status) {
      case 'completed':
        return {
          icon: 'check-circle',
          color: '#10b981',
          bgColor: 'rgba(16, 185, 129, 0.1)',
          text: 'Completed'
        };
      case 'in_progress':
        return {
          icon: 'play-circle',
          color: '#f59e0b',
          bgColor: 'rgba(245, 158, 11, 0.1)',
          text: 'In Progress'
        };
      default:
        return {
          icon: 'circle',
          color: '#6b7280',
          bgColor: 'rgba(107, 114, 128, 0.1)',
          text: 'Not Started'
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <View style={styles.statusBadgeContainer}>
      <View style={[styles.statusBadge, { backgroundColor: config.bgColor }]}>
        <Icon name={config.icon} size={10} color={config.color} />
        <Text style={[styles.statusBadgeText, { color: config.color }]}>
          {config.text}
        </Text>
      </View>
      {points > 0 && (
        <View style={styles.pointsBadge}>
          <Icon name="star" size={8} color="#fbbf24" />
          <Text style={styles.pointsBadgeText}>{points}</Text>
        </View>
      )}
    </View>
  );
};

// Points Display Component
export const PointsDisplay = ({ points, size = 'normal' }) => {
  const isLarge = size === 'large';
  
  return (
    <View style={styles.pointsDisplay}>
      <Icon name="star" size={isLarge ? 18 : 12} color="#fbbf24" />
      <Text style={[
        styles.pointsDisplayText, 
        isLarge && styles.pointsDisplayTextLarge
      ]}>
        {points}
      </Text>
    </View>
  );
};

// Lesson Progress Indicator (for individual lessons)
export const LessonProgressIndicator = ({ status, completedAt }) => {
  const formatDuration = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 24) {
      return `${Math.max(1, diffInHours)}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  if (status === 'completed' && completedAt) {
    return (
      <View style={styles.completedIndicator}>
        <Icon name="check" size={10} color="#10b981" />
        <Text style={styles.completedIndicatorText}>
          Completed {formatDuration(completedAt)}
        </Text>
      </View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  // Progress Card Styles
  progressContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  progressPercentage: {
    fontSize: 18,
    fontWeight: '800',
    color: '#6C5CE7',
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#e2e8f0',
    borderRadius: 4,
    marginBottom: 16,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#6C5CE7',
    borderRadius: 4,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  progressStat: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  progressStatText: {
    fontSize: 11,
    color: '#64748b',
    marginLeft: 4,
    fontWeight: '600',
  },
  pointsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  pointsText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fbbf24',
    marginLeft: 6,
  },

  // Compact Progress Bar Styles
  compactProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  compactProgressBarBackground: {
    flex: 1,
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
  },
  compactProgressBarFill: {
    height: '100%',
    backgroundColor: '#6C5CE7',
    borderRadius: 3,
  },
  compactProgressText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6C5CE7',
    minWidth: 32,
  },

  // Status Badge Styles
  statusBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: 'rgba(251, 191, 36, 0.1)',
    borderRadius: 8,
    gap: 2,
  },
  pointsBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fbbf24',
  },

  // Points Display Styles
  pointsDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pointsDisplayText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fbbf24',
  },
  pointsDisplayTextLarge: {
    fontSize: 16,
    fontWeight: '700',
  },

  // Lesson Progress Indicator Styles
  completedIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 6,
    gap: 4,
  },
  completedIndicatorText: {
    fontSize: 10,
    color: '#10b981',
    fontWeight: '600',
  },
});

export default {
  ProgressCard,
  ProgressStat,
  CompactProgressBar,
  StatusBadge,
  PointsDisplay,
  LessonProgressIndicator
};