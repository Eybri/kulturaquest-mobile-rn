const express = require('express');
const router = express.Router();
const { isAuthenticatedUser } = require('../middlewares/authMiddleware');
const { processMessage, getChatHistory, generateQuiz, getCulturalContext, 
  clearChatHistory, upload 
} = require('../controllers/ArtbotController');

router.route('/send')
  .post(
    isAuthenticatedUser, upload.single('image'), processMessage);

router.route('/history')
  .get(isAuthenticatedUser,getChatHistory);

router.route('/quiz')
  .post(isAuthenticatedUser,generateQuiz);

router.route('/context')
  .post(isAuthenticatedUser,getCulturalContext);

router.route('/clear')
  .delete(isAuthenticatedUser,clearChatHistory);

module.exports = router;