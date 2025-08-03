const Quiz = require('../models/Quiz');
const User = require('../models/User');

// Create a new quiz (Teacher only)
exports.createQuiz = async (req, res) => {
    try {
        const { title, description, category, questions } = req.body;

        // Validate required fields
        if (!title || !description || !category || !questions || questions.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Title, category, and at least one question are required'
            });
        }

        // Validate questions format
        for (let i = 0; i < questions.length; i++) {
            const question = questions[i];
            if (!question.question || !question.answer) {
                return res.status(400).json({
                    success: false,
                    message: `Question ${i + 1} must have both question and answer fields`
                });
            }
            if (question.choices && question.choices.length < 2) {
                return res.status(400).json({
                    success: false,
                    message: `Question ${i + 1} must have at least 2 choices if choices are provided`
                });
            }
        }

        const quiz = new Quiz({
            title,
            description,
            category,
            questions,
            uploaded_by: req.user._id
        });

        const savedQuiz = await quiz.save();
        await savedQuiz.populate('uploaded_by', 'first_name email');

        res.status(201).json({
            success: true,
            message: 'Quiz created successfully',
            data: savedQuiz
        });
    } catch (error) {
        console.error('Create quiz error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create quiz',
            error: error.message
        });
    }
};

// Get all quizzes (All authenticated users)
exports.getAllQuizzes = async (req, res) => {
    try {
        const { category, page = 1, limit = 10, search } = req.query;
        const skip = (page - 1) * limit;

        // Build query
        let query = {};
        if (category) {
            query.category = category;
        }
        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }


        const quizzes = await Quiz.find(query)
            .populate('uploaded_by', 'first_first_name email')
            .sort({ created_at: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Quiz.countDocuments(query);

        res.status(200).json({
            success: true,
            data: quizzes,
            pagination: {
                current_page: parseInt(page),
                total_pages: Math.ceil(total / limit),
                total_items: total,
                items_per_page: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get all quizzes error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch quizzes',
            error: error.message
        });
    }
};

exports.getMyQuizzes = async (req, res) => {
    try {
        const { page = 1, limit = 10, category } = req.query;
        const skip = (page - 1) * limit;

        let query = { uploaded_by: req.user._id };
        if (category) {
            query.category = category;
        }

        const quizzes = await Quiz.find(query)
            .populate('uploaded_by', 'first_name email')
            .sort({ created_at: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Quiz.countDocuments(query);

        res.status(200).json({
            success: true,
            data: quizzes,
            pagination: {
                current_page: parseInt(page),
                total_pages: Math.ceil(total / limit),
                total_items: total,
                items_per_page: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get my quizzes error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch your quizzes',
            error: error.message
        });
    }
};

exports.getQuizById = async (req, res) => {
    try {
        const { id } = req.params;

        const quiz = await Quiz.findById(id).populate('uploaded_by', 'first_name email');

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }

        res.status(200).json({
            success: true,
            data: quiz
        });
    } catch (error) {
        console.error('Get quiz by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch quiz',
            error: error.message
        });
    }
};

exports.updateQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, category, questions } = req.body;

        const quiz = await Quiz.findById(id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }

        if (req.user.role !== 'admin' && quiz.uploaded_by.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You can only update your own quizzes'
            });
        }

        if (questions) {
            for (let i = 0; i < questions.length; i++) {
                const question = questions[i];
                if (!question.question || !question.answer) {
                    return res.status(400).json({
                        success: false,
                        message: `Question ${i + 1} must have both question and answer fields`
                    });
                }
                if (question.choices && question.choices.length < 2) {
                    return res.status(400).json({
                        success: false,
                        message: `Question ${i + 1} must have at least 2 choices if choices are provided`
                    });
                }
            }
        }

        const updateData = {};
        if (title) updateData.title = title;
        if (description) updateData.description = description;
        if (category) updateData.category = category;
        if (questions) updateData.questions = questions;

        const updatedQuiz = await Quiz.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        ).populate('uploaded_by', 'first_name email');

        res.status(200).json({
            success: true,
            message: 'Quiz updated successfully',
            data: updatedQuiz
        });
    } catch (error) {
        console.error('Update quiz error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update quiz',
            error: error.message
        });
    }
};

exports.deleteQuiz = async (req, res) => {
    try {
        const { id } = req.params;

        const quiz = await Quiz.findById(id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }

        if (req.user.role !== 'admin' && quiz.uploaded_by.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You can only delete your own quizzes'
            });
        }

        await Quiz.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            message: 'Quiz deleted successfully'
        });
    } catch (error) {
        console.error('Delete quiz error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete quiz',
            error: error.message
        });
    }
};

// Get quiz statistics (for teachers and admins)
exports.getQuizStats = async (req, res) => {
    try {
        let query = {};
        
        // If teacher, only show stats for their quizzes
        if (req.user.role === 'teacher') {
            query.uploaded_by = req.user._id;
        }

        const stats = await Quiz.aggregate([
            { $match: query },
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 },
                    totalQuestions: { $sum: { $size: '$questions' } }
                }
            },
            {
                $project: {
                    category: '$_id',
                    count: 1,
                    totalQuestions: 1,
                    _id: 0
                }
            }
        ]);

        const totalQuizzes = await Quiz.countDocuments(query);

        res.status(200).json({
            success: true,
            data: {
                totalQuizzes,
                categoryStats: stats
            }
        });
    } catch (error) {
        console.error('Get quiz stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch quiz statistics',
            error: error.message
        });
    }
};