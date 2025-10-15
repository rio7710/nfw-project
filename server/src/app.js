// server/src/app.js
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { createServer } = require('http');
const { initSocket } = require('./utils/socket');
const protectedRoutes = require('./routes/protected.routes');
const adminRoutes = require('./routes/admin.routes');
dotenv.config();

const app = express();
const httpServer = createServer(app);
app.use(cors());
app.use(express.json());
app.use('/api/protected', protectedRoutes);
app.use('/api/admin', adminRoutes); // ✅ 추가
// DB 연결
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB 연결 성공'))
  .catch(err => console.error('❌ MongoDB 연결 실패:', err));

// 라우터 연결
const userRoutes = require('./routes/user.routes');
const lectureRoutes = require('./routes/lecture.routes'); // 강의 라우트 추가
const sessionRoutes = require('./routes/session.routes');
const debugRoutes = require('./routes/debug.routes');

app.use('/api/users', userRoutes);
app.use('/api/lectures', lectureRoutes); // 강의 라우트 등록
app.use('/api/sessions', sessionRoutes);
app.use('/api/debug', debugRoutes);
app.use('/api/history', require('./routes/history.routes'));
app.use('/api/instructors', require('./routes/instructor.routes')); // 강사 라우트 등록

// Socket.IO 초기화
const io = initSocket(httpServer);

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`✅ 서버가 ${PORT}번 포트에서 실행 중입니다.`);
});
