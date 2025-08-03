// components/QuizList.js
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, ScrollView } from 'react-native';
import baseURL from '../../assets/common/baseurl';
import authToken from '../../utils/authToken';

const QuizList = ({ navigation, isTeacher }) => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState('student');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [roleChecked, setRoleChecked] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = ['all', 'modern', 'classical', 'contemporary'];

  useEffect(() => {
    initializeData();
  }, []);

  const initializeData = async () => {
    await checkUserRole();
    await fetchQuizzes();
  };

  const checkUserRole = async () => {
    try {
      const user = await authToken.getUser();
      if (user && (user.role === 'teacher' || user.role === 'admin')) {
        setUserRole(user.role);
      }
      setRoleChecked(true);
    } catch (error) {
      console.error('Error checking user role:', error);
      setRoleChecked(true);
    }
  };

  const fetchQuizzes = async (pageNum = 1) => {
    try {
      setLoading(pageNum === 1);
      setRefreshing(pageNum !== 1);
      
      const token = await authToken.getToken();
      if (!token) {
        throw new Error('Authentication token not found');
      }

      if (!roleChecked) {
        await checkUserRole();
      }

      const user = await authToken.getUser();
      const isActuallyTeacher = user && (user.role === 'teacher' || user.role === 'admin');
      
      const endpoint = isActuallyTeacher ? '/my/quizzes' : '/quiz/all';
      const url = `${baseURL}${endpoint}?page=${pageNum}&limit=10`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch quizzes');
      }

      const responseData = await response.json();
      
      if (responseData.success) {
        setQuizzes(pageNum === 1 ? responseData.data : [...quizzes, ...responseData.data]);
        setTotalPages(responseData.pagination.total_pages);
        setPage(pageNum);
      } else {
        throw new Error(responseData.message || 'Failed to fetch quizzes');
      }
    } catch (error) {
      console.error('Fetch quizzes error:', error);
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchQuizzes(1);
  };

  const handleLoadMore = () => {
    if (page < totalPages && !loading) {
      fetchQuizzes(page + 1);
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    Alert.alert(
      'Delete Quiz',
      'Are you sure you want to delete this quiz?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await authToken.getToken();
              const response = await fetch(`${baseURL}/quiz/${quizId}`, {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${token}`
                }
              });

              const responseData = await response.json();

              if (!response.ok) {
                throw new Error(responseData.message || 'Failed to delete quiz');
              }

              fetchQuizzes(1);
              Alert.alert('Success', 'Quiz deleted successfully');
            } catch (error) {
              console.error('Delete quiz error:', error);
              Alert.alert('Error', error.message);
            }
          }
        }
      ]
    );
  };

  const getCategoryGradient = (category) => {
    switch (category?.toLowerCase()) {
      case 'modern':
        return { primary: '#6C5CE7', secondary: '#8B5CF6', accent: '#A855F7' };
      case 'classical':
        return { primary: '#7C3AED', secondary: '#8B5CF6', accent: '#9333EA' };
      case 'contemporary':
        return { primary: '#A855F7', secondary: '#C084FC', accent: '#D8B4FE' };
      default:
        return { primary: '#64748B', secondary: '#94A3B8', accent: '#CBD5E1' };
    }
  };

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'modern':
        return '◆';
      case 'classical':
        return '◇';
      case 'contemporary':
        return '○';
      default:
        return '●';
    }
  };

  const filteredQuizzes = selectedCategory === 'all' 
    ? quizzes 
    : quizzes.filter(quiz => quiz.category?.toLowerCase() === selectedCategory);

  const groupedQuizzes = categories.slice(1).reduce((acc, category) => {
    acc[category] = quizzes.filter(quiz => quiz.category?.toLowerCase() === category);
    return acc;
  }, {});

  const renderCategoryFilter = () => (
    <View style={styles.filterContainer}>
      <Text style={styles.filterTitle}>Categories</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
        {categories.map((category) => {
          const isSelected = selectedCategory === category;
          const colors = getCategoryGradient(category);
          
          return (
            <TouchableOpacity
              key={category}
              style={[
                styles.filterButton,
                isSelected && [styles.filterButtonActive, { backgroundColor: colors.primary }]
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              {category !== 'all' && (
                <Text style={[
                  styles.filterIcon,
                  isSelected && styles.filterIconActive
                ]}>
                  {getCategoryIcon(category)}
                </Text>
              )}
              <Text style={[
                styles.filterText,
                isSelected && styles.filterTextActive
              ]}>
                {category === 'all' ? 'All Quizzes' : category.charAt(0).toUpperCase() + category.slice(1)}
              </Text>
              {category !== 'all' && (
                <View style={[styles.filterCount, { backgroundColor: isSelected ? 'rgba(255,255,255,0.3)' : colors.primary }]}>
                  <Text style={[styles.filterCountText, isSelected && { color: '#fff' }]}>
                    {groupedQuizzes[category]?.length || 0}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  const renderQuizItem = ({ item }) => {
    const colors = getCategoryGradient(item.category);
    
    return (
      <TouchableOpacity 
        onPress={() => navigation.navigate('QuizDetails', { quizId: item._id })}
        style={[styles.quizCard, { borderLeftColor: colors.primary }]}
        activeOpacity={0.7}
      >
        <View style={styles.cardGradient}>
          <View style={styles.quizHeader}>
            <View style={styles.quizTitleContainer}>
              <Text style={styles.quizTitle} numberOfLines={2}>{item.title}</Text>
              <View style={styles.quizMeta}>
                <View style={[styles.categoryChip, { backgroundColor: colors.primary }]}>
                  <Text style={styles.categoryIcon}>{getCategoryIcon(item.category)}</Text>
                  <Text style={styles.categoryLabel}>{item.category}</Text>
                </View>
                <View style={styles.difficultyContainer}>
                  <View style={[styles.difficultyDot, { backgroundColor: colors.secondary }]} />
                  <Text style={styles.difficultyText}>
                    {item.difficulty || 'Medium'}
                  </Text>
                </View>
              </View>
            </View>
          </View>
          
          <Text style={styles.quizDescription} numberOfLines={3}>
            {item.description}
          </Text>
          
          <View style={styles.quizStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{item.questions?.length || 0}</Text>
              <Text style={styles.statLabel}>Questions</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{item.timeLimit || 10}</Text>
              <Text style={styles.statLabel}>Minutes</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{item.attempts || 0}</Text>
              <Text style={styles.statLabel}>Attempts</Text>
            </View>
          </View>
          
          <View style={styles.quizFooter}>
            <View style={styles.authorContainer}>
              <View style={[styles.authorAvatar, { backgroundColor: colors.accent }]}>
                <Text style={styles.authorInitial}>
                  {item.uploaded_by?.first_name?.charAt(0) || 'U'}
                </Text>
              </View>
              <View>
                <Text style={styles.authorName}>
                  {item.uploaded_by?.first_name || 'Unknown'}
                </Text>
                <Text style={styles.createdDate}>
                  {new Date(item.created_at).toLocaleDateString()}
                </Text>
              </View>
            </View>
            
            {(userRole === 'teacher' || userRole === 'admin') && (
              <View style={styles.quizActions}>
                <TouchableOpacity 
                  onPress={(e) => {
                    e.stopPropagation();
                    navigation.navigate('QuizForm', { quizId: item._id });
                  }}
                  style={[styles.actionButton, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.actionText}>✏️</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={(e) => {
                    e.stopPropagation();
                    handleDeleteQuiz(item._id);
                  }}
                  style={[styles.actionButton, styles.deleteButton]}
                >
                  <Text style={styles.actionText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderCategorySection = (category) => {
    const categoryQuizzes = groupedQuizzes[category];
    if (!categoryQuizzes || categoryQuizzes.length === 0) return null;
    
    const colors = getCategoryGradient(category);
    
    return (
      <View key={category} style={styles.categorySection}>
        <View style={[styles.categoryHeader, { backgroundColor: colors.primary }]}>
          <Text style={styles.categoryHeaderIcon}>{getCategoryIcon(category)}</Text>
          <Text style={styles.categoryHeaderTitle}>
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </Text>
          <View style={styles.categoryHeaderCount}>
            <Text style={styles.categoryHeaderCountText}>{categoryQuizzes.length}</Text>
          </View>
        </View>
        <FlatList
          data={categoryQuizzes}
          renderItem={renderQuizItem}
          keyExtractor={item => `${category}-${item._id}`}
          scrollEnabled={false}
          ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
        />
      </View>
    );
  };

  const renderFooter = () => {
    if (!loading && quizzes.length > 0 && page < totalPages) {
      return (
        <TouchableOpacity 
          style={styles.loadMoreButton}
          onPress={handleLoadMore}
          disabled={loading}
        >
          <Text style={styles.loadMoreText}>Load More Quizzes</Text>
          <Text style={styles.loadMoreSubtext}>Page {page} of {totalPages}</Text>
        </TouchableOpacity>
      );
    }
    return null;
  };

  if (loading && quizzes.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.loadingCard}>
          <ActivityIndicator size="large" color="#6C5CE7" />
          <Text style={styles.loadingText}>Loading quizzes...</Text>
          <Text style={styles.loadingSubtext}>Please wait while we fetch your content</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Quiz Library</Text>
        <Text style={styles.pageSubtitle}>Discover and test your knowledge</Text>
      </View>
      
      {renderCategoryFilter()}
      
      <ScrollView 
        style={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <View style={styles.refreshContainer}>
            {refreshing && <ActivityIndicator color="#6C5CE7" />}
          </View>
        }
      >
        {selectedCategory === 'all' ? (
          <View style={styles.allCategoriesContainer}>
            {categories.slice(1).map(category => renderCategorySection(category))}
          </View>
        ) : (
          <FlatList
            data={filteredQuizzes}
            renderItem={renderQuizItem}
            keyExtractor={item => item._id}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>📝</Text>
                <Text style={styles.emptyText}>No quizzes found</Text>
                <Text style={styles.emptySubtext}>
                  {selectedCategory === 'all' 
                    ? 'No quizzes available at the moment' 
                    : `No ${selectedCategory} quizzes available`}
                </Text>
              </View>
            }
          />
        )}
        
        {renderFooter()}
        
        <View style={styles.bottomPadding} />
      </ScrollView>
      
      {(userRole === 'teacher' || userRole === 'admin') && (
        <TouchableOpacity 
          style={styles.fabButton}
          onPress={() => navigation.navigate('QuizForm')}
        >
          <Text style={styles.fabIcon}>+</Text>
          <Text style={styles.fabText}>Create Quiz</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 4,
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  filterContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  filterScroll: {
    paddingHorizontal: 20,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 12,
    borderRadius: 24,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filterButtonActive: {
    borderColor: 'transparent',
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  filterIcon: {
    fontSize: 12,
    color: '#64748b',
    marginRight: 6,
  },
  filterIconActive: {
    color: '#ffffff',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  filterTextActive: {
    color: '#ffffff',
  },
  filterCount: {
    marginLeft: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: 'center',
  },
  filterCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  contentContainer: {
    flex: 1,
  },
  allCategoriesContainer: {
    paddingBottom: 20,
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryHeaderIcon: {
    fontSize: 16,
    color: '#ffffff',
    marginRight: 10,
  },
  categoryHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    flex: 1,
  },
  categoryHeaderCount: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 24,
    alignItems: 'center',
  },
  categoryHeaderCountText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  quizCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
  },
  cardGradient: {
    padding: 20,
  },
  quizHeader: {
    marginBottom: 12,
  },
  quizTitleContainer: {
    marginBottom: 8,
  },
  quizTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    lineHeight: 26,
    marginBottom: 8,
  },
  quizMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryIcon: {
    fontSize: 10,
    color: '#ffffff',
    marginRight: 6,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
    textTransform: 'capitalize',
  },
  difficultyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  difficultyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  difficultyText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  quizDescription: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
    marginBottom: 16,
  },
  quizStats: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  statLabel: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#e2e8f0',
    marginHorizontal: 8,
  },
  quizFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  authorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  authorInitial: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  authorName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  createdDate: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 1,
  },
  quizActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  deleteButton: {
    backgroundColor: '#ef4444',
  },
  actionText: {
    fontSize: 12,
  },
  itemSeparator: {
    height: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingCard: {
    backgroundColor: '#ffffff',
    padding: 32,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
    marginTop: 16,
    marginBottom: 4,
  },
  loadingSubtext: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 20,
  },
  loadMoreButton: {
    marginHorizontal: 16,
    marginVertical: 16,
    padding: 16,
    backgroundColor: '#6C5CE7',
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  loadMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  loadMoreSubtext: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  fabButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  fabIcon: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginRight: 8,
  },
  fabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  bottomPadding: {
    height: 100,
  },
  refreshContainer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
});

export default QuizList;