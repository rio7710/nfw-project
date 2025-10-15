const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Lecture = require('./src/models/Lecture');
const LecturePlan = require('./src/models/LecturePlan');
const Session = require('./src/models/Session');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nfw-instructor-db');
    console.log('Connected to DB');

    const lectures = await Lecture.find().sort({ createdAt: -1 }).limit(10).lean();
    console.log('Recent lectures:', lectures.map(l => ({ id: l._id, title: l.title, instructor: l.instructor })));

    for (const lec of lectures.slice(0,5)) {
      const plan = await LecturePlan.findOne({ lecture: lec._id }).lean();
      console.log('LecturePlan for', lec._id, plan ? 'exists' : 'none');
      if (plan && plan.sessions && plan.sessions.length) {
        for (const m of plan.sessions) {
          const s = await Session.findById(m.session).lean();
          console.log('  session mapping:', { number: m.number, sessionId: m.session, externalKey: s ? s.externalKey : null, title: s? s.title: null });
        }
      }
    }

    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
  }
})();
