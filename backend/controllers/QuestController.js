const Quest = require('../models/Quest');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');
const QuestParticipation = require('../models/questParticipation');//this is already perfect 
const QuestSubmission = require('../models/questSubmission'); //this is already perfect 

exports.getTeacherSubmissions = async (req, res) => {
  try {
    // First find all quests created by this teacher
    const teacherQuests = await Quest.find({ teacher_id: req.user._id });
    
    // Then find all submissions for these quests
    const submissions = await QuestSubmission.find({
      quest_id: { $in: teacherQuests.map(q => q._id) }
    })
    .populate('quest_id', 'title max_points')
    .populate('student_id', 'first_name last_name');

    res.status(200).json({
      success: true,
      submissions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update submission status and points
exports.updateSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { status, points_awarded } = req.body;

    // Verify the submission exists
    const submission = await QuestSubmission.findById(submissionId)
      .populate('quest_id', 'teacher_id max_points');
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    // Check if the quest exists and has a teacher_id
    if (!submission.quest_id || !submission.quest_id.teacher_id) {
      return res.status(404).json({
        success: false,
        message: 'Associated quest not found'
      });
    }

    // Verify the quest belongs to this teacher
    if (submission.quest_id.teacher_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this submission'
      });
    }

    // Validate points don't exceed max points
    if (points_awarded > submission.quest_id.max_points) {
      return res.status(400).json({
        success: false,
        message: `Points awarded cannot exceed ${submission.quest_id.max_points}`
      });
    }

    const updatedSubmission = await QuestSubmission.findByIdAndUpdate(
      submissionId,
      { status, points_awarded },
      { new: true }
    );

    res.status(200).json({
      success: true,
      submission: updatedSubmission
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Student joins a quest
exports.joinQuest = async (req, res) => {
  try {
    const { questId } = req.params;
    const studentId = req.user.id;

    // Check if student already joined
    const existingParticipation = await QuestParticipation.findOne({
      quest_id: questId,
      student_id: studentId
    });

    if (existingParticipation) {
      return res.status(400).json({
        success: false,
        message: 'You have already joined this quest'
      });
    }

    // Create new participation
    const participation = await QuestParticipation.create({
      quest_id: questId,
      student_id: studentId
    });

    res.status(201).json({
      success: true,
      participation
    });

  } catch (error) {
    console.error('Error joining quest:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Get quests joined by student
exports.getJoinedQuests = async (req, res) => {
  try {
    const studentId = req.user.id;

    const participations = await QuestParticipation.find({ student_id: studentId })
      .populate('quest_id')
      .sort({ joined_at: -1 });

    res.status(200).json({
      success: true,
      participations
    });

  } catch (error) {
    console.error('Error fetching joined quests:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Submit quest work
exports.submitQuestWork = async (req, res) => {
  try {
    const { questId } = req.params;
    const studentId = req.user.id;
    const { first_name, last_name } = req.user;

    // Validate file exists
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload your work'
      });
    }

    console.log('File received:', req.file); // Debug log

    let cloudinaryResult;
    
    try {
      // Check if file path exists
      if (!req.file.path) {
        throw new Error('File path not found');
      }

      // Upload to Cloudinary
      cloudinaryResult = await cloudinary.uploader.upload(req.file.path, {
        folder: 'quest_submissions',
        resource_type: 'auto',
        timeout: 120000 // 2 minutes timeout
      });

      console.log('Cloudinary upload result:', cloudinaryResult); // Debug log

    } catch (uploadError) {
      console.error('Cloudinary upload error:', uploadError);
      
      // Clean up temp file if it exists
      if (req.file.path && fs.existsSync(req.file.path)) {
        try {
          fs.unlinkSync(req.file.path);
        } catch (cleanupError) {
          console.error('Error cleaning up temp file:', cleanupError);
        }
      }
      
      return res.status(500).json({
        success: false,
        message: 'Failed to upload file'
      });
    }

    // Clean up temp file after successful upload
    try {
      if (req.file.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    } catch (cleanupError) {
      console.error('Error cleaning up temp file:', cleanupError);
      // Don't return error here as upload was successful
    }

    // Create submission
    const submission = await QuestSubmission.create({
      quest_id: questId,
      student_id: studentId,
      first_name,
      last_name,
      filename: cloudinaryResult.secure_url,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      submission
    });

  } catch (error) {
    console.error('Error submitting quest work:', error);
    
    // Clean up temp file in case of any error
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error('Error cleaning up temp file:', cleanupError);
      }
    }
    
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// Get student's submissions
exports.getStudentSubmissions = async (req, res) => {
  try {
    const studentId = req.user.id;

    const submissions = await QuestSubmission.find({ student_id: studentId })
      .populate('quest_id')
      .sort({ submitted_at: -1 });

    res.status(200).json({
      success: true,
      submissions
    });

  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

//============================= Quest ==================================
const uploadImagesToCloudinary = async (files) => {
  const uploadedImages = [];
  for (const file of files) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'quest_reference_images'
      });
      uploadedImages.push(result.secure_url);
      fs.unlinkSync(file.path); // Remove temp file
    } catch (error) {
      console.error('Error uploading image to Cloudinary:', error);
    }
  }
  return uploadedImages;
};

// Helper function to delete images from Cloudinary
const deleteImagesFromCloudinary = async (imageUrls) => {
  for (const imageUrl of imageUrls) {
    try {
      const publicId = path.basename(imageUrl, path.extname(imageUrl));
      await cloudinary.uploader.destroy(`quest_reference_images/${publicId}`);
    } catch (error) {
      console.error('Error deleting image from Cloudinary:', error);
    }
  }
};

// Create a new quest
exports.createQuest = async (req, res) => {
  try {
    const teacher_id = req.user.id || req.user._id;
    const { 
      title, 
      description, 
      deadline, 
      duration, 
      difficulty, 
      quest_type, 
      max_points,
      learning_objectives,
      art_mediums,
      materials_needed,
      category,
      color_palette
    } = req.body;

    // Validation
    if (!title || !description || !deadline || !duration || !max_points) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields' 
      });
    }

    // Upload images
    const reference_images = req.files?.length > 0 
      ? await uploadImagesToCloudinary(req.files) 
      : [];

    // Parse art_mediums
    let parsedArtMediums = [];
    if (art_mediums) {
      try {
        parsedArtMediums = typeof art_mediums === 'string' 
          ? JSON.parse(art_mediums) 
          : art_mediums;
      } catch (error) {
        console.error('Error parsing art_mediums:', error);
      }
    }

    const quest = await Quest.create({
      teacher_id,
      title,
      description,
      deadline,
      duration: parseInt(duration),
      difficulty,
      quest_type,
      max_points: parseInt(max_points),
      learning_objectives,
      art_mediums: parsedArtMediums,
      materials_needed,
      category,
      color_palette,
      reference_images
    });

    res.status(201).json({ success: true, quest });

  } catch (error) {
    console.error('Create quest error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ success: false, error: 'Validation Error', details: errors });
    }
    
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// Update quest
exports.updateQuest = async (req, res) => {
  try {
    const questId = req.params.id;
    const teacher_id = req.user.id || req.user._id;
    
    // Find and validate quest
    const existingQuest = await Quest.findById(questId);
    if (!existingQuest) {
      return res.status(404).json({ success: false, error: 'Quest not found' });
    }
    
    if (existingQuest.teacher_id.toString() !== teacher_id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }
    
    const { 
      title, 
      description, 
      deadline, 
      duration, 
      difficulty, 
      quest_type, 
      max_points,
      learning_objectives,
      art_mediums,
      materials_needed,
      category,
      color_palette
    } = req.body;

    // Handle image updates
    let reference_images = [...existingQuest.reference_images];
    
    if (req.files?.length > 0) {
      // Upload new images
      const newImages = await uploadImagesToCloudinary(req.files);
      reference_images = [...reference_images, ...newImages];
    }

    // Parse art_mediums
    let parsedArtMediums = existingQuest.art_mediums;
    if (art_mediums) {
      try {
        parsedArtMediums = typeof art_mediums === 'string' 
          ? JSON.parse(art_mediums) 
          : art_mediums;
      } catch (error) {
        console.error('Error parsing art_mediums:', error);
      }
    }

    const updatedQuest = await Quest.findByIdAndUpdate(
      questId,
      {
        title,
        description,
        deadline,
        duration: parseInt(duration),
        difficulty,
        quest_type,
        max_points: parseInt(max_points),
        learning_objectives,
        art_mediums: parsedArtMediums,
        materials_needed,
        category,
        color_palette,
        reference_images
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, quest: updatedQuest });

  } catch (error) {
    console.error('Update quest error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ success: false, error: 'Validation Error', details: errors });
    }
    
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// Get all quests
exports.getAllQuests = async (req, res) => {
  try {
    const quests = await Quest.find();
    res.status(200).json(quests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// Get single quest
exports.getQuestById = async (req, res) => {
  try {
    const quest = await Quest.findById(req.params.id);
    if (!quest) {
      return res.status(404).json({ success: false, error: 'Quest not found' });
    }
    res.status(200).json(quest);
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// Delete quest
exports.deleteQuest = async (req, res) => {
  try {
    const quest = await Quest.findById(req.params.id);
    if (!quest) {
      return res.status(404).json({ success: false, error: 'Quest not found' });
    }

    // Check authorization
    if (quest.teacher_id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    // Delete images from Cloudinary
    if (quest.reference_images?.length > 0) {
      await deleteImagesFromCloudinary(quest.reference_images);
    }

    await quest.deleteOne();

    res.status(200).json({ 
      success: true, 
      message: 'Quest deleted successfully' 
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};