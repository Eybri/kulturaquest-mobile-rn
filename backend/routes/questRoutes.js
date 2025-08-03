const express = require('express');
const router = express.Router();
const questController = require('../controllers/QuestController');
const upload = require('../utils/multer');
const { isAuthenticatedUser, authorizeRoles } = require('../middlewares/authMiddleware');


router.get(
  '/quest/teacher/submissions',
  isAuthenticatedUser,
  authorizeRoles('teacher'),
  questController.getTeacherSubmissions
);

router.put(
  '/quest/submission/:submissionId',
  isAuthenticatedUser,
  authorizeRoles('teacher'),
  questController.updateSubmission
);

router.post(
  '/quest/join/:questId',
  isAuthenticatedUser,
  authorizeRoles('student'),
  questController.joinQuest
);

router.get(
  '/quest/joined',
  isAuthenticatedUser,
  authorizeRoles('student'),
  questController.getJoinedQuests
);

router.post(
  '/quest/submit/:questId',
  isAuthenticatedUser,
  authorizeRoles('student'),
  upload.single('submission'),
  questController.submitQuestWork
);

router.get(
  '/quest/submissions',
  isAuthenticatedUser,
  authorizeRoles('student'),
  questController.getStudentSubmissions
);

//=============================Quest routes===================================
// Create quest (Teacher/Admin only) - with image upload
router.post(
  '/quest/add',
  isAuthenticatedUser,
  authorizeRoles('teacher', 'admin'),
  upload.array('reference_images', 5), 
  questController.createQuest
);

// Update quest (Teacher/Admin only) - with image upload
router.put(
  '/quest/update/:id',
  isAuthenticatedUser,
  authorizeRoles('teacher', 'admin'),
  upload.array('reference_images', 5),
  questController.updateQuest
);

// Other routes remain unchanged
router.get('/quest/all', questController.getAllQuests);
router.get('/quest/:id', questController.getQuestById);
router.delete('/quest/destroy/:id', isAuthenticatedUser, authorizeRoles('teacher', 'admin'), questController.deleteQuest);

module.exports = router;