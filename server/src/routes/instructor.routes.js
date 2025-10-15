const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth.middleware');
const Instructor = require('../models/Instructor');
const User = require('../models/User');

/**
 * 강사 목록 조회
 * GET /api/instructors
 */
router.get('/', async (req, res) => {
  try {
    const instructors = await Instructor.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    res.json(instructors);
  } catch (error) {
    console.error('강사 목록 조회 실패:', error);
    res.status(500).json({ error: '서버 오류로 강사 목록 조회에 실패했습니다.' });
  }
});

/**
 * 강사 상세 정보 조회
 * GET /api/instructors/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const instructor = await Instructor.findById(req.params.id)
      .populate('userId', 'name email');
    
    if (!instructor) {
      return res.status(404).json({ error: '강사를 찾을 수 없습니다.' });
    }
    
    res.json(instructor);
  } catch (error) {
    console.error('강사 상세 정보 조회 실패:', error);
    res.status(500).json({ error: '서버 오류로 강사 상세 정보 조회에 실패했습니다.' });
  }
});

/**
 * 강사 등록 신청
 * POST /api/instructors/register
 * 필요: JWT 토큰
 */
router.post('/register', auth, async (req, res) => {
  try {
    const userId = req.user.id; // auth 미들웨어에서 설정된 사용자 ID


    // 사용자 role을 instructor로 업데이트
    await User.findByIdAndUpdate(userId, { role: 'instructor' });

    // 수신 데이터 전처리: 빈 문자열을 null로, 날짜 문자열을 Date로 변환
    const sanitizeDate = (val) => {
      if (!val) return null;
      const d = new Date(val);
      return isNaN(d.getTime()) ? null : d;
    };

    const sanitizeArray = (arr, dateFields = []) => {
      if (!Array.isArray(arr)) return [];
      return arr.map(item => {
        const copy = {};
        Object.keys(item || {}).forEach(k => {
          const v = item[k];
          if (v === '') {
            copy[k] = null;
          } else if (dateFields.includes(k)) {
            copy[k] = sanitizeDate(v);
          } else {
            copy[k] = v;
          }
        });
        return copy;
      });
    };

    const instructorData = {
      userId,
      title: req.body.title || '',
      phoneNumber: req.body.phoneNumber || '',
      birthDate: sanitizeDate(req.body.birthDate),
      gender: req.body.gender || '',
      academicBackground: {
        schools: sanitizeArray(req.body.academicBackground?.schools, ['startDate', 'endDate'])
      },
      careers: sanitizeArray(req.body.careers, ['startDate', 'endDate']),
      teachingExperience: {
        lectures: sanitizeArray(req.body.teachingExperience?.lectures, ['startDate', 'endDate']),
        certificates: sanitizeArray(req.body.teachingExperience?.certificates, ['issueDate']),
        papers: sanitizeArray(req.body.teachingExperience?.papers, ['publishDate']),
        books: sanitizeArray(req.body.teachingExperience?.books, ['publishDate'])
      },
      fromId: req.body.fromId || null  // 복사된 경우 원본 강사 ID
    };

    const instructor = new Instructor(instructorData);
    await instructor.save();

    res.status(201).json({
      message: '강사 등록이 완료되었습니다. 관리자 승인 후 강사 활동이 가능합니다.',
      instructor
    });
  } catch (error) {
  console.error('강사 등록 실패:', error);
  // 개발 중 디테일한 에러 메시지 반환(운영에서는 숨겨야 함)
  res.status(500).json({ error: error.message || '서버 오류로 강사 등록에 실패했습니다.' });
  }
});

/**
 * 강사 정보 업데이트
 * PATCH /api/instructors/:id
 * 필요: JWT 토큰
 */
router.patch('/:id', auth, async (req, res) => {
  try {
    const instructorId = req.params.id;
    
    // 강사 존재 여부 확인
    const instructor = await Instructor.findById(instructorId);
    if (!instructor) {
      return res.status(404).json({ error: '해당 강사를 찾을 수 없습니다.' });
    }

    // 현재 사용자 상세 정보 조회
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
    }

    // 권한 검사
    // 1. 본인이거나
    // 2. 관리자(admin) 이거나
    // 3. 강사이면서 A권한(isAdmin)이 있는 경우
    const hasPermission = 
      instructor.userId.toString() === req.user.id || 
      currentUser.role === 'admin' ||
      (currentUser.role === 'instructor' && currentUser.isAdmin);

    if (!hasPermission) {
      return res.status(403).json({ error: '권한이 없습니다. 본인이거나 관리자 권한이 필요합니다.' });
    }

    // 업데이트할 데이터
    const updateData = {
      title: req.body.title,
      phoneNumber: req.body.phoneNumber,
      birthDate: req.body.birthDate,
      gender: req.body.gender,
      academicBackground: req.body.academicBackground,
      careers: req.body.careers,
      teachingExperience: req.body.teachingExperience
    };

    // 강사 정보 업데이트
    const updatedInstructor = await Instructor.findByIdAndUpdate(
      instructorId,
      updateData,
      { new: true, runValidators: true }
    ).populate('userId', 'name email');

    res.json({
      message: '강사 정보가 업데이트되었습니다.',
      instructor: updatedInstructor
    });
  } catch (error) {
    console.error('강사 정보 업데이트 실패:', error);
    res.status(500).json({ error: '서버 오류로 강사 정보 업데이트에 실패했습니다.' });
  }
});

module.exports = router;
