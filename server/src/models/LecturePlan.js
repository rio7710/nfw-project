const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const weeklyPlanSchema = new Schema({
  week: {
    type: Number,
    required: true,
  },
  topic: {
    type: String,
    required: true,
  },
  content: {
    type: String,
  },
});


const lecturePlanSchema = new Schema(
  {
    lecture: {
      type: Schema.Types.ObjectId,
      ref: 'Lecture',
      required: true,
      unique: true, // A lecture can have only one plan
    },
    introduction: {
      type: String,
      required: true,
    },
    objective: {
      type: String,
      required: true,
    },
    weeklyPlans: [weeklyPlanSchema],
  // 차시(세션) 목록: 재사용을 위해 Session 모델을 참조하며, 각 강의에서의 차시 번호를 저장
  sessions: [
    {
      session: { type: Schema.Types.ObjectId, ref: 'Session' },
      number: { type: Number },
    },
  ],
    evaluation: {
      // How students will be graded
      midterm: Number,
      final: Number,
      assignments: Number,
      attendance: Number,
    },
    textbook: {
      type: String,
    },
  },
  { timestamps: true }
);

const LecturePlan = mongoose.model('LecturePlan', lecturePlanSchema);

module.exports = LecturePlan;
