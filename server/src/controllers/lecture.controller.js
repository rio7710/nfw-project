const Lecture = require('../models/Lecture');
const LecturePlan = require('../models/LecturePlan');
const Session = require('../models/Session');
const { success, error } = require('../utils/response.helper');

// =============================================
// Lecture Controllers
// =============================================

/**
 * @description Create a new lecture
 * @route POST /api/lectures
 */
exports.createLecture = async (req, res) => {
  try {
    const { title, description } = req.body;
    // Assuming the instructor's ID comes from the authenticated user
    const instructor = req.user.id;

    const newLecture = new Lecture({
      title,
      description,
      instructor,
    });

    // generate a short unique lecture code if not provided
    const generateCode = () => 'a' + Math.random().toString(36).slice(2, 9);
    let code = generateCode();
    let tries = 0;
    while (tries < 10) {
      // eslint-disable-next-line no-await-in-loop
      const exists = await Lecture.findOne({ code });
      if (!exists) break;
      code = generateCode();
      tries += 1;
    }
    newLecture.code = code;

    await newLecture.save();
    return success(res, newLecture, 201, 'Lecture created successfully.');
  } catch (err) {
    return error(res, err.message);
  }
};

/**
 * @description Get all lectures
 * @route GET /api/lectures
 */
exports.getAllLecturesWithPlan = async (req, res) => {
  try {
    const lectures = await Lecture.find()
      .populate('instructor', 'name email')
      .lean();
    
    // Get plans for all lectures
    const lecturesWithPlan = await Promise.all(
      lectures.map(async (lecture) => {
        const plan = await LecturePlan.findOne({ lecture: lecture._id })
          .populate({
            path: 'sessions.session',
            select: 'title content objectives moduleGroup durationMinutes number externalKey'
          })
          .lean();

        // sessions가 없는 경우 빈 배열로 초기화
        if (plan && !plan.sessions) {
          plan.sessions = [];
        }

        return {
          ...lecture,
          plan: plan || { sessions: [] }
        };
      })
    );

    return success(res, lecturesWithPlan);
  } catch (err) {
    return error(res, err.message);
  }
};

exports.getAllLectures = async (req, res) => {
  try {
    const lectures = await Lecture.find().populate('instructor', 'name email');
    return success(res, lectures);
  } catch (err) {
    return error(res, err.message);
  }
};

/**
 * @description Get a single lecture by ID
 * @route GET /api/lectures/:id
 */
exports.updateLecture = async (req, res) => {
  try {
    const { title, description } = req.body;
    const lectureId = req.params.id;

    // 강의가 존재하는지 확인
    const lecture = await Lecture.findById(lectureId);
    if (!lecture) {
      return error(res, '강의를 찾을 수 없습니다.', 404);
    }

    // 강의 작성자만 수정 가능
    if (lecture.instructor.toString() !== req.user.id) {
      return error(res, '권한이 없습니다.', 403);
    }

    // 강의 정보 업데이트
    const updatedLecture = await Lecture.findByIdAndUpdate(
      lectureId,
      {
        title,
        description
      },
      { new: true }
    ).populate('instructor', 'name email');

    return success(res, updatedLecture, 200, '강의가 수정되었습니다.');
  } catch (err) {
    return error(res, err.message);
  }
};

exports.getLectureById = async (req, res) => {
  try {
    const lecture = await Lecture.findById(req.params.id)
      .populate('instructor', 'name email');
    
    if (!lecture) {
      return error(res, 'Lecture not found.', 404);
    }

    // 강의 계획 가져오기
    const lecturePlan = await LecturePlan.findOne({ lecture: lecture._id });
    
    // 강의 정보와 세션 정보를 합쳐서 반환
    const result = {
      ...lecture.toObject(),
      sessions: lecturePlan ? lecturePlan.sessions : []
    };
    
    return success(res, result);
  } catch (err) {
    return error(res, err.message);
  }
};

// =============================================
// Lecture Plan Controllers
// =============================================

/**
 * @description Get a lecture plan
 * @route GET /api/lectures/:lectureId/plan
 */
exports.getLecturePlan = async (req, res) => {
  try {
    const { lectureId } = req.params;
    const lecture = await Lecture.findById(lectureId);

    if (!lecture) {
      return error(res, 'Lecture not found.', 404);
    }

    const lecturePlan = await LecturePlan.findOne({ lecture: lectureId }).populate('sessions');
    
    if (!lecturePlan) {
      return error(res, 'Lecture plan not found.', 404);
    }

    return success(res, lecturePlan);
  } catch (err) {
    return error(res, err.message);
  }
};

