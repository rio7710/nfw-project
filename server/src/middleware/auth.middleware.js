const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

// ✅ 토큰 검증 미들웨어
const verifyToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader?.split(' ')[1];

  if (!token) return res.status(401).json({ message: '토큰 없음' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });
    }
    req.user = user;
    next();
  } catch (err) {
    console.error('❌ 토큰 검증 실패:', err.message);
    return res.status(403).json({ message: '유효하지 않은 토큰' });
  }
};

// ✅ 관리자 권한 확인 미들웨어
const isAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.isAdmin) {
      return res.status(403).json({ error: '관리자 권한이 필요합니다.' });
    }
    next();
  } catch (err) {
    console.error('❌ 관리자 확인 실패:', err);
    res.status(500).json({ error: '서버 오류' });
  }
};

module.exports = verifyToken;
module.exports.isAdmin = isAdmin;
