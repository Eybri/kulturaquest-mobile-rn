// hooks/useLessonProgress.js
import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import baseURL from '../assets/common/baseurl';
import authToken from '../utils/authToken';

const useLessonProgress = () => {
  const [progressData, setProgressData] = useState([]);
  const [statistics, setStatistics] = useState({
    total: 0,
    completed: 0,
    in_progress: 0,
    totalPoints: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch user progress from backend
  const fetchProgress = useCallback(async (page = 1, limit = 10, status = null) => {
    try {
      setLoading(true);
      setError(null);
      
      const token = await authToken.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      let url = `${baseURL}/student/progress?page=${page}&limit=${limit}`;
      if (status) {
        url += `&status=${status}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        setProgressData(data.progress);
        setStatistics(data.statistics);
        return data;
      } else {
        throw new Error(data.error || 'Failed to fetch progress');
      }
    } catch (err) {
      console.error('Error fetching progress:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update lesson progress
  const updateProgress = useCallback(async (lessonId, status, points = 0) => {
    try {
      const token = await authToken.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`${baseURL}/lesson/${lessonId}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          lesson_id: lessonId,
          status,
          points
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Update local state
        setProgressData(prevData => {
          const existingIndex = prevData.findIndex(p => p.lesson_id._id === lessonId);
          if (existingIndex >= 0) {
            // Update existing progress
            const updated = [...prevData];
            updated[existingIndex] = data.progress;
            return updated;
          } else {
            // Add new progress
            return [...prevData, data.progress];
          }
        });
        
        // Refresh statistics
        await fetchProgress();
        return data.progress;
      } else {
        throw new Error(data.error || 'Failed to update progress');
      }
    } catch (err) {
      console.error('Error updating progress:', err);
      setError(err.message);
      throw err;
    }
  }, [fetchProgress]);

  // Complete a lesson
  const completeLesson = useCallback(async (lessonId, points = 10) => {
    try {
      const token = await authToken.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch(`${baseURL}/lesson/${lessonId}/complete`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ points }),
      });

      const data = await response.json();

      if (data.success) {
        // Update local state
        setProgressData(prevData => {
          const existingIndex = prevData.findIndex(p => p.lesson_id._id === lessonId);
          if (existingIndex >= 0) {
            // Update existing progress
            const updated = [...prevData];
            updated[existingIndex] = data.progress;
            return updated;
          } else {
            // Add new progress
            return [...prevData, data.progress];
          }
        });
        
        // Refresh statistics
        await fetchProgress();
        return data.progress;
      } else {
        throw new Error(data.error || 'Failed to complete lesson');
      }
    } catch (err) {
      console.error('Error completing lesson:', err);
      setError(err.message);
      throw err;
    }
  }, [fetchProgress]);

  // Get lesson progress by ID
  const getLessonProgress = useCallback((lessonId) => {
    return progressData.find(progress => 
      progress.lesson_id && progress.lesson_id._id === lessonId
    );
  }, [progressData]);

  // Get lesson status
  const getLessonStatus = useCallback((lessonId) => {
    const progress = getLessonProgress(lessonId);
    if (!progress) return 'not_started';
    return progress.status;
  }, [getLessonProgress]);

  // Get lesson points
  const getLessonPoints = useCallback((lessonId) => {
    const progress = getLessonProgress(lessonId);
    return progress ? progress.points : 0;
  }, [getLessonProgress]);

  // Check if lesson is completed
  const isLessonCompleted = useCallback((lessonId) => {
    return getLessonStatus(lessonId) === 'completed';
  }, [getLessonStatus]);

  // Check if lesson is in progress
  const isLessonInProgress = useCallback((lessonId) => {
    return getLessonStatus(lessonId) === 'in_progress';
  }, [getLessonStatus]);

  // Get completed lessons count
  const getCompletedCount = useCallback(() => {
    return statistics.completed;
  }, [statistics.completed]);

  // Get in progress lessons count
  const getInProgressCount = useCallback(() => {
    return statistics.in_progress - statistics.completed;
  }, [statistics.in_progress, statistics.completed]);

  // Get total points earned
  const getTotalPoints = useCallback(() => {
    return statistics.totalPoints;
  }, [statistics.totalPoints]);

  // Calculate progress percentage
  const getProgressPercentage = useCallback((totalLessons) => {
    if (!totalLessons || totalLessons === 0) return 0;
    return Math.round((statistics.completed / totalLessons) * 100);
  }, [statistics.completed]);

  // Start a lesson (mark as in_progress)
  const startLesson = useCallback(async (lessonId) => {
    const currentStatus = getLessonStatus(lessonId);
    if (currentStatus === 'not_started') {
      return await updateProgress(lessonId, 'in_progress');
    }
    return getLessonProgress(lessonId);
  }, [getLessonStatus, updateProgress, getLessonProgress]);

  // Mark lesson as done with confirmation
  const markLessonAsDone = useCallback(async (lessonId, lessonTitle, points = 10) => {
    return new Promise((resolve) => {
      Alert.alert(
        'Mark as Complete',
        `Are you sure you want to mark "${lessonTitle}" as completed?`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => resolve(null)
          },
          {
            text: 'Mark Complete',
            onPress: async () => {
              try {
                const result = await completeLesson(lessonId, points);
                Alert.alert(
                  'Congratulations!', 
                  `You have completed: ${lessonTitle}\nYou earned ${points} points!`
                );
                resolve(result);
              } catch (error) {
                Alert.alert('Error', error.message);
                resolve(null);
              }
            }
          }
        ]
      );
    });
  }, [completeLesson]);

  // Reset error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Initial load
  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  return {
    // Data
    progressData,
    statistics,
    loading,
    error,
    
    // Actions
    fetchProgress,
    updateProgress,
    completeLesson,
    startLesson,
    markLessonAsDone,
    clearError,
    
    // Helpers
    getLessonProgress,
    getLessonStatus,
    getLessonPoints,
    isLessonCompleted,
    isLessonInProgress,
    getCompletedCount,
    getInProgressCount,
    getTotalPoints,
    getProgressPercentage
  };
};

export default useLessonProgress;