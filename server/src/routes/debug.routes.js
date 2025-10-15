const express = require('express');
const router = express.Router();
const { seedTestLectures } = require('../controllers/debug.controller');

router.post('/seed-lectures', seedTestLectures);

module.exports = router;
