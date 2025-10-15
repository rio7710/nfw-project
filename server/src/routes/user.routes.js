const express = require('express');
const router = express.Router();

// ✅ 컨트롤러 함수 import
const {
  createUser,
  getUsers,
  loginUser,
  getCurrentUser, // ✅ 추가
} = require('../controllers/user.controller');

// ✅ 인증 미들웨어 import
const verifyToken = require('../middleware/auth.middleware');

// 회원 등록
router.post('/', createUser);

// 로그인
router.post('/login', loginUser);

// 🔒 보호된 사용자 목록 조회 (토큰 필요)
router.get('/', verifyToken, getUsers);

// 🔒 로그인된 사용자 정보 조회 (내 정보)
router.get('/me', verifyToken, getCurrentUser); // ✅ 변경된 부분

module.exports = router;
