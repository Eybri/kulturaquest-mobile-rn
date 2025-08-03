const Quest = require('../models/Quest');
const Lesson = require('../models/Lesson');
const User = require('../models/User');
const Quiz = require('../models/Quiz');
const Quiz_Result = require('../models/quizResult');
const Quest_Participation = require('../models/questParticipation');
const Quest_Submission = require('../models/questSubmission');

// Helper function to get teacher's students
const getTeacherStudents = async (teacherId) => {
  return await User.find({ 
    role: 'student',
    // Assuming you have a way to associate students with teachers
    // This might need adjustment based on your actual schema
    _id: { $in: await getStudentIdsForTeacher(teacherId) }
  });
};

// Helper to get student IDs for a teacher
const getStudentIdsForTeacher = async (teacherId) => {
  const participations = await Quest_Participation.find({
    quest_id: { $in: await Quest.find({ teacher_id: teacherId }).distinct('_id') }
  }).distinct('student_id');
  return participations;
};

// 1. Dashboard Overview
exports.getDashboardOverview = async (req, res) => {
  try {
    const teacherId = req.user.id;
    
    const [quests, lessons, quizzes, students] = await Promise.all([
      Quest.countDocuments({ teacher_id: teacherId }),
      Lesson.countDocuments({ uploaded_by: teacherId }),
      Quiz.countDocuments({ uploaded_by: teacherId }),
      getTeacherStudents(teacherId).then(students => students.length)
    ]);

    const activeQuests = await Quest.countDocuments({ 
      teacher_id: teacherId,
      deadline: { $gte: new Date() }
    });

    const questIds = await Quest.find({ teacher_id: teacherId }).distinct('_id');
    const submissions = await Quest_Submission.countDocuments({ quest_id: { $in: questIds } });
    const pendingSubmissions = await Quest_Submission.countDocuments({ 
      quest_id: { $in: questIds },
      status: 'pending'
    });

    res.status(200).json({
      success: true,
      data: {
        summary: {
          quests,
          activeQuests,
          lessons,
          quizzes,
          students,
          submissions,
          pendingSubmissions
        },
        quickStats: {
          avgStudentParticipation: await calculateAvgParticipation(teacherId),
          completionRate: await calculateCompletionRate(teacherId),
          topPerformingStudent: await getTopPerformingStudent(teacherId)
        }
      }
    });

  } catch (error) {
    console.error('Dashboard overview error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch dashboard overview' });
  }
};

