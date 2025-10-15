const express = require('express');
const router = express.Router();
const { getSessionById, listSessions } = require('../controllers/session.controller');

router.get('/:id', getSessionById);
router.get('/', listSessions);

module.exports = router;
