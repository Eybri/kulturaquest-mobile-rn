const Lesson = require('../models/Lesson');
const cloudinary = require('cloudinary').v2;
const upload = require('../utils/multer');
const Student_Progress = require('../models/studentProgress'); // Adjust path as needed

// Add these methods to your existing LessonController.js

// Start or update lesson progress
exports.updateLessonProgress = async (req, res) => {
  try {
    const { lesson_id, status, points } = req.body;
    const student_id = req.user._id;

    // Validate required fields
    if (!lesson_id) {
      return res.status(400).json({
        success: false,
        error: 'Lesson ID is required'
      });
    }

    // Check if lesson exists
    const lesson = await Lesson.findById(lesson_id);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        error: 'Lesson not found'
      });
    }

    // Find existing progress or create new one
    let progress = await Student_Progress.findOne({
      student_id,
      lesson_id
    });

    if (progress) {
      // Update existing progress
      progress.status = status || progress.status;
      progress.points = points !== undefined ? points : progress.points;
      
      // Set completed_at if status is completed
      if (status === 'completed' && !progress.completed_at) {
        progress.completed_at = new Date();
      }
      
      await progress.save();
    } else {
      // Create new progress record
      progress = await Student_Progress.create({
        student_id,
        lesson_id,
        status: status || 'in_progress',
        points: points || 0,
        completed_at: status === 'completed' ? new Date() : null
      });
    }

    // Populate lesson details for response
    await progress.populate('lesson_id', 'title description category');

    res.status(200).json({
      success: true,
      message: 'Progress updated successfully',
      progress
    });

  } catch (error) {
    console.error('Error updating lesson progress:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to update lesson progress'
    });
  }
};

exports.getStudentProgress = async (req, res) => {
  try {
    const student_id = req.user._id;
    const { status, limit, page } = req.query;

    // Build query
    let query = { student_id };
    if (status) {
      query.status = status;
    }

    // Pagination
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    // Get progress with lesson details
    const progressList = await Student_Progress.find(query)
      .populate('lesson_id', 'title description category image created_at')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Get total count for pagination
    const totalCount = await Student_Progress.countDocuments(query);

    // Calculate statistics
    const stats = await Student_Progress.aggregate([
      { $match: { student_id: req.user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalPoints: { $sum: '$points' }
        }
      }
    ]);

    const statistics = {
      total: totalCount,
      completed: stats.find(s => s._id === 'completed')?.count || 0,
      in_progress: stats.find(s => s._id === 'in_progress')?.count || 0,
      totalPoints: stats.reduce((sum, s) => sum + s.totalPoints, 0)
    };

    res.status(200).json({
      success: true,
      progress: progressList,
      statistics,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalCount / limitNum),
        totalItems: totalCount,
        itemsPerPage: limitNum
      }
    });

  } catch (error) {
    console.error('Error fetching student progress:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch student progress'
    });
  }
};

exports.completeLessonProgress = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { points } = req.body;
    const student_id = req.user._id;

    // Check if lesson exists
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        error: 'Lesson not found'
      });
    }

    // Find or create progress
    let progress = await Student_Progress.findOne({
      student_id,
      lesson_id: lessonId
    });

    if (progress) {
      // Update existing progress
      progress.status = 'completed';
      progress.completed_at = new Date();
      progress.points = points || progress.points || 10; // Default 10 points
      await progress.save();
    } else {
      // Create new completed progress
      progress = await Student_Progress.create({
        student_id,
        lesson_id: lessonId,
        status: 'completed',
        completed_at: new Date(),
        points: points || 10
      });
    }

    // Populate lesson details
    await progress.populate('lesson_id', 'title description category');

    res.status(200).json({
      success: true,
      message: 'Lesson marked as completed successfully!',
      progress
    });

  } catch (error) {
    console.error('Error completing lesson:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to complete lesson'
    });
  }
};
// Create a new lesson
exports.createLesson = async (req, res) => {
  try {
    const { title, description, category } = req.body;
    const uploaded_by = req.user._id; // Assuming you're using authentication middleware

    let imageUrl = null;
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path);
      imageUrl = result.secure_url;
    }

    const lesson = await Lesson.create({
      title,
      description,
      category,
      image: imageUrl,
      uploaded_by
    });

    res.status(201).json({
      success: true,
      lesson,
      message: 'Lesson created successfully'
    });

  } catch (error) {
    console.error('Error creating lesson:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create lesson'
    });
  }
};

exports.getMyLessons = async (req, res) => {
  try {
    const lessons = await Lesson.find({ uploaded_by: req.user._id }).sort({ created_at: -1 });
    
    res.status(200).json({
      success: true,
      count: lessons.length,
      lessons
    });

  } catch (error) {
    console.error('Error fetching user lessons:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch your lessons'
    });
  }
};
// Get all lessons
exports.getAllLessons = async (req, res) => {
  try {
    const lessons = await Lesson.find().sort({ created_at: -1 });
    
    res.status(200).json({
      success: true,
      count: lessons.length,
      lessons
    });

  } catch (error) {
    console.error('Error fetching lessons:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch lessons'
    });
  }
};

// Get single lesson
exports.getLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    
    if (!lesson) {
      return res.status(404).json({
        success: false,
        error: 'Lesson not found'
      });
    }

    res.status(200).json({
      success: true,
      lesson
    });

  } catch (error) {
    console.error('Error fetching lesson:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch lesson'
    });
  }
};

// Update lesson
exports.updateLesson = async (req, res) => {
  try {
    const { title, description, category } = req.body;
    const lesson = await Lesson.findById(req.params.id);

    if (!lesson) {
      return res.status(404).json({
        success: false,
        error: 'Lesson not found'
      });
    }

    // Check if the user is the uploader or admin
    if (lesson.uploaded_by.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this lesson'
      });
    }

    let imageUrl = lesson.image;
    if (req.file) {
      // Delete old image from Cloudinary if exists
      if (lesson.image) {
        const publicId = lesson.image.split('/').pop().split('.')[0];
        await cloudinary.uploader.destroy(publicId);
      }
      
      const result = await cloudinary.uploader.upload(req.file.path);
      imageUrl = result.secure_url;
    }

    const updatedLesson = await Lesson.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        category,
        image: imageUrl
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      lesson: updatedLesson,
      message: 'Lesson updated successfully'
    });

  } catch (error) {
    console.error('Error updating lesson:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to update lesson'
    });
  }
};

// Delete lesson
// Delete lesson
exports.deleteLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);

    if (!lesson) {
      return res.status(404).json({
        success: false,
        error: 'Lesson not found'
      });
    }

    // Check if the user is the uploader or admin
    if (lesson.uploaded_by.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this lesson'
      });
    }

    // Delete image from Cloudinary if exists
    if (lesson.image) {
      const publicId = lesson.image.split('/').pop().split('.')[0];
      await cloudinary.uploader.destroy(publicId);
    }

    // Fix: Use deleteOne() instead of remove()
    await lesson.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Lesson deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting lesson:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete lesson'
    });
  }
};