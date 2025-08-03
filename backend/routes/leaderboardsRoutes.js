const express = require('express');
const router = express.Router();
const {
  getDailyLeaderboard,
  getWeeklyLeaderboard,
  getUserLeaderboardPosition,
  getTopPerformers
} = require('../controllers/LeaderboardsController');
const { isAuthenticatedUser } = require('../middlewares/authMiddleware');

// Public routes
router.get('/leaderboard/daily', getDailyLeaderboard);
router.get('/leaderboard/weekly', getWeeklyLeaderboard);
router.get('/leaderboard/top-performers', getTopPerformers);

// Protected routes
router.get('/leaderboard/me', isAuthenticatedUser, getUserLeaderboardPosition);

module.exports = router;