const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');
const {
  getAllUsers,
  toggleAdmin,
  deleteUser,
  updateUser, // ✅ 추가
} = require('../controllers/admin.controller');

router.use(verifyToken, isAdmin); // ✅ 모든 요청에 관리자 인증 필요

router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-admin', toggleAdmin);
router.patch('/users/:id', updateUser); // ✅ 사용자 정보 수정 라우트
router.delete('/users/:id', deleteUser);

module.exports = router;
