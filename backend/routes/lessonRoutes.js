const express = require('express');
const router = express.Router();
const upload = require('../utils/multer');
const {
  createLesson,
  getAllLessons,
  getLesson,
  updateLesson,
  deleteLesson,
  getMyLessons,
  updateLessonProgress,
  getStudentProgress,
  completeLessonProgress
} = require('../controllers/LessonController');
const { isAuthenticatedUser, authorizeRoles, optionalAuth } = require('../middlewares/authMiddleware');


router.post(
  '/lesson/:lessonId/progress',
  isAuthenticatedUser,
  authorizeRoles('student', 'admin'), // Adjust roles as needed
  updateLessonProgress
);

router.get(
  '/student/progress',
  isAuthenticatedUser,
  authorizeRoles('student', 'admin'),
  getStudentProgress
);
router.put(
  '/lesson/:lessonId/complete',
  isAuthenticatedUser,
  authorizeRoles('student', 'admin'),
  completeLessonProgress
);

router.get('/my/lessons', isAuthenticatedUser,authorizeRoles('teacher', 'admin'), getMyLessons); 
// Public routes
router.get('/lessons', getAllLessons);
router.get('/lesson/:id', getLesson);

// Protected routes (require authentication)
router.post(
  '/lesson/add',
  isAuthenticatedUser,
  authorizeRoles('teacher', 'admin'),
  upload.single('image'),
  createLesson
);

router.put(
  '/lesson/:id',
  isAuthenticatedUser,
  authorizeRoles('teacher', 'admin'),
  upload.single('image'),
  updateLesson
);

router.delete(
  '/lesson/destroy/:id',
  isAuthenticatedUser,
  authorizeRoles('teacher', 'admin'),
  deleteLesson
);

module.exports = router;