/**
 * @description Create or update a lecture plan
 * @route POST /api/lectures/:lectureId/plan
 */
exports.createOrUpdateLecturePlan = async (req, res) => {
  try {
    const { lectureId } = req.params;
    const lecture = await Lecture.findById(lectureId);

    if (!lecture) {
      return error(res, 'Lecture not found.', 404);
    }

    // Check if the user is the instructor of the lecture
    if (lecture.instructor.toString() !== req.user.id) {
      return error(res, 'Not authorized to edit this lecture plan.', 403);
    }

    let lecturePlan = await LecturePlan.findOne({ lecture: lectureId });

    // If session objects provided, create or reuse Session docs and collect mapping objects
    let sessionMappings = [];
    if (req.body.sessions && Array.isArray(req.body.sessions)) {
      for (const s of req.body.sessions) {
        // Try to find by externalKey if provided, otherwise fallback to title + duration + moduleGroup
        let found = null;
        if (s.externalKey) {
          found = await Session.findOne({ externalKey: s.externalKey });
        }
        if (!found) {
          found = await Session.findOne({ title: s.title, durationMinutes: s.durationMinutes, moduleGroup: s.moduleGroup });
        }

        let sessionId;
        if (found) {
          // ensure existing session has externalKey set (generate if missing)
          if (!found.externalKey) {
            const generateKey = () => Math.random().toString(36).slice(2, 10);
            let key = generateKey();
            let tries = 0;
            while (tries < 5) {
              // eslint-disable-next-line no-await-in-loop
              const existsK = await Session.findOne({ externalKey: key });
              if (!existsK) break;
              key = generateKey();
              tries += 1;
            }
            found.externalKey = key;
            // eslint-disable-next-line no-await-in-loop
            await found.save();
          }
          sessionId = found._id;
        } else {
          // generate a unique externalKey server-side
          const generateKey = () => Math.random().toString(36).slice(2, 10);
          let key = generateKey();
          let tries = 0;
          while (tries < 5) {
            // check uniqueness
            // eslint-disable-next-line no-await-in-loop
            const exists = await Session.findOne({ externalKey: key });
            if (!exists) break;
            key = generateKey();
            tries += 1;
          }

          const created = new Session({
            number: s.number,
            externalKey: key,
            moduleGroup: s.moduleGroup,
            title: s.title,
            objectives: s.objectives,
            content: s.content,
            durationMinutes: s.durationMinutes,
            category: s.category,
          });
          await created.save();
          sessionId = created._id;
        }

        sessionMappings.push({ session: sessionId, number: s.number });
      }
    }

    if (lecturePlan) {
      // Update existing plan
  Object.assign(lecturePlan, req.body);
  if (sessionMappings.length) lecturePlan.sessions = sessionMappings;
    } else {
      // Create new plan
      lecturePlan = new LecturePlan({
        ...req.body,
        lecture: lectureId,
        sessions: sessionMappings,
      });
    }

    await lecturePlan.save();
    // re-fetch and populate sessions.session and lecture.instructor for client convenience
    const populated = await LecturePlan.findById(lecturePlan._id)
      .populate({ path: 'sessions.session' })
      .populate({
        path: 'lecture',
        select: 'title description instructor',
        populate: { path: 'instructor', select: 'name email' },
      });
    return success(res, populated, lecturePlan.isNew ? 201 : 200, 'Lecture plan saved successfully.');
  } catch (err) {
    return error(res, err.message);
  }
};

/**
 * @description Get the lecture plan for a lecture
 * @route GET /api/lectures/:lectureId/plan
 */
exports.getLecturePlan = async (req, res) => {
  try {
    const { lectureId } = req.params;
    const lecturePlan = await LecturePlan.findOne({ lecture: lectureId }).populate({
      path: 'lecture',
      select: 'title description instructor',
      populate: {
        path: 'instructor',
        select: 'name email',
      },
    });

    if (!lecturePlan) {
      return error(res, 'Lecture plan not found.', 404);
    }
    // populate sessions.session so client gets session docs directly
    const populated = await LecturePlan.findById(lecturePlan._id)
      .populate({ path: 'sessions.session' })
      .populate({
        path: 'lecture',
        select: 'title description instructor',
        populate: { path: 'instructor', select: 'name email' },
      });
    return success(res, populated);
  } catch (err) {
    return error(res, err.message);
  }
};
