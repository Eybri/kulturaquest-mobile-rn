const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDatabase = require('./config/db');
const cookieParser = require('cookie-parser')
const cloudinary = require('cloudinary');

dotenv.config({path: './config/.env'})
const app = express();

// Connect to MongoDB
connectDatabase();
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
})

// Middlewares
app.use(cors());
app.use(express.json({limit:'50mb'}));
app.use(express.urlencoded({limit: "50mb", extended: true }));
app.use(cookieParser());

// Routes
app.use('/api/v1', require('./routes/authRoutes'));
app.use('/api/v1', require('./routes/chatRoutes'));
app.use('/api/v1', require('./routes/lessonRoutes'))
app.use('/api/v1', require('./routes/galleryRoutes'))
app.use('/api/v1', require('./routes/announcementRoutes'))
app.use('/api/v1', require('./routes/quizRoutes'))
app.use('/api/v1', require('./routes/quizResultRoutes'))
app.use('/api/v1', require('./routes/artStoryRoutes'))
app.use('/api/v1', require('./routes/questRoutes'))
app.use('/api/v1', require('./routes/discussionRoutes'))
app.use('/api/v1', require('./routes/teacherDashboardRoutes'))
app.use('/api/v1', require('./routes/leaderboardsRoutes'))

app.listen(process.env.PORT, () => {
	console.log(`Server started on port:' ${process.env.PORT} in ${process.env.NODE_ENV} mode`);
});