// 2. Engagement Metrics
exports.getEngagementMetrics = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const questIds = await Quest.find({ teacher_id: teacherId }).distinct('_id');
    
    // Engagement by quest difficulty
    const difficultyEngagement = await Quest.aggregate([
      { $match: { _id: { $in: questIds } } },
      {
        $lookup: {
          from: 'quest_participations',
          localField: '_id',
          foreignField: 'quest_id',
          as: 'participations'
        }
      },
      {
        $group: {
          _id: '$difficulty',
          totalQuests: { $sum: 1 },
          totalParticipants: { $sum: { $size: '$participations' } },
          avgParticipants: { $avg: { $size: '$participations' } }
        }
      }
    ]);

    // Weekly engagement trends
    const weeklyTrends = await Quest_Participation.aggregate([
      { $match: { quest_id: { $in: questIds } } },
      {
        $group: {
          _id: {
            year: { $year: '$joined_at' },
            week: { $week: '$joined_at' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.week': 1 } },
      { $limit: 12 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        difficultyEngagement,
        weeklyTrends,
        heatmapData: await generateEngagementHeatmap(teacherId)
      }
    });

  } catch (error) {
    console.error('Engagement metrics error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch engagement metrics' });
  }
};

// 3. Quest Performance Analytics
exports.getQuestPerformance = async (req, res) => {
  try {
    const teacherId = req.user.id;
    
    const performanceData = await Quest.aggregate([
      { $match: { teacher_id: teacherId } },
      {
        $lookup: {
          from: 'quest_participations',
          localField: '_id',
          foreignField: 'quest_id',
          as: 'participants'
        }
      },
      {
        $lookup: {
          from: 'quest_submissions',
          localField: '_id',
          foreignField: 'quest_id',
          as: 'submissions'
        }
      },
      {
        $project: {
          title: 1,
          difficulty: 1,
          quest_type: 1,
          max_points: 1,
          participantCount: { $size: '$participants' },
          submissionCount: { $size: '$submissions' },
          completionRate: {
            $cond: {
              if: { $gt: [{ $size: '$participants' }, 0] },
              then: {
                $multiply: [
                  { $divide: [{ $size: '$submissions' }, { $size: '$participants' }] },
                  100
                ]
              },
              else: 0
            }
          },
          avgPoints: {
            $avg: '$submissions.points_awarded'
          }
        }
      },
      { $sort: { completionRate: -1 } }
    ]);

    // Difficulty performance breakdown
    const difficultyPerformance = await Quest.aggregate([
      { $match: { teacher_id: teacherId } },
      {
        $lookup: {
          from: 'quest_submissions',
          localField: '_id',
          foreignField: 'quest_id',
          as: 'submissions'
        }
      },
      {
        $group: {
          _id: '$difficulty',
          avgCompletion: {
            $avg: {
              $cond: {
                if: { $gt: [{ $size: '$submissions' }, 0] },
                then: {
                  $divide: [
                    { $sum: '$submissions.points_awarded' },
                    { $sum: '$max_points' }
                  ]
                },
                else: 0
              }
            }
          },
          avgPoints: { $avg: '$submissions.points_awarded' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        performanceData,
        difficultyPerformance,
        questTypeComparison: await getQuestTypeComparison(teacherId)
      }
    });

  } catch (error) {
    console.error('Quest performance error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch quest performance' });
  }
};

// 4. Learning Progress Tracking
exports.getLearningProgress = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const studentIds = await getStudentIdsForTeacher(teacherId);
    
    // Quiz performance
    const quizPerformance = await Quiz_Result.aggregate([
      { $match: { student_email: { $in: await User.find({ _id: { $in: studentIds } }).distinct('email') } } },
      {
        $group: {
          _id: '$quiz_id',
          avgScore: { $avg: { $divide: ['$score', '$total'] } },
          highScore: { $max: { $divide: ['$score', '$total'] } },
          lowScore: { $min: { $divide: ['$score', '$total'] } }
        }
      },
      {
        $lookup: {
          from: 'quizzes',
          localField: '_id',
          foreignField: '_id',
          as: 'quiz'
        }
      },
      { $unwind: '$quiz' },
      { $sort: { 'quiz.created_at': -1 } },
      { $limit: 5 }
    ]);

    // Skill progression
    const skillProgression = await Quest_Submission.aggregate([
      { 
        $match: { 
          student_id: { $in: studentIds },
          status: 'approved'
        } 
      },
      {
        $lookup: {
          from: 'quests',
          localField: 'quest_id',
          foreignField: '_id',
          as: 'quest'
        }
      },
      { $unwind: '$quest' },
      {
        $group: {
          _id: '$quest.difficulty',
          avgPoints: { $avg: '$points_awarded' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        quizPerformance,
        skillProgression,
        learningPath: await generateLearningPath(teacherId)
      }
    });

  } catch (error) {
    console.error('Learning progress error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch learning progress' });
  }
};

// 5. Student Distribution Analytics
exports.getStudentDistribution = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const students = await getTeacherStudents(teacherId);
    
    // Age distribution
    const ageDistribution = await User.aggregate([
      { $match: { _id: { $in: students.map(s => s._id) } } },
      {
        $group: {
          _id: {
            $floor: {
              $divide: [
                { $subtract: [new Date(), '$birthday'] },
                31536000000 // milliseconds in a year
              ]
            }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Performance tiers
    const performanceTiers = await Quest_Submission.aggregate([
      { 
        $match: { 
          student_id: { $in: students.map(s => s._id) },
          status: 'approved'
        } 
      },
      {
        $group: {
          _id: '$student_id',
          avgScore: { $avg: '$points_awarded' }
        }
      },
      {
        $bucket: {
          groupBy: '$avgScore',
          boundaries: [0, 50, 70, 85, 100],
          default: 'Other',
          output: {
            count: { $sum: 1 },
            students: { $push: '$_id' }
          }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        ageDistribution,
        performanceTiers,
        engagementLevels: await calculateEngagementLevels(teacherId)
      }
    });

  } catch (error) {
    console.error('Student distribution error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch student distribution' });
  }
};

// 6. Recent Activity Feed
exports.getRecentActivity = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const questIds = await Quest.find({ teacher_id: teacherId }).distinct('_id');
    
    const recentSubmissions = await Quest_Submission.find({ 
      quest_id: { $in: questIds }
    })
    .sort({ submitted_at: -1 })
    .limit(10)
    .populate('quest_id', 'title')
    .populate('student_id', 'first_name last_name');

    const recentParticipations = await Quest_Participation.find({
      quest_id: { $in: questIds }
    })
    .sort({ joined_at: -1 })
    .limit(10)
    .populate('quest_id', 'title')
    .populate('student_id', 'first_name last_name');

    const recentQuizAttempts = await Quiz_Result.find({
      student_email: { $in: await User.find({ _id: { $in: await getStudentIdsForTeacher(teacherId) } }).distinct('email') }
    })
    .sort({ submitted_at: -1 })
    .limit(5)
    .populate('quiz_id', 'title');

    res.status(200).json({
      success: true,
      data: {
        submissions: recentSubmissions,
        participations: recentParticipations,
        quizAttempts: recentQuizAttempts
      }
    });

  } catch (error) {
    console.error('Recent activity error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch recent activity' });
  }
};

// 7. Art Medium Trends
exports.getArtMediumTrends = async (req, res) => {
  try {
    const teacherId = req.user.id;
    
    const mediumUsage = await Quest.aggregate([
      { $match: { teacher_id: teacherId } },
      { $unwind: '$art_mediums' },
      {
        $group: {
          _id: '$art_mediums',
          count: { $sum: 1 },
          avgPoints: {
            $avg: {
              $let: {
                vars: {
                  submissions: {
                    $size: {
                      $ifNull: ['$submissions', []]
                    }
                  }
                },
                in: {
                  $cond: {
                    if: { $gt: ['$$submissions', 0] },
                    then: {
                      $divide: [
                        { $sum: '$submissions.points_awarded' },
                        '$$submissions'
                      ]
                    },
                    else: 0
                  }
                }
              }
            }
          }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const mediumPerformance = await Quest_Submission.aggregate([
      {
        $lookup: {
          from: 'quests',
          localField: 'quest_id',
          foreignField: '_id',
          as: 'quest'
        }
      },
      { $unwind: '$quest' },
      { $match: { 'quest.teacher_id': teacherId } },
      { $unwind: '$quest.art_mediums' },
      {
        $group: {
          _id: '$quest.art_mediums',
          avgScore: { $avg: '$points_awarded' },
          completionRate: {
            $avg: {
              $cond: [
                { $gt: ['$points_awarded', 0] },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        mediumUsage,
        mediumPerformance,
        mediumTrends: await calculateMediumTrends(teacherId)
      }
    });

  } catch (error) {
    console.error('Art medium trends error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch art medium trends' });
  }
};

// 8. Category Distribution
exports.getCategoryDistribution = async (req, res) => {
  try {
    const teacherId = req.user.id;
    
    const [questCategories, lessonCategories, quizCategories] = await Promise.all([
      Quest.aggregate([
        { $match: { teacher_id: teacherId } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      Lesson.aggregate([
        { $match: { uploaded_by: teacherId } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      Quiz.aggregate([
        { $match: { uploaded_by: teacherId } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ])
    ]);

    res.status(200).json({
      success: true,
      data: {
        questCategories,
        lessonCategories,
        quizCategories,
        categoryPerformance: await calculateCategoryPerformance(teacherId)
      }
    });

  } catch (error) {
    console.error('Category distribution error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch category distribution' });
  }
};

// 9. Time Series Analytics
exports.getTimeSeriesAnalytics = async (req, res) => {
  try {
    const teacherId = req.user.id;
    const questIds = await Quest.find({ teacher_id: teacherId }).distinct('_id');
    const studentIds = await getStudentIdsForTeacher(teacherId);
    
    const [participationTrends, submissionTrends, performanceTrends] = await Promise.all([
      // Participation trends
      Quest_Participation.aggregate([
        { $match: { quest_id: { $in: questIds } } },
        {
          $group: {
            _id: {
              year: { $year: '$joined_at' },
              month: { $month: '$joined_at' }
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]),
      
      // Submission trends
      Quest_Submission.aggregate([
        { $match: { quest_id: { $in: questIds } } },
        {
          $group: {
            _id: {
              year: { $year: '$submitted_at' },
              month: { $month: '$submitted_at' }
            },
            count: { $sum: 1 },
            avgPoints: { $avg: '$points_awarded' }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]),
      
      // Performance trends
      Quiz_Result.aggregate([
        { $match: { student_email: { $in: await User.find({ _id: { $in: studentIds } }).distinct('email') } } },
        {
          $group: {
            _id: {
              year: { $year: '$submitted_at' },
              month: { $month: '$submitted_at' }
            },
            avgScore: { $avg: { $divide: ['$score', '$total'] } }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ])
    ]);

    res.status(200).json({
      success: true,
      data: {
        participationTrends,
        submissionTrends,
        performanceTrends,
        engagementTrends: await calculateEngagementTrends(teacherId)
      }
    });

  } catch (error) {
    console.error('Time series analytics error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch time series analytics' });
  }
};

// Helper Functions

async function calculateAvgParticipation(teacherId) {
  const questIds = await Quest.find({ teacher_id: teacherId }).distinct('_id');
  const result = await Quest_Participation.aggregate([
    { $match: { quest_id: { $in: questIds } } },
    {
      $group: {
        _id: '$quest_id',
        count: { $sum: 1 }
      }
    },
    {
      $group: {
        _id: null,
        avg: { $avg: '$count' }
      }
    }
  ]);
  return result[0]?.avg || 0;
}

async function calculateCompletionRate(teacherId) {
  const questIds = await Quest.find({ teacher_id: teacherId }).distinct('_id');
  const [participations, submissions] = await Promise.all([
    Quest_Participation.countDocuments({ quest_id: { $in: questIds } }),
    Quest_Submission.countDocuments({ quest_id: { $in: questIds } })
  ]);
  return participations > 0 ? (submissions / participations) * 100 : 0;
}

async function getTopPerformingStudent(teacherId) {
  const studentIds = await getStudentIdsForTeacher(teacherId);
  const result = await Quest_Submission.aggregate([
    { 
      $match: { 
        student_id: { $in: studentIds },
        status: 'approved'
      } 
    },
    {
      $group: {
        _id: '$student_id',
        totalPoints: { $sum: '$points_awarded' },
        count: { $sum: 1 }
      }
    },
    { $sort: { totalPoints: -1 } },
    { $limit: 1 },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'student'
      }
    },
    { $unwind: '$student' }
  ]);
  return result[0] || null;
}

async function generateEngagementHeatmap(teacherId) {
  // Implementation for generating weekly engagement heatmap data
  // This would return data structured for a calendar heatmap visualization
}

async function getQuestTypeComparison(teacherId) {
  // Compare individual vs group quest performance
}

async function generateLearningPath(teacherId) {
  // Generate recommended learning path based on student performance
}

async function calculateEngagementLevels(teacherId) {
  // Categorize students by engagement level (high, medium, low)
}

async function calculateMediumTrends(teacherId) {
  // Track popularity of art mediums over time
}

async function calculateCategoryPerformance(teacherId) {
  // Compare performance across different categories
}

async function calculateEngagementTrends(teacherId) {
  // Track engagement metrics over time
}