// server/src/routes/protected.routes.js
const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth.middleware');

router.get('/profile', verifyToken, (req, res) => {
  // ✅ 수정: req.userId → req.user.id (2025-08-26 17:50)
  res.json({ message: '🔒 보호된 정보입니다.', userId: req.user.id });
});
console.log('✅ 보호된 라우트 접근:');
module.exports = router;
