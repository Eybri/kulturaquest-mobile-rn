import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { useNavigation } from '@react-navigation/native';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';

const ForumScreen = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPostContent, setNewPostContent] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyContent, setReplyContent] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const scrollViewRef = useRef();
  const navigation = useNavigation();

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/?page=${page}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        setPosts(prev => [...prev, ...data.posts]);
        setHasMore(data.pagination.totalPages > page);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch posts');
    } finally {
      setLoading(false);
    }
  };

  const createNewPost = async () => {
    if (!newPostContent.trim()) return;

    try {
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ content: newPostContent })
      });

      const data = await response.json();

      if (data.success) {
        setPosts(prev => [data.post, ...prev]);
        setNewPostContent('');
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create post');
    }
  };

  const addReplyToPost = async (postId) => {
    if (!replyContent.trim()) return;

    try {
      const token = await authToken.getToken();
      const response = await fetch(`${baseURL}/${postId}/replies`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ content: replyContent })
      });

      const data = await response.json();

      if (data.success) {
        setPosts(prev => prev.map(post => 
          post._id === postId ? data.post : post
        ));
        setReplyContent('');
        setReplyingTo(null);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add reply');
    }
  };

  const loadMorePosts = () => {
    if (hasMore && !loading) {
      setPage(prev => prev + 1);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [page]);

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const PostItem = ({ post }) => (
    <View style={styles.postContainer}>
      <View style={styles.postHeader}>
        <View style={[
          styles.avatar,
          post.role === 'teacher' && styles.teacherAvatar,
          post.role === 'admin' && styles.adminAvatar
        ]}>
          <Text style={styles.avatarText}>
            {post.name.split(' ').map(n => n[0]).join('')}
          </Text>
        </View>
        <View style={styles.postHeaderContent}>
          <Text style={styles.postAuthor}>{post.name}</Text>
          <Text style={styles.postRole}>{post.role}</Text>
          <Text style={styles.postTime}>{formatTime(post.timestamp)}</Text>
        </View>
      </View>
      <Text style={styles.postContent}>{post.content}</Text>
      
      <TouchableOpacity 
        style={styles.replyButton}
        onPress={() => setReplyingTo(replyingTo === post._id ? null : post._id)}
      >
        <Icon name="reply" size={14} color="#6C5CE7" />
        <Text style={styles.replyButtonText}>
          {post.replies?.length || 0} {post.replies?.length === 1 ? 'Reply' : 'Replies'}
        </Text>
      </TouchableOpacity>

      {replyingTo === post._id && (
        <View style={styles.replyInputContainer}>
          <TextInput
            style={styles.replyInput}
            placeholder="Write your reply..."
            value={replyContent}
            onChangeText={setReplyContent}
            multiline
          />
          <TouchableOpacity 
            style={styles.sendReplyButton}
            onPress={() => addReplyToPost(post._id)}
          >
            <Icon name="paper-plane" size={16} color="white" />
          </TouchableOpacity>
        </View>
      )}

      {post.replies?.length > 0 && (
        <View style={styles.repliesContainer}>
          {post.replies.map((reply, index) => (
            <View key={index} style={styles.replyContainer}>
              <View style={styles.replyHeader}>
                <View style={[
                  styles.avatar,
                  styles.replyAvatar,
                  reply.role === 'teacher' && styles.teacherAvatar,
                  reply.role === 'admin' && styles.adminAvatar
                ]}>
                  <Text style={styles.avatarText}>
                    {reply.name.split(' ').map(n => n[0]).join('')}
                  </Text>
                </View>
                <View style={styles.replyHeaderContent}>
                  <Text style={styles.replyAuthor}>{reply.name}</Text>
                  <Text style={styles.replyRole}>{reply.role}</Text>
                  <Text style={styles.replyTime}>{formatTime(reply.timestamp)}</Text>
                </View>
              </View>
              <Text style={styles.replyContent}>{reply.content}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingContainer}
        keyboardVerticalOffset={90}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          onScroll={({ nativeEvent }) => {
            if (isCloseToBottom(nativeEvent) && hasMore && !loading) {
              loadMorePosts();
            }
          }}
          scrollEventThrottle={400}
        >
          {loading && page === 1 ? (
            <ActivityIndicator size="large" color="#6C5CE7" style={styles.loader} />
          ) : (
            <>
              {posts.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Icon name="comments" size={48} color="#94a3b8" />
                  <Text style={styles.emptyText}>No discussions yet</Text>
                  <Text style={styles.emptySubtext}>Be the first to start a conversation!</Text>
                </View>
              ) : (
                posts.map(post => <PostItem key={post._id} post={post} />)
              )}
              {loading && page > 1 && (
                <ActivityIndicator size="small" color="#6C5CE7" style={styles.loadMoreLoader} />
              )}
            </>
          )}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Start a new discussion..."
            value={newPostContent}
            onChangeText={setNewPostContent}
            multiline
          />
          <TouchableOpacity 
            style={styles.sendButton}
            onPress={createNewPost}
            disabled={!newPostContent.trim()}
          >
            <Icon name="paper-plane" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const isCloseToBottom = ({ layoutMeasurement, contentOffset, contentSize }) => {
  const paddingToBottom = 20;
  return (
    layoutMeasurement.height + contentOffset.y >=
    contentSize.height - paddingToBottom
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc'
  },
  keyboardAvoidingContainer: {
    flex: 1
  },
  scrollView: {
    flex: 1
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 80
  },
  loader: {
    marginTop: 40
  },
  loadMoreLoader: {
    marginVertical: 16
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60
  },
  emptyText: {
    fontSize: 18,
    color: '#64748b',
    marginTop: 16
  },
  emptySubtext: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 8
  },
  postContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6C5CE7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  teacherAvatar: {
    backgroundColor: '#f59e0b'
  },
  adminAvatar: {
    backgroundColor: '#ef4444'
  },
  avatarText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14
  },
  postHeaderContent: {
    flex: 1
  },
  postAuthor: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b'
  },
  postRole: {
    fontSize: 12,
    color: '#64748b',
    textTransform: 'capitalize'
  },
  postTime: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2
  },
  postContent: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 22,
    marginBottom: 12
  },
  replyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  replyButtonText: {
    fontSize: 13,
    color: '#6C5CE7',
    marginLeft: 6,
    fontWeight: '600'
  },
  replyInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  replyInput: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    marginRight: 8,
    maxHeight: 100
  },
  sendReplyButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6C5CE7',
    justifyContent: 'center',
    alignItems: 'center'
  },
  repliesContainer: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 12
  },
  replyContainer: {
    marginBottom: 12,
    paddingLeft: 12,
    borderLeftWidth: 2,
    borderLeftColor: '#e2e8f0'
  },
  replyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  replyAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8
  },
  replyHeaderContent: {
    flex: 1
  },
  replyAuthor: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1e293b'
  },
  replyRole: {
    fontSize: 11,
    color: '#64748b',
    textTransform: 'capitalize'
  },
  replyTime: {
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 2
  },
  replyContent: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 20,
    paddingLeft: 40
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0'
  },
  input: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    marginRight: 8,
    maxHeight: 120
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#6C5CE7',
    justifyContent: 'center',
    alignItems: 'center'
  }
});

export default ForumScreen;