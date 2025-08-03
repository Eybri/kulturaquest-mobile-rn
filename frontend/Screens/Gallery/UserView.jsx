import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  Image, 
  TouchableOpacity, 
  TextInput, 
  Alert,
  Dimensions,
  RefreshControl
} from 'react-native';
import { Card, Button, ActivityIndicator } from 'react-native-paper';
import Icon from 'react-native-vector-icons/FontAwesome5';
import axios from 'axios';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import moment from 'moment';

const { width } = Dimensions.get('window');

const UserView = () => {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [activeCommentArtwork, setActiveCommentArtwork] = useState(null);
  const [comments, setComments] = useState({});
  const [user, setUser] = useState(null);
  const [likeLoading, setLikeLoading] = useState({}); // Track which artwork is being liked
  const navigation = useNavigation();

  useEffect(() => {
    fetchUserData();
    fetchArtworks();
  }, []);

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
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      
      const response = await axios.get(`${baseURL}/all/artworks`, { headers });
      
      // Ensure each artwork has the proper structure
      const artworksData = response.data.data || [];
      const processedArtworks = artworksData.map(artwork => ({
        ...artwork,
        isLiked: artwork.isLiked || false,
        likesCount: artwork.likesCount || 0,
        commentsCount: artwork.commentsCount || 0
      }));
      
      setArtworks(processedArtworks);
    } catch (error) {
      console.error('Error fetching artworks:', error);
      Alert.alert('Error', 'Failed to fetch artworks');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchComments = async (artworkId) => {
    try {
      const response = await axios.get(`${baseURL}/${artworkId}/comments`);
      setComments(prev => ({ ...prev, [artworkId]: response.data.data }));
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchArtworks();
  };

  const toggleLike = async (artworkId) => {
    try {
      // Check if user is authenticated
      if (!user) {
        Alert.alert('Login Required', 'Please log in to like artworks', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Login', onPress: () => navigation.navigate('Login') }
        ]);
        return;
      }

      // Prevent multiple rapid clicks
      if (likeLoading[artworkId]) {
        return;
      }

      setLikeLoading(prev => ({ ...prev, [artworkId]: true }));

      const token = await authToken.getToken();
      const response = await axios.post(
        `${baseURL}/${artworkId}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update the artwork with the new like status
      setArtworks(prev => prev.map(art => {
        if (art._id === artworkId) {
          return { 
            ...art, 
            likesCount: response.data.data.likesCount,
            isLiked: response.data.data.liked 
          };
        }
        return art;
      }));

      // Optional: Show feedback for user action
      // if (response.data.data.liked) {
      //   // Could show a small toast or animation here
      // }

    } catch (error) {
      console.error('Error toggling like:', error);
      Alert.alert('Error', 'Failed to update like. Please try again.');
    } finally {
      setLikeLoading(prev => ({ ...prev, [artworkId]: false }));
    }
  };

const submitComment = async (artworkId) => {
  try {
    if (!user) {
      Alert.alert('Login Required', 'Please log in to comment', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Login', onPress: () => navigation.navigate('Login') }
      ]);
      return;
    }

    if (!commentText.trim()) {
      Alert.alert('Error', 'Comment cannot be empty');
      return;
    }

    const token = await authToken.getToken();
    const response = await axios.post(
      `${baseURL}/${artworkId}/comments`,
      { text: commentText.trim() },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    setCommentText('');
    setActiveCommentArtwork(null);
    fetchComments(artworkId);
    
    // Update comments count
    setArtworks(prev => prev.map(art => {
      if (art._id === artworkId) {
        return { ...art, commentsCount: art.commentsCount + 1 };
      }
      return art;
    }));
  } catch (error) {
    console.error('Error submitting comment:', error);
    
    // Handle bad words filter error specifically
    if (error.response && error.response.data && error.response.data.error === 'Comment contains inappropriate language') {
      Alert.alert('Inappropriate Content', 'Your comment contains language that is not allowed. Please remove any offensive words and try again.');
    } else {
      Alert.alert('Error', 'Failed to submit comment');
    }
  }
};
  const navigateToProfile = (userId) => {
    navigation.navigate('Profile', { userId });
  };

  const renderComment = ({ item }) => (
    <View style={styles.commentContainer}>
      <TouchableOpacity onPress={() => navigateToProfile(item.userId._id)}>
        {item.userId.profile_pic ? (
          <Image 
            source={{ uri: item.userId.profile_pic }} 
            style={styles.commentAvatar}
          />
        ) : (
          <View style={styles.defaultCommentAvatar}>
            <Icon name="user" size={16} color="#999" />
          </View>
        )}
      </TouchableOpacity>
      <View style={styles.commentContent}>
        <TouchableOpacity onPress={() => navigateToProfile(item.userId._id)}>
          <Text style={styles.commentAuthor}>
            {item.userId.first_name} {item.userId.last_name}
          </Text>
        </TouchableOpacity>
        <Text style={styles.commentText}>{item.text}</Text>
        <Text style={styles.commentTime}>{moment(item.createdAt).fromNow()}</Text>
      </View>
    </View>
  );

  const renderItem = ({ item }) => (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <TouchableOpacity 
          style={styles.userInfo}
          onPress={() => navigateToProfile(item.studentId._id)}
        >
          {item.studentId.profile_pic ? (
            <Image 
              source={{ uri: item.studentId.profile_pic }} 
              style={styles.userAvatar}
            />
          ) : (
            <View style={styles.defaultUserAvatar}>
              <Icon name="user" size={20} color="#999" />
            </View>
          )}
          <View>
            <Text style={styles.userName}>
              {item.studentId.first_name} {item.studentId.last_name}
            </Text>
            <Text style={styles.postTime}>{moment(item.submittedAt).fromNow()}</Text>
          </View>
        </TouchableOpacity>
      </View>
      
      <Card.Content style={styles.cardContent}>
        <Text style={styles.artworkTitle}>{item.title}</Text>
        <Image 
          source={{ uri: item.image }} 
          style={styles.image} 
          resizeMode="cover"
        />
        {item.description && (
          <Text style={styles.description}>{item.description}</Text>
        )}
        
        <View style={styles.interactionContainer}>
          <TouchableOpacity 
            style={[styles.interactionButton, likeLoading[item._id] && styles.buttonDisabled]}
            onPress={() => toggleLike(item._id)}
            disabled={likeLoading[item._id]}
          >
            {likeLoading[item._id] ? (
              <ActivityIndicator size="small" color="#F44336" />
            ) : (
              <Icon 
                name="heart" 
                size={24} 
                color={item.isLiked ? '#F44336' : '#9E9E9E'} 
                solid={item.isLiked}
              />
            )}
            <Text style={[styles.interactionCount, item.isLiked && styles.likedText]}>
              {item.likesCount}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.interactionButton}
            onPress={() => {
              setActiveCommentArtwork(activeCommentArtwork === item._id ? null : item._id);
              if (!comments[item._id]) fetchComments(item._id);
            }}
          >
            <Icon name="comment" size={24} color="#9E9E9E" />
            <Text style={styles.interactionCount}>{item.commentsCount}</Text>
          </TouchableOpacity>
        </View>

        {activeCommentArtwork === item._id && (
          <View style={styles.commentSection}>
            <FlatList
              data={comments[item._id] || []}
              renderItem={renderComment}
              keyExtractor={comment => comment._id}
              style={styles.commentsList}
              ListEmptyComponent={
                <Text style={styles.noCommentsText}>No comments yet</Text>
              }
            />
            
            <View style={styles.commentInputContainer}>
              {user?.profile_pic ? (
                <Image 
                  source={{ uri: user.profile_pic }} 
                  style={styles.currentUserAvatar}
                />
              ) : (
                <View style={styles.defaultCurrentUserAvatar}>
                  <Icon name="user" size={16} color="#999" />
                </View>
              )}
              <TextInput
                style={styles.commentInput}
                placeholder="Write a comment..."
                value={commentText}
                onChangeText={setCommentText}
                multiline
                placeholderTextColor="#999"
              />
              <TouchableOpacity
                onPress={() => submitComment(item._id)}
                disabled={!commentText.trim()}
                style={styles.commentSubmitButton}
              >
                <Icon 
                  name="paper-plane" 
                  size={20} 
                  color={commentText.trim() ? '#4f46e5' : '#ccc'} 
                />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Card.Content>
    </Card>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator animating={true} color="#4f46e5" size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={artworks}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#4f46e5']}
            tintColor="#4f46e5"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="images" size={50} color="#ccc" />
            <Text style={styles.emptyText}>No artworks to display</Text>
            <Text style={styles.emptySubtext}>Be the first to post something!</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    color: '#333',
    fontSize: 18,
    marginTop: 10,
    fontWeight: '500',
  },
  emptySubtext: {
    color: '#666',
    fontSize: 14,
    marginTop: 5,
  },
  card: {
    marginBottom: 10,
    backgroundColor: 'white',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  defaultUserAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  userName: {
    fontWeight: 'bold',
    color: '#333',
  },
  postTime: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  cardContent: {
    padding: 0,
  },
  artworkTitle: {
    paddingHorizontal: 15,
    paddingTop: 10,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  image: {
    width: '100%',
    height: width,
    marginVertical: 10,
  },
  description: {
    paddingHorizontal: 15,
    marginBottom: 10,
    color: '#333',
    fontSize: 14,
    lineHeight: 20,
  },
  interactionContainer: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  interactionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
    paddingVertical: 5,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  interactionCount: {
    marginLeft: 5,
    color: '#333',
    fontSize: 14,
  },
  likedText: {
    color: '#F44336',
    fontWeight: '600',
  },
  commentSection: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  commentsList: {
    maxHeight: 200,
    paddingHorizontal: 15,
  },
  noCommentsText: {
    textAlign: 'center',
    color: '#999',
    padding: 15,
  },
  commentContainer: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 10,
  },
  defaultCommentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  commentContent: {
    flex: 1,
  },
  commentAuthor: {
    fontWeight: 'bold',
    color: '#333',
    fontSize: 14,
  },
  commentText: {
    color: '#333',
    fontSize: 14,
    marginTop: 2,
  },
  commentTime: {
    fontSize: 12,
    color: '#999',
    marginTop: 3,
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  currentUserAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 10,
  },
  defaultCurrentUserAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    fontSize: 14,
    color: '#333',
    maxHeight: 100,
  },
  commentSubmitButton: {
    marginLeft: 10,
    padding: 8,
  },
});

export default UserView;