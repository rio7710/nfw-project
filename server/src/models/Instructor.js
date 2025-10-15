// 📁 server/src/models/Instructor.js

const mongoose = require('mongoose');

const instructorSchema = new mongoose.Schema(
  {
    /**
     * 연결된 사용자 (강사 계정)
     */
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
  // unique 제거: 한 사용자가 여러 강사 프로필을 가질 수 있도록 함
    },

    /**
     * 강사 제목 (리스트에 표시될 제목)
     */
    title: {
      type: String,
      required: true,
      trim: true,
    },

    /**
     * 복사된 경우 원본 강사 ID
     */
    fromId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Instructor',
      default: null
    },

    /**
     * 강사 이력 정보
     */
    phoneNumber: { type: String, required: true },
    birthDate: { type: Date, required: true },
    gender: { type: String, enum: ['male', 'female', 'other'], required: true },
    
    academicBackground: {
      schools: [{
        level: { type: String, enum: ['high', 'college', 'bachelor', 'master'] },
        schoolName: String,
        majors: [{
          name: String,
          category: String,
          type: { type: String, enum: ['main', 'sub'] }
        }]
      }]
    },

    careers: [{
      companyName: String,
      position: String,
      department: String,
      startDate: Date,
      endDate: Date,
      currentlyEmployed: Boolean,
      description: String
    }],

    teachingExperience: {
      lectures: [{
        name: String,
        institution: String,
        startDate: Date,
        endDate: Date,
        satisfaction: { type: Number, min: 1, max: 5 },
        notes: String
      }],
      certificates: [{
        name: String,
        issuer: String,
        issueDate: Date,
        certificationCode: String
      }],
      papers: [{
        title: String,
        publisher: String,
        publishDate: Date,
        paperCode: String
      }],
      books: [{
        title: String,
        publisher: String,
        publishDate: Date,
        isbn: String
      }]
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Instructor', instructorSchema);
