const express = require('express');
const router = express.Router();
const lectureController = require('../controllers/lecture.controller');
const protect = require('../middleware/auth.middleware'); // protect middleware (default export)

// Unprotected routes (e.g., anyone can see lectures)
router.get('/withplan', lectureController.getAllLecturesWithPlan);
router.get('/', lectureController.getAllLectures);
router.get('/:id', lectureController.getLectureById);
router.get('/:lectureId/plan', lectureController.getLecturePlan);

// Protected routes (only authenticated users, e.g., instructors, can modify)
// We might need more granular role-based access control later
router.post('/', protect, lectureController.createLecture);
router.post('/:lectureId/plan', protect, lectureController.createOrUpdateLecturePlan);

// Routes for updating and deleting lectures/plans
router.put('/:id', protect, lectureController.updateLecture);
// router.delete('/:id', protect, lectureController.deleteLecture);
// router.delete('/:lectureId/plan', protect, lectureController.deleteLecturePlan);

module.exports = router;
