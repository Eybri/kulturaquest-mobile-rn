import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { Card, Button, Chip, ActivityIndicator, Searchbar } from 'react-native-paper';
import axios from 'axios';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';

const AdminView = () => {
  const [artworks, setArtworks] = useState([]);
  const [filteredArtworks, setFilteredArtworks] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  useEffect(() => {
    fetchUserData();
    fetchArtworks();
  }, []);

  useEffect(() => {
    filterArtworks();
  }, [artworks, selectedFilter, searchQuery]);

  const fetchUserData = async () => {
    try {
      const userData = await authToken.getUser();
      setUser(userData);
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const fetchArtworks = async () => {
    try {
      setLoading(true);
      const token = await authToken.getToken();
      const response = await axios.get(`${baseURL}/all/artworks`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setArtworks(response.data.data || []);
    } catch (error) {
      console.error('Error fetching artworks:', error);
      Alert.alert('Error', 'Failed to fetch artworks');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filterArtworks = () => {
    let filtered = artworks;

    // Filter by status
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(artwork => artwork.status === selectedFilter);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(artwork => 
        artwork.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        `${artwork.studentId?.first_name} ${artwork.studentId?.last_name}`.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredArtworks(filtered);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchArtworks();
  };

  const updateArtworkStatus = async (artworkId, status) => {
    try {
      const token = await authToken.getToken();
      await axios.put(
        `${baseURL}/${artworkId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchArtworks();
      Alert.alert('Success', `Artwork ${status} successfully`);
    } catch (error) {
      console.error(`Error ${status} artwork:`, error);
      Alert.alert('Error', error.response?.data?.error || `Failed to ${status} artwork`);
    }
  };

  const handleDelete = async (artworkId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this artwork?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              const token = await authToken.getToken();
              await axios.delete(`${baseURL}/artwork/destroy/${artworkId}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              fetchArtworks();
              Alert.alert('Success', 'Artwork deleted successfully');
            } catch (error) {
              console.error('Error deleting artwork:', error);
              Alert.alert('Error', error.response?.data?.error || 'Failed to delete artwork');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const getStatusConfig = (status) => {
    const configs = {
      approved: { color: '#4CAF50', bgColor: '#E8F5E8', icon: 'check-circle' },
      rejected: { color: '#F44336', bgColor: '#FFEBEE', icon: 'close-circle' },
      pending: { color: '#FF9800', bgColor: '#FFF3E0', icon: 'clock' }
    };
    return configs[status] || configs.pending;
  };

  const getStatusCounts = () => {
    return {
      all: artworks.length,
      pending: artworks.filter(a => a.status === 'pending').length,
      approved: artworks.filter(a => a.status === 'approved').length,
      rejected: artworks.filter(a => a.status === 'rejected').length
    };
  };

  const renderFilterChips = () => {
    const filters = ['all', 'pending', 'approved', 'rejected'];
    const counts = getStatusCounts();

    return (
      <View style={styles.filterContainer}>
        {filters.map(filter => (
          <Chip
            key={filter}
            mode={selectedFilter === filter ? 'flat' : 'outlined'}
            selected={selectedFilter === filter}
            onPress={() => setSelectedFilter(filter)}
            style={[
              styles.filterChip,
              selectedFilter === filter && styles.selectedChip
            ]}
            textStyle={selectedFilter === filter && styles.selectedChipText}
          >
            {filter.charAt(0).toUpperCase() + filter.slice(1)} ({counts[filter]})
          </Chip>
        ))}
      </View>
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderArtworkCard = ({ item }) => {
    const statusConfig = getStatusConfig(item.status);
    
    return (
      <Card style={styles.artworkCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderContent}>
            <Text style={styles.artworkTitle}>{item.title}</Text>
            <Chip 
              mode="flat"
              style={[styles.statusChip, { backgroundColor: statusConfig.bgColor }]}
              textStyle={[styles.statusText, { color: statusConfig.color }]}
            >
              {item.status.toUpperCase()}
            </Chip>
          </View>
          <View style={styles.studentInfo}>
            <Text style={styles.studentName}>
              By: {item.studentId?.first_name} {item.studentId?.last_name}
            </Text>
            <Text style={styles.studentEmail}>
              {item.studentId?.email}
            </Text>
          </View>
        </View>

        <Card.Content style={styles.cardContent}>
          <Image 
            source={{ uri: item.image }} 
            style={styles.artworkImage} 
            resizeMode="cover"
          />
          
          {item.description && (
            <View style={styles.descriptionContainer}>
              <Text style={styles.descriptionLabel}>Description:</Text>
              <Text style={styles.description}>{item.description}</Text>
            </View>
          )}

          <View style={styles.timestampContainer}>
            <Text style={styles.timestampLabel}>Submitted:</Text>
            <Text style={styles.timestamp}>
              {formatDate(item.submittedAt)}
            </Text>
          </View>
        </Card.Content>

        <Card.Actions style={styles.cardActions}>
          <View style={styles.actionButtons}>
            {item.status !== 'approved' && (
              <Button 
                mode="contained" 
                onPress={() => updateArtworkStatus(item._id, 'approved')}
                style={styles.approveButton}
                icon="check"
                compact
              >
                Approve
              </Button>
            )}
            {item.status !== 'rejected' && (
              <Button 
                mode="outlined" 
                onPress={() => updateArtworkStatus(item._id, 'rejected')}
                style={styles.rejectButton}
                icon="close"
                compact
              >
                Reject
              </Button>
            )}
            {user?.role === 'admin' && (
              <Button 
                mode="contained" 
                onPress={() => handleDelete(item._id)}
                style={styles.deleteButton}
                icon="delete"
                compact
              >
                Delete
              </Button>
            )}
          </View>
        </Card.Actions>
      </Card>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Loading artworks...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerGradient}>
        <Text style={styles.headerTitle}>KulturaQuest Admin</Text>
        <Text style={styles.headerSubtitle}>Artwork Management Dashboard</Text>
      </View>

      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search artworks or students..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />
      </View>

      {renderFilterChips()}

      <FlatList
        data={filteredArtworks}
        renderItem={renderArtworkCard}
        keyExtractor={(item) => item._id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#667eea']}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No artworks found</Text>
            <Text style={styles.emptySubtext}>
              {searchQuery || selectedFilter !== 'all' 
                ? 'Try adjusting your search or filter'
                : 'No artworks have been submitted yet'
              }
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  headerGradient: {
    padding: 20,
    paddingTop: 40,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 4,
    backgroundColor: '#667eea',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#ffffff',
    textAlign: 'center',
    opacity: 0.9,
    marginTop: 4,
  },
  searchContainer: {
    padding: 15,
  },
  searchBar: {
    elevation: 2,
    backgroundColor: '#ffffff',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    paddingBottom: 15,
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    backgroundColor: '#ffffff',
    borderColor: '#e2e8f0',
  },
  selectedChip: {
    backgroundColor: '#4f46e5',
  },
  selectedChipText: {
    color: '#ffffff',
  },
  listContainer: {
    padding: 15,
  },
  artworkCard: {
    marginBottom: 15,
    elevation: 3,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
  },
  cardHeader: {
    padding: 15,
    backgroundColor: '#fef3c7',
  },
  cardHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  artworkTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    flex: 1,
    marginRight: 10,
  },
  statusChip: {
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  studentInfo: {
    marginTop: 5,
  },
  studentName: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '600',
  },
  studentEmail: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  cardContent: {
    padding: 15,
  },
  artworkImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 15,
  },
  descriptionContainer: {
    marginBottom: 15,
  },
  descriptionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 5,
  },
  description: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
  },
  statsContainer: {
    marginBottom: 15,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4f46e5',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  timestampContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  timestampLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '600',
  },
  timestamp: {
    fontSize: 12,
    color: '#4b5563',
  },
  cardActions: {
    paddingHorizontal: 15,
    paddingBottom: 15,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    gap: 8,
  },
  approveButton: {
    backgroundColor: '#10b981',
    flex: 1,
  },
  rejectButton: {
    borderColor: '#ef4444',
    flex: 1,
  },
  deleteButton: {
    backgroundColor: '#ef4444',
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6b7280',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6b7280',
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 8,
  },
});

export default AdminView;