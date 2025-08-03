// routes/quizResultRoutes.js
const express = require('express');
const router = express.Router();
const { isAuthenticatedUser, authorizeRoles } = require('../middlewares/authMiddleware');
const {
  createQuizResult,
  getQuizResults,
  getQuizResultById,
  getCurrentQuizResult
} = require('../controllers/QuizResultController');

// Create quiz result (for students)
router.post('/quiz/results', isAuthenticatedUser, createQuizResult);
// Get specific quiz result (with authorization checks)
router.get('/quiz/results/:id', isAuthenticatedUser, getQuizResultById);
// Get quiz results (for both students and teachers/admins)
router.get('/quiz/results', isAuthenticatedUser, getQuizResults);
router.get('/quiz/:quizId/current-result', isAuthenticatedUser, getCurrentQuizResult);
module.exports = router;