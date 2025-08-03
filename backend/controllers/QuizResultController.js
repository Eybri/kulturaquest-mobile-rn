// controllers/QuizResultController.js
const mongoose = require('mongoose'); // ADD THIS - Missing import
const QuizResult = require('../models/quizResult');
const Quiz = require('../models/Quiz');
const User = require('../models/User');

// Add this new controller function to QuizResultController.js

exports.getCurrentQuizResult = async (req, res) => {
  try {
    const { quizId } = req.params;
    
    // Validate quiz ID format
    if (!mongoose.Types.ObjectId.isValid(quizId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid quiz ID format'
      });
    }

    // Get authenticated user
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Find the most recent quiz result for this user and quiz
    const result = await QuizResult.findOne({
      quiz_id: quizId,
      student_email: user.email
    })
    .populate({
      path: 'quiz_id',
      select: 'title category questions',
      populate: {
        path: 'questions',
        select: 'question options correctAnswer'
      }
    })
    .sort({ submitted_at: -1 }) // Get the most recent attempt
    .limit(1);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'No quiz result found for this quiz'
      });
    }

    // Check if quiz_id populated correctly
    if (!result.quiz_id) {
      return res.status(404).json({
        success: false,
        message: 'Quiz data not found or has been deleted'
      });
    }

    // Calculate additional statistics
    const percentage = result.total > 0 ? ((result.score / result.total) * 100).toFixed(1) : 0;
    const passed = percentage >= 70; // Assuming 70% is passing grade
    
    // Get question details with user's answers - with additional safety checks
    const questionsWithAnswers = result.quiz_id && result.quiz_id.questions 
      ? result.quiz_id.questions.map((question, index) => ({
          question: question.question || 'Question unavailable',
          options: question.options || [],
          correctAnswer: question.correctAnswer !== undefined ? question.correctAnswer : -1,
          userAnswer: result.answers && result.answers[index] !== undefined ? result.answers[index] : null,
          isCorrect: result.answers && result.answers[index] === question.correctAnswer
        }))
      : [];

    const responseData = {
      ...result.toObject(),
      percentage: parseFloat(percentage),
      passed,
      questionsWithAnswers,
      statistics: {
        correctAnswers: result.score || 0,
        totalQuestions: result.total || 0,
        percentage: parseFloat(percentage),
        passed,
        submittedAt: result.submitted_at
      }
    };

    res.status(200).json({
      success: true,
      data: responseData,
      message: 'Quiz result retrieved successfully'
    });

  } catch (error) {
    console.error('Get current quiz result error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quiz result',
      error: error.message
    });
  }
};

exports.createQuizResult = async (req, res) => {
  try {
    const { quiz_id, answers, score, total } = req.body;
    
    // Validate ID format
    if (!mongoose.Types.ObjectId.isValid(quiz_id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid quiz ID format'
      });
    }

    // Get authenticated user
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify the quiz exists
    const quiz = await Quiz.findById(quiz_id);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // Validate score and total
    if (typeof score !== 'number' || typeof total !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'Score and total must be numbers'
      });
    }

    if (score > total || score < 0 || total < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid score or total values'
      });
    }

    // Create and save result
    const quizResult = new QuizResult({
      quiz_id,
      student_email: user.email,
      answers,
      score,
      total,
    });

    const savedResult = await quizResult.save();

    res.status(201).json({
      success: true,
      data: savedResult,
      message: 'Quiz result saved successfully'
    });

  } catch (error) {
    console.error('Create quiz result error:', error);
    
    // Handle validation errors specifically
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: Object.values(error.errors).map(err => err.message)
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to save quiz result',
      error: error.message
    });
  }
};

exports.getQuizResultById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid result ID format'
      });
    }

    const result = await QuizResult.findById(id)
      .populate('quiz_id', 'title questions');

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found'
      });
    }

    // Authorization check
    const user = await User.findById(req.user.id);
    if (user.role === 'student' && result.student_email !== user.email) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to access this result'
      });
    }

    res.status(200).json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Get quiz result by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quiz result',
      error: error.message
    });
  }
};

exports.getQuizResults = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    let query = {};
    if (user.role === 'student') {
      query.student_email = user.email;
    } else if (['teacher', 'admin'].includes(user.role)) {
      const quizzes = await Quiz.find({ uploaded_by: user._id });
      query.quiz_id = { $in: quizzes.map(q => q._id) };
    }

    const results = await QuizResult.find(query)
      .populate('quiz_id', 'title category')
      .sort({ submitted_at: -1 });

    res.status(200).json({
      success: true,
      data: results
    });

  } catch (error) {
    console.error('Get quiz results error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quiz results',
      error: error.message
    });
  }
};