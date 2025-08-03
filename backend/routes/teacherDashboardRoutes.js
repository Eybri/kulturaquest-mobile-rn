const express = require('express');
const router = express.Router();
const {
  getDashboardOverview,
  getEngagementMetrics,
  getQuestPerformance,
  getLearningProgress,
  getStudentDistribution,
  getRecentActivity,
  getArtMediumTrends,
  getCategoryDistribution,
  getTimeSeriesAnalytics
} = require('../controllers/TeacherDashboard');

const { isAuthenticatedUser, authorizeRoles } = require('../middlewares/authMiddleware');

// All routes are protected and only accessible by teachers
router.use(isAuthenticatedUser, authorizeRoles('teacher'));

// Dashboard Overview
router.get('/overview', getDashboardOverview);

// Engagement Metrics
router.get('/engagement', getEngagementMetrics);

// Quest Performance
router.get('/quest-performance', getQuestPerformance);

// Learning Progress
router.get('/learning-progress', getLearningProgress);

// Student Distribution
router.get('/student-distribution', getStudentDistribution);

// Recent Activity
router.get('/recent-activity', getRecentActivity);

// Art Medium Trends
router.get('/art-trends', getArtMediumTrends);

// Category Distribution
router.get('/category-distribution', getCategoryDistribution);

// Time Series Analytics
router.get('/time-series', getTimeSeriesAnalytics);

module.exports = router;