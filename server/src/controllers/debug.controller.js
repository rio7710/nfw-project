const User = require('../models/User');
const Lecture = require('../models/Lecture');
const Session = require('../models/Session');
const LecturePlan = require('../models/LecturePlan');
const { success, error } = require('../utils/response.helper');

const generateKey = () => Math.random().toString(36).slice(2, 10);

exports.seedTestLectures = async (req, res) => {
  try {
    // create or find test user
    const email = process.env.SEED_TEST_EMAIL || `seed_user@example.com`;
    let user = await User.findOne({ email });
    if (!user) {
      user = new User({ name: 'Seed User', email, password: 'pass123' });
      await user.save();
    }

    const created = [];
    for (let i = 1; i <= 5; i++) {
      const lecture = new Lecture({ title: `시드 강의 ${i}`, description: `시드로 생성된 강의 ${i}`, instructor: user._id });
      await lecture.save();

      const s1 = new Session({ number: 1, externalKey: generateKey(), moduleGroup: '모듈1', title: `세션 ${i}-1`, objectives: '목표1', content: '내용1', durationMinutes: 45, category: 'lecture' });
      const s2 = new Session({ number: 2, externalKey: generateKey(), moduleGroup: '모듈2', title: `세션 ${i}-2`, objectives: '목표2', content: '내용2', durationMinutes: 30, category: 'lecture' });
      await s1.save();
      await s2.save();

      const plan = new LecturePlan({ lecture: lecture._id, introduction: `소개 ${i}`, objective: `목표 ${i}`, weeklyPlans: [], sessions: [{ session: s1._id, number: 1 }, { session: s2._id, number: 2 }], evaluation: {}, textbook: '' });
      await plan.save();

      created.push({ lectureId: lecture._id, sessions: [ { id: s1._id, externalKey: s1.externalKey }, { id: s2._id, externalKey: s2.externalKey } ] });
    }

    return success(res, created);
  } catch (err) {
    return error(res, err.message);
  }
};
