const DailyAward = require('../models/leaderBoards');
const User = require('../models/User');
const moment = require('moment');

// Get daily leaderboard
exports.getDailyLeaderboard = async (req, res) => {
  try {
    const today = moment().format('YYYY-MM-DD');
    
    const dailyAward = await DailyAward.findOne({ date: today })
      .populate('top_3_ids', 'first_name last_name profile_pic total_points');

    if (!dailyAward) {
      return res.status(200).json({ 
        success: true, 
        data: {
          date: today,
          awarded: false,
          message: 'No leaderboard data available for today yet',
          top_performers: []
        }
      });
    }

    const topPerformers = dailyAward.top_3_ids.map((user, index) => ({
      position: index + 1,
      user,
      points: dailyAward.top_3_points.get((index + 1).toString()) || 0
    }));

    res.status(200).json({
      success: true,
      data: {
        date: dailyAward.date,
        awarded: dailyAward.awarded,
        top_performers: topPerformers
      }
    });
  } catch (error) {
    console.error('Error fetching daily leaderboard:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get weekly leaderboard
exports.getWeeklyLeaderboard = async (req, res) => {
  try {
    const startOfWeek = moment().startOf('week').format('YYYY-MM-DD');
    const endOfWeek = moment().endOf('week').format('YYYY-MM-DD');

    const weeklyAwards = await DailyAward.find({
      date: { $gte: startOfWeek, $lte: endOfWeek },
      awarded: true
    }).populate('top_3_ids', 'first_name last_name profile_pic');

    const userPoints = new Map();
    weeklyAwards.forEach(award => {
      award.top_3_ids.forEach((user, index) => {
        const points = award.top_3_points.get((index + 1).toString()) || 0;
        const currentPoints = userPoints.get(user._id.toString()) || 0;
        userPoints.set(user._id.toString(), currentPoints + points);
      });
    });

    const sortedLeaderboard = Array.from(userPoints.entries())
      .map(([userId, points]) => ({ userId, points }))
      .sort((a, b) => b.points - a.points);

    const topUsers = await Promise.all(
      sortedLeaderboard.slice(0, 10).map(async item => {
        const user = await User.findById(item.userId, 'first_name last_name profile_pic');
        return {
          user,
          points: item.points
        };
      })
    );

    res.status(200).json({
      success: true,
      data: {
        start_date: startOfWeek,
        end_date: endOfWeek,
        leaderboard: topUsers
      }
    });
  } catch (error) {
    console.error('Error fetching weekly leaderboard:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get current user's leaderboard position
exports.getUserLeaderboardPosition = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = moment().format('YYYY-MM-DD');
    const startOfWeek = moment().startOf('week').format('YYYY-MM-DD');
    const endOfWeek = moment().endOf('week').format('YYYY-MM-DD');

    // Daily position
    const dailyAward = await DailyAward.findOne({ date: today });
    let dailyPosition = null;
    let dailyPoints = 0;

    if (dailyAward) {
      const userIndex = dailyAward.top_3_ids.findIndex(id => id.equals(userId));
      if (userIndex !== -1) {
        dailyPosition = userIndex + 1;
        dailyPoints = dailyAward.top_3_points.get(dailyPosition.toString()) || 0;
      }
    }

    // Weekly position
    const weeklyAwards = await DailyAward.find({
      date: { $gte: startOfWeek, $lte: endOfWeek },
      awarded: true
    });

    let weeklyPoints = 0;
    weeklyAwards.forEach(award => {
      const userIndex = award.top_3_ids.findIndex(id => id.equals(userId));
      if (userIndex !== -1) {
        weeklyPoints += award.top_3_points.get((userIndex + 1).toString()) || 0;
      }
    });

    // Weekly rank
    const allWeeklyPoints = new Map();
    weeklyAwards.forEach(award => {
      award.top_3_ids.forEach((id, index) => {
        const points = award.top_3_points.get((index + 1).toString()) || 0;
        const currentPoints = allWeeklyPoints.get(id.toString()) || 0;
        allWeeklyPoints.set(id.toString(), currentPoints + points);
      });
    });

    const sortedWeekly = Array.from(allWeeklyPoints.entries())
      .sort((a, b) => b[1] - a[1]);

    const weeklyRank = sortedWeekly.findIndex(([id]) => id === userId.toString()) + 1;

    res.status(200).json({
      success: true,
      data: {
        user: req.user.first_name + ' ' + req.user.last_name,
        daily: {
          position: dailyPosition,
          points: dailyPoints
        },
        weekly: {
          position: weeklyRank > 0 ? weeklyRank : null,
          points: weeklyPoints
        },
        total_awards: req.user.total_awards || 0
      }
    });
  } catch (error) {
    console.error('Error fetching user leaderboard position:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get all-time top performers
exports.getTopPerformers = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const topPerformers = await User.find()
      .sort({ total_points: -1 })
      .limit(limit)
      .select('first_name last_name profile_pic total_points total_awards');

    res.status(200).json({
      success: true,
      data: topPerformers
    });
  } catch (error) {
    console.error('Error fetching top performers:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};