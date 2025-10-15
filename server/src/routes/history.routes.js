const express = require('express');
const router = express.Router();
const historyController = require('../controllers/history.controller');
const authMiddleware = require('../middleware/auth.middleware');

// 히스토리 로그 조회
router.get('/', authMiddleware, historyController.getLogs);

// 히스토리 상세 정보 조회
router.get('/:id/detail', authMiddleware, historyController.getLogDetail);

// 테스트용 더미 데이터 생성 (개발 환경에서만 사용)
if (process.env.NODE_ENV !== 'production') {
  router.post('/test/dummy', authMiddleware, historyController.createDummyLogs);
}

module.exports = router;
