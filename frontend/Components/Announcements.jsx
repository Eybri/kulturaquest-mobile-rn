// components/Announcements.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import baseURL from '../assets/common/baseurl';
import authToken from '../utils/authToken';

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

const fetchAnnouncements = async () => {
  try {
    const token = await authToken.getToken();
    const response = await fetch(`${baseURL}/announcement/all`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    
    // Check if response has success property
    const announcementsArray = data.success ? data.announcements : [];
    
    // Rest of your filtering logic...
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    
    const recentAnnouncements = announcementsArray
      .filter(announcement => new Date(announcement.date_posted) > threeDaysAgo)
      .sort((a, b) => new Date(b.date_posted) - new Date(a.date_posted))
      .slice(0, 3);
    
    setAnnouncements(recentAnnouncements);
    
  } catch (error) {
    console.error('Error fetching announcements:', error);
    setAnnouncements([]);
  } finally {
    setLoading(false);
  }
};
  if (loading) {
    return (
      <ActivityIndicator 
        size="small" 
        color="white" 
        style={styles.loading} 
      />
    );
  }

  if (announcements.length === 0) {
    return null; // Don't render anything if no announcements
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Icon name="bullhorn" size={12} color="white" />
          <Text style={styles.title}>Latest Announcements</Text>
        </View>
      </View>
      
      <View style={styles.announcementsList}>
        {announcements.map((announcement) => (
          <View key={announcement._id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Icon name="bullhorn" size={14} color="#6C5CE7" style={styles.icon} />
              <Text style={styles.cardTitle}>{announcement.title}</Text>
            </View>
            <Text style={styles.message}>{announcement.message}</Text>
            <Text style={styles.date}>
              {new Date(announcement.date_posted).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  header: {
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    color: 'white',
    marginLeft: 6,
    letterSpacing: 0.5,
  },
  announcementsList: {
    gap: 12,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  icon: {
    marginRight: 8,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
  },
  message: {
    fontSize: 12,
    color: '#475569',
    marginBottom: 8,
    lineHeight: 16,
  },
  date: {
    fontSize: 10,
    color: '#64748b',
    textAlign: 'right',
  },
  loading: {
    marginVertical: 16,
  },
});

export default Announcements;