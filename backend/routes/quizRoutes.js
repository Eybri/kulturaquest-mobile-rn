const express = require('express');
const router = express.Router();
const { 
    isAuthenticatedUser, 
    authorizeRoles 
} = require('../middlewares/authMiddleware');
const {
    createQuiz,
    getAllQuizzes,
    getMyQuizzes,
    getQuizById,
    updateQuiz,
    deleteQuiz,
    getQuizStats
} = require('../controllers/QuizController');

// Routes for all authenticated users
router.get('/quiz/all', isAuthenticatedUser, getAllQuizzes);
router.get('/quiz/:id', isAuthenticatedUser, getQuizById);

// Routes for teachers and admins
router.post('/quiz/add', 
    isAuthenticatedUser, 
    authorizeRoles('teacher', 'admin'), 
    createQuiz
);

router.get('/my/quizzes', 
    isAuthenticatedUser, 
    authorizeRoles('teacher', 'admin'), 
    getMyQuizzes
);

router.put('/quiz/:id', 
    isAuthenticatedUser, 
    authorizeRoles('teacher', 'admin'), 
    updateQuiz
);

router.delete('/quiz/:id', 
    isAuthenticatedUser, 
    authorizeRoles('teacher', 'admin'), 
    deleteQuiz
);

router.get('/stats/overview', 
    isAuthenticatedUser, 
    authorizeRoles('teacher', 'admin'), 
    getQuizStats
);

module.exports = router;