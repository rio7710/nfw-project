const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Lecture = require('./src/models/Lecture');
const Session = require('./src/models/Session');
const LecturePlan = require('./src/models/LecturePlan');
const User = require('./src/models/User');

const MONGO = process.env.MONGO_URI || 'mongodb://localhost:27017/nfw';

async function main() {
  await mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to', MONGO);

  // create/find seed user
  let user = await User.findOne({ email: 'seed_user@example.com' });
  if (!user) {
    user = new User({ name: 'Seed User', email: 'seed_user@example.com', password: 'pass123' });
    await user.save();
    console.log('Created seed user', user._id.toString());
  } else {
    console.log('Found seed user', user._id.toString());
  }

  const created = [];
  for (let i=1;i<=5;i++) {
    const lecture = new Lecture({ title: `시드 강의 ${i}`, description: `시드로 생성된 강의 ${i}`, instructor: user._id });
    await lecture.save();

    const s1 = new Session({ number: 1, externalKey: Math.random().toString(36).slice(2,10), moduleGroup: '모듈1', title: `세션 ${i}-1`, objectives: '목표1', content: '내용1', durationMinutes: 45, category: 'lecture' });
    const s2 = new Session({ number: 2, externalKey: Math.random().toString(36).slice(2,10), moduleGroup: '모듈2', title: `세션 ${i}-2`, objectives: '목표2', content: '내용2', durationMinutes: 30, category: 'lecture' });
    await s1.save();
    await s2.save();

    const plan = new LecturePlan({ lecture: lecture._id, introduction: `소개 ${i}`, objective: `목표 ${i}`, weeklyPlans: [], sessions: [{ session: s1._id, number: 1 }, { session: s2._id, number: 2 }], evaluation: {}, textbook: '' });
    await plan.save();

    created.push({ lectureId: lecture._id.toString(), sessions: [{ id: s1._id.toString(), externalKey: s1.externalKey }, { id: s2._id.toString(), externalKey: s2.externalKey }] });
    console.log('Created lecture', lecture._id.toString());
  }

  console.log('Seed complete:', JSON.stringify(created, null, 2));
  await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });
